import React from 'react';
import { ShieldCheck } from 'lucide-react';
import type { AcademicStatusSummary } from './types';

interface AcademicStatusCardProps {
  status?: AcademicStatusSummary;
}

export function AcademicStatusCard({ status }: AcademicStatusCardProps) {
  const rows = [
    {
      label: 'Profile Completion',
      percent: status?.profileCompletionPercent ?? 0,
      note: status ? `${status.filledFields}/${status.totalFields} fields` : 'Not loaded',
      bar: 'bg-[#438BFF]',
    },
    {
      label: 'Aptitude Progress',
      percent: status?.aptitudeProgressPercent ?? 0,
      note: 'Textbook syllabus',
      bar: 'bg-[#7857FF]',
    },
    {
      label: 'Coding Progress',
      percent: status?.codingProgressPercent ?? 0,
      note: 'Accepted solutions',
      bar: 'bg-[#35C8F4]',
    },
    {
      label: 'Assessment Readiness',
      percent: status?.assessmentReadinessPercent ?? 0,
      note: 'Average mock score',
      bar: 'bg-[#36D399]',
    },
  ];

  return (
    <div className="dash-surface rounded-[var(--card-radius)] border border-slate-200 bg-white p-5 dark:border-[rgba(148,163,184,0.15)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#36D399]/12 text-[#36D399]">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
              Academic Status
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
              {status?.profileVerified
                ? 'Academic profile verified'
                : 'Complete your academic profile'}
            </p>
          </div>
        </div>
        <span
          className={`text-[11px] font-semibold ${
            status?.profileVerified ? 'text-[#36D399]' : 'text-[#F5B85C]'
          }`}
        >
          {status?.profileVerified ? 'Verified' : 'Incomplete'}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="truncate font-medium text-slate-700 dark:text-[#F8FAFC]">
                {row.label}
              </span>
              <span className="font-mono font-semibold text-slate-900 dark:text-[#F8FAFC] tabular-nums">
                {row.percent}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#151E35]">
              <div
                className={`h-full rounded-full ${row.bar} transition-all duration-300`}
                style={{ width: `${Math.min(100, Math.max(0, row.percent))}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-500 dark:text-[#94A3B8]">{row.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
