import { Router } from 'express';
import { and, desc, eq, isNull, or } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../../db/index.ts';
import {
  assessments,
  batches,
  codingProblems,
  codingSubmissions,
  companies,
  departments,
  driveApplications,
  learningProgress,
  notifications,
  placementDrives,
  studentDailyMissions,
  studentProfiles,
  studentStreaks,
  studentTopicProgress,
  studentXp,
  studyPlans,
  studyPlanTasks,
  testAttempts,
  testCases,
} from '../../../db/schema.ts';
import {
  assertTenantAccess,
  requireAuth,
  requireRole,
  type AuthRequest,
} from '../../middleware/auth.ts';
import { ApiError } from '../../middleware/errorHandler.ts';
import { aiRateLimiter } from '../../middleware/security.ts';
import { generateStructuredTutorHint } from '../../services/ai/geminiClient.ts';
import {
  computeStudentLevel,
  getUtcDateString,
  recordVerifiedLearningEvent,
} from '../../services/domain/missionService.ts';
import {
  calculateDeterministicReadiness,
  evaluateDriveEligibility,
} from '../../services/domain/readinessService.ts';
import { executeWithJudge0 } from '../../services/integrations/judge0Adapter.ts';

const router = Router();

router.use(requireAuth, requireRole('STUDENT'));

router.get('/dashboard', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);

    const [profile] = await db
      .select()
      .from(studentProfiles)
      .where(and(eq(studentProfiles.userId, authUser.id), eq(studentProfiles.collegeId, collegeId)))
      .limit(1);

    let departmentName: string | null = null;
    if (profile?.departmentId) {
      const [dept] = await db
        .select({ name: departments.name, code: departments.code })
        .from(departments)
        .where(eq(departments.id, profile.departmentId))
        .limit(1);
      departmentName = dept ? `${dept.name} (${dept.code})` : null;
    }

    let batchInfo: { name: string; graduationYear: number } | null = null;
    if (profile?.batchId) {
      const [batch] = await db
        .select({ name: batches.name, graduationYear: batches.graduationYear })
        .from(batches)
        .where(eq(batches.id, profile.batchId))
        .limit(1);
      batchInfo = batch ?? null;
    }

    const activeAssessments = await db
      .select({
        id: assessments.id,
        title: assessments.title,
        assessmentType: assessments.assessmentType,
        durationMinutes: assessments.durationMinutes,
        totalMarks: assessments.totalMarks,
        startsAt: assessments.startsAt,
        endsAt: assessments.endsAt,
      })
      .from(assessments)
      .where(and(eq(assessments.collegeId, collegeId), eq(assessments.isPublished, true)))
      .orderBy(desc(assessments.createdAt))
      .limit(10);

    const attempts = await db
      .select({
        id: testAttempts.id,
        assessmentId: testAttempts.assessmentId,
        status: testAttempts.status,
        score: testAttempts.score,
        maxScore: testAttempts.maxScore,
        submittedAt: testAttempts.submittedAt,
      })
      .from(testAttempts)
      .where(and(eq(testAttempts.collegeId, collegeId), eq(testAttempts.studentId, authUser.id)))
      .orderBy(desc(testAttempts.startedAt))
      .limit(10);

    const progressRows = await db
      .select()
      .from(learningProgress)
      .where(and(eq(learningProgress.collegeId, collegeId), eq(learningProgress.studentId, authUser.id)));

    const topicProgressRows = await db
      .select()
      .from(studentTopicProgress)
      .where(and(eq(studentTopicProgress.collegeId, collegeId), eq(studentTopicProgress.studentId, authUser.id)));

    const [xpRow] = await db
      .select()
      .from(studentXp)
      .where(eq(studentXp.studentId, authUser.id))
      .limit(1);

    const [streakRow] = await db
      .select()
      .from(studentStreaks)
      .where(eq(studentStreaks.studentId, authUser.id))
      .limit(1);

    const todayStr = getUtcDateString();
    const [todayMissionRow] = await db
      .select()
      .from(studentDailyMissions)
      .where(and(eq(studentDailyMissions.studentId, authUser.id), eq(studentDailyMissions.missionDate, todayStr)))
      .limit(1);

    const codingProblemRows = await db
      .select({
        id: codingProblems.id,
        title: codingProblems.title,
        difficulty: codingProblems.difficulty,
        topics: codingProblems.topics,
      })
      .from(codingProblems)
      .where(or(isNull(codingProblems.collegeId), eq(codingProblems.collegeId, collegeId)))
      .limit(10);

    const acceptedSubmissions = await db
      .select({ problemId: codingSubmissions.problemId })
      .from(codingSubmissions)
      .where(
        and(
          eq(codingSubmissions.collegeId, collegeId),
          eq(codingSubmissions.studentId, authUser.id),
          eq(codingSubmissions.status, 'ACCEPTED'),
        ),
      );

    const plans = await db
      .select()
      .from(studyPlans)
      .where(and(eq(studyPlans.collegeId, collegeId), eq(studyPlans.studentId, authUser.id)))
      .orderBy(desc(studyPlans.createdAt))
      .limit(1);

    const tasks = plans[0]
      ? await db
          .select()
          .from(studyPlanTasks)
          .where(eq(studyPlanTasks.studyPlanId, plans[0].id))
          .orderBy(studyPlanTasks.weekNumber)
      : [];

    const openDrivesRaw = await db
      .select({
        id: placementDrives.id,
        roleTitle: placementDrives.roleTitle,
        ctcPackage: placementDrives.ctcPackage,
        location: placementDrives.location,
        minCgpa: placementDrives.minCgpa,
        maxBacklogs: placementDrives.maxBacklogs,
        eligibleGraduationYear: placementDrives.eligibleGraduationYear,
        status: placementDrives.status,
        applicationDeadline: placementDrives.applicationDeadline,
        companyName: companies.name,
        companyIndustry: companies.industry,
      })
      .from(placementDrives)
      .innerJoin(companies, eq(placementDrives.companyId, companies.id))
      .where(and(eq(placementDrives.collegeId, collegeId), eq(placementDrives.status, 'OPEN')))
      .orderBy(desc(placementDrives.createdAt))
      .limit(10);

    const applications = await db
      .select({
        driveId: driveApplications.driveId,
        status: driveApplications.status,
      })
      .from(driveApplications)
      .where(and(eq(driveApplications.collegeId, collegeId), eq(driveApplications.studentId, authUser.id)));

    const appMap = new Map(applications.map((a) => [a.driveId, a.status]));
    const studentCgpa = Number(profile?.cgpa ?? 0);
    const studentBacklogs = profile?.activeBacklogs ?? 0;

    const drives = openDrivesRaw.map((d) => {
      const eligibility = evaluateDriveEligibility({
        studentCgpa,
        studentBacklogs,
        studentGradYear: batchInfo?.graduationYear ?? null,
        driveMinCgpa: Number(d.minCgpa),
        driveMaxBacklogs: d.maxBacklogs,
        driveGradYear: d.eligibleGraduationYear,
      });
      return {
        ...d,
        eligible: eligibility.eligible,
        eligibilityReasons: eligibility.reasons,
        applicationStatus: appMap.get(d.id) ?? null,
      };
    });

    const userNotifications = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, authUser.id))
      .orderBy(desc(notifications.createdAt))
      .limit(8);

    // Deterministic readiness score calculation combining topic progress + learning progress
    const completedTasksCount = tasks.filter((t) => t.isCompleted).length;
    const studyPlanCompletionRatio = tasks.length > 0 ? completedTasksCount / tasks.length : 0;
    const solvedUniqueCount = new Set(acceptedSubmissions.map((s) => s.problemId)).size;
    const codingSolvedRatio =
      codingProblemRows.length > 0 ? solvedUniqueCount / codingProblemRows.length : 0;

    const legacyAptitudeAvg =
      progressRows.length > 0
        ? progressRows.reduce((acc, r) => acc + r.masteryPercent, 0) / progressRows.length
        : 0;
    const topicProgressAvg =
      topicProgressRows.length > 0
        ? topicProgressRows.reduce((acc, r) => acc + r.completionPercent, 0) / topicProgressRows.length
        : 0;
    const aptitudeAveragePercent =
      topicProgressRows.length > 0 && progressRows.length > 0
        ? (legacyAptitudeAvg + topicProgressAvg) / 2
        : topicProgressRows.length > 0
          ? topicProgressAvg
          : legacyAptitudeAvg;

    const mockTestAveragePercent =
      attempts.length > 0
        ? attempts.reduce(
            (acc, a) => acc + (Number(a.maxScore) > 0 ? (Number(a.score) / Number(a.maxScore)) * 100 : 0),
            0,
          ) / attempts.length
        : 0;

    const readiness = calculateDeterministicReadiness({
      aptitudeAveragePercent,
      codingSolvedRatio,
      mockTestAveragePercent,
      studyPlanCompletionRatio,
      cgpa: studentCgpa,
    });

    const levelInfo = computeStudentLevel(xpRow?.totalXp ?? 0);

    res.json({
      profile: profile
        ? {
            ...profile,
            departmentName,
            batchName: batchInfo?.name ?? null,
            graduationYear: batchInfo?.graduationYear ?? null,
          }
        : null,
      readiness,
      gamificationSummary: {
        totalXp: xpRow?.totalXp ?? 0,
        level: levelInfo.level,
        currentDailyStreak: streakRow?.currentDailyStreak ?? 0,
        missionsCompletedToday: todayMissionRow?.completedTasks ?? 0,
        missionsTotalToday: todayMissionRow?.totalTasks ?? 0,
        topicsMastered: topicProgressRows.filter((t) => t.masteryStatus === 'MASTERED').length,
      },
      assessments: activeAssessments,
      recentAttempts: attempts,
      codingProblems: codingProblemRows,
      studyPlan: plans[0] ?? null,
      studyPlanTasks: tasks,
      placementDrives: drives,
      notifications: userNotifications,
    });
  } catch (error) {
    next(error);
  }
});

const ToggleTaskSchema = z.object({
  isCompleted: z.boolean(),
});

router.patch('/study-tasks/:taskId', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const { isCompleted } = ToggleTaskSchema.parse(req.body);

    const [taskRow] = await db
      .select({
        taskId: studyPlanTasks.id,
        studentId: studyPlans.studentId,
        collegeId: studyPlans.collegeId,
      })
      .from(studyPlanTasks)
      .innerJoin(studyPlans, eq(studyPlanTasks.studyPlanId, studyPlans.id))
      .where(eq(studyPlanTasks.id, String(req.params['taskId'])))
      .limit(1);

    if (!taskRow) {
      throw new ApiError(404, 'TASK_NOT_FOUND', 'Study plan task not found.');
    }

    if (taskRow.collegeId !== collegeId || taskRow.studentId !== authUser.id) {
      throw new ApiError(403, 'FORBIDDEN', 'You do not have permission to modify this study task.');
    }

    const [updated] = await db
      .update(studyPlanTasks)
      .set({ isCompleted })
      .where(eq(studyPlanTasks.id, taskRow.taskId))
      .returning();

    res.json({ task: updated });
  } catch (error) {
    next(error);
  }
});

const TutorHintSchema = z.object({
  topic: z.string().trim().min(2).max(120),
  questionPrompt: z.string().trim().min(5).max(2000),
  studentAttemptSummary: z.string().trim().max(1000).default('No attempt details provided yet.'),
});

router.post('/tutor/hint', aiRateLimiter, async (req: AuthRequest, res, next) => {
  try {
    const payload = TutorHintSchema.parse(req.body);
    const result = await generateStructuredTutorHint(payload);

    if (!result.configured) {
      res.status(503).json({
        error: {
          code: 'GEMINI_UNCONFIGURED',
          message: result.message,
        },
      });
      return;
    }

    res.json({
      aiGenerated: true,
      promptVersion: result.promptVersion,
      model: result.model,
      guidance: result.data,
    });
  } catch (error) {
    next(error);
  }
});

const CodingUuidSchema = z.string().uuid();

router.get('/coding/problems/:problemId', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const problemId = CodingUuidSchema.parse(String(req.params['problemId']));

    const [problem] = await db
      .select({
        id: codingProblems.id,
        title: codingProblems.title,
        slug: codingProblems.slug,
        difficulty: codingProblems.difficulty,
        topics: codingProblems.topics,
        statement: codingProblems.statement,
        constraints: codingProblems.constraints,
        sampleInput: codingProblems.sampleInput,
        sampleOutput: codingProblems.sampleOutput,
        starterCode: codingProblems.starterCode,
        timeLimitMs: codingProblems.timeLimitMs,
        memoryLimitKb: codingProblems.memoryLimitKb,
      })
      .from(codingProblems)
      .where(
        and(
          eq(codingProblems.id, problemId),
          or(isNull(codingProblems.collegeId), eq(codingProblems.collegeId, collegeId)),
        ),
      )
      .limit(1);

    if (!problem) {
      throw new ApiError(404, 'PROBLEM_NOT_FOUND', 'Coding problem not found.');
    }

    const visibleCases = await db
      .select({
        id: testCases.id,
        inputData: testCases.inputData,
        expectedOutput: testCases.expectedOutput,
        orderIndex: testCases.orderIndex,
      })
      .from(testCases)
      .where(and(eq(testCases.problemId, problem.id), eq(testCases.isHidden, false)))
      .orderBy(testCases.orderIndex);

    const recentSubmissions = await db
      .select({
        id: codingSubmissions.id,
        language: codingSubmissions.language,
        status: codingSubmissions.status,
        passedCases: codingSubmissions.passedCases,
        totalCases: codingSubmissions.totalCases,
        executionTimeMs: codingSubmissions.executionTimeMs,
        memoryUsedKb: codingSubmissions.memoryUsedKb,
        createdAt: codingSubmissions.createdAt,
      })
      .from(codingSubmissions)
      .where(
        and(
          eq(codingSubmissions.collegeId, collegeId),
          eq(codingSubmissions.studentId, authUser.id),
          eq(codingSubmissions.problemId, problem.id),
        ),
      )
      .orderBy(desc(codingSubmissions.createdAt))
      .limit(12);

    res.json({
      problem,
      sampleCases: visibleCases,
      recentSubmissions,
    });
  } catch (error) {
    next(error);
  }
});

const CodingSubmissionSchema = z.object({
  language: z.enum(['PYTHON', 'C', 'CPP', 'JAVA', 'JAVASCRIPT']),
  sourceCode: z.string().trim().min(1).max(20000),
  customStdin: z.string().max(4000).optional(),
});

router.post('/coding/problems/:problemId/submit', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const problemId = CodingUuidSchema.parse(String(req.params['problemId']));
    const payload = CodingSubmissionSchema.parse(req.body);

    const [problem] = await db
      .select({
        id: codingProblems.id,
        sampleInput: codingProblems.sampleInput,
        sampleOutput: codingProblems.sampleOutput,
        timeLimitMs: codingProblems.timeLimitMs,
        memoryLimitKb: codingProblems.memoryLimitKb,
      })
      .from(codingProblems)
      .where(
        and(
          eq(codingProblems.id, problemId),
          or(isNull(codingProblems.collegeId), eq(codingProblems.collegeId, collegeId)),
        ),
      )
      .limit(1);

    if (!problem) {
      throw new ApiError(404, 'PROBLEM_NOT_FOUND', 'Coding problem not found.');
    }

    const usingCustomInput = payload.customStdin !== undefined && payload.customStdin.length > 0;
    const execution = await executeWithJudge0({
      language: payload.language,
      sourceCode: payload.sourceCode,
      stdin: usingCustomInput ? payload.customStdin! : problem.sampleInput,
      expectedOutput: usingCustomInput ? undefined : problem.sampleOutput,
      timeLimitSeconds: Math.max(1, Math.ceil(problem.timeLimitMs / 1000)),
      memoryLimitKb: problem.memoryLimitKb,
    });

    const passedCases = execution.status === 'ACCEPTED' ? 1 : 0;
    const totalCases = usingCustomInput ? 0 : 1;

    const [submission] = await db
      .insert(codingSubmissions)
      .values({
        collegeId,
        studentId: authUser.id,
        problemId: problem.id,
        language: payload.language,
        sourceCode: payload.sourceCode,
        status: execution.status,
        passedCases,
        totalCases,
        executionTimeMs: execution.timeMs,
        memoryUsedKb: execution.memoryKb,
        judge0Token: execution.judge0Token,
      })
      .returning({
        id: codingSubmissions.id,
        language: codingSubmissions.language,
        status: codingSubmissions.status,
        passedCases: codingSubmissions.passedCases,
        totalCases: codingSubmissions.totalCases,
        executionTimeMs: codingSubmissions.executionTimeMs,
        memoryUsedKb: codingSubmissions.memoryUsedKb,
        createdAt: codingSubmissions.createdAt,
      });

    let missionReward: { xpAwardedNow: number; unlockedBadges: string[] } | null = null;
    if (!usingCustomInput && execution.status === 'ACCEPTED') {
      missionReward = await recordVerifiedLearningEvent({
        studentId: authUser.id,
        collegeId,
        eventType: 'CODING_ACCEPTED',
        referenceId: submission.id,
      });
    }

    res.status(execution.configured ? 200 : 202).json({
      execution,
      submission,
      missionReward,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
