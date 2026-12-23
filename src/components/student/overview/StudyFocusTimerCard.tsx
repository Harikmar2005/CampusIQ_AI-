import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { Button } from '@/src/components/ui/button';
import type { FocusSummary } from './types';

type TimerMode = 'FOCUS' | 'SHORT_BREAK' | 'LONG_BREAK';

const MODE_CONFIG: Record<TimerMode, { label: string; shortLabel: string; minutes: number }> = {
  FOCUS: { label: 'Focus', shortLabel: '25m', minutes: 25 },
  SHORT_BREAK: { label: 'Short Break', shortLabel: '5m', minutes: 5 },
  LONG_BREAK: { label: 'Long Break', shortLabel: '15m', minutes: 15 },
};

interface StudyFocusTimerCardProps {
  focusSummary?: FocusSummary;
  onSessionSaved: (nextSummary: FocusSummary) => void;
}

export function StudyFocusTimerCard({ focusSummary, onSessionSaved }: StudyFocusTimerCardProps) {
  const [mode, setMode] = useState<TimerMode>('FOCUS');
  const [secondsLeft, setSecondsLeft] = useState(MODE_CONFIG.FOCUS.minutes * 60);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const completionLockRef = useRef(false);

  const totalSeconds = MODE_CONFIG[mode].minutes * 60;
  const progress = Math.min(1, Math.max(0, 1 - secondsLeft / totalSeconds));
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const persistCompletion = useCallback(
    async (completedMode: TimerMode) => {
      if (completionLockRef.current) return;
      completionLockRef.current = true;
      setSaving(true);
      try {
        const res = await authFetch('/api/v1/student/focus-sessions', {
          method: 'POST',
          body: JSON.stringify({
            sessionType: completedMode,
            durationMinutes: MODE_CONFIG[completedMode].minutes,
          }),
        });
        const json = (await res.json()) as {
          focusSummary?: FocusSummary;
          error?: { message: string };
        };
        if (!res.ok) {
          throw new Error(json.error?.message || 'Unable to save focus session.');
        }
        if (json.focusSummary) {
          onSessionSaved(json.focusSummary);
        }
        toast.success(
          completedMode === 'FOCUS'
            ? `Saved ${MODE_CONFIG[completedMode].minutes}m focus session`
            : `${MODE_CONFIG[completedMode].label} completed`,
        );
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to log focus session.');
      } finally {
        setSaving(false);
        completionLockRef.current = false;
      }
    },
    [onSessionSaved],
  );

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          void persistCompletion(mode);
          return MODE_CONFIG[mode].minutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode, persistCompletion]);

  const switchMode = (nextMode: TimerMode) => {
    setRunning(false);
    setMode(nextMode);
    setSecondsLeft(MODE_CONFIG[nextMode].minutes * 60);
  };

  const handleReset = () => {
    setRunning(false);
    setSecondsLeft(MODE_CONFIG[mode].minutes * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="dash-surface flex h-full flex-col justify-between rounded-[var(--card-radius)] border border-slate-200 bg-white p-5 dark:border-[rgba(148,163,184,0.15)]">
      {/* Header + Mode Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#7857FF]/12 text-[#7857FF] dark:bg-[#7857FF]/20 dark:text-[#35C8F4]">
            <Timer className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-[#F8FAFC]">
              Study Focus Timer
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Pomodoro sessions saved to your record
            </p>
          </div>
        </div>

        <div
          className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-[rgba(148,163,184,0.14)] dark:bg-[#151E35]"
          role="tablist"
          aria-label="Focus timer modes"
        >
          {(Object.keys(MODE_CONFIG) as TimerMode[]).map((key) => {
            const active = key === mode;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchMode(key)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-gradient-to-r dark:from-[#438BFF] dark:to-[#7857FF] dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:text-[#F8FAFC]'
                }`}
              >
                {MODE_CONFIG[key].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ring + Controls */}
      <div className="my-4 flex flex-col items-center justify-center gap-5 sm:flex-row sm:justify-around">
        <div className="relative flex h-[138px] w-[138px] shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 138 138"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={`${MODE_CONFIG[mode].label} timer ${mm}:${ss}`}
          >
            <defs>
              <linearGradient id="focusRingGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#438BFF" />
                <stop offset="50%" stopColor="#35C8F4" />
                <stop offset="100%" stopColor="#7857FF" />
              </linearGradient>
            </defs>
            <circle
              cx="69"
              cy="69"
              r={radius}
              fill="none"
              strokeWidth="9"
              className="stroke-slate-100 dark:stroke-[#151E35]"
            />
            <circle
              cx="69"
              cy="69"
              r={radius}
              fill="none"
              stroke="url(#focusRingGrad)"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-[stroke-dashoffset] duration-500 dash-bar-glow"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-[#F8FAFC] tabular-nums">
              {mm}:{ss}
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-[#35C8F4]">
              {saving ? 'Saving...' : MODE_CONFIG[mode].label}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 sm:items-start">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => setRunning((r) => !r)}
              disabled={saving}
              className="min-w-[104px]"
            >
              {running ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Start
                </>
              )}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleReset}
              aria-label="Reset timer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          </div>
          <p className="text-center text-xs text-slate-500 dark:text-[#94A3B8] sm:text-left">
            Completed focus cycles automatically update your weekly study time.
          </p>
        </div>
      </div>

      {/* Real Persisted Focus Summary */}
      <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3.5 text-center dark:border-[rgba(148,163,184,0.12)] sm:text-left">
        <div>
          <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">Today</p>
          <p className="font-mono text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] tabular-nums">
            {focusSummary?.completedSessionsToday ?? 0} sessions
          </p>
        </div>
        <div>
          <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">Focus today</p>
          <p className="font-mono text-sm font-semibold text-[#36D399] tabular-nums">
            {focusSummary?.focusMinutesToday ?? 0}m
          </p>
        </div>
        <div>
          <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">This week</p>
          <p className="font-mono text-sm font-semibold text-[#35C8F4] tabular-nums">
            {focusSummary?.focusMinutesThisWeek ?? 0}m
          </p>
        </div>
      </div>
    </div>
  );
}
