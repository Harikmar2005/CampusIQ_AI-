import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '../../../db/index.ts';
import { ensureAptitudeSyllabusSeeded } from '../../../db/aptitudeSeed.ts';
import {
  aptitudeTopics,
  codingSubmissions,
  dailyMissions,
  missionTasks,
  studentAchievements,
  studentDailyMissions,
  studentMissionProgress,
  studentProfiles,
  studentStreaks,
  studentTopicProgress,
  studentWrongAnswers,
  studentXp,
  testAttempts,
  users,
} from '../../../db/schema.ts';

export type MissionTaskType =
  | 'LEARN'
  | 'PRACTICE'
  | 'SPEED'
  | 'CODING'
  | 'REVISION'
  | 'MOCK_TEST'
  | 'WEEKLY_CHALLENGE';

export function getUtcDateString(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getUtcMonthBucket(date = new Date()): string {
  return date.toISOString().slice(0, 7);
}

export function getIsoWeekBucket(date = new Date()): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function computeStudentLevel(totalXp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
} {
  const xpPerLevel = 250;
  const safeXp = Math.max(0, totalXp);
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentLevelXp = safeXp % xpPerLevel;
  return {
    level,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
  };
}

export function computeTopicCompletionPercent(params: {
  lessonCompleted: boolean;
  questionsAttempted: number;
  questionsCorrect: number;
  timedPracticeBestScore: number;
  assessmentBestScore: number;
  /** Optional difficulty-aware guard: when supplied, requires at least 1 MEDIUM/HARD correct answer. */
  mediumOrHardCorrect?: number;
}): { completionPercent: number; masteryStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'MASTERED' } {
  const lessonPart = params.lessonCompleted ? 30 : 0;
  const practiceRatio = Math.min(1, params.questionsAttempted / 3);
  const accuracy =
    params.questionsAttempted > 0 ? params.questionsCorrect / params.questionsAttempted : 0;
  const practicePart = Math.round(practiceRatio * 25 + accuracy * 15);
  const timedPart = Math.round((Math.min(100, params.timedPracticeBestScore) / 100) * 15);
  const assessPart = Math.round((Math.min(100, params.assessmentBestScore) / 100) * 15);

  const completionPercent = Math.min(100, lessonPart + practicePart + timedPart + assessPart);

  const meetsDifficultyGate =
    params.mediumOrHardCorrect === undefined || params.mediumOrHardCorrect >= 1;

  let masteryStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'MASTERED' = 'NOT_STARTED';
  if (
    params.lessonCompleted &&
    params.questionsAttempted >= 3 &&
    params.questionsCorrect >= 3 &&
    accuracy >= 0.75 &&
    params.assessmentBestScore >= 75 &&
    meetsDifficultyGate
  ) {
    masteryStatus = 'MASTERED';
  } else if (completionPercent > 0 || params.questionsAttempted > 0) {
    masteryStatus = 'IN_PROGRESS';
  }

  return { completionPercent, masteryStatus };
}

export function computeUpdatedStreaks(params: {
  currentDailyStreak: number;
  longestDailyStreak: number;
  currentWeeklyStreak: number;
  longestWeeklyStreak: number;
  lastActiveDate: string | null;
  lastActiveWeek: string | null;
  todayDate: string;
  yesterdayDate: string;
  currentWeek: string;
  previousWeek: string;
}) {
  let nextDaily = params.currentDailyStreak;
  if (params.lastActiveDate === params.todayDate) {
    nextDaily = Math.max(1, params.currentDailyStreak);
  } else if (params.lastActiveDate === params.yesterdayDate) {
    nextDaily = params.currentDailyStreak + 1;
  } else {
    nextDaily = 1;
  }

  let nextWeekly = params.currentWeeklyStreak;
  if (params.lastActiveWeek === params.currentWeek) {
    nextWeekly = Math.max(1, params.currentWeeklyStreak);
  } else if (params.lastActiveWeek === params.previousWeek) {
    nextWeekly = params.currentWeeklyStreak + 1;
  } else {
    nextWeekly = 1;
  }

  return {
    currentDailyStreak: nextDaily,
    longestDailyStreak: Math.max(params.longestDailyStreak, nextDaily),
    currentWeeklyStreak: nextWeekly,
    longestWeeklyStreak: Math.max(params.longestWeeklyStreak, nextWeekly),
  };
}

export async function getOrGenerateDailyMissionsForStudent(params: {
  studentId: string;
  collegeId: string;
  forceRegeneratePending?: boolean;
}) {
  await ensureAptitudeSyllabusSeeded();
  const today = getUtcDateString();

  const [existingDaily] = await db
    .select()
    .from(studentDailyMissions)
    .where(
      and(
        eq(studentDailyMissions.studentId, params.studentId),
        eq(studentDailyMissions.missionDate, today),
      ),
    )
    .limit(1);

  if (existingDaily && !params.forceRegeneratePending) {
    const tasks = await db
      .select({
        id: missionTasks.id,
        title: missionTasks.title,
        description: missionTasks.description,
        taskType: missionTasks.taskType,
        topicId: missionTasks.topicId,
        topicName: aptitudeTopics.name,
        difficulty: missionTasks.difficulty,
        estimatedDurationMinutes: missionTasks.estimatedDurationMinutes,
        xpReward: missionTasks.xpReward,
        dueDate: missionTasks.dueDate,
        status: missionTasks.status,
        completionCriteria: missionTasks.completionCriteria,
        targetCount: missionTasks.targetCount,
        progressCount: missionTasks.progressCount,
        xpAwarded: missionTasks.xpAwarded,
        verifiedAt: missionTasks.verifiedAt,
      })
      .from(missionTasks)
      .leftJoin(aptitudeTopics, eq(missionTasks.topicId, aptitudeTopics.id))
      .where(eq(missionTasks.studentDailyMissionId, existingDaily.id))
      .orderBy(asc(missionTasks.createdAt));

    return { dailyMission: existingDaily, tasks };
  }

  // Gather personalization context from real DB progress
  const [profile] = await db
    .select({ targetRole: studentProfiles.targetRole })
    .from(studentProfiles)
    .where(eq(studentProfiles.userId, params.studentId))
    .limit(1);

  const topicProgressRows = await db
    .select()
    .from(studentTopicProgress)
    .where(eq(studentTopicProgress.studentId, params.studentId));

  const progressByTopicId = new Map(topicProgressRows.map((p) => [p.topicId, p]));

  const unresolvedWrong = await db
    .select({
      topicId: studentWrongAnswers.topicId,
      questionId: studentWrongAnswers.questionId,
    })
    .from(studentWrongAnswers)
    .where(
      and(
        eq(studentWrongAnswers.studentId, params.studentId),
        eq(studentWrongAnswers.resolved, false),
      ),
    )
    .limit(15);

  const acceptedCoding = await db
    .select({ id: codingSubmissions.id })
    .from(codingSubmissions)
    .where(
      and(
        eq(codingSubmissions.studentId, params.studentId),
        eq(codingSubmissions.status, 'ACCEPTED'),
      ),
    )
    .limit(5);

  const recentAttempts = await db
    .select({ id: testAttempts.id, score: testAttempts.score, maxScore: testAttempts.maxScore })
    .from(testAttempts)
    .where(eq(testAttempts.studentId, params.studentId))
    .orderBy(desc(testAttempts.startedAt))
    .limit(5);

  const allTopics = await db
    .select()
    .from(aptitudeTopics)
    .orderBy(asc(aptitudeTopics.displayOrder))
    .limit(40);

  const templateMissions = await db
    .select()
    .from(dailyMissions)
    .where(eq(dailyMissions.isActive, true));

  const templateByType = new Map(templateMissions.map((m) => [m.taskType, m]));

  // Select topics dynamically from student state
  const uncompletedLessonTopic =
    allTopics.find((t) => !progressByTopicId.get(t.id)?.lessonCompleted) ?? allTopics[0];

  const practiceTopic =
    allTopics.find((t) => {
      const p = progressByTopicId.get(t.id);
      return !p || p.masteryStatus !== 'MASTERED';
    }) ?? allTopics[1] ?? allTopics[0];

  const speedTopic =
    allTopics.find((t) => t.name === 'Percentages' || t.name === 'Time and Work') ??
    allTopics[2] ??
    allTopics[0];

  const wrongTopicId = unresolvedWrong.find((w) => w.topicId)?.topicId ?? practiceTopic?.id ?? null;
  const wrongTopicObj = allTopics.find((t) => t.id === wrongTopicId);

  const endOfDay = new Date();
  endOfDay.setUTCHours(23, 59, 59, 999);

  const nextWeekEnd = new Date(endOfDay.getTime() + 6 * 86400000);

  const lowAttemptScore =
    recentAttempts.length > 0 &&
    Number(recentAttempts[0].maxScore) > 0 &&
    Number(recentAttempts[0].score) / Number(recentAttempts[0].maxScore) < 0.7;

  const reasonParts: string[] = [];
  if (uncompletedLessonTopic) reasonParts.push(`Next uncompleted lesson: ${uncompletedLessonTopic.name}`);
  if (unresolvedWrong.length > 0) reasonParts.push(`${unresolvedWrong.length} incorrect answers queued for revision`);
  if (acceptedCoding.length === 0) reasonParts.push('Coding track warm-up');
  if (lowAttemptScore) reasonParts.push('Assessment score reinforcement');
  if (profile?.targetRole) reasonParts.push(`Target role: ${profile.targetRole}`);

  const generationReason =
    reasonParts.join(' · ') || 'Balanced daily placement preparation across aptitude and coding';

  const plannedTasks: Array<{
    missionId: string | null;
    topicId: string | null;
    title: string;
    description: string;
    taskType: MissionTaskType;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    estimatedDurationMinutes: number;
    xpReward: number;
    dueDate: Date;
    completionCriteria: string;
    targetCount: number;
  }> = [
    {
      missionId: templateByType.get('LEARN')?.id ?? null,
      topicId: uncompletedLessonTopic?.id ?? null,
      title: `Learn: ${uncompletedLessonTopic?.name ?? 'Aptitude Lesson'}`,
      description: `Read the concept guide, formulas, and shortcuts for ${uncompletedLessonTopic?.name ?? 'your next topic'}.`,
      taskType: 'LEARN',
      difficulty: 'EASY',
      estimatedDurationMinutes: 15,
      xpReward: 60,
      dueDate: endOfDay,
      completionCriteria: 'Complete the topic lesson and mark it finished.',
      targetCount: 1,
    },
    {
      missionId: templateByType.get('PRACTICE')?.id ?? null,
      topicId: practiceTopic?.id ?? null,
      title: `Practice: ${practiceTopic?.name ?? 'Topic Questions'}`,
      description: `Solve 3 tiered questions in ${practiceTopic?.name ?? 'Aptitude'} to strengthen accuracy.`,
      taskType: 'PRACTICE',
      difficulty: 'MEDIUM',
      estimatedDurationMinutes: 20,
      xpReward: 85,
      dueDate: endOfDay,
      completionCriteria: 'Submit 3 practice question answers.',
      targetCount: 3,
    },
    {
      missionId: templateByType.get('SPEED')?.id ?? null,
      topicId: speedTopic?.id ?? null,
      title: `Speed Drill: ${speedTopic?.name ?? 'Timed Practice'}`,
      description: `Complete a timed speed practice sprint on ${speedTopic?.name ?? 'Quantitative Aptitude'}.`,
      taskType: 'SPEED',
      difficulty: 'MEDIUM',
      estimatedDurationMinutes: 10,
      xpReward: 95,
      dueDate: endOfDay,
      completionCriteria: 'Submit 1 timed practice session.',
      targetCount: 1,
    },
    {
      missionId: templateByType.get('CODING')?.id ?? null,
      topicId: null,
      title: 'Coding Challenge: Algorithmic Problem Solving',
      description: 'Solve a programming problem in Python, C, C++, Java, or JavaScript via Judge0.',
      taskType: 'CODING',
      difficulty: 'MEDIUM',
      estimatedDurationMinutes: 30,
      xpReward: 120,
      dueDate: endOfDay,
      completionCriteria: 'Achieve 1 ACCEPTED coding submission.',
      targetCount: 1,
    },
    {
      missionId: templateByType.get('REVISION')?.id ?? null,
      topicId: wrongTopicId,
      title:
        unresolvedWrong.length > 0
          ? `Revision: Fix ${unresolvedWrong.length} Missed Question(s)`
          : `Revision: Reinforce ${wrongTopicObj?.name ?? 'Core Concepts'}`,
      description:
        unresolvedWrong.length > 0
          ? 'Reattempt previously incorrect answers in the Revision Centre until resolved.'
          : 'Revisit tricky questions or review bookmarked items to lock in retention.',
      taskType: 'REVISION',
      difficulty: 'MEDIUM',
      estimatedDurationMinutes: 15,
      xpReward: 80,
      dueDate: endOfDay,
      completionCriteria:
        unresolvedWrong.length > 0
          ? 'Resolve 1 incorrect question correctly in the Revision Centre.'
          : 'Answer 1 Intermediate or Advanced review question correctly.',
      targetCount: 1,
    },
    {
      missionId: templateByType.get('MOCK_TEST')?.id ?? null,
      topicId: practiceTopic?.id ?? null,
      title: `Topic Assessment: ${practiceTopic?.name ?? 'Readiness Check'}`,
      description: `Take the topic assessment for ${practiceTopic?.name ?? 'Aptitude'} to evaluate exam readiness.`,
      taskType: 'MOCK_TEST',
      difficulty: lowAttemptScore ? 'MEDIUM' : 'HARD',
      estimatedDurationMinutes: 20,
      xpReward: 140,
      dueDate: endOfDay,
      completionCriteria: 'Complete 1 topic assessment with verified backend scoring.',
      targetCount: 1,
    },
    {
      missionId: templateByType.get('WEEKLY_CHALLENGE')?.id ?? null,
      topicId: speedTopic?.id ?? null,
      title: 'Weekly Challenge: Comprehensive Readiness Sprint',
      description: 'Score 60%+ on a full topic assessment to earn the Weekly Challenge XP bonus.',
      taskType: 'WEEKLY_CHALLENGE',
      difficulty: 'HARD',
      estimatedDurationMinutes: 35,
      xpReward: 250,
      dueDate: nextWeekEnd,
      completionCriteria: 'Pass a topic assessment with >= 60% score.',
      targetCount: 1,
    },
  ];

  const totalXpPossible = plannedTasks.reduce((sum, t) => sum + t.xpReward, 0);

  const created = await db.transaction(async (tx) => {
    let dailyRow = existingDaily;
    if (!dailyRow) {
      const [insertedDaily] = await tx
        .insert(studentDailyMissions)
        .values({
          collegeId: params.collegeId,
          studentId: params.studentId,
          missionDate: today,
          totalTasks: plannedTasks.length,
          completedTasks: 0,
          totalXpPossible,
          xpEarned: 0,
          generationReason,
        })
        .onConflictDoNothing()
        .returning();

      if (!insertedDaily) {
        const [raceRow] = await tx
          .select()
          .from(studentDailyMissions)
          .where(
            and(
              eq(studentDailyMissions.studentId, params.studentId),
              eq(studentDailyMissions.missionDate, today),
            ),
          )
          .limit(1);
        dailyRow = raceRow;
      } else {
        dailyRow = insertedDaily;
      }
    } else if (params.forceRegeneratePending) {
      // Remove only unstarted PENDING tasks without XP awarded, keep completed/in-progress ones
      await tx
        .delete(missionTasks)
        .where(
          and(
            eq(missionTasks.studentDailyMissionId, dailyRow.id),
            eq(missionTasks.status, 'PENDING'),
            eq(missionTasks.xpAwarded, false),
          ),
        );
    }

    const existingTasks = await tx
      .select()
      .from(missionTasks)
      .where(eq(missionTasks.studentDailyMissionId, dailyRow.id));

    const existingTypes = new Set(existingTasks.map((t) => t.taskType));
    const toInsert = plannedTasks.filter((t) => !existingTypes.has(t.taskType));

    if (toInsert.length > 0) {
      await tx.insert(missionTasks).values(
        toInsert.map((t) => ({
          collegeId: params.collegeId,
          studentDailyMissionId: dailyRow.id,
          missionId: t.missionId,
          studentId: params.studentId,
          topicId: t.topicId,
          title: t.title,
          description: t.description,
          taskType: t.taskType,
          difficulty: t.difficulty,
          estimatedDurationMinutes: t.estimatedDurationMinutes,
          xpReward: t.xpReward,
          dueDate: t.dueDate,
          status: 'PENDING' as const,
          completionCriteria: t.completionCriteria,
          targetCount: t.targetCount,
          progressCount: 0,
          xpAwarded: false,
        })),
      );
    }

    const allTasks = await tx
      .select({
        id: missionTasks.id,
        title: missionTasks.title,
        description: missionTasks.description,
        taskType: missionTasks.taskType,
        topicId: missionTasks.topicId,
        topicName: aptitudeTopics.name,
        difficulty: missionTasks.difficulty,
        estimatedDurationMinutes: missionTasks.estimatedDurationMinutes,
        xpReward: missionTasks.xpReward,
        dueDate: missionTasks.dueDate,
        status: missionTasks.status,
        completionCriteria: missionTasks.completionCriteria,
        targetCount: missionTasks.targetCount,
        progressCount: missionTasks.progressCount,
        xpAwarded: missionTasks.xpAwarded,
        verifiedAt: missionTasks.verifiedAt,
      })
      .from(missionTasks)
      .leftJoin(aptitudeTopics, eq(missionTasks.topicId, aptitudeTopics.id))
      .where(eq(missionTasks.studentDailyMissionId, dailyRow.id))
      .orderBy(asc(missionTasks.createdAt));

    const completedCount = allTasks.filter((t) => t.status === 'COMPLETED').length;
    const xpTotal = allTasks.reduce((s, t) => s + t.xpReward, 0);
    const xpEarned = allTasks.filter((t) => t.xpAwarded).reduce((s, t) => s + t.xpReward, 0);

    const [updatedDaily] = await tx
      .update(studentDailyMissions)
      .set({
        totalTasks: allTasks.length,
        completedTasks: completedCount,
        totalXpPossible: xpTotal,
        xpEarned,
        generationReason,
        updatedAt: new Date(),
      })
      .where(eq(studentDailyMissions.id, dailyRow.id))
      .returning();

    return { dailyMission: updatedDaily, tasks: allTasks };
  });

  return created;
}

export async function awardVerifiedTaskCompletion(params: {
  studentId: string;
  collegeId: string;
  taskId: string;
  eventType: string;
  referenceId?: string;
  deltaCount?: number;
}): Promise<{ xpAwardedNow: number; unlockedBadges: string[] }> {
  const today = getUtcDateString();
  const yesterday = getUtcDateString(new Date(Date.now() - 86400000));
  const currentWeek = getIsoWeekBucket();
  const previousWeek = getIsoWeekBucket(new Date(Date.now() - 7 * 86400000));
  const currentMonth = getUtcMonthBucket();

  return db.transaction(async (tx) => {
    const [task] = await tx
      .select()
      .from(missionTasks)
      .where(
        and(
          eq(missionTasks.id, params.taskId),
          eq(missionTasks.studentId, params.studentId),
          eq(missionTasks.collegeId, params.collegeId),
        ),
      )
      .limit(1);

    if (!task) {
      return { xpAwardedNow: 0, unlockedBadges: [] };
    }

    // If XP was already awarded, strictly prevent duplicate claims
    if (task.xpAwarded) {
      return { xpAwardedNow: 0, unlockedBadges: [] };
    }

    const nextProgress = Math.min(task.targetCount, task.progressCount + (params.deltaCount ?? 1));
    const nowComplete = nextProgress >= task.targetCount;

    await tx.insert(studentMissionProgress).values({
      collegeId: params.collegeId,
      missionTaskId: task.id,
      studentId: params.studentId,
      eventType: params.eventType,
      referenceId: params.referenceId ?? null,
      deltaCount: params.deltaCount ?? 1,
      verifiedByServer: true,
    });

    if (!nowComplete) {
      await tx
        .update(missionTasks)
        .set({
          progressCount: nextProgress,
          status: 'IN_PROGRESS',
        })
        .where(eq(missionTasks.id, task.id));
      return { xpAwardedNow: 0, unlockedBadges: [] };
    }

    // Atomic conditional update ensures xpAwarded flips from false -> true at most once
    const updatedRows = await tx
      .update(missionTasks)
      .set({
        progressCount: nextProgress,
        status: 'COMPLETED',
        xpAwarded: true,
        verifiedAt: new Date(),
      })
      .where(and(eq(missionTasks.id, task.id), eq(missionTasks.xpAwarded, false)))
      .returning();

    if (updatedRows.length === 0) {
      return { xpAwardedNow: 0, unlockedBadges: [] };
    }

    const xpEarnedNow = task.xpReward;

    // Update parent daily mission rollups
    const siblingTasks = await tx
      .select()
      .from(missionTasks)
      .where(eq(missionTasks.studentDailyMissionId, task.studentDailyMissionId));

    const completedTasksCount = siblingTasks.filter((s) => s.status === 'COMPLETED').length;
    const totalEarnedDay = siblingTasks
      .filter((s) => s.xpAwarded)
      .reduce((sum, s) => sum + s.xpReward, 0);

    await tx
      .update(studentDailyMissions)
      .set({
        completedTasks: completedTasksCount,
        xpEarned: totalEarnedDay,
        updatedAt: new Date(),
      })
      .where(eq(studentDailyMissions.id, task.studentDailyMissionId));

    // Upsert Streaks
    const [existingStreak] = await tx
      .select()
      .from(studentStreaks)
      .where(eq(studentStreaks.studentId, params.studentId))
      .limit(1);

    const streakCalc = computeUpdatedStreaks({
      currentDailyStreak: existingStreak?.currentDailyStreak ?? 0,
      longestDailyStreak: existingStreak?.longestDailyStreak ?? 0,
      currentWeeklyStreak: existingStreak?.currentWeeklyStreak ?? 0,
      longestWeeklyStreak: existingStreak?.longestWeeklyStreak ?? 0,
      lastActiveDate: existingStreak?.lastActiveDate ?? null,
      lastActiveWeek: existingStreak?.lastActiveWeek ?? null,
      todayDate: today,
      yesterdayDate: yesterday,
      currentWeek,
      previousWeek,
    });

    const isNewDayThisMonth = existingStreak?.lastActiveDate !== today;

    if (!existingStreak) {
      await tx.insert(studentStreaks).values({
        collegeId: params.collegeId,
        studentId: params.studentId,
        ...streakCalc,
        lastActiveDate: today,
        lastActiveWeek: currentWeek,
      });
    } else {
      await tx
        .update(studentStreaks)
        .set({
          ...streakCalc,
          lastActiveDate: today,
          lastActiveWeek: currentWeek,
          updatedAt: new Date(),
        })
        .where(eq(studentStreaks.id, existingStreak.id));
    }

    // Upsert XP & Level
    const [existingXp] = await tx
      .select()
      .from(studentXp)
      .where(eq(studentXp.studentId, params.studentId))
      .limit(1);

    const prevTotal = existingXp?.totalXp ?? 0;
    const prevWeekly = existingXp?.weekBucket === currentWeek ? existingXp.weeklyXp : 0;
    const prevMonthly = existingXp?.monthBucket === currentMonth ? existingXp.monthlyXp : 0;
    const prevActiveDays =
      existingXp?.monthBucket === currentMonth ? existingXp.activeDaysThisMonth : 0;

    const newTotal = prevTotal + xpEarnedNow;
    const { level } = computeStudentLevel(newTotal);
    const nextActiveDays = isNewDayThisMonth ? prevActiveDays + 1 : Math.max(1, prevActiveDays);
    const newMissionsTotal = (existingXp?.missionsCompletedTotal ?? 0) + 1;

    if (!existingXp) {
      await tx.insert(studentXp).values({
        collegeId: params.collegeId,
        studentId: params.studentId,
        totalXp: newTotal,
        weeklyXp: xpEarnedNow,
        monthlyXp: xpEarnedNow,
        level,
        missionsCompletedTotal: newMissionsTotal,
        activeDaysThisMonth: 1,
        weekBucket: currentWeek,
        monthBucket: currentMonth,
      });
    } else {
      await tx
        .update(studentXp)
        .set({
          totalXp: newTotal,
          weeklyXp: prevWeekly + xpEarnedNow,
          monthlyXp: prevMonthly + xpEarnedNow,
          level,
          missionsCompletedTotal: newMissionsTotal,
          activeDaysThisMonth: nextActiveDays,
          weekBucket: currentWeek,
          monthBucket: currentMonth,
          updatedAt: new Date(),
        })
        .where(eq(studentXp.id, existingXp.id));
    }

    // Check & Award Achievement Badges Idempotently
    const candidateBadges: Array<{
      badgeCode: string;
      title: string;
      description: string;
      xpBonus: number;
      condition: boolean;
    }> = [
      {
        badgeCode: 'FIRST_MISSION',
        title: 'First Mission Cleared',
        description: 'Completed your first server-verified PlacePrep daily mission.',
        xpBonus: 25,
        condition: newMissionsTotal >= 1,
      },
      {
        badgeCode: 'STREAK_3_DAYS',
        title: 'Three-Day Momentum',
        description: 'Maintained a 3-day consecutive learning streak.',
        xpBonus: 50,
        condition: streakCalc.currentDailyStreak >= 3,
      },
      {
        badgeCode: 'SPEED_SCHOLAR',
        title: 'Velocity Tactician',
        description: 'Completed a timed Speed Drill mission.',
        xpBonus: 40,
        condition: task.taskType === 'SPEED',
      },
      {
        badgeCode: 'REVISION_HERO',
        title: 'Mistake Recovery Specialist',
        description: 'Resolved an incorrect answer inside the Revision Centre.',
        xpBonus: 40,
        condition: task.taskType === 'REVISION',
      },
      {
        badgeCode: 'XP_500_CLUB',
        title: '500 XP Scholar',
        description: 'Accumulated 500 verified XP across aptitude and coding.',
        xpBonus: 50,
        condition: newTotal >= 500,
      },
    ];

    const unlockedBadges: string[] = [];
    for (const badge of candidateBadges) {
      if (!badge.condition) continue;
      const insertedBadge = await tx
        .insert(studentAchievements)
        .values({
          collegeId: params.collegeId,
          studentId: params.studentId,
          badgeCode: badge.badgeCode,
          title: badge.title,
          description: badge.description,
          xpBonus: badge.xpBonus,
        })
        .onConflictDoNothing()
        .returning();

      if (insertedBadge.length > 0) {
        unlockedBadges.push(badge.title);
      }
    }

    return { xpAwardedNow: xpEarnedNow, unlockedBadges };
  });
}

export async function recordVerifiedLearningEvent(params: {
  studentId: string;
  collegeId: string;
  eventType:
    | 'LESSON_COMPLETED'
    | 'QUESTION_SOLVED'
    | 'SPEED_DRILL'
    | 'REVISION_RESOLVED'
    | 'ASSESSMENT_SUBMITTED'
    | 'ASSESSMENT_PASSED'
    | 'CODING_ACCEPTED';
  topicId?: string | null;
  referenceId?: string;
}): Promise<{ xpAwardedNow: number; unlockedBadges: string[] }> {
  await getOrGenerateDailyMissionsForStudent({
    studentId: params.studentId,
    collegeId: params.collegeId,
  });

  const today = getUtcDateString();
  const [daily] = await db
    .select()
    .from(studentDailyMissions)
    .where(
      and(
        eq(studentDailyMissions.studentId, params.studentId),
        eq(studentDailyMissions.missionDate, today),
      ),
    )
    .limit(1);

  if (!daily) {
    return { xpAwardedNow: 0, unlockedBadges: [] };
  }

  const eventToTaskTypes: Record<typeof params.eventType, MissionTaskType[]> = {
    LESSON_COMPLETED: ['LEARN'],
    QUESTION_SOLVED: ['PRACTICE'],
    SPEED_DRILL: ['SPEED'],
    REVISION_RESOLVED: ['REVISION'],
    ASSESSMENT_SUBMITTED: ['MOCK_TEST'],
    ASSESSMENT_PASSED: ['MOCK_TEST', 'WEEKLY_CHALLENGE'],
    CODING_ACCEPTED: ['CODING'],
  };

  const targetTypes = eventToTaskTypes[params.eventType];
  const candidateTasks = await db
    .select()
    .from(missionTasks)
    .where(
      and(
        eq(missionTasks.studentDailyMissionId, daily.id),
        eq(missionTasks.xpAwarded, false),
        inArray(missionTasks.taskType, targetTypes),
      ),
    );

  let totalXpAwarded = 0;
  const allUnlocked: string[] = [];

  for (const task of candidateTasks) {
    const res = await awardVerifiedTaskCompletion({
      studentId: params.studentId,
      collegeId: params.collegeId,
      taskId: task.id,
      eventType: params.eventType,
      referenceId: params.referenceId,
      deltaCount: 1,
    });
    totalXpAwarded += res.xpAwardedNow;
    allUnlocked.push(...res.unlockedBadges);
  }

  return { xpAwardedNow: totalXpAwarded, unlockedBadges: allUnlocked };
}

export async function getStudentGamificationSummary(params: {
  studentId: string;
  collegeId: string;
}) {
  const currentWeek = getIsoWeekBucket();
  const currentMonth = getUtcMonthBucket();

  const [xpRow] = await db
    .select()
    .from(studentXp)
    .where(eq(studentXp.studentId, params.studentId))
    .limit(1);

  const [streakRow] = await db
    .select()
    .from(studentStreaks)
    .where(eq(studentStreaks.studentId, params.studentId))
    .limit(1);

  const badges = await db
    .select()
    .from(studentAchievements)
    .where(eq(studentAchievements.studentId, params.studentId))
    .orderBy(desc(studentAchievements.earnedAt));

  // Tenant-scoped weekly leaderboard (strictly filtered by collegeId!)
  const leaderboard = await db
    .select({
      studentId: studentXp.studentId,
      fullName: users.fullName,
      weeklyXp: studentXp.weeklyXp,
      totalXp: studentXp.totalXp,
      level: studentXp.level,
      missionsCompletedTotal: studentXp.missionsCompletedTotal,
    })
    .from(studentXp)
    .innerJoin(users, eq(studentXp.studentId, users.id))
    .where(and(eq(studentXp.collegeId, params.collegeId), eq(studentXp.weekBucket, currentWeek)))
    .orderBy(desc(studentXp.weeklyXp), desc(studentXp.totalXp))
    .limit(10);

  // Monthly topic & mission stats
  const [{ masteredTopicsCount }] = await db
    .select({
      masteredTopicsCount: sql<number>`count(*)::int`,
    })
    .from(studentTopicProgress)
    .where(
      and(
        eq(studentTopicProgress.studentId, params.studentId),
        eq(studentTopicProgress.masteryStatus, 'MASTERED'),
      ),
    );

  const [{ lessonsCompletedCount }] = await db
    .select({
      lessonsCompletedCount: sql<number>`count(*)::int`,
    })
    .from(studentTopicProgress)
    .where(
      and(
        eq(studentTopicProgress.studentId, params.studentId),
        eq(studentTopicProgress.lessonCompleted, true),
      ),
    );

  const totalXp = xpRow?.totalXp ?? 0;
  const levelInfo = computeStudentLevel(totalXp);

  return {
    xp: {
      totalXp,
      weeklyXp: xpRow?.weekBucket === currentWeek ? xpRow.weeklyXp : 0,
      monthlyXp: xpRow?.monthBucket === currentMonth ? xpRow.monthlyXp : 0,
      level: levelInfo.level,
      currentLevelXp: levelInfo.currentLevelXp,
      nextLevelXp: levelInfo.nextLevelXp,
      missionsCompletedTotal: xpRow?.missionsCompletedTotal ?? 0,
    },
    streaks: {
      currentDailyStreak: streakRow?.currentDailyStreak ?? 0,
      longestDailyStreak: streakRow?.longestDailyStreak ?? 0,
      currentWeeklyStreak: streakRow?.currentWeeklyStreak ?? 0,
      longestWeeklyStreak: streakRow?.longestWeeklyStreak ?? 0,
      lastActiveDate: streakRow?.lastActiveDate ?? null,
    },
    badges,
    leaderboard,
    monthlyStats: {
      month: currentMonth,
      monthlyXp: xpRow?.monthBucket === currentMonth ? xpRow.monthlyXp : 0,
      activeDaysThisMonth: xpRow?.monthBucket === currentMonth ? xpRow.activeDaysThisMonth : 0,
      lessonsCompletedCount: Number(lessonsCompletedCount),
      masteredTopicsCount: Number(masteredTopicsCount),
    },
  };
}

export const SEVEN_DAY_REWARD_BADGE_CODE = 'STREAK_7_DAY_REWARD';
export const SEVEN_DAY_REWARD_XP = 150;

/**
 * Accepts an optional client-supplied YYYY-MM-DD local date ONLY when it falls
 * within ±1 calendar day of server UTC date (prevents timezone spoofing while
 * honoring the student's real local day).
 */
export function resolveSafeStudentDate(clientDate?: string | null, now = new Date()): {
  todayDate: string;
  yesterdayDate: string;
} {
  const serverToday = getUtcDateString(now);
  let chosen = serverToday;

  if (clientDate && /^\d{4}-\d{2}-\d{2}$/.test(clientDate)) {
    const parsedClient = Date.parse(`${clientDate}T00:00:00Z`);
    const parsedServer = Date.parse(`${serverToday}T00:00:00Z`);
    if (Number.isFinite(parsedClient) && Number.isFinite(parsedServer)) {
      const diffDays = Math.abs(parsedClient - parsedServer) / 86400000;
      if (diffDays <= 1.01) {
        chosen = clientDate;
      }
    }
  }

  const chosenMs = Date.parse(`${chosen}T00:00:00Z`);
  const yesterdayDate = new Date(chosenMs - 86400000).toISOString().slice(0, 10);
  return { todayDate: chosen, yesterdayDate };
}

export interface StreakDayMilestone {
  dayNumber: number; // 1..7
  state: 'COMPLETED' | 'CURRENT' | 'UPCOMING';
  isRewardDay: boolean;
}

export function computeStreakMilestoneState(params: {
  rawDailyStreak: number;
  longestDailyStreak: number;
  lastActiveDate: string | null;
  todayDate: string;
  yesterdayDate: string;
  rewardClaimed: boolean;
}) {
  const isActiveToday = params.lastActiveDate === params.todayDate;
  const isActiveYesterday = params.lastActiveDate === params.yesterdayDate;
  const isStreakBroken =
    params.lastActiveDate !== null && !isActiveToday && !isActiveYesterday && params.rawDailyStreak > 0;

  const effectiveDailyStreak = isStreakBroken ? 0 : Math.max(0, params.rawDailyStreak);
  const rewardUnlocked = effectiveDailyStreak >= 7 || params.longestDailyStreak >= 7;
  const rewardStatus: 'LOCKED' | 'AVAILABLE' | 'CLAIMED' = params.rewardClaimed
    ? 'CLAIMED'
    : rewardUnlocked
      ? 'AVAILABLE'
      : 'LOCKED';

  const daysCompletedInCycle = Math.min(7, effectiveDailyStreak);
  const currentDayNumber = isActiveToday
    ? Math.min(7, Math.max(1, effectiveDailyStreak))
    : Math.min(7, effectiveDailyStreak + 1);

  const days: StreakDayMilestone[] = Array.from({ length: 7 }, (_, idx) => {
    const dayNumber = idx + 1;
    let state: StreakDayMilestone['state'];
    if (dayNumber <= daysCompletedInCycle) {
      state = 'COMPLETED';
    } else if (!isActiveToday && dayNumber === currentDayNumber) {
      state = 'CURRENT';
    } else {
      state = 'UPCOMING';
    }
    return {
      dayNumber,
      state,
      isRewardDay: dayNumber === 7,
    };
  });

  const daysRemainingForReward = Math.max(0, 7 - effectiveDailyStreak);

  return {
    effectiveDailyStreak,
    rawDailyStreak: Math.max(0, params.rawDailyStreak),
    longestDailyStreak: Math.max(0, params.longestDailyStreak),
    lastActiveDate: params.lastActiveDate,
    isActiveToday,
    isStreakBroken,
    rewardUnlocked,
    rewardClaimed: params.rewardClaimed,
    rewardStatus,
    daysRemainingForReward,
    currentDayNumber,
    days,
  };
}

export async function getStudentStreakDetails(params: {
  studentId: string;
  collegeId: string;
  clientDate?: string | null;
}) {
  const { todayDate, yesterdayDate } = resolveSafeStudentDate(params.clientDate);

  const [[streakRow], [xpRow], [rewardRow], [todayMissionRow]] = await Promise.all([
    db
      .select()
      .from(studentStreaks)
      .where(and(eq(studentStreaks.studentId, params.studentId), eq(studentStreaks.collegeId, params.collegeId)))
      .limit(1),
    db
      .select()
      .from(studentXp)
      .where(and(eq(studentXp.studentId, params.studentId), eq(studentXp.collegeId, params.collegeId)))
      .limit(1),
    db
      .select()
      .from(studentAchievements)
      .where(
        and(
          eq(studentAchievements.studentId, params.studentId),
          eq(studentAchievements.badgeCode, SEVEN_DAY_REWARD_BADGE_CODE),
        ),
      )
      .limit(1),
    db
      .select({
        completedTasks: studentDailyMissions.completedTasks,
        totalTasks: studentDailyMissions.totalTasks,
      })
      .from(studentDailyMissions)
      .where(
        and(
          eq(studentDailyMissions.studentId, params.studentId),
          eq(studentDailyMissions.missionDate, todayDate),
        ),
      )
      .limit(1),
  ]);

  const milestone = computeStreakMilestoneState({
    rawDailyStreak: streakRow?.currentDailyStreak ?? 0,
    longestDailyStreak: streakRow?.longestDailyStreak ?? 0,
    lastActiveDate: streakRow?.lastActiveDate ?? null,
    todayDate,
    yesterdayDate,
    rewardClaimed: Boolean(rewardRow),
  });

  const levelInfo = computeStudentLevel(xpRow?.totalXp ?? 0);

  return {
    todayDate,
    ...milestone,
    currentWeeklyStreak: streakRow?.currentWeeklyStreak ?? 0,
    longestWeeklyStreak: streakRow?.longestWeeklyStreak ?? 0,
    todayMissionsCompleted: todayMissionRow?.completedTasks ?? 0,
    todayMissionsTotal: todayMissionRow?.totalTasks ?? 0,
    xp: {
      totalXp: xpRow?.totalXp ?? 0,
      level: levelInfo.level,
    },
    reward: {
      badgeCode: SEVEN_DAY_REWARD_BADGE_CODE,
      title: '7-Day Consistency Reward',
      description: 'Awarded for completing qualifying placement prep activities for 7 consecutive days.',
      xpBonus: SEVEN_DAY_REWARD_XP,
      status: milestone.rewardStatus,
      claimedAt: rewardRow?.earnedAt ? rewardRow.earnedAt.toISOString() : null,
    },
  };
}

/**
 * Atomically claims the 7-day streak reward inside a PostgreSQL transaction.
 * Uses unique index (student_id, badge_code) with ON CONFLICT DO NOTHING so
 * refreshes, retries, or concurrent requests can never award duplicate XP.
 */
export async function claimSevenDayStreakReward(params: {
  studentId: string;
  collegeId: string;
  clientDate?: string | null;
}) {
  const { todayDate, yesterdayDate } = resolveSafeStudentDate(params.clientDate);
  const currentWeek = getIsoWeekBucket();
  const currentMonth = getUtcMonthBucket();

  return db.transaction(async (tx) => {
    const [streakRow] = await tx
      .select()
      .from(studentStreaks)
      .where(and(eq(studentStreaks.studentId, params.studentId), eq(studentStreaks.collegeId, params.collegeId)))
      .limit(1);

    const [existingReward] = await tx
      .select()
      .from(studentAchievements)
      .where(
        and(
          eq(studentAchievements.studentId, params.studentId),
          eq(studentAchievements.badgeCode, SEVEN_DAY_REWARD_BADGE_CODE),
        ),
      )
      .limit(1);

    if (existingReward) {
      return {
        claimed: true,
        alreadyClaimed: true,
        xpAwardedNow: 0,
        claimedAt: existingReward.earnedAt.toISOString(),
      };
    }

    const state = computeStreakMilestoneState({
      rawDailyStreak: streakRow?.currentDailyStreak ?? 0,
      longestDailyStreak: streakRow?.longestDailyStreak ?? 0,
      lastActiveDate: streakRow?.lastActiveDate ?? null,
      todayDate,
      yesterdayDate,
      rewardClaimed: false,
    });

    if (!state.rewardUnlocked) {
      return {
        claimed: false,
        alreadyClaimed: false,
        xpAwardedNow: 0,
        daysRemaining: state.daysRemainingForReward,
      };
    }

    const inserted = await tx
      .insert(studentAchievements)
      .values({
        collegeId: params.collegeId,
        studentId: params.studentId,
        badgeCode: SEVEN_DAY_REWARD_BADGE_CODE,
        title: '7-Day Consistency Reward',
        description: 'Completed 7 consecutive days of placement preparation.',
        xpBonus: SEVEN_DAY_REWARD_XP,
      })
      .onConflictDoNothing()
      .returning();

    if (inserted.length === 0) {
      return {
        claimed: true,
        alreadyClaimed: true,
        xpAwardedNow: 0,
        claimedAt: new Date().toISOString(),
      };
    }

    const [existingXp] = await tx
      .select()
      .from(studentXp)
      .where(eq(studentXp.studentId, params.studentId))
      .limit(1);

    const newTotal = (existingXp?.totalXp ?? 0) + SEVEN_DAY_REWARD_XP;
    const prevWeekly = existingXp?.weekBucket === currentWeek ? existingXp.weeklyXp : 0;
    const prevMonthly = existingXp?.monthBucket === currentMonth ? existingXp.monthlyXp : 0;
    const { level } = computeStudentLevel(newTotal);

    if (!existingXp) {
      await tx.insert(studentXp).values({
        collegeId: params.collegeId,
        studentId: params.studentId,
        totalXp: newTotal,
        weeklyXp: SEVEN_DAY_REWARD_XP,
        monthlyXp: SEVEN_DAY_REWARD_XP,
        level,
        missionsCompletedTotal: 0,
        activeDaysThisMonth: 1,
        weekBucket: currentWeek,
        monthBucket: currentMonth,
      });
    } else {
      await tx
        .update(studentXp)
        .set({
          totalXp: newTotal,
          weeklyXp: prevWeekly + SEVEN_DAY_REWARD_XP,
          monthlyXp: prevMonthly + SEVEN_DAY_REWARD_XP,
          level,
          weekBucket: currentWeek,
          monthBucket: currentMonth,
          updatedAt: new Date(),
        })
        .where(eq(studentXp.id, existingXp.id));
    }

    return {
      claimed: true,
      alreadyClaimed: false,
      xpAwardedNow: SEVEN_DAY_REWARD_XP,
      claimedAt: inserted[0]!.earnedAt.toISOString(),
    };
  });
}

