import React from 'react';
import { ArrowDownRight, ArrowUpRight, Minus, Target } from 'lucide-react';
import type { ReadinessTrendPoint, StudentDashboardData } from './types';

interface PlacementReadinessCardProps {
  readiness: StudentDashboardData['readiness'];
  trend: ReadinessTrendPoint[];
}

const TIER_LABEL: Record<string, { label: string; color: string }> = {
  PLACEMENT_READY: { label: 'Placement Ready', color: 'text-[#36D399]' },
  NEAR_READY: { label: 'Near Ready', color: 'text-[#35C8F4]' },
  DEVELOPING: { label: 'Developing', color: 'text-[#438BFF]' },
  NEEDS_FOUNDATION: { label: 'Building Foundation', color: 'text-[#F5B85C]' },
};

export function PlacementReadinessCard({ readiness, trend }: PlacementReadinessCardProps) {
  const tierMeta = TIER_LABEL[readiness.tier] ?? {
    label: readiness.tier.replace(/_/g, ' '),
    color: 'text-[#35C8F4]',
  };

  const hasTrend = trend.length >= 2;
  const delta = hasTrend
    ? trend[trend.length - 1]!.score - trend[trend.length - 2]!.score
    : null;

  const weightRows = [
    { label: 'Aptitude', value: readiness.weights.aptitude, max: 25, color: 'bg-[#438BFF]' },
    { label: 'Coding', value: readiness.weights.coding, max: 30, color: 'bg-[#7857FF]' },
    { label: 'Assessments', value: readiness.weights.assessments, max: 25, color: 'bg-[#35C8F4]' },
    { label: 'Consistency', value: readiness.weights.consistency, max: 10, color: 'bg-[#36D399]' },
    { label: 'Academics', value: readiness.weights.academics, max: 10, color: 'bg-[#F5B85C]' },
  ];

  const chartPoints = hasTrend
    ? (() => {
        const w = 260;
        const h = 64;
        const padX = 6;
        const padY = 8;
        const vals = trend.map((p) => p.score);
        const min = Math.min(...vals);
        const max = Math.max(...vals);
        const span = Math.max(10, max - min);
        return trend.map((pt, idx) => ({
          x: padX + (idx / (trend.length - 1)) * (w - padX * 2),
          y: h - padY - ((pt.score - min) / span) * (h - padY * 2),
          score: pt.score,
          label: pt.label,
        }));
      })()
    : [];

  return (
    <div className="dash-surface flex h-full flex-col justify-between rounded-[var(--card-radius)] border border-slate-200 bg-white p-5 dark:border-[rgba(148,163,184,0.15)]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#438BFF]/12 text-[#438BFF] dark:bg-[#438BFF]/18 dark:text-[#35C8F4]">
              <Target className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Placement Readiness
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                Server-verified composite score
              </p>
            </div>
          </div>

          {delta !== null && (
            <span
              className={`inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums ${
                delta > 0
                  ? 'text-[#36D399]'
                  : delta < 0
                    ? 'text-[#F5B85C]'
                    : 'text-slate-500 dark:text-[#94A3B8]'
              }`}
              title="Change vs previous recorded assessment"
            >
              {delta > 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : delta < 0 ? (
                <ArrowDownRight className="h-3.5 w-3.5" />
              ) : (
                <Minus className="h-3.5 w-3.5" />
              )}
              {delta > 0 ? `+${delta}%` : `${delta}%`}
            </span>
          )}
        </div>

        {/* Hero Readout */}
        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="font-mono text-4xl font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC] tabular-nums leading-none">
              {readiness.overallScore}
              <span className="ml-0.5 text-lg font-medium text-slate-400 dark:text-[#94A3B8]">%</span>
            </p>
            <p className={`mt-1.5 text-xs font-semibold ${tierMeta.color}`}>{tierMeta.label}</p>
          </div>

          <div className="w-[155px] sm:w-[190px] shrink-0">
            {hasTrend ? (
              <svg
                viewBox="0 0 260 64"
                className="h-[54px] w-full overflow-visible"
                role="img"
                aria-label="Readiness assessment trend chart"
              >
                <defs>
                  <linearGradient id="readinessArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#35C8F4" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#438BFF" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d={`M ${chartPoints[0]!.x.toFixed(1)},64 L ${chartPoints
                    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
                    .join(' L ')} L ${chartPoints[chartPoints.length - 1]!.x.toFixed(1)},64 Z`}
                  fill="url(#readinessArea)"
                />
                <polyline
                  fill="none"
                  stroke="#35C8F4"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={chartPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
                  className="dash-bar-glow"
                />
                {chartPoints.map((pt, i) => (
                  <circle
                    key={`${pt.label}-${i}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={i === chartPoints.length - 1 ? 3.5 : 2}
                    fill="#35C8F4"
                  >
                    <title>{`${pt.label}: ${pt.score}%`}</title>
                  </circle>
                ))}
              </svg>
            ) : (
              <p className="text-right text-[11px] leading-snug text-slate-400 dark:text-[#94A3B8]">
                Trend unlocks after 2 assessments
              </p>
            )}
          </div>
        </div>

        {/* Main Progress Bar */}
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#151E35]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#438BFF] via-[#35C8F4] to-[#7857FF] transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, readiness.overallScore))}%` }}
          />
        </div>
      </div>

      {/* Component Weights Breakdown */}
      <div className="mt-5 grid grid-cols-5 gap-2 border-t border-slate-100 pt-4 dark:border-[rgba(148,163,184,0.12)]">
        {weightRows.map((row) => (
          <div key={row.label} className="min-w-0 space-y-1">
            <p className="truncate text-[11px] text-slate-500 dark:text-[#94A3B8]">{row.label}</p>
            <p className="font-mono text-xs font-semibold text-slate-900 dark:text-[#F5F7FF] tabular-nums">
              {row.value}
              <span className="type-caption font-normal text-slate-400 dark:text-[#9AAAC4]">
                /{row.max}
              </span>
            </p>
            <div className="h-1 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#151E35]">
              <div
                className={`h-full rounded-full ${row.color}`}
                style={{ width: `${Math.min(100, (row.value / row.max) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
