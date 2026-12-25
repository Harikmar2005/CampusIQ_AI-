import type { EnhancedQuestion, EnhancedTopicContent } from '../curriculumEnhanced/types.ts';
import type { QualityIssue } from './types.ts';

const PLACEHOLDER_REGEX =
  /\b(lorem ipsum|todo|tbd|coming soon|insert example|placeholder|sample text|which strategy is most reliable when starting a|subtle boundary traps|two competing conditions)\b/i;

const ASSUMPTIVE_REGEX =
  /\b(obviously|trivially|clearly it follows|as everyone knows|left as an exercise)\b/i;

export function normalizeText(raw: string): string {
  return String(raw ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function normalizeOptionText(raw: string): string {
  return String(raw ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9<>=≤≥≠%+\-−/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function promptSkeleton(raw: string): string {
  return String(raw ?? '')
    .toLowerCase()
    .replace(/\b\d+(\.\d+)?\b/g, '#')
    .replace(/[^a-z#\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function modPow(base: bigint, exp: bigint, mod: bigint): number {
  if (mod === 1n) return 0;
  let result = 1n;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0n) {
    if (e % 2n === 1n) result = (result * b) % mod;
    b = (b * b) % mod;
    e /= 2n;
  }
  return Number(result);
}

function countTrailingZeroes(n: number): number {
  let tz = 0;
  for (let p = 5; p <= n; p *= 5) tz += Math.floor(n / p);
  return tz;
}

function countDivisors(n: number): { total: number; odd: number; even: number } {
  let total = 0;
  let odd = 0;
  let even = 0;
  for (let i = 1; i * i <= n; i++) {
    if (n % i === 0) {
      const pair = n / i;
      const vals = pair === i ? [i] : [i, pair];
      for (const v of vals) {
        total++;
        if (v % 2 === 0) even++;
        else odd++;
      }
    }
  }
  return { total, odd, even };
}

function sumOfDivisors(n: number): number {
  let sum = 0;
  for (let i = 1; i * i <= n; i++) {
    if (n % i === 0) {
      sum += i;
      if (n / i !== i) sum += n / i;
    }
  }
  return sum;
}

/**
 * Deterministic mathematical verifier for common aptitude question patterns.
 * Returns null if the question does not match a deterministic pattern,
 * or { verified: boolean, expectedAnswer: string, detail: string } if it does.
 */
export function verifyDeterministicMathQuestion(
  q: EnhancedQuestion,
): { verified: boolean; expectedAnswer: string; detail: string } | null {
  const prompt = q.prompt.trim();
  if (/compare quantity i and quantity ii/i.test(prompt)) {
    return null;
  }
  const correctOpt = q.options.find((o) => o.isCorrect);
  if (!correctOpt) {
    return { verified: false, expectedAnswer: '(none)', detail: 'Missing correct option flag.' };
  }
  const ansText = correctOpt.text.trim();
  const ansNumMatch = ansText.match(/^-?\d+(\.\d+)?/);
  const ansNum = ansNumMatch ? Number(ansNumMatch[0]) : NaN;

  // 1a. Trailing zeroes in product of two factorials (a! × b!)
  const tzProdMatch = prompt.match(/trailing zeroes.*?\b(\d+)\s*!\s*[×*]\s*(\d+)\s*!/i);
  if (tzProdMatch) {
    const a = Number(tzProdMatch[1]);
    const b = Number(tzProdMatch[2]);
    if (Number.isInteger(a) && Number.isInteger(b) && a <= 100000 && b <= 100000) {
      const expected = countTrailingZeroes(a) + countTrailingZeroes(b);
      return {
        verified: ansNum === expected,
        expectedAnswer: String(expected),
        detail: `Expected trailing zeroes of (${a}! × ${b}!) = ${expected}, found "${ansText}".`,
      };
    }
  }

  // 1b. Trailing zeroes in single n!
  const tzMatch = prompt.match(/trailing zeroes.*?\b(\d+)\s*!/i);
  if (tzMatch && !/\d+\s*!\s*[×*+\-]\s*\d+\s*!/.test(prompt)) {
    const n = Number(tzMatch[1]);
    if (Number.isInteger(n) && n >= 0 && n <= 100000) {
      const expected = countTrailingZeroes(n);
      return {
        verified: ansNum === expected,
        expectedAnswer: String(expected),
        detail: `Expected trailing zeroes of ${n}! = ${expected}, found "${ansText}".`,
      };
    }
  }

  // 2. Unit digit of a^e (single power)
  const unitSingle = prompt.match(/^what is the unit digit of (\d+)\^(\d+)\??$/i);
  if (unitSingle) {
    const b = BigInt(unitSingle[1]);
    const e = BigInt(unitSingle[2]);
    const expected = modPow(b, e, 10n);
    return {
      verified: ansNum === expected,
      expectedAnswer: String(expected),
      detail: `Expected unit digit of ${b}^${e} = ${expected}, found "${ansText}".`,
    };
  }

  // 3. Unit digit of a^ea + b^eb
  const unitSum = prompt.match(/unit digit of (\d+)\^(\d+)\s*\+\s*(\d+)\^(\d+)/i);
  if (unitSum) {
    const a = modPow(BigInt(unitSum[1]), BigInt(unitSum[2]), 10n);
    const b = modPow(BigInt(unitSum[3]), BigInt(unitSum[4]), 10n);
    const expected = (a + b) % 10;
    return {
      verified: ansNum === expected,
      expectedAnswer: String(expected),
      detail: `Expected unit digit of ${unitSum[1]}^${unitSum[2]} + ${unitSum[3]}^${unitSum[4]} = ${expected}, found "${ansText}".`,
    };
  }

  // 4. Unit digit of a^ea - b^eb
  const unitDiff = prompt.match(/unit digit of \(?(\d+)\^(\d+)\s*[−-]\s*(\d+)\^(\d+)\)?/i);
  if (unitDiff) {
    const a = modPow(BigInt(unitDiff[1]), BigInt(unitDiff[2]), 10n);
    const b = modPow(BigInt(unitDiff[3]), BigInt(unitDiff[4]), 10n);
    const expected = (10 + a - b) % 10;
    return {
      verified: ansNum === expected,
      expectedAnswer: String(expected),
      detail: `Expected unit digit of ${unitDiff[1]}^${unitDiff[2]} - ${unitDiff[3]}^${unitDiff[4]} = ${expected}, found "${ansText}".`,
    };
  }

  // 5. Unit digit of a^ea × b^eb
  const unitProd = prompt.match(/unit digit of \(?(\d+)\^(\d+)\s*[×*]\s*(\d+)\^(\d+)\)?/i);
  if (unitProd) {
    const a = modPow(BigInt(unitProd[1]), BigInt(unitProd[2]), 10n);
    const b = modPow(BigInt(unitProd[3]), BigInt(unitProd[4]), 10n);
    const expected = (a * b) % 10;
    return {
      verified: ansNum === expected,
      expectedAnswer: String(expected),
      detail: `Expected unit digit of ${unitProd[1]}^${unitProd[2]} × ${unitProd[3]}^${unitProd[4]} = ${expected}, found "${ansText}".`,
    };
  }

  // 6a. Positive divisors of N that are multiples of k
  const divMultMatch = prompt.match(/how many positive (?:divisors|factors) of (\d+) are (?:exact )?multiples of (\d+)/i);
  if (divMultMatch) {
    const n = Number(divMultMatch[1]);
    const k = Number(divMultMatch[2]);
    if (Number.isInteger(n) && Number.isInteger(k) && k > 0 && n <= 1_000_000) {
      const expected = n % k === 0 ? countDivisors(n / k).total : 0;
      return {
        verified: ansNum === expected,
        expectedAnswer: String(expected),
        detail: `Expected factors of ${n} that are multiples of ${k} = ${expected}, found "${ansText}".`,
      };
    }
  }

  // 6b. Total / even / odd positive divisors of N
  const divMatch = prompt.match(/how many (positive|even|odd)(?: positive)? (?:divisors|factors).*?\b(\d+)\b/i);
  if (divMatch && !/multiples of/i.test(prompt)) {
    const kind = divMatch[1].toLowerCase();
    const n = Number(divMatch[2]);
    if (Number.isInteger(n) && n >= 1 && n <= 1_000_000) {
      const counts = countDivisors(n);
      const expected = kind === 'even' ? counts.even : kind === 'odd' ? counts.odd : counts.total;
      return {
        verified: ansNum === expected,
        expectedAnswer: String(expected),
        detail: `Expected ${kind} divisors of ${n} = ${expected}, found "${ansText}".`,
      };
    }
  }

  // 7. Sum of all positive divisors of N
  const sumDivMatch = prompt.match(/sum of (?:all )?positive (?:divisors|factors) of (\d+)/i);
  if (sumDivMatch) {
    const n = Number(sumDivMatch[1]);
    if (Number.isInteger(n) && n >= 1 && n <= 100_000) {
      const expected = sumOfDivisors(n);
      return {
        verified: ansNum === expected,
        expectedAnswer: String(expected),
        detail: `Expected sum of divisors of ${n} = ${expected}, found "${ansText}".`,
      };
    }
  }

  // 8. Remainder of base^exp divided by div
  const modMatch = prompt.match(/remainder when (\d+)\^(\d+) is divided by (\d+)/i);
  if (modMatch) {
    const b = BigInt(modMatch[1]);
    const e = BigInt(modMatch[2]);
    const d = BigInt(modMatch[3]);
    if (d > 1n) {
      const expected = modPow(b, e, d);
      return {
        verified: ansNum === expected,
        expectedAnswer: String(expected),
        detail: `Expected ${b}^${e} mod ${d} = ${expected}, found "${ansText}".`,
      };
    }
  }

  // 9. Remainder of (a × b) divided by d
  const modProd = prompt.match(/remainder when \(?(\d+)\s*[×*]\s*(\d+)\)? is divided by (\d+)/i);
  if (modProd) {
    const expected = (Number(modProd[1]) * Number(modProd[2])) % Number(modProd[3]);
    return {
      verified: ansNum === expected,
      expectedAnswer: String(expected),
      detail: `Expected (${modProd[1]} × ${modProd[2]}) mod ${modProd[3]} = ${expected}, found "${ansText}".`,
    };
  }

  // 10. Remainder of (a + b) divided by d
  const modAdd = prompt.match(/remainder when \(?(\d+)\s*\+\s*(\d+)\)? is divided by (\d+)/i);
  if (modAdd) {
    const expected = (Number(modAdd[1]) + Number(modAdd[2])) % Number(modAdd[3]);
    return {
      verified: ansNum === expected,
      expectedAnswer: String(expected),
      detail: `Expected (${modAdd[1]} + ${modAdd[2]}) mod ${modAdd[3]} = ${expected}, found "${ansText}".`,
    };
  }

  return null;
}

/**
 * Checks whether an explanation covers the core elements expected by the 9-part quality rubric.
 */
export function hasComplete9PartExplanation(explanation: string): {
  complete: boolean;
  missingParts: string[];
} {
  const lower = explanation.toLowerCase();
  const checks: Array<[string, RegExp]> = [
    ['what is asked', /what is asked:|asks for|find /],
    ['given info', /given:|given information/],
    ['concept', /concept:|rule:|theorem:|formula:|using /],
    ['why this method', /why this method:|because |appropriate|instead of /],
    ['steps', /steps:|\(1\)|step 1|→|=/],
    ['verification', /verify:|check:|cross-check|confirm/],
    ['correct option', /correct option:|therefore|so the answer|exact match/],
    ['distractor reasoning', /other options|distractor|incorrect options|wrong/],
  ];

  const missingParts = checks.filter(([, re]) => !re.test(lower)).map(([name]) => name);
  return {
    complete: missingParts.length === 0 && explanation.trim().length >= 160,
    missingParts,
  };
}

/**
 * Independent validator for a single topic across all quality dimensions.
 */
export function validateTopicIndependently(
  topic: EnhancedTopicContent,
  options?: {
    visualQuestionCount?: number;
    hasBeginnerGuide?: boolean;
    requireReferenceGrade?: boolean;
  },
): QualityIssue[] {
  const issues: QualityIssue[] = [];
  const visualCount = options?.visualQuestionCount ?? 0;
  const requireRef = Boolean(options?.requireReferenceGrade);

  // Beginner readability & prerequisite checks
  if (topic.prerequisites.length < 2) {
    issues.push({
      category: 'beginner_readability',
      severity: 'warning',
      topicSlug: topic.slug,
      message: `Only ${topic.prerequisites.length} prerequisite(s) listed; target at least 2–3.`,
    });
  }
  if (topic.conceptExplanation.trim().length < 250) {
    issues.push({
      category: 'beginner_readability',
      severity: 'warning',
      topicSlug: topic.slug,
      message: `Concept explanation is brief (${topic.conceptExplanation.trim().length} chars < 250).`,
    });
  }
  if (topic.commonMistakes.length < 5) {
    issues.push({
      category: 'beginner_readability',
      severity: 'warning',
      topicSlug: topic.slug,
      message: `Only ${topic.commonMistakes.length} common mistake(s); target at least 5.`,
    });
  }
  if (topic.examples.length < 5) {
    issues.push({
      category: 'beginner_readability',
      severity: 'warning',
      topicSlug: topic.slug,
      message: `Only ${topic.examples.length} worked example(s); target at least 5.`,
    });
  }
  if (PLACEHOLDER_REGEX.test(topic.conceptExplanation) || PLACEHOLDER_REGEX.test(topic.introduction)) {
    issues.push({
      category: 'topic_relevance',
      severity: 'error',
      topicSlug: topic.slug,
      message: 'Lesson introduction or concept explanation contains placeholder wording.',
    });
  }

  // Example-to-formula semantic relevance check (detects round-robin index mismatches!)
  for (const ex of topic.examples) {
    const fTitle = ex.formulaUsed.split(':')[0] ?? '';
    const fWords = fTitle
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((w) => w.length > 3 && !['formula', 'rule', 'theorem', 'method', 'core'].includes(w));
    const exText = `${ex.title} ${ex.problemStatement}`.toLowerCase();
    if (fWords.length > 0 && !fWords.some((w) => exText.includes(w))) {
      issues.push({
        category: 'example_formula_relevance',
        severity: 'warning',
        topicSlug: topic.slug,
        promptSnippet: ex.title,
        message: `Example "${ex.title}" links formula "${fTitle}", which may not match its topic.`,
      });
    }
  }

  // Difficulty distribution check
  const combined = topic.questions.length + visualCount;
  if (combined < 30) {
    issues.push({
      category: 'difficulty_distribution',
      severity: 'warning',
      topicSlug: topic.slug,
      message: `Combined question count is ${combined} (target 30: 10 Easy / 10 Medium / 10 Hard).`,
    });
  }

  if (topic.questions.length > 0) {
    const easy = topic.questions.filter((q) => q.difficulty === 'EASY').length;
    const med = topic.questions.filter((q) => q.difficulty === 'MEDIUM').length;
    const hard = topic.questions.filter((q) => q.difficulty === 'HARD').length;
    if (requireRef && (easy !== 10 || med !== 10 || hard !== 10)) {
      issues.push({
        category: 'difficulty_distribution',
        severity: 'error',
        topicSlug: topic.slug,
        message: `Reference chapter must have 10/10/10 difficulty balance (found ${easy}/${med}/${hard}).`,
      });
    }
  }

  const seenExact = new Set<string>();
  const skelCounts = new Map<string, number>();
  const letterCounts: Record<'A' | 'B' | 'C' | 'D', number> = { A: 0, B: 0, C: 0, D: 0 };

  topic.questions.forEach((q, idx) => {
    const snippet = q.prompt.slice(0, 72);

    // 1. Exact duplicates
    const normPrompt = normalizeText(q.prompt);
    if (seenExact.has(normPrompt)) {
      issues.push({
        category: 'duplication',
        severity: 'error',
        topicSlug: topic.slug,
        questionIndex: idx + 1,
        promptSnippet: snippet,
        message: 'Exact duplicate question prompt found within the same topic.',
      });
    }
    seenExact.add(normPrompt);

    // 2. Structural template count
    const sk = promptSkeleton(q.prompt);
    skelCounts.set(sk, (skelCounts.get(sk) ?? 0) + 1);

    // 3. Option count & uniqueness
    if (q.options.length !== 4) {
      issues.push({
        category: 'option_uniqueness',
        severity: 'error',
        topicSlug: topic.slug,
        questionIndex: idx + 1,
        promptSnippet: snippet,
        message: `Question has ${q.options.length} options instead of 4.`,
      });
    }
    const correctOpts = q.options.filter((o) => o.isCorrect);
    if (correctOpts.length !== 1) {
      issues.push({
        category: 'explanation_answer_consistency',
        severity: 'error',
        topicSlug: topic.slug,
        questionIndex: idx + 1,
        promptSnippet: snippet,
        message: `Expected exactly 1 correct option, found ${correctOpts.length}.`,
      });
    } else {
      letterCounts[correctOpts[0].label] += 1;
    }

    const optNormSet = new Set(q.options.map((o) => normalizeOptionText(o.text)));
    if (optNormSet.size < q.options.length) {
      issues.push({
        category: 'option_uniqueness',
        severity: 'error',
        topicSlug: topic.slug,
        questionIndex: idx + 1,
        promptSnippet: snippet,
        message: 'Duplicate answer option text detected.',
      });
    }

    // 4. Placeholder or assumptive phrasing
    if (PLACEHOLDER_REGEX.test(q.prompt) || PLACEHOLDER_REGEX.test(q.explanation)) {
      issues.push({
        category: 'topic_relevance',
        severity: 'error',
        topicSlug: topic.slug,
        questionIndex: idx + 1,
        promptSnippet: snippet,
        message: 'Question or explanation contains placeholder wording.',
      });
    }
    if (ASSUMPTIVE_REGEX.test(q.explanation)) {
      issues.push({
        category: 'beginner_readability',
        severity: 'warning',
        topicSlug: topic.slug,
        questionIndex: idx + 1,
        promptSnippet: snippet,
        message: 'Explanation uses assumptive phrasing that can confuse beginners.',
      });
    }

    // 5. Explanation completeness
    if (q.explanation.trim().length < 40) {
      issues.push({
        category: 'explanation_completeness',
        severity: 'warning',
        topicSlug: topic.slug,
        questionIndex: idx + 1,
        promptSnippet: snippet,
        message: `Explanation is very short (${q.explanation.trim().length} chars < 40).`,
      });
    }
    if (requireRef) {
      const check9 = hasComplete9PartExplanation(q.explanation);
      if (!check9.complete) {
        issues.push({
          category: 'explanation_completeness',
          severity: 'error',
          topicSlug: topic.slug,
          questionIndex: idx + 1,
          promptSnippet: snippet,
          message: `Reference explanation missing part(s): ${check9.missingParts.join(', ')}.`,
        });
      }
    }

    // 6. Deterministic math correctness verification
    const mathCheck = verifyDeterministicMathQuestion(q);
    if (mathCheck && !mathCheck.verified) {
      issues.push({
        category: 'mathematical_correctness',
        severity: 'error',
        topicSlug: topic.slug,
        questionIndex: idx + 1,
        promptSnippet: snippet,
        message: mathCheck.detail,
      });
    }
  });

  // Structural repetition warning/error
  const maxSkel = Math.max(0, ...Array.from(skelCounts.values()));
  if (maxSkel >= 5) {
    issues.push({
      category: 'duplication',
      severity: requireRef ? 'error' : 'warning',
      topicSlug: topic.slug,
      message: `${maxSkel} questions share the exact same sentence template (vary reasoning structures).`,
    });
  }

  // Repeated answer letter skew check
  if (topic.questions.length >= 10) {
    const maxLetterCount = Math.max(...Object.values(letterCounts));
    if (maxLetterCount / topic.questions.length > 0.45) {
      issues.push({
        category: 'distractor_quality',
        severity: 'warning',
        topicSlug: topic.slug,
        message: `Answer letter distribution is skewed (max single option ${maxLetterCount}/${topic.questions.length}).`,
      });
    }
  }

  return issues;
}
