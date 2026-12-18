import { Router } from 'express';
import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../../db/index.ts';
import {
  aptitudeTopics,
  assessments,
  batches,
  questionOptions,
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
        difficulty: questions.difficulty,
        prompt: questions.prompt,
        explanation: questions.explanation,
        createdAt: questions.createdAt,
        creatorName: users.fullName,
      })
      .from(questions)
      .leftJoin(aptitudeTopics, eq(questions.aptitudeTopicId, aptitudeTopics.id))
      .leftJoin(users, eq(questions.createdById, users.id))
      .where(
        and(
          eq(questions.collegeId, collegeId),
          eq(questions.isAiGenerated, true),
          eq(questions.isVerified, false),
        ),
      )
      .orderBy(desc(questions.createdAt))
      .limit(20);

    const pendingQIds = pendingAiRaw.map((q) => q.id);
    const pendingOptionsRaw =
      pendingQIds.length > 0
        ? await db
            .select({
              id: questionOptions.id,
              questionId: questionOptions.questionId,
              label: questionOptions.label,
              optionText: questionOptions.optionText,
              isCorrect: questionOptions.isCorrect,
            })
            .from(questionOptions)
            .where(inArray(questionOptions.questionId, pendingQIds))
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

    res.json({
      trainerProfile: trainerProfile ?? null,
      assignments,
      batches: collegeBatches,
      cohortStudents,
      assessments: collegeAssessments,
      pendingAiQuestions,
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
  decision: z.enum(['APPROVE', 'REJECT']),
});

router.post('/questions/:questionId/verify', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const questionId = String(req.params['questionId']);
    const { decision } = VerifyQuestionSchema.parse(req.body);

    const [existing] = await db
      .select()
      .from(questions)
      .where(and(eq(questions.id, questionId), eq(questions.collegeId, collegeId)))
      .limit(1);

    if (!existing) {
      throw new ApiError(404, 'QUESTION_NOT_FOUND', 'Question not found in your college tenant.');
    }

    if (decision === 'APPROVE') {
      const [updated] = await db
        .update(questions)
        .set({ isVerified: true })
        .where(and(eq(questions.id, questionId), eq(questions.collegeId, collegeId)))
        .returning();

      await writeAuditLog({
        collegeId,
        actorId: authUser.id,
        actorRole: authUser.role,
        action: 'AI_QUESTION_VERIFIED',
        resourceType: 'QUESTION',
        resourceId: questionId,
        metadata: { topic: existing.topic, difficulty: existing.difficulty },
        ipAddress: req.ip ?? null,
      });

      res.json({ verified: true, decision, question: updated });
      return;
    }

    await db
      .delete(questions)
      .where(
        and(
          eq(questions.id, questionId),
          eq(questions.collegeId, collegeId),
          eq(questions.isVerified, false),
        ),
      );

    await writeAuditLog({
      collegeId,
      actorId: authUser.id,
      actorRole: authUser.role,
      action: 'AI_QUESTION_REJECTED',
      resourceType: 'QUESTION',
      resourceId: questionId,
      metadata: { topic: existing.topic },
      ipAddress: req.ip ?? null,
    });

    res.json({ verified: false, decision });
  } catch (error) {
    next(error);
  }
});

export default router;
