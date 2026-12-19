import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  getAllEnhancedTopics,
  validateAllEnhancedTopics,
  validateEnhancedTopic,
} from '../src/db/curriculumEnhanced/index.ts';
import { DIFFICULTY_THEMES, SUBJECT_THEMES } from '../src/lib/subjectTheme.ts';

describe('Enhanced Aptitude Curriculum v3 (All 6 Subjects / 106 Topics)', () => {
  const allTopics = getAllEnhancedTopics();

  it('covers all 106 topics across all 6 subjects with exact distribution', () => {
    expect(allTopics.length).toBe(106);

    const bySubject = allTopics.reduce<Record<string, number>>((acc, t) => {
      acc[t.subjectCode] = (acc[t.subjectCode] ?? 0) + 1;
      return acc;
    }, {});

    expect(bySubject).toEqual({
      QUANTITATIVE_APTITUDE: 30,
      LOGICAL_REASONING: 25,
      VERBAL_ABILITY: 22,
      DATA_INTERPRETATION: 10,
      ANALYTICAL_CRITICAL_REASONING: 9,
      NON_VERBAL_REASONING: 10,
    });
  });

  it('passes validateAllEnhancedTopics() with 0 errors', () => {
    const summary = validateAllEnhancedTopics();
    expect(summary.totalTopics).toBe(106);
    expect(summary.validTopics).toBe(106);
    expect(summary.invalidTopics).toBe(0);
    expect(summary.errorCount).toBe(0);
    expect(summary.totalQuestions).toBeGreaterThanOrEqual(2200);
    expect(summary.totalExamples).toBeGreaterThanOrEqual(318);
    expect(summary.totalShortcuts).toBeGreaterThanOrEqual(200);
    expect(summary.totalFormulas).toBeGreaterThanOrEqual(200);
  });

  it('gives every topic >= 3 E/M/H solved examples with >= 2 steps and structured metadata', () => {
    for (const topic of allTopics) {
      const result = validateEnhancedTopic(topic);
      expect(result.issues.filter((i) => i.severity === 'ERROR')).toEqual([]);
      expect(topic.examples.length).toBeGreaterThanOrEqual(3);

      const diffs = new Set(topic.examples.map((ex) => ex.difficulty));
      expect(diffs.has('EASY')).toBe(true);
      expect(diffs.has('MEDIUM')).toBe(true);
      expect(diffs.has('HARD')).toBe(true);

      for (const ex of topic.examples) {
        expect(ex.solutionSteps.length).toBeGreaterThanOrEqual(2);
        expect(ex.givenInfo.trim().length).toBeGreaterThan(0);
        expect(ex.formulaUsed.trim().length).toBeGreaterThan(0);
        expect(ex.methodExplanation.trim().length).toBeGreaterThan(0);
        expect(ex.shortcutUsed.trim().length).toBeGreaterThan(0);
        expect(ex.finalAnswer.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('ensures every non-visual topic has >= 15 unique questions (5E/5M/5H) with 4 distinct options and 1 correct', () => {
    for (const topic of allTopics) {
      if (topic.hasVisualQuestionBank) {
        expect(topic.subjectCode).toBe('NON_VERBAL_REASONING');
        continue;
      }

      expect(topic.questions.length).toBeGreaterThanOrEqual(15);
      const easy = topic.questions.filter((q) => q.difficulty === 'EASY').length;
      const med = topic.questions.filter((q) => q.difficulty === 'MEDIUM').length;
      const hard = topic.questions.filter((q) => q.difficulty === 'HARD').length;
      expect(easy).toBeGreaterThanOrEqual(5);
      expect(med).toBeGreaterThanOrEqual(5);
      expect(hard).toBeGreaterThanOrEqual(5);

      const seenPrompts = new Set<string>();
      for (const q of topic.questions) {
        const key = q.prompt.trim().toLowerCase().replace(/\s+/g, ' ');
        expect(seenPrompts.has(key)).toBe(false);
        seenPrompts.add(key);

        expect(q.options.length).toBe(4);
        const texts = new Set(q.options.map((o) => o.text.trim().toLowerCase()));
        expect(texts.size).toBe(4);
        const correctCount = q.options.filter((o) => o.isCorrect).length;
        expect(correctCount).toBe(1);

        expect(q.formulaUsed.trim().length).toBeGreaterThan(0);
        expect(q.shortcutTip.trim().length).toBeGreaterThan(0);
        expect(q.explanation.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('includes structured shortcutCards and formula workedExamples for every topic', () => {
    for (const topic of allTopics) {
      expect(topic.shortcutCards.length).toBeGreaterThanOrEqual(2);
      for (const sc of topic.shortcutCards) {
        expect(sc.name.trim().length).toBeGreaterThan(0);
        expect(sc.trick.trim().length).toBeGreaterThan(0);
        expect(sc.whenToUse.trim().length).toBeGreaterThan(0);
        expect(sc.workedExample.trim().length).toBeGreaterThan(0);
        expect(sc.timeSaving.trim().length).toBeGreaterThan(0);
        expect(sc.commonMistake.trim().length).toBeGreaterThan(0);
      }

      expect(topic.formulas.length).toBeGreaterThanOrEqual(2);
      for (const f of topic.formulas) {
        expect(f.workedExample.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('defines distinct subject colour themes and E/M/H difficulty themes', () => {
    expect(SUBJECT_THEMES.QUANTITATIVE_APTITUDE.accentName).toBe('blue');
    expect(SUBJECT_THEMES.LOGICAL_REASONING.accentName).toBe('purple');
    expect(SUBJECT_THEMES.VERBAL_ABILITY.accentName).toBe('teal');
    expect(SUBJECT_THEMES.DATA_INTERPRETATION.accentName).toBe('orange');
    expect(SUBJECT_THEMES.ANALYTICAL_CRITICAL_REASONING.accentName).toBe('rose');
    expect(SUBJECT_THEMES.NON_VERBAL_REASONING.accentName).toBe('indigo');

    expect(DIFFICULTY_THEMES.EASY.activeBtn).toContain('emerald');
    expect(DIFFICULTY_THEMES.MEDIUM.activeBtn).toContain('amber');
    expect(DIFFICULTY_THEMES.HARD.activeBtn).toContain('red');
  });

  it('strips answer keys, explanations, formulas, and shortcuts from student GET /topics/:topicId', () => {
    const routeSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/server/routes/v1/aptitudeRoutes.ts'),
      'utf8',
    );
    const getTopicBlock = routeSrc.slice(
      routeSrc.indexOf("router.get('/topics/:topicId'"),
      routeSrc.indexOf("router.post('/topics/:topicId/lesson-complete'"),
    );

    expect(getTopicBlock).not.toContain('questions.explanation');
    expect(getTopicBlock).not.toContain('questions.formulaUsed');
    expect(getTopicBlock).not.toContain('questions.shortcutTip');
    expect(getTopicBlock).not.toContain('questionOptions.isCorrect');

    const submitBlock = routeSrc.slice(
      routeSrc.indexOf("router.post('/questions/:questionId/submit'"),
      routeSrc.indexOf('const TopicAssessmentSchema'),
    );
    expect(submitBlock).toContain('formulaUsed: question.formulaUsed');
    expect(submitBlock).toContain('shortcutTip: question.shortcutTip');
    expect(submitBlock).toContain('correctOptionText = correctOption?.optionText');
  });
});
