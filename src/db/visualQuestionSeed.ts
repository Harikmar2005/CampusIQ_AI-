import { count, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  aptitudeCategories,
  aptitudeTopics,
  questionOptions,
  questions,
} from './schema.ts';
import { buildValidatedVisualBank, type ValidatedVisualBankReport } from './visualBank/index.ts';

let visualSeedPromise: Promise<ValidatedVisualBankReport | null> | null = null;

/**
 * Idempotently seeds all validated visual aptitude questions (SVG_GENERATOR specs)
 * into the existing `questions` and `question_options` tables.
 * Preserves all existing questions, student attempts, and progress.
 */
export async function ensureVisualQuestionsSeeded(
  options: { forceCheck?: boolean } = {},
): Promise<ValidatedVisualBankReport | null> {
  if (visualSeedPromise && !options.forceCheck) {
    return visualSeedPromise;
  }

  const run = async (): Promise<ValidatedVisualBankReport | null> => {
    const [{ total }] = await db
      .select({ total: count() })
      .from(questions)
      .where(eq(questions.sourceType, 'VISUAL_BANK_V1'));

    const { questions: validBank, report } = buildValidatedVisualBank();

    if (Number(total) >= validBank.length) {
      return report;
    }

    const topicRows = await db.select().from(aptitudeTopics);
    const topicBySlug = new Map(topicRows.map((t) => [t.slug, t]));

    const catRows = await db.select().from(aptitudeCategories);
    const catByDomain = new Map(catRows.map((c) => [c.domain, c.id]));
    const fallbackCatId = catRows[0]?.id;
    if (!fallbackCatId) {
      return report;
    }

    // Fetch existing VISUAL_BANK_V1 prompts to prevent duplicates on re-runs
    const existingRows = await db
      .select({ prompt: questions.prompt, topicId: questions.aptitudeTopicId })
      .from(questions)
      .where(eq(questions.sourceType, 'VISUAL_BANK_V1'));

    const existingKeys = new Set(existingRows.map((r) => `${r.topicId}::${r.prompt.trim().toLowerCase()}`));

    const toInsert = validBank.filter((q) => {
      const topic = topicBySlug.get(q.topicSlug);
      if (!topic) return false;
      const key = `${topic.id}::${q.prompt.trim().toLowerCase()}`;
      return !existingKeys.has(key);
    });

    if (toInsert.length === 0) {
      return report;
    }

    const resolveDomain = (slug: string): string => {
      if (slug.startsWith('quantitative')) return 'QUANTITATIVE';
      if (slug.startsWith('verbal')) return 'VERBAL';
      return 'LOGICAL';
    };

    const BATCH = 100;
    for (let i = 0; i < toInsert.length; i += BATCH) {
      const chunk = toInsert.slice(i, i + BATCH);
      const inserted = await db
        .insert(questions)
        .values(
          chunk.map((q) => {
            const topic = topicBySlug.get(q.topicSlug)!;
            const catId = catByDomain.get(resolveDomain(q.topicSlug)) ?? fallbackCatId;
            return {
              collegeId: null,
              categoryId: catId,
              aptitudeTopicId: topic.id,
              topic: topic.name,
              subtopicTag: q.subtopicTag,
              difficulty: q.difficulty,
              questionType: 'MCQ_SINGLE' as const,
              prompt: q.prompt,
              explanation: q.explanation,
              source: 'VISUAL_BANK_V1',
              provenance: 'PlacePrep Visual Aptitude Bank v1 (Auto-Validated)',
              curriculumVersion: 3,
              isAiGenerated: false,
              isVerified: true,
              visualType: q.visualType,
              visualData: q.visualData,
              imageUrl: q.imageUrl ?? null,
              imageAltText: q.imageAltText,
              visualVersion: 1,
              sourceType: 'VISUAL_BANK_V1',
              verificationStatus: 'PUBLISHED' as const,
            };
          }),
        )
        .returning({ id: questions.id });

      const opts: Array<{
        questionId: string;
        label: string;
        optionText: string;
        isCorrect: boolean;
      }> = [];
      inserted.forEach((row, idx) => {
        for (const o of chunk[idx].options) {
          opts.push({
            questionId: row.id,
            label: o.label,
            optionText: o.text,
            isCorrect: o.isCorrect,
          });
        }
      });

      if (opts.length > 0) {
        await db.insert(questionOptions).values(opts);
      }
    }

    return report;
  };

  visualSeedPromise = run().catch((err) => {
    visualSeedPromise = null;
    throw err;
  });

  return visualSeedPromise;
}
