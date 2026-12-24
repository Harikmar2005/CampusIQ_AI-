import React, { useCallback, useEffect, useState } from 'react';
import { Check, Lock, Plus, ShieldCheck, X } from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { Button } from '@/src/components/ui/button';
import { Skeleton } from '@/src/components/ui/input';

export interface StreakDayMilestone {
  dayNumber: number;
  state: 'COMPLETED' | 'CURRENT' | 'UPCOMING';
  isRewardDay: boolean;
}

export interface StreakDetailsResponse {
  todayDate: string;
  effectiveDailyStreak: number;
  rawDailyStreak: number;
  longestDailyStreak: number;
  lastActiveDate: string | null;
  isActiveToday: boolean;
  isStreakBroken: boolean;
  rewardUnlocked: boolean;
  rewardClaimed: boolean;
  rewardStatus: 'LOCKED' | 'AVAILABLE' | 'CLAIMED';
  daysRemainingForReward: number;
  currentDayNumber: number;
  days: StreakDayMilestone[];
  currentWeeklyStreak: number;
  longestWeeklyStreak: number;
  todayMissionsCompleted: number;
  todayMissionsTotal: number;
  xp: {
    totalXp: number;
    level: number;
  };
  reward: {
    badgeCode: string;
    title: string;
    description: string;
    xpBonus: number;
    status: 'LOCKED' | 'AVAILABLE' | 'CLAIMED';
    claimedAt: string | null;
  };
}

interface DailyStreakViewProps {
  mode: 'page' | 'modal';
  onClose: () => void;
  onContinueLearning: () => void;
  onStreakChanged?: () => void;
}

function getLocalDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getStreakMotivation(streak: number, broken: boolean, previousStreak: number): string {
  if (broken && previousStreak > 0) {
    return `Your previous ${previousStreak}-day streak paused — start today to rebuild stronger.`;
  }
  if (streak === 0) return 'Start your first qualifying session today to ignite your streak!';
  if (streak === 1) return 'Your journey starts today!';
  if (streak === 2) return 'Two days strong — keep it rolling!';
  if (streak < 7) return "You're building momentum!";
  if (streak < 14) return 'One full week of consistency!';
  if (streak < 30) return 'Two weeks of dedication!';
  return 'A month of commitment!';
}

function ElectricFlameIllustration({ active }: { active: boolean }) {
  return (
    <div className="relative mx-auto flex h-[200px] w-[200px] sm:h-[228px] sm:w-[228px] items-center justify-center select-none">
      {/* Ambient blue-violet halo */}
      <div
        className={`pointer-events-none absolute inset-3 rounded-full blur-3xl ${
          active ? 'streak-aura-animate' : 'opacity-40'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(53,200,244,0.48) 0%, rgba(67,139,255,0.34) 42%, rgba(120,87,255,0.28) 72%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      {/* Subtle base ring reflection */}
      <div
        className="pointer-events-none absolute bottom-5 h-5 w-28 rounded-full blur-xl"
        style={{
          background:
            'linear-gradient(90deg, rgba(120,87,255,0.45), rgba(53,200,244,0.65), rgba(67,139,255,0.45))',
        }}
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 180 200"
        className={`relative z-10 h-[182px] w-[166px] sm:h-[208px] sm:w-[188px] ${
          active ? 'streak-flame-animate' : 'opacity-85'
        }`}
        role="img"
        aria-label="Electric blue and violet streak flame illustration"
      >
        <defs>
          <linearGradient id="streakFlameOuter" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#7857FF" />
            <stop offset="48%" stopColor="#438BFF" />
            <stop offset="100%" stopColor="#35C8F4" />
          </linearGradient>
          <linearGradient id="streakFlameMid" x1="35%" y1="100%" x2="65%" y2="0%">
            <stop offset="0%" stopColor="#5D6BFF" />
            <stop offset="55%" stopColor="#35C8F4" />
            <stop offset="100%" stopColor="#A6EDFF" />
          </linearGradient>
          <linearGradient id="streakFlameCore" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#438BFF" stopOpacity="0.92" />
            <stop offset="50%" stopColor="#A6EDFF" />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>
          <linearGradient id="streakFlameEdge" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A6EDFF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#7857FF" stopOpacity="0.6" />
          </linearGradient>
        </defs>

        {/* Subtle drifting sparks */}
        <circle cx="52" cy="64" r="3" fill="#35C8F4" className="streak-spark-1" />
        <circle cx="132" cy="54" r="2.6" fill="#A6EDFF" className="streak-spark-2" />
        <circle cx="96" cy="30" r="2.4" fill="#7857FF" className="streak-spark-3" />

        {/* Outer smooth flame silhouette */}
        <path
          d="M90 12C90 12 108 38 118 58C123 68 124 77 121 86C130 78 136 68 137 56C150 75 154 103 148 126C140 158 116 179 90 179C60 179 34 155 31 122C28 91 45 69 57 52C57 65 62 76 70 83C68 62 76 34 90 12Z"
          fill="url(#streakFlameOuter)"
          stroke="url(#streakFlameEdge)"
          strokeWidth="1.2"
        />

        {/* Violet side contour highlight */}
        <path
          d="M57 52C45 69 31 92 34 123C37 151 58 174 84 178C64 166 53 146 53 121C53 98 63 82 70 83C62 76 57 65 57 52Z"
          fill="#7857FF"
          fillOpacity="0.34"
        />

        {/* Mid glowing plume */}
        <path
          d="M91 54C91 54 108 75 113 94C116 105 115 115 111 123C117 118 121 111 122 102C129 116 130 135 123 150C116 165 104 173 90 173C72 173 56 158 55 137C54 117 65 103 73 91C73 100 76 107 80 111C79 93 84 71 91 54Z"
          fill="url(#streakFlameMid)"
          opacity="0.95"
        />

        {/* Bright inner teardrop core */}
        <path
          d="M90 100C90 100 106 118 106 138C106 156 98 167 90 167C80 167 73 155 73 139C73 123 82 110 90 100Z"
          fill="url(#streakFlameCore)"
        />
      </svg>
    </div>
  );
}

function GiftRewardIllustration({ glowing }: { glowing: boolean }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`h-11 w-11 shrink-0 ${
        glowing ? 'drop-shadow-[0_0_16px_rgba(53,200,244,0.6)]' : 'opacity-80'
      }`}
      role="img"
      aria-label="Streak reward gift icon"
    >
      <defs>
        <linearGradient id="giftBoxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#438BFF" />
          <stop offset="100%" stopColor="#7857FF" />
        </linearGradient>
        <linearGradient id="giftRibbonGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#A6EDFF" />
          <stop offset="100%" stopColor="#35C8F4" />
        </linearGradient>
      </defs>
      {/* Lid bows */}
      <path
        d="M32 20C27 12 18 12 19 18C20 22 28 21 32 20Z"
        fill="none"
        stroke="#35C8F4"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 20C37 12 46 12 45 18C44 22 36 21 32 20Z"
        fill="none"
        stroke="#A6EDFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Box body */}
      <rect x="13" y="30" width="38" height="24" rx="5" fill="url(#giftBoxGrad)" />
      {/* Lid */}
      <rect x="9" y="21" width="46" height="10" rx="3.5" fill="#438BFF" stroke="#35C8F4" strokeOpacity="0.65" strokeWidth="1.2" />
      {/* Vertical ribbon */}
      <rect x="28.5" y="21" width="7" height="33" rx="1.5" fill="url(#giftRibbonGrad)" />
      {/* Horizontal sheen */}
      <rect x="13" y="39" width="38" height="3.5" fill="#070B18" fillOpacity="0.16" />
    </svg>
  );
}

const CELEBRATION_PARTICLES = [
  { tx: '-72px', ty: '-58px', color: '#35C8F4', delay: '0ms' },
  { tx: '-42px', ty: '-78px', color: '#7857FF', delay: '40ms' },
  { tx: '0px', ty: '-86px', color: '#A6EDFF', delay: '20ms' },
  { tx: '46px', ty: '-74px', color: '#438BFF', delay: '60ms' },
  { tx: '76px', ty: '-52px', color: '#35C8F4', delay: '15ms' },
  { tx: '-64px', ty: '-14px', color: '#438BFF', delay: '70ms' },
  { tx: '66px', ty: '-10px', color: '#7857FF', delay: '55ms' },
  { tx: '-26px', ty: '-54px', color: '#36D399', delay: '90ms' },
  { tx: '30px', ty: '-58px', color: '#36D399', delay: '35ms' },
];

export function DailyStreakView({
  mode,
  onClose,
  onContinueLearning,
  onStreakChanged,
}: DailyStreakViewProps) {
  const [data, setData] = useState<StreakDetailsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  const loadStreak = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const localDate = getLocalDateString();
      const res = await authFetch(`/api/v1/missions/streak?date=${encodeURIComponent(localDate)}`);
      const json = (await res.json()) as StreakDetailsResponse & { error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to load your streak details.');
      }
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your streak details.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStreak();
  }, [loadStreak]);

  useEffect(() => {
    if (mode !== 'modal') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, onClose]);

  const handleClaimReward = async () => {
    if (claiming) return;
    setClaiming(true);
    try {
      const res = await authFetch('/api/v1/missions/streak/claim-reward', {
        method: 'POST',
        body: JSON.stringify({ date: getLocalDateString() }),
      });
      const json = (await res.json()) as {
        claimed?: boolean;
        alreadyClaimed?: boolean;
        xpAwardedNow?: number;
        streak?: StreakDetailsResponse;
        error?: { message: string };
      };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Reward is not ready to claim yet.');
      }
      if (json.streak) {
        setData(json.streak);
      } else {
        await loadStreak();
      }
      if (json.alreadyClaimed) {
        toast.info('Your 7-day streak reward was already claimed.');
      } else {
        setCelebrating(true);
        window.setTimeout(() => setCelebrating(false), 1100);
        toast.success(`Reward claimed! +${json.xpAwardedNow ?? 150} XP added`);
      }
      onStreakChanged?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to claim streak reward.');
    } finally {
      setClaiming(false);
    }
  };

  const handlePrimaryAction = () => {
    if (!data) return;
    if (data.rewardStatus === 'AVAILABLE') {
      void handleClaimReward();
      return;
    }
    if (!data.isActiveToday) {
      onContinueLearning();
      return;
    }
    onClose();
  };

  const panelContent = (
    <div
      className={`relative flex w-full flex-col justify-between overflow-hidden bg-[#070B18] text-[#F8FAFC] ${
        mode === 'modal'
          ? 'min-h-screen sm:min-h-0 sm:max-w-[540px] sm:rounded-3xl sm:border sm:border-[rgba(148,163,184,0.18)] sm:shadow-[0_24px_80px_rgba(0,0,0,0.65)]'
          : 'mx-auto max-w-[580px] rounded-3xl border border-[rgba(148,163,184,0.15)]'
      }`}
      style={{
        backgroundImage:
          'radial-gradient(460px circle at 50% 10%, rgba(53,200,244,0.16), transparent 62%), radial-gradient(420px circle at 85% 90%, rgba(120,87,255,0.14), transparent 62%)',
      }}
    >
      {/* Top Close Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-2">
        <div className="flex items-center gap-2 text-xs font-medium text-[#94A3B8]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#35C8F4]" aria-hidden="true" />
          <span>Daily Streak</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close streak screen"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[rgba(148,163,184,0.16)] bg-[#10182B]/90 text-[#94A3B8] transition-colors hover:border-[#438BFF]/40 hover:text-[#F8FAFC] cursor-pointer"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Body */}
      <div className="relative flex flex-1 flex-col items-center px-5 pb-6 pt-1 sm:px-7 sm:pb-7">
        {/* Celebratory Particle Burst on Reward Claim */}
        {celebrating && (
          <div
            className="pointer-events-none absolute top-[150px] left-1/2 z-30 -translate-x-1/2"
            aria-hidden="true"
          >
            {CELEBRATION_PARTICLES.map((p, idx) => (
              <span
                key={idx}
                className="streak-particle absolute block h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: p.color,
                  animationDelay: p.delay,
                  ['--tx' as string]: p.tx,
                  ['--ty' as string]: p.ty,
                }}
              />
            ))}
          </div>
        )}

        {loading ? (
          <div className="w-full space-y-5 py-6">
            <Skeleton className="mx-auto h-[180px] w-[180px] rounded-full bg-[#151E35]" />
            <Skeleton className="mx-auto h-10 w-36 bg-[#151E35]" />
            <Skeleton className="mx-auto h-4 w-64 bg-[#151E35]" />
            <Skeleton className="h-20 w-full bg-[#151E35]" />
            <Skeleton className="h-24 w-full bg-[#151E35]" />
            <Skeleton className="h-12 w-full bg-[#151E35]" />
          </div>
        ) : error || !data ? (
          <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
            <p className="text-sm font-semibold text-[#F8FAFC]">Unable to load your streak</p>
            <p className="mt-1.5 text-xs text-[#94A3B8]">{error || 'Please try again.'}</p>
            <Button type="button" size="sm" onClick={() => void loadStreak()} className="mt-4">
              Retry
            </Button>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center">
            {/* Hero Blue-Violet Flame */}
            <ElectricFlameIllustration active={data.effectiveDailyStreak > 0 || data.isActiveToday} />

            {/* Prominent Streak Counter */}
            <div className="text-center -mt-2">
              <p className="font-['Plus_Jakarta_Sans'] text-5xl sm:text-[56px] font-extrabold tracking-tight leading-none tabular-nums">
                <span className="bg-gradient-to-b from-[#F8FAFC] via-[#A6EDFF] to-[#438BFF] bg-clip-text text-transparent">
                  {data.effectiveDailyStreak}
                </span>{' '}
                <span className="text-2xl sm:text-3xl font-bold text-[#35C8F4]">
                  {data.effectiveDailyStreak === 1 ? 'DAY' : 'DAYS'}
                </span>
              </p>

              <h1 className="mt-3 font-['Plus_Jakarta_Sans'] text-xl sm:text-[22px] font-bold tracking-tight text-[#F8FAFC]">
                {data.effectiveDailyStreak > 0
                  ? 'Keep your learning streak alive!'
                  : 'Start your learning streak today!'}
              </h1>

              <p className="mt-1.5 text-xs sm:text-[13px] font-medium text-[#35C8F4]">
                {getStreakMotivation(
                  data.effectiveDailyStreak,
                  data.isStreakBroken,
                  data.rawDailyStreak,
                )}
              </p>

              <p className="mx-auto mt-2 max-w-[390px] text-xs leading-relaxed text-[#94A3B8]">
                Complete your daily placement preparation activities to maintain your streak and
                unlock rewards.
              </p>
            </div>

            {/* 7-Day Horizontal Milestone Tracker */}
            <div className="mt-6 w-full rounded-2xl border border-[rgba(148,163,184,0.15)] bg-[#10182B] p-3.5 sm:p-4">
              <div className="mb-3 flex items-center justify-between text-[11px] text-[#94A3B8]">
                <span className="font-medium text-[#F8FAFC]">7-Day Milestone Tracker</span>
                <span className="font-mono tabular-nums">
                  {Math.min(7, data.effectiveDailyStreak)}/7 days · Best {data.longestDailyStreak}d
                </span>
              </div>

              <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {data.days.map((d) => {
                  const isCompleted = d.state === 'COMPLETED';
                  const isCurrent = d.state === 'CURRENT';
                  return (
                    <div
                      key={d.dayNumber}
                      className="flex min-w-0 flex-col items-center gap-1.5"
                    >
                      <div
                        className={`relative flex aspect-square w-full max-w-[54px] items-center justify-center rounded-xl border transition-all duration-300 ${
                          isCompleted
                            ? 'border-[#35C8F4]/60 bg-gradient-to-br from-[#438BFF] to-[#7857FF] text-white shadow-[0_0_14px_rgba(67,139,255,0.35)]'
                            : isCurrent
                              ? 'border-[#35C8F4] bg-[#151E35] text-[#35C8F4] streak-milestone-current'
                              : d.isRewardDay
                                ? 'border-[#7857FF]/45 bg-[#151E35] text-[#a78bfa]'
                                : 'border-[rgba(148,163,184,0.14)] bg-[#151E35]/80 text-[#94A3B8]/65'
                        }`}
                        aria-label={`Day ${d.dayNumber}: ${d.state.toLowerCase()}`}
                      >
                        {d.isRewardDay && !isCompleted ? (
                          <svg
                            viewBox="0 0 24 24"
                            className="h-4.5 w-4.5 sm:h-5 sm:w-5 drop-shadow-[0_0_8px_rgba(120,87,255,0.65)]"
                            fill="none"
                            aria-hidden="true"
                          >
                            <rect x="4" y="10" width="16" height="10" rx="2" stroke="#35C8F4" strokeWidth="1.7" />
                            <path d="M3 7.5H21V10H3V7.5Z" stroke="#a78bfa" strokeWidth="1.7" strokeLinejoin="round" />
                            <path d="M12 7.5V20" stroke="#35C8F4" strokeWidth="1.7" />
                            <path d="M12 7.5C10.5 4.5 7.5 4.5 8 6.5C8.3 7.4 10.5 7.5 12 7.5Z" stroke="#A6EDFF" strokeWidth="1.5" />
                            <path d="M12 7.5C13.5 4.5 16.5 4.5 16 6.5C15.7 7.4 13.5 7.5 12 7.5Z" stroke="#A6EDFF" strokeWidth="1.5" />
                          </svg>
                        ) : isCompleted ? (
                          <Check className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2.8]" />
                        ) : isCurrent ? (
                          <Plus className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2.4]" />
                        ) : (
                          <Lock className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <span
                        className={`type-caption font-medium whitespace-nowrap tabular-nums ${
                          isCompleted
                            ? 'text-[#F8FAFC]'
                            : isCurrent
                              ? 'text-[#35C8F4]'
                              : 'text-[#94A3B8]/80'
                        }`}
                      >
                        Day {d.dayNumber}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 7-Day Reward Card */}
            <div
              className={`streak-reward-reveal mt-3.5 w-full rounded-2xl border p-4 transition-all ${
                data.rewardStatus === 'AVAILABLE'
                  ? 'border-[#35C8F4]/55 bg-gradient-to-r from-[#438BFF]/16 via-[#10182B] to-[#7857FF]/18 shadow-[0_0_24px_rgba(67,139,255,0.2)]'
                  : data.rewardStatus === 'CLAIMED'
                    ? 'border-[#36D399]/35 bg-[#10182B]'
                    : 'border-[rgba(148,163,184,0.15)] bg-[#10182B]'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl border border-[rgba(148,163,184,0.14)] bg-[#151E35]">
                  <GiftRewardIllustration glowing={data.rewardStatus !== 'LOCKED'} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#F8FAFC]">{data.reward.title}</p>
                    <span
                      className={`text-[11px] font-semibold tabular-nums ${
                        data.rewardStatus === 'AVAILABLE'
                          ? 'text-[#35C8F4]'
                          : data.rewardStatus === 'CLAIMED'
                            ? 'text-[#36D399]'
                            : 'text-[#94A3B8]'
                      }`}
                    >
                      {data.rewardStatus === 'AVAILABLE'
                        ? 'Ready to Claim'
                        : data.rewardStatus === 'CLAIMED'
                          ? 'Claimed'
                          : `${data.daysRemainingForReward}d left`}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    +{data.reward.xpBonus} Bonus XP ·{' '}
                    {data.rewardStatus === 'CLAIMED'
                      ? 'Credited to your verified profile'
                      : data.rewardStatus === 'AVAILABLE'
                        ? 'Tap below to claim your milestone reward'
                        : 'Reach 7 consecutive active days to unlock'}
                  </p>
                </div>
              </div>
            </div>

            {/* Primary Full-Width Gradient CTA */}
            <div className="mt-5 w-full space-y-2.5">
              <button
                type="button"
                onClick={handlePrimaryAction}
                disabled={claiming}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#438BFF] via-[#4F7BFF] to-[#7857FF] text-sm font-semibold text-white shadow-[0_0_24px_rgba(67,139,255,0.36)] transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                {data.rewardStatus === 'AVAILABLE' ? (
                  claiming ? (
                    'Claiming Reward...'
                  ) : (
                    'Claim Reward'
                  )
                ) : data.isActiveToday ? (
                  <>
                    <ShieldCheck className="h-4.5 w-4.5" />
                    Streak Secured!
                  </>
                ) : (
                  'Continue Learning'
                )}
              </button>

              <p className="text-center text-[11px] text-[#94A3B8] tabular-nums">
                Today: {data.todayMissionsCompleted}/{data.todayMissionsTotal} missions · L
                {data.xp.level} ({data.xp.totalXp} XP) · Weekly streak {data.currentWeeklyStreak}w
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (mode === 'modal') {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#070B18]/85 backdrop-blur-sm sm:p-5 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-label="Daily Streak and Rewards"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {panelContent}
      </div>
    );
  }

  return <div className="py-1 sm:py-2">{panelContent}</div>;
}
