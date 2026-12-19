import { and, eq, inArray, isNull, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  aptitudeCategories,
  aptitudeFormulas,
  aptitudeLessons,
  aptitudeSubjects,
  aptitudeSubtopics,
  aptitudeTopics,
  lessonExamples,
  questionOptions,
  questions,
} from './schema.ts';
import {
  getAllEnhancedTopics,
  validateAllEnhancedTopics,
  type EnhancedTopicContent,
} from './curriculumEnhanced/index.ts';

let enhancedSeedPromise: Promise<EnhancedSeedSummary> | null = null;

export interface EnhancedSeedSummary {
  skipped: boolean;
  matchedTopics: number;
  unmatchedTopics: string[];
  updatedLessons: number;
  replacedSubtopics: number;
  replacedFormulas: number;
  replacedExamples: number;
  retiredPlaceholderQuestions: number;
  insertedQuestions: number;
  skippedDuplicateQuestions: number;
  validationErrors: number;
}

const LEGACY_PLACEHOLDER_PATTERNS = [
  'which strategy is most reliable when starting a',
  'two competing conditions',
  'subtle boundary traps',
];

function isLegacyPlaceholderPrompt(prompt: string): boolean {
  const lower = prompt.toLowerCase();
  return LEGACY_PLACEHOLDER_PATTERNS.some((p) => lower.includes(p));
}

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function subjectToDomain(subjectCode: EnhancedTopicContent['subjectCode']): string {
  switch (subjectCode) {
    case 'QUANTITATIVE_APTITUDE':
    case 'DATA_INTERPRETATION':
      return 'QUANTITATIVE';
    case 'LOGICAL_REASONING':
    case 'ANALYTICAL_CRITICAL_REASONING':
    case 'NON_VERBAL_REASONING':
      return 'LOGICAL';
    case 'VERBAL_ABILITY':
      return 'VERBAL';
    default:
      return 'QUANTITATIVE';
  }
}

/**
 * Idempotently upgrades all 106 aptitude topics to Enhanced Curriculum v3.
 * - Preserves existing subject, topic, and lesson UUIDs (never breaks bookmarks/progress FKs).
 * - Preserves all 650 VISUAL_BANK_V1 SVG questions untouched.
 * - Non-destructively marks generic baseline placeholder questions as REJECTED / isVerified=false.
 * - Inserts validated CURRICULUM_V2 questions with verificationStatus='AUTO_VALIDATED', isVerified=false
 *   so trainers can formally review and publish them.
 */
export async function ensureEnhancedCurriculumSeeded(options?: {
  force?: boolean;
}): Promise<EnhancedSeedSummary> {
  if (!options?.force && enhancedSeedPromise) {
    return enhancedSeedPromise;
  }

  const run = async (): Promise<EnhancedSeedSummary> => {
    const force = Boolean(options?.force);

    // Fast path: skip if every global lesson is already at curriculum_version >= 3
    if (!force) {
      const [{ pending }] = await db
        .select({
          pending: sql<number>`count(*)::int`,
        })
        .from(aptitudeLessons)
        .where(and(isNull(aptitudeLessons.collegeId), sql`${aptitudeLessons.curriculumVersion} < 3`));

      const [{ totalLessons }] = await db
        .select({
          totalLessons: sql<number>`count(*)::int`,
        })
        .from(aptitudeLessons)
        .where(isNull(aptitudeLessons.collegeId));

      if (Number(totalLessons) >= 106 && Number(pending) === 0) {
        return {
          skipped: true,
          matchedTopics: Number(totalLessons),
          unmatchedTopics: [],
          updatedLessons: 0,
          replacedSubtopics: 0,
          replacedFormulas: 0,
          replacedExamples: 0,
          retiredPlaceholderQuestions: 0,
          insertedQuestions: 0,
          skippedDuplicateQuestions: 0,
          validationErrors: 0,
        };
      }
    }

    const validation = validateAllEnhancedTopics();
    if (validation.errorCount > 0) {
      throw new Error(
        `Enhanced curriculum validation failed with ${validation.errorCount} error(s) across ${validation.invalidTopics} topic(s). Refusing to seed invalid content.`,
      );
    }

    const allEnhanced = getAllEnhancedTopics();

    const dbSubjects = await db.select().from(aptitudeSubjects);
    const subjectCodeById = new Map(dbSubjects.map((s) => [s.id, s.code]));

    const dbTopics = await db.select().from(aptitudeTopics).where(isNull(aptitudeTopics.collegeId));
    const dbTopicByKey = new Map<string, (typeof dbTopics)[number]>();
    for (const t of dbTopics) {
      const code = subjectCodeById.get(t.subjectId);
      if (code) {
        dbTopicByKey.set(`${code}::${normalizeKey(t.name)}`, t);
      }
    }

    const dbCategories = await db.select().from(aptitudeCategories);
    const categoryIdByDomain = new Map(dbCategories.map((c) => [c.domain, c.id]));
    const fallbackCategoryId = dbCategories[0]?.id;
    if (!fallbackCategoryId) {
      throw new Error('No aptitude_categories found; run base aptitude seed first.');
    }

    const dbLessons = await db
      .select()
      .from(aptitudeLessons)
      .where(isNull(aptitudeLessons.collegeId));
    const lessonByTopicId = new Map<string, (typeof dbLessons)[number]>();
    for (const l of dbLessons) {
      if (!lessonByTopicId.has(l.topicId)) {
        lessonByTopicId.set(l.topicId, l);
      }
    }

    // Snapshot existing non-visual questions for deduplication and non-destructive placeholder retirement
    const existingQuestions = await db
      .select({
        id: questions.id,
        aptitudeTopicId: questions.aptitudeTopicId,
        prompt: questions.prompt,
        sourceType: questions.sourceType,
        verificationStatus: questions.verificationStatus,
      })
      .from(questions)
      .where(isNull(questions.collegeId));

    const existingPromptKeys = new Set<string>();
    const placeholderIdsToRetire: string[] = [];

    for (const eqRow of existingQuestions) {
      if (eqRow.aptitudeTopicId) {
        existingPromptKeys.add(`${eqRow.aptitudeTopicId}::${normalizeKey(eqRow.prompt)}`);
      }
      if (
        eqRow.sourceType !== 'VISUAL_BANK_V1' &&
        eqRow.sourceType !== 'CURRICULUM_V2' &&
        isLegacyPlaceholderPrompt(eqRow.prompt) &&
        eqRow.verificationStatus !== 'REJECTED'
      ) {
        placeholderIdsToRetire.push(eqRow.id);
      }
    }

    let retiredPlaceholderQuestions = 0;
    if (placeholderIdsToRetire.length > 0) {
      const BATCH = 200;
      for (let i = 0; i < placeholderIdsToRetire.length; i += BATCH) {
        const chunk = placeholderIdsToRetire.slice(i, i + BATCH);
        await db
          .update(questions)
          .set({
            verificationStatus: 'REJECTED',
            isVerified: false,
          })
          .where(inArray(questions.id, chunk));
      }
      retiredPlaceholderQuestions = placeholderIdsToRetire.length;
    }

    let matchedTopics = 0;
    const unmatchedTopics: string[] = [];
    let updatedLessons = 0;
    let replacedSubtopics = 0;
    let replacedFormulas = 0;
    let replacedExamples = 0;
    let insertedQuestions = 0;
    let skippedDuplicateQuestions = 0;

    const newQuestionRows: Array<{
      collegeId: null;
      categoryId: string;
      aptitudeTopicId: string;
      topic: string;
      subtopicTag: string;
      difficulty: 'EASY' | 'MEDIUM' | 'HARD';
      questionType: 'MCQ_SINGLE';
      prompt: string;
      explanation: string;
      formulaUsed: string;
      shortcutTip: string;
      source: string;
      provenance: string;
      curriculumVersion: number;
      isAiGenerated: boolean;
      isVerified: boolean;
      sourceType: string;
      verificationStatus: 'AUTO_VALIDATED';
      options: Array<{ label: string; optionText: string; isCorrect: boolean }>;
    }> = [];

    for (const content of allEnhanced) {
      const dbTopic = dbTopicByKey.get(`${content.subjectCode}::${normalizeKey(content.topicName)}`);
      if (!dbTopic) {
        unmatchedTopics.push(`${content.subjectCode}: ${content.topicName}`);
        continue;
      }
      matchedTopics++;

      // Update topic metadata in place (preserving UUID & slug)
      await db
        .update(aptitudeTopics)
        .set({
          summary: content.summary,
          difficulty: content.difficulty,
          estimatedMinutes: content.estimatedMinutes,
        })
        .where(eq(aptitudeTopics.id, dbTopic.id));

      // Update or create lesson in place (preserving UUID)
      let dbLesson = lessonByTopicId.get(dbTopic.id);
      if (dbLesson) {
        await db
          .update(aptitudeLessons)
          .set({
            title: `${content.topicName} — Complete Concept & Exam Mastery`,
            introduction: content.introduction,
            prerequisites: content.prerequisites,
            conceptExplanation: content.conceptExplanation,
            shortcutsAndTechniques: content.shortcuts,
            shortcutCards: content.shortcutCards,
            commonMistakes: content.commonMistakes,
            revisionRecommendations: content.revisionRecommendations,
            curriculumVersion: 3,
            estimatedMinutes: content.estimatedMinutes,
          })
          .where(eq(aptitudeLessons.id, dbLesson.id));
        updatedLessons++;
      } else {
        const [insertedLesson] = await db
          .insert(aptitudeLessons)
          .values({
            collegeId: null,
            topicId: dbTopic.id,
            title: `${content.topicName} — Complete Concept & Exam Mastery`,
            introduction: content.introduction,
            prerequisites: content.prerequisites,
            conceptExplanation: content.conceptExplanation,
            shortcutsAndTechniques: content.shortcuts,
            shortcutCards: content.shortcutCards,
            commonMistakes: content.commonMistakes,
            revisionRecommendations: content.revisionRecommendations,
            curriculumVersion: 3,
            estimatedMinutes: content.estimatedMinutes,
            orderIndex: 1,
          })
          .returning();
        dbLesson = insertedLesson;
        lessonByTopicId.set(dbTopic.id, insertedLesson);
        updatedLessons++;
      }

      // Replace subtopics for this topic (no student FKs reference subtopics)
      await db.delete(aptitudeSubtopics).where(eq(aptitudeSubtopics.topicId, dbTopic.id));
      if (content.subtopics.length > 0) {
        await db.insert(aptitudeSubtopics).values(
          content.subtopics.map((st, idx) => ({
            topicId: dbTopic.id,
            title: st.title,
            summary: st.summary,
            orderIndex: idx + 1,
          })),
        );
        replacedSubtopics += content.subtopics.length;
      }

      // Replace formulas for this topic (no student FKs reference formulas)
      await db.delete(aptitudeFormulas).where(eq(aptitudeFormulas.topicId, dbTopic.id));
      if (content.formulas.length > 0) {
        await db.insert(aptitudeFormulas).values(
          content.formulas.map((f, idx) => ({
            topicId: dbTopic.id,
            title: f.title,
            expression: f.expression,
            usageNotes: f.usageNotes,
            workedExample: f.workedExample,
            orderIndex: idx + 1,
          })),
        );
        replacedFormulas += content.formulas.length;
      }

      // Replace worked examples for this lesson (no student FKs reference lesson_examples)
      await db.delete(lessonExamples).where(eq(lessonExamples.lessonId, dbLesson.id));
      if (content.examples.length > 0) {
        await db.insert(lessonExamples).values(
          content.examples.map((ex, idx) => ({
            lessonId: dbLesson!.id,
            title: ex.title,
            problemStatement: ex.problemStatement,
            givenInfo: ex.givenInfo,
            formulaUsed: ex.formulaUsed,
            solutionSteps: ex.solutionSteps,
            methodExplanation: ex.methodExplanation,
            shortcutUsed: ex.shortcutUsed,
            finalAnswer: ex.finalAnswer,
            difficulty: ex.difficulty,
            orderIndex: idx + 1,
          })),
        );
        replacedExamples += content.examples.length;
      }

      // Stage validated CURRICULUM_V2 questions (deduped by topicId + normalized prompt)
      const categoryId = categoryIdByDomain.get(subjectToDomain(content.subjectCode)) ?? fallbackCategoryId;
      for (const q of content.questions) {
        const key = `${dbTopic.id}::${normalizeKey(q.prompt)}`;
        if (existingPromptKeys.has(key)) {
          skippedDuplicateQuestions++;
          continue;
        }
        existingPromptKeys.add(key);

        newQuestionRows.push({
          collegeId: null,
          categoryId,
          aptitudeTopicId: dbTopic.id,
          topic: content.topicName,
          subtopicTag: q.subtopicTag,
          difficulty: q.difficulty,
          questionType: 'MCQ_SINGLE',
          prompt: q.prompt,
          explanation: q.explanation,
          formulaUsed: q.formulaUsed,
          shortcutTip: q.shortcutTip,
          source: 'CURRICULUM_V2',
          provenance: 'CampusIQ Enhanced Curriculum v3 (Auto-validated; pending trainer review)',
          curriculumVersion: 3,
          isAiGenerated: false,
          isVerified: false,
          sourceType: 'CURRICULUM_V2',
          verificationStatus: 'AUTO_VALIDATED',
          options: q.options.map((opt) => ({
            label: opt.label,
            optionText: opt.text,
            isCorrect: opt.isCorrect,
          })),
        });
      }
    }

    // Batch insert questions and their 4 options cleanly
    const Q_BATCH = 100;
    for (let i = 0; i < newQuestionRows.length; i += Q_BATCH) {
      const chunk = newQuestionRows.slice(i, i + Q_BATCH);
      const inserted = await db
        .insert(questions)
        .values(
          chunk.map((item) => ({
            collegeId: item.collegeId,
            categoryId: item.categoryId,
            aptitudeTopicId: item.aptitudeTopicId,
            topic: item.topic,
            subtopicTag: item.subtopicTag,
            difficulty: item.difficulty,
            questionType: item.questionType,
            prompt: item.prompt,
            explanation: item.explanation,
            formulaUsed: item.formulaUsed,
            shortcutTip: item.shortcutTip,
            source: item.source,
            provenance: item.provenance,
            curriculumVersion: item.curriculumVersion,
            isAiGenerated: item.isAiGenerated,
            isVerified: item.isVerified,
            sourceType: item.sourceType,
            verificationStatus: item.verificationStatus,
          })),
        )
        .returning({ id: questions.id });

      const optionValues: Array<{
        questionId: string;
        label: string;
        optionText: string;
        isCorrect: boolean;
      }> = [];

      for (let j = 0; j < inserted.length; j++) {
        const qId = inserted[j].id;
        for (const opt of chunk[j].options) {
          optionValues.push({
            questionId: qId,
            label: opt.label,
            optionText: opt.optionText,
            isCorrect: opt.isCorrect,
          });
        }
      }

      if (optionValues.length > 0) {
        await db.insert(questionOptions).values(optionValues);
      }

      insertedQuestions += inserted.length;
    }

    return {
      skipped: false,
      matchedTopics,
      unmatchedTopics,
      updatedLessons,
      replacedSubtopics,
      replacedFormulas,
      replacedExamples,
      retiredPlaceholderQuestions,
      insertedQuestions,
      skippedDuplicateQuestions,
      validationErrors: validation.errorCount,
    };
  };

  if (options?.force) {
    return run();
  }

  enhancedSeedPromise = run().catch((err) => {
    enhancedSeedPromise = null;
    throw err;
  });

  return enhancedSeedPromise;
}

// Allow direct CLI execution via `npx tsx src/db/enhancedCurriculumSeed.ts`
const isCli =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1]?.includes('enhancedCurriculumSeed');

if (isCli) {
  ensureEnhancedCurriculumSeeded({ force: true })
    .then((summary) => {
      console.log('Enhanced Curriculum Seed Complete:', JSON.stringify(summary, null, 2));
      process.exit(0);
    })
    .catch((err) => {
      console.error('Enhanced Curriculum Seed Failed:', err);
      process.exit(1);
    });
}
