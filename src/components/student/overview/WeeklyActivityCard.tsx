import React, { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import type { WeeklyActivityPoint } from './types';

type MetricKey = 'studyMinutes' | 'questionsAttempted' | 'codingCompleted';

const METRIC_META: Record<MetricKey, { label: string; unit: string; shortUnit: string }> = {
  studyMinutes: { label: 'Study Time', unit: 'min', shortUnit: 'm' },
  questionsAttempted: { label: 'Questions', unit: 'solved', shortUnit: '' },
  codingCompleted: { label: 'Coding', unit: 'accepted', shortUnit: '' },
};

interface WeeklyActivityCardProps {
  weeklyActivity: WeeklyActivityPoint[];
}

export function WeeklyActivityCard({ weeklyActivity }: WeeklyActivityCardProps) {
  const [metric, setMetric] = useState<MetricKey>('studyMinutes');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const meta = METRIC_META[metric];
  const values = weeklyActivity.map((d) => d[metric]);
  const total = values.reduce((acc, v) => acc + v, 0);
  const maxVal = Math.max(1, ...values);
  const hasAnyData = total > 0;

  return (
    <div className="dash-surface flex h-full flex-col justify-between rounded-[var(--card-radius)] border border-slate-200 bg-white p-5 dark:border-[rgba(148,163,184,0.15)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#438BFF]/12 text-[#438BFF] dark:bg-[#438BFF]/18 dark:text-[#35C8F4]">
            <BarChart3 className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-[#F8FAFC]">
              Weekly Study Activity
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
              {hasAnyData
                ? `${total} ${meta.unit} logged Mon–Sun`
                : `No ${meta.label.toLowerCase()} recorded this week`}
            </p>
          </div>
        </div>

        <div
          className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-[rgba(154,170,196,0.14)] dark:bg-[#0D1628]"
          role="tablist"
          aria-label="Weekly activity metric selector"
        >
          {(Object.keys(METRIC_META) as MetricKey[]).map((key) => {
            const active = key === metric;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMetric(key)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-gradient-to-r dark:from-[#398BFF] dark:to-[#35D5F2] dark:text-[#070D1B] dark:font-semibold'
                    : 'text-slate-500 hover:text-slate-900 dark:text-[#9AAAC4] dark:hover:text-[#F5F7FF]'
                }`}
              >
                {METRIC_META[key].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mon–Sun Bar Chart */}
      <div className="mt-5">
        {hasAnyData ? (
          <div className="flex h-[180px] items-end justify-between gap-2 sm:gap-3.5 px-1">
            {weeklyActivity.map((item, idx) => {
              const val = item[metric];
              const pct = val > 0 ? Math.max(10, Math.round((val / maxVal) * 100)) : 4;
              const isHovered = hoveredIdx === idx;
              return (
                <div
                  key={item.date}
                  className="group relative flex h-full flex-1 flex-col items-center justify-end gap-2"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  {isHovered && (
                    <div className="pointer-events-none absolute -top-2 z-10 whitespace-nowrap rounded-md border border-[rgba(154,170,196,0.2)] bg-[#0A1020] px-2 py-1 text-[11px] font-mono text-[#F5F7FF] shadow-lg tabular-nums">
                      {item.day}: {val}
                      {meta.shortUnit ? meta.shortUnit : ` ${meta.unit}`}
                    </div>
                  )}
                  <span className="font-mono text-[10px] text-slate-400 dark:text-[#9AAAC4] tabular-nums">
                    {val > 0 ? `${val}${meta.shortUnit}` : '–'}
                  </span>
                  <div className="flex h-[126px] w-full max-w-[38px] items-end rounded-t-lg bg-slate-100/70 dark:bg-[#0D1628]/70">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        val > 0
                          ? 'bg-gradient-to-t from-[#398BFF] to-[#35D5F2] dash-bar-glow'
                          : 'bg-slate-200/80 dark:bg-[#1a2842]'
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-[#9AAAC4]">
                    {item.day}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-4 text-center dark:border-[rgba(148,163,184,0.16)] dark:bg-[#151E35]/40">
            <p className="text-xs font-medium text-slate-700 dark:text-[#F8FAFC]">
              No weekly {meta.label.toLowerCase()} yet
            </p>
            <p className="mt-1 max-w-xs text-[11px] text-slate-500 dark:text-[#94A3B8]">
              Complete a focus timer session, aptitude drill, or accepted coding submission to populate your Mon–Sun bars.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
