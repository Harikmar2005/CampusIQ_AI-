import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  CheckSquare,
  Code2,
  Flame,
  GraduationCap,
  LayoutDashboard,
  MessageSquareText,
  RotateCcw,
  Square,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { useAuth } from '@/src/context/AuthContext';
import { DashboardShell, type NavItem } from '@/src/components/layout/DashboardShell';
import { AptitudeLibraryView } from '@/src/components/student/AptitudeLibraryView';
import { CodingWorkspaceView } from '@/src/components/student/CodingWorkspaceView';
import { DailyStreakView } from '@/src/components/student/DailyStreakView';
import { MissionCentreView } from '@/src/components/student/MissionCentreView';
import { RevisionCentreView } from '@/src/components/student/RevisionCentreView';
import { TopicLessonView } from '@/src/components/student/TopicLessonView';
import { AcademicStatusCard } from '@/src/components/student/overview/AcademicStatusCard';
import { AptitudeProgressCard } from '@/src/components/student/overview/AptitudeProgressCard';
import { DailyTasksCard } from '@/src/components/student/overview/DailyTasksCard';
import { KpiRowCards } from '@/src/components/student/overview/KpiRowCards';
import { ProductivityProgressCard } from '@/src/components/student/overview/ProductivityProgressCard';
import { RecommendedNextCard } from '@/src/components/student/overview/RecommendedNextCard';
import { StudyFocusTimerCard } from '@/src/components/student/overview/StudyFocusTimerCard';
import { UpcomingEventsCard } from '@/src/components/student/overview/UpcomingEventsCard';
import { WeeklyActivityCard } from '@/src/components/student/overview/WeeklyActivityCard';
import { WelcomeBannerCard } from '@/src/components/student/overview/WelcomeBannerCard';
import type { FocusSummary, StudentDashboardData } from '@/src/components/student/overview/types';
import type { BookCode } from '@/src/lib/textbookCatalog';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input, Label, Skeleton } from '@/src/components/ui/input';

const navItems: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'missions', label: 'Daily Missions', icon: Flame },
  { id: 'aptitude', label: 'Aptitude Books', icon: GraduationCap },
  { id: 'revision', label: 'Revision Centre', icon: RotateCcw },
  { id: 'practice', label: 'Assessments & Coding', icon: Code2 },
  { id: 'study-plan', label: 'Study Plan', icon: BookOpen },
  { id: 'ai-tutor', label: 'AI Tutor', icon: MessageSquareText },
  { id: 'drives', label: 'Placement Drives', icon: Briefcase },
  { id: 'profile', label: 'Academic Profile', icon: User },
];

export function StudentDashboard() {
  const { user, college } = useAuth();
  const [activeNav, setActiveNav] = useState('overview');
  const [previousNav, setPreviousNav] = useState('overview');
  const [streakModalOpen, setStreakModalOpen] = useState(false);
  const [selectedBookCode, setSelectedBookCode] = useState<BookCode | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedTopicSection, setSelectedTopicSection] = useState<string | undefined>(undefined);
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // AI Tutor Hint state
  const [tutorTopic, setTutorTopic] = useState('Time & Work / Dynamic Programming');
  const [tutorPrompt, setTutorPrompt] = useState('');
  const [tutorAttempt, setTutorAttempt] = useState('');
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorResult, setTutorResult] = useState<{
    promptVersion: string;
    model: string;
    guidance: {
      hint: string;
      conceptSummary: string;
      nextPracticeStep: string;
    };
  } | null>(null);
  const [tutorNotice, setTutorNotice] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/v1/student/dashboard');
      const json = (await res.json()) as StudentDashboardData & { error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to load student workspace.');
      }
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load student workspace.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleSelectNav = (navId: string) => {
    if (navId === 'streak' && activeNav !== 'streak') {
      setPreviousNav(activeNav);
    }
    setSelectedTopicId(null);
    setSelectedTopicSection(undefined);
    if (navId === 'aptitude') {
      setSelectedBookCode(null);
    }
    setSelectedProblemId(null);
    setActiveNav(navId);
  };

  const handleOpenStreak = (viewMode: 'page' | 'modal' = 'modal') => {
    if (viewMode === 'page') {
      if (activeNav !== 'streak') setPreviousNav(activeNav);
      setActiveNav('streak');
    } else {
      setStreakModalOpen(true);
    }
  };

  const handleOpenTopic = (topicId: string, initialSection?: string) => {
    setSelectedProblemId(null);
    setSelectedTopicId(topicId);
    setSelectedTopicSection(initialSection);
    setActiveNav('aptitude');
  };

  const handleToggleTask = async (taskId: string, currentCompleted: boolean) => {
    try {
      const res = await authFetch(`/api/v1/student/study-tasks/${taskId}`, {
        method: 'PATCH',
        body: JSON.stringify({ isCompleted: !currentCompleted }),
      });
      if (!res.ok) {
        const body = (await res.json()) as { error?: { message: string } };
        throw new Error(body.error?.message || 'Unable to update task.');
      }
      toast.success(!currentCompleted ? 'Task marked complete' : 'Task reopened');
      await loadDashboard();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update study task');
    }
  };

  const handleFocusSessionSaved = useCallback((nextFocusSummary: FocusSummary) => {
    setData((prev) => (prev ? { ...prev, focusSummary: nextFocusSummary } : prev));
    void loadDashboard();
  }, [loadDashboard]);

  const handleAskTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    setTutorLoading(true);
    setTutorNotice(null);
    setTutorResult(null);

    try {
      const res = await authFetch('/api/v1/student/tutor/hint', {
        method: 'POST',
        body: JSON.stringify({
          topic: tutorTopic,
          questionPrompt: tutorPrompt,
          studentAttemptSummary: tutorAttempt || 'Initial conceptual attempt.',
        }),
      });

      const json = (await res.json()) as {
        promptVersion?: string;
        model?: string;
        guidance?: {
          hint: string;
          conceptSummary: string;
          nextPracticeStep: string;
        };
        error?: { code?: string; message: string };
      };

      if (!res.ok) {
        setTutorNotice(json.error?.message || 'AI Tutor could not process your request.');
        return;
      }

      if (json.guidance) {
        setTutorResult({
          promptVersion: json.promptVersion ?? 'v1.0',
          model: json.model ?? 'gemini-4-hydrogen',
          guidance: json.guidance,
        });
      }
    } catch (err) {
      setTutorNotice(err instanceof Error ? err.message : 'Unable to reach AI Tutor service.');
    } finally {
      setTutorLoading(false);
    }
  };

  return (
    <DashboardShell
      roleLabel="Student Workspace"
      navItems={navItems}
      activeNavId={activeNav}
      onSelectNav={handleSelectNav}
      primaryAction={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleOpenStreak('modal')}
            title="View Daily Streak & Rewards"
            aria-label={`Daily streak: ${data?.gamificationSummary?.currentDailyStreak ?? 0} days`}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#438BFF]/30 bg-[#10182B] px-2.5 text-xs font-semibold text-[#35C8F4] transition-all hover:border-[#35C8F4]/60 hover:bg-[#151E35] cursor-pointer whitespace-nowrap tabular-nums"
          >
            <Flame className="h-3.5 w-3.5" />
            <span>{data?.gamificationSummary?.currentDailyStreak ?? 0}d</span>
          </button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleSelectNav('missions')}
            className="hidden sm:inline-flex h-8 whitespace-nowrap"
          >
            Daily Missions
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => handleSelectNav('ai-tutor')}
            className="h-8 whitespace-nowrap"
          >
            AI Tutor
          </Button>
        </div>
      }
    >
      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-[144px] w-full" />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Skeleton className="h-[270px] w-full" />
            <Skeleton className="h-[270px] w-full" />
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Skeleton className="h-[260px] w-full lg:col-span-7" />
            <Skeleton className="h-[260px] w-full lg:col-span-5" />
          </div>
        </div>
      ) : error ? (
        <Card>
          <CardHeader>
            <CardTitle>Unable to load Student Dashboard</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button type="button" onClick={() => void loadDashboard()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : data ? (
        <div className="space-y-5">
          {/* Student Cohort Summary Header (hidden on Overview hero, Streak screen, & full-height Coding IDE) */}
          {activeNav !== 'overview' &&
            activeNav !== 'streak' &&
            !(activeNav === 'practice' && selectedProblemId) && (
            <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 dark:border-[rgba(148,163,184,0.15)] sm:flex-row sm:items-end">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-indigo-700 dark:text-[#35C8F4]">
                  {data.profile?.departmentName || 'Engineering Cohort'} ·{' '}
                  {data.profile?.batchName || 'Unassigned Batch'}
                </p>
                <h1 className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
                  Placement Readiness &amp; Preparation
                </h1>
                <p className="mt-0.5 text-xs sm:text-sm text-slate-500 dark:text-[#94A3B8] tabular-nums">
                  Roll {data.profile?.rollNumber || 'N/A'} · CGPA {data.profile?.cgpa || '0.00'} ·
                  Target {data.profile?.targetRole || 'Software Engineer'}
                  {data.gamificationSummary && (
                    <>
                      {' '}
                      · L{data.gamificationSummary.level} ({data.gamificationSummary.totalXp} XP ·{' '}
                      {data.gamificationSummary.currentDailyStreak}d streak)
                    </>
                  )}
                </p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <p className="text-[11px] sm:text-xs text-slate-500 dark:text-[#94A3B8]">Readiness Index</p>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#F8FAFC] tabular-nums leading-tight">
                  {data.readiness.overallScore}%
                </p>
                <p className="text-xs font-medium text-indigo-700 dark:text-[#35C8F4]">
                  {data.readiness.tier.replace(/_/g, ' ')}
                </p>
              </div>
            </div>
          )}

          {activeNav === 'streak' && (
            <DailyStreakView
              mode="page"
              onClose={() => setActiveNav(previousNav === 'streak' ? 'overview' : previousNav)}
              onContinueLearning={() => handleSelectNav('missions')}
              onStreakChanged={() => void loadDashboard()}
            />
          )}

          {activeNav === 'missions' && (
            <MissionCentreView
              onOpenTopic={handleOpenTopic}
              onNavigate={handleSelectNav}
              onStatsChanged={() => void loadDashboard()}
              onOpenStreak={handleOpenStreak}
            />
          )}

          {activeNav === 'aptitude' &&
            (selectedTopicId ? (
              <TopicLessonView
                topicId={selectedTopicId}
                initialSection={selectedTopicSection}
                onBack={() => {
                  setSelectedTopicId(null);
                  setSelectedTopicSection(undefined);
                }}
                onSelectTopic={handleOpenTopic}
                onProgressUpdated={() => void loadDashboard()}
              />
            ) : (
              <AptitudeLibraryView
                initialBookCode={selectedBookCode}
                onBookChange={setSelectedBookCode}
                onOpenTopic={handleOpenTopic}
                onOpenRevisionCentre={() => handleSelectNav('revision')}
              />
            ))}

          {activeNav === 'revision' && (
            <RevisionCentreView
              onOpenTopic={handleOpenTopic}
              onProgressUpdated={() => void loadDashboard()}
            />
          )}

          {activeNav === 'overview' && (
            <div className="space-y-4">
              {/* Row 1: Personalized Welcome Banner */}
              <WelcomeBannerCard
                studentName={user?.fullName ?? 'Student'}
                collegeName={college?.name}
                profile={data.profile}
                gamification={data.gamificationSummary}
                readinessScore={data.readiness.overallScore}
                readinessTrend={data.readinessTrend ?? []}
                onOpenStreak={() => handleOpenStreak('modal')}
              />

              {/* Row 2: 4 Compact Key Performance Cards */}
              <KpiRowCards
                readinessScore={data.readiness.overallScore}
                readinessTier={data.readiness.tier}
                aptitudeSummary={data.aptitudeSummary}
                codingSummary={data.codingSummary}
                streakDays={data.gamificationSummary?.currentDailyStreak ?? 0}
                onOpenAptitude={() => handleSelectNav('aptitude')}
                onOpenCoding={() => handleSelectNav('practice')}
                onOpenStreak={() => handleOpenStreak('modal')}
              />

              {/* Row 3: Productivity & Learning Progress (Left) + Daily Study Tasks (Right) */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <ProductivityProgressCard
                    aptitudeProgressPercent={data.academicStatus?.aptitudeProgressPercent ?? 0}
                    codingProgressPercent={data.codingSummary?.progressPercent ?? 0}
                    assessmentCompletionPercent={data.assessmentSummary?.completionPercent ?? 0}
                    tasksCompleted={
                      data.studyPlanTasks.filter((t) => t.isCompleted).length +
                      (data.todayMissionTasks?.filter((m) => m.status === 'COMPLETED').length ?? 0)
                    }
                    tasksTotal={
                      data.studyPlanTasks.length + (data.todayMissionTasks?.length ?? 0)
                    }
                    aptitudeSummary={data.aptitudeSummary}
                    codingSummary={data.codingSummary}
                    assessmentSummary={data.assessmentSummary}
                  />
                </div>
                <div className="lg:col-span-5">
                  <DailyTasksCard
                    studyPlanTasks={data.studyPlanTasks}
                    missionTasks={data.todayMissionTasks ?? []}
                    onToggleStudyTask={(id, done) => void handleToggleTask(id, done)}
                    onOpenMissions={() => handleSelectNav('missions')}
                    onOpenTopic={(topicId) => handleOpenTopic(topicId)}
                  />
                </div>
              </div>

              {/* Row 4: Weekly Study Activity (Left) + Aptitude Preparation with 6 Subjects (Right) */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <WeeklyActivityCard weeklyActivity={data.weeklyActivity ?? []} />
                </div>
                <div className="lg:col-span-6">
                  <AptitudeProgressCard
                    summary={data.aptitudeSummary}
                    onContinueChapter={(topicId, lastSection) =>
                      handleOpenTopic(topicId, lastSection)
                    }
                    onOpenLibrary={() => handleSelectNav('aptitude')}
                  />
                </div>
              </div>

              {/* Row 5: Upcoming Assessments & Notifications + Recommended Next & Placement Prep */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <UpcomingEventsCard
                    drives={data.placementDrives}
                    assessments={data.assessments}
                    notifications={data.notifications}
                    onOpenDrives={() => handleSelectNav('drives')}
                    onOpenPractice={() => handleSelectNav('practice')}
                  />
                </div>
                <div className="lg:col-span-6">
                  <RecommendedNextCard
                    recommended={data.recommendedNextActivity}
                    placementPrep={data.placementPrepSummary}
                    onStartRecommended={(activity) => {
                      if (activity.problemId) {
                        setSelectedProblemId(activity.problemId);
                        setActiveNav('practice');
                      } else if (activity.topicId) {
                        handleOpenTopic(activity.topicId);
                      } else {
                        handleSelectNav(activity.targetNav);
                      }
                    }}
                    onOpenDrives={() => handleSelectNav('drives')}
                  />
                </div>
              </div>

              {/* Row 6: Focus Timer + Academic Status (balanced 2-col) */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <StudyFocusTimerCard
                    focusSummary={data.focusSummary}
                    onSessionSaved={handleFocusSessionSaved}
                  />
                </div>
                <div className="lg:col-span-6">
                  <AcademicStatusCard status={data.academicStatus} />
                </div>
              </div>
            </div>
          )}

          {activeNav === 'practice' &&
            (selectedProblemId ? (
              <CodingWorkspaceView
                problemId={selectedProblemId}
                onBack={() => setSelectedProblemId(null)}
                onProgressUpdated={() => void loadDashboard()}
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Published Cohort Assessments</CardTitle>
                    <CardDescription>Timed aptitude and technical evaluations</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {data.assessments.length === 0 ? (
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-[#94A3B8]">
                        No published assessments for your college yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100 dark:divide-[rgba(148,163,184,0.12)]">
                        {data.assessments.map((a) => (
                          <div key={a.id} className="flex items-center justify-between gap-3 py-2.5">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">{a.title}</p>
                              <p className="text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
                                {a.assessmentType} · {a.durationMinutes} min · {a.totalMarks} marks
                              </p>
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleSelectNav('aptitude')}
                              className="shrink-0 whitespace-nowrap"
                            >
                              Practice Topics
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Coding Practice Problems</CardTitle>
                    <CardDescription>
                      Split-pane IDE connected to the isolated Judge0 execution adapter
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {data.codingProblems.length === 0 ? (
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-[#94A3B8]">No coding problems available yet.</p>
                    ) : (
                      <div className="divide-y divide-slate-100 dark:divide-[rgba(148,163,184,0.12)]">
                        {data.codingProblems.map((p) => (
                          <div key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">{p.title}</p>
                              <p className="truncate text-xs text-slate-500 dark:text-[#94A3B8]">
                                {p.difficulty} · {p.topics.join(' · ')}
                              </p>
                            </div>
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => setSelectedProblemId(p.id)}
                              className="shrink-0 whitespace-nowrap"
                            >
                              Open Studio
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            ))}

          {activeNav === 'study-plan' && (
            <Card>
              <CardHeader>
                <CardTitle>{data.studyPlan?.title || 'Study Plan'}</CardTitle>
                <CardDescription>
                  {data.studyPlan
                    ? `${data.studyPlan.weeklyHours} hrs/week · ${
                        data.studyPlan.isAiGenerated ? 'AI-Generated Plan' : 'Baseline Curated Plan'
                      }`
                    : 'Your personalized weekly roadmap'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {data.studyPlanTasks.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-[#94A3B8]">No study plan tasks assigned yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-[rgba(148,163,184,0.12)]">
                    {data.studyPlanTasks.map((task) => (
                      <div key={task.id} className="flex items-start gap-3 py-3.5">
                        <button
                          type="button"
                          onClick={() => void handleToggleTask(task.id, task.isCompleted)}
                          className="mt-0.5 text-indigo-600 hover:text-indigo-700 dark:text-[#36D399] cursor-pointer"
                          aria-label={`Toggle ${task.title}`}
                        >
                          {task.isCompleted ? (
                            <CheckSquare className="h-5 w-5" />
                          ) : (
                            <Square className="h-5 w-5 text-slate-400 dark:text-[#94A3B8]" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-medium ${
                              task.isCompleted
                                ? 'text-slate-400 line-through dark:text-[#94A3B8]/60'
                                : 'text-slate-900 dark:text-[#F8FAFC]'
                            }`}
                          >
                            {task.title}
                          </p>
                          {task.description && (
                            <p className="mt-0.5 text-xs text-slate-600 dark:text-[#94A3B8]">{task.description}</p>
                          )}
                          <p className="mt-1 text-xs text-slate-400 dark:text-[#94A3B8]/80 tabular-nums">
                            Week {task.weekNumber} · {task.domain}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeNav === 'ai-tutor' && (
            <Card>
              <CardHeader>
                <CardTitle>Gemini AI Tutor — Guided Hint Mode</CardTitle>
                <CardDescription>
                  Requests structured conceptual hints from Gemini without bypassing your own
                  problem solving. All AI outputs are schema-validated and labelled.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <form onSubmit={handleAskTutor} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="tutorTopic">Topic</Label>
                      <Input
                        id="tutorTopic"
                        value={tutorTopic}
                        onChange={(e) => setTutorTopic(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="tutorAttempt">Your Current Approach</Label>
                      <Input
                        id="tutorAttempt"
                        value={tutorAttempt}
                        onChange={(e) => setTutorAttempt(e.target.value)}
                        placeholder="Tried nested loops, hitting O(n^2)..."
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tutorPrompt">Question or Concept</Label>
                    <textarea
                      id="tutorPrompt"
                      rows={3}
                      value={tutorPrompt}
                      onChange={(e) => setTutorPrompt(e.target.value)}
                      placeholder="Describe the aptitude or coding problem you are working on..."
                      required
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#438BFF] dark:border-[rgba(148,163,184,0.18)] dark:bg-[#151E35] dark:text-[#F8FAFC] dark:placeholder:text-[#94A3B8]/70"
                    />
                  </div>
                  <Button type="submit" disabled={tutorLoading}>
                    {tutorLoading ? 'Generating Hint...' : 'Request Guided Hint'}
                  </Button>
                </form>

                {tutorNotice && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-[#F5B85C]/30 dark:bg-[#F5B85C]/10 dark:text-[#F5B85C]">
                    {tutorNotice}
                  </div>
                )}

                {tutorResult && (
                  <div className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/50 p-5 dark:border-[#438BFF]/30 dark:bg-[#151E35]">
                    <p className="text-xs font-medium text-indigo-700 dark:text-[#35C8F4]">
                      AI-Generated Guidance · {tutorResult.model} · {tutorResult.promptVersion}
                    </p>
                    <div>
                      <p className="text-xs font-semibold text-slate-700 dark:text-[#94A3B8]">Guided Hint</p>
                      <p className="mt-1 text-sm text-slate-900 dark:text-[#F8FAFC]">{tutorResult.guidance.hint}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-700 dark:text-[#94A3B8]">Core Concept</p>
                      <p className="mt-1 text-sm text-slate-700 dark:text-[#F8FAFC]/90">
                        {tutorResult.guidance.conceptSummary}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-700 dark:text-[#94A3B8]">Next Practice Step</p>
                      <p className="mt-1 text-sm text-slate-700 dark:text-[#F8FAFC]/90">
                        {tutorResult.guidance.nextPracticeStep}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeNav === 'drives' && (
            <Card>
              <CardHeader>
                <CardTitle>Campus Recruitment Drives</CardTitle>
                <CardDescription>
                  Eligibility verified deterministically against your CGPA and active backlogs
                </CardDescription>
              </CardHeader>
              <CardContent>
                {data.placementDrives.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-[#94A3B8]">
                    No open placement drives for your college currently.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-[rgba(148,163,184,0.15)] dark:text-[#94A3B8]">
                          <th className="py-1.5 pr-4">Company &amp; Role</th>
                          <th className="py-1.5 pr-4">Location</th>
                          <th className="py-1.5 pr-4 text-right">CTC</th>
                          <th className="py-1.5 pr-4 text-right">Min CGPA</th>
                          <th className="py-1.5">Eligibility</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-[rgba(148,163,184,0.12)]">
                        {data.placementDrives.map((d) => (
                          <tr key={d.id} className="hover:bg-slate-50/70 dark:hover:bg-[#151E35]/60">
                            <td className="py-2 pr-4">
                              <p className="font-medium text-slate-900 dark:text-[#F8FAFC]">{d.companyName}</p>
                              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">{d.roleTitle}</p>
                            </td>
                            <td className="py-2 pr-4 text-slate-600 dark:text-[#94A3B8]">{d.location}</td>
                            <td className="py-2 pr-4 text-right font-mono tabular-nums text-slate-900 dark:text-[#F8FAFC]">
                              {d.ctcPackage}
                            </td>
                            <td className="py-2 pr-4 text-right font-mono tabular-nums text-slate-600 dark:text-[#94A3B8]">
                              {d.minCgpa}
                            </td>
                            <td className="py-2">
                              {d.eligible ? (
                                <span className="text-xs font-medium text-emerald-700 dark:text-[#36D399]">
                                  Eligible
                                </span>
                              ) : (
                                <span className="text-xs text-amber-700 dark:text-[#F5B85C]">
                                  Ineligible ({d.eligibilityReasons[0]})
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeNav === 'profile' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <Card className="lg:col-span-7">
                <CardHeader>
                  <CardTitle>Academic &amp; Placement Profile</CardTitle>
                  <CardDescription>
                    Verified records used for deterministic eligibility checks across campus drives
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
                    <div className="rounded-lg border border-slate-200 p-3 dark:border-[rgba(148,163,184,0.14)] dark:bg-[#151E35]/60">
                      <dt className="text-xs text-slate-500 dark:text-[#94A3B8]">Roll Number</dt>
                      <dd className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-[#F8FAFC] tabular-nums">
                        {data.profile?.rollNumber || 'N/A'}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3 dark:border-[rgba(148,163,184,0.14)] dark:bg-[#151E35]/60">
                      <dt className="text-xs text-slate-500 dark:text-[#94A3B8]">Department</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900 dark:text-[#F8FAFC]">
                        {data.profile?.departmentName || 'Unassigned'}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3 dark:border-[rgba(148,163,184,0.14)] dark:bg-[#151E35]/60">
                      <dt className="text-xs text-slate-500 dark:text-[#94A3B8]">Cohort Batch</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900 dark:text-[#F8FAFC]">
                        {data.profile?.batchName || 'Unassigned'}
                        {data.profile?.graduationYear ? ` · Class of ${data.profile.graduationYear}` : ''}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3 dark:border-[rgba(148,163,184,0.14)] dark:bg-[#151E35]/60">
                      <dt className="text-xs text-slate-500 dark:text-[#94A3B8]">Target Role</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900 dark:text-[#F8FAFC]">
                        {data.profile?.targetRole || 'Software Engineer'}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3 dark:border-[rgba(148,163,184,0.14)] dark:bg-[#151E35]/60">
                      <dt className="text-xs text-slate-500 dark:text-[#94A3B8]">Cumulative GPA</dt>
                      <dd className="mt-0.5 font-mono text-base font-bold text-indigo-700 dark:text-[#35C8F4] tabular-nums">
                        {data.profile?.cgpa || '0.00'} / 10.00
                      </dd>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3 dark:border-[rgba(148,163,184,0.14)] dark:bg-[#151E35]/60">
                      <dt className="text-xs text-slate-500 dark:text-[#94A3B8]">Active Backlogs</dt>
                      <dd className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-[#F8FAFC] tabular-nums">
                        {data.profile?.activeBacklogs ?? 0}
                      </dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>

              <Card className="lg:col-span-5">
                <CardHeader>
                  <CardTitle>Verified Learning Summary</CardTitle>
                  <CardDescription>Server-computed progress &amp; gamification metrics</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-[rgba(148,163,184,0.12)]">
                    <span className="text-slate-600 dark:text-[#94A3B8]">Readiness Tier</span>
                    <span className="font-semibold text-indigo-700 dark:text-[#35C8F4]">
                      {data.readiness.overallScore}% · {data.readiness.tier.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-[rgba(148,163,184,0.12)]">
                    <span className="text-slate-600 dark:text-[#94A3B8]">Current Level &amp; XP</span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-[#F8FAFC] tabular-nums">
                      L{data.gamificationSummary?.level ?? 1} · {data.gamificationSummary?.totalXp ?? 0} XP
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-[rgba(148,163,184,0.12)]">
                    <span className="text-slate-600 dark:text-[#94A3B8]">Daily Learning Streak</span>
                    <span className="font-mono font-semibold text-amber-700 dark:text-[#F5B85C] tabular-nums">
                      {data.gamificationSummary?.currentDailyStreak ?? 0} days
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-[#94A3B8]">Aptitude Topics Mastered</span>
                    <span className="font-mono font-semibold text-emerald-700 dark:text-[#36D399] tabular-nums">
                      {data.gamificationSummary?.topicsMastered ?? 0} / {data.aptitudeSummary?.totalTopics ?? 106}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      ) : null}

      {streakModalOpen && (
        <DailyStreakView
          mode="modal"
          onClose={() => setStreakModalOpen(false)}
          onContinueLearning={() => {
            setStreakModalOpen(false);
            handleSelectNav('missions');
          }}
          onStreakChanged={() => void loadDashboard()}
        />
      )}
    </DashboardShell>
  );
}
