import React from 'react';
import { Activity } from 'lucide-react';
import type { StudentDashboardData } from './types';

interface ProductivityProgressCardProps {
  aptitudeProgressPercent: number;
  codingProgressPercent: number;
  assessmentCompletionPercent: number;
  tasksCompleted: number;
  tasksTotal: number;
  aptitudeSummary?: StudentDashboardData['aptitudeSummary'];
  codingSummary?: StudentDashboardData['codingSummary'];
  assessmentSummary?: StudentDashboardData['assessmentSummary'];
}

export function ProductivityProgressCard({
  aptitudeProgressPercent,
  codingProgressPercent,
  assessmentCompletionPercent,
  tasksCompleted,
  tasksTotal,
  aptitudeSummary,
  codingSummary,
  assessmentSummary,
}: ProductivityProgressCardProps) {
  const taskRatioPercent = tasksTotal > 0 ? Math.round((tasksCompleted / tasksTotal) * 100) : 0;
  const overallCompletion = Math.round(
    (aptitudeProgressPercent + codingProgressPercent + assessmentCompletionPercent + taskRatioPercent) / 4,
  );

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.min(1, Math.max(0, overallCompletion / 100)));

  const breakdown = [
    {
      label: 'Aptitude Mastery',
      percent: aptitudeProgressPercent,
      detail: aptitudeSummary
        ? `${aptitudeSummary.topicsCompleted}/${aptitudeSummary.totalTopics} chapters`
        : 'From topic progress',
      color: 'bg-[#398BFF]',
    },
    {
      label: 'Coding Progress',
      percent: codingProgressPercent,
      detail: codingSummary
        ? `${codingSummary.solvedCount}/${codingSummary.totalProblems} solved`
        : 'Accepted submissions',
      color: 'bg-[#35D5F2]',
    },
    {
      label: 'Assessments',
      percent: assessmentCompletionPercent,
      detail: assessmentSummary
        ? `${assessmentSummary.attemptedCount}/${assessmentSummary.publishedCount} attempted`
        : 'Cohort evaluations',
      color: 'bg-[#60A5FA]',
    },
    {
      label: 'Assigned Tasks',
      percent: taskRatioPercent,
      detail: `${tasksCompleted}/${tasksTotal} completed`,
      color: 'bg-[#34D399]',
    },
  ];

  return (
    <div className="dash-surface flex h-full flex-col justify-between rounded-[var(--card-radius)] border border-slate-200 bg-white p-5 dark:border-[rgba(148,163,184,0.15)]">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#438BFF]/12 text-[#438BFF] dark:bg-[#438BFF]/18 dark:text-[#35C8F4]">
          <Activity className="h-4.5 w-4.5" />
        </span>
        <div>
          <h2 className="type-card-title text-slate-900 dark:text-[#F5F7FF]">
            Productivity &amp; Learning Progress
          </h2>
          <p className="type-body-sm text-slate-500 dark:text-[#9AAAC4]">
            Overall completion across core preparation pillars
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
        {/* Large Gradient Circular Ring */}
        <div className="relative flex h-[158px] w-[158px] shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 158 158"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`Overall learning completion ${overallCompletion} percent`}
          >
            <defs>
              <linearGradient id="productivityRingGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#398BFF" />
                <stop offset="100%" stopColor="#35D5F2" />
              </linearGradient>
            </defs>
            <circle
              cx="79"
              cy="79"
              r={radius}
              fill="none"
              strokeWidth="12"
              className="stroke-slate-100 dark:stroke-[#0D1628]"
            />
            <circle
              cx="79"
              cy="79"
              r={radius}
              fill="none"
              stroke="url(#productivityRingGrad)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset] duration-500 dash-bar-glow"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="type-kpi text-slate-900 dark:text-[#F5F7FF]">
              {overallCompletion}%
            </span>
            <span className="mt-1 type-caption font-medium text-slate-500 dark:text-[#9AAAC4]">
              Overall
            </span>
          </div>
        </div>

        {/* 4 Pillar Metrics */}
        <div className="w-full min-w-0 flex-1 space-y-3.5">
          {breakdown.map((item) => (
            <div key={item.label} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate type-label text-slate-700 dark:text-[#F5F7FF]">
                  {item.label}
                </span>
                <span className="shrink-0 font-mono text-[13px] font-semibold text-slate-900 dark:text-[#F5F7FF] tabular-nums">
                  {item.percent}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#151E35]">
                <div
                  className={`h-full rounded-full ${item.color} transition-all duration-300`}
                  style={{ width: `${Math.min(100, Math.max(0, item.percent))}%` }}
                />
              </div>
              <p className="type-caption text-slate-500 dark:text-[#9AAAC4] tabular-nums">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
