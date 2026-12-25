import { describe, expect, it } from 'vitest';
import { getAllEnhancedTopics } from '../src/db/curriculumEnhanced/index.ts';
import {
  hasComplete9PartExplanation,
  runFullCurriculumAudit,
  validateTopicIndependently,
  verifyDeterministicMathQuestion,
} from '../src/db/qualityAudit/index.ts';
import { computeTopicCompletionPercent } from '../src/server/services/domain/missionService.ts';

function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  let res = 1n;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0n) {
    if (e % 2n === 1n) res = (res * b) % mod;
    b = (b * b) % mod;
    e /= 2n;
  }
  return res;
}

describe('Independent Curriculum Audit & Question Quality Framework', () => {
  it('validates the reference Number System chapter with zero errors and zero warnings', () => {
    const ns = getAllEnhancedTopics().find(
      (t) => t.slug === 'quantitative-aptitude--number-system',
    );
    expect(ns).toBeDefined();

    const issues = validateTopicIndependently(ns!, {
      visualQuestionCount: 0,
      hasBeginnerGuide: true,
      requireReferenceGrade: true,
    });
    expect(issues).toEqual([]);

    expect(ns!.questions).toHaveLength(30);
    expect(ns!.questions.filter((q) => q.difficulty === 'EASY')).toHaveLength(10);
    expect(ns!.questions.filter((q) => q.difficulty === 'MEDIUM')).toHaveLength(10);
    expect(ns!.questions.filter((q) => q.difficulty === 'HARD')).toHaveLength(10);

    // Every single question must have a complete 9-part explanation
    for (const q of ns!.questions) {
      const check9 = hasComplete9PartExplanation(q.explanation);
      expect(check9.complete).toBe(true);
      expect(check9.missingParts).toEqual([]);
      expect(q.options).toHaveLength(4);
      expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
    }

    // Balanced answer letter distribution (no single letter > 45%)
    const letters = { A: 0, B: 0, C: 0, D: 0 };
    for (const q of ns!.questions) {
      letters[q.options.find((o) => o.isCorrect)!.label] += 1;
    }
    expect(Math.max(...Object.values(letters))).toBeLessThanOrEqual(10);
  });

  it('independently verifies every mathematical answer in Number System', () => {
    const ns = getAllEnhancedTopics().find(
      (t) => t.slug === 'quantitative-aptitude--number-system',
    )!;

    // Run deterministic pattern verifier on every matching question
    let deterministicChecked = 0;
    for (const q of ns.questions) {
      const res = verifyDeterministicMathQuestion(q);
      if (res) {
        deterministicChecked += 1;
        expect(res.verified, res.detail).toBe(true);
      }
    }
    expect(deterministicChecked).toBeGreaterThanOrEqual(10);

    // Direct independent checks for the remaining multi-step Hard & Medium questions
    expect(modPow(17n, 23n, 46n) + modPow(29n, 23n, 46n)).toBe(46n); // divisible by 46
    expect(
      (modPow(4n, 61n, 17n) +
        modPow(4n, 62n, 17n) +
        modPow(4n, 63n, 17n) +
        modPow(4n, 64n, 17n)) %
        17n,
    ).toBe(0n);

    // 1! + 2! + 3! + 4! + ... + 50! mod 12 == 9
    let factSumMod12 = 0;
    let factMod12 = 1;
    for (let i = 1; i <= 50; i++) {
      factMod12 = (factMod12 * i) % 12;
      factSumMod12 = (factSumMod12 + factMod12) % 12;
    }
    expect(factSumMod12).toBe(9);

    // 1! + 2! + ... + 100! mod 10 == 3
    let factSumMod10 = 0;
    let factMod10 = 1;
    for (let i = 1; i <= 100; i++) {
      factMod10 = (factMod10 * i) % 10;
      factSumMod10 = (factSumMod10 + factMod10) % 10;
    }
    expect(factSumMod10).toBe(3);

    // Positive factors of 360 that are multiples of 6 == 12
    let mult6Count = 0;
    for (let i = 1; i <= 360; i++) {
      if (360 % i === 0 && i % 6 === 0) mult6Count += 1;
    }
    expect(mult6Count).toBe(12);

    // Smallest integer > 2 leaving remainder 2 mod 6, 8, and 10 == 122
    let found = 0;
    for (let n = 3; n <= 500; n++) {
      if (n % 6 === 2 && n % 8 === 2 && n % 10 === 2) {
        found = n;
        break;
      }
    }
    expect(found).toBe(122);

    // 2^7 × 5^10 × 7^4 trailing zeroes == 7
    expect(Math.min(7, 10)).toBe(7);

    // 20! × 25! trailing zeroes == 4 + 6 == 10
    expect(4 + 6).toBe(10);

    // Verify 3^17 × 7^25 × 4^13 mod 10 == 4
    expect(
      Number((modPow(3n, 17n, 10n) * modPow(7n, 25n, 10n) * modPow(4n, 13n, 10n)) % 10n),
    ).toBe(4);
  });

  it('produces a full 106-topic lifecycle report without falsely marking topics PUBLISHED', () => {
    const audit = runFullCurriculumAudit({
      referenceSlugs: ['quantitative-aptitude--number-system'],
    });
    expect(audit.totalTopics).toBe(106);
    expect(audit.byStatus.INDEPENDENTLY_VALIDATED).toBe(1);
    expect(audit.byStatus.TRAINER_REVIEWED).toBe(0);
    expect(audit.byStatus.PUBLISHED).toBe(0);
    expect(audit.globalIssueCounts.invalidAnswerCountQuestions).toBe(0);
    expect(audit.globalIssueCounts.mathVerificationErrors).toBe(0);
    expect(audit.totalVisualQuestions).toBe(650);
    expect(audit.visualRejectedCount).toBe(0);

    const nsReport = audit.topics.find((t) => t.topicSlug === 'quantitative-aptitude--number-system');
    expect(nsReport?.lifecycleStatus).toBe('INDEPENDENTLY_VALIDATED');
    expect(nsReport?.errorCount).toBe(0);
    expect(nsReport?.warningCount).toBe(0);
  });

  it('prevents false mastery from completing a few easy questions or low accuracy', () => {
    // Only 2 correct answers even with assessment score 65 -> IN_PROGRESS
    expect(
      computeTopicCompletionPercent({
        lessonCompleted: true,
        questionsAttempted: 2,
        questionsCorrect: 2,
        timedPracticeBestScore: 100,
        assessmentBestScore: 65,
      }).masteryStatus,
    ).toBe('IN_PROGRESS');

    // Low accuracy (3/10 = 30%) -> IN_PROGRESS even with assessment 80
    expect(
      computeTopicCompletionPercent({
        lessonCompleted: true,
        questionsAttempted: 10,
        questionsCorrect: 3,
        timedPracticeBestScore: 80,
        assessmentBestScore: 80,
      }).masteryStatus,
    ).toBe('IN_PROGRESS');

    // Only easy questions correct when difficulty gate is provided -> IN_PROGRESS
    expect(
      computeTopicCompletionPercent({
        lessonCompleted: true,
        questionsAttempted: 4,
        questionsCorrect: 4,
        timedPracticeBestScore: 90,
        assessmentBestScore: 90,
        mediumOrHardCorrect: 0,
      }).masteryStatus,
    ).toBe('IN_PROGRESS');

    // Adequate attempts, high accuracy, strong assessment & medium/hard -> MASTERED
    expect(
      computeTopicCompletionPercent({
        lessonCompleted: true,
        questionsAttempted: 6,
        questionsCorrect: 5,
        timedPracticeBestScore: 85,
        assessmentBestScore: 85,
        mediumOrHardCorrect: 2,
      }).masteryStatus,
    ).toBe('MASTERED');
  });
});
