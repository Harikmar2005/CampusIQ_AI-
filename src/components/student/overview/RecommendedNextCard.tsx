import React from 'react';
import { ArrowRight, Briefcase, Compass } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import type { PlacementPrepSummary, RecommendedNextActivity } from './types';

interface RecommendedNextCardProps {
  recommended?: RecommendedNextActivity | null;
  placementPrep?: PlacementPrepSummary;
  onStartRecommended: (activity: RecommendedNextActivity) => void;
  onOpenDrives: () => void;
}

export function RecommendedNextCard({
  recommended,
  placementPrep,
  onStartRecommended,
  onOpenDrives,
}: RecommendedNextCardProps) {
  return (
    <div className="grid grid-cols-1 gap-4">
      {/* Recommended Next Learning Activity */}
      <div className="dash-surface rounded-[var(--card-radius)] border border-slate-200 bg-white p-4 sm:p-5 dark:border-[rgba(154,170,196,0.14)]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#398BFF]/15 text-[#35D5F2]">
            <Compass className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F5F7FF]">
              Recommended Next Activity
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-[#9AAAC4]">
              Personalized from your current progress
            </p>
          </div>
        </div>

        {recommended ? (
          <div className="mt-3.5 flex flex-col justify-between gap-3 rounded-xl border border-[#398BFF]/25 bg-slate-50/80 p-3.5 dark:bg-[#0D1628]/90 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-[#F5F7FF]">
                {recommended.title}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-[#9AAAC4] tabular-nums">
                {recommended.subtitle}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => onStartRecommended(recommended)}
              className="shrink-0 whitespace-nowrap"
            >
              {recommended.actionLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : (
          <p className="mt-3 text-xs text-slate-500 dark:text-[#9AAAC4]">
            Great work — all current tasks and chapters are up to date. Review past assessments or explore Aptitude Books.
          </p>
        )}
      </div>

      {/* Placement Preparation Progress */}
      <div className="dash-surface rounded-[var(--card-radius)] border border-slate-200 bg-white p-4 sm:p-5 dark:border-[rgba(154,170,196,0.14)]">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#34D399]/12 text-[#34D399]">
              <Briefcase className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F5F7FF]">
                Placement Preparation
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-[#9AAAC4]">
                Campus drives &amp; eligibility snapshot
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenDrives}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#398BFF] hover:text-[#35D5F2] transition-colors cursor-pointer shrink-0"
          >
            Drives
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-3.5 grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 dark:border-[rgba(154,170,196,0.12)] dark:bg-[#0D1628]/75">
            <p className="text-[10px] text-slate-500 dark:text-[#9AAAC4]">Open</p>
            <p className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-[#F5F7FF] tabular-nums">
              {placementPrep?.openDrivesCount ?? 0}
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 dark:border-[rgba(154,170,196,0.12)] dark:bg-[#0D1628]/75">
            <p className="text-[10px] text-slate-500 dark:text-[#9AAAC4]">Eligible</p>
            <p className="mt-0.5 font-mono text-base font-bold text-[#34D399] tabular-nums">
              {placementPrep?.eligibleDrivesCount ?? 0}
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 dark:border-[rgba(154,170,196,0.12)] dark:bg-[#0D1628]/75">
            <p className="text-[10px] text-slate-500 dark:text-[#9AAAC4]">Applied</p>
            <p className="mt-0.5 font-mono text-base font-bold text-[#35D5F2] tabular-nums">
              {placementPrep?.appliedDrivesCount ?? 0}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
