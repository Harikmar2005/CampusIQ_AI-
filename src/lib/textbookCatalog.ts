export type BookCode =
  | 'QUANTITATIVE_APTITUDE'
  | 'LOGICAL_REASONING'
  | 'VERBAL_ABILITY'
  | 'DATA_INTERPRETATION'
  | 'ANALYTICAL_CRITICAL_REASONING'
  | 'NON_VERBAL_REASONING';

export type ExerciseGroupKey = 'A' | 'B' | 'C' | 'D';

export type TextbookSectionId =
  | 'intro'
  | 'theory'
  | 'illustrations'
  | 'shortcuts'
  | 'exercise-a'
  | 'exercise-b'
  | 'exercise-c'
  | 'exercise-d'
  | 'chapter-test'
  | 'revision';

export const ALLOWED_TEXTBOOK_SECTIONS: TextbookSectionId[] = [
  'intro',
  'theory',
  'illustrations',
  'shortcuts',
  'exercise-a',
  'exercise-b',
  'exercise-c',
  'exercise-d',
  'chapter-test',
  'revision',
];

export interface TextbookUnitDef {
  unitNumber: number;
  unitTitle: string;
  description: string;
  chapterSlugs: string[];
  /** True when chapters link to canonical topics housed in another book (zero DB duplication) */
  isCrossReference?: boolean;
  sourceBookCode?: BookCode;
}

export interface TextbookBookDef {
  code: BookCode;
  bookNumber: string; // "BOOK 01"
  volumeLabel: string; // "Volume I"
  title: string;
  subtitle: string;
  description: string;
  editionLabel: string;
  primaryFeatured?: boolean;
  accent: {
    coverBg: string;
    coverBorder: string;
    spineBar: string;
    rule: string;
    ink: string;
    softSurface: string;
    softBorder: string;
    buttonBg: string;
    buttonHover: string;
    progressFill: string;
    progressTrack: string;
  };
  units: TextbookUnitDef[];
}

/** Restrained editorial callout styling (paper-like, hairline borders, no thick left bars) */
export const CALLOUT_STYLES = {
  theory: {
    label: 'Theory & Definition',
    surface: 'bg-[#F8F9FC] dark:bg-slate-900/70',
    border: 'border-slate-200 dark:border-slate-800',
    topRule: 'bg-slate-700 dark:bg-slate-400',
    heading: 'text-slate-900 dark:text-slate-100',
    tag: 'text-slate-600 dark:text-slate-400',
  },
  formula: {
    label: 'Formula Box',
    surface: 'bg-[#F2F6FC] dark:bg-blue-950/30',
    border: 'border-blue-200/80 dark:border-blue-900/60',
    topRule: 'bg-blue-700 dark:bg-blue-400',
    heading: 'text-blue-950 dark:text-blue-100',
    tag: 'text-blue-800 dark:text-blue-300',
  },
  illustration: {
    label: 'Solved Illustration',
    surface: 'bg-white dark:bg-slate-900',
    border: 'border-slate-200/90 dark:border-slate-800',
    topRule: 'bg-emerald-700 dark:bg-emerald-400',
    heading: 'text-slate-900 dark:text-slate-100',
    tag: 'text-emerald-800 dark:text-emerald-300',
  },
  shortcut: {
    label: 'Examination Shortcut',
    surface: 'bg-[#FDF8EE] dark:bg-amber-950/25',
    border: 'border-amber-200/90 dark:border-amber-900/60',
    topRule: 'bg-amber-600 dark:bg-amber-400',
    heading: 'text-amber-950 dark:text-amber-100',
    tag: 'text-amber-800 dark:text-amber-300',
  },
  exercise: {
    label: 'Exercise',
    surface: 'bg-white dark:bg-slate-900',
    border: 'border-slate-200 dark:border-slate-800',
    topRule: 'bg-indigo-700 dark:bg-indigo-400',
    heading: 'text-slate-900 dark:text-slate-100',
    tag: 'text-indigo-800 dark:text-indigo-300',
  },
  note: {
    label: 'Important Note',
    surface: 'bg-[#F2F8F6] dark:bg-teal-950/25',
    border: 'border-teal-200/80 dark:border-teal-900/60',
    topRule: 'bg-teal-700 dark:bg-teal-400',
    heading: 'text-teal-950 dark:text-teal-100',
    tag: 'text-teal-800 dark:text-teal-300',
  },
  mistake: {
    label: 'Common Mistake',
    surface: 'bg-[#FDF4F3] dark:bg-rose-950/25',
    border: 'border-rose-200/80 dark:border-rose-900/60',
    topRule: 'bg-rose-700 dark:bg-rose-400',
    heading: 'text-rose-950 dark:text-rose-100',
    tag: 'text-rose-800 dark:text-rose-300',
  },
} as const;

export const TEXTBOOK_BOOKS: TextbookBookDef[] = [
  {
    code: 'QUANTITATIVE_APTITUDE',
    bookNumber: 'BOOK 01',
    volumeLabel: 'Volume I · Core Arithmetic & Quantitative Methods',
    title: 'Quantitative Aptitude',
    subtitle: 'Foundational Arithmetic, Commercial Math, Work & Motion, Algebra, Geometry & DI',
    description:
      'A structured, chapter-by-chapter study volume covering foundational number theory, commercial arithmetic, time-work-motion models, combinatorics, geometry, and cross-referenced data interpretation.',
    editionLabel: 'Original Curriculum Edition · 30 Core Chapters + 6 DI References',
    primaryFeatured: true,
    accent: {
      coverBg: 'bg-[#F4F7FC] dark:bg-slate-900',
      coverBorder: 'border-blue-200/80 dark:border-blue-900/60',
      spineBar: 'bg-blue-800 dark:bg-blue-500',
      rule: 'border-blue-200 dark:border-blue-900/60',
      ink: 'text-blue-800 dark:text-blue-300',
      softSurface: 'bg-blue-50/70 dark:bg-blue-950/30',
      softBorder: 'border-blue-200/80 dark:border-blue-900/60',
      buttonBg: 'bg-blue-800 dark:bg-blue-600',
      buttonHover: 'hover:bg-blue-900 dark:hover:bg-blue-500',
      progressFill: 'bg-blue-700 dark:bg-blue-500',
      progressTrack: 'bg-blue-100 dark:bg-blue-950',
    },
    units: [
      {
        unitNumber: 1,
        unitTitle: 'Unit I — Foundational Arithmetic',
        description: 'Number properties, factors, divisibility, decimals/roots inside simplification.',
        chapterSlugs: [
          'quantitative-aptitude--number-system',
          'quantitative-aptitude--hcf-and-lcm',
          'quantitative-aptitude--simplification',
          'quantitative-aptitude--divisibility-rules',
        ],
      },
      {
        unitNumber: 2,
        unitTitle: 'Unit II — Percentage, Commercial Math & Proportions',
        description: 'Core ratios, commercial pricing, interest models, averages, ages, and mixtures.',
        chapterSlugs: [
          'quantitative-aptitude--percentages',
          'quantitative-aptitude--profit-and-loss',
          'quantitative-aptitude--discount',
          'quantitative-aptitude--simple-interest',
          'quantitative-aptitude--compound-interest',
          'quantitative-aptitude--ratio-and-proportion',
          'quantitative-aptitude--partnership',
          'quantitative-aptitude--average',
          'quantitative-aptitude--problems-on-ages',
          'quantitative-aptitude--mixtures-and-allegations',
        ],
      },
      {
        unitNumber: 3,
        unitTitle: 'Unit III — Work, Motion & Applied Time',
        description: 'Rate models, pipes, relative motion, trains, boats, races, clocks, and calendars.',
        chapterSlugs: [
          'quantitative-aptitude--time-and-work',
          'quantitative-aptitude--pipes-and-cisterns',
          'quantitative-aptitude--time-speed-and-distance',
          'quantitative-aptitude--trains',
          'quantitative-aptitude--boats-and-streams',
          'quantitative-aptitude--races-and-games',
          'quantitative-aptitude--clocks',
          'quantitative-aptitude--calendars',
        ],
      },
      {
        unitNumber: 4,
        unitTitle: 'Unit IV — Counting, Progressions & Higher Arithmetic',
        description: 'Permutations, combinations, probability, and algebraic sequences.',
        chapterSlugs: [
          'quantitative-aptitude--permutations-and-combinations',
          'quantitative-aptitude--probability',
          'quantitative-aptitude--series-and-progressions',
        ],
      },
      {
        unitNumber: 5,
        unitTitle: 'Unit V — Algebra, Geometry & Data Reasoning',
        description: 'Equations, mensuration, Euclidean geometry, sufficiency, and quantitative DI foundations.',
        chapterSlugs: [
          'quantitative-aptitude--algebra',
          'quantitative-aptitude--mensuration',
          'quantitative-aptitude--geometry',
          'quantitative-aptitude--data-sufficiency',
          'quantitative-aptitude--data-interpretation',
        ],
      },
      {
        unitNumber: 6,
        unitTitle: 'Unit VI — Data Interpretation (Cross-Referenced from Book 04)',
        description:
          'Direct chapters from Book 04 linked here to complete the quantitative syllabus without duplicating database records.',
        isCrossReference: true,
        sourceBookCode: 'DATA_INTERPRETATION',
        chapterSlugs: [
          'data-interpretation--tables',
          'data-interpretation--bar-graphs',
          'data-interpretation--line-graphs',
          'data-interpretation--pie-charts',
          'data-interpretation--mixed-graphs',
          'data-interpretation--caselet-di',
        ],
      },
    ],
  },
  {
    code: 'LOGICAL_REASONING',
    bookNumber: 'BOOK 02',
    volumeLabel: 'Volume II · Deductive & Analytical Puzzles',
    title: 'Logical Reasoning',
    subtitle: 'Series, Coding, Relations, Arrangements, Syllogisms & Spatial Cubes',
    description:
      'Step-by-step deduction rules, seating & arrangement diagrams, family tree notation, Venn logic, syllogism standards, and spatial cube analysis.',
    editionLabel: 'Original Curriculum Edition · 25 Chapters',
    accent: {
      coverBg: 'bg-[#F8F5FC] dark:bg-slate-900',
      coverBorder: 'border-purple-200/80 dark:border-purple-900/60',
      spineBar: 'bg-purple-800 dark:bg-purple-500',
      rule: 'border-purple-200 dark:border-purple-900/60',
      ink: 'text-purple-800 dark:text-purple-300',
      softSurface: 'bg-purple-50/70 dark:bg-purple-950/30',
      softBorder: 'border-purple-200/80 dark:border-purple-900/60',
      buttonBg: 'bg-purple-800 dark:bg-purple-600',
      buttonHover: 'hover:bg-purple-900 dark:hover:bg-purple-500',
      progressFill: 'bg-purple-700 dark:bg-purple-500',
      progressTrack: 'bg-purple-100 dark:bg-purple-950',
    },
    units: [
      {
        unitNumber: 1,
        unitTitle: 'Unit I — Sequences, Coding & Classification',
        description: 'Numeric & letter series, cipher rules, analogies, and odd-one-out logic.',
        chapterSlugs: [
          'logical-reasoning--number-series',
          'logical-reasoning--alphabet-series',
          'logical-reasoning--coding-and-decoding',
          'logical-reasoning--analogy',
          'logical-reasoning--classification',
          'logical-reasoning--odd-one-out',
        ],
      },
      {
        unitNumber: 2,
        unitTitle: 'Unit II — Relations, Directions & Ordering',
        description: 'Blood relation trees, compass vectors, ranking positions, and clock-calendar logic.',
        chapterSlugs: [
          'logical-reasoning--blood-relations',
          'logical-reasoning--direction-sense',
          'logical-reasoning--ranking-and-ordering',
          'logical-reasoning--clocks-and-calendars',
        ],
      },
      {
        unitNumber: 3,
        unitTitle: 'Unit III — Arrangements & Logic Puzzles',
        description: 'Linear, circular, multi-attribute seating diagrams and constraint puzzles.',
        chapterSlugs: [
          'logical-reasoning--seating-arrangements',
          'logical-reasoning--linear-arrangements',
          'logical-reasoning--circular-arrangements',
          'logical-reasoning--puzzles',
          'logical-reasoning--input-and-output',
        ],
      },
      {
        unitNumber: 4,
        unitTitle: 'Unit IV — Formal Deduction & Verbal Logic',
        description: 'Syllogisms, Venn diagrams, statement evaluation, assumptions, and decision rules.',
        chapterSlugs: [
          'logical-reasoning--syllogisms',
          'logical-reasoning--venn-diagrams',
          'logical-reasoning--statement-and-conclusion',
          'logical-reasoning--statement-and-assumption',
          'logical-reasoning--cause-and-effect',
          'logical-reasoning--logical-deduction',
          'logical-reasoning--data-sufficiency',
          'logical-reasoning--decision-making',
        ],
      },
      {
        unitNumber: 5,
        unitTitle: 'Unit V — Cubes, Dice & Visual Foundations',
        description: 'Three-dimensional cube cuts, opposite faces, and foundational non-verbal logic.',
        chapterSlugs: [
          'logical-reasoning--cubes-and-dice',
          'logical-reasoning--non-verbal-reasoning',
        ],
      },
    ],
  },
  {
    code: 'VERBAL_ABILITY',
    bookNumber: 'BOOK 03',
    volumeLabel: 'Volume III · Grammar, Usage & Reading',
    title: 'Verbal Ability',
    subtitle: 'English Grammar Rules, Error Analysis, Vocabulary & Comprehension',
    description:
      'Systematic grammar foundations, sentence transformation, contextual vocabulary, idioms, paragraph coherence, and structured reading comprehension.',
    editionLabel: 'Original Curriculum Edition · 22 Chapters',
    accent: {
      coverBg: 'bg-[#F2F8F8] dark:bg-slate-900',
      coverBorder: 'border-teal-200/80 dark:border-teal-900/60',
      spineBar: 'bg-teal-800 dark:bg-teal-500',
      rule: 'border-teal-200 dark:border-teal-900/60',
      ink: 'text-teal-800 dark:text-teal-300',
      softSurface: 'bg-teal-50/70 dark:bg-teal-950/30',
      softBorder: 'border-teal-200/80 dark:border-teal-900/60',
      buttonBg: 'bg-teal-800 dark:bg-teal-600',
      buttonHover: 'hover:bg-teal-900 dark:hover:bg-teal-500',
      progressFill: 'bg-teal-700 dark:bg-teal-500',
      progressTrack: 'bg-teal-100 dark:bg-teal-950',
    },
    units: [
      {
        unitNumber: 1,
        unitTitle: 'Unit I — Core Grammar Foundations',
        description: 'Word classes, pronouns, articles, tense sequences, agreement, and connectors.',
        chapterSlugs: [
          'verbal-ability--parts-of-speech',
          'verbal-ability--nouns-and-pronouns',
          'verbal-ability--articles',
          'verbal-ability--tenses',
          'verbal-ability--subject-verb-agreement',
          'verbal-ability--prepositions',
          'verbal-ability--conjunctions',
        ],
      },
      {
        unitNumber: 2,
        unitTitle: 'Unit II — Sentence Transformation & Error Analysis',
        description: 'Voice, narration, syntactic correction, error spotting, and sentence completion.',
        chapterSlugs: [
          'verbal-ability--active-and-passive-voice',
          'verbal-ability--direct-and-indirect-speech',
          'verbal-ability--sentence-correction',
          'verbal-ability--error-spotting',
          'verbal-ability--fill-in-the-blanks',
          'verbal-ability--sentence-completion',
        ],
      },
      {
        unitNumber: 3,
        unitTitle: 'Unit III — Vocabulary & Idiomatic Usage',
        description: 'Precision word choice, synonyms, antonyms, idioms, and substitutions.',
        chapterSlugs: [
          'verbal-ability--synonyms',
          'verbal-ability--antonyms',
          'verbal-ability--idioms-and-phrases',
          'verbal-ability--one-word-substitution',
          'verbal-ability--vocabulary-building',
        ],
      },
      {
        unitNumber: 4,
        unitTitle: 'Unit IV — Reading & Paragraph Coherence',
        description: 'Long-form comprehension, cloze passages, para jumbles, and rearrangement.',
        chapterSlugs: [
          'verbal-ability--reading-comprehension',
          'verbal-ability--para-jumbles',
          'verbal-ability--cloze-test',
          'verbal-ability--sentence-rearrangement',
        ],
      },
    ],
  },
  {
    code: 'DATA_INTERPRETATION',
    bookNumber: 'BOOK 04',
    volumeLabel: 'Volume IV · Charts, Tables & Quantitative Cases',
    title: 'Data Interpretation',
    subtitle: 'Tabular Analysis, Visual Charts, Caselets, Missing Data & Sufficiency',
    description:
      'High-volume chart and table sets with estimation shortcuts, ratio comparisons, missing-value deduction, and original SVG data visualisations.',
    editionLabel: 'Original Curriculum Edition · 10 Chapters · 500 Visual & Text Sets',
    accent: {
      coverBg: 'bg-[#FCF6F0] dark:bg-slate-900',
      coverBorder: 'border-orange-200/80 dark:border-orange-900/60',
      spineBar: 'bg-orange-700 dark:bg-orange-500',
      rule: 'border-orange-200 dark:border-orange-900/60',
      ink: 'text-orange-800 dark:text-orange-300',
      softSurface: 'bg-orange-50/70 dark:bg-orange-950/30',
      softBorder: 'border-orange-200/80 dark:border-orange-900/60',
      buttonBg: 'bg-orange-700 dark:bg-orange-600',
      buttonHover: 'hover:bg-orange-800 dark:hover:bg-orange-500',
      progressFill: 'bg-orange-600 dark:bg-orange-500',
      progressTrack: 'bg-orange-100 dark:bg-orange-950',
    },
    units: [
      {
        unitNumber: 1,
        unitTitle: 'Unit I — Single-Visual Charts & Tables',
        description: 'Reading tables, bar graphs, line trends, pie sectors, and histograms rapidly.',
        chapterSlugs: [
          'data-interpretation--tables',
          'data-interpretation--bar-graphs',
          'data-interpretation--line-graphs',
          'data-interpretation--pie-charts',
          'data-interpretation--histograms',
        ],
      },
      {
        unitNumber: 2,
        unitTitle: 'Unit II — Combined Cases & Analytical DI',
        description: 'Multi-source caselets, mixed graphs, comparison models, missing entries, and sufficiency.',
        chapterSlugs: [
          'data-interpretation--caselet-di',
          'data-interpretation--mixed-graphs',
          'data-interpretation--data-comparison',
          'data-interpretation--missing-data',
          'data-interpretation--data-sufficiency',
        ],
      },
    ],
  },
  {
    code: 'ANALYTICAL_CRITICAL_REASONING',
    bookNumber: 'BOOK 05',
    volumeLabel: 'Volume V · Argumentation & Strategic Judgment',
    title: 'Analytical and Critical Reasoning',
    subtitle: 'Arguments, Assumptions, Inferences, Courses of Action & Decision Analysis',
    description:
      'Rigorous breakdown of argument structure, logical flaws, strengthening/weakening evidence, implicit assumptions, and placement decision frameworks.',
    editionLabel: 'Original Curriculum Edition · 9 Chapters',
    accent: {
      coverBg: 'bg-[#FBF4F5] dark:bg-slate-900',
      coverBorder: 'border-rose-200/80 dark:border-rose-900/60',
      spineBar: 'bg-rose-800 dark:bg-rose-500',
      rule: 'border-rose-200 dark:border-rose-900/60',
      ink: 'text-rose-800 dark:text-rose-300',
      softSurface: 'bg-rose-50/70 dark:bg-rose-950/30',
      softBorder: 'border-rose-200/80 dark:border-rose-900/60',
      buttonBg: 'bg-rose-800 dark:bg-rose-600',
      buttonHover: 'hover:bg-rose-900 dark:hover:bg-rose-500',
      progressFill: 'bg-rose-700 dark:bg-rose-500',
      progressTrack: 'bg-rose-100 dark:bg-rose-950',
    },
    units: [
      {
        unitNumber: 1,
        unitTitle: 'Unit I — Argument Structure & Evaluation',
        description: 'Identifying premises, conclusions, strengthening and weakening statements.',
        chapterSlugs: [
          'analytical-critical-reasoning--critical-reasoning',
          'analytical-critical-reasoning--logical-arguments',
          'analytical-critical-reasoning--strengthening-arguments',
          'analytical-critical-reasoning--weakening-arguments',
        ],
      },
      {
        unitNumber: 2,
        unitTitle: 'Unit II — Inference, Causality & Judgment',
        description: 'Assumptions, valid inferences, cause-effect separation, and actionable decisions.',
        chapterSlugs: [
          'analytical-critical-reasoning--assumptions',
          'analytical-critical-reasoning--inferences',
          'analytical-critical-reasoning--course-of-action',
          'analytical-critical-reasoning--cause-and-effect',
          'analytical-critical-reasoning--decision-analysis',
        ],
      },
    ],
  },
  {
    code: 'NON_VERBAL_REASONING',
    bookNumber: 'BOOK 06',
    volumeLabel: 'Volume VI · Visual & Spatial Intelligence',
    title: 'Non-Verbal Reasoning',
    subtitle: 'Figure Series, Reflections, Paper Folding, Cutting & Embedded Patterns',
    description:
      'SVG-illustrated spatial reasoning textbook covering rotational symmetry, mirror/water inversions, fold unfolding, and hidden figure detection.',
    editionLabel: 'Original Curriculum Edition · 10 Illustrated Chapters',
    accent: {
      coverBg: 'bg-[#F4F5FB] dark:bg-slate-900',
      coverBorder: 'border-indigo-200/80 dark:border-indigo-900/60',
      spineBar: 'bg-indigo-800 dark:bg-indigo-500',
      rule: 'border-indigo-200 dark:border-indigo-900/60',
      ink: 'text-indigo-800 dark:text-indigo-300',
      softSurface: 'bg-indigo-50/70 dark:bg-indigo-950/30',
      softBorder: 'border-indigo-200/80 dark:border-indigo-900/60',
      buttonBg: 'bg-indigo-800 dark:bg-indigo-600',
      buttonHover: 'hover:bg-indigo-900 dark:hover:bg-indigo-500',
      progressFill: 'bg-indigo-700 dark:bg-indigo-500',
      progressTrack: 'bg-indigo-100 dark:bg-indigo-950',
    },
    units: [
      {
        unitNumber: 1,
        unitTitle: 'Unit I — Sequences & Classifications',
        description: 'Visual progressions, geometric classification, completion, and pattern rules.',
        chapterSlugs: [
          'non-verbal-reasoning--figure-series',
          'non-verbal-reasoning--figure-classification',
          'non-verbal-reasoning--figure-completion',
          'non-verbal-reasoning--pattern-recognition',
        ],
      },
      {
        unitNumber: 2,
        unitTitle: 'Unit II — Symmetry, Folding & Spatial Reasoning',
        description: 'Mirror & water reflections, paper folding/cutting, embedded figures, and 3D rotation.',
        chapterSlugs: [
          'non-verbal-reasoning--mirror-images',
          'non-verbal-reasoning--water-images',
          'non-verbal-reasoning--paper-folding',
          'non-verbal-reasoning--paper-cutting',
          'non-verbal-reasoning--embedded-figures',
          'non-verbal-reasoning--spatial-reasoning',
        ],
      },
    ],
  },
];

export function getBookDefinition(code?: string | null): TextbookBookDef {
  return TEXTBOOK_BOOKS.find((b) => b.code === code) ?? TEXTBOOK_BOOKS[0];
}

export interface ChapterLookupInfo {
  bookCode: BookCode;
  bookNumber: string;
  bookTitle: string;
  unitNumber: number;
  unitTitle: string;
  unitDescription: string;
  chapterNumber: number;
  isCrossReference: boolean;
}

const SLUG_TO_HOME_CHAPTER = new Map<string, ChapterLookupInfo>();
for (const book of TEXTBOOK_BOOKS) {
  let chNo = 0;
  for (const unit of book.units) {
    for (const slug of unit.chapterSlugs) {
      chNo += 1;
      if (!unit.isCrossReference) {
        SLUG_TO_HOME_CHAPTER.set(slug, {
          bookCode: book.code,
          bookNumber: book.bookNumber,
          bookTitle: book.title,
          unitNumber: unit.unitNumber,
          unitTitle: unit.unitTitle,
          unitDescription: unit.description,
          chapterNumber: chNo,
          isCrossReference: false,
        });
      }
    }
  }
}

export function getHomeChapterInfo(slug: string): ChapterLookupInfo | null {
  return SLUG_TO_HOME_CHAPTER.get(slug) ?? null;
}

export interface OrderedChapterEntry<T extends { id: string; slug: string }> {
  chapterNumber: number;
  unitNumber: number;
  unitTitle: string;
  unitDescription: string;
  isCrossReference: boolean;
  sourceBookCode?: BookCode;
  topic: T;
}

export function getOrderedBookChapters<T extends { id: string; slug: string }>(
  bookCode: BookCode,
  allTopics: T[],
  options: { includeCrossReferences?: boolean } = {},
): OrderedChapterEntry<T>[] {
  const book = getBookDefinition(bookCode);
  const bySlug = new Map(allTopics.map((t) => [t.slug, t]));
  const result: OrderedChapterEntry<T>[] = [];
  let chapterNumber = 0;

  for (const unit of book.units) {
    if (unit.isCrossReference && options.includeCrossReferences === false) continue;
    for (const slug of unit.chapterSlugs) {
      const topic = bySlug.get(slug);
      if (!topic) continue;
      chapterNumber += 1;
      result.push({
        chapterNumber,
        unitNumber: unit.unitNumber,
        unitTitle: unit.unitTitle,
        unitDescription: unit.description,
        isCrossReference: Boolean(unit.isCrossReference),
        sourceBookCode: unit.sourceBookCode,
        topic,
      });
    }
  }
  return result;
}

export function getPrevNextChapters<T extends { id: string; slug: string; name: string }>(
  bookCode: BookCode,
  topicId: string,
  allTopics: T[],
): {
  currentChapter: OrderedChapterEntry<T> | null;
  prevChapter: { id: string; slug: string; name: string; chapterNumber: number } | null;
  nextChapter: { id: string; slug: string; name: string; chapterNumber: number } | null;
} {
  const ordered = getOrderedBookChapters(bookCode, allTopics, { includeCrossReferences: false });
  const idx = ordered.findIndex((entry) => entry.topic.id === topicId);
  if (idx === -1) {
    return { currentChapter: null, prevChapter: null, nextChapter: null };
  }
  const prev = idx > 0 ? ordered[idx - 1] : null;
  const next = idx < ordered.length - 1 ? ordered[idx + 1] : null;
  return {
    currentChapter: ordered[idx],
    prevChapter: prev
      ? {
          id: prev.topic.id,
          slug: prev.topic.slug,
          name: prev.topic.name,
          chapterNumber: prev.chapterNumber,
        }
      : null,
    nextChapter: next
      ? {
          id: next.topic.id,
          slug: next.topic.slug,
          name: next.topic.name,
          chapterNumber: next.chapterNumber,
        }
      : null,
  };
}

export interface ExercisePartitionableQuestion {
  id: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | string;
  exerciseGroup?: string | null;
  questionType?: string | null;
}

/**
 * Deterministically assigns each question to its primary Exercise (A/B/C)
 * and builds a balanced mixed-difficulty Exercise D (Placement Examination Practice)
 * without duplicating database records.
 */
export function partitionQuestionsIntoExercises<T extends ExercisePartitionableQuestion>(
  questions: T[],
): Record<ExerciseGroupKey, T[]> {
  const A: T[] = [];
  const B: T[] = [];
  const C: T[] = [];
  const explicitD: T[] = [];

  for (const q of questions) {
    if (q.exerciseGroup === 'A') {
      A.push(q);
    } else if (q.exerciseGroup === 'B') {
      B.push(q);
    } else if (q.exerciseGroup === 'C') {
      C.push(q);
    } else if (q.exerciseGroup === 'D') {
      explicitD.push(q);
    } else if (q.difficulty === 'EASY') {
      A.push(q);
    } else if (q.difficulty === 'HARD') {
      C.push(q);
    } else {
      B.push(q);
    }
  }

  let D: T[] = [...explicitD];
  if (D.length < 10) {
    // Interleave representative questions from C, B, A for an exam-ready mixed Exercise D
    const used = new Set(D.map((x) => x.id));
    const takeFrom = (arr: T[], maxCount: number) => {
      const picked: T[] = [];
      // Pick from the tail first so Exercise D feels distinct from the start of Exercises A/B/C
      for (let i = arr.length - 1; i >= 0 && picked.length < maxCount; i -= 1) {
        if (!used.has(arr[i].id)) {
          picked.push(arr[i]);
          used.add(arr[i].id);
        }
      }
      return picked;
    };
    const need = Math.min(12 - D.length, Math.max(0, questions.length - D.length));
    const hardSlice = takeFrom(C, Math.ceil(need * 0.4));
    const medSlice = takeFrom(B, Math.ceil(need * 0.4));
    const easySlice = takeFrom(A, Math.max(0, need - hardSlice.length - medSlice.length));
    // Interleave nicely: M, H, E...
    const pools = [medSlice, hardSlice, easySlice];
    let added = true;
    while (added && D.length < 12) {
      added = false;
      for (const pool of pools) {
        const nextItem = pool.shift();
        if (nextItem) {
          D.push(nextItem);
          added = true;
        }
      }
    }
  }

  return { A, B, C, D };
}

export const EXERCISE_META: Record<
  ExerciseGroupKey,
  {
    code: ExerciseGroupKey;
    title: string;
    subtitle: string;
    difficultyLabel: string;
    recommendedMinutes: number;
    description: string;
  }
> = {
  A: {
    code: 'A',
    title: 'Exercise A — Fundamental Practice',
    subtitle: 'Easy · Concept Recall & Direct Application',
    difficultyLabel: 'Easy',
    recommendedMinutes: 12,
    description: 'Build speed and accuracy on direct textbook formulations and core definitions.',
  },
  B: {
    code: 'B',
    title: 'Exercise B — Application Practice',
    subtitle: 'Medium · Multi-Step & Combined Rules',
    difficultyLabel: 'Medium',
    recommendedMinutes: 18,
    description: 'Apply concepts to layered word problems, diagrams, and standard exam patterns.',
  },
  C: {
    code: 'C',
    title: 'Exercise C — Advanced Practice',
    subtitle: 'Hard · Analytical & Edge-Case Mastery',
    difficultyLabel: 'Hard',
    recommendedMinutes: 22,
    description: 'Challenge yourself with tricky constraints, non-routine cases, and numeric checks.',
  },
  D: {
    code: 'D',
    title: 'Exercise D — Placement Examination Practice',
    subtitle: 'Mixed Difficulty · Exam-Condition Set',
    difficultyLabel: 'Mixed',
    recommendedMinutes: 20,
    description:
      'A curated mixed-difficulty drill simulating campus placement test conditions across this chapter.',
  },
};

export interface NumberedTheorySection {
  sectionNumber: string; // e.g., "1.1"
  title: string;
  paragraphs: string[];
  kind: 'intro' | 'definition' | 'rule' | 'application' | 'advanced';
}

/**
 * Structures existing genuine curriculum explanation + subtopics into numbered
 * textbook theory sections (X.1 Introduction, X.2 Basic Definitions, ...).
 * Uses only authentic stored content — zero filler text.
 */
export function buildNumberedTheorySections(params: {
  chapterNumber: number;
  introduction?: string | null;
  conceptExplanation?: string | null;
  subtopics: Array<{ title: string; summary: string }>;
}): NumberedTheorySection[] {
  const ch = params.chapterNumber > 0 ? params.chapterNumber : 1;
  const sections: NumberedTheorySection[] = [];

  if (params.introduction?.trim()) {
    sections.push({
      sectionNumber: `${ch}.1`,
      title: 'Overview & Core Intuition',
      paragraphs: params.introduction
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
      kind: 'intro',
    });
  }

  const conceptBlocks = (params.conceptExplanation ?? '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (params.subtopics.length > 0) {
    sections.push({
      sectionNumber: `${ch}.${sections.length + 1}`,
      title: 'Basic Definitions & Topic Structure',
      paragraphs: params.subtopics.map((s) => `${s.title}: ${s.summary}`),
      kind: 'definition',
    });
  }

  if (conceptBlocks.length > 0) {
    const labels: Array<{ title: string; kind: NumberedTheorySection['kind'] }> = [
      { title: 'Important Rules & Core Theory', kind: 'rule' },
      { title: 'Standard Methods & Applications', kind: 'application' },
      { title: 'Advanced Concepts & Edge Cases', kind: 'advanced' },
    ];
    // Distribute paragraphs cleanly across up to 3 sections
    const chunkSize = Math.max(1, Math.ceil(conceptBlocks.length / labels.length));
    for (let i = 0; i < labels.length; i += 1) {
      const slice = conceptBlocks.slice(i * chunkSize, (i + 1) * chunkSize);
      if (slice.length > 0) {
        sections.push({
          sectionNumber: `${ch}.${sections.length + 1}`,
          title: labels[i].title,
          paragraphs: slice,
          kind: labels[i].kind,
        });
      }
    }
  }

  return sections;
}

export function getBookChapterCountSummary(bookCode: BookCode): {
  nativeChapters: number;
  crossRefChapters: number;
} {
  const book = getBookDefinition(bookCode);
  let nativeChapters = 0;
  let crossRefChapters = 0;
  for (const unit of book.units) {
    if (unit.isCrossReference) {
      crossRefChapters += unit.chapterSlugs.length;
    } else {
      nativeChapters += unit.chapterSlugs.length;
    }
  }
  return { nativeChapters, crossRefChapters };
}
