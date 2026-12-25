import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  NUMBER_SYSTEM_GUIDE,
  getCurriculumCompletionReport,
  getSanitizedBeginnerGuide,
  validateBeginnerChapter,
} from '../src/db/beginnerCurriculum/index.ts';

function trailingZeroes(n: number): number {
  let count = 0;
  let d = 5;
  while (d <= n) {
    count += Math.floor(n / d);
    d *= 5;
  }
  return count;
}

function countPositiveDivisors(n: number): { total: number; odd: number; even: number } {
  let total = 0;
  let odd = 0;
  let even = 0;
  for (let i = 1; i <= n; i++) {
    if (n % i === 0) {
      total += 1;
      if (i % 2 === 0) even += 1;
      else odd += 1;
    }
  }
  return { total, odd, even };
}

function modPow(base: bigint, exp: bigint, mod: bigint): number {
  let res = 1n;
  let b = base % mod;
  let e = exp;
  while (e > 0n) {
    if (e % 2n === 1n) res = (res * b) % mod;
    b = (b * b) % mod;
    e /= 2n;
  }
  return Number(res);
}

describe('Beginner-Friendly Teaching Transformation — Pilot Number System', () => {
  it('passes all 9 quality validation dimensions with zero errors and zero warnings', () => {
    const report = validateBeginnerChapter(NUMBER_SYSTEM_GUIDE);
    expect(report.errors).toEqual([]);
    expect(report.warnings).toEqual([]);
    expect(report.passed).toBe(true);
    expect(report.counts.prerequisites).toBeGreaterThanOrEqual(5);
    expect(report.counts.concepts).toBeGreaterThanOrEqual(5);
    expect(report.counts.formulas).toBeGreaterThanOrEqual(4);
    expect(report.counts.workedExamples).toBeGreaterThanOrEqual(5);
    expect(report.counts.commonMistakes).toBeGreaterThanOrEqual(5);
    expect(report.counts.guidedPractice).toBeGreaterThanOrEqual(5);
    expect(report.counts.understandingCheck).toBeGreaterThanOrEqual(5);
  });

  it('verifies every key mathematical calculation in Number System programmatically', () => {
    // Trailing zeroes
    expect(trailingZeroes(5)).toBe(1);
    expect(trailingZeroes(10)).toBe(2);
    expect(trailingZeroes(20)).toBe(4);
    expect(trailingZeroes(25)).toBe(6);
    expect(trailingZeroes(50)).toBe(12);
    expect(trailingZeroes(60)).toBe(14);
    expect(trailingZeroes(75)).toBe(18);
    expect(trailingZeroes(140)).toBe(34);

    // Divisor counts
    expect(countPositiveDivisors(12).total).toBe(6);
    expect(countPositiveDivisors(36).total).toBe(9);
    expect(countPositiveDivisors(48).total).toBe(10);
    expect(countPositiveDivisors(72)).toEqual({ total: 12, odd: 3, even: 9 });
    expect(countPositiveDivisors(100).total).toBe(9);
    expect(countPositiveDivisors(120)).toEqual({ total: 16, odd: 4, even: 12 });
    expect(countPositiveDivisors(180)).toEqual({ total: 18, odd: 6, even: 12 });

    // Unit digits & remainders
    expect(modPow(2n, 19n, 10n)).toBe(8);
    expect(modPow(3n, 44n, 10n)).toBe(1);
    expect(modPow(7n, 25n, 10n)).toBe(7);
    expect((modPow(3n, 17n, 10n) * modPow(7n, 25n, 10n)) % 10).toBe(1);
    expect((10 + modPow(7n, 95n, 10n) - modPow(3n, 58n, 10n)) % 10).toBe(4);

    expect((17 * 23) % 5).toBe(1);
    expect((29 * 31) % 7).toBe(3);
    expect(modPow(19n, 100n, 20n)).toBe(1);
    expect(modPow(14n, 15n, 15n)).toBe(14);
    expect(modPow(2n, 33n, 9n)).toBe(8);

    // Verify guided practice & understanding check options match verified math answers
    const gp = Object.fromEntries(NUMBER_SYSTEM_GUIDE.guidedPractice.map((q) => [q.id, q.correctOptionLabel]));
    expect(gp['gp-1-zeroes-75']).toBe('C'); // 18
    expect(gp['gp-2-unit-2pow19']).toBe('D'); // 8
    expect(gp['gp-3-factors-48']).toBe('C'); // 10
    expect(gp['gp-4-unit-product']).toBe('A'); // 1
    expect(gp['gp-5-remainder-neg']).toBe('B'); // 1

    const uc = Object.fromEntries(
      NUMBER_SYSTEM_GUIDE.understandingCheck.map((q) => [q.id, q.correctOptionLabel]),
    );
    expect(uc['uc-1-conceptual-1']).toBe('C');
    expect(uc['uc-2-conceptual-zeroes']).toBe('B');
    expect(uc['uc-3-simple-divisors']).toBe('C'); // 9
    expect(uc['uc-4-simple-unit']).toBe('A'); // 1
    expect(uc['uc-5-independent-rem']).toBe('D'); // 14
  });

  it('strictly strips answer keys and explanations before sending to the client', () => {
    const sanitized = getSanitizedBeginnerGuide('quantitative-aptitude--number-system');
    expect(sanitized).not.toBeNull();
    for (const gp of sanitized!.guidedPractice) {
      expect('correctOptionLabel' in gp).toBe(false);
      expect('explanation' in gp).toBe(false);
      expect(gp.hints.hint1Concept.length).toBeGreaterThan(10);
      expect(gp.hints.hint2Approach.length).toBeGreaterThan(10);
      expect(gp.hints.hint3FirstStep.length).toBeGreaterThan(10);
    }
    for (const uc of sanitized!.understandingCheck) {
      expect('correctOptionLabel' in uc).toBe(false);
      expect('explanation' in uc).toBe(false);
    }
    expect(getSanitizedBeginnerGuide('non-existent-topic')).toBeNull();
  });

  it('tracks completion status across all 106 aptitude topics', () => {
    const summary = getCurriculumCompletionReport();
    expect(summary.totalTopics).toBe(106);
    expect(summary.byStatus.PILOT_READY).toBe(1);
    expect(summary.byStatus.AUDITED).toBe(105);
    expect(summary.pilotReadySlugs).toEqual(['quantitative-aptitude--number-system']);
  });

  it('protects guided-check and understanding-check routes behind auth & role guards and sanitizes GET payload', () => {
    const routesSrc = readFileSync('src/server/routes/v1/aptitudeRoutes.ts', 'utf8');
    expect(routesSrc).toContain("router.use(requireAuth, requireRole('STUDENT'));");
    expect(routesSrc).toContain("router.post('/topics/:topicId/guided-check'");
    expect(routesSrc).toContain("router.post('/topics/:topicId/understanding-check'");
    expect(routesSrc).toContain('beginnerGuide: getSanitizedBeginnerGuide(topic.slug)');
    expect(routesSrc).toContain('officialVerifiedContent: false');
    expect(routesSrc).not.toContain('beginnerGuide: getBeginnerChapterBySlug(topic.slug)');
  });
});
