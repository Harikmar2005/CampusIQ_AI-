import type { EnhancedTopicContent } from '../curriculumEnhanced/types.ts';

export type TopicLifecycleStatus =
  | 'AUDITED'
  | 'NEEDS_IMPROVEMENT'
  | 'CONTENT_REVISED'
  | 'INDEPENDENTLY_VALIDATED'
  | 'TRAINER_REVIEWED'
  | 'PUBLISHED';

export type QualityCheckCategory =
  | 'mathematical_correctness'
  | 'logical_validity'
  | 'option_uniqueness'
  | 'distractor_quality'
  | 'explanation_completeness'
  | 'explanation_answer_consistency'
  | 'duplication'
  | 'difficulty_distribution'
  | 'difficulty_suitability'
  | 'topic_relevance'
  | 'example_formula_relevance'
  | 'beginner_readability'
  | 'visual_diagram_validity';

export interface QualityIssue {
  category: QualityCheckCategory;
  severity: 'error' | 'warning';
  topicSlug: string;
  questionIndex?: number;
  promptSnippet?: string;
  message: string;
}

export interface TopicAuditReport {
  topicSlug: string;
  topicName: string;
  subjectCode: EnhancedTopicContent['subjectCode'];
  lifecycleStatus: TopicLifecycleStatus;
  hasBeginnerGuide: boolean;
  textQuestionCount: number;
  visualQuestionCount: number;
  combinedQuestionCount: number;
  difficultyCounts: { EASY: number; MEDIUM: number; HARD: number };
  answerLetterDistribution: Record<'A' | 'B' | 'C' | 'D', number>;
  duplicateExactPrompts: number;
  maxStructuralTemplateCount: number;
  duplicateOptionQuestions: number;
  invalidAnswerCountQuestions: number;
  shortExplanationsUnder40: number;
  shortExplanationsUnder80: number;
  missingPrerequisites: boolean;
  shortConceptExplanation: boolean;
  fewFormulas: boolean;
  fewMistakes: boolean;
  fewExamples: boolean;
  unmatchedExampleFormulas: number;
  placeholderHits: number;
  mathVerificationErrors: number;
  errorCount: number;
  warningCount: number;
  issues: QualityIssue[];
}

export interface CurriculumAuditSummary {
  generatedAt: string;
  totalTopics: number;
  totalTextQuestions: number;
  totalVisualQuestions: number;
  visualRejectedCount: number;
  byStatus: Record<TopicLifecycleStatus, number>;
  bySubject: Record<
    string,
    {
      topics: number;
      textQuestions: number;
      visualQuestions: number;
      topicsBelow30Combined: number;
      topicsWithErrors: number;
      duplicatePrompts: number;
      duplicateOptionQuestions: number;
      shortExplanationsUnder40: number;
    }
  >;
  globalIssueCounts: {
    topicsBelow30Text: number;
    topicsBelow30Combined: number;
    topicsWithStructuralDuplication: number;
    duplicateExactPrompts: number;
    duplicateOptionQuestions: number;
    invalidAnswerCountQuestions: number;
    shortExplanationsUnder40: number;
    shortExplanationsUnder80: number;
    unmatchedExampleFormulas: number;
    missingPrerequisitesTopics: number;
    shortConceptTopics: number;
    fewMistakesTopics: number;
    fewExamplesTopics: number;
    mathVerificationErrors: number;
  };
  topics: TopicAuditReport[];
}

/**
 * 9-part structured explanation schema for reference-grade questions.
 */
export interface StructuredExplanation9Part {
  whatQuestionAsks: string;
  givenInformation: string;
  relevantConcept: string;
  whyThisMethod: string;
  solutionSteps: string[];
  verificationCheck: string;
  correctOptionReason: string;
  whyDistractorsAreWrong: string;
  shortcutTip?: string;
}

export function formatStructuredExplanation(parts: StructuredExplanation9Part): string {
  const lines = [
    `What is asked: ${parts.whatQuestionAsks}`,
    `Given: ${parts.givenInformation}`,
    `Concept: ${parts.relevantConcept}`,
    `Why this method: ${parts.whyThisMethod}`,
    `Steps: ${parts.solutionSteps.map((s, i) => `(${i + 1}) ${s}`).join(' ')}`,
    `Verify: ${parts.verificationCheck}`,
    `Correct option: ${parts.correctOptionReason}`,
    `Why other options are wrong: ${parts.whyDistractorsAreWrong}`,
  ];
  if (parts.shortcutTip) {
    lines.push(`Shortcut: ${parts.shortcutTip}`);
  }
  return lines.join(' ');
}
