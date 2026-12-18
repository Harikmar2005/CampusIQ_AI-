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

    const questionCountsRaw = await db
      .select({
        topicId: questions.aptitudeTopicId,
        count: sql<number>`count(*)::int`,
      })
      .from(questions)
      .where(
        and(
          or(isNull(questions.collegeId), eq(questions.collegeId, collegeId)),
          eq(questions.isVerified, true),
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
    const questionCountMap = new Map(
      questionCountsRaw.filter((r) => r.topicId).map((r) => [r.topicId!, Number(r.count)]),
    );
    const progressMap = new Map(progressRows.map((p) => [p.topicId, p]));
    const bookmarkedTopicIds = new Set(bookmarkRows.filter((b) => b.topicId).map((b) => b.topicId!));
    const wrongCountMap = new Map(
      wrongRows.filter((w) => w.topicId).map((w) => [w.topicId!, Number(w.count)]),
    );

    const enrichedTopics = topics.map((t) => {
      const p = progressMap.get(t.id);
      return {
        ...t,
        lessonCount: lessonCountMap.get(t.id) ?? 1,
        questionCount: questionCountMap.get(t.id) ?? 0,
        completionPercent: p?.completionPercent ?? 0,
        masteryStatus: p?.masteryStatus ?? 'NOT_STARTED',
        lessonCompleted: p?.lessonCompleted ?? false,
        questionsAttempted: p?.questionsAttempted ?? 0,
        questionsCorrect: p?.questionsCorrect ?? 0,
        bookmarked: bookmarkedTopicIds.has(t.id),
        unresolvedWrongCount: wrongCountMap.get(t.id) ?? 0,
      };
    });

    res.json({
      subjects,
      topics: enrichedTopics,
      mockTests,
      counts: {
        totalTopics: enrichedTopics.length,
        inProgressTopics: enrichedTopics.filter((t) => t.masteryStatus === 'IN_PROGRESS').length,
        masteredTopics: enrichedTopics.filter((t) => t.masteryStatus === 'MASTERED').length,
        bookmarkedTopics: enrichedTopics.filter((t) => t.bookmarked).length,
        unresolvedWrongTotal: wrongRows.reduce((s, r) => s + Number(r.count), 0),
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
        difficulty: questions.difficulty,
        questionType: questions.questionType,
        prompt: questions.prompt,
        isAiGenerated: questions.isAiGenerated,
        isVerified: questions.isVerified,
      })
      .from(questions)
      .where(
        and(
          eq(questions.aptitudeTopicId, topic.id),
          or(isNull(questions.collegeId), eq(questions.collegeId, collegeId)),
          or(eq(questions.isVerified, true), eq(questions.createdById, authUser.id)),
        ),
      )
      .orderBy(asc(questions.createdAt));

    const qIds = topicQuestions.map((q) => q.id);
    // CRITICAL SECURITY: Never project `isCorrect` or `explanation` to the browser before submission!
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

    res.json({
      subject: subject ?? null,
      topic,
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
      },
      bookmarked: Boolean(bookmark),
      questions: topicQuestions.map((q) => ({
        ...q,
        options: optionsByQuestion.get(q.id) ?? [],
      })),
    });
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

const SubmitAnswerSchema = z.object({
  selectedOptionId: z.string().uuid(),
});

/**
 * POST /api/v1/aptitude/questions/:questionId/submit
 * Server-side grading, explanation reveal, wrong-answer tracking, and mission progression.
 */
router.post('/questions/:questionId/submit', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const questionId = String(req.params['questionId']);
    const { selectedOptionId } = SubmitAnswerSchema.parse(req.body);

    const [question] = await db
      .select()
      .from(questions)
      .where(eq(questions.id, questionId))
      .limit(1);

    if (!question) {
      throw new ApiError(404, 'QUESTION_NOT_FOUND', 'Question not found.');
    }

    const options = await db
      .select()
      .from(questionOptions)
      .where(eq(questionOptions.questionId, question.id));

    const chosen = options.find((o) => o.id === selectedOptionId);
    if (!chosen) {
      throw new ApiError(400, 'INVALID_OPTION', 'Selected option does not belong to this question.');
    }

    const correctOption = options.find((o) => o.isCorrect);
    const isCorrect = Boolean(chosen.isCorrect);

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
          selectedOptionId: chosen.id,
          wrongAttemptsCount: 1,
          reattemptedCount: 0,
          resolved: false,
        });
      } else {
        await db
          .update(studentWrongAnswers)
          .set({
            selectedOptionId: chosen.id,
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
      isCorrect,
      correctOptionId: correctOption?.id ?? null,
      correctLabel: correctOption?.label ?? null,
      explanation: question.explanation,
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

const TopicAssessmentSchema = z.object({
  mode: z.enum(['TIMED_PRACTICE', 'TOPIC_ASSESSMENT']),
  elapsedSeconds: z.coerce.number().int().min(1).max(7200).default(60),
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid(),
        selectedOptionId: z.string().uuid(),
      }),
    )
    .min(1),
});

/**
 * POST /api/v1/aptitude/topics/:topicId/assessment
 * Grades timed practice & topic assessments deterministically and advances SPEED/MOCK_TEST/WEEKLY_CHALLENGE missions.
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
      isCorrect: boolean;
      correctOptionId: string | null;
      explanation: string;
    }> = [];

    for (const ans of body.answers) {
      const q = questionMap.get(ans.questionId);
      if (!q) continue;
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
        isCorrect,
        correctOptionId: correctOpt?.id ?? null,
        explanation: q.explanation,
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
        difficulty: questions.difficulty,
        explanation: questions.explanation,
      })
      .from(studentWrongAnswers)
      .innerJoin(questions, eq(studentWrongAnswers.questionId, questions.id))
      .leftJoin(aptitudeTopics, eq(studentWrongAnswers.topicId, aptitudeTopics.id))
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
        // Only reveal explanation once resolved; keep unresolved items clean for reattempt!
        explanation: r.resolved ? r.explanation : null,
        options: optionsByQ.get(r.questionId) ?? [],
      })),
    });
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
});

router.post('/ai/explain-concept', aiRateLimiter, async (req: AuthRequest, res, next) => {
  try {
    const body = ExplainConceptSchema.parse(req.body);
    const [topic] = await db
      .select({
        name: aptitudeTopics.name,
        subjectName: aptitudeSubjects.name,
      })
      .from(aptitudeTopics)
      .innerJoin(aptitudeSubjects, eq(aptitudeTopics.subjectId, aptitudeSubjects.id))
      .where(eq(aptitudeTopics.id, body.topicId))
      .limit(1);

    if (!topic) throw new ApiError(404, 'TOPIC_NOT_FOUND', 'Topic not found.');

    const result = await explainAptitudeConceptWithGemini({
      topicName: topic.name,
      subjectName: topic.subjectName,
      specificQuestion: body.specificQuestion,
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
