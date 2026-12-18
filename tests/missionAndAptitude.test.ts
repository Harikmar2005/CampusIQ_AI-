import http from 'http';
import { describe, expect, it } from 'vitest';
import { createApp } from '../server.ts';
import {
  APTITUDE_SUBJECTS_SPEC,
  getAllSyllabusTopics,
} from '../src/db/aptitudeSyllabusData.ts';
import {
  computeStudentLevel,
  computeTopicCompletionPercent,
  computeUpdatedStreaks,
} from '../src/server/services/domain/missionService.ts';

describe('Complete Aptitude Syllabus (6 Subjects, 106 Topics)', () => {
  it('contains all 6 required subjects and exact 106 topic entries', () => {
    expect(APTITUDE_SUBJECTS_SPEC).toHaveLength(6);

    const countsByCode = Object.fromEntries(
      APTITUDE_SUBJECTS_SPEC.map((s) => [s.code, s.topics.length]),
    );
    expect(countsByCode).toEqual({
      QUANTITATIVE_APTITUDE: 30,
      LOGICAL_REASONING: 25,
      VERBAL_ABILITY: 22,
      DATA_INTERPRETATION: 10,
      ANALYTICAL_CRITICAL_REASONING: 9,
      NON_VERBAL_REASONING: 10,
    });

    const allTopics = getAllSyllabusTopics();
    expect(allTopics).toHaveLength(106);

    const uniqueSlugs = new Set(allTopics.map((item) => item.topic.slug));
    expect(uniqueSlugs.size).toBe(106);
  });

  it('provisions structured formulas, shortcuts, examples, and 3 difficulty-tiered MCQs per topic', () => {
    const allTopics = getAllSyllabusTopics();
    for (const { topic } of allTopics) {
      expect(topic.formulas.length).toBeGreaterThanOrEqual(2);
      expect(topic.shortcuts.length).toBeGreaterThanOrEqual(2);
      expect(topic.examples.length).toBeGreaterThanOrEqual(2);
      expect(topic.questions.length).toBeGreaterThanOrEqual(3);

      const diffs = new Set(topic.questions.map((q) => q.difficulty));
      expect(diffs.has('EASY')).toBe(true);
      expect(diffs.has('MEDIUM')).toBe(true);
      expect(diffs.has('HARD')).toBe(true);

      for (const q of topic.questions) {
        expect(q.options).toHaveLength(4);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
      }
    }
  });
});

describe('Gamification & Topic Mastery Engine', () => {
  it('computes student levels deterministically at 250 XP intervals', () => {
    expect(computeStudentLevel(0)).toEqual({ level: 1, currentLevelXp: 0, nextLevelXp: 250 });
    expect(computeStudentLevel(249)).toEqual({ level: 1, currentLevelXp: 249, nextLevelXp: 250 });
    expect(computeStudentLevel(250)).toEqual({ level: 2, currentLevelXp: 0, nextLevelXp: 250 });
    expect(computeStudentLevel(625)).toEqual({ level: 3, currentLevelXp: 125, nextLevelXp: 250 });
  });

  it('computes topic completion % and classifies NOT_STARTED / IN_PROGRESS / MASTERED', () => {
    expect(
      computeTopicCompletionPercent({
        lessonCompleted: false,
        questionsAttempted: 0,
        questionsCorrect: 0,
        timedPracticeBestScore: 0,
        assessmentBestScore: 0,
      }),
    ).toEqual({ completionPercent: 0, masteryStatus: 'NOT_STARTED' });

    const inProgress = computeTopicCompletionPercent({
      lessonCompleted: true,
      questionsAttempted: 2,
      questionsCorrect: 1,
      timedPracticeBestScore: 0,
      assessmentBestScore: 0,
    });
    expect(inProgress.masteryStatus).toBe('IN_PROGRESS');
    expect(inProgress.completionPercent).toBeGreaterThan(30);

    const mastered = computeTopicCompletionPercent({
      lessonCompleted: true,
      questionsAttempted: 3,
      questionsCorrect: 3,
      timedPracticeBestScore: 80,
      assessmentBestScore: 90,
    });
    expect(mastered.masteryStatus).toBe('MASTERED');
    expect(mastered.completionPercent).toBeGreaterThanOrEqual(80);
  });

  it('increments daily and weekly streaks consecutively and resets after missed days', () => {
    const consecutive = computeUpdatedStreaks({
      currentDailyStreak: 4,
      longestDailyStreak: 4,
      currentWeeklyStreak: 2,
      longestWeeklyStreak: 2,
      lastActiveDate: '2026-12-17',
      lastActiveWeek: '2026-W50',
      todayDate: '2026-12-18',
      yesterdayDate: '2026-12-17',
      currentWeek: '2026-W51',
      previousWeek: '2026-W50',
    });
    expect(consecutive).toEqual({
      currentDailyStreak: 5,
      longestDailyStreak: 5,
      currentWeeklyStreak: 3,
      longestWeeklyStreak: 3,
    });

    const reset = computeUpdatedStreaks({
      currentDailyStreak: 7,
      longestDailyStreak: 7,
      currentWeeklyStreak: 3,
      longestWeeklyStreak: 3,
      lastActiveDate: '2026-12-10',
      lastActiveWeek: '2026-W48',
      todayDate: '2026-12-18',
      yesterdayDate: '2026-12-17',
      currentWeek: '2026-W51',
      previousWeek: '2026-W50',
    });
    expect(reset).toEqual({
      currentDailyStreak: 1,
      longestDailyStreak: 7,
      currentWeeklyStreak: 1,
      longestWeeklyStreak: 3,
    });
  });
});

describe('Mission & Aptitude API Security Enforcement', () => {
  it('enforces authentication (401) on student mission, aptitude, and trainer verification endpoints', async () => {
    const app = createApp();
    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));

    try {
      const addr = server.address();
      if (!addr || typeof addr === 'string') {
        throw new Error('Failed to bind ephemeral test port');
      }
      const base = `http://127.0.0.1:${addr.port}`;

      const [missionRes, syllabusRes, verifyTaskRes, trainerVerifyRes] = await Promise.all([
        fetch(`${base}/api/v1/missions/today`),
        fetch(`${base}/api/v1/aptitude/syllabus`),
        fetch(`${base}/api/v1/missions/tasks/00000000-0000-0000-0000-000000000001/verify`, {
          method: 'POST',
        }),
        fetch(`${base}/api/v1/trainer/questions/00000000-0000-0000-0000-000000000001/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ decision: 'APPROVE' }),
        }),
      ]);

      expect(missionRes.status).toBe(401);
      expect(syllabusRes.status).toBe(401);
      expect(verifyTaskRes.status).toBe(401);
      expect(trainerVerifyRes.status).toBe(401);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});
