import { makeMcq, type DifficultyLevel, type McqOptionSeed } from '../curriculum/types.ts';

export interface ShortcutCard {
  name: string;
  trick: string;
  whenToUse: string;
  workedExample: string;
  timeSaving: string;
  commonMistake: string;
}

export interface EnhancedFormula {
  title: string;
  expression: string;
  usageNotes: string;
  workedExample: string;
}

export interface EnhancedExample {
  title: string;
  difficulty: DifficultyLevel;
  problemStatement: string;
  givenInfo: string;
  formulaUsed: string;
  solutionSteps: string[];
  finalAnswer: string;
  methodExplanation: string;
  shortcutUsed: string;
}

export interface EnhancedQuestion {
  difficulty: DifficultyLevel;
  subtopicTag: string;
  prompt: string;
  options: McqOptionSeed[];
  explanation: string;
  formulaUsed: string;
  shortcutTip: string;
}

export interface EnhancedSubtopic {
  title: string;
  summary: string;
}

export interface EnhancedTopicContent {
  subjectCode:
    | 'QUANTITATIVE_APTITUDE'
    | 'LOGICAL_REASONING'
    | 'VERBAL_ABILITY'
    | 'DATA_INTERPRETATION'
    | 'ANALYTICAL_CRITICAL_REASONING'
    | 'NON_VERBAL_REASONING';
  topicName: string;
  slug: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  summary: string;
  introduction: string;
  prerequisites: string[];
  conceptExplanation: string;
  subtopics: EnhancedSubtopic[];
  formulas: EnhancedFormula[];
  shortcutCards: ShortcutCard[];
  shortcuts: string[];
  commonMistakes: string[];
  revisionRecommendations: string;
  examples: EnhancedExample[];
  questions: EnhancedQuestion[];
  /** True when the topic already has 20 validated SVG visual questions in VISUAL_BANK_V1. */
  hasVisualQuestionBank?: boolean;
}

const BANNED_PLACEHOLDER_PATTERNS = [
  'identify the core variables',
  'apply the primary rule or structural invariant',
  'verify the baseline condition',
  'confirm the invariant',
  'verified baseline condition satisfied',
  'invariant verified in two steps',
  'which strategy is most reliable when starting a',
  'when a .* problem introduces two competing conditions',
  'why do advanced .* questions frequently include subtle boundary traps',
  'wait:',
  "let's check",
  'let’s check',
  "let's fix",
  'let’s fix',
  "let's write",
  'let’s write',
  "let's make",
  'let’s make',
  "let's use",
  'let’s use',
];

export interface TopicValidationIssue {
  slug: string;
  topicName: string;
  severity: 'ERROR' | 'WARNING';
  field: string;
  message: string;
}

export interface TopicValidationResult {
  valid: boolean;
  issues: TopicValidationIssue[];
  counts: {
    examples: number;
    easyExamples: number;
    mediumExamples: number;
    hardExamples: number;
    shortcuts: number;
    formulas: number;
    subtopics: number;
    questions: number;
    easyQ: number;
    mediumQ: number;
    hardQ: number;
  };
}

export function validateEnhancedTopic(topic: EnhancedTopicContent): TopicValidationResult {
  const issues: TopicValidationIssue[] = [];
  const push = (severity: 'ERROR' | 'WARNING', field: string, message: string) => {
    issues.push({ slug: topic.slug, topicName: topic.topicName, severity, field, message });
  };

  const checkPlaceholder = (field: string, text: string) => {
    const low = text.toLowerCase();
    for (const pat of BANNED_PLACEHOLDER_PATTERNS) {
      if (pat.includes('.*')) {
        if (new RegExp(pat, 'i').test(text)) {
          push('ERROR', field, `Generic placeholder detected matching "${pat}".`);
        }
      } else if (low.includes(pat)) {
        push('ERROR', field, `Placeholder or draft wording detected: "${pat}".`);
      }
    }
  };

  if (topic.introduction.trim().length < 40) {
    push('ERROR', 'introduction', 'Introduction must be at least 40 characters.');
  }
  if (topic.conceptExplanation.trim().length < 80) {
    push('ERROR', 'conceptExplanation', 'Concept explanation must be at least 80 characters.');
  }
  if (topic.subtopics.length < 3) {
    push('ERROR', 'subtopics', `Expected >= 3 subtopics, found ${topic.subtopics.length}.`);
  }
  if (topic.formulas.length < 2) {
    push('ERROR', 'formulas', `Expected >= 2 formulas/rules, found ${topic.formulas.length}.`);
  }
  for (const f of topic.formulas) {
    if (!f.expression.trim() || !f.usageNotes.trim() || !f.workedExample.trim()) {
      push('ERROR', 'formulas', `Formula "${f.title}" is missing expression, notes, or worked example.`);
    }
  }
  if (topic.shortcutCards.length < 2) {
    push('ERROR', 'shortcutCards', `Expected >= 2 structured shortcut cards, found ${topic.shortcutCards.length}.`);
  }
  if (topic.commonMistakes.length < 2) {
    push('ERROR', 'commonMistakes', `Expected >= 2 common mistakes, found ${topic.commonMistakes.length}.`);
  }

  const easyEx = topic.examples.filter((e) => e.difficulty === 'EASY').length;
  const medEx = topic.examples.filter((e) => e.difficulty === 'MEDIUM').length;
  const hardEx = topic.examples.filter((e) => e.difficulty === 'HARD').length;
  if (easyEx < 1 || medEx < 1 || hardEx < 1) {
    push(
      'ERROR',
      'examples',
      `Solved examples must include EASY (${easyEx}), MEDIUM (${medEx}), and HARD (${hardEx}).`,
    );
  }
  for (const ex of topic.examples) {
    checkPlaceholder(`example:${ex.title}`, `${ex.problemStatement} ${ex.solutionSteps.join(' ')} ${ex.finalAnswer}`);
    if (ex.solutionSteps.length < 2) {
      push('ERROR', `example:${ex.title}`, 'Solved example must have at least 2 solution steps.');
    }
  }

  const easyQ = topic.questions.filter((q) => q.difficulty === 'EASY').length;
  const medQ = topic.questions.filter((q) => q.difficulty === 'MEDIUM').length;
  const hardQ = topic.questions.filter((q) => q.difficulty === 'HARD').length;

  // Non-verbal topics have 20 SVG visual questions already stored in VISUAL_BANK_V1
  const minEasy = topic.hasVisualQuestionBank ? 0 : 5;
  const minMed = topic.hasVisualQuestionBank ? 0 : 5;
  const minHard = topic.hasVisualQuestionBank ? 0 : 5;

  if (easyQ < minEasy || medQ < minMed || hardQ < minHard) {
    push(
      'ERROR',
      'questions',
      `Expected >= ${minEasy}E/${minMed}M/${minHard}H questions, found ${easyQ}E/${medQ}M/${hardQ}H.`,
    );
  }

  const promptSeen = new Set<string>();
  for (const q of topic.questions) {
    const key = q.prompt.trim().toLowerCase().replace(/\s+/g, ' ');
    if (promptSeen.has(key)) {
      push('ERROR', 'questions', `Duplicate question prompt: "${q.prompt.slice(0, 60)}"`);
    }
    promptSeen.add(key);

    checkPlaceholder('question', `${q.prompt} ${q.explanation}`);

    if (q.options.length !== 4) {
      push('ERROR', 'questions', `Question must have 4 options: "${q.prompt.slice(0, 50)}"`);
    }
    const correctCount = q.options.filter((o) => o.isCorrect).length;
    if (correctCount !== 1) {
      push('ERROR', 'questions', `Question must have exactly 1 correct option (got ${correctCount}).`);
    }
    const optTexts = new Set(q.options.map((o) => o.text.trim().toLowerCase()));
    if (optTexts.size !== 4) {
      push('ERROR', 'questions', `Duplicate option text in: "${q.prompt.slice(0, 50)}"`);
    }
    if (q.explanation.trim().length < 20) {
      push('WARNING', 'questions', `Short explanation (<20 chars) in: "${q.prompt.slice(0, 50)}"`);
    }
  }

  return {
    valid: !issues.some((i) => i.severity === 'ERROR'),
    issues,
    counts: {
      examples: topic.examples.length,
      easyExamples: easyEx,
      mediumExamples: medEx,
      hardExamples: hardEx,
      shortcuts: topic.shortcutCards.length,
      formulas: topic.formulas.length,
      subtopics: topic.subtopics.length,
      questions: topic.questions.length,
      easyQ,
      mediumQ: medQ,
      hardQ,
    },
  };
}

export type QTuple5 = [
  subtopicTag: string,
  prompt: string,
  correct: string,
  distractors: [string, string, string],
  explanation: string,
  formulaUsed: string,
  shortcutTip: string,
];

export function buildEnhancedQuestions(
  easy: QTuple5[],
  med: QTuple5[],
  hard: QTuple5[],
): EnhancedQuestion[] {
  const convert = (items: QTuple5[], diff: DifficultyLevel): EnhancedQuestion[] =>
    items.map((item, idx) => {
      const base = makeMcq(diff, item[0], item[1], item[2], item[3], item[4], idx);
      return {
        ...base,
        formulaUsed: item[5],
        shortcutTip: item[6],
      };
    });

  return [...convert(easy, 'EASY'), ...convert(med, 'MEDIUM'), ...convert(hard, 'HARD')];
}

export function slugifyTopic(subjectCode: string, topicName: string): string {
  const prefix = subjectCode.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const body = topicName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `${prefix}--${body}`;
}
