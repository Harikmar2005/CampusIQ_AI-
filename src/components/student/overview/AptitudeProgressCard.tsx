import React from 'react';
import { ArrowRight, BookOpen, GraduationCap } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import type { AptitudeSummary } from './types';

interface AptitudeProgressCardProps {
  summary?: AptitudeSummary;
  onContinueChapter: (topicId: string, lastSection?: string) => void;
  onOpenLibrary: () => void;
}

export function AptitudeProgressCard({
  summary,
  onContinueChapter,
  onOpenLibrary,
}: AptitudeProgressCardProps) {
  const totalSubjects = summary?.totalSubjects ?? 6;
  const totalTopics = summary?.totalTopics ?? 106;
  const topicsCompleted = summary?.topicsCompleted ?? 0;
  const questionsAttempted = summary?.questionsAttempted ?? 0;
  const accuracyPercent = summary?.accuracyPercent ?? 0;
  const chapter = summary?.currentChapter ?? null;
  const chapterCompletion = chapter?.completionPercent ?? 0;
  const subjects = summary?.subjectBreakdown ?? [];

  return (
    <div className="dash-surface flex h-full flex-col justify-between rounded-[var(--card-radius)] border border-slate-200 bg-white p-4 sm:p-5 dark:border-[rgba(154,170,196,0.14)]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#398BFF]/14 text-[#35D5F2]">
              <GraduationCap className="h-4 w-4" />
            </span>
            <div>
              <h2 className="type-card-title text-slate-900 dark:text-[#F5F7FF]">
                Aptitude Preparation
              </h2>
              <p className="type-body-sm text-slate-500 dark:text-[#9AAAC4] tabular-nums">
                {totalSubjects} subjects · {topicsCompleted}/{totalTopics} topics completed
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenLibrary}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#398BFF] hover:text-[#35D5F2] transition-colors cursor-pointer shrink-0"
          >
            Books
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Attempted & Accuracy Mini Stats */}
        <div className="mt-3.5 grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2 dark:border-[rgba(154,170,196,0.12)] dark:bg-[#0D1628]/75">
            <p className="type-caption text-slate-500 dark:text-[#9AAAC4]">Topics</p>
            <p className="mt-0.5 font-mono text-[15px] font-bold text-slate-900 dark:text-[#F5F7FF] tabular-nums">
              {topicsCompleted}/{totalTopics}
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2 dark:border-[rgba(154,170,196,0.12)] dark:bg-[#0D1628]/75">
            <p className="type-caption text-slate-500 dark:text-[#9AAAC4]">Attempted</p>
            <p className="mt-0.5 font-mono text-[15px] font-bold text-slate-900 dark:text-[#F5F7FF] tabular-nums">
              {questionsAttempted}
            </p>
          </div>
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2 dark:border-[rgba(154,170,196,0.12)] dark:bg-[#0D1628]/75">
            <p className="type-caption text-slate-500 dark:text-[#9AAAC4]">Accuracy</p>
            <p className="mt-0.5 font-mono text-[15px] font-bold text-[#34D399] tabular-nums">
              {questionsAttempted > 0 ? `${accuracyPercent}%` : '–'}
            </p>
          </div>
        </div>

        {/* 6 Subjects Progress Bars */}
        {subjects.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2">
            {subjects.slice(0, 6).map((subj) => (
              <div key={subj.subjectId} className="min-w-0 space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate type-label text-slate-700 dark:text-[#F5F7FF]/90">
                    {subj.name}
                  </span>
                  <span className="shrink-0 font-mono type-caption text-slate-500 dark:text-[#9AAAC4] tabular-nums">
                    {subj.completedTopics}/{subj.totalTopics}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#0D1628]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#398BFF] to-[#35D5F2] transition-all duration-300"
                    style={{ width: `${Math.min(100, subj.progressPercent)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Current Chapter Resume Strip */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-[rgba(154,170,196,0.14)] dark:bg-[#0D1628]/90">
        {chapter ? (
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1 space-y-1">
              <p className="flex items-center gap-1.5 type-caption font-medium text-[#35D5F2]">
                <BookOpen className="h-3 w-3 shrink-0" />
                <span className="truncate">
                  {chapter.subjectName}
                  {chapter.chapterNumber ? ` · Ch. ${chapter.chapterNumber}` : ''}
                </span>
              </p>
              <p className="truncate text-[14px] font-semibold text-slate-900 dark:text-[#F5F7FF]">
                {chapter.name}
              </p>
              <div className="flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-[#15223C]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#398BFF] to-[#35D5F2]"
                    style={{ width: `${Math.min(100, Math.max(0, chapterCompletion))}%` }}
                  />
                </div>
                <span className="shrink-0 font-mono type-caption text-slate-500 dark:text-[#9AAAC4] tabular-nums">
                  {chapterCompletion}%
                </span>
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={() => onContinueChapter(chapter.topicId, chapter.lastSection)}
              className="shrink-0 whitespace-nowrap"
            >
              Continue Learning
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-[#9AAAC4]">
              Open Aptitude Books to begin your first chapter.
            </p>
            <Button type="button" size="sm" onClick={onOpenLibrary} className="shrink-0">
              Open Books
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
