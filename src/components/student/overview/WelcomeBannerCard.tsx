import React, { useEffect, useState } from 'react';
import { Flame, Sparkles, Trophy } from 'lucide-react';
import type { ReadinessTrendPoint, StudentDashboardData } from './types';

interface WelcomeBannerCardProps {
  studentName: string;
  profile: StudentDashboardData['profile'];
  gamification?: StudentDashboardData['gamificationSummary'];
  readinessScore: number;
  readinessTrend: ReadinessTrendPoint[];
  onOpenStreak?: () => void;
}

function getGreeting(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getMotivation(score: number, streak: number): string {
  if (streak >= 5) return `Consistent ${streak}-day momentum — keep building placement confidence today.`;
  if (score >= 70) return 'Strong preparation trajectory. Focus on timed mock drills and edge cases.';
  if (score >= 40) return 'Steady progress underway. Complete today’s missions to climb your readiness tier.';
  return 'Start with one focused chapter and a daily mission to build your streak.';
}

export function WelcomeBannerCard({
  studentName,
  profile,
  gamification,
  readinessScore,
  readinessTrend,
  onOpenStreak,
}: WelcomeBannerCardProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const firstName = studentName.trim() || 'Student';
  const greeting = getGreeting(now.getHours());
  const dateLabel = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timeLabel = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const hasTrend = readinessTrend.length >= 2;
  const sparkPoints = hasTrend
    ? (() => {
        const w = 220;
        const h = 68;
        const padX = 8;
        const padY = 10;
        const vals = readinessTrend.map((p) => p.score);
        const min = Math.min(...vals);
        const max = Math.max(...vals);
        const span = Math.max(10, max - min);
        return readinessTrend.map((pt, idx) => {
          const x = padX + (idx / (readinessTrend.length - 1)) * (w - padX * 2);
          const y = h - padY - ((pt.score - min) / span) * (h - padY * 2);
          return { x, y, score: pt.score, label: pt.label };
        });
      })()
    : [];

  const polyline = sparkPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    sparkPoints.length >= 2
      ? `M ${sparkPoints[0]!.x.toFixed(1)},68 L ${sparkPoints
          .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
          .join(' L ')} L ${sparkPoints[sparkPoints.length - 1]!.x.toFixed(1)},68 Z`
      : '';

  return (
    <section className="dash-surface dash-hero-bg relative overflow-hidden rounded-[var(--card-radius)] border border-slate-200 bg-white p-5 sm:p-6 dark:border-[rgba(148,163,184,0.15)]">
      <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500 dark:text-[#94A3B8] tabular-nums">
            <span>{dateLabel}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
            <span className="font-mono text-[#35C8F4]">{timeLabel}</span>
            {profile?.departmentName && (
              <>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span className="truncate">{profile.departmentName}</span>
              </>
            )}
          </div>

          <h1 className="font-['Plus_Jakarta_Sans'] text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC] leading-tight">
            {greeting},{' '}
            <span className="bg-gradient-to-r from-[#438BFF] via-[#35C8F4] to-[#7857FF] bg-clip-text text-transparent">
              {firstName}
            </span>
          </h1>

          <p className="max-w-2xl text-xs sm:text-sm text-slate-600 dark:text-[#94A3B8]">
            {getMotivation(readinessScore, gamification?.currentDailyStreak ?? 0)}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-slate-600 dark:text-[#94A3B8] tabular-nums">
            <span>
              Batch:{' '}
              <span className="font-medium text-slate-900 dark:text-[#F8FAFC]">
                {profile?.batchName || 'Unassigned'}
                {profile?.graduationYear ? ` (${profile.graduationYear})` : ''}
              </span>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
            <span>
              Target:{' '}
              <span className="font-medium text-slate-900 dark:text-[#F8FAFC]">
                {profile?.targetRole || 'Not specified'}
              </span>
            </span>
            {gamification && (
              <>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <button
                  type="button"
                  onClick={onOpenStreak}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-[#35C8F4] transition-colors hover:bg-[#438BFF]/15 hover:text-[#A6EDFF] cursor-pointer"
                  title="Open Daily Streak & Rewards"
                >
                  <Flame className="h-3.5 w-3.5" />
                  {gamification.currentDailyStreak}d streak
                </button>
                <span className="inline-flex items-center gap-1 font-medium text-[#7857FF] dark:text-[#a78bfa]">
                  <Trophy className="h-3.5 w-3.5" />
                  L{gamification.level} · {gamification.totalXp} XP
                </span>
              </>
            )}
          </div>
        </div>

        {/* Right: Real Assessment Score Trend Sparkline */}
        <div className="shrink-0 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-[rgba(148,163,184,0.14)] dark:bg-[#151E35]/80 lg:w-[252px]">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium">
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-[#94A3B8]">
              <Sparkles className="h-3.5 w-3.5 text-[#35C8F4]" />
              Score Trend
            </span>
            {hasTrend ? (
              <span className="font-mono text-[#36D399] tabular-nums">
                {readinessTrend[readinessTrend.length - 1]!.score}% latest
              </span>
            ) : (
              <span className="text-slate-400 dark:text-[#94A3B8]/80">Awaiting data</span>
            )}
          </div>

          {hasTrend ? (
            <svg
              viewBox="0 0 220 68"
              className="h-[68px] w-full overflow-visible"
              role="img"
              aria-label="Recent assessment score trend"
            >
              <defs>
                <linearGradient id="heroTrendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#438BFF" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#7857FF" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="heroTrendLine" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#438BFF" />
                  <stop offset="55%" stopColor="#35C8F4" />
                  <stop offset="100%" stopColor="#7857FF" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill="url(#heroTrendFill)" />
              <polyline
                fill="none"
                stroke="url(#heroTrendLine)"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polyline}
                className="dash-bar-glow"
              />
              {sparkPoints.map((p, idx) => (
                <circle
                  key={`${p.label}-${idx}`}
                  cx={p.x}
                  cy={p.y}
                  r={idx === sparkPoints.length - 1 ? 3.5 : 2}
                  fill={idx === sparkPoints.length - 1 ? '#35C8F4' : '#438BFF'}
                >
                  <title>{`${p.label}: ${p.score}%`}</title>
                </circle>
              ))}
            </svg>
          ) : (
            <div className="flex h-[68px] flex-col justify-center text-left">
              <p className="text-xs font-medium text-slate-600 dark:text-[#F8FAFC]/85">
                No trend history yet
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-[#94A3B8]">
                Complete 2 or more assessments to plot your real score progression.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
