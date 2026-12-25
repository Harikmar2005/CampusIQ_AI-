import { getAllEnhancedTopics } from '../curriculumEnhanced/index.ts';
import { getBeginnerChapterBySlug } from '../beginnerCurriculum/index.ts';
import { buildValidatedVisualBank } from '../visualBank/index.ts';
import type {
  CurriculumAuditSummary,
  TopicAuditReport,
  TopicLifecycleStatus,
} from './types.ts';
import {
  normalizeOptionText,
  normalizeText,
  promptSkeleton,
  validateTopicIndependently,
} from './validators.ts';

export * from './types.ts';
export * from './validators.ts';

/**
 * Explicit lifecycle status overrides for chapters that have completed
 * content revision, independent validation, or trainer review.
 * Never mark a chapter TRAINER_REVIEWED or PUBLISHED without actual review!
 */
const LIFECYCLE_STATUS_OVERRIDES: Record<string, TopicLifecycleStatus> = {
  'quantitative-aptitude--number-system': 'INDEPENDENTLY_VALIDATED',
};

export function registerTopicLifecycleStatus(
  topicSlug: string,
  status: TopicLifecycleStatus,
): void {
  LIFECYCLE_STATUS_OVERRIDES[topicSlug] = status;
}

export function runFullCurriculumAudit(options?: {
  referenceSlugs?: string[];
  statusOverrides?: Record<string, TopicLifecycleStatus>;
}): CurriculumAuditSummary {
  const topics = getAllEnhancedTopics();
  const visual = buildValidatedVisualBank();
  const referenceSet = new Set(options?.referenceSlugs ?? []);
  const overrides = { ...LIFECYCLE_STATUS_OVERRIDES, ...(options?.statusOverrides ?? {}) };

  const byStatus: Record<TopicLifecycleStatus, number> = {
    AUDITED: 0,
    NEEDS_IMPROVEMENT: 0,
    CONTENT_REVISED: 0,
    INDEPENDENTLY_VALIDATED: 0,
    TRAINER_REVIEWED: 0,
    PUBLISHED: 0,
  };

  const bySubject: CurriculumAuditSummary['bySubject'] = {};
  const globalIssueCounts: CurriculumAuditSummary['globalIssueCounts'] = {
    topicsBelow30Text: 0,
    topicsBelow30Combined: 0,
    topicsWithStructuralDuplication: 0,
    duplicateExactPrompts: 0,
    duplicateOptionQuestions: 0,
    invalidAnswerCountQuestions: 0,
    shortExplanationsUnder40: 0,
    shortExplanationsUnder80: 0,
    unmatchedExampleFormulas: 0,
    missingPrerequisitesTopics: 0,
    shortConceptTopics: 0,
    fewMistakesTopics: 0,
    fewExamplesTopics: 0,
    mathVerificationErrors: 0,
  };

  const reports: TopicAuditReport[] = [];

  for (const t of topics) {
    const visualCount = visual.report.byTopic[t.slug] ?? 0;
    const hasBeginnerGuide = Boolean(getBeginnerChapterBySlug(t.slug));
    const requireRef = referenceSet.has(t.slug);

    const issues = validateTopicIndependently(t, {
      visualQuestionCount: visualCount,
      hasBeginnerGuide,
      requireReferenceGrade: requireRef,
    });

    const difficultyCounts = { EASY: 0, MEDIUM: 0, HARD: 0 };
    const answerLetterDistribution: Record<'A' | 'B' | 'C' | 'D', number> = {
      A: 0,
      B: 0,
      C: 0,
      D: 0,
    };
    const seenExact = new Set<string>();
    const skelCounts = new Map<string, number>();
    let duplicateExactPrompts = 0;
    let duplicateOptionQuestions = 0;
    let invalidAnswerCountQuestions = 0;
    let shortExplanationsUnder40 = 0;
    let shortExplanationsUnder80 = 0;

    for (const q of t.questions) {
      difficultyCounts[q.difficulty] += 1;
      const ep = normalizeText(q.prompt);
      if (seenExact.has(ep)) duplicateExactPrompts += 1;
      seenExact.add(ep);

      const sk = promptSkeleton(q.prompt);
      skelCounts.set(sk, (skelCounts.get(sk) ?? 0) + 1);

      const correctOpts = q.options.filter((o) => o.isCorrect);
      if (correctOpts.length !== 1 || q.options.length !== 4) {
        invalidAnswerCountQuestions += 1;
      } else {
        answerLetterDistribution[correctOpts[0].label] += 1;
      }

      const optNorms = new Set(q.options.map((o) => normalizeOptionText(o.text)));
      if (optNorms.size < q.options.length) duplicateOptionQuestions += 1;

      const len = q.explanation.trim().length;
      if (len < 40) shortExplanationsUnder40 += 1;
      if (len < 80) shortExplanationsUnder80 += 1;
    }

    const maxStructuralTemplateCount = Math.max(0, ...Array.from(skelCounts.values()));
    const errorCount = issues.filter((i) => i.severity === 'error').length;
    const warningCount = issues.filter((i) => i.severity === 'warning').length;
    const unmatchedExampleFormulas = issues.filter(
      (i) => i.category === 'example_formula_relevance',
    ).length;
    const mathVerificationErrors = issues.filter(
      (i) => i.category === 'mathematical_correctness',
    ).length;
    const placeholderHits = issues.filter((i) => i.category === 'topic_relevance').length;

    const missingPrerequisites = t.prerequisites.length < 2;
    const shortConceptExplanation = t.conceptExplanation.trim().length < 250;
    const fewFormulas = t.formulas.length < 2;
    const fewMistakes = t.commonMistakes.length < 5;
    const fewExamples = t.examples.length < 5;

    let lifecycleStatus: TopicLifecycleStatus = overrides[t.slug] ?? 'AUDITED';
    if (!overrides[t.slug]) {
      const hasStructuralIssue =
        errorCount > 0 ||
        duplicateExactPrompts > 0 ||
        duplicateOptionQuestions > 0 ||
        t.questions.length + visualCount < 30 ||
        shortExplanationsUnder40 > 0 ||
        maxStructuralTemplateCount >= 5;
      lifecycleStatus = hasStructuralIssue ? 'NEEDS_IMPROVEMENT' : 'AUDITED';
    }

    byStatus[lifecycleStatus] += 1;

    if (!bySubject[t.subjectCode]) {
      bySubject[t.subjectCode] = {
        topics: 0,
        textQuestions: 0,
        visualQuestions: 0,
        topicsBelow30Combined: 0,
        topicsWithErrors: 0,
        duplicatePrompts: 0,
        duplicateOptionQuestions: 0,
        shortExplanationsUnder40: 0,
      };
    }
    const sb = bySubject[t.subjectCode];
    sb.topics += 1;
    sb.textQuestions += t.questions.length;
    sb.visualQuestions += visualCount;
    if (t.questions.length + visualCount < 30) sb.topicsBelow30Combined += 1;
    if (errorCount > 0) sb.topicsWithErrors += 1;
    sb.duplicatePrompts += duplicateExactPrompts;
    sb.duplicateOptionQuestions += duplicateOptionQuestions;
    sb.shortExplanationsUnder40 += shortExplanationsUnder40;

    if (t.questions.length < 30) globalIssueCounts.topicsBelow30Text += 1;
    if (t.questions.length + visualCount < 30) globalIssueCounts.topicsBelow30Combined += 1;
    if (maxStructuralTemplateCount >= 5) globalIssueCounts.topicsWithStructuralDuplication += 1;
    globalIssueCounts.duplicateExactPrompts += duplicateExactPrompts;
    globalIssueCounts.duplicateOptionQuestions += duplicateOptionQuestions;
    globalIssueCounts.invalidAnswerCountQuestions += invalidAnswerCountQuestions;
    globalIssueCounts.shortExplanationsUnder40 += shortExplanationsUnder40;
    globalIssueCounts.shortExplanationsUnder80 += shortExplanationsUnder80;
    globalIssueCounts.unmatchedExampleFormulas += unmatchedExampleFormulas;
    if (missingPrerequisites) globalIssueCounts.missingPrerequisitesTopics += 1;
    if (shortConceptExplanation) globalIssueCounts.shortConceptTopics += 1;
    if (fewMistakes) globalIssueCounts.fewMistakesTopics += 1;
    if (fewExamples) globalIssueCounts.fewExamplesTopics += 1;
    globalIssueCounts.mathVerificationErrors += mathVerificationErrors;

    reports.push({
      topicSlug: t.slug,
      topicName: t.topicName,
      subjectCode: t.subjectCode,
      lifecycleStatus,
      hasBeginnerGuide,
      textQuestionCount: t.questions.length,
      visualQuestionCount: visualCount,
      combinedQuestionCount: t.questions.length + visualCount,
      difficultyCounts,
      answerLetterDistribution,
      duplicateExactPrompts,
      maxStructuralTemplateCount,
      duplicateOptionQuestions,
      invalidAnswerCountQuestions,
      shortExplanationsUnder40,
      shortExplanationsUnder80,
      missingPrerequisites,
      shortConceptExplanation,
      fewFormulas,
      fewMistakes,
      fewExamples,
      unmatchedExampleFormulas,
      placeholderHits,
      mathVerificationErrors,
      errorCount,
      warningCount,
      issues,
    });
  }

  return {
    generatedAt: new Date().toISOString(),
    totalTopics: topics.length,
    totalTextQuestions: reports.reduce((s, r) => s + r.textQuestionCount, 0),
    totalVisualQuestions: visual.report.validCount,
    visualRejectedCount: visual.report.rejectedCount,
    byStatus,
    bySubject,
    globalIssueCounts,
    topics: reports,
  };
}
