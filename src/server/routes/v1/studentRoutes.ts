import { Router } from 'express';
import { and, asc, desc, eq, gte, isNull, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../../db/index.ts';
import {
  aptitudeSubjects,
  aptitudeTopics,
  assessments,
  batches,
  codingProblems,
  codingSubmissions,
  companies,
  departments,
  driveApplications,
  learningProgress,
  missionTasks,
  notifications,
  placementDrives,
  studentDailyMissions,
  studentProfiles,
  studentQuestionAttempts,
  studentStreaks,
  studentTopicProgress,
  studentXp,
  studyFocusSessions,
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

    // Current week range (Monday 00:00 UTC through Sunday 23:59:59 UTC)
    const now = new Date();
    const utcDay = now.getUTCDay(); // 0=Sun, 1=Mon, ...
    const diffToMonday = utcDay === 0 ? -6 : 1 - utcDay;
    const weekStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + diffToMonday, 0, 0, 0, 0),
    );
    const todayStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0),
    );

    const [
      todayMissionTaskRows,
      subjectCountRows,
      allTopicsRows,
      weekQuestionAttempts,
      weekCodingAccepted,
      weekTestAttempts,
      weekFocusSessions,
      chronologicalAttempts,
    ] = await Promise.all([
      todayMissionRow
        ? db
            .select({
              id: missionTasks.id,
              topicId: missionTasks.topicId,
              title: missionTasks.title,
              description: missionTasks.description,
              taskType: missionTasks.taskType,
              difficulty: missionTasks.difficulty,
              estimatedDurationMinutes: missionTasks.estimatedDurationMinutes,
              xpReward: missionTasks.xpReward,
              dueDate: missionTasks.dueDate,
              status: missionTasks.status,
              targetCount: missionTasks.targetCount,
              progressCount: missionTasks.progressCount,
            })
            .from(missionTasks)
            .where(
              and(
                eq(missionTasks.collegeId, collegeId),
                eq(missionTasks.studentId, authUser.id),
                eq(missionTasks.studentDailyMissionId, todayMissionRow.id),
              ),
            )
            .orderBy(asc(missionTasks.createdAt))
        : Promise.resolve([]),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(aptitudeSubjects)
        .where(or(isNull(aptitudeSubjects.collegeId), eq(aptitudeSubjects.collegeId, collegeId))),
      db
        .select({
          id: aptitudeTopics.id,
          name: aptitudeTopics.name,
          subjectId: aptitudeTopics.subjectId,
          displayOrder: aptitudeTopics.displayOrder,
          chapterNumber: aptitudeTopics.chapterNumber,
          subjectName: aptitudeSubjects.name,
          subjectCode: aptitudeSubjects.code,
          subjectOrder: aptitudeSubjects.displayOrder,
        })
        .from(aptitudeTopics)
        .innerJoin(aptitudeSubjects, eq(aptitudeTopics.subjectId, aptitudeSubjects.id))
        .where(or(isNull(aptitudeTopics.collegeId), eq(aptitudeTopics.collegeId, collegeId)))
        .orderBy(asc(aptitudeSubjects.displayOrder), asc(aptitudeTopics.displayOrder)),
      db
        .select({
          createdAt: studentQuestionAttempts.createdAt,
          timeSpentSeconds: studentQuestionAttempts.timeSpentSeconds,
        })
        .from(studentQuestionAttempts)
        .where(
          and(
            eq(studentQuestionAttempts.collegeId, collegeId),
            eq(studentQuestionAttempts.studentId, authUser.id),
            gte(studentQuestionAttempts.createdAt, weekStart),
          ),
        ),
      db
        .select({
          createdAt: codingSubmissions.createdAt,
        })
        .from(codingSubmissions)
        .where(
          and(
            eq(codingSubmissions.collegeId, collegeId),
            eq(codingSubmissions.studentId, authUser.id),
            eq(codingSubmissions.status, 'ACCEPTED'),
            gte(codingSubmissions.createdAt, weekStart),
          ),
        ),
      db
        .select({
          startedAt: testAttempts.startedAt,
        })
        .from(testAttempts)
        .where(
          and(
            eq(testAttempts.collegeId, collegeId),
            eq(testAttempts.studentId, authUser.id),
            gte(testAttempts.startedAt, weekStart),
          ),
        ),
      db
        .select({
          sessionType: studyFocusSessions.sessionType,
          durationMinutes: studyFocusSessions.durationMinutes,
          completedAt: studyFocusSessions.completedAt,
        })
        .from(studyFocusSessions)
        .where(
          and(
            eq(studyFocusSessions.collegeId, collegeId),
            eq(studyFocusSessions.studentId, authUser.id),
            gte(studyFocusSessions.completedAt, weekStart),
          ),
        ),
      db
        .select({
          id: testAttempts.id,
          score: testAttempts.score,
          maxScore: testAttempts.maxScore,
          submittedAt: testAttempts.submittedAt,
          startedAt: testAttempts.startedAt,
        })
        .from(testAttempts)
        .where(and(eq(testAttempts.collegeId, collegeId), eq(testAttempts.studentId, authUser.id)))
        .orderBy(asc(testAttempts.startedAt))
        .limit(12),
    ]);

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

    // Build honest Weekly Study Activity (Mon–Sun current UTC week)
    const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeklyMap = new Map<
      string,
      {
        day: string;
        date: string;
        studySecondsFromAttempts: number;
        focusMinutes: number;
        questionsAttempted: number;
        codingCompleted: number;
        assessmentsAttempted: number;
      }
    >();

    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setUTCDate(weekStart.getUTCDate() + i);
      const isoDate = d.toISOString().slice(0, 10);
      weeklyMap.set(isoDate, {
        day: dayLabels[i]!,
        date: isoDate,
        studySecondsFromAttempts: 0,
        focusMinutes: 0,
        questionsAttempted: 0,
        codingCompleted: 0,
        assessmentsAttempted: 0,
      });
    }

    for (const qa of weekQuestionAttempts) {
      const key = qa.createdAt.toISOString().slice(0, 10);
      const bucket = weeklyMap.get(key);
      if (bucket) {
        bucket.questionsAttempted += 1;
        bucket.studySecondsFromAttempts += Math.max(0, qa.timeSpentSeconds);
      }
    }

    for (const cs of weekCodingAccepted) {
      const key = cs.createdAt.toISOString().slice(0, 10);
      const bucket = weeklyMap.get(key);
      if (bucket) bucket.codingCompleted += 1;
    }

    for (const ta of weekTestAttempts) {
      const key = ta.startedAt.toISOString().slice(0, 10);
      const bucket = weeklyMap.get(key);
      if (bucket) bucket.assessmentsAttempted += 1;
    }

    let focusSessionsToday = 0;
    let focusMinutesToday = 0;
    let focusMinutesThisWeek = 0;
    let focusSessionsThisWeek = 0;

    for (const fs of weekFocusSessions) {
      if (fs.sessionType === 'FOCUS') {
        focusSessionsThisWeek += 1;
        focusMinutesThisWeek += fs.durationMinutes;
        if (fs.completedAt >= todayStart) {
          focusSessionsToday += 1;
          focusMinutesToday += fs.durationMinutes;
        }
        const key = fs.completedAt.toISOString().slice(0, 10);
        const bucket = weeklyMap.get(key);
        if (bucket) bucket.focusMinutes += fs.durationMinutes;
      }
    }

    const weeklyActivity = Array.from(weeklyMap.values()).map((b) => ({
      day: b.day,
      date: b.date,
      studyMinutes: b.focusMinutes + Math.round(b.studySecondsFromAttempts / 60),
      questionsAttempted: b.questionsAttempted,
      codingCompleted: b.codingCompleted,
      assessmentsAttempted: b.assessmentsAttempted,
    }));

    // Honest Readiness Trend from real chronological test attempts (only >= 2 points)
    const realTrendPoints = chronologicalAttempts
      .filter((a) => Number(a.maxScore) > 0)
      .map((a) => {
        const dt = a.submittedAt ?? a.startedAt;
        return {
          date: dt.toISOString().slice(0, 10),
          label: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          score: Math.round((Number(a.score) / Number(a.maxScore)) * 100),
        };
      });
    const readinessTrend = realTrendPoints.length >= 2 ? realTrendPoints : [];

    // Aptitude Summary (real counts from DB)
    const totalSubjects = subjectCountRows[0]?.count ?? 0;
    const totalTopics = allTopicsRows.length;
    const progressByTopic = new Map(topicProgressRows.map((p) => [p.topicId, p]));
    const topicsCompleted = topicProgressRows.filter(
      (p) => p.lessonCompleted || p.masteryStatus === 'MASTERED',
    ).length;
    const totalQuestionsAttempted = topicProgressRows.reduce(
      (sum, p) => sum + p.questionsAttempted,
      0,
    );
    const totalQuestionsCorrect = topicProgressRows.reduce(
      (sum, p) => sum + p.questionsCorrect,
      0,
    );
    const aptitudeAccuracyPercent =
      totalQuestionsAttempted > 0
        ? Math.round((totalQuestionsCorrect / totalQuestionsAttempted) * 100)
        : 0;

    // Pick current chapter honestly: most recently read topic, or first incomplete topic
    const topicMetaMap = new Map(allTopicsRows.map((t) => [t.id, t]));
    const recentReadProgress = [...topicProgressRows]
      .filter((p) => p.lastReadingUpdatedAt && topicMetaMap.has(p.topicId))
      .sort(
        (a, b) =>
          (b.lastReadingUpdatedAt?.getTime() ?? 0) - (a.lastReadingUpdatedAt?.getTime() ?? 0),
      )[0];

    let currentChapter: {
      topicId: string;
      name: string;
      subjectName: string;
      chapterNumber: number | null;
      completionPercent: number;
      lastSection: string;
    } | null = null;

    if (recentReadProgress) {
      const meta = topicMetaMap.get(recentReadProgress.topicId)!;
      currentChapter = {
        topicId: meta.id,
        name: meta.name,
        subjectName: meta.subjectName,
        chapterNumber: meta.chapterNumber,
        completionPercent: recentReadProgress.completionPercent,
        lastSection: recentReadProgress.lastSection || 'intro',
      };
    } else {
      const firstIncomplete = allTopicsRows.find((t) => {
        const pr = progressByTopic.get(t.id);
        return !pr || (!pr.lessonCompleted && pr.masteryStatus !== 'MASTERED');
      });
      if (firstIncomplete) {
        const pr = progressByTopic.get(firstIncomplete.id);
        currentChapter = {
          topicId: firstIncomplete.id,
          name: firstIncomplete.name,
          subjectName: firstIncomplete.subjectName,
          chapterNumber: firstIncomplete.chapterNumber,
          completionPercent: pr?.completionPercent ?? 0,
          lastSection: pr?.lastSection || 'intro',
        };
      }
    }

    const subjectMap = new Map<
      string,
      {
        subjectId: string;
        code: string;
        name: string;
        order: number;
        totalTopics: number;
        completedTopics: number;
        attemptedQuestions: number;
        correctQuestions: number;
      }
    >();

    for (const topic of allTopicsRows) {
      let bucket = subjectMap.get(topic.subjectId);
      if (!bucket) {
        bucket = {
          subjectId: topic.subjectId,
          code: topic.subjectCode,
          name: topic.subjectName,
          order: topic.subjectOrder,
          totalTopics: 0,
          completedTopics: 0,
          attemptedQuestions: 0,
          correctQuestions: 0,
        };
        subjectMap.set(topic.subjectId, bucket);
      }
      bucket.totalTopics += 1;
      const pr = progressByTopic.get(topic.id);
      if (pr) {
        if (pr.lessonCompleted || pr.masteryStatus === 'MASTERED') {
          bucket.completedTopics += 1;
        }
        bucket.attemptedQuestions += pr.questionsAttempted;
        bucket.correctQuestions += pr.questionsCorrect;
      }
    }

    const subjectBreakdown = Array.from(subjectMap.values())
      .sort((a, b) => a.order - b.order)
      .map((s) => ({
        subjectId: s.subjectId,
        code: s.code,
        name: s.name,
        totalTopics: s.totalTopics,
        completedTopics: s.completedTopics,
        progressPercent: s.totalTopics > 0 ? Math.round((s.completedTopics / s.totalTopics) * 100) : 0,
        attemptedQuestions: s.attemptedQuestions,
        accuracyPercent:
          s.attemptedQuestions > 0 ? Math.round((s.correctQuestions / s.attemptedQuestions) * 100) : 0,
      }));

    const aptitudeProgressPercent =
      totalTopics > 0 ? Math.round((topicsCompleted / totalTopics) * 100) : Math.round(aptitudeAveragePercent);
    const codingProgressPercent = Math.round(codingSolvedRatio * 100);
    const assessmentCompletionPercent =
      activeAssessments.length > 0
        ? Math.min(
            100,
            Math.round(
              (new Set(attempts.map((a) => a.assessmentId)).size / activeAssessments.length) * 100,
            ),
          )
        : 0;

    // Real profile completion calculation
    const profileChecks = [
      Boolean(profile?.rollNumber?.trim()),
      Boolean(profile?.departmentId),
      Boolean(profile?.batchId),
      studentCgpa > 0,
      Boolean(profile?.targetRole?.trim()),
      Array.isArray(profile?.skills) && profile.skills.length > 0,
    ];
    const filledFields = profileChecks.filter(Boolean).length;
    const profileCompletionPercent = Math.round((filledFields / profileChecks.length) * 100);

    // Honest Recommended Next Learning Activity derived from real student state
    const pendingMission = todayMissionTaskRows.find((t) => t.status !== 'COMPLETED');
    const solvedProblemSet = new Set(acceptedSubmissions.map((s) => s.problemId));
    const nextUnsolvedProblem = codingProblemRows.find((p) => !solvedProblemSet.has(p.id));

    const recommendedNextActivity = pendingMission
      ? {
          kind: 'MISSION' as const,
          title: pendingMission.title,
          subtitle: `${pendingMission.taskType.replace(/_/g, ' ')} · ${pendingMission.difficulty} · ${pendingMission.estimatedDurationMinutes}m · +${pendingMission.xpReward} XP`,
          actionLabel: 'Start Mission',
          topicId: pendingMission.topicId,
          problemId: null,
          targetNav: pendingMission.topicId ? 'aptitude' : 'missions',
        }
      : currentChapter
        ? {
            kind: 'APTITUDE' as const,
            title: currentChapter.name,
            subtitle: `${currentChapter.subjectName} · ${currentChapter.completionPercent}% complete`,
            actionLabel: 'Continue Learning',
            topicId: currentChapter.topicId,
            problemId: null,
            targetNav: 'aptitude',
          }
        : nextUnsolvedProblem
          ? {
              kind: 'CODING' as const,
              title: nextUnsolvedProblem.title,
              subtitle: `Coding Practice · ${nextUnsolvedProblem.difficulty}`,
              actionLabel: 'Solve Problem',
              topicId: null,
              problemId: nextUnsolvedProblem.id,
              targetNav: 'practice',
            }
          : null;

    const placementPrepSummary = {
      openDrivesCount: drives.length,
      eligibleDrivesCount: drives.filter((d) => d.eligible).length,
      appliedDrivesCount: drives.filter((d) => d.applicationStatus !== null).length,
      nextDrive: drives[0]
        ? {
            id: drives[0].id,
            companyName: drives[0].companyName,
            roleTitle: drives[0].roleTitle,
            eligible: drives[0].eligible,
            applicationDeadline: drives[0].applicationDeadline,
          }
        : null,
    };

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
      readinessTrend,
      gamificationSummary: {
        totalXp: xpRow?.totalXp ?? 0,
        level: levelInfo.level,
        currentDailyStreak: streakRow?.currentDailyStreak ?? 0,
        missionsCompletedToday: todayMissionRow?.completedTasks ?? 0,
        missionsTotalToday: todayMissionRow?.totalTasks ?? 0,
        topicsMastered: topicProgressRows.filter((t) => t.masteryStatus === 'MASTERED').length,
      },
      aptitudeSummary: {
        totalSubjects,
        totalTopics,
        topicsCompleted,
        questionsAttempted: totalQuestionsAttempted,
        questionsCorrect: totalQuestionsCorrect,
        accuracyPercent: aptitudeAccuracyPercent,
        averageCompletionPercent: Math.round(aptitudeAveragePercent),
        currentChapter,
        subjectBreakdown,
      },
      recommendedNextActivity,
      placementPrepSummary,
      codingSummary: {
        solvedCount: solvedUniqueCount,
        totalProblems: codingProblemRows.length,
        progressPercent: codingProgressPercent,
      },
      assessmentSummary: {
        publishedCount: activeAssessments.length,
        attemptedCount: new Set(attempts.map((a) => a.assessmentId)).size,
        completionPercent: assessmentCompletionPercent,
        averageScorePercent: Math.round(mockTestAveragePercent),
      },
      focusSummary: {
        completedSessionsToday: focusSessionsToday,
        focusMinutesToday,
        focusMinutesThisWeek,
        totalSessionsThisWeek: focusSessionsThisWeek,
      },
      academicStatus: {
        profileCompletionPercent,
        profileVerified: Boolean(profile && filledFields >= 4),
        filledFields,
        totalFields: profileChecks.length,
        aptitudeProgressPercent,
        codingProgressPercent,
        assessmentReadinessPercent: Math.round(mockTestAveragePercent),
      },
      weeklyActivity,
      todayMissionTasks: todayMissionTaskRows,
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

const FocusSessionSchema = z.object({
  sessionType: z.enum(['FOCUS', 'SHORT_BREAK', 'LONG_BREAK']).default('FOCUS'),
  durationMinutes: z.number().int().min(1).max(120),
});

router.post('/focus-sessions', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const payload = FocusSessionSchema.parse(req.body);

    const [created] = await db
      .insert(studyFocusSessions)
      .values({
        collegeId,
        studentId: authUser.id,
        sessionType: payload.sessionType,
        durationMinutes: payload.durationMinutes,
      })
      .returning();

    const now = new Date();
    const utcDay = now.getUTCDay();
    const diffToMonday = utcDay === 0 ? -6 : 1 - utcDay;
    const weekStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + diffToMonday, 0, 0, 0, 0),
    );
    const todayStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0),
    );

    const weekSessions = await db
      .select({
        sessionType: studyFocusSessions.sessionType,
        durationMinutes: studyFocusSessions.durationMinutes,
        completedAt: studyFocusSessions.completedAt,
      })
      .from(studyFocusSessions)
      .where(
        and(
          eq(studyFocusSessions.collegeId, collegeId),
          eq(studyFocusSessions.studentId, authUser.id),
          gte(studyFocusSessions.completedAt, weekStart),
        ),
      );

    let completedSessionsToday = 0;
    let focusMinutesToday = 0;
    let focusMinutesThisWeek = 0;
    let totalSessionsThisWeek = 0;

    for (const s of weekSessions) {
      if (s.sessionType === 'FOCUS') {
        totalSessionsThisWeek += 1;
        focusMinutesThisWeek += s.durationMinutes;
        if (s.completedAt >= todayStart) {
          completedSessionsToday += 1;
          focusMinutesToday += s.durationMinutes;
        }
      }
    }

    res.status(201).json({
      session: created,
      focusSummary: {
        completedSessionsToday,
        focusMinutesToday,
        focusMinutesThisWeek,
        totalSessionsThisWeek,
      },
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
