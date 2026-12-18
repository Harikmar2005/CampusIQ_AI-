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
} from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { DashboardShell, type NavItem } from '@/src/components/layout/DashboardShell';
import { AptitudeExplorerView } from '@/src/components/student/AptitudeExplorerView';
import { MissionCentreView } from '@/src/components/student/MissionCentreView';
import { RevisionCentreView } from '@/src/components/student/RevisionCentreView';
import { TopicLessonView } from '@/src/components/student/TopicLessonView';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input, Label, Skeleton } from '@/src/components/ui/input';

interface StudentDashboardData {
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
  gamificationSummary?: {
    totalXp: number;
    level: number;
    currentDailyStreak: number;
    missionsCompletedToday: number;
    missionsTotalToday: number;
    topicsMastered: number;
  };
  assessments: Array<{
    id: string;
    title: string;
    assessmentType: string;
    durationMinutes: number;
    totalMarks: number;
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
  }>;
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    category: string;
    createdAt: string;
  }>;
}

const navItems: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'missions', label: 'Daily Missions', icon: Flame },
  { id: 'aptitude', label: 'Aptitude Syllabus', icon: GraduationCap },
  { id: 'revision', label: 'Revision Centre', icon: RotateCcw },
  { id: 'practice', label: 'Assessments & Coding', icon: Code2 },
  { id: 'study-plan', label: 'Study Plan', icon: BookOpen },
  { id: 'ai-tutor', label: 'AI Tutor', icon: MessageSquareText },
  { id: 'drives', label: 'Placement Drives', icon: Briefcase },
];

export function StudentDashboard() {
  const [activeNav, setActiveNav] = useState('overview');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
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
    setSelectedTopicId(null);
    setActiveNav(navId);
  };

  const handleOpenTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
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
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleSelectNav('missions')}
          >
            Daily Missions
          </Button>
          <Button type="button" size="sm" onClick={() => handleSelectNav('ai-tutor')}>
            Open AI Tutor
          </Button>
        </div>
      }
    >
      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
          <Skeleton className="h-64 w-full" />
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
        <div className="space-y-8">
          {/* Student Cohort Summary Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-indigo-700">
                {data.profile?.departmentName || 'Engineering Cohort'} ·{' '}
                {data.profile?.batchName || 'Unassigned Batch'}
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                Placement Readiness &amp; Preparation
              </h1>
              <p className="mt-1 text-sm text-slate-500 tabular-nums">
                Roll {data.profile?.rollNumber || 'N/A'} · CGPA {data.profile?.cgpa || '0.00'} ·
                Target {data.profile?.targetRole || 'Software Engineer'}
                {data.gamificationSummary && (
                  <>
                    {' '}
                    · Lvl {data.gamificationSummary.level} ({data.gamificationSummary.totalXp} XP ·{' '}
                    {data.gamificationSummary.currentDailyStreak}d streak)
                  </>
                )}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-slate-500">Deterministic Readiness Index</p>
              <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                {data.readiness.overallScore}%
              </p>
              <p className="text-xs font-medium text-indigo-700">
                {data.readiness.tier.replace('_', ' ')}
              </p>
            </div>
          </div>

          {activeNav === 'missions' && (
            <MissionCentreView
              onOpenTopic={handleOpenTopic}
              onNavigate={handleSelectNav}
              onStatsChanged={() => void loadDashboard()}
            />
          )}

          {activeNav === 'aptitude' &&
            (selectedTopicId ? (
              <TopicLessonView
                topicId={selectedTopicId}
                onBack={() => setSelectedTopicId(null)}
                onProgressUpdated={() => void loadDashboard()}
              />
            ) : (
              <AptitudeExplorerView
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
            <>
              <Card>
                <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-indigo-700">
                      Daily Mission Centre · Complete Aptitude Syllabus (106 Topics)
                    </p>
                    <p className="text-sm font-semibold text-slate-900 tabular-nums">
                      {data.gamificationSummary
                        ? `Level ${data.gamificationSummary.level} · ${data.gamificationSummary.totalXp} XP · ${data.gamificationSummary.currentDailyStreak}-day streak · ${data.gamificationSummary.missionsCompletedToday}/${data.gamificationSummary.missionsTotalToday} missions today`
                        : 'Launch today’s personalized aptitude, speed, revision, and coding missions'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleSelectNav('missions')}
                    >
                      Open Daily Missions
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleSelectNav('aptitude')}
                    >
                      Explore 106 Topics
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Published Assessments</CardDescription>
                    <CardTitle className="font-mono text-2xl tabular-nums">
                      {data.assessments.length}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs text-slate-500">
                    Active cohort evaluations
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Coding Problems</CardDescription>
                    <CardTitle className="font-mono text-2xl tabular-nums">
                      {data.codingProblems.length}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs text-slate-500">
                    Python, C, C++, Java, JavaScript
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Study Plan Tasks</CardDescription>
                    <CardTitle className="font-mono text-2xl tabular-nums">
                      {data.studyPlanTasks.filter((t) => t.isCompleted).length} /{' '}
                      {data.studyPlanTasks.length}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs text-slate-500">
                    Completed this cycle
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Eligible Drives</CardDescription>
                    <CardTitle className="font-mono text-2xl tabular-nums">
                      {data.placementDrives.filter((d) => d.eligible).length}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs text-slate-500">
                    Verified against CGPA &amp; backlogs
                  </CardContent>
                </Card>
              </div>

              {/* Readiness Breakdown + Upcoming Assessments */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-5">
                  <CardHeader>
                    <CardTitle>Readiness Score Breakdown</CardTitle>
                    <CardDescription>
                      Calculated deterministically on the server from test accuracy, coding, and
                      study consistency.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      { label: 'Aptitude Mastery (25%)', value: data.readiness.weights.aptitude, max: 25 },
                      { label: 'Coding Execution (30%)', value: data.readiness.weights.coding, max: 30 },
                      { label: 'Mock Assessments (25%)', value: data.readiness.weights.assessments, max: 25 },
                      { label: 'Study Consistency (10%)', value: data.readiness.weights.consistency, max: 10 },
                      { label: 'Academic CGPA (10%)', value: data.readiness.weights.academics, max: 10 },
                    ].map((row) => (
                      <div key={row.label} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-medium text-slate-700">
                          <span>{row.label}</span>
                          <span className="font-mono tabular-nums">
                            {row.value} / {row.max}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full bg-indigo-600 transition-all duration-300"
                            style={{ width: `${Math.min(100, (row.value / row.max) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="lg:col-span-7">
                  <CardHeader>
                    <CardTitle>Recent Notifications</CardTitle>
                    <CardDescription>College and placement cell updates</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {data.notifications.length === 0 ? (
                      <p className="text-sm text-slate-500">No notifications yet.</p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {data.notifications.map((n) => (
                          <div key={n.id} className="py-3 first:pt-0 last:pb-0">
                            <p className="text-sm font-medium text-slate-900">{n.title}</p>
                            <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                            <p className="mt-1 text-xs text-slate-400 tabular-nums">
                              {n.category} · {new Date(n.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </>
          )}

          {activeNav === 'practice' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Published Cohort Assessments</CardTitle>
                  <CardDescription>Timed aptitude and technical evaluations</CardDescription>
                </CardHeader>
                <CardContent>
                  {data.assessments.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No published assessments for your college yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {data.assessments.map((a) => (
                        <div key={a.id} className="flex items-center justify-between gap-4 py-3">
                          <div>
                            <p className="text-sm font-medium text-slate-900">{a.title}</p>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {a.assessmentType} · {a.durationMinutes} min · {a.totalMarks} marks
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              toast.info('Timed test runner launches in Phase 2 assessment engine.')
                            }
                          >
                            View Details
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
                    Server-evaluated via Judge0 sandboxed execution adapter
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {data.codingProblems.length === 0 ? (
                    <p className="text-sm text-slate-500">No coding problems available yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {data.codingProblems.map((p) => (
                        <div key={p.id} className="flex items-center justify-between gap-4 py-3">
                          <div>
                            <p className="text-sm font-medium text-slate-900">{p.title}</p>
                            <p className="text-xs text-slate-500">
                              {p.difficulty} · {p.topics.join(', ')}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              toast.info('Interactive multi-language IDE opens in Phase 2 coding module.')
                            }
                          >
                            Inspect
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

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
                  <p className="text-sm text-slate-500">No study plan tasks assigned yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {data.studyPlanTasks.map((task) => (
                      <div key={task.id} className="flex items-start gap-3 py-3.5">
                        <button
                          type="button"
                          onClick={() => void handleToggleTask(task.id, task.isCompleted)}
                          className="mt-0.5 text-indigo-600 hover:text-indigo-700 cursor-pointer"
                          aria-label={`Toggle ${task.title}`}
                        >
                          {task.isCompleted ? (
                            <CheckSquare className="h-5 w-5" />
                          ) : (
                            <Square className="h-5 w-5 text-slate-400" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-medium ${
                              task.isCompleted ? 'text-slate-400 line-through' : 'text-slate-900'
                            }`}
                          >
                            {task.title}
                          </p>
                          {task.description && (
                            <p className="mt-0.5 text-xs text-slate-600">{task.description}</p>
                          )}
                          <p className="mt-1 text-xs text-slate-400 tabular-nums">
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
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    />
                  </div>
                  <Button type="submit" disabled={tutorLoading}>
                    {tutorLoading ? 'Generating Hint...' : 'Request Guided Hint'}
                  </Button>
                </form>

                {tutorNotice && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    {tutorNotice}
                  </div>
                )}

                {tutorResult && (
                  <div className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/50 p-5">
                    <p className="text-xs font-medium text-indigo-700">
                      AI-Generated Guidance · {tutorResult.model} · {tutorResult.promptVersion}
                    </p>
                    <div>
                      <p className="text-xs font-semibold text-slate-700">Guided Hint</p>
                      <p className="mt-1 text-sm text-slate-900">{tutorResult.guidance.hint}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-700">Core Concept</p>
                      <p className="mt-1 text-sm text-slate-700">
                        {tutorResult.guidance.conceptSummary}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-700">Next Practice Step</p>
                      <p className="mt-1 text-sm text-slate-700">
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
                  <p className="text-sm text-slate-500">
                    No open placement drives for your college currently.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                          <th className="py-2.5 pr-4">Company & Role</th>
                          <th className="py-2.5 pr-4">Location</th>
                          <th className="py-2.5 pr-4 text-right">CTC</th>
                          <th className="py-2.5 pr-4 text-right">Min CGPA</th>
                          <th className="py-2.5">Eligibility</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.placementDrives.map((d) => (
                          <tr key={d.id} className="hover:bg-slate-50/70">
                            <td className="py-3 pr-4">
                              <p className="font-medium text-slate-900">{d.companyName}</p>
                              <p className="text-xs text-slate-500">{d.roleTitle}</p>
                            </td>
                            <td className="py-3 pr-4 text-slate-600">{d.location}</td>
                            <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-900">
                              {d.ctcPackage}
                            </td>
                            <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-600">
                              {d.minCgpa}
                            </td>
                            <td className="py-3">
                              {d.eligible ? (
                                <span className="text-xs font-medium text-emerald-700">
                                  Eligible
                                </span>
                              ) : (
                                <span className="text-xs text-amber-700">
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
        </div>
      ) : null}
    </DashboardShell>
  );
}
