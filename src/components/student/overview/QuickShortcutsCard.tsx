import React from 'react';
import {
  Code2,
  FileCheck2,
  Flame,
  GraduationCap,
  MessageSquareText,
  RotateCcw,
  Zap,
} from 'lucide-react';

interface QuickShortcutsCardProps {
  onContinueAptitude: () => void;
  onStartMission: () => void;
  onOpenRevision: () => void;
  onPracticeCoding: () => void;
  onTakeMock: () => void;
  onAskTutor: () => void;
}

export function QuickShortcutsCard({
  onContinueAptitude,
  onStartMission,
  onOpenRevision,
  onPracticeCoding,
  onTakeMock,
  onAskTutor,
}: QuickShortcutsCardProps) {
  const shortcuts = [
    {
      label: 'Continue Aptitude',
      icon: GraduationCap,
      tint: 'text-[#438BFF] bg-[#438BFF]/12',
      onClick: onContinueAptitude,
    },
    {
      label: 'Start Daily Mission',
      icon: Flame,
      tint: 'text-[#F5B85C] bg-[#F5B85C]/12',
      onClick: onStartMission,
    },
    {
      label: 'Open Revision Centre',
      icon: RotateCcw,
      tint: 'text-[#35C8F4] bg-[#35C8F4]/12',
      onClick: onOpenRevision,
    },
    {
      label: 'Practice Coding',
      icon: Code2,
      tint: 'text-[#7857FF] bg-[#7857FF]/14',
      onClick: onPracticeCoding,
    },
    {
      label: 'Take Mock Assessment',
      icon: FileCheck2,
      tint: 'text-[#36D399] bg-[#36D399]/12',
      onClick: onTakeMock,
    },
    {
      label: 'Ask AI Tutor',
      icon: MessageSquareText,
      tint: 'text-[#35C8F4] bg-[#438BFF]/14',
      onClick: onAskTutor,
    },
  ];

  return (
    <div className="dash-surface rounded-[var(--card-radius)] border border-slate-200 bg-white p-5 dark:border-[rgba(148,163,184,0.15)]">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#438BFF]/12 text-[#35C8F4]">
          <Zap className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
            Quick Shortcuts
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
            Jump directly into your preparation tools
          </p>
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {shortcuts.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className="flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition-all duration-150 hover:border-[#438BFF]/40 hover:bg-slate-100/70 dark:border-[rgba(148,163,184,0.12)] dark:bg-[#151E35]/70 dark:hover:border-[#438BFF]/45 dark:hover:bg-[#1a2540] cursor-pointer"
            >
              <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${item.tint}`}>
                <Icon className="h-3.5 w-3.5" />
              </span>
              <span className="text-xs font-medium leading-tight text-slate-800 dark:text-[#F8FAFC]">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
