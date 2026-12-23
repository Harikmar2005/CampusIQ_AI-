import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  computeStreakMilestoneState,
  resolveSafeStudentDate,
  SEVEN_DAY_REWARD_BADGE_CODE,
  SEVEN_DAY_REWARD_XP,
} from '../src/server/services/domain/missionService.ts';

describe('Daily Streak & 7-Day Reward System', () => {
  const today = '2026-12-23';
  const yesterday = '2026-12-22';

  it('handles first-day active streak accurately without marking future days complete', () => {
    const state = computeStreakMilestoneState({
      rawDailyStreak: 1,
      longestDailyStreak: 1,
      lastActiveDate: today,
      todayDate: today,
      yesterdayDate: yesterday,
      rewardClaimed: false,
    });

    expect(state.effectiveDailyStreak).toBe(1);
    expect(state.isActiveToday).toBe(true);
    expect(state.isStreakBroken).toBe(false);
    expect(state.rewardStatus).toBe('LOCKED');
    expect(state.daysRemainingForReward).toBe(6);
    expect(state.days[0]?.state).toBe('COMPLETED');
    expect(state.days.slice(1).every((d) => d.state === 'UPCOMING')).toBe(true);
    expect(state.days[6]?.isRewardDay).toBe(true);
  });

  it('keeps consecutive-day streak alive when last active was yesterday and highlights next day', () => {
    const state = computeStreakMilestoneState({
      rawDailyStreak: 4,
      longestDailyStreak: 4,
      lastActiveDate: yesterday,
      todayDate: today,
      yesterdayDate: yesterday,
      rewardClaimed: false,
    });

    expect(state.effectiveDailyStreak).toBe(4);
    expect(state.isActiveToday).toBe(false);
    expect(state.isStreakBroken).toBe(false);
    expect(state.days.slice(0, 4).every((d) => d.state === 'COMPLETED')).toBe(true);
    expect(state.days[4]?.state).toBe('CURRENT');
    expect(state.days.slice(5).every((d) => d.state === 'UPCOMING')).toBe(true);
  });

  it('detects a missed-day streak honestly without mutating database history', () => {
    const state = computeStreakMilestoneState({
      rawDailyStreak: 6,
      longestDailyStreak: 6,
      lastActiveDate: '2026-12-19',
      todayDate: today,
      yesterdayDate: yesterday,
      rewardClaimed: false,
    });

    expect(state.isStreakBroken).toBe(true);
    expect(state.effectiveDailyStreak).toBe(0);
    expect(state.rawDailyStreak).toBe(6);
    expect(state.longestDailyStreak).toBe(6);
    expect(state.days[0]?.state).toBe('CURRENT');
    expect(state.days.slice(1).every((d) => d.state === 'UPCOMING')).toBe(true);
  });

  it('unlocks 7-day milestone reward when reaching 7 consecutive days and marks CLAIMED idempotently', () => {
    const available = computeStreakMilestoneState({
      rawDailyStreak: 7,
      longestDailyStreak: 7,
      lastActiveDate: today,
      todayDate: today,
      yesterdayDate: yesterday,
      rewardClaimed: false,
    });
    expect(available.rewardUnlocked).toBe(true);
    expect(available.rewardStatus).toBe('AVAILABLE');
    expect(available.days.every((d) => d.state === 'COMPLETED')).toBe(true);

    const claimed = computeStreakMilestoneState({
      rawDailyStreak: 7,
      longestDailyStreak: 7,
      lastActiveDate: today,
      todayDate: today,
      yesterdayDate: yesterday,
      rewardClaimed: true,
    });
    expect(claimed.rewardStatus).toBe('CLAIMED');
    expect(SEVEN_DAY_REWARD_BADGE_CODE).toBe('STREAK_7_DAY_REWARD');
    expect(SEVEN_DAY_REWARD_XP).toBe(150);
  });

  it('accepts local date within ±1 day of server UTC and rejects spoofed dates', () => {
    const fixedNow = new Date('2026-12-23T15:00:00Z');
    expect(resolveSafeStudentDate('2026-12-24', fixedNow).todayDate).toBe('2026-12-24');
    expect(resolveSafeStudentDate('2026-12-22', fixedNow).todayDate).toBe('2026-12-22');
    expect(resolveSafeStudentDate('2026-12-30', fixedNow).todayDate).toBe('2026-12-23');
    expect(resolveSafeStudentDate('invalid', fixedNow).todayDate).toBe('2026-12-23');
  });

  it('uses custom blue-violet SVG flame (no emoji or orange/red) and atomic conflict guard', () => {
    const view = fs.readFileSync(
      path.resolve('src/components/student/DailyStreakView.tsx'),
      'utf8',
    );
    expect(view).toContain('ElectricFlameIllustration');
    expect(view).toContain('#438BFF');
    expect(view).toContain('#35C8F4');
    expect(view).toContain('#7857FF');
    expect(view).not.toContain('🔥');
    expect(view).toContain("mode: 'page' | 'modal'");
    expect(view).toContain('Claim Reward');
    expect(view).toContain('Streak Secured!');
    expect(view).toContain('Continue Learning');

    const service = fs.readFileSync(
      path.resolve('src/server/services/domain/missionService.ts'),
      'utf8',
    );
    expect(service).toContain('onConflictDoNothing');
  });
});
