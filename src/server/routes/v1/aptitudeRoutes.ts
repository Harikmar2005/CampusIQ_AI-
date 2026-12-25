import { Router } from 'express';
import { and, asc, desc, eq, inArray, isNull, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../../db/index.ts';
import { ensureAptitudeSyllabusSeeded } from '../../../db/aptitudeSeed.ts';
import {
  aptitudeCategories,
  aptitudeFormulas,
  aptitudeLessons,
  aptitudeSubjects,
  aptitudeSubtopics,
  aptitudeTopics,
  assessments,
  lessonExamples,
  lessonResources,
  questionOptions,
  questionReports,
  questions,
  studentBookmarks,
  studentProfiles,
  studentTopicProgress,
  studentWrongAnswers,
  studyPlans,
  studyPlanTasks,
  testAttempts,
} from '../../../db/schema.ts';
import {
  assertTenantAccess,
  requireAuth,
  requireRole,
  type AuthRequest,
} from '../../middleware/auth.ts';
import { ApiError } from '../../middleware/errorHandler.ts';
import { aiRateLimiter } from '../../middleware/security.ts';
import {
  explainAptitudeConceptWithGemini,
  explainWrongAnswerWithGemini,
  generateLearningScheduleWithGemini,
  generatePracticeQuestionWithGemini,
  generateStructuredTutorHint,
  recommendRevisionWithGemini,
} from '../../services/ai/geminiClient.ts';
import {
  computeTopicCompletionPercent,
  recordVerifiedLearningEvent,
} from '../../services/domain/missionService.ts';
import {
  ALLOWED_TEXTBOOK_SECTIONS,
  TEXTBOOK_BOOKS,
  getHomeChapterInfo,
  getOrderedBookChapters,
  getPrevNextChapters,
  type BookCode,
} from '../../../lib/textbookCatalog.ts';
import {
  getBeginnerChapterBySlug,
  getCurriculumCompletionReport,
  getSanitizedBeginnerGuide,
  getTopicCurriculumStatus,
} from '../../../db/beginnerCurriculum/index.ts';
import { runFullCurriculumAudit } from '../../../db/qualityAudit/index.ts';

const router = Router();

router.use(requireAuth, requireRole('STUDENT'));

/**
 * GET /api/v1/aptitude/syllabus
 * Searchable syllabus explorer across all 6 subjects & 106 topics.
 */
router.get('/syllabus', async (req: AuthRequest, res, next) => {
  try {
    await ensureAptitudeSyllabusSeeded();
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);

    const subjects = await db
      .select()
      .from(aptitudeSubjects)
      .orderBy(asc(aptitudeSubjects.displayOrder));

    const topics = await db
      .select()
      .from(aptitudeTopics)
      .orderBy(asc(aptitudeTopics.displayOrder));

    const lessonCountsRaw = await db
      .select({
        topicId: aptitudeLessons.topicId,
        count: sql<number>`count(*)::int`,
      })
      .from(aptitudeLessons)
      .groupBy(aptitudeLessons.topicId);

    const illustrationCountsRaw = await db
      .select({
        topicId: aptitudeLessons.topicId,
        count: sql<number>`count(${lessonExamples.id})::int`,
      })
      .from(aptitudeLessons)
      .leftJoin(lessonExamples, eq(lessonExamples.lessonId, aptitudeLessons.id))
      .groupBy(aptitudeLessons.topicId);

    const questionCountsRaw = await db
      .select({
        topicId: questions.aptitudeTopicId,
        count: sql<number>`count(*)::int`,
        publishedCount: sql<number>`count(*) filter (where ${questions.verificationStatus} = 'PUBLISHED' and ${questions.isVerified} = true)::int`,
        autoValidatedCount: sql<number>`count(*) filter (where ${questions.verificationStatus} = 'AUTO_VALIDATED')::int`,
        visualCount: sql<number>`count(*) filter (where ${questions.visualType} <> 'NONE')::int`,
        numericCount: sql<number>`count(*) filter (where ${questions.questionType} = 'NUMERIC')::int`,
        easyCount: sql<number>`count(*) filter (where ${questions.difficulty} = 'EASY')::int`,
        mediumCount: sql<number>`count(*) filter (where ${questions.difficulty} = 'MEDIUM')::int`,
        hardCount: sql<number>`count(*) filter (where ${questions.difficulty} = 'HARD')::int`,
      })
      .from(questions)
      .where(
        and(
          or(isNull(questions.collegeId), eq(questions.collegeId, collegeId)),
          or(
            and(eq(questions.isVerified, true), eq(questions.verificationStatus, 'PUBLISHED')),
            eq(questions.verificationStatus, 'AUTO_VALIDATED'),
          ),
        ),
      )
      .groupBy(questions.aptitudeTopicId);

    const progressRows = await db
      .select()
      .from(studentTopicProgress)
      .where(eq(studentTopicProgress.studentId, authUser.id));

    const bookmarkRows = await db
      .select()
      .from(studentBookmarks)
      .where(eq(studentBookmarks.studentId, authUser.id));

    const wrongRows = await db
      .select({
        topicId: studentWrongAnswers.topicId,
        count: sql<number>`count(*)::int`,
      })
      .from(studentWrongAnswers)
      .where(
        and(
          eq(studentWrongAnswers.studentId, authUser.id),
          eq(studentWrongAnswers.resolved, false),
        ),
      )
      .groupBy(studentWrongAnswers.topicId);

    const mockTests = await db
      .select({
        id: assessments.id,
        title: assessments.title,
        assessmentType: assessments.assessmentType,
        durationMinutes: assessments.durationMinutes,
        totalMarks: assessments.totalMarks,
      })
      .from(assessments)
      .where(and(eq(assessments.collegeId, collegeId), eq(assessments.isPublished, true)))
      .orderBy(desc(assessments.createdAt))
      .limit(12);

    const lessonCountMap = new Map(lessonCountsRaw.map((r) => [r.topicId, Number(r.count)]));
    const illustrationCountMap = new Map(
      illustrationCountsRaw.map((r) => [r.topicId, Number(r.count)]),
    );
    const questionCountMap = new Map(
      questionCountsRaw
        .filter((r) => r.topicId)
        .map((r) => [
          r.topicId!,
          {
            count: Number(r.count),
            publishedCount: Number(r.publishedCount),
            autoValidatedCount: Number(r.autoValidatedCount),
            visualCount: Number(r.visualCount),
            numericCount: Number(r.numericCount),
            easy: Number(r.easyCount),
            medium: Number(r.mediumCount),
            hard: Number(r.hardCount),
          },
        ]),
    );
    const progressMap = new Map(progressRows.map((p) => [p.topicId, p]));
    const bookmarkedTopicIds = new Set(bookmarkRows.filter((b) => b.topicId).map((b) => b.topicId!));
    const wrongCountMap = new Map(
      wrongRows.filter((w) => w.topicId).map((w) => [w.topicId!, Number(w.count)]),
    );

    const enrichedTopics = topics.map((t) => {
      const p = progressMap.get(t.id);
      const qc = questionCountMap.get(t.id);
      const chInfo = getHomeChapterInfo(t.slug);
      return {
        ...t,
        unitName: t.unitName ?? chInfo?.unitTitle ?? null,
        chapterNumber: t.chapterNumber ?? chInfo?.chapterNumber ?? t.displayOrder,
        lessonCount: lessonCountMap.get(t.id) ?? 1,
        illustrationCount: illustrationCountMap.get(t.id) ?? 0,
        questionCount: qc?.count ?? 0,
        numericQuestionCount: qc?.numericCount ?? 0,
        verifiedQuestionCount: qc?.publishedCount ?? 0,
        publishedCount: qc?.publishedCount ?? 0,
        autoValidatedCount: qc?.autoValidatedCount ?? 0,
        visualQuestionCount: qc?.visualCount ?? 0,
        difficultyBreakdown: {
          easy: qc?.easy ?? 0,
          medium: qc?.medium ?? 0,
          hard: qc?.hard ?? 0,
        },
        exerciseCounts: {
          A: qc?.easy ?? 0,
          B: qc?.medium ?? 0,
          C: qc?.hard ?? 0,
          D: Math.min(12, qc?.count ?? 0),
        },
        completionPercent: p?.completionPercent ?? 0,
        masteryStatus: p?.masteryStatus ?? 'NOT_STARTED',
        lessonCompleted: p?.lessonCompleted ?? false,
        questionsAttempted: p?.questionsAttempted ?? 0,
        questionsCorrect: p?.questionsCorrect ?? 0,
        lastSection: p?.lastSection ?? 'intro',
        lastReadingUpdatedAt: p?.lastReadingUpdatedAt ?? null,
        bookmarked: bookmarkedTopicIds.has(t.id),
        unresolvedWrongCount: wrongCountMap.get(t.id) ?? 0,
      };
    });

    const books = TEXTBOOK_BOOKS.map((bookDef) => {
      const nativeEntries = getOrderedBookChapters(bookDef.code, enrichedTopics, {
        includeCrossReferences: false,
      });
      const allEntries = getOrderedBookChapters(bookDef.code, enrichedTopics, {
        includeCrossReferences: true,
      });
      const completedChapters = nativeEntries.filter(
        (e) => e.topic.masteryStatus === 'MASTERED' || e.topic.lessonCompleted,
      ).length;
      const inProgressChapters = nativeEntries.filter(
        (e) => e.topic.masteryStatus === 'IN_PROGRESS' && !e.topic.lessonCompleted,
      ).length;
      const totalProgressPercent =
        nativeEntries.length > 0
          ? Math.round(
              nativeEntries.reduce((sum, e) => sum + e.topic.completionPercent, 0) /
                nativeEntries.length,
            )
          : 0;
      // Current chapter: most recently read non-mastered topic, else first incomplete, else first chapter
      const recentlyRead = nativeEntries
        .filter((e) => e.topic.lastReadingUpdatedAt)
        .sort(
          (a, b) =>
            new Date(b.topic.lastReadingUpdatedAt!).getTime() -
            new Date(a.topic.lastReadingUpdatedAt!).getTime(),
        )[0];
      const firstIncomplete = nativeEntries.find(
        (e) => e.topic.masteryStatus !== 'MASTERED',
      );
      const currentEntry = recentlyRead ?? firstIncomplete ?? nativeEntries[0] ?? null;

      return {
        code: bookDef.code,
        bookNumber: bookDef.bookNumber,
        volumeLabel: bookDef.volumeLabel,
        title: bookDef.title,
        subtitle: bookDef.subtitle,
        description: bookDef.description,
        editionLabel: bookDef.editionLabel,
        chapterCount: nativeEntries.length,
        crossRefCount: allEntries.length - nativeEntries.length,
        completedChapters,
        inProgressChapters,
        totalProgressPercent,
        totalIllustrations: nativeEntries.reduce((s, e) => s + e.topic.illustrationCount, 0),
        totalQuestions: nativeEntries.reduce((s, e) => s + e.topic.questionCount, 0),
        numericQuestionsTotal: nativeEntries.reduce(
          (s, e) => s + e.topic.numericQuestionCount,
          0,
        ),
        publishedQuestionsTotal: nativeEntries.reduce((s, e) => s + e.topic.publishedCount, 0),
        autoValidatedQuestionsTotal: nativeEntries.reduce(
          (s, e) => s + e.topic.autoValidatedCount,
          0,
        ),
        currentChapter: currentEntry
          ? {
              topicId: currentEntry.topic.id,
              chapterNumber: currentEntry.chapterNumber,
              name: currentEntry.topic.name,
              lastSection: currentEntry.topic.lastSection,
              completionPercent: currentEntry.topic.completionPercent,
            }
          : null,
      };
    });

    res.json({
      subjects,
      books,
      topics: enrichedTopics,
      mockTests,
      counts: {
        totalTopics: enrichedTopics.length,
        inProgressTopics: enrichedTopics.filter((t) => t.masteryStatus === 'IN_PROGRESS').length,
        masteredTopics: enrichedTopics.filter((t) => t.masteryStatus === 'MASTERED').length,
        bookmarkedTopics: enrichedTopics.filter((t) => t.bookmarked).length,
        unresolvedWrongTotal: wrongRows.reduce((s, r) => s + Number(r.count), 0),
        visualQuestionsTotal: enrichedTopics.reduce((s, t) => s + t.visualQuestionCount, 0),
        numericQuestionsTotal: enrichedTopics.reduce((s, t) => s + t.numericQuestionCount, 0),
        verifiedQuestionsTotal: enrichedTopics.reduce((s, t) => s + t.publishedCount, 0),
        autoValidatedQuestionsTotal: enrichedTopics.reduce((s, t) => s + t.autoValidatedCount, 0),
        totalPracticeQuestions: enrichedTopics.reduce((s, t) => s + t.questionCount, 0),
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/aptitude/topics/:topicId
 * Complete Lesson Page payload (Introduction, Concept, Formulas, Shortcuts, Examples, Questions WITHOUT answer keys).
 */
router.get('/topics/:topicId', async (req: AuthRequest, res, next) => {
  try {
    await ensureAptitudeSyllabusSeeded();
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const topicId = String(req.params['topicId']);

    const [topic] = await db
      .select()
      .from(aptitudeTopics)
      .where(eq(aptitudeTopics.id, topicId))
      .limit(1);

    if (!topic) {
      throw new ApiError(404, 'TOPIC_NOT_FOUND', 'Aptitude topic not found.');
    }

    const [subject] = await db
      .select()
      .from(aptitudeSubjects)
      .where(eq(aptitudeSubjects.id, topic.subjectId))
      .limit(1);

    const subtopics = await db
      .select()
      .from(aptitudeSubtopics)
      .where(eq(aptitudeSubtopics.topicId, topic.id))
      .orderBy(asc(aptitudeSubtopics.orderIndex));

    const lessons = await db
      .select()
      .from(aptitudeLessons)
      .where(eq(aptitudeLessons.topicId, topic.id))
      .orderBy(asc(aptitudeLessons.orderIndex));

    const lessonIds = lessons.map((l) => l.id);
    const examples =
      lessonIds.length > 0
        ? await db
            .select()
            .from(lessonExamples)
            .where(inArray(lessonExamples.lessonId, lessonIds))
            .orderBy(asc(lessonExamples.orderIndex))
        : [];

    const resources =
      lessonIds.length > 0
        ? await db
            .select()
            .from(lessonResources)
            .where(inArray(lessonResources.lessonId, lessonIds))
        : [];

    const formulas = await db
      .select()
      .from(aptitudeFormulas)
      .where(eq(aptitudeFormulas.topicId, topic.id))
      .orderBy(asc(aptitudeFormulas.orderIndex));

    const topicQuestions = await db
      .select({
        id: questions.id,
        subtopicTag: questions.subtopicTag,
        difficulty: questions.difficulty,
        questionType: questions.questionType,
        prompt: questions.prompt,
        isAiGenerated: questions.isAiGenerated,
        isVerified: questions.isVerified,
        visualType: questions.visualType,
        visualData: questions.visualData,
        imageUrl: questions.imageUrl,
        imageAltText: questions.imageAltText,
        visualVersion: questions.visualVersion,
        sourceType: questions.sourceType,
        verificationStatus: questions.verificationStatus,
        exerciseGroup: questions.exerciseGroup,
        unitLabel: questions.unitLabel,
        // CRITICAL SECURITY: numericAnswer and numericTolerance are NEVER projected pre-submission!
      })
      .from(questions)
      .where(
        and(
          eq(questions.aptitudeTopicId, topic.id),
          or(isNull(questions.collegeId), eq(questions.collegeId, collegeId)),
          or(
            and(eq(questions.isVerified, true), eq(questions.verificationStatus, 'PUBLISHED')),
            eq(questions.verificationStatus, 'AUTO_VALIDATED'),
            eq(questions.createdById, authUser.id),
          ),
        ),
      )
      .orderBy(asc(questions.createdAt));

    const qIds = topicQuestions.map((q) => q.id);
    // CRITICAL SECURITY: Never project `isCorrect`, `explanation`, `formulaUsed`, or `shortcutTip` before submission!
    const optionsRaw =
      qIds.length > 0
        ? await db
            .select({
              id: questionOptions.id,
              questionId: questionOptions.questionId,
              label: questionOptions.label,
              optionText: questionOptions.optionText,
            })
            .from(questionOptions)
            .where(inArray(questionOptions.questionId, qIds))
            .orderBy(asc(questionOptions.label))
        : [];

    const optionsByQuestion = new Map<
      string,
      Array<{ id: string; label: string; optionText: string }>
    >();
    for (const opt of optionsRaw) {
      const arr = optionsByQuestion.get(opt.questionId) ?? [];
      arr.push({ id: opt.id, label: opt.label, optionText: opt.optionText });
      optionsByQuestion.set(opt.questionId, arr);
    }

    const [progress] = await db
      .select()
      .from(studentTopicProgress)
      .where(
        and(
          eq(studentTopicProgress.studentId, authUser.id),
          eq(studentTopicProgress.topicId, topic.id),
        ),
      )
      .limit(1);

    const [bookmark] = await db
      .select({ id: studentBookmarks.id })
      .from(studentBookmarks)
      .where(
        and(
          eq(studentBookmarks.studentId, authUser.id),
          eq(studentBookmarks.topicId, topic.id),
        ),
      )
      .limit(1);

    const questionBookmarks =
      qIds.length > 0
        ? await db
            .select({ questionId: studentBookmarks.questionId })
            .from(studentBookmarks)
            .where(
              and(
                eq(studentBookmarks.studentId, authUser.id),
                inArray(studentBookmarks.questionId, qIds),
              ),
            )
        : [];
    const bookmarkedQSet = new Set(questionBookmarks.map((b) => b.questionId).filter(Boolean));

    const allTopicsForNav = await db
      .select({
        id: aptitudeTopics.id,
        slug: aptitudeTopics.slug,
        name: aptitudeTopics.name,
        subjectId: aptitudeTopics.subjectId,
      })
      .from(aptitudeTopics);

    const bookCode = (subject?.code ?? 'QUANTITATIVE_APTITUDE') as BookCode;
    const navInfo = getPrevNextChapters(bookCode, topic.id, allTopicsForNav);
    const homeCh = getHomeChapterInfo(topic.slug);
    const totalChaptersInBook = getOrderedBookChapters(bookCode, allTopicsForNav, {
      includeCrossReferences: false,
    }).length;

    res.json({
      subject: subject ?? null,
      topic,
      chapterMeta: {
        bookCode,
        bookNumber: homeCh?.bookNumber ?? 'BOOK 01',
        bookTitle: homeCh?.bookTitle ?? subject?.name ?? 'Aptitude Textbook',
        unitTitle: topic.unitName ?? homeCh?.unitTitle ?? 'Core Unit',
        chapterNumber:
          navInfo.currentChapter?.chapterNumber ?? topic.chapterNumber ?? homeCh?.chapterNumber ?? topic.displayOrder,
        totalChaptersInBook,
      },
      prevChapter: navInfo.prevChapter,
      nextChapter: navInfo.nextChapter,
      subtopics,
      lesson: lessons[0] ?? null,
      examples,
      formulas,
      resources,
      progress: progress ?? {
        lessonCompleted: false,
        questionsAttempted: 0,
        questionsCorrect: 0,
        timedPracticeBestScore: 0,
        assessmentBestScore: 0,
        completionPercent: 0,
        masteryStatus: 'NOT_STARTED',
        lastSection: 'intro',
        lastReadingUpdatedAt: null,
      },
      bookmarked: Boolean(bookmark),
      curriculumStatus: getTopicCurriculumStatus(topic.slug),
      beginnerGuide: getSanitizedBeginnerGuide(topic.slug),
      questions: topicQuestions.map((q) => ({
        ...q,
        bookmarked: bookmarkedQSet.has(q.id),
        options: optionsByQuestion.get(q.id) ?? [],
      })),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/aptitude/curriculum-report
 * Returns beginner-guide completion and 6-stage independent quality lifecycle status across all 106 topics.
 */
router.get('/curriculum-report', async (_req: AuthRequest, res, next) => {
  try {
    const report = getCurriculumCompletionReport();
    const audit = runFullCurriculumAudit({
      referenceSlugs: ['quantitative-aptitude--number-system'],
    });
    res.json({
      totalTopics: report.totalTopics,
      byStatus: report.byStatus,
      pilotReadySlugs: report.pilotReadySlugs,
      topicsWithWeakLegacyContent: report.topicsWithWeakLegacyContent,
      qualityLifecycle: audit.byStatus,
      globalIssueCounts: audit.globalIssueCounts,
    });
  } catch (error) {
    next(error);
  }
});

const GuidedCheckSchema = z.object({
  itemId: z.string().min(1).max(120),
  selectedOptionLabel: z.enum(['A', 'B', 'C', 'D']),
});

/**
 * POST /api/v1/aptitude/topics/:topicId/guided-check
 * Deterministically checks one guided-practice answer server-side without ever
 * exposing answer keys in the initial GET topic payload.
 */
router.post('/topics/:topicId/guided-check', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    assertTenantAccess(authUser);
    const topicId = String(req.params['topicId']);
    const body = GuidedCheckSchema.parse(req.body);

    const [topic] = await db
      .select({ id: aptitudeTopics.id, slug: aptitudeTopics.slug })
      .from(aptitudeTopics)
      .where(eq(aptitudeTopics.id, topicId))
      .limit(1);

    if (!topic) throw new ApiError(404, 'TOPIC_NOT_FOUND', 'Aptitude topic not found.');

    const guide = getBeginnerChapterBySlug(topic.slug);
    if (!guide) {
      throw new ApiError(404, 'BEGINNER_GUIDE_NOT_FOUND', 'Guided practice is not yet available for this topic.');
    }

    const item = guide.guidedPractice.find((g) => g.id === body.itemId);
    if (!item) throw new ApiError(404, 'GUIDED_ITEM_NOT_FOUND', 'Guided practice question not found.');

    const isCorrect = body.selectedOptionLabel === item.correctOptionLabel;
    res.json({
      itemId: item.id,
      isCorrect,
      selectedOptionLabel: body.selectedOptionLabel,
      correctOptionLabel: item.correctOptionLabel,
      explanation: item.explanation,
      revisitSectionId: item.revisitSectionId,
      revisitLabel: item.revisitLabel,
    });
  } catch (error) {
    next(error);
  }
});

const UnderstandingCheckSchema = z.object({
  answers: z
    .array(
      z.object({
        itemId: z.string().min(1).max(120),
        selectedOptionLabel: z.enum(['A', 'B', 'C', 'D']),
      }),
    )
    .min(1)
    .max(20),
});

/**
 * POST /api/v1/aptitude/topics/:topicId/understanding-check
 * Server-side grading for the chapter understanding check with revisit recommendations.
 */
router.post('/topics/:topicId/understanding-check', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    assertTenantAccess(authUser);
    const topicId = String(req.params['topicId']);
    const body = UnderstandingCheckSchema.parse(req.body);

    const [topic] = await db
      .select({ id: aptitudeTopics.id, slug: aptitudeTopics.slug })
      .from(aptitudeTopics)
      .where(eq(aptitudeTopics.id, topicId))
      .limit(1);

    if (!topic) throw new ApiError(404, 'TOPIC_NOT_FOUND', 'Aptitude topic not found.');

    const guide = getBeginnerChapterBySlug(topic.slug);
    if (!guide) {
      throw new ApiError(404, 'BEGINNER_GUIDE_NOT_FOUND', 'Understanding check is not yet available for this topic.');
    }

    const answerMap = new Map(body.answers.map((a) => [a.itemId, a.selectedOptionLabel]));
    let correctCount = 0;

    const results = guide.understandingCheck.map((item) => {
      const selected = answerMap.get(item.id) ?? null;
      const isCorrect = selected === item.correctOptionLabel;
      if (isCorrect) correctCount += 1;
      return {
        itemId: item.id,
        number: item.number,
        kind: item.kind,
        kindLabel: item.kindLabel,
        selectedOptionLabel: selected,
        correctOptionLabel: item.correctOptionLabel,
        isCorrect,
        explanation: item.explanation,
        revisitSectionId: item.revisitSectionId,
        revisitLabel: item.revisitLabel,
        prerequisiteHint: item.prerequisiteHint ?? null,
      };
    });

    const totalItems = guide.understandingCheck.length;
    const scorePercent = totalItems > 0 ? Math.round((correctCount / totalItems) * 100) : 0;

    const revisitMap = new Map<string, { sectionId: string; label: string; missedCount: number; prerequisiteHint: string | null }>();
    for (const r of results) {
      if (!r.isCorrect) {
        const key = `${r.revisitSectionId}::${r.revisitLabel}`;
        const existing = revisitMap.get(key);
        if (existing) {
          existing.missedCount += 1;
        } else {
          revisitMap.set(key, {
            sectionId: r.revisitSectionId,
            label: r.revisitLabel,
            missedCount: 1,
            prerequisiteHint: r.prerequisiteHint,
          });
        }
      }
    }

    res.json({
      correctCount,
      totalItems,
      scorePercent,
      readyForIndependentPractice: scorePercent >= 80,
      results,
      revisitRecommendations: Array.from(revisitMap.values()),
    });
  } catch (error) {
    next(error);
  }
});

const ReadingPositionSchema = z.object({
  lastSection: z.enum(ALLOWED_TEXTBOOK_SECTIONS as [string, ...string[]]),
});

/**
 * PATCH /api/v1/aptitude/topics/:topicId/reading-position
 * Remembers the student's current section inside a chapter without marking it completed.
 */
router.patch('/topics/:topicId/reading-position', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const topicId = String(req.params['topicId']);
    const { lastSection } = ReadingPositionSchema.parse(req.body);

    const [topic] = await db
      .select({ id: aptitudeTopics.id })
      .from(aptitudeTopics)
      .where(eq(aptitudeTopics.id, topicId))
      .limit(1);

    if (!topic) {
      throw new ApiError(404, 'TOPIC_NOT_FOUND', 'Aptitude topic not found.');
    }

    const [existing] = await db
      .select()
      .from(studentTopicProgress)
      .where(
        and(
          eq(studentTopicProgress.studentId, authUser.id),
          eq(studentTopicProgress.topicId, topicId),
        ),
      )
      .limit(1);

    const [saved] = existing
      ? await db
          .update(studentTopicProgress)
          .set({
            lastSection,
            lastReadingUpdatedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(studentTopicProgress.id, existing.id))
          .returning({
            lastSection: studentTopicProgress.lastSection,
            lastReadingUpdatedAt: studentTopicProgress.lastReadingUpdatedAt,
          })
      : await db
          .insert(studentTopicProgress)
          .values({
            collegeId,
            studentId: authUser.id,
            topicId,
            lastSection,
            lastReadingUpdatedAt: new Date(),
          })
          .returning({
            lastSection: studentTopicProgress.lastSection,
            lastReadingUpdatedAt: studentTopicProgress.lastReadingUpdatedAt,
          });

    res.json({ readingPosition: saved });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/aptitude/topics/:topicId/lesson-complete
 */
router.post('/topics/:topicId/lesson-complete', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const topicId = String(req.params['topicId']);

    const [topic] = await db
      .select({ id: aptitudeTopics.id })
      .from(aptitudeTopics)
      .where(eq(aptitudeTopics.id, topicId))
      .limit(1);

    if (!topic) {
      throw new ApiError(404, 'TOPIC_NOT_FOUND', 'Aptitude topic not found.');
    }

    const [existing] = await db
      .select()
      .from(studentTopicProgress)
      .where(
        and(
          eq(studentTopicProgress.studentId, authUser.id),
          eq(studentTopicProgress.topicId, topicId),
        ),
      )
      .limit(1);

    const calc = computeTopicCompletionPercent({
      lessonCompleted: true,
      questionsAttempted: existing?.questionsAttempted ?? 0,
      questionsCorrect: existing?.questionsCorrect ?? 0,
      timedPracticeBestScore: existing?.timedPracticeBestScore ?? 0,
      assessmentBestScore: existing?.assessmentBestScore ?? 0,
    });

    const [updated] = existing
      ? await db
          .update(studentTopicProgress)
          .set({
            lessonCompleted: true,
            completionPercent: calc.completionPercent,
            masteryStatus: calc.masteryStatus,
            lastPracticedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(studentTopicProgress.id, existing.id))
          .returning()
      : await db
          .insert(studentTopicProgress)
          .values({
            collegeId,
            studentId: authUser.id,
            topicId,
            lessonCompleted: true,
            completionPercent: calc.completionPercent,
            masteryStatus: calc.masteryStatus,
          })
          .returning();

    const missionReward = await recordVerifiedLearningEvent({
      studentId: authUser.id,
      collegeId,
      eventType: 'LESSON_COMPLETED',
      topicId,
      referenceId: topicId,
    });

    res.json({ progress: updated, missionReward });
  } catch (error) {
    next(error);
  }
});

const SubmitAnswerSchema = z
  .object({
    selectedOptionId: z.string().uuid().optional(),
    numericAnswer: z.union([z.number(), z.string().trim().min(1)]).optional(),
  })
  .refine((v) => Boolean(v.selectedOptionId) || v.numericAnswer !== undefined, {
    message: 'Provide either selectedOptionId or numericAnswer.',
  });

/**
 * POST /api/v1/aptitude/questions/:questionId/submit
 * Server-side grading for MCQ_SINGLE and NUMERIC answers, explanation reveal, wrong-answer tracking, and mission progression.
 */
router.post('/questions/:questionId/submit', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const questionId = String(req.params['questionId']);
    const body = SubmitAnswerSchema.parse(req.body);

    const [question] = await db
      .select()
      .from(questions)
      .where(
        and(
          eq(questions.id, questionId),
          or(isNull(questions.collegeId), eq(questions.collegeId, collegeId)),
        ),
      )
      .limit(1);

    if (!question) {
      throw new ApiError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
    }

    let isCorrect = false;
    let selectedOptionId: string | null = null;
    let selectedLabel: string | null = null;
    let selectedOptionText: string | null = null;
    let correctOptionId: string | null = null;
    let correctLabel: string | null = null;
    let correctOptionText: string | null = null;
    let submittedNumeric: number | null = null;
    let correctNumeric: number | null = null;
    let numericResponseStr: string | null = null;

    if (question.questionType === 'NUMERIC') {
      if (body.numericAnswer === undefined) {
        throw new ApiError(400, 'NUMERIC_REQUIRED', 'Enter a numeric answer for this question.');
      }
      const parsed = Number(String(body.numericAnswer).replace(/,/g, '').trim());
      if (!Number.isFinite(parsed)) {
        throw new ApiError(400, 'INVALID_NUMERIC', 'Please enter a valid number.');
      }
      const expected = Number(question.numericAnswer ?? NaN);
      const tolerance = Number(question.numericTolerance ?? 0.01);
      if (!Number.isFinite(expected)) {
        throw new ApiError(500, 'MISSING_ANSWER_KEY', 'Numeric answer key is not configured.');
      }
      submittedNumeric = parsed;
      correctNumeric = expected;
      numericResponseStr = String(parsed);
      isCorrect = Math.abs(parsed - expected) <= (Number.isFinite(tolerance) ? tolerance : 0.01);
    } else {
      if (!body.selectedOptionId) {
        throw new ApiError(400, 'OPTION_REQUIRED', 'Select an answer option.');
      }
      const options = await db
        .select()
        .from(questionOptions)
        .where(eq(questionOptions.questionId, question.id));

      const chosen = options.find((o) => o.id === body.selectedOptionId);
      if (!chosen) {
        throw new ApiError(
          400,
          'INVALID_OPTION',
          'Selected option does not belong to this question.',
        );
      }

      const correctOption = options.find((o) => o.isCorrect);
      isCorrect = Boolean(chosen.isCorrect);
      selectedOptionId = chosen.id;
      selectedLabel = chosen.label;
      selectedOptionText = chosen.optionText;
      correctOptionId = correctOption?.id ?? null;
      correctLabel = correctOption?.label ?? null;
      correctOptionText = correctOption?.optionText ?? null;
    }

    let updatedProgress = null;
    if (question.aptitudeTopicId) {
      const [existing] = await db
        .select()
        .from(studentTopicProgress)
        .where(
          and(
            eq(studentTopicProgress.studentId, authUser.id),
            eq(studentTopicProgress.topicId, question.aptitudeTopicId),
          ),
        )
        .limit(1);

      const nextAttempted = (existing?.questionsAttempted ?? 0) + 1;
      const nextCorrect = (existing?.questionsCorrect ?? 0) + (isCorrect ? 1 : 0);

      const calc = computeTopicCompletionPercent({
        lessonCompleted: existing?.lessonCompleted ?? false,
        questionsAttempted: nextAttempted,
        questionsCorrect: nextCorrect,
        timedPracticeBestScore: existing?.timedPracticeBestScore ?? 0,
        assessmentBestScore: existing?.assessmentBestScore ?? 0,
      });

      const [saved] = existing
        ? await db
            .update(studentTopicProgress)
            .set({
              questionsAttempted: nextAttempted,
              questionsCorrect: nextCorrect,
              completionPercent: calc.completionPercent,
              masteryStatus: calc.masteryStatus,
              lastPracticedAt: new Date(),
              updatedAt: new Date(),
            })
            .where(eq(studentTopicProgress.id, existing.id))
            .returning()
        : await db
            .insert(studentTopicProgress)
            .values({
              collegeId,
              studentId: authUser.id,
              topicId: question.aptitudeTopicId,
              questionsAttempted: nextAttempted,
              questionsCorrect: nextCorrect,
              completionPercent: calc.completionPercent,
              masteryStatus: calc.masteryStatus,
            })
            .returning();
      updatedProgress = saved;
    }

    let resolvedPreviousWrong = false;
    const [existingWrong] = await db
      .select()
      .from(studentWrongAnswers)
      .where(
        and(
          eq(studentWrongAnswers.studentId, authUser.id),
          eq(studentWrongAnswers.questionId, question.id),
        ),
      )
      .limit(1);

    if (!isCorrect) {
      if (!existingWrong) {
        await db.insert(studentWrongAnswers).values({
          collegeId,
          studentId: authUser.id,
          questionId: question.id,
          topicId: question.aptitudeTopicId,
          selectedOptionId,
          numericResponse: numericResponseStr,
          wrongAttemptsCount: 1,
          reattemptedCount: 0,
          resolved: false,
        });
      } else {
        await db
          .update(studentWrongAnswers)
          .set({
            selectedOptionId,
            numericResponse: numericResponseStr,
            wrongAttemptsCount: existingWrong.wrongAttemptsCount + 1,
            reattemptedCount: existingWrong.reattemptedCount + 1,
            resolved: false,
            lastAttemptedAt: new Date(),
          })
          .where(eq(studentWrongAnswers.id, existingWrong.id));
      }
    } else if (existingWrong && !existingWrong.resolved) {
      resolvedPreviousWrong = true;
      await db
        .update(studentWrongAnswers)
        .set({
          reattemptedCount: existingWrong.reattemptedCount + 1,
          resolved: true,
          resolvedAt: new Date(),
          lastAttemptedAt: new Date(),
        })
        .where(eq(studentWrongAnswers.id, existingWrong.id));
    }

    const practiceReward = await recordVerifiedLearningEvent({
      studentId: authUser.id,
      collegeId,
      eventType: 'QUESTION_SOLVED',
      topicId: question.aptitudeTopicId,
      referenceId: question.id,
    });

    let revisionReward = { xpAwardedNow: 0, unlockedBadges: [] as string[] };
    if (resolvedPreviousWrong) {
      revisionReward = await recordVerifiedLearningEvent({
        studentId: authUser.id,
        collegeId,
        eventType: 'REVISION_RESOLVED',
        topicId: question.aptitudeTopicId,
        referenceId: question.id,
      });
    }

    res.json({
      questionType: question.questionType,
      isCorrect,
      selectedOptionId,
      selectedLabel,
      selectedOptionText,
      correctOptionId,
      correctLabel,
      correctOptionText,
      submittedNumeric,
      correctNumeric,
      unitLabel: question.unitLabel ?? null,
      explanation: question.explanation,
      formulaUsed: question.formulaUsed ?? null,
      shortcutTip: question.shortcutTip ?? null,
      resolvedPreviousWrong,
      progress: updatedProgress,
      missionReward: {
        xpAwardedNow: practiceReward.xpAwardedNow + revisionReward.xpAwardedNow,
        unlockedBadges: [
          ...practiceReward.unlockedBadges,
          ...revisionReward.unlockedBadges,
        ],
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v1/aptitude/questions/:questionId/reveal-solution
 * Explicit Answer & Solution Book reveal action. Returns verified solution WITHOUT awarding XP or marking solved.
 */
router.post('/questions/:questionId/reveal-solution', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const questionId = String(req.params['questionId']);

    const [question] = await db
      .select()
      .from(questions)
      .where(
        and(
          eq(questions.id, questionId),
          or(isNull(questions.collegeId), eq(questions.collegeId, collegeId)),
          or(
            and(eq(questions.isVerified, true), eq(questions.verificationStatus, 'PUBLISHED')),
            eq(questions.verificationStatus, 'AUTO_VALIDATED'),
            eq(questions.createdById, authUser.id),
          ),
        ),
      )
      .limit(1);

    if (!question) {
      throw new ApiError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
    }

    let correctOptionId: string | null = null;
    let correctLabel: string | null = null;
    let correctOptionText: string | null = null;
    let correctNumeric: number | null = null;

    if (question.questionType === 'NUMERIC') {
      const parsed = Number(question.numericAnswer ?? NaN);
      correctNumeric = Number.isFinite(parsed) ? parsed : null;
    } else {
      const [correctOpt] = await db
        .select()
        .from(questionOptions)
        .where(and(eq(questionOptions.questionId, question.id), eq(questionOptions.isCorrect, true)))
        .limit(1);
      correctOptionId = correctOpt?.id ?? null;
      correctLabel = correctOpt?.label ?? null;
      correctOptionText = correctOpt?.optionText ?? null;
    }

    res.json({
      questionId: question.id,
      questionType: question.questionType,
      correctOptionId,
      correctLabel,
      correctOptionText,
      correctNumeric,
      unitLabel: question.unitLabel ?? null,
      explanation: question.explanation,
      formulaUsed: question.formulaUsed ?? null,
      shortcutTip: question.shortcutTip ?? null,
      revealedWithoutAttempt: true,
      xpAwardedNow: 0,
    });
  } catch (error) {
    next(error);
  }
});

const TopicAssessmentSchema = z.object({
  mode: z.enum(['TIMED_PRACTICE', 'TOPIC_ASSESSMENT']),
  elapsedSeconds: z.coerce.number().int().min(1).max(7200).default(60),
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid(),
        selectedOptionId: z.string().uuid().optional(),
        numericAnswer: z.union([z.number(), z.string()]).optional(),
      }),
    )
    .min(1),
});

/**
 * POST /api/v1/aptitude/topics/:topicId/assessment
 * Grades timed practice & topic assessments deterministically (MCQ & NUMERIC) and advances SPEED/MOCK_TEST/WEEKLY_CHALLENGE missions.
 */
router.post('/topics/:topicId/assessment', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const topicId = String(req.params['topicId']);
    const body = TopicAssessmentSchema.parse(req.body);

    const [topic] = await db
      .select()
      .from(aptitudeTopics)
      .where(eq(aptitudeTopics.id, topicId))
      .limit(1);

    if (!topic) {
      throw new ApiError(404, 'TOPIC_NOT_FOUND', 'Aptitude topic not found.');
    }

    const qIds = body.answers.map((a) => a.questionId);
    const dbQuestions = await db
      .select()
      .from(questions)
      .where(and(eq(questions.aptitudeTopicId, topicId), inArray(questions.id, qIds)));

    if (dbQuestions.length === 0) {
      throw new ApiError(400, 'NO_VALID_QUESTIONS', 'Submitted questions do not match this topic.');
    }

    const dbOptions = await db
      .select()
      .from(questionOptions)
      .where(inArray(questionOptions.questionId, qIds));

    const questionMap = new Map(dbQuestions.map((q) => [q.id, q]));
    const optionsByQuestion = new Map<string, typeof dbOptions>();
    for (const o of dbOptions) {
      const list = optionsByQuestion.get(o.questionId) ?? [];
      list.push(o);
      optionsByQuestion.set(o.questionId, list);
    }

    let correctCount = 0;
    const itemResults: Array<{
      questionId: string;
      questionType: string;
      isCorrect: boolean;
      subtopicTag: string | null;
      selectedLabel: string | null;
      selectedOptionText: string | null;
      correctOptionId: string | null;
      correctLabel: string | null;
      correctOptionText: string | null;
      submittedNumeric: number | null;
      correctNumeric: number | null;
      unitLabel: string | null;
      explanation: string;
      formulaUsed: string | null;
      shortcutTip: string | null;
    }> = [];

    for (const ans of body.answers) {
      const q = questionMap.get(ans.questionId);
      if (!q) continue;

      if (q.questionType === 'NUMERIC') {
        const parsed =
          ans.numericAnswer !== undefined
            ? Number(String(ans.numericAnswer).replace(/,/g, '').trim())
            : NaN;
        const expected = Number(q.numericAnswer ?? NaN);
        const tolerance = Number(q.numericTolerance ?? 0.01);
        const isCorrect =
          Number.isFinite(parsed) &&
          Number.isFinite(expected) &&
          Math.abs(parsed - expected) <= (Number.isFinite(tolerance) ? tolerance : 0.01);
        if (isCorrect) correctCount += 1;
        if (!isCorrect) {
          await db
            .insert(studentWrongAnswers)
            .values({
              collegeId,
              studentId: authUser.id,
              questionId: q.id,
              topicId,
              numericResponse: Number.isFinite(parsed) ? String(parsed) : '',
              wrongAttemptsCount: 1,
              resolved: false,
            })
            .onConflictDoUpdate({
              target: [studentWrongAnswers.studentId, studentWrongAnswers.questionId],
              set: {
                numericResponse: Number.isFinite(parsed) ? String(parsed) : '',
                wrongAttemptsCount: sql`${studentWrongAnswers.wrongAttemptsCount} + 1`,
                resolved: false,
                lastAttemptedAt: new Date(),
              },
            });
        }
        itemResults.push({
          questionId: q.id,
          questionType: q.questionType,
          isCorrect,
          subtopicTag: q.subtopicTag ?? null,
          selectedLabel: null,
          selectedOptionText: null,
          correctOptionId: null,
          correctLabel: null,
          correctOptionText: null,
          submittedNumeric: Number.isFinite(parsed) ? parsed : null,
          correctNumeric: Number.isFinite(expected) ? expected : null,
          unitLabel: q.unitLabel ?? null,
          explanation: q.explanation,
          formulaUsed: q.formulaUsed ?? null,
          shortcutTip: q.shortcutTip ?? null,
        });
        continue;
      }

      const opts = optionsByQuestion.get(q.id) ?? [];
      const chosen = opts.find((o) => o.id === ans.selectedOptionId);
      const correctOpt = opts.find((o) => o.isCorrect);
      const isCorrect = Boolean(chosen?.isCorrect);
      if (isCorrect) correctCount += 1;

      if (!isCorrect && chosen) {
        await db
          .insert(studentWrongAnswers)
          .values({
            collegeId,
            studentId: authUser.id,
            questionId: q.id,
            topicId,
            selectedOptionId: chosen.id,
            wrongAttemptsCount: 1,
            resolved: false,
          })
          .onConflictDoUpdate({
            target: [studentWrongAnswers.studentId, studentWrongAnswers.questionId],
            set: {
              selectedOptionId: chosen.id,
              wrongAttemptsCount: sql`${studentWrongAnswers.wrongAttemptsCount} + 1`,
              resolved: false,
              lastAttemptedAt: new Date(),
            },
          });
      }

      itemResults.push({
        questionId: q.id,
        questionType: q.questionType,
        isCorrect,
        subtopicTag: q.subtopicTag ?? null,
        selectedLabel: chosen?.label ?? null,
        selectedOptionText: chosen?.optionText ?? null,
        correctOptionId: correctOpt?.id ?? null,
        correctLabel: correctOpt?.label ?? null,
        correctOptionText: correctOpt?.optionText ?? null,
        submittedNumeric: null,
        correctNumeric: null,
        unitLabel: null,
        explanation: q.explanation,
        formulaUsed: q.formulaUsed ?? null,
        shortcutTip: q.shortcutTip ?? null,
      });
    }

    const totalGraded = itemResults.length;
    const scorePercent = totalGraded > 0 ? Math.round((correctCount / totalGraded) * 100) : 0;

    const [existing] = await db
      .select()
      .from(studentTopicProgress)
      .where(
        and(
          eq(studentTopicProgress.studentId, authUser.id),
          eq(studentTopicProgress.topicId, topicId),
        ),
      )
      .limit(1);

    const nextTimed =
      body.mode === 'TIMED_PRACTICE'
        ? Math.max(existing?.timedPracticeBestScore ?? 0, scorePercent)
        : existing?.timedPracticeBestScore ?? 0;
    const nextAssess =
      body.mode === 'TOPIC_ASSESSMENT'
        ? Math.max(existing?.assessmentBestScore ?? 0, scorePercent)
        : existing?.assessmentBestScore ?? 0;

    const calc = computeTopicCompletionPercent({
      lessonCompleted: existing?.lessonCompleted ?? false,
      questionsAttempted: (existing?.questionsAttempted ?? 0) + totalGraded,
      questionsCorrect: (existing?.questionsCorrect ?? 0) + correctCount,
      timedPracticeBestScore: nextTimed,
      assessmentBestScore: nextAssess,
    });

    const [updatedProgress] = existing
      ? await db
          .update(studentTopicProgress)
          .set({
            questionsAttempted: existing.questionsAttempted + totalGraded,
            questionsCorrect: existing.questionsCorrect + correctCount,
            timedPracticeBestScore: nextTimed,
            assessmentBestScore: nextAssess,
            completionPercent: calc.completionPercent,
            masteryStatus: calc.masteryStatus,
            lastPracticedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(studentTopicProgress.id, existing.id))
          .returning()
      : await db
          .insert(studentTopicProgress)
          .values({
            collegeId,
            studentId: authUser.id,
            topicId,
            questionsAttempted: totalGraded,
            questionsCorrect: correctCount,
            timedPracticeBestScore: nextTimed,
            assessmentBestScore: nextAssess,
            completionPercent: calc.completionPercent,
            masteryStatus: calc.masteryStatus,
          })
          .returning();

    const missionReward = await recordVerifiedLearningEvent({
      studentId: authUser.id,
      collegeId,
      eventType:
        body.mode === 'TIMED_PRACTICE'
          ? 'SPEED_DRILL'
          : scorePercent >= 60
            ? 'ASSESSMENT_PASSED'
            : 'ASSESSMENT_SUBMITTED',
      topicId,
      referenceId: `${topicId}:${body.mode}`,
    });

    res.json({
      mode: body.mode,
      elapsedSeconds: body.elapsedSeconds,
      correctCount,
      totalQuestions: totalGraded,
      scorePercent,
      results: itemResults,
      progress: updatedProgress,
      missionReward,
    });
  } catch (error) {
    next(error);
  }
});

const BookmarkToggleSchema = z.object({
  topicId: z.string().uuid().optional(),
  questionId: z.string().uuid().optional(),
  note: z.string().trim().max(300).optional(),
});

router.post('/bookmarks/toggle', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const body = BookmarkToggleSchema.parse(req.body);

    if (!body.topicId && !body.questionId) {
      throw new ApiError(400, 'BOOKMARK_TARGET_REQUIRED', 'Specify topicId or questionId.');
    }

    const existing = await db
      .select()
      .from(studentBookmarks)
      .where(
        and(
          eq(studentBookmarks.studentId, authUser.id),
          body.topicId
            ? eq(studentBookmarks.topicId, body.topicId)
            : eq(studentBookmarks.questionId, body.questionId!),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      await db.delete(studentBookmarks).where(eq(studentBookmarks.id, existing[0].id));
      res.json({ bookmarked: false });
      return;
    }

    await db.insert(studentBookmarks).values({
      collegeId,
      studentId: authUser.id,
      topicId: body.topicId ?? null,
      questionId: body.questionId ?? null,
      note: body.note ?? null,
    });

    res.json({ bookmarked: true });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/v1/aptitude/wrong-answers
 * Revision Centre feed for incorrect & resolved questions.
 */
router.get('/wrong-answers', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    assertTenantAccess(authUser);

    const rows = await db
      .select({
        id: studentWrongAnswers.id,
        questionId: studentWrongAnswers.questionId,
        topicId: studentWrongAnswers.topicId,
        topicName: aptitudeTopics.name,
        wrongAttemptsCount: studentWrongAnswers.wrongAttemptsCount,
        reattemptedCount: studentWrongAnswers.reattemptedCount,
        resolved: studentWrongAnswers.resolved,
        aiExplanation: studentWrongAnswers.aiExplanation,
        lastAttemptedAt: studentWrongAnswers.lastAttemptedAt,
        prompt: questions.prompt,
        questionType: questions.questionType,
        unitLabel: questions.unitLabel,
        numericResponse: studentWrongAnswers.numericResponse,
        subtopicTag: questions.subtopicTag,
        difficulty: questions.difficulty,
        explanation: questions.explanation,
        formulaUsed: questions.formulaUsed,
        shortcutTip: questions.shortcutTip,
        subjectCode: aptitudeSubjects.code,
        visualType: questions.visualType,
        visualData: questions.visualData,
        imageUrl: questions.imageUrl,
        imageAltText: questions.imageAltText,
      })
      .from(studentWrongAnswers)
      .innerJoin(questions, eq(studentWrongAnswers.questionId, questions.id))
      .leftJoin(aptitudeTopics, eq(studentWrongAnswers.topicId, aptitudeTopics.id))
      .leftJoin(aptitudeSubjects, eq(aptitudeTopics.subjectId, aptitudeSubjects.id))
      .where(eq(studentWrongAnswers.studentId, authUser.id))
      .orderBy(asc(studentWrongAnswers.resolved), desc(studentWrongAnswers.lastAttemptedAt))
      .limit(50);

    const qIds = rows.map((r) => r.questionId);
    const optionsRaw =
      qIds.length > 0
        ? await db
            .select({
              id: questionOptions.id,
              questionId: questionOptions.questionId,
              label: questionOptions.label,
              optionText: questionOptions.optionText,
            })
            .from(questionOptions)
            .where(inArray(questionOptions.questionId, qIds))
            .orderBy(asc(questionOptions.label))
        : [];

    const optionsByQ = new Map<string, typeof optionsRaw>();
    for (const o of optionsRaw) {
      const list = optionsByQ.get(o.questionId) ?? [];
      list.push(o);
      optionsByQ.set(o.questionId, list);
    }

    res.json({
      items: rows.map((r) => ({
        ...r,
        // Only reveal explanation, formula, and shortcut once resolved; keep unresolved items clean for reattempt!
        explanation: r.resolved ? r.explanation : null,
        formulaUsed: r.resolved ? r.formulaUsed : null,
        shortcutTip: r.resolved ? r.shortcutTip : null,
        options: optionsByQ.get(r.questionId) ?? [],
      })),
    });
  } catch (error) {
    next(error);
  }
});

const ReportQuestionSchema = z.object({
  reason: z.enum([
    'INCORRECT_ANSWER',
    'DIAGRAM_MISMATCH',
    'BROKEN_IMAGE',
    'AMBIGUOUS_WORDING',
    'DUPLICATE_QUESTION',
    'OTHER',
  ]),
  details: z.string().trim().max(600).optional(),
});

/**
 * POST /api/v1/aptitude/questions/:questionId/report
 * Tenant-scoped student issue report for trainer review queue.
 */
router.post('/questions/:questionId/report', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const questionId = String(req.params['questionId']);
    const body = ReportQuestionSchema.parse(req.body);

    const [q] = await db
      .select({ id: questions.id, collegeId: questions.collegeId })
      .from(questions)
      .where(
        and(
          eq(questions.id, questionId),
          or(isNull(questions.collegeId), eq(questions.collegeId, collegeId)),
        ),
      )
      .limit(1);

    if (!q) {
      throw new ApiError(404, 'QUESTION_NOT_FOUND', 'Question not found in your college scope.');
    }

    const [report] = await db
      .insert(questionReports)
      .values({
        collegeId,
        questionId: q.id,
        reportedById: authUser.id,
        reason: body.reason,
        details: body.details ?? null,
        status: 'OPEN',
      })
      .returning();

    res.status(201).json({ report });
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// AI LEARNING INTELLIGENCE ROUTES (GEMINI INTERACTIONS API)
// ============================================================================

const ExplainConceptSchema = z.object({
  topicId: z.string().uuid(),
  specificQuestion: z.string().trim().min(3).max(800),
  actionType: z
    .enum([
      'EXPLAIN_SIMPLE',
      'ANOTHER_EXAMPLE',
      'CALCULATION_AGAIN',
      'WHY_FORMULA',
      'ANOTHER_METHOD',
      'EASIER_QUESTION',
      'SIMILAR_QUESTION',
    ])
    .optional(),
  sectionTitle: z.string().trim().max(160).optional(),
  contextSnippet: z.string().trim().max(1200).optional(),
});

router.post('/ai/explain-concept', aiRateLimiter, async (req: AuthRequest, res, next) => {
  try {
    const body = ExplainConceptSchema.parse(req.body);
    const [topic] = await db
      .select({
        id: aptitudeTopics.id,
        slug: aptitudeTopics.slug,
        name: aptitudeTopics.name,
        summary: aptitudeTopics.summary,
        subjectName: aptitudeSubjects.name,
      })
      .from(aptitudeTopics)
      .innerJoin(aptitudeSubjects, eq(aptitudeTopics.subjectId, aptitudeSubjects.id))
      .where(eq(aptitudeTopics.id, body.topicId))
      .limit(1);

    if (!topic) throw new ApiError(404, 'TOPIC_NOT_FOUND', 'Topic not found.');

    const [lesson] = await db
      .select({
        introduction: aptitudeLessons.introduction,
        conceptExplanation: aptitudeLessons.conceptExplanation,
      })
      .from(aptitudeLessons)
      .where(eq(aptitudeLessons.topicId, topic.id))
      .limit(1);

    const guide = getBeginnerChapterBySlug(topic.slug);
    const lessonContext = [
      body.contextSnippet ? `Selected excerpt: ${body.contextSnippet}` : '',
      guide ? `Beginner summary: ${guide.understand.oneLineSummary}` : '',
      lesson?.introduction ? `Lesson intro: ${lesson.introduction.slice(0, 500)}` : '',
      lesson?.conceptExplanation ? `Core theory: ${lesson.conceptExplanation.slice(0, 700)}` : '',
      topic.summary ? `Topic summary: ${topic.summary}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const result = await explainAptitudeConceptWithGemini({
      topicName: topic.name,
      subjectName: topic.subjectName,
      specificQuestion: body.specificQuestion,
      actionType: body.actionType,
      sectionTitle: body.sectionTitle,
      lessonContext,
    });

    if (!result.configured) {
      res.status(503).json({ error: { code: 'GEMINI_UNCONFIGURED', message: result.message } });
      return;
    }

    res.json({
      aiGenerated: true,
      officialVerifiedContent: false,
      ...result,
    });
  } catch (error) {
    next(error);
  }
});

const GenerateQuestionSchema = z.object({
  topicId: z.string().uuid(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).default('MEDIUM'),
});

/**
 * Generates an AI practice question, validates schema & answer key (exactly 1 correct option),
 * and stores it with isAiGenerated=true, isVerified=false (requires Trainer/Admin verification for official bank).
 */
router.post('/ai/generate-question', aiRateLimiter, async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const body = GenerateQuestionSchema.parse(req.body);

    const [topic] = await db
      .select({
        id: aptitudeTopics.id,
        name: aptitudeTopics.name,
        subjectName: aptitudeSubjects.name,
      })
      .from(aptitudeTopics)
      .innerJoin(aptitudeSubjects, eq(aptitudeTopics.subjectId, aptitudeSubjects.id))
      .where(eq(aptitudeTopics.id, body.topicId))
      .limit(1);

    if (!topic) throw new ApiError(404, 'TOPIC_NOT_FOUND', 'Topic not found.');

    const result = await generatePracticeQuestionWithGemini({
      topicName: topic.name,
      subjectName: topic.subjectName,
      difficulty: body.difficulty,
    });

    if (!result.configured) {
      res.status(503).json({ error: { code: 'GEMINI_UNCONFIGURED', message: result.message } });
      return;
    }

    const [fallbackCat] = await db.select({ id: aptitudeCategories.id }).from(aptitudeCategories).limit(1);
    if (!fallbackCat) throw new ApiError(500, 'CATEGORY_MISSING', 'Aptitude category missing.');

    const [createdQuestion] = await db
      .insert(questions)
      .values({
        collegeId,
        categoryId: fallbackCat.id,
        aptitudeTopicId: topic.id,
        createdById: authUser.id,
        topic: topic.name,
        difficulty: body.difficulty,
        questionType: 'MCQ_SINGLE',
        prompt: result.data.prompt,
        explanation: result.data.explanation,
        isAiGenerated: true,
        isVerified: false, // Must be verified by Trainer/Admin before entering official college assessments
      })
      .returning();

    const insertedOpts = await db
      .insert(questionOptions)
      .values(
        result.data.options.map((o) => ({
          questionId: createdQuestion.id,
          label: o.label,
          optionText: o.optionText,
          isCorrect: o.isCorrect,
        })),
      )
      .returning();

    res.status(201).json({
      aiGenerated: true,
      requiresVerificationForOfficialBank: true,
      model: result.model,
      promptVersion: result.promptVersion,
      question: {
        id: createdQuestion.id,
        difficulty: createdQuestion.difficulty,
        prompt: createdQuestion.prompt,
        isAiGenerated: createdQuestion.isAiGenerated,
        isVerified: createdQuestion.isVerified,
        options: insertedOpts.map((o) => ({
          id: o.id,
          label: o.label,
          optionText: o.optionText,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

const ProgressiveHintSchema = z.object({
  topicName: z.string().trim().min(2).max(120),
  questionPrompt: z.string().trim().min(5).max(2000),
  hintLevel: z.number().int().min(1).max(3).default(1),
  studentAttemptSummary: z.string().trim().max(800).default('Initial attempt.'),
});

router.post('/ai/progressive-hint', aiRateLimiter, async (req: AuthRequest, res, next) => {
  try {
    const body = ProgressiveHintSchema.parse(req.body);
    const result = await generateStructuredTutorHint({
      topic: body.topicName,
      questionPrompt: body.questionPrompt,
      studentAttemptSummary: body.studentAttemptSummary,
      hintLevel: body.hintLevel,
    });

    if (!result.configured) {
      res.status(503).json({ error: { code: 'GEMINI_UNCONFIGURED', message: result.message } });
      return;
    }

    res.json({ aiGenerated: true, ...result });
  } catch (error) {
    next(error);
  }
});

const ExplainWrongSchema = z.object({
  wrongAnswerId: z.string().uuid(),
});

router.post('/ai/explain-wrong-answer', aiRateLimiter, async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const { wrongAnswerId } = ExplainWrongSchema.parse(req.body);

    const [wrongRow] = await db
      .select({
        id: studentWrongAnswers.id,
        studentId: studentWrongAnswers.studentId,
        questionId: studentWrongAnswers.questionId,
        selectedOptionId: studentWrongAnswers.selectedOptionId,
        topicName: aptitudeTopics.name,
        prompt: questions.prompt,
        officialExplanation: questions.explanation,
      })
      .from(studentWrongAnswers)
      .innerJoin(questions, eq(studentWrongAnswers.questionId, questions.id))
      .leftJoin(aptitudeTopics, eq(studentWrongAnswers.topicId, aptitudeTopics.id))
      .where(eq(studentWrongAnswers.id, wrongAnswerId))
      .limit(1);

    if (!wrongRow || wrongRow.studentId !== authUser.id) {
      throw new ApiError(404, 'WRONG_ANSWER_NOT_FOUND', 'Wrong answer record not found.');
    }

    const opts = await db
      .select()
      .from(questionOptions)
      .where(eq(questionOptions.questionId, wrongRow.questionId));

    const chosen = opts.find((o) => o.id === wrongRow.selectedOptionId);
    const correct = opts.find((o) => o.isCorrect);

    const result = await explainWrongAnswerWithGemini({
      topicName: wrongRow.topicName ?? 'Aptitude',
      questionPrompt: wrongRow.prompt,
      chosenOptionText: chosen?.optionText ?? 'Incorrect choice',
      correctOptionText: correct?.optionText ?? 'Correct option',
      officialExplanation: wrongRow.officialExplanation,
    });

    if (!result.configured) {
      res.status(503).json({ error: { code: 'GEMINI_UNCONFIGURED', message: result.message } });
      return;
    }

    await db
      .update(studentWrongAnswers)
      .set({
        aiExplanation: `${result.data.whyChosenOptionIsIncorrect} ${result.data.conceptualCorrection}`,
      })
      .where(eq(studentWrongAnswers.id, wrongRow.id));

    res.json({ aiGenerated: true, ...result });
  } catch (error) {
    next(error);
  }
});

router.post('/ai/revision-recommendations', aiRateLimiter, async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    assertTenantAccess(authUser);

    const [profile] = await db
      .select({ targetRole: studentProfiles.targetRole })
      .from(studentProfiles)
      .where(eq(studentProfiles.userId, authUser.id))
      .limit(1);

    const progressRows = await db
      .select({
        topicName: aptitudeTopics.name,
        questionsAttempted: studentTopicProgress.questionsAttempted,
        questionsCorrect: studentTopicProgress.questionsCorrect,
      })
      .from(studentTopicProgress)
      .innerJoin(aptitudeTopics, eq(studentTopicProgress.topicId, aptitudeTopics.id))
      .where(eq(studentTopicProgress.studentId, authUser.id));

    const [{ unresolvedCount }] = await db
      .select({ unresolvedCount: sql<number>`count(*)::int` })
      .from(studentWrongAnswers)
      .where(
        and(
          eq(studentWrongAnswers.studentId, authUser.id),
          eq(studentWrongAnswers.resolved, false),
        ),
      );

    const weakTopics = progressRows
      .filter((p) => p.questionsAttempted > 0)
      .map((p) => ({
        topicName: p.topicName,
        accuracyPercent: Math.round((p.questionsCorrect / p.questionsAttempted) * 100),
      }))
      .sort((a, b) => a.accuracyPercent - b.accuracyPercent)
      .slice(0, 5);

    const result = await recommendRevisionWithGemini({
      weakTopics,
      unresolvedWrongCount: Number(unresolvedCount),
      targetRole: profile?.targetRole ?? 'Software Engineer',
    });

    if (!result.configured) {
      res.status(503).json({ error: { code: 'GEMINI_UNCONFIGURED', message: result.message } });
      return;
    }

    res.json({ aiGenerated: true, ...result });
  } catch (error) {
    next(error);
  }
});

const ScheduleRequestSchema = z.object({
  weeklyHours: z.coerce.number().int().min(3).max(40).default(12),
});

router.post('/ai/learning-schedule', aiRateLimiter, async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const { weeklyHours } = ScheduleRequestSchema.parse(req.body);

    const [profile] = await db
      .select({ targetRole: studentProfiles.targetRole })
      .from(studentProfiles)
      .where(eq(studentProfiles.userId, authUser.id))
      .limit(1);

    const progressRows = await db
      .select({
        topicName: aptitudeTopics.name,
        completionPercent: studentTopicProgress.completionPercent,
      })
      .from(studentTopicProgress)
      .innerJoin(aptitudeTopics, eq(studentTopicProgress.topicId, aptitudeTopics.id))
      .where(eq(studentTopicProgress.studentId, authUser.id))
      .orderBy(asc(studentTopicProgress.completionPercent))
      .limit(5);

    const result = await generateLearningScheduleWithGemini({
      targetRole: profile?.targetRole ?? 'Software Engineer',
      weeklyHours,
      weakTopics: progressRows.map((p) => p.topicName),
    });

    if (!result.configured) {
      res.status(503).json({ error: { code: 'GEMINI_UNCONFIGURED', message: result.message } });
      return;
    }

    const [createdPlan] = await db
      .insert(studyPlans)
      .values({
        collegeId,
        studentId: authUser.id,
        title: result.data.planTitle,
        targetCompanies: [],
        weeklyHours,
        isAiGenerated: true,
        promptVersion: result.promptVersion,
      })
      .returning();

    const createdTasks = await db
      .insert(studyPlanTasks)
      .values(
        result.data.tasks.map((t) => ({
          studyPlanId: createdPlan.id,
          weekNumber: t.weekNumber,
          domain: t.domain,
          title: t.title,
          description: t.description,
        })),
      )
      .returning();

    res.status(201).json({
      aiGenerated: true,
      model: result.model,
      promptVersion: result.promptVersion,
      strategySummary: result.data.strategySummary,
      studyPlan: createdPlan,
      tasks: createdTasks,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
