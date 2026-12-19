import { Router } from 'express';
import { and, asc, desc, eq, inArray, isNull, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../../db/index.ts';
import {
  aptitudeCategories,
  aptitudeSubjects,
  aptitudeTopics,
  assessments,
  batches,
  questionOptions,
  questionReports,
  questions,
  studentDailyMissions,
  studentProfiles,
  studentStreaks,
  studentTopicProgress,
  studentXp,
  trainerAssignments,
  trainers,
  users,
} from '../../../db/schema.ts';
import {
  assertTenantAccess,
  requireAuth,
  requireRole,
  writeAuditLog,
  type AuthRequest,
} from '../../middleware/auth.ts';
import { ApiError } from '../../middleware/errorHandler.ts';
import { getUtcDateString } from '../../services/domain/missionService.ts';
import { validateVisualQuestion } from '../../../db/visualBank/validator.ts';
import { renderVisualDiagramSvg } from '../../../lib/visualDiagrams/svgGenerators.ts';
import { safeImageUrl } from '../../../lib/visualDiagrams/geometryMath.ts';
import { VisualDiagramSpecSchema, type VisualDiagramSpec } from '../../../lib/visualDiagrams/types.ts';

const router = Router();

router.use(requireAuth, requireRole('TRAINER'));

router.get('/dashboard', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const today = getUtcDateString();

    const [trainerProfile] = await db
      .select()
      .from(trainers)
      .where(and(eq(trainers.userId, authUser.id), eq(trainers.collegeId, collegeId)))
      .limit(1);

    const assignments = trainerProfile
      ? await db
          .select({
            id: trainerAssignments.id,
            batchId: trainerAssignments.batchId,
            batchName: batches.name,
            graduationYear: batches.graduationYear,
            subjectArea: trainerAssignments.subjectArea,
            scheduleSummary: trainerAssignments.scheduleSummary,
          })
          .from(trainerAssignments)
          .innerJoin(batches, eq(trainerAssignments.batchId, batches.id))
          .where(
            and(
              eq(trainerAssignments.collegeId, collegeId),
              eq(trainerAssignments.trainerId, trainerProfile.id),
            ),
          )
      : [];

    const assignedBatchIds = assignments.map((a) => a.batchId);

    const rawCohortStudents =
      assignedBatchIds.length > 0
        ? await db
            .select({
              userId: users.id,
              fullName: users.fullName,
              rollNumber: studentProfiles.rollNumber,
              cgpa: studentProfiles.cgpa,
              readinessScore: studentProfiles.readinessScore,
              batchId: studentProfiles.batchId,
            })
            .from(studentProfiles)
            .innerJoin(users, eq(studentProfiles.userId, users.id))
            .where(
              and(
                eq(studentProfiles.collegeId, collegeId),
                inArray(studentProfiles.batchId, assignedBatchIds),
              ),
            )
            .limit(30)
        : [];

    const studentIds = rawCohortStudents.map((s) => s.userId);
    const xpRows =
      studentIds.length > 0
        ? await db
            .select()
            .from(studentXp)
            .where(and(eq(studentXp.collegeId, collegeId), inArray(studentXp.studentId, studentIds)))
        : [];

    const streakRows =
      studentIds.length > 0
        ? await db
            .select()
            .from(studentStreaks)
            .where(and(eq(studentStreaks.collegeId, collegeId), inArray(studentStreaks.studentId, studentIds)))
        : [];

    const dailyRows =
      studentIds.length > 0
        ? await db
            .select()
            .from(studentDailyMissions)
            .where(
              and(
                eq(studentDailyMissions.collegeId, collegeId),
                eq(studentDailyMissions.missionDate, today),
                inArray(studentDailyMissions.studentId, studentIds),
              ),
            )
        : [];

    const masteryCountsRaw =
      studentIds.length > 0
        ? await db
            .select({
              studentId: studentTopicProgress.studentId,
              masteredCount: sql<number>`count(*) filter (where ${studentTopicProgress.masteryStatus} = 'MASTERED')::int`,
              lessonsCompleted: sql<number>`count(*) filter (where ${studentTopicProgress.lessonCompleted} = true)::int`,
            })
            .from(studentTopicProgress)
            .where(
              and(
                eq(studentTopicProgress.collegeId, collegeId),
                inArray(studentTopicProgress.studentId, studentIds),
              ),
            )
            .groupBy(studentTopicProgress.studentId)
        : [];

    const xpMap = new Map(xpRows.map((x) => [x.studentId, x]));
    const streakMap = new Map(streakRows.map((s) => [s.studentId, s]));
    const dailyMap = new Map(dailyRows.map((d) => [d.studentId, d]));
    const masteryMap = new Map(masteryCountsRaw.map((m) => [m.studentId, m]));

    const cohortStudents = rawCohortStudents.map((s) => {
      const xp = xpMap.get(s.userId);
      const st = streakMap.get(s.userId);
      const dm = dailyMap.get(s.userId);
      const mc = masteryMap.get(s.userId);
      const dailyMissionPercent =
        dm && dm.totalTasks > 0 ? Math.round((dm.completedTasks / dm.totalTasks) * 100) : 0;

      return {
        ...s,
        totalXp: xp?.totalXp ?? 0,
        weeklyXp: xp?.weeklyXp ?? 0,
        level: xp?.level ?? 1,
        currentDailyStreak: st?.currentDailyStreak ?? 0,
        dailyMissionPercent,
        masteredTopicsCount: Number(mc?.masteredCount ?? 0),
        lessonsCompletedCount: Number(mc?.lessonsCompleted ?? 0),
      };
    });

    const collegeBatches = await db
      .select({
        id: batches.id,
        name: batches.name,
        graduationYear: batches.graduationYear,
      })
      .from(batches)
      .where(eq(batches.collegeId, collegeId));

    const collegeAssessments = await db
      .select({
        id: assessments.id,
        title: assessments.title,
        assessmentType: assessments.assessmentType,
        durationMinutes: assessments.durationMinutes,
        totalMarks: assessments.totalMarks,
        isPublished: assessments.isPublished,
        batchId: assessments.batchId,
        createdAt: assessments.createdAt,
      })
      .from(assessments)
      .where(eq(assessments.collegeId, collegeId))
      .orderBy(desc(assessments.createdAt))
      .limit(15);

    const pendingAiRaw = await db
      .select({
        id: questions.id,
        topic: questions.topic,
        topicName: aptitudeTopics.name,
        subtopicTag: questions.subtopicTag,
        difficulty: questions.difficulty,
        prompt: questions.prompt,
        explanation: questions.explanation,
        visualType: questions.visualType,
        visualData: questions.visualData,
        imageUrl: questions.imageUrl,
        imageAltText: questions.imageAltText,
        verificationStatus: questions.verificationStatus,
        sourceType: questions.sourceType,
        formulaUsed: questions.formulaUsed,
        shortcutTip: questions.shortcutTip,
        createdAt: questions.createdAt,
        creatorName: users.fullName,
      })
      .from(questions)
      .leftJoin(aptitudeTopics, eq(questions.aptitudeTopicId, aptitudeTopics.id))
      .leftJoin(users, eq(questions.createdById, users.id))
      .where(
        and(
          eq(questions.isVerified, false),
          or(
            and(eq(questions.collegeId, collegeId), eq(questions.isAiGenerated, true)),
            and(
              or(eq(questions.collegeId, collegeId), isNull(questions.collegeId)),
              eq(questions.verificationStatus, 'AUTO_VALIDATED'),
            ),
          ),
        ),
      )
      .orderBy(desc(questions.createdAt))
      .limit(40);

    const collegeQuestionsRaw = await db
      .select({
        id: questions.id,
        aptitudeTopicId: questions.aptitudeTopicId,
        topic: questions.topic,
        topicName: aptitudeTopics.name,
        subtopicTag: questions.subtopicTag,
        difficulty: questions.difficulty,
        prompt: questions.prompt,
        explanation: questions.explanation,
        visualType: questions.visualType,
        visualData: questions.visualData,
        imageUrl: questions.imageUrl,
        imageAltText: questions.imageAltText,
        visualVersion: questions.visualVersion,
        sourceType: questions.sourceType,
        isVerified: questions.isVerified,
        verificationStatus: questions.verificationStatus,
        createdAt: questions.createdAt,
      })
      .from(questions)
      .leftJoin(aptitudeTopics, eq(questions.aptitudeTopicId, aptitudeTopics.id))
      .where(eq(questions.collegeId, collegeId))
      .orderBy(desc(questions.createdAt))
      .limit(40);

    const allQIds = Array.from(
      new Set([...pendingAiRaw.map((q) => q.id), ...collegeQuestionsRaw.map((q) => q.id)]),
    );
    const pendingOptionsRaw =
      allQIds.length > 0
        ? await db
            .select({
              id: questionOptions.id,
              questionId: questionOptions.questionId,
              label: questionOptions.label,
              optionText: questionOptions.optionText,
              isCorrect: questionOptions.isCorrect,
            })
            .from(questionOptions)
            .where(inArray(questionOptions.questionId, allQIds))
            .orderBy(asc(questionOptions.label))
        : [];

    const optionsByQ = new Map<string, typeof pendingOptionsRaw>();
    for (const o of pendingOptionsRaw) {
      const list = optionsByQ.get(o.questionId) ?? [];
      list.push(o);
      optionsByQ.set(o.questionId, list);
    }

    const pendingAiQuestions = pendingAiRaw.map((q) => ({
      ...q,
      options: optionsByQ.get(q.id) ?? [],
    }));

    const collegeQuestions = collegeQuestionsRaw.map((q) => ({
      ...q,
      options: optionsByQ.get(q.id) ?? [],
    }));

    const topicList = await db
      .select({
        id: aptitudeTopics.id,
        slug: aptitudeTopics.slug,
        name: aptitudeTopics.name,
        subjectCode: aptitudeSubjects.code,
        subjectName: aptitudeSubjects.name,
      })
      .from(aptitudeTopics)
      .innerJoin(aptitudeSubjects, eq(aptitudeTopics.subjectId, aptitudeSubjects.id))
      .orderBy(asc(aptitudeSubjects.displayOrder), asc(aptitudeTopics.displayOrder));

    const visualBankBySubject = await db
      .select({
        subjectName: aptitudeSubjects.name,
        visualCount: sql<number>`count(*) filter (where ${questions.visualType} <> 'NONE')::int`,
        publishedVisualCount: sql<number>`count(*) filter (where ${questions.visualType} <> 'NONE' and ${questions.verificationStatus} = 'PUBLISHED')::int`,
        easyCount: sql<number>`count(*) filter (where ${questions.visualType} <> 'NONE' and ${questions.difficulty} = 'EASY')::int`,
        mediumCount: sql<number>`count(*) filter (where ${questions.visualType} <> 'NONE' and ${questions.difficulty} = 'MEDIUM')::int`,
        hardCount: sql<number>`count(*) filter (where ${questions.visualType} <> 'NONE' and ${questions.difficulty} = 'HARD')::int`,
      })
      .from(questions)
      .innerJoin(aptitudeTopics, eq(questions.aptitudeTopicId, aptitudeTopics.id))
      .innerJoin(aptitudeSubjects, eq(aptitudeTopics.subjectId, aptitudeSubjects.id))
      .where(sql`${questions.collegeId} is null or ${questions.collegeId} = ${collegeId}`)
      .groupBy(aptitudeSubjects.name)
      .orderBy(asc(aptitudeSubjects.name));

    const reports = await db
      .select({
        id: questionReports.id,
        questionId: questionReports.questionId,
        questionPrompt: questions.prompt,
        topic: questions.topic,
        reason: questionReports.reason,
        details: questionReports.details,
        status: questionReports.status,
        reporterName: users.fullName,
        createdAt: questionReports.createdAt,
      })
      .from(questionReports)
      .innerJoin(questions, eq(questionReports.questionId, questions.id))
      .innerJoin(users, eq(questionReports.reportedById, users.id))
      .where(eq(questionReports.collegeId, collegeId))
      .orderBy(desc(questionReports.createdAt))
      .limit(30);

    const [{ autoValidatedPendingTotal }] = await db
      .select({ autoValidatedPendingTotal: sql<number>`count(*)::int` })
      .from(questions)
      .where(
        and(
          or(eq(questions.collegeId, collegeId), isNull(questions.collegeId)),
          eq(questions.verificationStatus, 'AUTO_VALIDATED'),
          eq(questions.isVerified, false),
        ),
      );

    res.json({
      trainerProfile: trainerProfile ?? null,
      assignments,
      batches: collegeBatches,
      cohortStudents,
      assessments: collegeAssessments,
      pendingAiQuestions,
      autoValidatedPendingTotal: Number(autoValidatedPendingTotal ?? 0),
      collegeQuestions,
      topics: topicList,
      visualBankStats: visualBankBySubject,
      questionReports: reports,
    });
  } catch (error) {
    next(error);
  }
});

const CreateAssessmentSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().max(1000).optional(),
  assessmentType: z.enum(['APTITUDE', 'CODING', 'TECHNICAL', 'MOCK_TEST', 'COMPANY_SPECIFIC']),
  batchId: z.string().uuid().optional().nullable(),
  durationMinutes: z.coerce.number().int().min(10).max(240),
  totalMarks: z.coerce.number().int().min(10).max(500),
  passingPercentage: z.coerce.number().int().min(1).max(100).default(60),
  isPublished: z.boolean().default(false),
});

router.post('/assessments', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const body = CreateAssessmentSchema.parse(req.body);

    const [created] = await db
      .insert(assessments)
      .values({
        collegeId,
        batchId: body.batchId ?? null,
        createdById: authUser.id,
        title: body.title,
        description: body.description ?? null,
        assessmentType: body.assessmentType,
        durationMinutes: body.durationMinutes,
        totalMarks: body.totalMarks,
        passingPercentage: body.passingPercentage,
        isPublished: body.isPublished,
      })
      .returning();

    await writeAuditLog({
      collegeId,
      actorId: authUser.id,
      actorRole: authUser.role,
      action: 'ASSESSMENT_CREATED',
      resourceType: 'ASSESSMENT',
      resourceId: created.id,
      metadata: { title: created.title, assessmentType: created.assessmentType },
      ipAddress: req.ip ?? null,
    });

    res.status(201).json({ assessment: created });
  } catch (error) {
    next(error);
  }
});

const VerifyQuestionSchema = z.object({
  decision: z.enum(['APPROVE', 'REJECT', 'MARK_REVIEWED']),
});

router.post('/questions/:questionId/verify', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const questionId = String(req.params['questionId']);
    const { decision } = VerifyQuestionSchema.parse(req.body);

    const scopeFilter = and(
      eq(questions.id, questionId),
      or(
        eq(questions.collegeId, collegeId),
        and(isNull(questions.collegeId), eq(questions.verificationStatus, 'AUTO_VALIDATED')),
      ),
    );

    const [existing] = await db
      .select()
      .from(questions)
      .where(scopeFilter)
      .limit(1);

    if (!existing) {
      throw new ApiError(404, 'QUESTION_NOT_FOUND', 'Question not found in your college tenant or auto-validated review queue.');
    }

    if (decision === 'APPROVE' || decision === 'MARK_REVIEWED') {
      const status = decision === 'APPROVE' ? 'PUBLISHED' : 'TRAINER_REVIEWED';
      const [updated] = await db
        .update(questions)
        .set({ isVerified: decision === 'APPROVE', verificationStatus: status })
        .where(scopeFilter)
        .returning();

      await writeAuditLog({
        collegeId,
        actorId: authUser.id,
        actorRole: authUser.role,
        action: decision === 'APPROVE' ? 'QUESTION_PUBLISHED' : 'QUESTION_REVIEWED',
        resourceType: 'QUESTION',
        resourceId: questionId,
        metadata: { topic: existing.topic, difficulty: existing.difficulty, status },
        ipAddress: req.ip ?? null,
      });

      res.json({ verified: decision === 'APPROVE', decision, question: updated });
      return;
    }

    const [rejected] = await db
      .update(questions)
      .set({ isVerified: false, verificationStatus: 'REJECTED' })
      .where(scopeFilter)
      .returning();

    await writeAuditLog({
      collegeId,
      actorId: authUser.id,
      actorRole: authUser.role,
      action: 'QUESTION_REJECTED',
      resourceType: 'QUESTION',
      resourceId: questionId,
      metadata: { topic: existing.topic },
      ipAddress: req.ip ?? null,
    });

    res.json({ verified: false, decision, question: rejected });
  } catch (error) {
    next(error);
  }
});

const VisualQuestionPayloadSchema = z.object({
  topicId: z.string().uuid(),
  subtopicTag: z.string().trim().min(2).max(120).optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
  prompt: z.string().trim().min(16).max(2000),
  explanation: z.string().trim().min(25).max(3000),
  visualType: z.enum(['NONE', 'SVG_GENERATOR', 'IMAGE_ASSET']).default('NONE'),
  visualData: VisualDiagramSpecSchema.nullable().optional(),
  imageUrl: z.string().trim().max(500).nullable().optional(),
  imageAltText: z.string().trim().max(400).optional().default(''),
  publishStatus: z.enum(['DRAFT', 'AUTO_VALIDATED', 'TRAINER_REVIEWED', 'PUBLISHED']).default('DRAFT'),
  options: z
    .array(
      z.object({
        label: z.enum(['A', 'B', 'C', 'D']),
        text: z.string().trim().min(1).max(300),
        isCorrect: z.boolean(),
      }),
    )
    .length(4),
});

router.post('/questions/validate-preview', async (req: AuthRequest, res, next) => {
  try {
    const body = VisualQuestionPayloadSchema.parse(req.body);
    const [topic] = await db
      .select({ slug: aptitudeTopics.slug })
      .from(aptitudeTopics)
      .where(eq(aptitudeTopics.id, body.topicId))
      .limit(1);

    const outcome = validateVisualQuestion({
      topicSlug: topic?.slug ?? 'custom--topic',
      subtopicTag: body.subtopicTag ?? 'General',
      difficulty: body.difficulty,
      prompt: body.prompt,
      explanation: body.explanation,
      options: body.options,
      visualType: body.visualType,
      visualData: (body.visualData as unknown as VisualDiagramSpec | null) ?? null,
      imageUrl: body.imageUrl ?? null,
      imageAltText: body.imageAltText,
    });

    const svgPreview =
      body.visualType === 'SVG_GENERATOR' && body.visualData && outcome.valid
        ? renderVisualDiagramSvg(body.visualData as unknown as VisualDiagramSpec, { theme: 'light' })
        : null;

    res.json({
      valid: outcome.valid,
      errors: outcome.errors,
      svgByteLength: outcome.svgByteLength ?? null,
      altText: svgPreview?.altText ?? body.imageAltText,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/questions', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const body = VisualQuestionPayloadSchema.parse(req.body);

    const [topic] = await db
      .select({
        id: aptitudeTopics.id,
        slug: aptitudeTopics.slug,
        name: aptitudeTopics.name,
      })
      .from(aptitudeTopics)
      .where(eq(aptitudeTopics.id, body.topicId))
      .limit(1);

    if (!topic) {
      throw new ApiError(404, 'TOPIC_NOT_FOUND', 'Selected aptitude topic not found.');
    }

    const sanitizedImageUrl = body.visualType === 'IMAGE_ASSET' ? safeImageUrl(body.imageUrl) : null;
    if (body.visualType === 'IMAGE_ASSET' && !sanitizedImageUrl) {
      throw new ApiError(400, 'INVALID_IMAGE_URL', 'Image URL must use https://, http://, or /assets/.');
    }

    const validation = validateVisualQuestion({
      topicSlug: topic.slug,
      subtopicTag: body.subtopicTag ?? topic.name,
      difficulty: body.difficulty,
      prompt: body.prompt,
      explanation: body.explanation,
      options: body.options,
      visualType: body.visualType,
      visualData: (body.visualData as unknown as VisualDiagramSpec | null) ?? null,
      imageUrl: sanitizedImageUrl,
      imageAltText: body.imageAltText,
    });

    if (!validation.valid) {
      res.status(400).json({
        error: {
          code: 'QUESTION_VALIDATION_FAILED',
          message: validation.errors.join(' '),
          details: validation.errors,
        },
      });
      return;
    }

    const [cat] = await db.select({ id: aptitudeCategories.id }).from(aptitudeCategories).limit(1);
    if (!cat) {
      throw new ApiError(500, 'CATEGORY_MISSING', 'Default aptitude category is missing.');
    }

    const finalStatus = body.publishStatus === 'PUBLISHED' ? 'PUBLISHED' : body.publishStatus === 'TRAINER_REVIEWED' ? 'TRAINER_REVIEWED' : 'AUTO_VALIDATED';
    const isVerified = finalStatus === 'PUBLISHED';

    const [created] = await db
      .insert(questions)
      .values({
        collegeId,
        categoryId: cat.id,
        aptitudeTopicId: topic.id,
        createdById: authUser.id,
        topic: topic.name,
        subtopicTag: body.subtopicTag ?? topic.name,
        difficulty: body.difficulty,
        questionType: 'MCQ_SINGLE',
        prompt: body.prompt,
        explanation: body.explanation,
        source: 'TRAINER_AUTHORED',
        provenance: `Trainer ${authUser.fullName} (${collegeId})`,
        isAiGenerated: false,
        isVerified,
        visualType: body.visualType,
        visualData: (body.visualData as unknown as VisualDiagramSpec | null) ?? null,
        imageUrl: sanitizedImageUrl,
        imageAltText: body.imageAltText || null,
        visualVersion: 1,
        sourceType: body.visualType === 'NONE' ? 'TRAINER_TEXT' : 'TRAINER_VISUAL',
        verificationStatus: finalStatus,
      })
      .returning();

    const createdOpts = await db
      .insert(questionOptions)
      .values(
        body.options.map((o) => ({
          questionId: created.id,
          label: o.label,
          optionText: o.text,
          isCorrect: o.isCorrect,
        })),
      )
      .returning();

    await writeAuditLog({
      collegeId,
      actorId: authUser.id,
      actorRole: authUser.role,
      action: 'VISUAL_QUESTION_CREATED',
      resourceType: 'QUESTION',
      resourceId: created.id,
      metadata: { topic: topic.name, visualType: created.visualType, status: finalStatus },
      ipAddress: req.ip ?? null,
    });

    res.status(201).json({ question: { ...created, options: createdOpts } });
  } catch (error) {
    next(error);
  }
});

router.patch('/questions/:questionId', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const questionId = String(req.params['questionId']);
    const body = VisualQuestionPayloadSchema.parse(req.body);

    const [existing] = await db
      .select()
      .from(questions)
      .where(and(eq(questions.id, questionId), eq(questions.collegeId, collegeId)))
      .limit(1);

    if (!existing) {
      throw new ApiError(404, 'QUESTION_NOT_FOUND', 'Question not found in your college tenant.');
    }

    const [topic] = await db
      .select({ id: aptitudeTopics.id, slug: aptitudeTopics.slug, name: aptitudeTopics.name })
      .from(aptitudeTopics)
      .where(eq(aptitudeTopics.id, body.topicId))
      .limit(1);

    if (!topic) {
      throw new ApiError(404, 'TOPIC_NOT_FOUND', 'Selected topic not found.');
    }

    const sanitizedImageUrl = body.visualType === 'IMAGE_ASSET' ? safeImageUrl(body.imageUrl) : null;
    const validation = validateVisualQuestion({
      topicSlug: topic.slug,
      subtopicTag: body.subtopicTag ?? topic.name,
      difficulty: body.difficulty,
      prompt: body.prompt,
      explanation: body.explanation,
      options: body.options,
      visualType: body.visualType,
      visualData: (body.visualData as unknown as VisualDiagramSpec | null) ?? null,
      imageUrl: sanitizedImageUrl,
      imageAltText: body.imageAltText,
    });

    if (!validation.valid) {
      res.status(400).json({ error: { code: 'QUESTION_VALIDATION_FAILED', message: validation.errors.join(' ') } });
      return;
    }

    const [updated] = await db
      .update(questions)
      .set({
        aptitudeTopicId: topic.id,
        topic: topic.name,
        subtopicTag: body.subtopicTag ?? topic.name,
        difficulty: body.difficulty,
        prompt: body.prompt,
        explanation: body.explanation,
        visualType: body.visualType,
        visualData: (body.visualData as unknown as VisualDiagramSpec | null) ?? null,
        imageUrl: sanitizedImageUrl,
        imageAltText: body.imageAltText || null,
        visualVersion: existing.visualVersion + 1,
        verificationStatus: body.publishStatus,
        isVerified: body.publishStatus === 'PUBLISHED',
      })
      .where(and(eq(questions.id, questionId), eq(questions.collegeId, collegeId)))
      .returning();

    await db.delete(questionOptions).where(eq(questionOptions.questionId, questionId));
    const opts = await db
      .insert(questionOptions)
      .values(
        body.options.map((o) => ({
          questionId,
          label: o.label,
          optionText: o.text,
          isCorrect: o.isCorrect,
        })),
      )
      .returning();

    res.json({ question: { ...updated, options: opts } });
  } catch (error) {
    next(error);
  }
});

const ResolveReportSchema = z.object({
  status: z.enum(['REVIEWED', 'RESOLVED', 'DISMISSED']),
  resolutionNote: z.string().trim().max(400).optional(),
});

router.patch('/reports/:reportId', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const reportId = String(req.params['reportId']);
    const body = ResolveReportSchema.parse(req.body);

    const [updated] = await db
      .update(questionReports)
      .set({
        status: body.status,
        resolvedById: authUser.id,
        resolutionNote: body.resolutionNote ?? null,
        updatedAt: new Date(),
      })
      .where(and(eq(questionReports.id, reportId), eq(questionReports.collegeId, collegeId)))
      .returning();

    if (!updated) {
      throw new ApiError(404, 'REPORT_NOT_FOUND', 'Report not found in your college tenant.');
    }

    res.json({ report: updated });
  } catch (error) {
    next(error);
  }
});

export default router;
