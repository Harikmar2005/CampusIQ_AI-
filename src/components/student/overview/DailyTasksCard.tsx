import React from 'react';
import { ArrowRight, CheckCircle2, Circle, ListChecks } from 'lucide-react';
import type { StudentDashboardData, TodayMissionTask } from './types';

interface DailyTasksCardProps {
  studyPlanTasks: StudentDashboardData['studyPlanTasks'];
  missionTasks: TodayMissionTask[];
  onToggleStudyTask: (taskId: string, currentCompleted: boolean) => void;
  onOpenMissions: () => void;
  onOpenTopic: (topicId: string) => void;
}

const PRIORITY_MAP: Record<string, { label: string; color: string }> = {
  HARD: { label: 'High', color: 'text-[#F5B85C]' },
  MEDIUM: { label: 'Medium', color: 'text-[#35C8F4]' },
  EASY: { label: 'Standard', color: 'text-[#94A3B8]' },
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

  const visibleStudyTasks = studyPlanTasks.slice(0, 4);
  const visibleMissionTasks = missionTasks.slice(0, Math.max(0, 6 - visibleStudyTasks.length));

  return (
    <div className="dash-surface flex h-full flex-col rounded-[var(--card-radius)] border border-slate-200 bg-white p-5 dark:border-[rgba(148,163,184,0.15)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#36D399]/12 text-[#36D399]">
            <ListChecks className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-[#F8FAFC]">
              Daily Study Tasks
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
              {completedCount} of {totalCount} tasks completed
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenMissions}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#438BFF] hover:text-[#35C8F4] transition-colors cursor-pointer shrink-0"
        >
          Missions
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-4 flex-1 space-y-2">
        {totalCount === 0 ? (
          <div className="flex h-full min-h-[140px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-4 text-center dark:border-[rgba(148,163,184,0.16)] dark:bg-[#151E35]/40">
            <p className="text-xs font-medium text-slate-700 dark:text-[#F8FAFC]">
              No tasks scheduled yet
            </p>
            <p className="mt-1 max-w-xs text-[11px] text-slate-500 dark:text-[#94A3B8]">
              Open Daily Missions to generate personalized aptitude, revision, and coding tasks for today.
            </p>
          </div>
        ) : (
          <>
            {visibleStudyTasks.map((task) => (
              <div
                key={`sp-${task.id}`}
                className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2.5 transition-colors hover:border-slate-200 dark:border-[rgba(148,163,184,0.12)] dark:bg-[#151E35]/70 dark:hover:border-[#438BFF]/30"
              >
                <button
                  type="button"
                  onClick={() => onToggleStudyTask(task.id, task.isCompleted)}
                  aria-label={`Mark ${task.title} ${task.isCompleted ? 'incomplete' : 'complete'}`}
                  className="mt-0.5 shrink-0 cursor-pointer"
                >
                  {task.isCompleted ? (
                    <CheckCircle2 className="h-4.5 w-4.5 text-[#36D399]" />
                  ) : (
                    <Circle className="h-4.5 w-4.5 text-slate-400 hover:text-[#438BFF] dark:text-[#94A3B8]" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-xs font-medium ${
                      task.isCompleted
                        ? 'text-slate-400 line-through dark:text-[#94A3B8]/60'
                        : 'text-slate-900 dark:text-[#F8FAFC]'
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-[#94A3B8] tabular-nums">
                    {task.domain} · Week {task.weekNumber}
                    {task.isCompleted ? ' · Done' : ''}
                  </p>
                </div>
              </div>
            ))}

            {visibleMissionTasks.map((task) => {
              const done = task.status === 'COMPLETED';
              const priority = PRIORITY_MAP[task.difficulty] ?? PRIORITY_MAP.EASY!;
              return (
                <button
                  key={`ms-${task.id}`}
                  type="button"
                  onClick={() => (task.topicId ? onOpenTopic(task.topicId) : onOpenMissions())}
                  className="flex w-full items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2.5 text-left transition-colors hover:border-slate-200 dark:border-[rgba(148,163,184,0.12)] dark:bg-[#151E35]/70 dark:hover:border-[#438BFF]/30 cursor-pointer"
                >
                  <span className="mt-0.5 shrink-0">
                    {done ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-[#36D399]" />
                    ) : (
                      <Circle className="h-4.5 w-4.5 text-[#438BFF]" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-xs font-medium ${
                        done
                          ? 'text-slate-400 line-through dark:text-[#94A3B8]/60'
                          : 'text-slate-900 dark:text-[#F8FAFC]'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-[#94A3B8] tabular-nums">
                      {task.taskType.replace(/_/g, ' ')} · {task.estimatedDurationMinutes}m ·{' '}
                      <span className={priority.color}>{priority.label}</span>
                      {' · '}
                      +{task.xpReward} XP
                    </p>
                  </div>
                </button>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
