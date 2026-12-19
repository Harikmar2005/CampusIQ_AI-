import { buildNonVerbalVisualBank } from './nonVerbalBank.ts';
import { buildDataInterpretationVisualBank } from './dataInterpretationBank.ts';
import { buildLogicalVisualBank } from './logicalBank.ts';
import { buildQuantVisualBank } from './quantBank.ts';
import { buildAnalyticalAndVerbalVisualBank } from './analyticalAndVerbalBank.ts';
import { validateVisualQuestion, type VisualQuestionSeedInput } from './validator.ts';

export interface ValidatedVisualBankReport {
  totalGenerated: number;
  validCount: number;
  rejectedCount: number;
  rejectedSamples: Array<{ topicSlug: string; errors: string[] }>;
  bySubject: Record<string, number>;
  byTopic: Record<string, number>;
  byDifficulty: { EASY: number; MEDIUM: number; HARD: number };
  byGenerator: Record<string, number>;
  incompleteTopicsBelow30: Array<{ topicSlug: string; count: number }>;
}

export function buildValidatedVisualBank(): {
  questions: Array<VisualQuestionSeedInput & { signature: string }>;
  report: ValidatedVisualBankReport;
} {
  const raw: VisualQuestionSeedInput[] = [
    ...buildNonVerbalVisualBank(),
    ...buildDataInterpretationVisualBank(),
    ...buildLogicalVisualBank(),
    ...buildQuantVisualBank(),
    ...buildAnalyticalAndVerbalVisualBank(),
  ];

  const seen = new Set<string>();
  const valid: Array<VisualQuestionSeedInput & { signature: string }> = [];
  const rejectedSamples: Array<{ topicSlug: string; errors: string[] }> = [];
  const bySubject: Record<string, number> = {};
  const byTopic: Record<string, number> = {};
  const byDifficulty = { EASY: 0, MEDIUM: 0, HARD: 0 };
  const byGenerator: Record<string, number> = {};

  for (const q of raw) {
    const res = validateVisualQuestion(q, seen);
    if (!res.valid) {
      if (rejectedSamples.length < 15) {
        rejectedSamples.push({ topicSlug: q.topicSlug, errors: res.errors });
      }
      continue;
    }
    valid.push({ ...q, signature: res.signature });
    const subj = q.topicSlug.split('--')[0];
    bySubject[subj] = (bySubject[subj] ?? 0) + 1;
    byTopic[q.topicSlug] = (byTopic[q.topicSlug] ?? 0) + 1;
    byDifficulty[q.difficulty]++;
    if (q.visualData) {
      byGenerator[q.visualData.generator] = (byGenerator[q.visualData.generator] ?? 0) + 1;
    }
  }

  const incompleteTopicsBelow30 = Object.entries(byTopic)
    .filter(([, count]) => count < 30)
    .map(([topicSlug, count]) => ({ topicSlug, count }))
    .sort((a, b) => a.count - b.count);

  return {
    questions: valid,
    report: {
      totalGenerated: raw.length,
      validCount: valid.length,
      rejectedCount: raw.length - valid.length,
      rejectedSamples,
      bySubject,
      byTopic,
      byDifficulty,
      byGenerator,
      incompleteTopicsBelow30,
    },
  };
}
