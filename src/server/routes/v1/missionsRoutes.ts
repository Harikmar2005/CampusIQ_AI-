import { Router } from 'express';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../../db/index.ts';
import {
  codingSubmissions,
  missionTasks,
  studentTopicProgress,
  studentWrongAnswers,
  testAttempts,
} from '../../../db/schema.ts';
import {
  assertTenantAccess,
  requireAuth,
  requireRole,
  type AuthRequest,
} from '../../middleware/auth.ts';
import { ApiError } from '../../middleware/errorHandler.ts';
import {
  awardVerifiedTaskCompletion,
  claimSevenDayStreakReward,
  getOrGenerateDailyMissionsForStudent,
  getStudentGamificationSummary,
  getStudentStreakDetails,
} from '../../services/domain/missionService.ts';

const router = Router();

router.use(requireAuth, requireRole('STUDENT'));

router.get('/today', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);

    const [{ dailyMission, tasks }, gamification] = await Promise.all([
      getOrGenerateDailyMissionsForStudent({
        studentId: authUser.id,
        collegeId,
      }),
      getStudentGamificationSummary({
        studentId: authUser.id,
        collegeId,
      }),
    ]);

    const completionPercent =
      dailyMission.totalTasks > 0
        ? Math.round((dailyMission.completedTasks / dailyMission.totalTasks) * 100)
        : 0;

    res.json({
      dailyMission: {
        ...dailyMission,
        completionPercent,
      },
      tasks,
      gamification,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/regenerate', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);

    const [{ dailyMission, tasks }, gamification] = await Promise.all([
      getOrGenerateDailyMissionsForStudent({
        studentId: authUser.id,
        collegeId,
        forceRegeneratePending: true,
      }),
      getStudentGamificationSummary({
        studentId: authUser.id,
        collegeId,
      }),
    ]);

    const completionPercent =
      dailyMission.totalTasks > 0
        ? Math.round((dailyMission.completedTasks / dailyMission.totalTasks) * 100)
        : 0;

    res.json({
      dailyMission: {
        ...dailyMission,
        completionPercent,
      },
      tasks,
      gamification,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Backend-verified mission completion endpoint.
 * Never trusts client claims blindly; validates actual DB evidence for the task type
 * and prevents duplicate XP awards via atomic xpAwarded guard.
 */
router.post('/tasks/:taskId/verify', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const taskId = String(req.params['taskId']);

    const [task] = await db
      .select()
      .from(missionTasks)
      .where(
        and(
          eq(missionTasks.id, taskId),
          eq(missionTasks.studentId, authUser.id),
          eq(missionTasks.collegeId, collegeId),
        ),
      )
      .limit(1);

    if (!task) {
      throw new ApiError(404, 'MISSION_TASK_NOT_FOUND', 'Mission task not found.');
    }

    if (task.xpAwarded) {
      res.json({
        verified: true,
        alreadyAwarded: true,
        xpAwardedNow: 0,
        message: 'Reward already claimed for this mission task.',
      });
      return;
    }

    // Verify underlying DB completion evidence based on taskType
    let evidenceMet = false;
    let remainingHint = task.completionCriteria;

    if (task.taskType === 'LEARN' && task.topicId) {
      const [tp] = await db
        .select()
        .from(studentTopicProgress)
        .where(
          and(
            eq(studentTopicProgress.studentId, authUser.id),
            eq(studentTopicProgress.topicId, task.topicId),
          ),
        )
        .limit(1);
      evidenceMet = Boolean(tp?.lessonCompleted);
      if (!evidenceMet) {
        remainingHint = 'Open the assigned lesson and mark it complete before verifying.';
      }
    } else if (task.taskType === 'PRACTICE') {
      const [{ totalAttempted }] = await db
        .select({ totalAttempted: sql<number>`coalesce(sum(${studentTopicProgress.questionsAttempted}), 0)::int` })
        .from(studentTopicProgress)
        .where(eq(studentTopicProgress.studentId, authUser.id));
      evidenceMet = task.progressCount >= task.targetCount || Number(totalAttempted) >= task.targetCount;
      if (!evidenceMet) {
        remainingHint = `Solve ${task.targetCount} practice questions to verify this mission.`;
      }
    } else if (task.taskType === 'SPEED') {
      const [{ timedCount }] = await db
        .select({ timedCount: sql<number>`count(*)::int` })
        .from(studentTopicProgress)
        .where(
          and(
            eq(studentTopicProgress.studentId, authUser.id),
            sql`${studentTopicProgress.timedPracticeBestScore} > 0`,
          ),
        );
      evidenceMet = task.progressCount >= task.targetCount || Number(timedCount) > 0;
      if (!evidenceMet) {
        remainingHint = 'Complete a timed speed practice drill inside any aptitude topic.';
      }
    } else if (task.taskType === 'CODING') {
      const [accepted] = await db
        .select({ id: codingSubmissions.id })
        .from(codingSubmissions)
        .where(
          and(
            eq(codingSubmissions.studentId, authUser.id),
            eq(codingSubmissions.status, 'ACCEPTED'),
          ),
        )
        .limit(1);
      evidenceMet = Boolean(accepted);
      if (!evidenceMet) {
        remainingHint = 'Submit an ACCEPTED coding solution before claiming coding mission XP.';
      }
    } else if (task.taskType === 'REVISION') {
      const [resolvedRow] = await db
        .select({ id: studentWrongAnswers.id })
        .from(studentWrongAnswers)
        .where(
          and(
            eq(studentWrongAnswers.studentId, authUser.id),
            eq(studentWrongAnswers.resolved, true),
          ),
        )
        .limit(1);
      evidenceMet = task.progressCount >= task.targetCount || Boolean(resolvedRow);
      if (!evidenceMet) {
        remainingHint = 'Resolve at least one missed question in the Revision Centre.';
      }
    } else if (task.taskType === 'MOCK_TEST' || task.taskType === 'WEEKLY_CHALLENGE') {
      const [{ passedCount }] = await db
        .select({ passedCount: sql<number>`count(*)::int` })
        .from(studentTopicProgress)
        .where(
          and(
            eq(studentTopicProgress.studentId, authUser.id),
            sql`${studentTopicProgress.assessmentBestScore} >= 60`,
          ),
        );
      const [attempt] = await db
        .select({ id: testAttempts.id })
        .from(testAttempts)
        .where(eq(testAttempts.studentId, authUser.id))
        .limit(1);
      evidenceMet =
        task.progressCount >= task.targetCount ||
        Number(passedCount) > 0 ||
        (task.taskType === 'MOCK_TEST' && Boolean(attempt));
      if (!evidenceMet) {
        remainingHint = 'Complete a topic assessment (60%+ for Weekly Challenge) to verify.';
      }
    }

    if (!evidenceMet) {
      res.status(400).json({
        error: {
          code: 'CRITERIA_NOT_MET',
          message: remainingHint,
        },
      });
      return;
    }

    const result = await awardVerifiedTaskCompletion({
      studentId: authUser.id,
      collegeId,
      taskId: task.id,
      eventType: `VERIFIED_${task.taskType}`,
      deltaCount: task.targetCount,
    });

    res.json({
      verified: true,
      alreadyAwarded: false,
      xpAwardedNow: result.xpAwardedNow,
      unlockedBadges: result.unlockedBadges,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/streak', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const clientDate =
      typeof req.query['date'] === 'string' ? req.query['date'] : undefined;

    const details = await getStudentStreakDetails({
      studentId: authUser.id,
      collegeId,
      clientDate,
    });

    res.json(details);
  } catch (error) {
    next(error);
  }
});

router.post('/streak/claim-reward', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const clientDate =
      typeof req.body?.date === 'string' ? req.body.date : undefined;

    const result = await claimSevenDayStreakReward({
      studentId: authUser.id,
      collegeId,
      clientDate,
    });

    if (!result.claimed) {
      res.status(400).json({
        error: {
          code: 'STREAK_REWARD_LOCKED',
          message: `Complete ${result.daysRemaining ?? 7} more consecutive day(s) to unlock this reward.`,
        },
      });
      return;
    }

    const details = await getStudentStreakDetails({
      studentId: authUser.id,
      collegeId,
      clientDate,
    });

    res.json({
      ...result,
      streak: details,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
