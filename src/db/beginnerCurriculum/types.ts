export type CurriculumStatus =
  | 'AUDITED'
  | 'DRAFT'
  | 'PILOT_READY'
  | 'VALIDATED'
  | 'PUBLISHED';

export type BeginnerSectionId =
  | 'understand'
  | 'prerequisites'
  | 'step-by-step'
  | 'formulas'
  | 'worked-examples'
  | 'solving-methods'
  | 'common-mistakes'
  | 'guided-practice'
  | 'independent-practice'
  | 'understanding-check';

export type ExampleLevel =
  | 'ABSOLUTE_BEGINNER'
  | 'EASY'
  | 'MEDIUM'
  | 'PLACEMENT'
  | 'ADVANCED';

export type UnderstandingQuestionKind =
  | 'CONCEPTUAL'
  | 'SIMPLE_APPLICATION'
  | 'INDEPENDENT';

export type OptionLabel = 'A' | 'B' | 'C' | 'D';

export interface EverydayExample {
  scenario: string;
  explanation: string;
}

export interface PrerequisiteItem {
  id: string;
  title: string;
  simpleDefinition: string;
  tinyExample: string;
  quickCalculation: string;
  relatedTopicSlug?: string;
}

export interface ConceptMicroBlock {
  title: string;
  explanation: string;
  visualPattern?: {
    caption: string;
    rows: Array<{ label: string; value: string; note?: string }>;
  };
  takeaway: string;
}

export interface ConceptStepLesson {
  id: string;
  stepNumber: number;
  title: string;
  shortGoal: string;
  whyItMatters: string;
  intro: string;
  microBlocks: ConceptMicroBlock[];
  checkpointQuestion: string;
  checkpointAnswer: string;
}

export interface FormulaSymbolMeaning {
  symbol: string;
  meaning: string;
}

export interface FormulaGuide {
  id: string;
  name: string;
  expression: string;
  variableMeanings: FormulaSymbolMeaning[];
  whyItWorks: string;
  whenToUse: string;
  whenNotToUse: string;
  simpleExample: {
    prompt: string;
    calculation: string;
    result: string;
  };
  placementExample: {
    prompt: string;
    calculation: string;
    result: string;
  };
}

export interface WorkedExample7Part {
  id: string;
  number: number;
  level: ExampleLevel;
  levelLabel: string;
  question: string;
  given: string[];
  toFind: string;
  conceptUsed: string;
  whyThisMethod: string;
  steps: Array<{
    stepTitle: string;
    work: string;
    reason: string;
  }>;
  finalAnswer: string;
  simpleReasoning: string;
}

export interface SolvingMethodComparison {
  id: string;
  problemType: string;
  sampleQuestion: string;
  traditionalMethod: {
    label: string;
    steps: string[];
    timeEstimate: string;
  };
  shortcutMethod: {
    label: string;
    steps: string[];
    timeEstimate: string;
  };
  mentalMathTip: {
    label: string;
    explanation: string;
    bestWhen: string;
  };
  examTip: string;
}

export interface CommonMistakeItem {
  id: string;
  title: string;
  incorrectApproach: string;
  whyItIsWrong: string;
  correctApproach: string;
  quickCheckTip: string;
}

export interface PracticeOption {
  label: OptionLabel;
  text: string;
}

export interface GuidedPracticeItem {
  id: string;
  number: number;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  question: string;
  options: PracticeOption[];
  hints: {
    hint1Concept: string;
    hint2Approach: string;
    hint3FirstStep: string;
  };
  correctOptionLabel: OptionLabel;
  explanation: string;
  revisitSectionId: BeginnerSectionId;
  revisitLabel: string;
}

export interface SanitizedGuidedPracticeItem {
  id: string;
  number: number;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  question: string;
  options: PracticeOption[];
  hints: {
    hint1Concept: string;
    hint2Approach: string;
    hint3FirstStep: string;
  };
  revisitSectionId: BeginnerSectionId;
  revisitLabel: string;
}

export interface UnderstandingCheckItem {
  id: string;
  number: number;
  kind: UnderstandingQuestionKind;
  kindLabel: string;
  question: string;
  options: PracticeOption[];
  correctOptionLabel: OptionLabel;
  explanation: string;
  revisitSectionId: BeginnerSectionId;
  revisitLabel: string;
  prerequisiteHint?: string;
}

export interface SanitizedUnderstandingCheckItem {
  id: string;
  number: number;
  kind: UnderstandingQuestionKind;
  kindLabel: string;
  question: string;
  options: PracticeOption[];
  revisitSectionId: BeginnerSectionId;
  revisitLabel: string;
  prerequisiteHint?: string;
}

export interface IndependentPracticeTier {
  level: 'BEGINNER' | 'EASY' | 'MEDIUM' | 'HARD';
  label: string;
  exerciseTab: 'EX_A' | 'EX_B' | 'EX_C' | 'EX_D';
  description: string;
  goal: string;
}

export interface BeginnerChapterGuide {
  topicSlug: string;
  subjectSlug: string;
  chapterTitle: string;
  status: CurriculumStatus;
  version: number;
  estimatedMinutes: number;
  lastReviewedAt: string;
  understand: {
    oneLineSummary: string;
    whatIsIt: string;
    whyItMatters: string;
    everydayUses: string[];
    placementUses: string[];
    everydayExamples: EverydayExample[];
  };
  prerequisites: PrerequisiteItem[];
  stepByStepConcepts: ConceptStepLesson[];
  formulaGuides: FormulaGuide[];
  workedExamples: WorkedExample7Part[];
  solvingMethods: SolvingMethodComparison[];
  commonMistakes: CommonMistakeItem[];
  guidedPractice: GuidedPracticeItem[];
  independentPractice: {
    guidance: string;
    tiers: IndependentPracticeTier[];
  };
  understandingCheck: UnderstandingCheckItem[];
}

export interface SanitizedBeginnerChapterGuide
  extends Omit<BeginnerChapterGuide, 'guidedPractice' | 'understandingCheck'> {
  guidedPractice: SanitizedGuidedPracticeItem[];
  understandingCheck: SanitizedUnderstandingCheckItem[];
}

export type ValidationDimension =
  | 'conceptual'
  | 'formula'
  | 'example'
  | 'calculation'
  | 'topic_relevance'
  | 'difficulty'
  | 'explanation_completeness'
  | 'language_clarity'
  | 'prerequisite_coverage';

export interface ValidationIssue {
  dimension: ValidationDimension;
  severity: 'error' | 'warning';
  section: string;
  message: string;
}

export interface BeginnerChapterValidationReport {
  topicSlug: string;
  passed: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  counts: {
    prerequisites: number;
    concepts: number;
    formulas: number;
    workedExamples: number;
    solvingMethods: number;
    commonMistakes: number;
    guidedPractice: number;
    understandingCheck: number;
  };
}

export interface CurriculumCompletionEntry {
  topicSlug: string;
  topicName: string;
  subjectSlug: string;
  status: CurriculumStatus;
  hasBeginnerGuide: boolean;
  legacyMistakesCount: number;
  legacyExamplesCount: number;
  legacyPrerequisitesCount: number;
  legacyConceptLength: number;
  shortQuestionExplanations: number;
  gaps: string[];
}

export interface CurriculumCompletionSummary {
  totalTopics: number;
  byStatus: Record<CurriculumStatus, number>;
  pilotReadySlugs: string[];
  topicsWithWeakLegacyContent: number;
  entries: CurriculumCompletionEntry[];
}

const PLACEHOLDER_PATTERN =
  /\b(lorem ipsum|todo|tbd|coming soon|insert example|placeholder|fill in later|sample text)\b/i;

const ASSUMPTIVE_JARGON_PATTERN =
  /\b(obviously|trivially|clearly it follows|as everyone knows|left as an exercise)\b/i;

function checkTextClarity(
  text: string,
  section: string,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
) {
  if (PLACEHOLDER_PATTERN.test(text)) {
    errors.push({
      dimension: 'explanation_completeness',
      severity: 'error',
      section,
      message: 'Contains placeholder or unfinished draft text.',
    });
  }
  if (ASSUMPTIVE_JARGON_PATTERN.test(text)) {
    warnings.push({
      dimension: 'language_clarity',
      severity: 'warning',
      section,
      message: 'Uses assumptive phrasing that may frustrate beginners.',
    });
  }
}

export function validateBeginnerChapter(
  guide: BeginnerChapterGuide,
): BeginnerChapterValidationReport {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  // 1. Conceptual understanding
  if (!guide.understand.oneLineSummary || guide.understand.oneLineSummary.trim().length < 20) {
    errors.push({
      dimension: 'conceptual',
      severity: 'error',
      section: 'understand.oneLineSummary',
      message: 'One-line summary must clearly introduce the topic (at least 20 characters).',
    });
  }
  if (guide.understand.whatIsIt.trim().length < 80) {
    errors.push({
      dimension: 'conceptual',
      severity: 'error',
      section: 'understand.whatIsIt',
      message: 'Topic introduction is too short for a beginner-first explanation.',
    });
  }
  if (guide.understand.everydayExamples.length < 2) {
    errors.push({
      dimension: 'conceptual',
      severity: 'error',
      section: 'understand.everydayExamples',
      message: 'Include at least 2 everyday examples before formulas.',
    });
  }
  if (guide.understand.placementUses.length < 2) {
    errors.push({
      dimension: 'topic_relevance',
      severity: 'error',
      section: 'understand.placementUses',
      message: 'Include at least 2 concrete placement-exam uses.',
    });
  }
  checkTextClarity(guide.understand.whatIsIt, 'understand.whatIsIt', errors, warnings);

  // 2. Prerequisites
  if (guide.prerequisites.length < 3) {
    errors.push({
      dimension: 'prerequisite_coverage',
      severity: 'error',
      section: 'prerequisites',
      message: 'Provide at least 3 foundational prerequisites with tiny examples.',
    });
  }
  for (const prereq of guide.prerequisites) {
    if (!prereq.simpleDefinition.trim() || !prereq.tinyExample.trim() || !prereq.quickCalculation.trim()) {
      errors.push({
        dimension: 'prerequisite_coverage',
        severity: 'error',
        section: `prerequisites.${prereq.id}`,
        message: 'Each prerequisite needs a definition, tiny example, and quick calculation.',
      });
    }
    checkTextClarity(prereq.simpleDefinition, `prerequisites.${prereq.id}`, errors, warnings);
  }

  // 3. Step-by-step concepts
  if (guide.stepByStepConcepts.length < 4) {
    errors.push({
      dimension: 'conceptual',
      severity: 'error',
      section: 'stepByStepConcepts',
      message: 'Provide at least 4 progressive concept lessons.',
    });
  }
  for (const concept of guide.stepByStepConcepts) {
    if (concept.microBlocks.length < 2) {
      errors.push({
        dimension: 'explanation_completeness',
        severity: 'error',
        section: `stepByStepConcepts.${concept.id}`,
        message: 'Each concept lesson should break down into at least 2 small learning blocks.',
      });
    }
    if (!concept.checkpointQuestion.trim() || !concept.checkpointAnswer.trim()) {
      errors.push({
        dimension: 'conceptual',
        severity: 'error',
        section: `stepByStepConcepts.${concept.id}`,
        message: 'Each concept lesson must include a quick self-check question and answer.',
      });
    }
    checkTextClarity(concept.intro, `stepByStepConcepts.${concept.id}.intro`, errors, warnings);
  }

  // 4. Formula guides
  if (guide.formulaGuides.length < 2) {
    errors.push({
      dimension: 'formula',
      severity: 'error',
      section: 'formulaGuides',
      message: 'Include at least 2 thoroughly explained formulas.',
    });
  }
  for (const fg of guide.formulaGuides) {
    if (fg.variableMeanings.length === 0) {
      errors.push({
        dimension: 'formula',
        severity: 'error',
        section: `formulaGuides.${fg.id}`,
        message: 'Every formula must explain the meaning of its symbols/variables.',
      });
    }
    if (!fg.whyItWorks.trim() || !fg.whenToUse.trim() || !fg.whenNotToUse.trim()) {
      errors.push({
        dimension: 'formula',
        severity: 'error',
        section: `formulaGuides.${fg.id}`,
        message: 'Every formula must explain why it works, when to use it, and when NOT to use it.',
      });
    }
    if (!fg.simpleExample.result.trim() || !fg.placementExample.result.trim()) {
      errors.push({
        dimension: 'calculation',
        severity: 'error',
        section: `formulaGuides.${fg.id}`,
        message: 'Every formula needs both a simple example and a placement application example.',
      });
    }
    checkTextClarity(fg.whyItWorks, `formulaGuides.${fg.id}.whyItWorks`, errors, warnings);
  }

  // 5. Worked examples (7-part progressive structure)
  if (guide.workedExamples.length < 5) {
    errors.push({
      dimension: 'example',
      severity: 'error',
      section: 'workedExamples',
      message: 'Provide at least 5 progressive worked examples.',
    });
  }
  const uniqueLevels = new Set(guide.workedExamples.map((e) => e.level));
  if (uniqueLevels.size < 3) {
    errors.push({
      dimension: 'difficulty',
      severity: 'error',
      section: 'workedExamples',
      message: 'Worked examples must progress across at least 3 difficulty levels.',
    });
  }
  for (const ex of guide.workedExamples) {
    if (
      ex.given.length === 0 ||
      !ex.toFind.trim() ||
      !ex.conceptUsed.trim() ||
      !ex.whyThisMethod.trim() ||
      ex.steps.length < 2 ||
      !ex.finalAnswer.trim() ||
      !ex.simpleReasoning.trim()
    ) {
      errors.push({
        dimension: 'example',
        severity: 'error',
        section: `workedExamples.${ex.id}`,
        message: 'Each worked example must include all 7 parts (given, toFind, concept, why, steps, answer, reasoning).',
      });
    }
    checkTextClarity(ex.simpleReasoning, `workedExamples.${ex.id}.simpleReasoning`, errors, warnings);
  }

  // 6. Solving methods comparison
  if (guide.solvingMethods.length < 2) {
    errors.push({
      dimension: 'calculation',
      severity: 'error',
      section: 'solvingMethods',
      message: 'Include at least 2 traditional vs. shortcut vs. mental-math comparisons.',
    });
  }

  // 7. Common mistakes
  if (guide.commonMistakes.length < 5) {
    errors.push({
      dimension: 'explanation_completeness',
      severity: 'error',
      section: 'commonMistakes',
      message: 'Provide at least 5 common mistakes with wrong approach, reason, and correction.',
    });
  }
  for (const cm of guide.commonMistakes) {
    if (!cm.incorrectApproach.trim() || !cm.whyItIsWrong.trim() || !cm.correctApproach.trim()) {
      errors.push({
        dimension: 'explanation_completeness',
        severity: 'error',
        section: `commonMistakes.${cm.id}`,
        message: 'Each common mistake needs incorrect approach, why it is wrong, and correct approach.',
      });
    }
  }

  // 8. Guided practice
  if (guide.guidedPractice.length < 4) {
    errors.push({
      dimension: 'difficulty',
      severity: 'error',
      section: 'guidedPractice',
      message: 'Provide at least 4 guided practice items.',
    });
  }
  const seenGuidedIds = new Set<string>();
  for (const gp of guide.guidedPractice) {
    if (seenGuidedIds.has(gp.id)) {
      errors.push({
        dimension: 'topic_relevance',
        severity: 'error',
        section: `guidedPractice.${gp.id}`,
        message: 'Duplicate guided practice ID.',
      });
    }
    seenGuidedIds.add(gp.id);
    if (gp.options.length !== 4) {
      errors.push({
        dimension: 'calculation',
        severity: 'error',
        section: `guidedPractice.${gp.id}`,
        message: 'Guided practice items must have exactly 4 options (A-D).',
      });
    }
    if (!gp.hints.hint1Concept.trim() || !gp.hints.hint2Approach.trim() || !gp.hints.hint3FirstStep.trim()) {
      errors.push({
        dimension: 'explanation_completeness',
        severity: 'error',
        section: `guidedPractice.${gp.id}`,
        message: 'Each guided practice item requires 3 progressive hints.',
      });
    }
    const hintText = `${gp.hints.hint1Concept} ${gp.hints.hint2Approach} ${gp.hints.hint3FirstStep}`;
    if (/\bthe answer is\b|\boption [A-D] is correct\b/i.test(hintText)) {
      errors.push({
        dimension: 'language_clarity',
        severity: 'error',
        section: `guidedPractice.${gp.id}.hints`,
        message: 'Hints must guide the student without revealing the final answer.',
      });
    }
  }

  // 9. Independent practice tiers
  if (guide.independentPractice.tiers.length < 4) {
    errors.push({
      dimension: 'difficulty',
      severity: 'error',
      section: 'independentPractice.tiers',
      message: 'Include all 4 progressive independent practice tiers (Beginner/Easy/Medium/Hard).',
    });
  }

  // 10. Understanding check
  if (guide.understandingCheck.length < 4) {
    errors.push({
      dimension: 'conceptual',
      severity: 'error',
      section: 'understandingCheck',
      message: 'Include at least 4 understanding check questions.',
    });
  }
  const kinds = new Set(guide.understandingCheck.map((q) => q.kind));
  if (!kinds.has('CONCEPTUAL') || !kinds.has('SIMPLE_APPLICATION') || !kinds.has('INDEPENDENT')) {
    errors.push({
      dimension: 'difficulty',
      severity: 'error',
      section: 'understandingCheck',
      message: 'Understanding check must include CONCEPTUAL, SIMPLE_APPLICATION, and INDEPENDENT questions.',
    });
  }

  return {
    topicSlug: guide.topicSlug,
    passed: errors.length === 0,
    errors,
    warnings,
    counts: {
      prerequisites: guide.prerequisites.length,
      concepts: guide.stepByStepConcepts.length,
      formulas: guide.formulaGuides.length,
      workedExamples: guide.workedExamples.length,
      solvingMethods: guide.solvingMethods.length,
      commonMistakes: guide.commonMistakes.length,
      guidedPractice: guide.guidedPractice.length,
      understandingCheck: guide.understandingCheck.length,
    },
  };
}

/**
 * Strips answer keys and explanations before sending guided practice and
 * understanding check items to the student browser.
 */
export function sanitizeBeginnerGuideForClient(
  guide: BeginnerChapterGuide,
): SanitizedBeginnerChapterGuide {
  return {
    ...guide,
    guidedPractice: guide.guidedPractice.map(
      ({
        correctOptionLabel: _omitAnswer,
        explanation: _omitExplanation,
        ...rest
      }) => rest,
    ),
    understandingCheck: guide.understandingCheck.map(
      ({
        correctOptionLabel: _omitAnswer,
        explanation: _omitExplanation,
        ...rest
      }) => rest,
    ),
  };
}
