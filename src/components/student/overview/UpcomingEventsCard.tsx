import React from 'react';
import { Bell, Briefcase, CalendarClock, FileCheck2 } from 'lucide-react';
import type { StudentDashboardData } from './types';

interface UpcomingEventsCardProps {
  drives: StudentDashboardData['placementDrives'];
  assessments: StudentDashboardData['assessments'];
  notifications: StudentDashboardData['notifications'];
  onOpenDrives: () => void;
  onOpenPractice: () => void;
}

interface TimelineEvent {
  id: string;
  kind: 'DRIVE' | 'ASSESSMENT' | 'ANNOUNCEMENT';
  title: string;
  subtitle: string;
  dateLabel: string;
  status: string;
  statusClass: string;
  sortTs: number;
  action?: () => void;
}

function formatDateTime(iso: string | null | undefined): { label: string; ts: number } {
  if (!iso) return { label: 'Open now', ts: Number.MAX_SAFE_INTEGER };
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return { label: 'Scheduled', ts: Number.MAX_SAFE_INTEGER };
  return {
    label: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    ts: dt.getTime(),
  };
}

export function UpcomingEventsCard({
  drives,
  assessments,
  notifications,
  onOpenDrives,
  onOpenPractice,
}: UpcomingEventsCardProps) {
  const events: TimelineEvent[] = [];

  for (const drive of drives.slice(0, 3)) {
    const dt = formatDateTime(drive.applicationDeadline);
    events.push({
      id: `drive-${drive.id}`,
      kind: 'DRIVE',
      title: `${drive.companyName} — ${drive.roleTitle}`,
      subtitle: `${drive.ctcPackage} · ${drive.location}`,
      dateLabel: drive.applicationDeadline ? `Due ${dt.label}` : 'Open drive',
      status: drive.eligible ? 'Eligible' : 'Review criteria',
      statusClass: drive.eligible ? 'text-[#36D399]' : 'text-[#F5B85C]',
      sortTs: dt.ts,
      action: onOpenDrives,
    });
  }

  for (const a of assessments.slice(0, 3)) {
    const dt = formatDateTime(a.startsAt ?? a.endsAt);
    events.push({
      id: `assess-${a.id}`,
      kind: 'ASSESSMENT',
      title: a.title,
      subtitle: `${a.assessmentType.replace(/_/g, ' ')} · ${a.durationMinutes} min · ${a.totalMarks} marks`,
      dateLabel: a.startsAt ? dt.label : a.endsAt ? `Ends ${dt.label}` : 'Available',
      status: 'Published',
      statusClass: 'text-[#35C8F4]',
      sortTs: dt.ts,
      action: onOpenPractice,
    });
  }

  for (const n of notifications.slice(0, 4)) {
    const dt = formatDateTime(n.createdAt);
    events.push({
      id: `notif-${n.id}`,
      kind: 'ANNOUNCEMENT',
      title: n.title,
      subtitle: n.message,
      dateLabel: dt.label,
      status: n.category,
      statusClass: 'text-[#94A3B8]',
      sortTs: dt.ts,
    });
  }

  const visibleEvents = events.slice(0, 6);

  return (
    <div className="dash-surface flex h-full flex-col rounded-[var(--card-radius)] border border-slate-200 bg-white p-5 dark:border-[rgba(148,163,184,0.15)]">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5B85C]/12 text-[#F5B85C]">
          <CalendarClock className="h-4.5 w-4.5" />
        </span>
        <div>
          <h2 className="type-card-title text-slate-900 dark:text-[#F5F7FF]">
            Upcoming Events &amp; Notifications
          </h2>
          <p className="type-body-sm text-slate-500 dark:text-[#9AAAC4]">
            Placement drives, assessments, and college updates
          </p>
        </div>
      </div>

      <div className="mt-4 flex-1">
        {visibleEvents.length === 0 ? (
          <div className="flex h-full min-h-[160px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-4 text-center dark:border-[rgba(148,163,184,0.16)] dark:bg-[#151E35]/40">
            <p className="text-xs font-medium text-slate-700 dark:text-[#F8FAFC]">
              All caught up
            </p>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-[#94A3B8]">
              New placement drives, scheduled mock tests, and campus announcements will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-[rgba(148,163,184,0.12)]">
            {visibleEvents.map((ev) => {
              const Icon =
                ev.kind === 'DRIVE' ? Briefcase : ev.kind === 'ASSESSMENT' ? FileCheck2 : Bell;
              const iconBg =
                ev.kind === 'DRIVE'
                  ? 'bg-[#36D399]/12 text-[#36D399]'
                  : ev.kind === 'ASSESSMENT'
                    ? 'bg-[#438BFF]/12 text-[#35C8F4]'
                    : 'bg-[#7857FF]/14 text-[#7857FF] dark:text-[#a78bfa]';

              const inner = (
                <div className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconBg}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-[13px] font-semibold text-slate-900 dark:text-[#F5F7FF]">
                        {ev.title}
                      </p>
                      <span className="shrink-0 font-mono type-caption text-slate-500 dark:text-[#9AAAC4] tabular-nums">
                        {ev.dateLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 type-label font-normal text-slate-500 dark:text-[#9AAAC4]">
                      {ev.subtitle}
                    </p>
                    <p className={`mt-1 type-caption font-medium ${ev.statusClass}`}>{ev.status}</p>
                  </div>
                </div>
              );

              if (ev.action) {
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={ev.action}
                    className="block w-full text-left transition-opacity hover:opacity-85 cursor-pointer"
                  >
                    {inner}
                  </button>
                );
              }
              return <div key={ev.id}>{inner}</div>;
            })}
          </div>
        )}
      </div>
    </div>
  );
}
