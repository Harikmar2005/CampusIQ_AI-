export type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD';

export interface McqOptionSeed {
  label: 'A' | 'B' | 'C' | 'D';
  text: string;
  isCorrect: boolean;
}

export interface CurriculumQuestionSeed {
  difficulty: DifficultyLevel;
  subtopicTag: string;
  prompt: string;
  options: McqOptionSeed[];
  explanation: string;
}

export interface CurriculumFormulaSeed {
  title: string;
  expression: string;
  usageNotes: string;
}

export interface CurriculumExampleSeed {
  title: string;
  problemStatement: string;
  solutionSteps: string[];
  finalAnswer: string;
  difficulty: DifficultyLevel;
}

export interface CurriculumSubtopicSeed {
  title: string;
  summary: string;
}

export interface TopicCurriculumContent {
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  summary: string;
  introduction: string;
  prerequisites: string[];
  conceptExplanation: string;
  subtopics: CurriculumSubtopicSeed[];
  formulas: CurriculumFormulaSeed[];
  shortcuts: string[];
  commonMistakes: string[];
  revisionRecommendations: string;
  examples: CurriculumExampleSeed[];
  questions: CurriculumQuestionSeed[];
}

const LABELS: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];

/**
 * Deterministic verified MCQ builder.
 * Validates uniqueness of all 4 options and ensures exactly one option is marked correct,
 * while rotating the correct option index across A/B/C/D deterministically.
 */
export function makeMcq(
  difficulty: DifficultyLevel,
  subtopicTag: string,
  prompt: string,
  correctText: string,
  distractors: [string, string, string],
  explanation: string,
  seedIndex: number,
): CurriculumQuestionSeed {
  const cleanPrompt = prompt.trim();
  const cleanCorrect = correctText.trim();
  const cleanDistractors = distractors.map((d) => d.trim());
  const allTexts = [cleanCorrect, ...cleanDistractors];

  if (allTexts.some((t) => t.length === 0)) {
    throw new Error(`Empty option detected for prompt: ${cleanPrompt}`);
  }
  const uniqueSet = new Set(allTexts.map((t) => t.toLowerCase()));
  if (uniqueSet.size !== 4) {
    throw new Error(
      `Duplicate option text detected in [${allTexts.join(' | ')}] for prompt: ${cleanPrompt}`,
    );
  }

  const targetIdx = ((seedIndex % 4) + 4) % 4;
  const ordered = new Array<{ text: string; isCorrect: boolean }>(4);
  ordered[targetIdx] = { text: cleanCorrect, isCorrect: true };

  let dCursor = 0;
  for (let i = 0; i < 4; i++) {
    if (i !== targetIdx) {
      ordered[i] = { text: cleanDistractors[dCursor++], isCorrect: false };
    }
  }

  return {
    difficulty,
    subtopicTag: subtopicTag.trim(),
    prompt: cleanPrompt,
    options: ordered.map((item, idx) => ({
      label: LABELS[idx],
      text: item.text,
      isCorrect: item.isCorrect,
    })),
    explanation: explanation.trim(),
  };
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

export function nCr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  const k = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - k + i)) / i;
  }
  return Math.round(res);
}

export function nPr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  let res = 1;
  for (let i = 0; i < r; i++) {
    res *= n - i;
  }
  return res;
}

export function formatFraction(num: number, den: number): string {
  const g = gcd(num, den);
  const n = num / g;
  const d = den / g;
  return d === 1 ? `${n}` : `${n}/${d}`;
}

export function round2(val: number): string {
  return Number.isInteger(val) ? `${val}` : Number(val.toFixed(2)).toString();
}
