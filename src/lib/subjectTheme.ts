export type SubjectCodeKey =
  | 'QUANTITATIVE_APTITUDE'
  | 'LOGICAL_REASONING'
  | 'VERBAL_ABILITY'
  | 'DATA_INTERPRETATION'
  | 'ANALYTICAL_CRITICAL_REASONING'
  | 'NON_VERBAL_REASONING';

export interface SubjectTheme {
  code: SubjectCodeKey;
  label: string;
  accentName: 'blue' | 'purple' | 'teal' | 'orange' | 'rose' | 'indigo';
  /** Solid top accent bar (hairline 3-4px horizontal strip — clean EdTech subject cue) */
  topBar: string;
  /** Subtle gradient header surface (light + dark) */
  heroGradient: string;
  /** Tinted card surface (light + dark) */
  softBg: string;
  /** Tinted border (light + dark) */
  softBorder: string;
  /** Accent text color (light + dark, >= 4.5:1 contrast) */
  text: string;
  /** Secondary muted accent text */
  textStrong: string;
  /** Primary solid button / active filter / progress fill */
  solidBg: string;
  solidHover: string;
  /** Active tab indicator */
  activeTab: string;
  /** Progress track background */
  progressTrack: string;
  /** Formula card styling */
  formulaCard: string;
  /** Icon container tint */
  iconBox: string;
  /** Focus ring */
  ring: string;
}

export const SUBJECT_THEMES: Record<SubjectCodeKey, SubjectTheme> = {
  QUANTITATIVE_APTITUDE: {
    code: 'QUANTITATIVE_APTITUDE',
    label: 'Quantitative Aptitude',
    accentName: 'blue',
    topBar: 'bg-blue-600 dark:bg-blue-500',
    heroGradient:
      'bg-gradient-to-br from-blue-50 via-white to-sky-50/70 dark:from-blue-950/50 dark:via-slate-900 dark:to-slate-900',
    softBg: 'bg-blue-50/80 dark:bg-blue-950/35',
    softBorder: 'border-blue-200/80 dark:border-blue-800/60',
    text: 'text-blue-700 dark:text-blue-300',
    textStrong: 'text-blue-900 dark:text-blue-100',
    solidBg: 'bg-blue-600 dark:bg-blue-500',
    solidHover: 'hover:bg-blue-700 dark:hover:bg-blue-400',
    activeTab:
      'data-[state=active]:bg-blue-600 data-[state=active]:text-white dark:data-[state=active]:bg-blue-500 dark:data-[state=active]:text-white',
    progressTrack: 'bg-blue-100 dark:bg-blue-950',
    formulaCard:
      'bg-blue-50/60 border-blue-200/80 dark:bg-blue-950/30 dark:border-blue-800/60',
    iconBox: 'bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300',
    ring: 'focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400',
  },
  LOGICAL_REASONING: {
    code: 'LOGICAL_REASONING',
    label: 'Logical Reasoning',
    accentName: 'purple',
    topBar: 'bg-purple-600 dark:bg-purple-500',
    heroGradient:
      'bg-gradient-to-br from-purple-50 via-white to-violet-50/70 dark:from-purple-950/50 dark:via-slate-900 dark:to-slate-900',
    softBg: 'bg-purple-50/80 dark:bg-purple-950/35',
    softBorder: 'border-purple-200/80 dark:border-purple-800/60',
    text: 'text-purple-700 dark:text-purple-300',
    textStrong: 'text-purple-900 dark:text-purple-100',
    solidBg: 'bg-purple-600 dark:bg-purple-500',
    solidHover: 'hover:bg-purple-700 dark:hover:bg-purple-400',
    activeTab:
      'data-[state=active]:bg-purple-600 data-[state=active]:text-white dark:data-[state=active]:bg-purple-500 dark:data-[state=active]:text-white',
    progressTrack: 'bg-purple-100 dark:bg-purple-950',
    formulaCard:
      'bg-purple-50/60 border-purple-200/80 dark:bg-purple-950/30 dark:border-purple-800/60',
    iconBox: 'bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-300',
    ring: 'focus-visible:ring-purple-600 dark:focus-visible:ring-purple-400',
  },
  VERBAL_ABILITY: {
    code: 'VERBAL_ABILITY',
    label: 'Verbal Ability',
    accentName: 'teal',
    topBar: 'bg-teal-600 dark:bg-teal-500',
    heroGradient:
      'bg-gradient-to-br from-teal-50 via-white to-cyan-50/70 dark:from-teal-950/50 dark:via-slate-900 dark:to-slate-900',
    softBg: 'bg-teal-50/80 dark:bg-teal-950/35',
    softBorder: 'border-teal-200/80 dark:border-teal-800/60',
    text: 'text-teal-700 dark:text-teal-300',
    textStrong: 'text-teal-900 dark:text-teal-100',
    solidBg: 'bg-teal-600 dark:bg-teal-500',
    solidHover: 'hover:bg-teal-700 dark:hover:bg-teal-400',
    activeTab:
      'data-[state=active]:bg-teal-600 data-[state=active]:text-white dark:data-[state=active]:bg-teal-500 dark:data-[state=active]:text-white',
    progressTrack: 'bg-teal-100 dark:bg-teal-950',
    formulaCard:
      'bg-teal-50/60 border-teal-200/80 dark:bg-teal-950/30 dark:border-teal-800/60',
    iconBox: 'bg-teal-100 text-teal-700 dark:bg-teal-900/60 dark:text-teal-300',
    ring: 'focus-visible:ring-teal-600 dark:focus-visible:ring-teal-400',
  },
  DATA_INTERPRETATION: {
    code: 'DATA_INTERPRETATION',
    label: 'Data Interpretation',
    accentName: 'orange',
    topBar: 'bg-orange-600 dark:bg-orange-500',
    heroGradient:
      'bg-gradient-to-br from-orange-50 via-white to-amber-50/70 dark:from-orange-950/50 dark:via-slate-900 dark:to-slate-900',
    softBg: 'bg-orange-50/80 dark:bg-orange-950/35',
    softBorder: 'border-orange-200/80 dark:border-orange-800/60',
    text: 'text-orange-700 dark:text-orange-300',
    textStrong: 'text-orange-900 dark:text-orange-100',
    solidBg: 'bg-orange-600 dark:bg-orange-500',
    solidHover: 'hover:bg-orange-700 dark:hover:bg-orange-400',
    activeTab:
      'data-[state=active]:bg-orange-600 data-[state=active]:text-white dark:data-[state=active]:bg-orange-500 dark:data-[state=active]:text-white',
    progressTrack: 'bg-orange-100 dark:bg-orange-950',
    formulaCard:
      'bg-orange-50/60 border-orange-200/80 dark:bg-orange-950/30 dark:border-orange-800/60',
    iconBox: 'bg-orange-100 text-orange-700 dark:bg-orange-900/60 dark:text-orange-300',
    ring: 'focus-visible:ring-orange-600 dark:focus-visible:ring-orange-400',
  },
  ANALYTICAL_CRITICAL_REASONING: {
    code: 'ANALYTICAL_CRITICAL_REASONING',
    label: 'Analytical and Critical Reasoning',
    accentName: 'rose',
    topBar: 'bg-rose-600 dark:bg-rose-500',
    heroGradient:
      'bg-gradient-to-br from-rose-50 via-white to-pink-50/70 dark:from-rose-950/50 dark:via-slate-900 dark:to-slate-900',
    softBg: 'bg-rose-50/80 dark:bg-rose-950/35',
    softBorder: 'border-rose-200/80 dark:border-rose-800/60',
    text: 'text-rose-700 dark:text-rose-300',
    textStrong: 'text-rose-900 dark:text-rose-100',
    solidBg: 'bg-rose-600 dark:bg-rose-500',
    solidHover: 'hover:bg-rose-700 dark:hover:bg-rose-400',
    activeTab:
      'data-[state=active]:bg-rose-600 data-[state=active]:text-white dark:data-[state=active]:bg-rose-500 dark:data-[state=active]:text-white',
    progressTrack: 'bg-rose-100 dark:bg-rose-950',
    formulaCard:
      'bg-rose-50/60 border-rose-200/80 dark:bg-rose-950/30 dark:border-rose-800/60',
    iconBox: 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300',
    ring: 'focus-visible:ring-rose-600 dark:focus-visible:ring-rose-400',
  },
  NON_VERBAL_REASONING: {
    code: 'NON_VERBAL_REASONING',
    label: 'Non-Verbal Reasoning',
    accentName: 'indigo',
    topBar: 'bg-indigo-600 dark:bg-indigo-500',
    heroGradient:
      'bg-gradient-to-br from-indigo-50 via-white to-slate-50 dark:from-indigo-950/50 dark:via-slate-900 dark:to-slate-900',
    softBg: 'bg-indigo-50/80 dark:bg-indigo-950/35',
    softBorder: 'border-indigo-200/80 dark:border-indigo-800/60',
    text: 'text-indigo-700 dark:text-indigo-300',
    textStrong: 'text-indigo-900 dark:text-indigo-100',
    solidBg: 'bg-indigo-600 dark:bg-indigo-500',
    solidHover: 'hover:bg-indigo-700 dark:hover:bg-indigo-400',
    activeTab:
      'data-[state=active]:bg-indigo-600 data-[state=active]:text-white dark:data-[state=active]:bg-indigo-500 dark:data-[state=active]:text-white',
    progressTrack: 'bg-indigo-100 dark:bg-indigo-950',
    formulaCard:
      'bg-indigo-50/60 border-indigo-200/80 dark:bg-indigo-950/30 dark:border-indigo-800/60',
    iconBox: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300',
    ring: 'focus-visible:ring-indigo-600 dark:focus-visible:ring-indigo-400',
  },
};

export function getSubjectTheme(code?: string | null): SubjectTheme {
  if (code && code in SUBJECT_THEMES) {
    return SUBJECT_THEMES[code as SubjectCodeKey];
  }
  return SUBJECT_THEMES.QUANTITATIVE_APTITUDE;
}

export interface DifficultyTheme {
  label: string;
  shortLabel: string;
  text: string;
  surface: string;
  border: string;
  activeBtn: string;
  dot: string;
}

export const DIFFICULTY_THEMES: Record<'EASY' | 'MEDIUM' | 'HARD', DifficultyTheme> = {
  EASY: {
    label: 'Easy · Foundation',
    shortLabel: 'Easy',
    text: 'text-emerald-700 dark:text-emerald-300',
    surface: 'bg-emerald-50/80 dark:bg-emerald-950/35',
    border: 'border-emerald-200 dark:border-emerald-800/60',
    activeBtn: 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-white',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
  },
  MEDIUM: {
    label: 'Medium · Application',
    shortLabel: 'Medium',
    text: 'text-amber-800 dark:text-amber-300',
    surface: 'bg-amber-50/80 dark:bg-amber-950/35',
    border: 'border-amber-200 dark:border-amber-800/60',
    activeBtn: 'bg-amber-600 text-white dark:bg-amber-500 dark:text-white',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  HARD: {
    label: 'Hard · Placement Level',
    shortLabel: 'Hard',
    text: 'text-red-700 dark:text-red-300',
    surface: 'bg-red-50/80 dark:bg-red-950/35',
    border: 'border-red-200 dark:border-red-800/60',
    activeBtn: 'bg-red-600 text-white dark:bg-red-500 dark:text-white',
    dot: 'bg-red-600 dark:bg-red-400',
  },
};

export function getDifficultyTheme(level?: string | null): DifficultyTheme {
  if (level === 'EASY' || level === 'MEDIUM' || level === 'HARD') {
    return DIFFICULTY_THEMES[level];
  }
  return DIFFICULTY_THEMES.MEDIUM;
}
