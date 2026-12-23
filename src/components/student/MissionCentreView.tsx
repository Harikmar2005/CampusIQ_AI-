import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  RefreshCw,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input, Label, Skeleton } from '@/src/components/ui/input';

interface MissionTask {
  id: string;
  title: string;
  description: string;
  taskType: 'LEARN' | 'PRACTICE' | 'SPEED' | 'CODING' | 'REVISION' | 'MOCK_TEST' | 'WEEKLY_CHALLENGE';
  topicId: string | null;
  topicName: string | null;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  estimatedDurationMinutes: number;
  xpReward: number;
  dueDate: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'EXPIRED';
  completionCriteria: string;
  targetCount: number;
  progressCount: number;
  xpAwarded: boolean;
  verifiedAt: string | null;
}

interface MissionsTodayResponse {
  dailyMission: {
    id: string;
    missionDate: string;
    totalTasks: number;
    completedTasks: number;
    totalXpPossible: number;
    xpEarned: number;
    generationReason: string;
    completionPercent: number;
  };
  tasks: MissionTask[];
  gamification: {
    xp: {
      totalXp: number;
      weeklyXp: number;
      monthlyXp: number;
      level: number;
      currentLevelXp: number;
      nextLevelXp: number;
      missionsCompletedTotal: number;
    };
    streaks: {
      currentDailyStreak: number;
      longestDailyStreak: number;
      currentWeeklyStreak: number;
      longestWeeklyStreak: number;
      lastActiveDate: string | null;
    };
    badges: Array<{
      id: string;
      badgeCode: string;
      title: string;
      description: string;
      xpBonus: number;
      earnedAt: string;
    }>;
    leaderboard: Array<{
      studentId: string;
      fullName: string;
      weeklyXp: number;
      totalXp: number;
      level: number;
      missionsCompletedTotal: number;
    }>;
    monthlyStats: {
      month: string;
      monthlyXp: number;
      activeDaysThisMonth: number;
      lessonsCompletedCount: number;
      masteredTopicsCount: number;
    };
  };
}

interface MissionCentreViewProps {
  onOpenTopic: (topicId: string) => void;
  onNavigate: (navId: string) => void;
  onStatsChanged?: () => void;
  onOpenStreak?: (mode?: 'page' | 'modal') => void;
}

const TASK_TYPE_LABEL: Record<MissionTask['taskType'], string> = {
  LEARN: 'Learn Mission',
  PRACTICE: 'Practice Mission',
  SPEED: 'Speed Mission',
  CODING: 'Coding Mission',
  REVISION: 'Revision Mission',
  MOCK_TEST: 'Mock Test Mission',
  WEEKLY_CHALLENGE: 'Weekly Challenge',
};

const LOCKED_BADGE_CATALOG = [
  { code: 'FIRST_MISSION', title: 'First Mission Cleared', rule: 'Complete 1 verified mission' },
  { code: 'STREAK_3_DAYS', title: 'Three-Day Momentum', rule: 'Maintain a 3-day learning streak' },
  { code: 'SPEED_SCHOLAR', title: 'Velocity Tactician', rule: 'Finish a Speed Drill mission' },
  { code: 'REVISION_HERO', title: 'Mistake Recovery Specialist', rule: 'Resolve an incorrect answer' },
  { code: 'XP_500_CLUB', title: '500 XP Scholar', rule: 'Reach 500 total verified XP' },
];

export function MissionCentreView({
  onOpenTopic,
  onNavigate,
  onStatsChanged,
  onOpenStreak,
}: MissionCentreViewProps) {
  const [data, setData] = useState<MissionsTodayResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState(false);
  const [verifyingTaskId, setVerifyingTaskId] = useState<string | null>(null);

  // AI Revision & Learning Schedule controls
  const [revisionLoading, setRevisionLoading] = useState(false);
  const [revisionNotice, setRevisionNotice] = useState<string | null>(null);
  const [revisionData, setRevisionData] = useState<{
    priorityTopics: Array<{ topic: string; reason: string; recommendedAction: string }>;
    dailyStudyTip: string;
    model?: string;
    promptVersion?: string;
  } | null>(null);

  const [weeklyHours, setWeeklyHours] = useState('12');
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [scheduleNotice, setScheduleNotice] = useState<string | null>(null);
  const [scheduleSummary, setScheduleSummary] = useState<string | null>(null);

  const loadMissions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/v1/missions/today');
      const json = (await res.json()) as MissionsTodayResponse & { error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to load daily missions.');
      }
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load daily missions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMissions();
  }, [loadMissions]);

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const res = await authFetch('/api/v1/missions/regenerate', { method: 'POST' });
      const json = (await res.json()) as MissionsTodayResponse & { error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Could not refresh daily missions.');
      }
      setData(json);
      toast.success('Pending daily missions refreshed from your latest learning signals');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to refresh missions');
    } finally {
      setRegenerating(false);
    }
  };

  const handleVerifyTask = async (taskId: string) => {
    setVerifyingTaskId(taskId);
    try {
      const res = await authFetch(`/api/v1/missions/tasks/${taskId}/verify`, {
        method: 'POST',
      });
      const json = (await res.json()) as {
        verified?: boolean;
        alreadyAwarded?: boolean;
        xpAwardedNow?: number;
        unlockedBadges?: string[];
        message?: string;
        error?: { code?: string; message: string };
      };
      if (!res.ok) {
        toast.info(json.error?.message || 'Completion criteria not yet met.');
        return;
      }
      if (json.alreadyAwarded) {
        toast.info(json.message || 'XP already claimed for this mission.');
      } else {
        toast.success(`Verified! +${json.xpAwardedNow ?? 0} XP awarded`);
        if (json.unlockedBadges && json.unlockedBadges.length > 0) {
          toast.success(`Badge unlocked: ${json.unlockedBadges.join(', ')}`);
        }
        onOpenStreak?.('modal');
      }
      await loadMissions();
      onStatsChanged?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to verify mission task');
    } finally {
      setVerifyingTaskId(null);
    }
  };

  const handleStartTask = (task: MissionTask) => {
    if (task.taskType === 'CODING') {
      onNavigate('practice');
      return;
    }
    if (task.taskType === 'REVISION') {
      onNavigate('revision');
      return;
    }
    if (task.topicId) {
      onOpenTopic(task.topicId);
      return;
    }
    onNavigate('aptitude');
  };

  const handleFetchRevisionRecs = async () => {
    setRevisionLoading(true);
    setRevisionNotice(null);
    try {
      const res = await authFetch('/api/v1/aptitude/ai/revision-recommendations', {
        method: 'POST',
      });
      const json = (await res.json()) as {
        data?: {
          priorityTopics: Array<{ topic: string; reason: string; recommendedAction: string }>;
          dailyStudyTip: string;
        };
        model?: string;
        promptVersion?: string;
        error?: { message: string };
      };
      if (!res.ok) {
        setRevisionNotice(json.error?.message || 'AI revision assistant unavailable.');
        return;
      }
      if (json.data) {
        setRevisionData({
          ...json.data,
          model: json.model,
          promptVersion: json.promptVersion,
        });
      }
    } catch (err) {
      setRevisionNotice(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setRevisionLoading(false);
    }
  };

  const handleGenerateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setScheduleLoading(true);
    setScheduleNotice(null);
    setScheduleSummary(null);
    try {
      const res = await authFetch('/api/v1/aptitude/ai/learning-schedule', {
        method: 'POST',
        body: JSON.stringify({ weeklyHours: Number(weeklyHours) || 12 }),
      });
      const json = (await res.json()) as {
        strategySummary?: string;
        studyPlan?: { title: string };
        error?: { message: string };
      };
      if (!res.ok) {
        setScheduleNotice(json.error?.message || 'Could not generate AI schedule.');
        return;
      }
      setScheduleSummary(
        `${json.studyPlan?.title ?? 'AI Study Plan'} saved (${json.strategySummary ?? 'Ready in Study Plan tab'}).`,
      );
      toast.success('AI Learning Schedule saved to your Study Plan');
      onStatsChanged?.();
    } catch (err) {
      setScheduleNotice(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setScheduleLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Unable to load Daily Mission Centre</CardTitle>
          <CardDescription>{error || 'Unknown error'}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" onClick={() => void loadMissions()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { dailyMission, tasks, gamification } = data;
  const earnedCodes = new Set(gamification.badges.map((b) => b.badgeCode));
  const levelProgressPct = Math.min(
    100,
    Math.round((gamification.xp.currentLevelXp / Math.max(1, gamification.xp.nextLevelXp)) * 100),
  );

  return (
    <div className="space-y-5">
      {/* Gamification KPI Row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="flex flex-col justify-between">
          <CardHeader className="p-3.5 pb-1.5 sm:p-4 sm:pb-1.5">
            <CardDescription className="flex items-center gap-1.5 text-xs">
              <Target className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
              <span className="truncate">Daily Completion</span>
            </CardDescription>
            <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
              {dailyMission.completionPercent}%
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 p-3.5 pt-0 sm:p-4 sm:pt-0">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${dailyMission.completionPercent}%` }}
              />
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 tabular-nums">
              {dailyMission.completedTasks}/{dailyMission.totalTasks} missions ·{' '}
              {dailyMission.xpEarned}/{dailyMission.totalXpPossible} XP
            </p>
          </CardContent>
        </Card>

        <button
          type="button"
          onClick={() => onOpenStreak?.('page')}
          className="text-left rounded-[var(--card-radius)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#438BFF] cursor-pointer group"
          aria-label="Open Daily Streak and Rewards screen"
        >
          <Card className="flex h-full flex-col justify-between transition-colors group-hover:border-[#35C8F4]/50">
            <CardHeader className="p-3.5 pb-1.5 sm:p-4 sm:pb-1.5">
              <CardDescription className="flex items-center justify-between gap-1.5 text-xs">
                <span className="flex items-center gap-1.5 truncate">
                  <Flame className="h-3.5 w-3.5 shrink-0 text-[#35C8F4]" />
                  <span className="truncate">Active Streaks</span>
                </span>
                <span className="text-[10px] font-medium text-[#438BFF] group-hover:text-[#35C8F4] shrink-0">
                  View
                </span>
              </CardDescription>
              <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
                {gamification.streaks.currentDailyStreak}d · {gamification.streaks.currentWeeklyStreak}w
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3.5 pt-0 sm:p-4 sm:pt-0 text-[11px] sm:text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
              Best: {gamification.streaks.longestDailyStreak}d ·{' '}
              {gamification.streaks.longestWeeklyStreak}w
            </CardContent>
          </Card>
        </button>

        <Card className="flex flex-col justify-between">
          <CardHeader className="p-3.5 pb-1.5 sm:p-4 sm:pb-1.5">
            <CardDescription className="flex items-center gap-1.5 text-xs">
              <Zap className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
              <span className="truncate">Level &amp; Total XP</span>
            </CardDescription>
            <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
              L{gamification.xp.level} · {gamification.xp.totalXp} XP
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 p-3.5 pt-0 sm:p-4 sm:pt-0">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${levelProgressPct}%` }}
              />
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 tabular-nums">
              {gamification.xp.currentLevelXp}/{gamification.xp.nextLevelXp} XP to L
              {gamification.xp.level + 1}
            </p>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader className="p-3.5 pb-1.5 sm:p-4 sm:pb-1.5">
            <CardDescription className="flex items-center gap-1.5 text-xs">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span className="truncate">Monthly ({gamification.monthlyStats.month})</span>
            </CardDescription>
            <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
              {gamification.monthlyStats.monthlyXp} XP
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 pt-0 sm:p-4 sm:pt-0 text-[11px] sm:text-xs text-slate-500 tabular-nums">
            {gamification.monthlyStats.activeDaysThisMonth} active days ·{' '}
            {gamification.monthlyStats.lessonsCompletedCount} lessons ·{' '}
            {gamification.monthlyStats.masteredTopicsCount} mastered
          </CardContent>
        </Card>
      </div>

      {/* Personalized Daily Mission Queue */}
      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <CardTitle>Today&apos;s Personalized Missions ({dailyMission.missionDate})</CardTitle>
              <CardDescription className="mt-1">{dailyMission.generationReason}</CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleRegenerate()}
              disabled={regenerating}
              className="whitespace-nowrap shrink-0"
            >
              <RefreshCw className="mr-1.5 h-4 w-4" />
              {regenerating ? 'Refreshing...' : 'Refresh Pending'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2 2xl:grid-cols-3">
            {tasks.map((task) => {
              const isCompleted = task.status === 'COMPLETED' && task.xpAwarded;
              return (
                <div
                  key={task.id}
                  className={`flex flex-col justify-between rounded-[var(--card-radius)] border p-4 transition-colors ${
                    isCompleted
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-indigo-700">
                        {TASK_TYPE_LABEL[task.taskType]} · {task.difficulty}
                      </span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        +{task.xpReward} XP
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-sm sm:text-[15px] font-semibold text-slate-900 leading-snug">
                      {task.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      {task.description}
                    </p>

                    <div className="mt-2.5 space-y-1 text-xs text-slate-500 tabular-nums">
                      <p>
                        Criteria: <span className="text-slate-700">{task.completionCriteria}</span>
                      </p>
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {task.estimatedDurationMinutes} min
                        </span>
                        {task.topicName && (
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="h-3.5 w-3.5" />
                            {task.topicName}
                          </span>
                        )}
                        <span>
                          {task.progressCount}/{task.targetCount}
                        </span>
                        <span>Due {new Date(task.dueDate).toLocaleDateString()}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        Verified &amp; XP Claimed
                      </span>
                    ) : (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleStartTask(task)}
                          className="whitespace-nowrap"
                        >
                          Launch Task
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void handleVerifyTask(task.id)}
                          disabled={verifyingTaskId === task.id}
                          className="whitespace-nowrap"
                        >
                          {verifyingTaskId === task.id ? 'Verifying...' : 'Verify Completion'}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Gamification: Weekly College Leaderboard & Badges */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-600" />
              <span>Weekly College Leaderboard</span>
            </CardTitle>
            <CardDescription>
              Ranked strictly by server-verified XP earned within your college tenant
            </CardDescription>
          </CardHeader>
          <CardContent>
            {gamification.leaderboard.length === 0 ? (
              <p className="text-xs text-slate-500">
                Complete any daily mission today to appear on this week&apos;s college leaderboard.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                      <th className="py-1.5 pr-3">Rank</th>
                      <th className="py-1.5 pr-4">Student</th>
                      <th className="py-1.5 pr-4 text-right">Level</th>
                      <th className="py-1.5 pr-4 text-right">Missions</th>
                      <th className="py-1.5 text-right">Weekly XP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {gamification.leaderboard.map((row, idx) => (
                      <tr key={row.studentId} className="hover:bg-slate-50/70">
                        <td className="py-2 pr-3 font-mono font-semibold text-slate-700 tabular-nums">
                          #{idx + 1}
                        </td>
                        <td className="py-2 pr-4 font-medium text-slate-900">{row.fullName}</td>
                        <td className="py-2 pr-4 text-right font-mono tabular-nums text-slate-600">
                          {row.level}
                        </td>
                        <td className="py-2 pr-4 text-right font-mono tabular-nums text-slate-600">
                          {row.missionsCompletedTotal}
                        </td>
                        <td className="py-2 text-right font-mono font-semibold tabular-nums text-indigo-700">
                          {row.weeklyXp} XP
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-indigo-600" />
              <span>Achievement Badges</span>
            </CardTitle>
            <CardDescription>
              Unlocked automatically upon verified backend mission milestones
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {LOCKED_BADGE_CATALOG.map((item) => {
              const earned = gamification.badges.find((b) => b.badgeCode === item.code);
              return (
                <div
                  key={item.code}
                  className={`rounded-lg border px-3 py-2 ${
                    earned
                      ? 'border-indigo-200 bg-indigo-50/60'
                      : 'border-slate-200 bg-slate-50/50 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs sm:text-sm font-semibold text-slate-900">{item.title}</p>
                    <span
                      className={`text-xs font-medium shrink-0 ${
                        earnedCodes.has(item.code) ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {earned ? `Unlocked · +${earned.xpBonus} XP` : 'Locked'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-slate-600">{item.rule}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* AI Revision & Personalized Schedule Generators */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              <span>AI Revision Recommendations</span>
            </CardTitle>
            <CardDescription>
              Analyzes your topic accuracy and unresolved mistakes with Gemini
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              type="button"
              onClick={() => void handleFetchRevisionRecs()}
              disabled={revisionLoading}
            >
              {revisionLoading ? 'Analyzing Progress...' : 'Generate Revision Plan'}
            </Button>

            {revisionNotice && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                {revisionNotice}
              </div>
            )}

            {revisionData && (
              <div className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
                <p className="text-xs font-medium text-indigo-700">
                  AI-Generated · {revisionData.model} · {revisionData.promptVersion}
                </p>
                {revisionData.priorityTopics.map((pt, i) => (
                  <div key={i} className="rounded-lg border border-indigo-100 bg-white p-3">
                    <p className="text-sm font-semibold text-slate-900">{pt.topic}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{pt.reason}</p>
                    <p className="mt-1 text-xs font-medium text-indigo-700">
                      Action: {pt.recommendedAction}
                    </p>
                  </div>
                ))}
                <p className="text-xs text-slate-700">
                  <span className="font-semibold">Daily Tip:</span> {revisionData.dailyStudyTip}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              <span>AI Personalized Learning Schedule</span>
            </CardTitle>
            <CardDescription>
              Creates a 3-week structured study schedule tailored to your weakest topics
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleGenerateSchedule} className="flex flex-wrap items-end gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="aiWeeklyHours">Weekly Study Hours</Label>
                <Input
                  id="aiWeeklyHours"
                  type="number"
                  min="3"
                  max="40"
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(e.target.value)}
                  className="w-32"
                />
              </div>
              <Button type="submit" disabled={scheduleLoading}>
                {scheduleLoading ? 'Building Schedule...' : 'Generate & Save Schedule'}
              </Button>
            </form>

            {scheduleNotice && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                {scheduleNotice}
              </div>
            )}

            {scheduleSummary && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
                {scheduleSummary}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
