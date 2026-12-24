import React from 'react';
import { ArrowRight, CheckCircle2, Circle, Clock, ListChecks, Zap } from 'lucide-react';
import type { StudentDashboardData, TodayMissionTask } from './types';

interface DailyTasksCardProps {
  studyPlanTasks: StudentDashboardData['studyPlanTasks'];
  missionTasks: TodayMissionTask[];
  onToggleStudyTask: (taskId: string, currentCompleted: boolean) => void;
  onOpenMissions: () => void;
  onOpenTopic: (topicId: string) => void;
}

const DIFFICULTY_META: Record<string, { label: string; color: string }> = {
  HARD: { label: 'Hard', color: 'text-[#FBBF24]' },
  MEDIUM: { label: 'Medium', color: 'text-[#35D5F2]' },
  EASY: { label: 'Easy', color: 'text-[#34D399]' },
};

export function DailyTasksCard({
  studyPlanTasks,
  missionTasks,
  onToggleStudyTask,
  onOpenMissions,
  onOpenTopic,
}: DailyTasksCardProps) {
  const totalCount = studyPlanTasks.length + missionTasks.length;
  const completedCount =
    studyPlanTasks.filter((t) => t.isCompleted).length +
    missionTasks.filter((m) => m.status === 'COMPLETED').length;

  const visibleMissionTasks = missionTasks.slice(0, 4);
  const visibleStudyTasks = studyPlanTasks.slice(0, Math.max(0, 5 - visibleMissionTasks.length));

  return (
    <div className="dash-surface flex h-full flex-col rounded-[var(--card-radius)] border border-slate-200 bg-white p-4 sm:p-5 dark:border-[rgba(154,170,196,0.14)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#34D399]/12 text-[#34D399]">
            <ListChecks className="h-4 w-4" />
          </span>
          <div>
            <h2 className="type-card-title text-slate-900 dark:text-[#F5F7FF]">
              Daily Study Tasks
            </h2>
            <p className="type-body-sm text-slate-500 dark:text-[#9AAAC4] tabular-nums">
              {completedCount}/{totalCount} completed today
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenMissions}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#398BFF] hover:text-[#35D5F2] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          View All
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-3.5 flex-1 space-y-2">
        {totalCount === 0 ? (
          <div className="flex h-full min-h-[140px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-4 text-center dark:border-[rgba(154,170,196,0.16)] dark:bg-[#0D1628]/50">
            <p className="text-xs font-medium text-slate-700 dark:text-[#F5F7FF]">
              No tasks scheduled yet
            </p>
            <p className="mt-1 max-w-xs text-[11px] text-slate-500 dark:text-[#9AAAC4]">
              Open Daily Missions to generate today&apos;s aptitude, revision, and coding tasks.
            </p>
          </div>
        ) : (
          <>
            {visibleMissionTasks.map((task) => {
              const done = task.status === 'COMPLETED';
              const diff = DIFFICULTY_META[task.difficulty] ?? DIFFICULTY_META.MEDIUM!;
              return (
                <button
                  key={`ms-${task.id}`}
                  type="button"
                  onClick={() => (task.topicId ? onOpenTopic(task.topicId) : onOpenMissions())}
                  className="flex w-full items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2.5 text-left transition-colors hover:border-slate-200 dark:border-[rgba(154,170,196,0.12)] dark:bg-[#0D1628]/75 dark:hover:border-[#398BFF]/35 cursor-pointer"
                >
                  <span className="mt-0.5 shrink-0">
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
                    ) : (
                      <Circle className="h-4 w-4 text-[#398BFF]" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`truncate text-[13px] font-medium leading-snug ${
                          done
                            ? 'text-slate-400 line-through dark:text-[#9AAAC4]/60'
                            : 'text-slate-900 dark:text-[#F5F7FF]'
                        }`}
                      >
                        {task.title}
                      </p>
                      <span className="inline-flex shrink-0 items-center gap-0.5 font-mono type-caption font-semibold text-[#35D5F2] tabular-nums">
                        <Zap className="h-3 w-3" />+{task.xpReward} XP
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 type-caption text-slate-500 dark:text-[#9AAAC4] tabular-nums">
                      <span>{task.taskType.replace(/_/g, ' ')}</span>
                      <span aria-hidden="true">·</span>
                      <span className={diff.color}>{diff.label}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Clock className="h-3 w-3" />
                        {task.estimatedDurationMinutes}m
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}

            {visibleStudyTasks.map((task) => (
              <div
                key={`sp-${task.id}`}
                className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2.5 transition-colors hover:border-slate-200 dark:border-[rgba(154,170,196,0.12)] dark:bg-[#0D1628]/75 dark:hover:border-[#398BFF]/35"
              >
                <button
                  type="button"
                  onClick={() => onToggleStudyTask(task.id, task.isCompleted)}
                  aria-label={`Mark ${task.title} ${task.isCompleted ? 'incomplete' : 'complete'}`}
                  className="mt-0.5 shrink-0 cursor-pointer"
                >
                  {task.isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-400 hover:text-[#398BFF] dark:text-[#9AAAC4]" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={`truncate text-[13px] font-medium leading-snug ${
                        task.isCompleted
                          ? 'text-slate-400 line-through dark:text-[#9AAAC4]/60'
                          : 'text-slate-900 dark:text-[#F5F7FF]'
                      }`}
                    >
                      {task.title}
                    </p>
                    <span className="shrink-0 font-mono type-caption text-slate-400 dark:text-[#9AAAC4] tabular-nums">
                      W{task.weekNumber}
                    </span>
                  </div>
                  <p className="mt-1 truncate type-caption text-slate-500 dark:text-[#9AAAC4] tabular-nums">
                    {task.domain} · Study Plan{task.isCompleted ? ' · Done' : ''}
                  </p>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
