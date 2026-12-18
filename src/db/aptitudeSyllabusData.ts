export type SubjectCode =
  | 'QUANTITATIVE_APTITUDE'
  | 'LOGICAL_REASONING'
  | 'VERBAL_ABILITY'
  | 'DATA_INTERPRETATION'
  | 'ANALYTICAL_CRITICAL_REASONING'
  | 'NON_VERBAL_REASONING';

export interface SyllabusTopicSeed {
  name: string;
  slug: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  estimatedMinutes: number;
  summary: string;
  formulas: Array<{ title: string; expression: string; usageNotes: string }>;
  shortcuts: string[];
  examples: Array<{
    title: string;
    problemStatement: string;
    solutionSteps: string[];
    finalAnswer: string;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  }>;
  questions: Array<{
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    prompt: string;
    options: Array<{ label: string; text: string; isCorrect: boolean }>;
    explanation: string;
  }>;
}

export interface SyllabusSubjectSeed {
  code: SubjectCode;
  name: string;
  description: string;
  categoryDomain: string;
  topics: string[];
}

function slugify(subjectCode: string, topicName: string): string {
  const prefix = subjectCode.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const body = topicName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `${prefix}--${body}`;
}

export const APTITUDE_SUBJECTS_SPEC: SyllabusSubjectSeed[] = [
  {
    code: 'QUANTITATIVE_APTITUDE',
    name: 'Quantitative Aptitude',
    description:
      'Arithmetic, number theory, algebra, probability, geometry, and speed-based problem solving tested in campus hiring.',
    categoryDomain: 'QUANTITATIVE',
    topics: [
      'Number System',
      'HCF and LCM',
      'Simplification',
      'Divisibility Rules',
      'Percentages',
      'Profit and Loss',
      'Discount',
      'Simple Interest',
      'Compound Interest',
      'Ratio and Proportion',
      'Partnership',
      'Average',
      'Problems on Ages',
      'Mixtures and Allegations',
      'Time and Work',
      'Pipes and Cisterns',
      'Time Speed and Distance',
      'Trains',
      'Boats and Streams',
      'Races and Games',
      'Clocks',
      'Calendars',
      'Permutations and Combinations',
      'Probability',
      'Series and Progressions',
      'Mensuration',
      'Geometry',
      'Data Interpretation',
      'Data Sufficiency',
      'Algebra',
    ],
  },
  {
    code: 'LOGICAL_REASONING',
    name: 'Logical Reasoning',
    description:
      'Deductive structures, sequential patterns, arrangements, syllogisms, and analytical puzzles.',
    categoryDomain: 'LOGICAL',
    topics: [
      'Number Series',
      'Alphabet Series',
      'Coding and Decoding',
      'Blood Relations',
      'Direction Sense',
      'Ranking and Ordering',
      'Seating Arrangements',
      'Linear Arrangements',
      'Circular Arrangements',
      'Puzzles',
      'Syllogisms',
      'Statement and Conclusion',
      'Statement and Assumption',
      'Cause and Effect',
      'Analogy',
      'Classification',
      'Odd One Out',
      'Venn Diagrams',
      'Input and Output',
      'Data Sufficiency',
      'Logical Deduction',
      'Decision Making',
      'Clocks and Calendars',
      'Non-verbal Reasoning',
      'Cubes and Dice',
    ],
  },
  {
    code: 'VERBAL_ABILITY',
    name: 'Verbal Ability',
    description:
      'Grammar precision, sentence structure, vocabulary, reading comprehension, and paragraph coherence.',
    categoryDomain: 'VERBAL',
    topics: [
      'Parts of Speech',
      'Nouns and Pronouns',
      'Articles',
      'Tenses',
      'Subject-Verb Agreement',
      'Prepositions',
      'Conjunctions',
      'Active and Passive Voice',
      'Direct and Indirect Speech',
      'Sentence Correction',
      'Error Spotting',
      'Fill in the Blanks',
      'Synonyms',
      'Antonyms',
      'Idioms and Phrases',
      'One-word Substitution',
      'Reading Comprehension',
      'Para Jumbles',
      'Sentence Completion',
      'Cloze Test',
      'Vocabulary Building',
      'Sentence Rearrangement',
    ],
  },
  {
    code: 'DATA_INTERPRETATION',
    name: 'Data Interpretation',
    description:
      'Rapid extraction, ratio comparison, and quantitative estimation across charts, tables, and caselets.',
    categoryDomain: 'QUANTITATIVE',
    topics: [
      'Tables',
      'Bar Graphs',
      'Line Graphs',
      'Pie Charts',
      'Histograms',
      'Caselet DI',
      'Mixed Graphs',
      'Data Comparison',
      'Missing Data',
      'Data Sufficiency',
    ],
  },
  {
    code: 'ANALYTICAL_CRITICAL_REASONING',
    name: 'Analytical and Critical Reasoning',
    description:
      'Evaluating argument validity, implicit assumptions, strengthening/weakening evidence, and decision tradeoffs.',
    categoryDomain: 'LOGICAL',
    topics: [
      'Critical Reasoning',
      'Logical Arguments',
      'Strengthening Arguments',
      'Weakening Arguments',
      'Assumptions',
      'Inferences',
      'Course of Action',
      'Cause and Effect',
      'Decision Analysis',
    ],
  },
  {
    code: 'NON_VERBAL_REASONING',
    name: 'Non-Verbal Reasoning',
    description:
      'Spatial transformations, geometric pattern progression, mirror/water symmetry, and visual reasoning.',
    categoryDomain: 'LOGICAL',
    topics: [
      'Figure Series',
      'Figure Classification',
      'Mirror Images',
      'Water Images',
      'Paper Folding',
      'Paper Cutting',
      'Embedded Figures',
      'Figure Completion',
      'Pattern Recognition',
      'Spatial Reasoning',
    ],
  },
];

// Curated detailed question & formula overrides for high-frequency placement topics
const CURATED_TOPICS: Record<string, Partial<SyllabusTopicSeed>> = {
  'Number System': {
    difficulty: 'MEDIUM',
    formulas: [
      { title: 'Division Algorithm', expression: 'Dividend = (Divisor × Quotient) + Remainder', usageNotes: 'Remainder is always 0 <= r < Divisor.' },
      { title: 'Sum of First n Natural Numbers', expression: 'S_n = n(n + 1) / 2', usageNotes: 'Useful for consecutive series and missing digit problems.' },
      { title: 'Euler / Cyclicity of Unit Digits', expression: 'a^n mod 10 repeats every 4 powers (max)', usageNotes: 'Divide exponent by 4; if remainder is 0, use exponent 4.' },
    ],
    shortcuts: [
      'Use unit-digit cyclicity (cycle length 1, 2, or 4) to solve large power remainder questions in under 15 seconds.',
      'For trailing zeroes in n!, sum floor(n / 5^k) for k >= 1.',
    ],
    questions: [
      {
        difficulty: 'EASY',
        prompt: 'How many trailing zeroes are present in 125! (125 factorial)?',
        options: [
          { label: 'A', text: '28', isCorrect: false },
          { label: 'B', text: '31', isCorrect: true },
          { label: 'C', text: '30', isCorrect: false },
          { label: 'D', text: '25', isCorrect: false },
        ],
        explanation: 'Count factors of 5: floor(125/5) + floor(125/25) + floor(125/125) = 25 + 5 + 1 = 31.',
      },
      {
        difficulty: 'MEDIUM',
        prompt: 'What is the unit digit of 7^2027 + 3^2026?',
        options: [
          { label: 'A', text: '2', isCorrect: true },
          { label: 'B', text: '4', isCorrect: false },
          { label: 'C', text: '6', isCorrect: false },
          { label: 'D', text: '8', isCorrect: false },
        ],
        explanation: '2027 mod 4 = 3, so 7^3 ends in 3. 2026 mod 4 = 2, so 3^2 ends in 9. 3 + 9 = 12, unit digit 2.',
      },
      {
        difficulty: 'HARD',
        prompt: 'Find the remainder when 2^99 is divided by 7.',
        options: [
          { label: 'A', text: '1', isCorrect: true },
          { label: 'B', text: '2', isCorrect: false },
          { label: 'C', text: '4', isCorrect: false },
          { label: 'D', text: '6', isCorrect: false },
        ],
        explanation: '2^3 = 8 ≡ 1 (mod 7). Since 99 = 3 × 33, 2^99 = (2^3)^33 ≡ 1^33 = 1 (mod 7).',
      },
    ],
  },
  'Percentages': {
    difficulty: 'EASY',
    formulas: [
      { title: 'Percentage Change', expression: '% Change = ((New - Old) / Old) × 100', usageNotes: 'Always divide by the original baseline value.' },
      { title: 'Successive Percentage Change', expression: 'Net % = a + b + (ab / 100)', usageNotes: 'Use negative sign for decreases or discounts.' },
    ],
    shortcuts: [
      'Memorize fraction equivalents: 1/6 = 16.67%, 1/7 = 14.28%, 1/8 = 12.5%, 1/9 = 11.11%, 1/12 = 8.33%.',
      'If price rises by 1/x, consumption must drop by 1/(x+1) to keep expenditure constant.',
    ],
    questions: [
      {
        difficulty: 'EASY',
        prompt: 'A student scores 144 marks out of 180 in an aptitude test. What is the percentage score?',
        options: [
          { label: 'A', text: '75%', isCorrect: false },
          { label: 'B', text: '80%', isCorrect: true },
          { label: 'C', text: '82%', isCorrect: false },
          { label: 'D', text: '85%', isCorrect: false },
        ],
        explanation: '(144 / 180) × 100 = (4 / 5) × 100 = 80%.',
      },
      {
        difficulty: 'MEDIUM',
        prompt: 'If a laptop price increases by 25% and then decreases by 20%, what is the net percentage change?',
        options: [
          { label: 'A', text: '5% increase', isCorrect: false },
          { label: 'B', text: '0% (No change)', isCorrect: true },
          { label: 'C', text: '5% decrease', isCorrect: false },
          { label: 'D', text: '2.5% decrease', isCorrect: false },
        ],
        explanation: 'Net change = 25 - 20 + (25 × -20)/100 = 5 - 5 = 0%.',
      },
      {
        difficulty: 'HARD',
        prompt: 'The price of cloud compute credits increases by 25%. By what percentage should usage be reduced so total monthly spend stays unchanged?',
        options: [
          { label: 'A', text: '25%', isCorrect: false },
          { label: 'B', text: '20%', isCorrect: true },
          { label: 'C', text: '16.67%', isCorrect: false },
          { label: 'D', text: '18%', isCorrect: false },
        ],
        explanation: 'Reduction = [25 / (100 + 25)] × 100 = (25 / 125) × 100 = 20%.',
      },
    ],
  },
  'Time and Work': {
    difficulty: 'MEDIUM',
    formulas: [
      { title: 'Work Rate Relation', expression: 'Work = Rate × Time', usageNotes: 'If A finishes work in d days, 1-day work = 1/d.' },
      { title: 'Man-Days Equivalence', expression: '(M1 × D1 × H1) / W1 = (M2 × D2 × H2) / W2', usageNotes: 'Apply when comparing workforce capacity across tasks.' },
    ],
    shortcuts: [
      'Assume Total Work = LCM of individual days to eliminate fractions completely.',
      'Efficiency is inversely proportional to time taken for the same work.',
    ],
    questions: [
      {
        difficulty: 'EASY',
        prompt: 'A can finish a module in 10 days and B in 15 days. How many days will they take working together?',
        options: [
          { label: 'A', text: '5 days', isCorrect: false },
          { label: 'B', text: '6 days', isCorrect: true },
          { label: 'C', text: '7.5 days', isCorrect: false },
          { label: 'D', text: '8 days', isCorrect: false },
        ],
        explanation: 'Total work = LCM(10, 15) = 30 units. Combined rate = 3 + 2 = 5 units/day. Days = 30/5 = 6.',
      },
      {
        difficulty: 'MEDIUM',
        prompt: 'A is twice as fast as B. Together they complete a sprint in 12 days. How many days would B take alone?',
        options: [
          { label: 'A', text: '24 days', isCorrect: false },
          { label: 'B', text: '30 days', isCorrect: false },
          { label: 'C', text: '36 days', isCorrect: true },
          { label: 'D', text: '18 days', isCorrect: false },
        ],
        explanation: 'Efficiency ratio A:B = 2:1. Combined rate = 3 units/day. Total work = 3 × 12 = 36 units. B alone = 36 / 1 = 36 days.',
      },
      {
        difficulty: 'HARD',
        prompt: '12 engineers working 8 hours/day complete a release in 10 days. How many days will 16 engineers working 6 hours/day take for the same work?',
        options: [
          { label: 'A', text: '8 days', isCorrect: false },
          { label: 'B', text: '10 days', isCorrect: true },
          { label: 'C', text: '12 days', isCorrect: false },
          { label: 'D', text: '9 days', isCorrect: false },
        ],
        explanation: '12 × 8 × 10 = 16 × 6 × D2 => 960 = 96 × D2 => D2 = 10 days.',
      },
    ],
  },
  'Probability': {
    difficulty: 'HARD',
    formulas: [
      { title: 'Classical Probability', expression: 'P(E) = n(E) / n(S)', usageNotes: 'Always verify equally likely sample space outcomes.' },
      { title: 'Complement Rule', expression: 'P(not E) = 1 - P(E)', usageNotes: 'Ideal for "at least one" probability questions.' },
    ],
    shortcuts: [
      'Whenever a question asks for "at least one", compute 1 - P(none).',
      'For independent events, multiply probabilities along branches; for mutually exclusive events, add.',
    ],
    questions: [
      {
        difficulty: 'EASY',
        prompt: 'Two fair six-sided dice are rolled simultaneously. What is the probability of getting a sum of 9?',
        options: [
          { label: 'A', text: '1/9', isCorrect: true },
          { label: 'B', text: '1/6', isCorrect: false },
          { label: 'C', text: '1/12', isCorrect: false },
          { label: 'D', text: '5/36', isCorrect: false },
        ],
        explanation: 'Favorable pairs: (3,6), (4,5), (5,4), (6,3) = 4 outcomes out of 36. 4/36 = 1/9.',
      },
      {
        difficulty: 'MEDIUM',
        prompt: 'A bag has 4 red and 6 blue tokens. Two tokens are drawn without replacement. What is the probability both are red?',
        options: [
          { label: 'A', text: '2/15', isCorrect: true },
          { label: 'B', text: '4/25', isCorrect: false },
          { label: 'C', text: '1/5', isCorrect: false },
          { label: 'D', text: '3/15', isCorrect: false },
        ],
        explanation: 'P = (4/10) × (3/9) = 12/90 = 2/15.',
      },
      {
        difficulty: 'HARD',
        prompt: 'A candidate applies to 3 companies independently with selection probabilities 1/3, 1/4, and 1/5. What is the probability of getting at least one offer?',
        options: [
          { label: 'A', text: '3/5', isCorrect: true },
          { label: 'B', text: '2/5', isCorrect: false },
          { label: 'C', text: '1/2', isCorrect: false },
          { label: 'D', text: '47/60', isCorrect: false },
        ],
        explanation: 'P(none) = (2/3) × (3/4) × (4/5) = 2/5. Therefore P(at least one) = 1 - 2/5 = 3/5.',
      },
    ],
  },
  'Syllogisms': {
    difficulty: 'MEDIUM',
    formulas: [
      { title: 'Universal Affirmative (All A are B)', expression: 'A ⊆ B', usageNotes: 'Implies Some B are A, but never All B are A.' },
      { title: 'Complementary Pair (Either/Or)', expression: 'Some A are B + No A is B', usageNotes: 'Applies when both statements share subject/predicate and neither holds alone.' },
    ],
    shortcuts: [
      'Draw minimal overlapping Venn diagrams before assuming extra intersections.',
      'Check definite conclusions against EVERY valid diagram; possibilities need only ONE valid diagram.',
    ],
    questions: [
      {
        difficulty: 'EASY',
        prompt: 'Statements: All compilers are tools. Some tools are debuggers. Conclusion I: Some compilers are debuggers. Conclusion II: Some tools are compilers.',
        options: [
          { label: 'A', text: 'Only Conclusion I follows', isCorrect: false },
          { label: 'B', text: 'Only Conclusion II follows', isCorrect: true },
          { label: 'C', text: 'Both I and II follow', isCorrect: false },
          { label: 'D', text: 'Neither I nor II follows', isCorrect: false },
        ],
        explanation: 'All compilers are tools guarantees Some tools are compilers (II). Debuggers need not overlap compilers (I does not definitely follow).',
      },
      {
        difficulty: 'MEDIUM',
        prompt: 'Statements: No server is offline. All databases are servers. Conclusion I: No database is offline. Conclusion II: Some servers are databases.',
        options: [
          { label: 'A', text: 'Only I follows', isCorrect: false },
          { label: 'B', text: 'Only II follows', isCorrect: false },
          { label: 'C', text: 'Both I and II follow', isCorrect: true },
          { label: 'D', text: 'Neither follows', isCorrect: false },
        ],
        explanation: 'Databases are strictly inside Servers, which are disjoint from Offline. Hence both conclusions definitely follow.',
      },
      {
        difficulty: 'HARD',
        prompt: 'Statements: Some coders are analysts. No analyst is a manager. Which conclusion definitely follows?',
        options: [
          { label: 'A', text: 'No coder is a manager', isCorrect: false },
          { label: 'B', text: 'Some coders are not managers', isCorrect: true },
          { label: 'C', text: 'All managers are coders', isCorrect: false },
          { label: 'D', text: 'All analysts are coders', isCorrect: false },
        ],
        explanation: 'The subset of coders who are analysts cannot be managers, so some coders are definitely not managers.',
      },
    ],
  },
  'Subject-Verb Agreement': {
    difficulty: 'EASY',
    formulas: [
      { title: 'Collective & Compound Subjects', expression: 'Singular + "along with / as well as" + Plural -> Singular Verb', usageNotes: 'Match verb with the primary head noun.' },
      { title: 'Either / Neither Rule', expression: 'Neither A nor B -> Verb agrees with B (closer noun)', usageNotes: 'Apply proximity agreement for correlative conjunctions.' },
    ],
    shortcuts: [
      'Cross out prepositional phrases ("of the students", "in the lab") to spot the true subject.',
      '"Each", "Everyone", and "Nobody" always take singular verbs.',
    ],
    questions: [
      {
        difficulty: 'EASY',
        prompt: 'Choose the grammatically correct sentence:',
        options: [
          { label: 'A', text: 'Each of the candidates have submitted the assignment.', isCorrect: false },
          { label: 'B', text: 'Each of the candidates has submitted the assignment.', isCorrect: true },
          { label: 'C', text: 'Each of the candidate has submitted the assignment.', isCorrect: false },
          { label: 'D', text: 'Each candidates have submitted the assignment.', isCorrect: false },
        ],
        explanation: '"Each" is singular and requires the plural noun after "of the" ("candidates") paired with singular verb "has".',
      },
      {
        difficulty: 'MEDIUM',
        prompt: 'Select the correct verb: Neither the team lead nor the junior developers ____ available for the evening review.',
        options: [
          { label: 'A', text: 'is', isCorrect: false },
          { label: 'B', text: 'was', isCorrect: false },
          { label: 'C', text: 'were', isCorrect: true },
          { label: 'D', text: 'has been', isCorrect: false },
        ],
        explanation: 'With "neither...nor", the verb agrees with the nearer noun ("junior developers"), which is plural -> "were".',
      },
      {
        difficulty: 'HARD',
        prompt: 'Identify the correct sentence regarding collective & fractional nouns:',
        options: [
          { label: 'A', text: 'Three-fourths of the codebase have been refactored.', isCorrect: false },
          { label: 'B', text: 'Three-fourths of the codebase has been refactored.', isCorrect: true },
          { label: 'C', text: 'The number of applicants are rising steadily.', isCorrect: false },
          { label: 'D', text: 'A series of mock interviews were scheduled.', isCorrect: false },
        ],
        explanation: 'Fractional expressions agree with the object of "of" ("codebase" is singular uncountable -> "has"). "The number of" and "A series of" take singular verbs.',
      },
    ],
  },
};

function buildDefaultTopicContent(subject: SyllabusSubjectSeed, topicName: string, index: number): SyllabusTopicSeed {
  const curated = CURATED_TOPICS[topicName];
  const difficulties: Array<'EASY' | 'MEDIUM' | 'HARD'> = ['EASY', 'MEDIUM', 'HARD'];
  const defaultDiff = curated?.difficulty ?? difficulties[index % 3];
  const slug = slugify(subject.code, topicName);

  const defaultFormulas = curated?.formulas ?? [
    {
      title: `${topicName} Core Principle`,
      expression:
        subject.code === 'QUANTITATIVE_APTITUDE' || subject.code === 'DATA_INTERPRETATION'
          ? 'Baseline Ratio / Rate = Measured Output / Reference Base'
          : subject.code === 'VERBAL_ABILITY'
            ? 'Context Clue + Syntactic Agreement -> Eliminated Distractors'
            : 'Given Constraints + Invariant Rule -> Deduced Conclusion',
      usageNotes: `Apply this baseline check first on ${topicName} problems before expanding multi-step calculations.`,
    },
    {
      title: `${topicName} Verification Check`,
      expression: 'Boundary Check + Units / Scope Alignment',
      usageNotes: 'Always verify extreme values and edge wording ("only", "at least", "cannot be") before locking your answer.',
    },
  ];

  const defaultShortcuts = curated?.shortcuts ?? [
    `Scan ${topicName} options for extreme or out-of-range choices to eliminate 2 distractors rapidly.`,
    `Convert word constraints in ${topicName} into structured notation or tabular rows before computing.`,
  ];

  const defaultExamples = curated?.examples ?? [
    {
      title: `Foundational ${topicName} Walkthrough`,
      problemStatement: `A campus placement test presents a standard ${topicName} scenario requiring careful identification of baseline constraints and one-step deduction.`,
      solutionSteps: [
        `Identify the core variables or premises stated in the ${topicName} prompt.`,
        'Apply the primary rule or structural invariant without introducing unstated assumptions.',
        'Cross-check the deduced outcome against every given condition.',
      ],
      finalAnswer: 'Verified baseline condition satisfied',
      difficulty: 'EASY',
    },
    {
      title: `Timed ${topicName} Application`,
      problemStatement: `In a 60-second screening round, how do you verify the key invariant in a ${topicName} problem?`,
      solutionSteps: [
        'Isolate the changing parameter from the fixed baseline.',
        'Evaluate boundary values or complementary cases.',
        'Confirm units, grammar agreement, or logical necessity.',
      ],
      finalAnswer: 'Invariant verified in two steps',
      difficulty: 'MEDIUM',
    },
  ];

  const defaultQuestions = curated?.questions ?? [
    {
      difficulty: 'EASY',
      prompt: `[${topicName} · Beginner] Which strategy is most reliable when starting a ${topicName} problem under exam conditions?`,
      options: [
        { label: 'A', text: 'Identify given constraints and baseline definitions before computing', isCorrect: true },
        { label: 'B', text: 'Assume unstated conditions to match the largest numerical option', isCorrect: false },
        { label: 'C', text: 'Skip reading qualifying words such as "at least" or "only"', isCorrect: false },
        { label: 'D', text: 'Rely solely on visual estimation without checking units or rules', isCorrect: false },
      ],
      explanation: `In ${topicName}, explicitly mapping the given constraints and baseline definitions prevents common trap distractors.`,
    },
    {
      difficulty: 'MEDIUM',
      prompt: `[${topicName} · Intermediate] When a ${topicName} problem introduces two competing conditions, what is the recommended verification step?`,
      options: [
        { label: 'A', text: 'Test both conditions simultaneously and eliminate options violating either rule', isCorrect: true },
        { label: 'B', text: 'Evaluate only the first condition to save time', isCorrect: false },
        { label: 'C', text: 'Select the middle value among the four choices automatically', isCorrect: false },
        { label: 'D', text: 'Reverse the baseline reference without adjusting signs', isCorrect: false },
      ],
      explanation: `Testing every constraint simultaneously ensures the chosen option satisfies all conditions in ${topicName}.`,
    },
    {
      difficulty: 'HARD',
      prompt: `[${topicName} · Advanced] Why do advanced ${topicName} questions frequently include subtle boundary traps?`,
      options: [
        { label: 'A', text: 'To test whether candidates check edge cases, complements, and necessary vs. sufficient conditions', isCorrect: true },
        { label: 'B', text: 'Because standard definitions do not apply to advanced questions', isCorrect: false },
        { label: 'C', text: 'To ensure every question has two valid final answers', isCorrect: false },
        { label: 'D', text: 'To make dimensional and structural checks unnecessary', isCorrect: false },
      ],
      explanation: `Advanced ${topicName} items distinguish careful analytical reasoning by testing boundary cases and necessary vs. sufficient logic.`,
    },
  ];

  return {
    name: topicName,
    slug,
    difficulty: defaultDiff,
    estimatedMinutes: defaultDiff === 'HARD' ? 40 : defaultDiff === 'MEDIUM' ? 30 : 20,
    summary: `Structured placement preparation for ${topicName} under ${subject.name}, covering core theory, formulas, solved examples, and tiered practice.`,
    formulas: defaultFormulas,
    shortcuts: defaultShortcuts,
    examples: defaultExamples,
    questions: defaultQuestions,
  };
}

export function getAllSyllabusTopics(): Array<{
  subject: SyllabusSubjectSeed;
  topic: SyllabusTopicSeed;
  displayOrder: number;
}> {
  const result: Array<{
    subject: SyllabusSubjectSeed;
    topic: SyllabusTopicSeed;
    displayOrder: number;
  }> = [];

  for (const subject of APTITUDE_SUBJECTS_SPEC) {
    subject.topics.forEach((topicName, idx) => {
      result.push({
        subject,
        topic: buildDefaultTopicContent(subject, topicName, idx),
        displayOrder: idx + 1,
      });
    });
  }

  return result;
}
