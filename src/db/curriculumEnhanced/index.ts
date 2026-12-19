import { ANALYTICAL_BANK } from './analyticalBank.ts';
import { getExisting52EnhancedTopics } from './enrichExisting52.ts';
import { LOGICAL_REMAINING_BANK } from './logicalRemainingBank.ts';
import { NON_VERBAL_BANK } from './nonVerbalBank.ts';
import {
  validateEnhancedTopic,
  type EnhancedTopicContent,
  type TopicValidationResult,
} from './types.ts';
import { VERBAL_BANK_1 } from './verbalBank1.ts';
import { VERBAL_BANK_2 } from './verbalBank2.ts';

export { validateEnhancedTopic, type EnhancedTopicContent };

let cachedTopics: EnhancedTopicContent[] | null = null;

export function getAllEnhancedTopics(): EnhancedTopicContent[] {
  if (cachedTopics) return cachedTopics;
  cachedTopics = [
    ...getExisting52EnhancedTopics(),
    ...LOGICAL_REMAINING_BANK,
    ...VERBAL_BANK_1,
    ...VERBAL_BANK_2,
    ...ANALYTICAL_BANK,
    ...NON_VERBAL_BANK,
  ];
  return cachedTopics;
}

export function getEnhancedTopicMap(): Map<string, EnhancedTopicContent> {
  const map = new Map<string, EnhancedTopicContent>();
  for (const t of getAllEnhancedTopics()) {
    map.set(`${t.subjectCode}::${t.topicName.trim().toLowerCase()}`, t);
  }
  return map;
}

export interface CurriculumValidationSummary {
  totalTopics: number;
  validTopics: number;
  invalidTopics: number;
  errorCount: number;
  warningCount: number;
  totalQuestions: number;
  totalExamples: number;
  totalShortcuts: number;
  totalFormulas: number;
  bySubject: Record<string, { topics: number; questions: number; examples: number; shortcuts: number }>;
  failures: Array<{ slug: string; topicName: string; issues: TopicValidationResult['issues'] }>;
}

export function validateAllEnhancedTopics(): CurriculumValidationSummary {
  const topics = getAllEnhancedTopics();
  let validTopics = 0;
  let errorCount = 0;
  let warningCount = 0;
  let totalQuestions = 0;
  let totalExamples = 0;
  let totalShortcuts = 0;
  let totalFormulas = 0;
  const bySubject: CurriculumValidationSummary['bySubject'] = {};
  const failures: CurriculumValidationSummary['failures'] = [];

  for (const t of topics) {
    const res = validateEnhancedTopic(t);
    totalQuestions += res.counts.questions;
    totalExamples += res.counts.examples;
    totalShortcuts += res.counts.shortcuts;
    totalFormulas += res.counts.formulas;

    if (!bySubject[t.subjectCode]) {
      bySubject[t.subjectCode] = { topics: 0, questions: 0, examples: 0, shortcuts: 0 };
    }
    bySubject[t.subjectCode].topics += 1;
    bySubject[t.subjectCode].questions += res.counts.questions;
    bySubject[t.subjectCode].examples += res.counts.examples;
    bySubject[t.subjectCode].shortcuts += res.counts.shortcuts;

    if (res.valid) {
      validTopics += 1;
    } else {
      failures.push({ slug: t.slug, topicName: t.topicName, issues: res.issues });
    }
    errorCount += res.issues.filter((i) => i.severity === 'ERROR').length;
    warningCount += res.issues.filter((i) => i.severity === 'WARNING').length;
  }

  return {
    totalTopics: topics.length,
    validTopics,
    invalidTopics: topics.length - validTopics,
    errorCount,
    warningCount,
    totalQuestions,
    totalExamples,
    totalShortcuts,
    totalFormulas,
    bySubject,
    failures,
  };
}
