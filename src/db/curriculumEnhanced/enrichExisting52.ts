import { QUANT_PART_1 } from '../curriculum/quantPart1.ts';
import { QUANT_PART_2 } from '../curriculum/quantPart2.ts';
import { QUANT_PART_3 } from '../curriculum/quantPart3.ts';
import { QUANT_PART_4 } from '../curriculum/quantPart4.ts';
import { QUANT_PART_5 } from '../curriculum/quantPart5.ts';
import { QUANT_PART_6 } from '../curriculum/quantPart6.ts';
import { LOGICAL_PART_1 } from '../curriculum/logicalPart1.ts';
import { LOGICAL_PART_2 } from '../curriculum/logicalPart2.ts';
import { DI_PART_1 } from '../curriculum/diPart1.ts';
import { DI_PART_2 } from '../curriculum/diPart2.ts';
import type { DifficultyLevel, TopicCurriculumContent } from '../curriculum/types.ts';
import {
  slugifyTopic,
  type EnhancedExample,
  type EnhancedFormula,
  type EnhancedQuestion,
  type EnhancedTopicContent,
  type ShortcutCard,
} from './types.ts';

function splitShortcutName(raw: string, fallbackIndex: number): { name: string; trick: string } {
  const colonIdx = raw.indexOf(':');
  if (colonIdx > 3 && colonIdx < 48) {
    return {
      name: raw.slice(0, colonIdx).trim(),
      trick: raw.slice(colonIdx + 1).trim(),
    };
  }
  const dashIdx = raw.indexOf('—');
  if (dashIdx > 3 && dashIdx < 48) {
    return {
      name: raw.slice(0, dashIdx).trim(),
      trick: raw.slice(dashIdx + 1).trim(),
    };
  }
  const words = raw.trim().split(/\s+/);
  const titleWords = words.slice(0, 3).join(' ').replace(/[.,;:]+$/, '');
  return {
    name: titleWords.length > 3 ? titleWords : `Speed Trick ${fallbackIndex + 1}`,
    trick: raw.trim(),
  };
}

function buildShortcutCards(
  topicName: string,
  subjectCode: EnhancedTopicContent['subjectCode'],
  content: TopicCurriculumContent,
): ShortcutCard[] {
  const defaultSaving =
    subjectCode === 'DATA_INTERPRETATION'
      ? 'Saves 25–45 seconds per data set'
      : subjectCode === 'LOGICAL_REASONING'
        ? 'Saves 20–35 seconds per puzzle'
        : 'Saves 15–30 seconds per question';

  return content.shortcuts.map((raw, idx) => {
    const { name, trick } = splitShortcutName(raw, idx);
    const matchingSub = content.subtopics[idx % content.subtopics.length];
    const matchingFormula = content.formulas[idx % content.formulas.length];
    const matchingQ =
      content.questions.find((q) => q.difficulty === (idx === 0 ? 'EASY' : 'MEDIUM')) ??
      content.questions[idx % content.questions.length];
    const correctOpt = matchingQ?.options.find((o) => o.isCorrect)?.text ?? '';
    const mistake =
      content.commonMistakes[idx % content.commonMistakes.length] ??
      `Verify units and boundary constraints before finalizing ${topicName}.`;

    return {
      name,
      trick,
      whenToUse: matchingSub
        ? `Best for ${matchingSub.title.toLowerCase()} problems in ${topicName}.`
        : `Ideal for timed ${topicName} questions requiring rapid estimation.`,
      workedExample: matchingQ
        ? `${matchingQ.prompt} → Apply "${matchingFormula?.title ?? name}" → ${correctOpt}`
        : matchingFormula?.expression ?? trick,
      timeSaving: defaultSaving,
      commonMistake: mistake,
    };
  });
}

function scoreKeywordOverlap(haystack: string, needle: string): number {
  const hay = haystack.toLowerCase();
  const words = needle
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3 && !['formula', 'rule', 'method', 'using', 'find', 'what', 'with', 'from', 'that', 'this', 'when', 'each', 'both'].includes(w));
  let score = 0;
  for (const w of new Set(words)) {
    if (hay.includes(w)) score += 1;
  }
  return score;
}

function findBestFormula<T extends { title: string; usageNotes: string }>(
  formulas: T[],
  text: string,
  fallbackIndex: number,
): T | undefined {
  if (formulas.length === 0) return undefined;
  let best: T | undefined;
  let bestScore = 0;
  for (const f of formulas) {
    const sc = scoreKeywordOverlap(text, `${f.title} ${f.usageNotes}`);
    if (sc > bestScore) {
      bestScore = sc;
      best = f;
    }
  }
  return best ?? formulas[fallbackIndex % formulas.length];
}

function findBestShortcut(
  shortcutCards: ShortcutCard[],
  text: string,
  fallbackIndex: number,
): ShortcutCard | undefined {
  if (shortcutCards.length === 0) return undefined;
  let best: ShortcutCard | undefined;
  let bestScore = 0;
  for (const sc of shortcutCards) {
    const score = scoreKeywordOverlap(text, `${sc.name} ${sc.trick}`);
    if (score > bestScore) {
      bestScore = score;
      best = sc;
    }
  }
  return best ?? shortcutCards[fallbackIndex % shortcutCards.length];
}

function enrichFormulas(content: TopicCurriculumContent): EnhancedFormula[] {
  return content.formulas.map((f, idx) => {
    let matchingQ = content.questions[idx % Math.max(1, content.questions.length)];
    let bestScore = 0;
    for (const q of content.questions) {
      const sc = scoreKeywordOverlap(`${q.subtopicTag} ${q.prompt}`, `${f.title} ${f.usageNotes}`);
      if (sc > bestScore) {
        bestScore = sc;
        matchingQ = q;
      }
    }
    const correctOpt = matchingQ?.options.find((o) => o.isCorrect)?.text ?? '';
    const worked = matchingQ
      ? `${matchingQ.prompt} ⇒ ${matchingQ.explanation} (Answer: ${correctOpt})`
      : f.usageNotes;

    return {
      title: f.title,
      expression: f.expression,
      usageNotes: f.usageNotes,
      workedExample: worked,
    };
  });
}

function buildMissingExampleFromQuestion(
  topicName: string,
  targetDiff: DifficultyLevel,
  content: TopicCurriculumContent,
  shortcutCards: ShortcutCard[],
): EnhancedExample {
  const match =
    content.questions.find((q) => q.difficulty === targetDiff) ??
    content.questions[0];
  const formula =
    content.formulas.find((f) =>
      match.subtopicTag.toLowerCase().includes(f.title.toLowerCase().split(' ')[0] ?? ''),
    ) ?? content.formulas[0];
  const shortcut = shortcutCards[targetDiff === 'EASY' ? 0 : Math.min(1, shortcutCards.length - 1)];
  const correctOpt = match.options.find((o) => o.isCorrect)?.text ?? '';

  const rawSteps = match.explanation
    .split(/(?<=[.;])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 4);

  const steps =
    rawSteps.length >= 2
      ? rawSteps
      : [
          `Extract the given parameters from the ${topicName} prompt (${match.subtopicTag}).`,
          match.explanation,
          `Conclude the verified result: ${correctOpt}.`,
        ];

  return {
    title: `${match.subtopicTag} (${targetDiff.charAt(0) + targetDiff.slice(1).toLowerCase()} Drill)`,
    difficulty: targetDiff,
    problemStatement: match.prompt,
    givenInfo: `Topic: ${topicName} · Focus: ${match.subtopicTag} · Level: ${targetDiff}`,
    formulaUsed: formula ? `${formula.title}: ${formula.expression}` : `${topicName} standard rule`,
    solutionSteps: steps,
    finalAnswer: correctOpt,
    methodExplanation: `Direct application of ${formula?.title ?? match.subtopicTag} eliminates multi-line algebra and verifies ${correctOpt}.`,
    shortcutUsed: shortcut ? `${shortcut.name}: ${shortcut.trick}` : content.shortcuts[0] ?? 'Check boundary constraints first.',
  };
}

function normalizeSteps(
  rawSteps: string[],
  topicName: string,
  problemStatement: string,
  formulaText: string,
  finalAnswer: string,
): string[] {
  const expanded: string[] = [];
  for (const s of rawSteps) {
    const trimmed = s.trim();
    if (!trimmed) continue;
    const parts = trimmed
      .split(/\s*(?:;|=>|->|→)\s*|\.\s+(?=[A-Z])/)
      .map((p) => p.trim())
      .filter((p) => p.length > 3);
    if (parts.length > 1) {
      expanded.push(...parts.map((p) => (p.endsWith('.') ? p : `${p}.`)));
    } else {
      expanded.push(trimmed.endsWith('.') ? trimmed : `${trimmed}.`);
    }
  }
  if (expanded.length === 1) {
    expanded.unshift(`Apply ${formulaText} to the values given in the ${topicName} prompt (${problemStatement.slice(0, 72)}${problemStatement.length > 72 ? '…' : ''}).`);
  }
  if (expanded.length < 2) {
    expanded.push(`Compute using ${formulaText}.`);
    expanded.push(`Verify units and constraints to confirm the final answer: ${finalAnswer}.`);
  }
  return expanded;
}

function enrichExamples(
  topicName: string,
  content: TopicCurriculumContent,
  shortcutCards: ShortcutCard[],
): EnhancedExample[] {
  const base: EnhancedExample[] = content.examples.map((ex, idx) => {
    const exText = `${ex.title} ${ex.problemStatement} ${ex.solutionSteps.join(' ')}`;
    const formula = findBestFormula(content.formulas, exText, idx);
    const shortcut = findBestShortcut(shortcutCards, exText, idx);
    const formulaLabel = formula ? `${formula.title}: ${formula.expression}` : `${topicName} core method`;
    return {
      title: ex.title,
      difficulty: ex.difficulty,
      problemStatement: ex.problemStatement,
      givenInfo: `Topic: ${topicName} · Difficulty: ${ex.difficulty} · Reference rule: ${formula?.title ?? 'Primary Method'}`,
      formulaUsed: formulaLabel,
      solutionSteps: normalizeSteps(ex.solutionSteps, topicName, ex.problemStatement, formulaLabel, ex.finalAnswer),
      finalAnswer: ex.finalAnswer,
      methodExplanation: `Worked step-by-step using ${formula?.title ?? 'structured decomposition'} to reach ${ex.finalAnswer}.`,
      shortcutUsed: shortcut ? `${shortcut.name}: ${shortcut.trick}` : 'Validate units and edge cases after computing.',
    };
  });

  // Ensure every topic has at least 1 EASY, 1 MEDIUM, and 1 HARD solved example
  const needed: DifficultyLevel[] = ['EASY', 'MEDIUM', 'HARD'];
  for (const level of needed) {
    if (!base.some((e) => e.difficulty === level)) {
      base.push(buildMissingExampleFromQuestion(topicName, level, content, shortcutCards));
    }
  }

  const order: Record<DifficultyLevel, number> = { EASY: 0, MEDIUM: 1, HARD: 2 };
  return base.sort((a, b) => order[a.difficulty] - order[b.difficulty]);
}

function enrichQuestions(
  content: TopicCurriculumContent,
  shortcutCards: ShortcutCard[],
): EnhancedQuestion[] {
  return content.questions.map((q, idx) => {
    const qText = `${q.subtopicTag} ${q.prompt}`;
    const formula = findBestFormula(content.formulas, qText, idx);
    const shortcut = findBestShortcut(shortcutCards, qText, idx);

    return {
      ...q,
      formulaUsed: formula ? `${formula.title}: ${formula.expression}` : q.subtopicTag,
      shortcutTip: shortcut ? `${shortcut.name}: ${shortcut.trick}` : content.shortcuts[0] ?? 'Double-check units before locking your answer.',
    };
  });
}

function convertRecord(
  subjectCode: EnhancedTopicContent['subjectCode'],
  record: Record<string, TopicCurriculumContent>,
): EnhancedTopicContent[] {
  return Object.entries(record).map(([topicName, content]) => {
    const shortcutCards = buildShortcutCards(topicName, subjectCode, content);
    return {
      subjectCode,
      topicName,
      slug: slugifyTopic(subjectCode, topicName),
      difficulty: content.difficulty,
      estimatedMinutes: content.estimatedMinutes,
      summary: content.summary,
      introduction: content.introduction,
      prerequisites: content.prerequisites,
      conceptExplanation: content.conceptExplanation,
      subtopics: content.subtopics,
      formulas: enrichFormulas(content),
      shortcutCards,
      shortcuts: content.shortcuts,
      commonMistakes: content.commonMistakes,
      revisionRecommendations: content.revisionRecommendations,
      examples: enrichExamples(topicName, content, shortcutCards),
      questions: enrichQuestions(content, shortcutCards),
    };
  });
}

export function getExisting52EnhancedTopics(): EnhancedTopicContent[] {
  const quant: Record<string, TopicCurriculumContent> = {
    ...QUANT_PART_1,
    ...QUANT_PART_2,
    ...QUANT_PART_3,
    ...QUANT_PART_4,
    ...QUANT_PART_5,
    ...QUANT_PART_6,
  };
  const logical: Record<string, TopicCurriculumContent> = {
    ...LOGICAL_PART_1,
    ...LOGICAL_PART_2,
  };
  const di: Record<string, TopicCurriculumContent> = {
    ...DI_PART_1,
    ...DI_PART_2,
  };

  return [
    ...convertRecord('QUANTITATIVE_APTITUDE', quant),
    ...convertRecord('LOGICAL_REASONING', logical),
    ...convertRecord('DATA_INTERPRETATION', di),
  ];
}
