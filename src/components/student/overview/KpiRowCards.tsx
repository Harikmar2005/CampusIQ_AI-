import React from 'react';
import { Code2, Flame, GraduationCap, Target } from 'lucide-react';
import type { StudentDashboardData } from './types';

interface KpiRowCardsProps {
  readinessScore: number;
  readinessTier: string;
  aptitudeSummary?: StudentDashboardData['aptitudeSummary'];
  codingSummary?: StudentDashboardData['codingSummary'];
  streakDays: number;
  onOpenAptitude: () => void;
  onOpenCoding: () => void;
  onOpenStreak: () => void;
}

export function KpiRowCards({
  readinessScore,
  readinessTier,
  aptitudeSummary,
  codingSummary,
  streakDays,
  onOpenAptitude,
  onOpenCoding,
  onOpenStreak,
}: KpiRowCardsProps) {
  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const readinessOffset = circumference * (1 - Math.min(1, Math.max(0, readinessScore / 100)));

  const totalTopics = aptitudeSummary?.totalTopics ?? 106;
  const completedTopics = aptitudeSummary?.topicsCompleted ?? 0;
  const aptitudePct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const solvedCount = codingSummary?.solvedCount ?? 0;
  const totalProblems = codingSummary?.totalProblems ?? 0;
  const codingPct = codingSummary?.progressPercent ?? 0;

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {/* 1. Placement Readiness */}
      <div className="dash-surface flex items-center justify-between gap-3 rounded-[var(--card-radius)] border border-slate-200 bg-white p-4 dark:border-[rgba(154,170,196,0.14)]">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-[#9AAAC4]">
            <Target className="h-3.5 w-3.5 shrink-0 text-[#398BFF]" />
            <span className="truncate">Placement Readiness</span>
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F5F7FF] tabular-nums leading-none">
            {readinessScore}%
          </p>
          <p className="mt-1 truncate text-[11px] text-[#35D5F2]">
            {readinessTier.replace(/_/g, ' ')}
          </p>
        </div>
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
          <svg viewBox="0 0 48 48" className="h-full w-full -rotate-90" aria-hidden="true">
            <defs>
              <linearGradient id="kpiReadinessRing" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#398BFF" />
                <stop offset="100%" stopColor="#35D5F2" />
              </linearGradient>
            </defs>
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              strokeWidth="4.5"
              className="stroke-slate-100 dark:stroke-[#0D1628]"
            />
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              stroke="url(#kpiReadinessRing)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={readinessOffset}
              className="transition-[stroke-dashoffset] duration-500 dash-bar-glow"
            />
          </svg>
        </div>
      </div>

      {/* 2. Aptitude Mastery */}
      <button
        type="button"
        onClick={onOpenAptitude}
        className="dash-surface group flex flex-col justify-between rounded-[var(--card-radius)] border border-slate-200 bg-white p-4 text-left dark:border-[rgba(154,170,196,0.14)] cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-[#9AAAC4]">
            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#398BFF]" />
            <span className="truncate">Aptitude Mastery</span>
          </p>
          <span className="font-mono text-[10px] font-medium text-[#35D5F2] tabular-nums">
            {aptitudePct}%
          </span>
        </div>
        <p className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F5F7FF] tabular-nums leading-none">
          {completedTopics}
          <span className="ml-0.5 text-sm font-normal text-slate-400 dark:text-[#9AAAC4]">
            /{totalTopics}
          </span>
        </p>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#0D1628]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#398BFF] to-[#35D5F2] transition-all duration-300"
            style={{ width: `${Math.min(100, aptitudePct)}%` }}
          />
        </div>
      </button>

      {/* 3. Coding Progress */}
      <button
        type="button"
        onClick={onOpenCoding}
        className="dash-surface group flex flex-col justify-between rounded-[var(--card-radius)] border border-slate-200 bg-white p-4 text-left dark:border-[rgba(154,170,196,0.14)] cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-[#9AAAC4]">
            <Code2 className="h-3.5 w-3.5 shrink-0 text-[#35D5F2]" />
            <span className="truncate">Coding Progress</span>
          </p>
          <span className="font-mono text-[10px] font-medium text-[#34D399] tabular-nums">
            {codingPct}%
          </span>
        </div>
        <p className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F5F7FF] tabular-nums leading-none">
          {solvedCount}
          <span className="ml-0.5 text-sm font-normal text-slate-400 dark:text-[#9AAAC4]">
            /{totalProblems}
          </span>
        </p>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#0D1628]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#35D5F2] to-[#34D399] transition-all duration-300"
            style={{ width: `${Math.min(100, codingPct)}%` }}
          />
        </div>
      </button>

      {/* 4. Learning Streak */}
      <button
        type="button"
        onClick={onOpenStreak}
        className="dash-surface group flex items-center justify-between gap-3 rounded-[var(--card-radius)] border border-slate-200 bg-white p-4 text-left dark:border-[rgba(154,170,196,0.14)] cursor-pointer"
      >
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-[#9AAAC4]">
            <Flame className="h-3.5 w-3.5 shrink-0 text-[#35D5F2]" />
            <span className="truncate">Learning Streak</span>
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F5F7FF] tabular-nums leading-none">
            {streakDays}
            <span className="ml-1 text-sm font-medium text-[#35D5F2]">
              {streakDays === 1 ? 'day' : 'days'}
            </span>
          </p>
          <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-[#9AAAC4] group-hover:text-[#35D5F2] transition-colors">
            View streak &amp; rewards
          </p>
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#398BFF]/30 bg-gradient-to-br from-[#398BFF]/20 to-[#35D5F2]/12 shadow-[0_0_16px_rgba(53,213,242,0.22)]">
          <Flame className="h-5 w-5 text-[#35D5F2]" />
        </span>
      </button>
    </div>
  );
}
