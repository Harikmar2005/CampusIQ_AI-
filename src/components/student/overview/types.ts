export interface ReadinessTrendPoint {
  date: string;
  label: string;
  score: number;
}

export interface WeeklyActivityPoint {
  day: string;
  date: string;
  studyMinutes: number;
  questionsAttempted: number;
  codingCompleted: number;
  assessmentsAttempted: number;
}

export interface TodayMissionTask {
  id: string;
  topicId: string | null;
  title: string;
  description: string;
  taskType: string;
  difficulty: string;
  estimatedDurationMinutes: number;
  xpReward: number;
  dueDate: string;
  status: string;
  targetCount: number;
  progressCount: number;
}

export interface AptitudeSubjectProgress {
  subjectId: string;
  code: string;
  name: string;
  totalTopics: number;
  completedTopics: number;
  progressPercent: number;
  attemptedQuestions: number;
  accuracyPercent: number;
}

export interface AptitudeSummary {
  totalSubjects: number;
  totalTopics: number;
  topicsCompleted: number;
  questionsAttempted: number;
  questionsCorrect: number;
  accuracyPercent: number;
  averageCompletionPercent: number;
  currentChapter: {
    topicId: string;
    name: string;
    subjectName: string;
    chapterNumber: number | null;
    completionPercent: number;
    lastSection: string;
  } | null;
  subjectBreakdown?: AptitudeSubjectProgress[];
}

export interface RecommendedNextActivity {
  kind: 'MISSION' | 'APTITUDE' | 'CODING';
  title: string;
  subtitle: string;
  actionLabel: string;
  topicId: string | null;
  problemId: string | null;
  targetNav: string;
}

export interface PlacementPrepSummary {
  openDrivesCount: number;
  eligibleDrivesCount: number;
  appliedDrivesCount: number;
  nextDrive: {
    id: string;
    companyName: string;
    roleTitle: string;
    eligible: boolean;
    applicationDeadline: string | null;
  } | null;
}

export interface FocusSummary {
  completedSessionsToday: number;
  focusMinutesToday: number;
  focusMinutesThisWeek: number;
  totalSessionsThisWeek: number;
}

export interface AcademicStatusSummary {
  profileCompletionPercent: number;
  profileVerified: boolean;
  filledFields: number;
  totalFields: number;
  aptitudeProgressPercent: number;
  codingProgressPercent: number;
  assessmentReadinessPercent: number;
}

export interface StudentDashboardData {
  profile: {
    rollNumber: string;
    cgpa: string;
    activeBacklogs: number;
    targetRole: string | null;
    departmentName: string | null;
    batchName: string | null;
    graduationYear: number | null;
  } | null;
  readiness: {
    overallScore: number;
    tier: string;
    weights: {
      aptitude: number;
      coding: number;
      assessments: number;
      consistency: number;
      academics: number;
    };
  };
  readinessTrend?: ReadinessTrendPoint[];
  gamificationSummary?: {
    totalXp: number;
    level: number;
    currentDailyStreak: number;
    missionsCompletedToday: number;
    missionsTotalToday: number;
    topicsMastered: number;
  };
  aptitudeSummary?: AptitudeSummary;
  recommendedNextActivity?: RecommendedNextActivity | null;
  placementPrepSummary?: PlacementPrepSummary;
  codingSummary?: {
    solvedCount: number;
    totalProblems: number;
    progressPercent: number;
  };
  assessmentSummary?: {
    publishedCount: number;
    attemptedCount: number;
    completionPercent: number;
    averageScorePercent: number;
  };
  focusSummary?: FocusSummary;
  academicStatus?: AcademicStatusSummary;
  weeklyActivity?: WeeklyActivityPoint[];
  todayMissionTasks?: TodayMissionTask[];
  assessments: Array<{
    id: string;
    title: string;
    assessmentType: string;
    durationMinutes: number;
    totalMarks: number;
    startsAt?: string | null;
    endsAt?: string | null;
  }>;
  recentAttempts?: Array<{
    id: string;
    assessmentId: string;
    status: string;
    score: string | number;
    maxScore: string | number;
    submittedAt: string | null;
  }>;
  codingProblems: Array<{
    id: string;
    title: string;
    difficulty: string;
    topics: string[];
  }>;
  studyPlan: {
    id: string;
    title: string;
    weeklyHours: number;
    isAiGenerated: boolean;
  } | null;
  studyPlanTasks: Array<{
    id: string;
    weekNumber: number;
    domain: string;
    title: string;
    description: string | null;
    isCompleted: boolean;
  }>;
  placementDrives: Array<{
    id: string;
    roleTitle: string;
    ctcPackage: string;
    location: string;
    minCgpa: string;
    companyName: string;
    eligible: boolean;
    eligibilityReasons: string[];
    applicationStatus: string | null;
    applicationDeadline?: string | null;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    category: string;
    createdAt: string;
  }>;
}
