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
  const totalSubjects = summary?.totalSubjects ?? 0;
  const totalTopics = summary?.totalTopics ?? 0;
  const topicsCompleted = summary?.topicsCompleted ?? 0;
  const questionsAttempted = summary?.questionsAttempted ?? 0;
  const accuracyPercent = summary?.accuracyPercent ?? 0;
  const chapter = summary?.currentChapter ?? null;
  const chapterCompletion = chapter?.completionPercent ?? 0;

  return (
    <div className="dash-surface flex h-full flex-col justify-between rounded-[var(--card-radius)] border border-slate-200 bg-white p-5 dark:border-[rgba(148,163,184,0.15)]">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#7857FF]/12 text-[#7857FF] dark:bg-[#7857FF]/20 dark:text-[#35C8F4]">
              <GraduationCap className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Aptitude Preparation
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
                {totalSubjects} textbook volumes · {totalTopics} chapters
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenLibrary}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#438BFF] hover:text-[#35C8F4] transition-colors cursor-pointer shrink-0"
          >
            Library
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Clean 4-Metric Grid */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-[rgba(148,163,184,0.12)] dark:bg-[#151E35]/70">
            <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">Subjects</p>
            <p className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-[#F8FAFC] tabular-nums">
              {totalSubjects}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-[rgba(148,163,184,0.12)] dark:bg-[#151E35]/70">
            <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">Completed</p>
            <p className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-[#F8FAFC] tabular-nums">
              {topicsCompleted}
              <span className="text-xs font-normal text-slate-400 dark:text-[#94A3B8]">
                /{totalTopics}
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-[rgba(148,163,184,0.12)] dark:bg-[#151E35]/70">
            <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">Attempted</p>
            <p className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-[#F8FAFC] tabular-nums">
              {questionsAttempted}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-[rgba(148,163,184,0.12)] dark:bg-[#151E35]/70">
            <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">Accuracy</p>
            <p className="mt-0.5 font-mono text-base font-bold text-[#36D399] tabular-nums">
              {questionsAttempted > 0 ? `${accuracyPercent}%` : '–'}
            </p>
          </div>
        </div>
      </div>

      {/* Current Chapter Resume Strip */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-[rgba(148,163,184,0.14)] dark:bg-[#151E35]/85">
        {chapter ? (
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#35C8F4]">
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {chapter.subjectName}
                  {chapter.chapterNumber ? ` · Ch. ${chapter.chapterNumber}` : ''}
                </span>
              </div>
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                {chapter.name}
              </p>
              <div className="flex items-center gap-2.5">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-[#080D1B]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#438BFF] to-[#7857FF]"
                    style={{ width: `${Math.min(100, Math.max(0, chapterCompletion))}%` }}
                  />
                </div>
                <span className="shrink-0 font-mono text-[11px] text-slate-600 dark:text-[#94A3B8] tabular-nums">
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
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Explore your textbook library to start your first chapter.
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
