import React, { useEffect, useState } from 'react';
import { Building2, Clock, Sparkles } from 'lucide-react';
import type { ReadinessTrendPoint, StudentDashboardData } from './types';

interface WelcomeBannerCardProps {
  studentName: string;
  collegeName?: string | null;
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

export function WelcomeBannerCard({
  studentName,
  collegeName,
  profile,
  gamification,
  readinessScore,
  readinessTrend,
  onOpenStreak,
}: WelcomeBannerCardProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const displayName = studentName.trim() || 'Student';
  const greeting = getGreeting(now.getHours());
  const dateLabel = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timeLabel = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const hasTrend = readinessTrend.length >= 2;
  const sparkPoints = hasTrend
    ? (() => {
        const w = 230;
        const h = 62;
        const padX = 8;
        const padY = 8;
        const vals = readinessTrend.map((p) => p.score);
        const min = Math.min(...vals);
        const max = Math.max(...vals);
        const span = Math.max(10, max - min);
        return readinessTrend.map((pt, idx) => ({
          x: padX + (idx / (readinessTrend.length - 1)) * (w - padX * 2),
          y: h - padY - ((pt.score - min) / span) * (h - padY * 2),
          score: pt.score,
          label: pt.label,
        }));
      })()
    : [];

  return (
    <section className="dash-surface dash-hero-bg relative overflow-hidden rounded-[var(--card-radius)] border border-slate-200 bg-white p-4 sm:p-5 dark:border-[rgba(154,170,196,0.14)]">
      <div className="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-medium text-slate-500 dark:text-[#9AAAC4] tabular-nums">
            <span>{dateLabel}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
            <span className="inline-flex items-center gap-1 font-mono text-[#35D5F2]">
              <Clock className="h-3 w-3" />
              {timeLabel}
            </span>
          </div>

          <h1 className="font-['Plus_Jakarta_Sans'] text-xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-[#F5F7FF] leading-tight">
            {greeting},{' '}
            <span className="bg-gradient-to-r from-[#398BFF] to-[#35D5F2] bg-clip-text text-transparent">
              {displayName}
            </span>
          </h1>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-[#9AAAC4]">
            {collegeName && (
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-[#F5F7FF]/90">
                <Building2 className="h-3.5 w-3.5 shrink-0 text-[#398BFF]" />
                <span className="truncate">{collegeName}</span>
              </span>
            )}
            {profile?.departmentName && (
              <>
                {collegeName && <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>}
                <span>{profile.departmentName}</span>
              </>
            )}
            {profile?.batchName && (
              <>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span className="tabular-nums">
                  {profile.batchName}
                  {profile.graduationYear ? ` (${profile.graduationYear})` : ''}
                </span>
              </>
            )}
            {profile?.targetRole && (
              <>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span>
                  Target:{' '}
                  <span className="font-medium text-slate-900 dark:text-[#F5F7FF]">
                    {profile.targetRole}
                  </span>
                </span>
              </>
            )}
          </div>
        </div>

        {/* Right: Subtle Blue Progress Graph / Honest Readiness Summary */}
        <div className="flex shrink-0 items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-[rgba(154,170,196,0.14)] dark:bg-[#0D1628]/85 lg:w-[276px]">
          <div className="min-w-0">
            <p className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-[#9AAAC4]">
              <Sparkles className="h-3.5 w-3.5 text-[#35D5F2]" />
              {hasTrend ? 'Score Trend' : 'Readiness'}
            </p>
            <p className="mt-0.5 font-mono text-xl font-bold text-slate-900 dark:text-[#F5F7FF] tabular-nums">
              {hasTrend ? `${readinessTrend[readinessTrend.length - 1]!.score}%` : `${readinessScore}%`}
            </p>
            {gamification && onOpenStreak ? (
              <button
                type="button"
                onClick={onOpenStreak}
                className="mt-0.5 text-[11px] font-medium text-[#35D5F2] hover:underline cursor-pointer tabular-nums"
              >
                L{gamification.level} · {gamification.totalXp} XP
              </button>
            ) : (
              <p className="mt-0.5 text-[11px] text-slate-400 dark:text-[#9AAAC4]">
                {hasTrend ? 'Latest attempt' : 'Composite index'}
              </p>
            )}
          </div>

          <div className="w-[126px] shrink-0">
            {hasTrend ? (
              <svg
                viewBox="0 0 230 62"
                className="h-[54px] w-full overflow-visible"
                role="img"
                aria-label="Recent assessment score trend"
              >
                <defs>
                  <linearGradient id="welcomeBlueArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#398BFF" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#35D5F2" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d={`M ${sparkPoints[0]!.x.toFixed(1)},62 L ${sparkPoints
                    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
                    .join(' L ')} L ${sparkPoints[sparkPoints.length - 1]!.x.toFixed(1)},62 Z`}
                  fill="url(#welcomeBlueArea)"
                />
                <polyline
                  fill="none"
                  stroke="#35D5F2"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={sparkPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
                  className="dash-bar-glow"
                />
                <circle
                  cx={sparkPoints[sparkPoints.length - 1]!.x}
                  cy={sparkPoints[sparkPoints.length - 1]!.y}
                  r="4"
                  fill="#35D5F2"
                />
              </svg>
            ) : (
              <svg
                viewBox="0 0 120 46"
                className="h-[46px] w-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="welcomeWaveGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#398BFF" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#35D5F2" stopOpacity="0.7" />
                  </linearGradient>
                </defs>
                <path
                  d="M2 36 C 24 34, 34 18, 56 22 C 78 26, 92 10, 118 12"
                  fill="none"
                  stroke="url(#welcomeWaveGrad)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="4 4"
                />
              </svg>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
