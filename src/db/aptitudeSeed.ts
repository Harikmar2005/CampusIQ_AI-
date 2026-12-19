import { count } from 'drizzle-orm';
import { db } from './index.ts';
import {
  aptitudeCategories,
  aptitudeFormulas,
  aptitudeLessons,
  aptitudeSubjects,
  aptitudeSubtopics,
  aptitudeTopics,
  dailyMissions,
  lessonExamples,
  lessonResources,
  questionOptions,
  questions,
} from './schema.ts';
import { APTITUDE_SUBJECTS_SPEC, getAllSyllabusTopics } from './aptitudeSyllabusData.ts';
import { ensureVisualQuestionsSeeded } from './visualQuestionSeed.ts';
import { ensureEnhancedCurriculumSeeded } from './enhancedCurriculumSeed.ts';

let syllabusSeedPromise: Promise<void> | null = null;

/**
 * Idempotently seeds all 6 aptitude subjects, 106 topics, subtopics, lessons,
 * solved examples, formulas, resources, tiered practice questions, and starter daily missions.
 * Uses batched inserts so seeding completes in minimal roundtrips.
 */
export async function ensureAptitudeSyllabusSeeded(): Promise<void> {
  if (syllabusSeedPromise) {
    return syllabusSeedPromise;
  }

  syllabusSeedPromise = (async () => {
    try {
      const [{ total }] = await db.select({ total: count() }).from(aptitudeSubjects);
      if (Number(total) > 0) {
        await ensureVisualQuestionsSeeded();
        await ensureEnhancedCurriculumSeeded();
        return;
      }

      // Ensure legacy aptitude_categories exist for question FK linkage
      let existingCategories = await db.select().from(aptitudeCategories);
      if (existingCategories.length === 0) {
        existingCategories = await db
          .insert(aptitudeCategories)
          .values([
            {
              collegeId: null,
              name: 'Quantitative Aptitude',
              slug: 'quantitative-aptitude',
              domain: 'QUANTITATIVE',
              description: 'Percentages, time & work, probability, permutations, and number theory.',
            },
            {
              collegeId: null,
              name: 'Logical Reasoning',
              slug: 'logical-reasoning',
              domain: 'LOGICAL',
              description: 'Syllogisms, seating arrangements, blood relations, and data sufficiency.',
            },
            {
              collegeId: null,
              name: 'Verbal Ability',
              slug: 'verbal-ability',
              domain: 'VERBAL',
              description: 'Reading comprehension, sentence correction, and critical reasoning.',
            },
          ])
          .returning();
      }

      const categoryByDomain = new Map(existingCategories.map((c) => [c.domain, c.id]));
      const fallbackCategoryId = existingCategories[0].id;

      // 1. Insert 6 Aptitude Subjects
      const insertedSubjects = await db
        .insert(aptitudeSubjects)
        .values(
          APTITUDE_SUBJECTS_SPEC.map((s, idx) => ({
            collegeId: null,
            code: s.code,
            name: s.name,
            description: s.description,
            displayOrder: idx + 1,
          })),
        )
        .returning();

      const subjectIdByCode = new Map(insertedSubjects.map((s) => [s.code, s.id]));
      const allItems = getAllSyllabusTopics();

      // 2. Batch Insert 106 Aptitude Topics
      const insertedTopics = await db
        .insert(aptitudeTopics)
        .values(
          allItems.map(({ subject, topic, displayOrder }) => ({
            collegeId: null,
            subjectId: subjectIdByCode.get(subject.code)!,
            slug: topic.slug,
            name: topic.name,
            summary: topic.summary,
            difficulty: topic.difficulty,
            estimatedMinutes: topic.estimatedMinutes,
            displayOrder,
          })),
        )
        .returning();

      const topicIdBySlug = new Map(insertedTopics.map((t) => [t.slug, t.id]));

      // 3. Batch Insert Subtopics & Formulas
      const subtopicRows: Array<{
        topicId: string;
        title: string;
        summary: string;
        orderIndex: number;
      }> = [];

      const formulaRows: Array<{
        topicId: string;
        title: string;
        expression: string;
        usageNotes: string;
        orderIndex: number;
      }> = [];

      for (const { topic } of allItems) {
        const topicId = topicIdBySlug.get(topic.slug)!;
        subtopicRows.push(
          {
            topicId,
            title: `${topic.name}: Core Concepts & Definitions`,
            summary: `Foundational principles and notation used in ${topic.name}.`,
            orderIndex: 1,
          },
          {
            topicId,
            title: `${topic.name}: Speed Shortcuts & Edge Cases`,
            summary: `Exam-oriented elimination tactics and boundary traps in ${topic.name}.`,
            orderIndex: 2,
          },
        );

        topic.formulas.forEach((f, idx) => {
          formulaRows.push({
            topicId,
            title: f.title,
            expression: f.expression,
            usageNotes: f.usageNotes,
            orderIndex: idx + 1,
          });
        });
      }

      await db.insert(aptitudeSubtopics).values(subtopicRows);
      await db.insert(aptitudeFormulas).values(formulaRows);

      // 4. Batch Insert Lessons
      const insertedLessons = await db
        .insert(aptitudeLessons)
        .values(
          allItems.map(({ subject, topic }) => {
            const topicId = topicIdBySlug.get(topic.slug)!;
            return {
              collegeId: null,
              topicId,
              title: `${topic.name} — Complete Placement Guide`,
              introduction: `Welcome to ${topic.name} (${subject.name}). This module builds mastery from foundational definitions to timed campus placement test execution.`,
              conceptExplanation: `In ${topic.name}, begin by identifying the primary reference baseline and constraints stated in the problem. Structure the relationships explicitly before performing calculations or eliminations, and double-check units, qualifiers, and boundary values.`,
              shortcutsAndTechniques: topic.shortcuts,
              revisionRecommendations: `Review the key formulas for ${topic.name}, solve at least 3 Beginner/Intermediate questions accurately, and reattempt any missed items within 48 hours via the Revision Centre.`,
              estimatedMinutes: topic.estimatedMinutes,
              orderIndex: 1,
            };
          }),
        )
        .returning();

      const lessonIdByTopicId = new Map(insertedLessons.map((l) => [l.topicId, l.id]));

      // 5. Batch Insert Solved Examples & Lesson Resources
      const exampleRows: Array<{
        lessonId: string;
        title: string;
        problemStatement: string;
        solutionSteps: string[];
        finalAnswer: string;
        difficulty: 'EASY' | 'MEDIUM' | 'HARD';
        orderIndex: number;
      }> = [];

      const resourceRows: Array<{
        lessonId: string;
        title: string;
        resourceType: string;
        contentSummary: string;
      }> = [];

      for (const { topic } of allItems) {
        const topicId = topicIdBySlug.get(topic.slug)!;
        const lessonId = lessonIdByTopicId.get(topicId)!;
        topic.examples.forEach((ex, idx) => {
          exampleRows.push({
            lessonId,
            title: ex.title,
            problemStatement: ex.problemStatement,
            solutionSteps: ex.solutionSteps,
            finalAnswer: ex.finalAnswer,
            difficulty: ex.difficulty,
            orderIndex: idx + 1,
          });
        });

        resourceRows.push({
          lessonId,
          title: `${topic.name} Quick Revision Sheet`,
          resourceType: 'CHEAT_SHEET',
          contentSummary: `Concise checklist of ${topic.formulas.length} formulas and ${topic.shortcuts.length} exam shortcuts for ${topic.name}.`,
        });
      }

      await db.insert(lessonExamples).values(exampleRows);
      await db.insert(lessonResources).values(resourceRows);

      // 6. Batch Insert Tiered Questions (Beginner/Intermediate/Advanced) + Options
      const questionPayload: Array<{
        collegeId: null;
        categoryId: string;
        aptitudeTopicId: string;
        topic: string;
        difficulty: 'EASY' | 'MEDIUM' | 'HARD';
        questionType: 'MCQ_SINGLE';
        prompt: string;
        explanation: string;
        isAiGenerated: boolean;
        isVerified: boolean;
      }> = [];

      const flattenedOptions: Array<Array<{ label: string; text: string; isCorrect: boolean }>> = [];

      for (const { subject, topic } of allItems) {
        const topicId = topicIdBySlug.get(topic.slug)!;
        const categoryId = categoryByDomain.get(subject.categoryDomain) ?? fallbackCategoryId;
        for (const q of topic.questions) {
          questionPayload.push({
            collegeId: null,
            categoryId,
            aptitudeTopicId: topicId,
            topic: topic.name,
            difficulty: q.difficulty,
            questionType: 'MCQ_SINGLE',
            prompt: q.prompt,
            explanation: q.explanation,
            isAiGenerated: false,
            isVerified: true,
          });
          flattenedOptions.push(q.options);
        }
      }

      const insertedQuestions = await db.insert(questions).values(questionPayload).returning();

      const optionRows: Array<{
        questionId: string;
        label: string;
        optionText: string;
        isCorrect: boolean;
      }> = [];

      insertedQuestions.forEach((qRow, idx) => {
        for (const opt of flattenedOptions[idx]) {
          optionRows.push({
            questionId: qRow.id,
            label: opt.label,
            optionText: opt.text,
            isCorrect: opt.isCorrect,
          });
        }
      });

      // Insert options in safe batches of 500
      for (let i = 0; i < optionRows.length; i += 500) {
        await db.insert(questionOptions).values(optionRows.slice(i, i + 500));
      }

      // 7. Seed Default Daily Mission Templates (All 7 Mission Categories)
      const firstTopicId = insertedTopics[0]?.id ?? null;
      await db.insert(dailyMissions).values([
        {
          collegeId: null,
          title: 'Complete an Aptitude Concept Lesson',
          description: 'Read through the concept explanation, formulas, and shortcuts for your next uncompleted topic.',
          taskType: 'LEARN',
          topicId: firstTopicId,
          difficulty: 'EASY',
          estimatedDurationMinutes: 15,
          xpReward: 60,
          targetCount: 1,
          completionCriteria: 'Mark 1 aptitude topic lesson as completed.',
        },
        {
          collegeId: null,
          title: 'Solve Topic Practice Questions',
          description: 'Answer 3 structured practice questions across Beginner to Advanced tiers.',
          taskType: 'PRACTICE',
          topicId: firstTopicId,
          difficulty: 'MEDIUM',
          estimatedDurationMinutes: 20,
          xpReward: 80,
          targetCount: 3,
          completionCriteria: 'Submit 3 topic practice answers with backend verification.',
        },
        {
          collegeId: null,
          title: 'Timed Speed Drill',
          description: 'Complete a timed speed practice set to sharpen calculation velocity under exam clocks.',
          taskType: 'SPEED',
          topicId: firstTopicId,
          difficulty: 'MEDIUM',
          estimatedDurationMinutes: 10,
          xpReward: 90,
          targetCount: 1,
          completionCriteria: 'Submit 1 timed practice session on any aptitude topic.',
        },
        {
          collegeId: null,
          title: 'Daily Coding Challenge',
          description: 'Solve a programming problem in Python, C, C++, Java, or JavaScript.',
          taskType: 'CODING',
          topicId: null,
          difficulty: 'MEDIUM',
          estimatedDurationMinutes: 30,
          xpReward: 120,
          targetCount: 1,
          completionCriteria: 'Achieve an ACCEPTED submission on a coding problem.',
        },
        {
          collegeId: null,
          title: 'Revision Centre Recovery',
          description: 'Reattempt previously missed aptitude questions until resolved accurately.',
          taskType: 'REVISION',
          topicId: null,
          difficulty: 'MEDIUM',
          estimatedDurationMinutes: 15,
          xpReward: 75,
          targetCount: 1,
          completionCriteria: 'Resolve at least 1 incorrect question in the Revision Centre.',
        },
        {
          collegeId: null,
          title: 'Topic Assessment Sprint',
          description: 'Complete an end-of-topic evaluation assessment with at least 60% accuracy.',
          taskType: 'MOCK_TEST',
          topicId: firstTopicId,
          difficulty: 'HARD',
          estimatedDurationMinutes: 25,
          xpReward: 140,
          targetCount: 1,
          completionCriteria: 'Submit 1 topic assessment or mock test.',
        },
        {
          collegeId: null,
          title: 'Weekly Readiness Challenge',
          description: 'Complete a comprehensive multi-topic evaluation to extend your weekly streak.',
          taskType: 'WEEKLY_CHALLENGE',
          topicId: null,
          difficulty: 'HARD',
          estimatedDurationMinutes: 45,
          xpReward: 250,
          targetCount: 1,
          completionCriteria: 'Complete a comprehensive assessment or achieve 80%+ on a topic evaluation.',
        },
      ]);

      await ensureVisualQuestionsSeeded();
      await ensureEnhancedCurriculumSeeded();
    } catch (error) {
      syllabusSeedPromise = null;
      throw error;
    }
  })();

  return syllabusSeedPromise;
}
