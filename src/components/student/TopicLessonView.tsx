import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileCheck2,
  Lightbulb,
  ListOrdered,
  Play,
  RotateCcw,
  Timer,
  XCircle,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { getDifficultyTheme } from '@/src/lib/subjectTheme';
import {
  CALLOUT_STYLES,
  EXERCISE_META,
  buildNumberedTheorySections,
  getBookDefinition,
  partitionQuestionsIntoExercises,
  type BookCode,
  type ExerciseGroupKey,
  type TextbookSectionId,
} from '@/src/lib/textbookCatalog';
import { ExerciseQuestionCard, type ExerciseQuestion } from '@/src/components/student/ExerciseQuestionCard';
import { VisualDiagramViewer } from '@/src/components/visual/VisualDiagramViewer';
import {
  BEGINNER_NAV_SECTIONS,
  BeginnerReaderPanel,
  ContextualTutorPanel,
} from '@/src/components/student/BeginnerLessonSections';
import type {
  BeginnerSectionId,
  CurriculumStatus,
  SanitizedBeginnerChapterGuide,
} from '@/src/db/beginnerCurriculum/types';
import { Button } from '@/src/components/ui/button';
import { Input, Skeleton } from '@/src/components/ui/input';

interface ShortcutCardData {
  name: string;
  trick: string;
  whenToUse: string;
  workedExample: string;
  timeSaving: string;
  commonMistake: string;
}

interface ChapterPayload {
  subject: { id: string; code: string; name: string } | null;
  topic: {
    id: string;
    slug: string;
    name: string;
    summary: string;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    estimatedMinutes: number;
    unitName?: string | null;
    chapterNumber?: number | null;
    learningObjectives?: string[];
    whyImportant?: string | null;
  };
  chapterMeta?: {
    bookCode: BookCode;
    bookNumber: string;
    bookTitle: string;
    unitTitle: string;
    chapterNumber: number;
    totalChaptersInBook: number;
  };
  prevChapter?: { id: string; slug: string; name: string; chapterNumber: number } | null;
  nextChapter?: { id: string; slug: string; name: string; chapterNumber: number } | null;
  subtopics: Array<{ id: string; title: string; summary: string }>;
  lesson: {
    id: string;
    title: string;
    introduction: string;
    prerequisites?: string[];
    conceptExplanation: string;
    shortcutsAndTechniques: string[];
    shortcutCards?: ShortcutCardData[];
    commonMistakes?: string[];
    revisionRecommendations: string;
    estimatedMinutes: number;
    curriculumVersion?: number;
  } | null;
  examples: Array<{
    id: string;
    title: string;
    problemStatement: string;
    givenInfo?: string | null;
    requiredResult?: string | null;
    formulaUsed?: string | null;
    solutionSteps: string[];
    methodExplanation?: string | null;
    shortcutUsed?: string | null;
    finalAnswer: string;
    difficulty: string;
  }>;
  formulas: Array<{
    id: string;
    title: string;
    expression: string;
    usageNotes: string;
    workedExample?: string | null;
  }>;
  resources: Array<{
    id: string;
    title: string;
    resourceType: string;
    contentSummary: string;
  }>;
  progress: {
    lessonCompleted: boolean;
    questionsAttempted: number;
    questionsCorrect: number;
    timedPracticeBestScore: number;
    assessmentBestScore: number;
    completionPercent: number;
    masteryStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'MASTERED';
    lastSection?: string;
  };
  bookmarked: boolean;
  curriculumStatus?: CurriculumStatus;
  beginnerGuide?: SanitizedBeginnerChapterGuide | null;
  questions: ExerciseQuestion[];
}

interface TestResultItem {
  questionId: string;
  questionType: string;
  isCorrect: boolean;
  subtopicTag: string | null;
  selectedLabel: string | null;
  selectedOptionText: string | null;
  correctLabel: string | null;
  correctOptionText: string | null;
  submittedNumeric: number | null;
  correctNumeric: number | null;
  unitLabel: string | null;
  explanation: string;
  formulaUsed: string | null;
  shortcutTip: string | null;
}

interface TestSummary {
  correctCount: number;
  totalQuestions: number;
  scorePercent: number;
  elapsedSeconds: number;
  results: TestResultItem[];
}

interface TopicLessonViewProps {
  topicId: string;
  initialSection?: string;
  onBack: () => void;
  onSelectTopic?: (topicId: string, initialSection?: string) => void;
  onProgressUpdated?: () => void;
}

const NAV_SECTIONS: Array<{ id: TextbookSectionId; label: string; shortLabel: string }> = [
  { id: 'intro', label: '1. Introduction', shortLabel: 'Intro' },
  { id: 'theory', label: '2. Theory & Concepts', shortLabel: 'Theory' },
  { id: 'illustrations', label: '3. Solved Illustrations', shortLabel: 'Illustrations' },
  { id: 'shortcuts', label: '4. Shortcuts & Formulas', shortLabel: 'Shortcuts' },
  { id: 'exercise-a', label: '5. Exercise A (Easy)', shortLabel: 'Ex A' },
  { id: 'exercise-b', label: '6. Exercise B (Medium)', shortLabel: 'Ex B' },
  { id: 'exercise-c', label: '7. Exercise C (Hard)', shortLabel: 'Ex C' },
  { id: 'exercise-d', label: '8. Exercise D (Exam)', shortLabel: 'Ex D' },
  { id: 'chapter-test', label: '9. Chapter Test', shortLabel: 'Test' },
  { id: 'revision', label: '10. Quick Revision', shortLabel: 'Revision' },
];

export function TopicLessonView({
  topicId,
  initialSection,
  onBack,
  onSelectTopic,
  onProgressUpdated,
}: TopicLessonViewProps) {
  const [data, setData] = useState<ChapterPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<TextbookSectionId>(
    (initialSection as TextbookSectionId) || 'intro',
  );
  const [illustrationFilter, setIllustrationFilter] = useState<'ALL' | 'EASY' | 'MEDIUM' | 'HARD'>('ALL');
  const [markingComplete, setMarkingComplete] = useState(false);

  // Chapter Test state
  const [testRunning, setTestRunning] = useState(false);
  const [testElapsed, setTestElapsed] = useState(0);
  const [testAnswersMcq, setTestAnswersMcq] = useState<Record<string, string>>({});
  const [testAnswersNum, setTestAnswersNum] = useState<Record<string, string>>({});
  const [testSubmitting, setTestSubmitting] = useState(false);
  const [testSummary, setTestSummary] = useState<TestSummary | null>(null);
  const timerRef = useRef<number | null>(null);

  // Beginner-friendly 10-section reader state (used when topic has a beginnerGuide)
  const [readerMode, setReaderMode] = useState<'beginner' | 'textbook'>('beginner');
  const [beginnerSection, setBeginnerSection] = useState<BeginnerSectionId>('understand');
  const [completedBeginnerSections, setCompletedBeginnerSections] = useState<BeginnerSectionId[]>([]);

  const loadChapter = useCallback(async () => {
    setLoading(true);
    setError(null);
    setTestRunning(false);
    setTestSummary(null);
    setTestAnswersMcq({});
    setTestAnswersNum({});
    setTestElapsed(0);
    try {
      const res = await authFetch(`/api/v1/aptitude/topics/${topicId}`);
      const json = (await res.json()) as ChapterPayload & { error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to load chapter.');
      }
      setData(json);
      const savedSec = initialSection || json.progress.lastSection || 'intro';
      if (NAV_SECTIONS.some((s) => s.id === savedSec)) {
        setActiveSection(savedSec as TextbookSectionId);
      } else {
        setActiveSection('intro');
      }

      if (json.beginnerGuide) {
        const wantsExerciseOrTest =
          initialSection &&
          ['exercise-a', 'exercise-b', 'exercise-c', 'exercise-d', 'chapter-test', 'revision'].includes(
            initialSection,
          );
        setReaderMode(wantsExerciseOrTest ? 'textbook' : 'beginner');
        try {
          const raw = window.localStorage.getItem(`campusiq_beginner_${topicId}`);
          if (raw) {
            const parsed = JSON.parse(raw) as {
              lastSection?: BeginnerSectionId;
              completedSections?: BeginnerSectionId[];
            };
            if (
              parsed.lastSection &&
              BEGINNER_NAV_SECTIONS.some((s) => s.id === parsed.lastSection)
            ) {
              setBeginnerSection(parsed.lastSection);
            } else {
              setBeginnerSection('understand');
            }
            setCompletedBeginnerSections(
              Array.isArray(parsed.completedSections) ? parsed.completedSections : [],
            );
          } else {
            setBeginnerSection('understand');
            setCompletedBeginnerSections([]);
          }
        } catch {
          setBeginnerSection('understand');
          setCompletedBeginnerSections([]);
        }
      } else {
        setReaderMode('textbook');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load chapter.');
    } finally {
      setLoading(false);
    }
  }, [topicId, initialSection]);

  useEffect(() => {
    void loadChapter();
  }, [loadChapter]);

  // Chapter Test timer
  useEffect(() => {
    if (!testRunning) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }
    timerRef.current = window.setInterval(() => {
      setTestElapsed((prev) => prev + 1);
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [testRunning]);

  const persistBeginnerState = (nextSection: BeginnerSectionId, nextDone: BeginnerSectionId[]) => {
    try {
      window.localStorage.setItem(
        `campusiq_beginner_${topicId}`,
        JSON.stringify({ lastSection: nextSection, completedSections: nextDone }),
      );
    } catch {
      // ignore storage quota errors
    }
  };

  const handleSelectBeginnerSection = (sectionId: BeginnerSectionId) => {
    setReaderMode('beginner');
    setBeginnerSection(sectionId);
    persistBeginnerState(sectionId, completedBeginnerSections);
    const mapped = BEGINNER_NAV_SECTIONS.find((s) => s.id === sectionId)?.textbookSection ?? 'intro';
    void authFetch(`/api/v1/aptitude/topics/${topicId}/reading-position`, {
      method: 'PATCH',
      body: JSON.stringify({ lastSection: mapped }),
    }).catch(() => {});
  };

  const handleToggleBeginnerSectionComplete = (sectionId: BeginnerSectionId) => {
    setCompletedBeginnerSections((prev) => {
      const next = prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId];
      persistBeginnerState(beginnerSection, next);
      return next;
    });
  };

  const handleSelectSection = (sectionId: TextbookSectionId) => {
    setReaderMode('textbook');
    setActiveSection(sectionId);
    // Persist reading position quietly without marking chapter complete
    void authFetch(`/api/v1/aptitude/topics/${topicId}/reading-position`, {
      method: 'PATCH',
      body: JSON.stringify({ lastSection: sectionId }),
    }).catch(() => {});
  };

  const handleToggleChapterBookmark = async () => {
    if (!data) return;
    try {
      const res = await authFetch('/api/v1/aptitude/bookmarks/toggle', {
        method: 'POST',
        body: JSON.stringify({ topicId: data.topic.id }),
      });
      const json = (await res.json()) as { bookmarked?: boolean; error?: { message: string } };
      if (!res.ok) throw new Error(json.error?.message || 'Bookmark update failed');
      setData((prev) => (prev ? { ...prev, bookmarked: Boolean(json.bookmarked) } : prev));
      toast.success(json.bookmarked ? 'Chapter bookmarked' : 'Bookmark removed');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Bookmark update failed');
    }
  };

  const handleMarkLessonComplete = async () => {
    if (!data) return;
    setMarkingComplete(true);
    try {
      const res = await authFetch(`/api/v1/aptitude/topics/${data.topic.id}/lesson-complete`, {
        method: 'POST',
      });
      const json = (await res.json()) as {
        progress: ChapterPayload['progress'];
        missionReward?: { xpAwardedNow: number };
        error?: { message: string };
      };
      if (!res.ok) throw new Error(json.error?.message || 'Could not update chapter completion.');
      setData((prev) => (prev ? { ...prev, progress: { ...prev.progress, ...json.progress } } : prev));
      toast.success(
        json.missionReward?.xpAwardedNow
          ? `Chapter theory marked complete! +${json.missionReward.xpAwardedNow} XP`
          : 'Chapter theory marked complete!',
      );
      onProgressUpdated?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setMarkingComplete(false);
    }
  };

  const bookCode = (data?.chapterMeta?.bookCode ?? data?.subject?.code ?? 'QUANTITATIVE_APTITUDE') as BookCode;
  const book = getBookDefinition(bookCode);
  const diffTheme = getDifficultyTheme(data?.topic.difficulty);
  const chapterNum = data?.chapterMeta?.chapterNumber ?? data?.topic.chapterNumber ?? 1;

  const theorySections = useMemo(() => {
    if (!data) return [];
    return buildNumberedTheorySections({
      chapterNumber: chapterNum,
      introduction: data.lesson?.introduction,
      conceptExplanation: data.lesson?.conceptExplanation,
      subtopics: data.subtopics,
    });
  }, [data, chapterNum]);

  const exercises = useMemo(() => {
    return partitionQuestionsIntoExercises(data?.questions ?? []);
  }, [data?.questions]);

  const testQuestions = useMemo(() => {
    // Use Exercise D (balanced mixed set up to 12 questions) for the Chapter Test
    return exercises.D.slice(0, 12);
  }, [exercises.D]);

  const filteredIllustrations = useMemo(() => {
    const list = data?.examples ?? [];
    if (illustrationFilter === 'ALL') return list;
    return list.filter((ex) => ex.difficulty === illustrationFilter);
  }, [data?.examples, illustrationFilter]);

  const handleSubmitChapterTest = async () => {
    if (!data || testQuestions.length === 0) return;
    const answers = testQuestions
      .map((q) => {
        if (q.questionType === 'NUMERIC') {
          const val = testAnswersNum[q.id]?.trim();
          return val ? { questionId: q.id, numericAnswer: val } : null;
        }
        const optId = testAnswersMcq[q.id];
        return optId ? { questionId: q.id, selectedOptionId: optId } : null;
      })
      .filter(Boolean) as Array<{
      questionId: string;
      selectedOptionId?: string;
      numericAnswer?: string;
    }>;

    if (answers.length === 0) {
      toast.info('Answer at least one question before submitting the test.');
      return;
    }

    setTestSubmitting(true);
    setTestRunning(false);
    try {
      const res = await authFetch(`/api/v1/aptitude/topics/${data.topic.id}/assessment`, {
        method: 'POST',
        body: JSON.stringify({
          mode: 'TOPIC_ASSESSMENT',
          elapsedSeconds: Math.max(1, testElapsed),
          answers,
        }),
      });
      const json = (await res.json()) as TestSummary & {
        progress?: ChapterPayload['progress'];
        missionReward?: { xpAwardedNow: number };
        error?: { message: string };
      };
      if (!res.ok) throw new Error(json.error?.message || 'Unable to grade chapter test.');
      setTestSummary({
        correctCount: json.correctCount,
        totalQuestions: json.totalQuestions,
        scorePercent: json.scorePercent,
        elapsedSeconds: json.elapsedSeconds,
        results: json.results,
      });
      if (json.progress) {
        setData((prev) => (prev ? { ...prev, progress: { ...prev.progress, ...json.progress } } : prev));
      }
      toast.success(
        json.missionReward?.xpAwardedNow
          ? `Test submitted: ${json.scorePercent}% (+${json.missionReward.xpAwardedNow} XP)`
          : `Test submitted: ${json.scorePercent}%`,
      );
      onProgressUpdated?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Test submission failed');
    } finally {
      setTestSubmitting(false);
    }
  };


  const weakSubtopicsFromTest = useMemo(() => {
    if (!testSummary) return [];
    const missed = new Map<string, number>();
    for (const r of testSummary.results) {
      if (!r.isCorrect && r.subtopicTag) {
        missed.set(r.subtopicTag, (missed.get(r.subtopicTag) ?? 0) + 1);
      }
    }
    return Array.from(missed.entries()).sort((a, b) => b[1] - a[1]);
  }, [testSummary]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Unable to load chapter
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{error}</p>
        <div className="mt-4 flex gap-2">
          <Button type="button" onClick={() => void loadChapter()}>
            Retry
          </Button>
          <Button type="button" variant="outline" onClick={onBack}>
            Back to Library
          </Button>
        </div>
      </div>
    );
  }

  const renderExerciseTab = (groupKey: ExerciseGroupKey) => {
    const meta = EXERCISE_META[groupKey];
    const items = exercises[groupKey];
    return (
      <div className="space-y-5">
        <div className={`overflow-hidden rounded-xl border ${CALLOUT_STYLES.exercise.border} ${CALLOUT_STYLES.exercise.surface}`}>
          <div className={`h-1 w-full ${CALLOUT_STYLES.exercise.topRule}`} />
          <div className="p-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className={`text-[11px] font-bold uppercase tracking-wider ${CALLOUT_STYLES.exercise.tag}`}>
                {meta.subtitle}
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                {meta.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-[66ch]">
                {meta.description}
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400 tabular-nums shrink-0">
              <span>{items.length} questions</span>
              <span>~{meta.recommendedMinutes} min</span>
            </div>
          </div>
        </div>

        {groupKey === 'D' && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200">
            <span>
              Prefer exam countdown conditions and a scored summary? Launch the full timed Chapter Test.
            </span>
            <button
              type="button"
              onClick={() => handleSelectSection('chapter-test')}
              className="font-semibold underline cursor-pointer"
            >
              Go to Chapter Test →
            </button>
          </div>
        )}

        {items.length === 0 ? (
          <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-10 text-center text-sm text-slate-500">
            No questions assigned to this exercise set yet.
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((q, idx) => (
              <ExerciseQuestionCard
                key={q.id}
                index={idx + 1}
                question={q}
                bookCode={bookCode}
                onBookmarkedChange={(qId, bookmarked) => {
                  setData((prev) =>
                    prev
                      ? {
                          ...prev,
                          questions: prev.questions.map((item) =>
                            item.id === qId ? { ...item, bookmarked } : item,
                          ),
                        }
                      : prev,
                  );
                }}
                onProgressUpdated={onProgressUpdated}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="rounded-2xl border border-stone-200/90 dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-950 overflow-hidden">
      {/* Textbook Top Spine */}
      <div className={`h-1.5 w-full ${book.accent.spineBar}`} />

      {/* Chapter Header */}
      <header className="border-b border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Library
            </button>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className={`font-semibold ${book.accent.ink}`}>
              {data.chapterMeta?.bookNumber ?? 'BOOK 01'} · {data.chapterMeta?.bookTitle ?? data.subject?.name}
            </span>
            <ChevronRight className="h-3.5 w-3.5 hidden sm:inline" />
            <span className="hidden sm:inline truncate max-w-60">
              {data.chapterMeta?.unitTitle ?? data.topic.unitName}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleToggleChapterBookmark()}
              className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-stone-50 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${data.bookmarked ? 'fill-amber-500 text-amber-500' : ''}`}
              />
              {data.bookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>
            {!data.progress.lessonCompleted ? (
              <Button
                type="button"
                size="sm"
                onClick={() => void handleMarkLessonComplete()}
                disabled={markingComplete}
                className={`${book.accent.buttonBg} ${book.accent.buttonHover} text-white`}
              >
                <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                {markingComplete ? 'Saving...' : 'Mark Theory Complete'}
              </Button>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 px-2">
                <CheckCircle2 className="h-4 w-4" />
                Theory Completed
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <p className={`font-mono text-xs font-bold tracking-widest uppercase ${book.accent.ink}`}>
              Chapter {String(chapterNum).padStart(2, '0')}
              {data.chapterMeta?.totalChaptersInBook
                ? ` of ${data.chapterMeta.totalChaptersInBook}`
                : ''}
            </p>
            <h1 className="type-h1 text-slate-900 dark:text-slate-50">
              {data.topic.name}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
              <span className={`font-medium ${diffTheme.text}`}>{diffTheme.label}</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {data.topic.estimatedMinutes} min study time
              </span>
              <span>{data.examples.length} solved illustrations</span>
              <span>{data.questions.length} exercise questions</span>
            </div>
          </div>

          <div className="w-full sm:w-48 shrink-0">
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-600 dark:text-slate-400 tabular-nums">
              <span>Chapter Mastery</span>
              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                {data.progress.completionPercent}%
              </span>
            </div>
            <div className={`mt-1 h-1.5 w-full rounded-full overflow-hidden ${book.accent.progressTrack}`}>
              <div
                className={`h-full transition-all duration-300 ${book.accent.progressFill}`}
                style={{ width: `${data.progress.completionPercent}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout: Chapter Contents Rail + Paper Reading Column */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Sticky Chapter Contents Rail (Desktop) + Horizontal Strip (Mobile) */}
        <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-slate-800 bg-[#F5F3EE]/80 dark:bg-slate-900/50 p-3 lg:p-4">
          {data.beginnerGuide && (
            <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg bg-stone-200/70 dark:bg-slate-800 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setReaderMode('beginner')}
                className={`rounded-md px-2 py-1.5 cursor-pointer transition-colors ${
                  readerMode === 'beginner'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Guided Study
              </button>
              <button
                type="button"
                onClick={() => setReaderMode('textbook')}
                className={`rounded-md px-2 py-1.5 cursor-pointer transition-colors ${
                  readerMode === 'textbook'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Practice &amp; Book
              </button>
            </div>
          )}

          <p className="hidden lg:block px-2.5 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {data.beginnerGuide && readerMode === 'beginner'
              ? `Beginner Guide (${completedBeginnerSections.length}/${BEGINNER_NAV_SECTIONS.length})`
              : 'Chapter Contents'}
          </p>

          {data.beginnerGuide && readerMode === 'beginner' ? (
            <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
              {BEGINNER_NAV_SECTIONS.map((sec) => {
                const active = beginnerSection === sec.id;
                const done = completedBeginnerSections.includes(sec.id);
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleSelectBeginnerSection(sec.id)}
                    className={`flex items-center justify-between gap-2 whitespace-nowrap rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer shrink-0 lg:w-full ${
                      active
                        ? `${book.accent.buttonBg} text-white font-semibold`
                        : 'text-slate-700 hover:bg-stone-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="lg:hidden">{sec.shortLabel}</span>
                    <span className="hidden lg:inline truncate">{sec.label}</span>
                    {done && (
                      <CheckCircle2
                        className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`}
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          ) : (
            <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
              {NAV_SECTIONS.map((sec) => {
                const active = activeSection === sec.id;
                let countLabel = '';
                if (sec.id === 'illustrations') countLabel = String(data.examples.length);
                if (sec.id === 'exercise-a') countLabel = String(exercises.A.length);
                if (sec.id === 'exercise-b') countLabel = String(exercises.B.length);
                if (sec.id === 'exercise-c') countLabel = String(exercises.C.length);
                if (sec.id === 'exercise-d') countLabel = String(exercises.D.length);
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleSelectSection(sec.id)}
                    className={`flex items-center justify-between gap-2 whitespace-nowrap rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer shrink-0 lg:w-full ${
                      active
                        ? `${book.accent.buttonBg} text-white font-semibold`
                        : 'text-slate-700 hover:bg-stone-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="lg:hidden">{sec.shortLabel}</span>
                    <span className="hidden lg:inline truncate">{sec.label}</span>
                    {countLabel && (
                      <span
                        className={`font-mono type-caption tabular-nums ${
                          active ? 'text-white/85' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {countLabel}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Compact Chapter Stats */}
          <div className="hidden lg:block mt-6 pt-4 border-t border-stone-200/90 dark:border-slate-800 px-2 space-y-2 text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
            <div className="flex justify-between">
              <span>Attempted</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                {data.progress.questionsAttempted}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Correct</span>
              <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                {data.progress.questionsCorrect}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Best Test Score</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                {data.progress.assessmentBestScore}%
              </span>
            </div>
          </div>
        </aside>

        {/* Paper Reading Canvas */}
        <main className="lg:col-span-9 p-4 sm:p-6 lg:p-8 space-y-6">
          {/* BEGINNER-FIRST 10-SECTION READER (Pilot chapters) */}
          {data.beginnerGuide && readerMode === 'beginner' && (
            <BeginnerReaderPanel
              topicId={data.topic.id}
              guide={data.beginnerGuide}
              activeSection={beginnerSection}
              completedSections={completedBeginnerSections}
              onSelectSection={handleSelectBeginnerSection}
              onToggleSectionComplete={handleToggleBeginnerSectionComplete}
              onJumpToExercise={(tab) => handleSelectSection(tab)}
              accentButtonClass={`${book.accent.buttonBg} ${book.accent.buttonHover}`}
              accentInkClass={book.accent.ink}
            />
          )}

          {/* 1. INTRODUCTION */}
          {!(data.beginnerGuide && readerMode === 'beginner') && activeSection === 'intro' && (
            <div className="space-y-6 max-w-3xl">
              <section className="space-y-3">
                <p className={`font-mono text-xs font-bold uppercase tracking-wider ${book.accent.ink}`}>
                  Section {chapterNum}.0 · Chapter Introduction
                </p>
                <h2 className="type-h2 text-slate-900 dark:text-slate-50">
                  {data.lesson?.title || data.topic.name}
                </h2>
                <p className="type-body-lg text-slate-700 dark:text-slate-300 max-w-[70ch]">
                  {data.lesson?.introduction || data.topic.summary}
                </p>
              </section>

              {data.topic.whyImportant && (
                <div className={`overflow-hidden rounded-xl border ${CALLOUT_STYLES.note.border} ${CALLOUT_STYLES.note.surface}`}>
                  <div className={`h-1 w-full ${CALLOUT_STYLES.note.topRule}`} />
                  <div className="p-4 sm:p-5">
                    <p className={`text-[11px] font-bold uppercase tracking-wider ${CALLOUT_STYLES.note.tag}`}>
                      Why This Chapter Matters
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                      {data.topic.whyImportant}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Learning Objectives
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-4 leading-relaxed">
                    {(data.topic.learningObjectives && data.topic.learningObjectives.length > 0
                      ? data.topic.learningObjectives
                      : [
                          `Understand fundamental rules and notation of ${data.topic.name}.`,
                          'Study worked illustrations from basic to advanced exam difficulty.',
                          'Memorize time-saving formulas and shortcuts.',
                          'Complete Exercises A, B, C, and timed Exercise D.',
                        ]
                    ).map((obj, idx) => (
                      <li key={idx}>{obj}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Prerequisites
                  </h3>
                  {data.lesson?.prerequisites && data.lesson.prerequisites.length > 0 ? (
                    <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-4 leading-relaxed">
                      {data.lesson.prerequisites.map((pre, idx) => (
                        <li key={idx}>{pre}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      Basic arithmetic operations and careful reading of problem conditions.
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Study Sequence in This Chapter
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs text-slate-700 dark:text-slate-300">
                  {data.subtopics.map((s, idx) => (
                    <div key={s.id} className="flex items-start gap-2 rounded-lg bg-stone-50 dark:bg-slate-800/50 px-3 py-2">
                      <span className={`font-mono font-bold ${book.accent.ink}`}>
                        {chapterNum}.{idx + 1}
                      </span>
                      <span>{s.title}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-3 border-t border-stone-100 dark:border-slate-800">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleSelectSection('theory')}
                    className={`${book.accent.buttonBg} ${book.accent.buttonHover} text-white`}
                  >
                    Start Reading Theory &amp; Concepts
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* 2. THEORY & CONCEPTS */}
          {!(data.beginnerGuide && readerMode === 'beginner') && activeSection === 'theory' && (
            <div className="space-y-6 max-w-3xl">
              <div className="border-b border-stone-300/80 dark:border-slate-800 pb-3">
                <p className={`font-mono text-xs font-bold uppercase tracking-wider ${book.accent.ink}`}>
                  Part II · Theory &amp; Core Concepts
                </p>
                <h2 className="mt-1 type-h2 text-slate-900 dark:text-slate-50">
                  {data.topic.name} — Concepts &amp; Rules
                </h2>
              </div>

              {theorySections.map((sec) => (
                <section
                  key={sec.sectionNumber}
                  className={`overflow-hidden rounded-xl border ${CALLOUT_STYLES.theory.border} bg-white dark:bg-slate-900`}
                >
                  <div className="px-5 py-4 border-b border-stone-100 dark:border-slate-800 flex items-baseline gap-2.5">
                    <span className={`font-mono text-sm font-bold ${book.accent.ink}`}>
                      {sec.sectionNumber}
                    </span>
                    <h3 className="type-h3 text-slate-900 dark:text-slate-100">
                      {sec.title}
                    </h3>
                  </div>
                  <div className="p-5 space-y-3 type-explanation text-slate-800 dark:text-slate-200 max-w-[72ch]">
                    {sec.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </section>
              ))}

              {/* Embedded Formula Summary Panel */}
              {data.formulas.length > 0 && (
                <div className={`overflow-hidden rounded-xl border ${CALLOUT_STYLES.formula.border} ${CALLOUT_STYLES.formula.surface}`}>
                  <div className={`h-1 w-full ${CALLOUT_STYLES.formula.topRule}`} />
                  <div className="p-5 space-y-3">
                    <h3 className={`inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider ${CALLOUT_STYLES.formula.tag}`}>
                      <Calculator className="h-4 w-4" />
                      Key Formulas &amp; Notation
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {data.formulas.map((f) => (
                        <div
                          key={f.id}
                          className="rounded-lg border border-blue-200/70 dark:border-blue-900/50 bg-white dark:bg-slate-900 p-3.5"
                        >
                          <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {f.title}
                          </p>
                          <p className="mt-1.5 font-mono text-xs sm:text-sm font-semibold text-blue-900 dark:text-blue-300 bg-blue-50/70 dark:bg-blue-950/40 rounded px-2.5 py-1.5">
                            {f.expression}
                          </p>
                          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                            {f.usageNotes}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Common Mistakes Callout */}
              {data.lesson?.commonMistakes && data.lesson.commonMistakes.length > 0 && (
                <div className={`overflow-hidden rounded-xl border ${CALLOUT_STYLES.mistake.border} ${CALLOUT_STYLES.mistake.surface}`}>
                  <div className={`h-1 w-full ${CALLOUT_STYLES.mistake.topRule}`} />
                  <div className="p-5">
                    <h3 className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${CALLOUT_STYLES.mistake.tag}`}>
                      <AlertTriangle className="h-4 w-4" />
                      Common Mistakes to Avoid
                    </h3>
                    <ul className="mt-2.5 space-y-1.5 text-xs sm:text-sm text-rose-950 dark:text-rose-100 list-disc pl-4 leading-relaxed">
                      {data.lesson.commonMistakes.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleSelectSection('illustrations')}
                  className={`${book.accent.buttonBg} ${book.accent.buttonHover} text-white`}
                >
                  Continue to Solved Illustrations
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}

          {/* 3. SOLVED ILLUSTRATIONS */}
          {!(data.beginnerGuide && readerMode === 'beginner') && activeSection === 'illustrations' && (
            <div className="space-y-5 max-w-3xl">
              <div className="flex flex-col gap-3 border-b border-stone-300/80 dark:border-slate-800 pb-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className={`font-mono text-xs font-bold uppercase tracking-wider ${CALLOUT_STYLES.illustration.tag}`}>
                    Part III · Worked Examples
                  </p>
                  <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                    Solved Illustrations ({data.examples.length})
                  </h2>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  {(
                    [
                      ['ALL', 'All'],
                      ['EASY', 'Basic'],
                      ['MEDIUM', 'Intermediate'],
                      ['HARD', 'Advanced'],
                    ] as const
                  ).map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setIllustrationFilter(k)}
                      className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                        illustrationFilter === k
                          ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                          : 'text-slate-600 hover:bg-stone-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {filteredIllustrations.length === 0 ? (
                <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-10 text-center text-sm text-slate-500">
                  No solved illustrations match this difficulty filter.
                </div>
              ) : (
                <div className="space-y-5">
                  {filteredIllustrations.map((ex, idx) => {
                    const exDiff = getDifficultyTheme(ex.difficulty);
                    return (
                      <article
                        key={ex.id}
                        className={`overflow-hidden rounded-xl border ${CALLOUT_STYLES.illustration.border} ${CALLOUT_STYLES.illustration.surface}`}
                      >
                        <div className={`h-1 w-full ${CALLOUT_STYLES.illustration.topRule}`} />
                        <div className="p-5 space-y-4">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                              <span className={`font-mono text-sm mr-2 ${CALLOUT_STYLES.illustration.tag}`}>
                                Illustration {idx + 1}.
                              </span>
                              {ex.title}
                            </h3>
                            <span className={`text-xs font-medium ${exDiff.text}`}>
                              {exDiff.shortLabel}
                            </span>
                          </div>

                          <div className="rounded-lg bg-stone-50 dark:bg-slate-800/60 p-3.5 text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                            {ex.problemStatement}
                          </div>

                          {(ex.givenInfo || ex.requiredResult || ex.formulaUsed) && (
                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                              {ex.givenInfo && (
                                <div className="rounded-md border border-stone-200 dark:border-slate-800 p-2.5">
                                  <span className="block type-eyebrow text-slate-500">
                                    Given Information
                                  </span>
                                  <span className="mt-0.5 block text-slate-800 dark:text-slate-200">
                                    {ex.givenInfo}
                                  </span>
                                </div>
                              )}
                              {ex.formulaUsed && (
                                <div className={`rounded-md border p-2.5 ${CALLOUT_STYLES.formula.border} ${CALLOUT_STYLES.formula.surface}`}>
                                  <span className={`block type-eyebrow ${CALLOUT_STYLES.formula.tag}`}>
                                    Formula / Concept Used
                                  </span>
                                  <span className="mt-0.5 block font-mono text-slate-900 dark:text-slate-100">
                                    {ex.formulaUsed}
                                  </span>
                                </div>
                              )}
                            </div>
                          )}

                          <div>
                            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              <ListOrdered className="h-3.5 w-3.5" />
                              Step-by-Step Solution
                            </p>
                            <ol className="mt-2 space-y-1.5 text-sm text-slate-800 dark:text-slate-200 list-decimal pl-5 leading-relaxed">
                              {ex.solutionSteps.map((step, sIdx) => (
                                <li key={sIdx}>{step}</li>
                              ))}
                            </ol>
                          </div>

                          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between border-t border-stone-200 dark:border-slate-800 pt-3">
                            <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                              Final Answer: <span className="font-mono">{ex.finalAnswer}</span>
                            </p>
                            {ex.shortcutUsed && (
                              <div className={`rounded-md border px-3 py-1.5 text-xs ${CALLOUT_STYLES.shortcut.border} ${CALLOUT_STYLES.shortcut.surface}`}>
                                <span className={`font-bold ${CALLOUT_STYLES.shortcut.tag}`}>Shortcut: </span>
                                <span className="text-slate-800 dark:text-slate-200">{ex.shortcutUsed}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleSelectSection('shortcuts')}
                  className={`${book.accent.buttonBg} ${book.accent.buttonHover} text-white`}
                >
                  Continue to Shortcuts &amp; Formulas
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}

          {/* 4. IMPORTANT SHORTCUTS AND EXAMINATION TECHNIQUES */}
          {!(data.beginnerGuide && readerMode === 'beginner') && activeSection === 'shortcuts' && (
            <div className="space-y-6 max-w-3xl">
              <div className="border-b border-stone-300/80 dark:border-slate-800 pb-3">
                <p className={`font-mono text-xs font-bold uppercase tracking-wider ${CALLOUT_STYLES.shortcut.tag}`}>
                  Part IV · Speed &amp; Exam Methods
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  Important Shortcuts &amp; Examination Techniques
                </h2>
              </div>

              {data.lesson?.shortcutCards && data.lesson.shortcutCards.length > 0 ? (
                <div className="space-y-4">
                  {data.lesson.shortcutCards.map((sc, idx) => (
                    <article
                      key={idx}
                      className={`overflow-hidden rounded-xl border ${CALLOUT_STYLES.shortcut.border} ${CALLOUT_STYLES.shortcut.surface}`}
                    >
                      <div className={`h-1 w-full ${CALLOUT_STYLES.shortcut.topRule}`} />
                      <div className="p-5 space-y-2.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="inline-flex items-center gap-1.5 text-base font-bold text-slate-900 dark:text-slate-100">
                            <Zap className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                            {sc.name}
                          </h3>
                          {sc.timeSaving && (
                            <span className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                              {sc.timeSaving}
                            </span>
                          )}
                        </div>
                        <p className="font-mono text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 border border-amber-200/70 dark:border-amber-900/50 rounded-md px-3 py-2">
                          {sc.trick}
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs text-slate-700 dark:text-slate-300">
                          <p>
                            <span className="font-bold text-slate-900 dark:text-slate-100">When to use: </span>
                            {sc.whenToUse}
                          </p>
                          <p>
                            <span className="font-bold text-slate-900 dark:text-slate-100">Example: </span>
                            {sc.workedExample}
                          </p>
                        </div>
                        {sc.commonMistake && (
                          <p className="text-xs text-rose-800 dark:text-rose-300 pt-1">
                            <span className="font-bold">Warning: </span>
                            {sc.commonMistake}
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className={`rounded-xl border p-5 ${CALLOUT_STYLES.shortcut.border} ${CALLOUT_STYLES.shortcut.surface}`}>
                  <ul className="space-y-2 text-sm text-slate-800 dark:text-slate-200 list-disc pl-5">
                    {(data.lesson?.shortcutsAndTechniques ?? []).map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {data.formulas.length > 0 && (
                <div className={`overflow-hidden rounded-xl border ${CALLOUT_STYLES.formula.border} ${CALLOUT_STYLES.formula.surface}`}>
                  <div className={`h-1 w-full ${CALLOUT_STYLES.formula.topRule}`} />
                  <div className="p-5 space-y-3">
                    <h3 className={`text-sm font-bold uppercase tracking-wider ${CALLOUT_STYLES.formula.tag}`}>
                      Complete Formula Reference Sheet
                    </h3>
                    <div className="divide-y divide-blue-200/60 dark:divide-blue-900/40">
                      {data.formulas.map((f) => (
                        <div key={f.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                              {f.title}
                            </p>
                            <code className="font-mono text-xs sm:text-sm font-semibold text-blue-900 dark:text-blue-300">
                              {f.expression}
                            </code>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400">{f.usageNotes}</p>
                          {f.workedExample && (
                            <p className="text-xs text-slate-700 dark:text-slate-300">
                              <span className="font-semibold">Worked note: </span>
                              {f.workedExample}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleSelectSection('exercise-a')}
                  className={`${book.accent.buttonBg} ${book.accent.buttonHover} text-white`}
                >
                  Begin Exercise A — Fundamental
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}

          {/* 5-8. EXERCISES A / B / C / D */}
          {!(data.beginnerGuide && readerMode === 'beginner') && activeSection === 'exercise-a' && renderExerciseTab('A')}
          {!(data.beginnerGuide && readerMode === 'beginner') && activeSection === 'exercise-b' && renderExerciseTab('B')}
          {!(data.beginnerGuide && readerMode === 'beginner') && activeSection === 'exercise-c' && renderExerciseTab('C')}
          {!(data.beginnerGuide && readerMode === 'beginner') && activeSection === 'exercise-d' && renderExerciseTab('D')}

          {/* 9. CHAPTER TEST */}
          {!(data.beginnerGuide && readerMode === 'beginner') && activeSection === 'chapter-test' && (
            <div className="space-y-5 max-w-3xl">
              <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className={`font-mono text-xs font-bold uppercase tracking-wider ${book.accent.ink}`}>
                    Chapter Examination
                  </p>
                  <h2 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-slate-100">
                    {data.topic.name} — Timed Test ({testQuestions.length} Questions)
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Mixed-difficulty chapter assessment with weak-subtopic analysis and full solutions.
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {testRunning && (
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-stone-100 dark:bg-slate-800 px-3 py-1.5 font-mono text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      <Timer className="h-4 w-4 text-amber-600" />
                      {formatTimer(testElapsed)}
                    </span>
                  )}
                  {!testRunning && !testSummary && (
                    <Button
                      type="button"
                      size="sm"
                      disabled={testQuestions.length === 0}
                      onClick={() => {
                        setTestElapsed(0);
                        setTestRunning(true);
                      }}
                      className={`${book.accent.buttonBg} ${book.accent.buttonHover} text-white`}
                    >
                      <Play className="mr-1.5 h-3.5 w-3.5" />
                      Start Chapter Test
                    </Button>
                  )}
                </div>
              </div>

              {testRunning && (
                <div className="space-y-4">
                  {testQuestions.map((q, idx) => (
                    <article
                      key={q.id}
                      className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3"
                    >
                      <p className="type-question text-slate-900 dark:text-slate-100">
                        <span className={`font-mono font-bold mr-2 ${book.accent.ink}`}>
                          Q{idx + 1}.
                        </span>
                        {q.prompt}
                      </p>
                      {q.visualType && q.visualType !== 'NONE' && (
                        <VisualDiagramViewer
                          visualType={q.visualType}
                          visualData={q.visualData}
                          imageUrl={q.imageUrl}
                          imageAltText={q.imageAltText}
                          compact
                        />
                      )}
                      {q.questionType === 'NUMERIC' ? (
                        <div className="max-w-xs relative">
                          <Input
                            type="text"
                            inputMode="decimal"
                            value={testAnswersNum[q.id] ?? ''}
                            onChange={(e) =>
                              setTestAnswersNum((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                            placeholder="Enter numeric value..."
                            className="font-mono text-sm pr-14"
                          />
                          {q.unitLabel && (
                            <span className="pointer-events-none absolute right-3 top-2.5 text-xs text-slate-500">
                              {q.unitLabel}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {q.options.map((opt) => {
                            const picked = testAnswersMcq[q.id] === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  setTestAnswersMcq((prev) => ({ ...prev, [q.id]: opt.id }))
                                }
                                className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-left text-xs sm:text-sm cursor-pointer ${
                                  picked
                                    ? `${book.accent.softBorder} ${book.accent.softSurface} text-slate-900 dark:text-slate-50`
                                    : 'border-stone-200 dark:border-slate-800 hover:bg-stone-50 dark:hover:bg-slate-800/70'
                                }`}
                              >
                                <span className="font-mono font-bold">({opt.label})</span>
                                <span>{opt.optionText}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </article>
                  ))}
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      onClick={() => void handleSubmitChapterTest()}
                      disabled={testSubmitting}
                      className={`${book.accent.buttonBg} ${book.accent.buttonHover} text-white`}
                    >
                      <FileCheck2 className="mr-1.5 h-4 w-4" />
                      {testSubmitting ? 'Grading Test...' : 'Submit Chapter Test'}
                    </Button>
                  </div>
                </div>
              )}

              {testSummary && (
                <div className="space-y-5">
                  {/* Performance Summary */}
                  <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        Test Performance Summary
                      </h3>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setTestSummary(null);
                          setTestAnswersMcq({});
                          setTestAnswersNum({});
                          setTestElapsed(0);
                          setTestRunning(true);
                        }}
                      >
                        <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                        Retry Test
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className="rounded-lg bg-stone-50 dark:bg-slate-800/60 p-3">
                        <p className="text-[11px] text-slate-500">Score</p>
                        <p className="font-mono text-xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
                          {testSummary.correctCount}/{testSummary.totalQuestions}
                        </p>
                      </div>
                      <div className="rounded-lg bg-stone-50 dark:bg-slate-800/60 p-3">
                        <p className="text-[11px] text-slate-500">Accuracy</p>
                        <p className="font-mono text-xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
                          {testSummary.scorePercent}%
                        </p>
                      </div>
                      <div className="rounded-lg bg-stone-50 dark:bg-slate-800/60 p-3">
                        <p className="text-[11px] text-slate-500">Time Taken</p>
                        <p className="font-mono text-xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
                          {formatTimer(testSummary.elapsedSeconds)}
                        </p>
                      </div>
                      <div className="rounded-lg bg-stone-50 dark:bg-slate-800/60 p-3">
                        <p className="text-[11px] text-slate-500">Incorrect</p>
                        <p className="font-mono text-xl font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                          {testSummary.totalQuestions - testSummary.correctCount}
                        </p>
                      </div>
                    </div>

                    {weakSubtopicsFromTest.length > 0 && (
                      <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 p-3.5 text-xs">
                        <p className="font-bold text-amber-900 dark:text-amber-300">
                          Recommended Revision Subtopics
                        </p>
                        <p className="mt-1 text-amber-950 dark:text-amber-100">
                          {weakSubtopicsFromTest.map(([tag, cnt]) => `${tag} (${cnt} missed)`).join(' · ')}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleSelectSection('revision')}
                          className="mt-2 font-semibold underline text-amber-900 dark:text-amber-300 cursor-pointer"
                        >
                          Open Quick Revision Sheet →
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Detailed Solution Review */}
                  <div className="space-y-3">
                    {testSummary.results.map((r, idx) => (
                      <div
                        key={r.questionId}
                        className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-xs sm:text-sm space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-semibold">
                            {r.isCorrect ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <XCircle className="h-4 w-4 text-rose-600" />
                            )}
                            Question {idx + 1}: {r.isCorrect ? 'Correct' : 'Incorrect'}
                          </span>
                          <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
                            Answer:{' '}
                            {r.questionType === 'NUMERIC'
                              ? `${r.correctNumeric ?? ''}${r.unitLabel ? ` ${r.unitLabel}` : ''}`
                              : `(${r.correctLabel}) ${r.correctOptionText ?? ''}`}
                          </span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                          {r.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 10. QUICK REVISION */}
          {!(data.beginnerGuide && readerMode === 'beginner') && activeSection === 'revision' && (
            <div className="space-y-6 max-w-3xl">
              <div className="border-b border-stone-300/80 dark:border-slate-800 pb-3">
                <p className={`font-mono text-xs font-bold uppercase tracking-wider ${book.accent.ink}`}>
                  Chapter Summary &amp; Revision Sheet
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  Quick Revision — {data.topic.name}
                </h2>
              </div>

              {data.lesson?.revisionRecommendations && (
                <div className={`rounded-xl border p-5 ${CALLOUT_STYLES.note.border} ${CALLOUT_STYLES.note.surface}`}>
                  <h3 className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${CALLOUT_STYLES.note.tag}`}>
                    <Lightbulb className="h-4 w-4" />
                    High-Yield Revision Advice
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    {data.lesson.revisionRecommendations}
                  </p>
                </div>
              )}

              {data.formulas.length > 0 && (
                <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Formula Flash Sheet
                  </h3>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {data.formulas.map((f) => (
                      <div key={f.id} className="rounded-lg bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/50 p-3">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{f.title}</p>
                        <p className="mt-1 font-mono text-xs text-blue-900 dark:text-blue-300">{f.expression}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Contextual AI Study Tutor (All 106 chapters) */}
              <ContextualTutorPanel
                topicId={data.topic.id}
                topicName={data.topic.name}
                sectionTitle="Quick Revision"
                contextSnippet={data.lesson?.revisionRecommendations || data.topic.summary}
              />

              {data.resources.length > 0 && (
                <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5">
                  <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                    <BookOpen className="h-4 w-4 text-slate-500" />
                    Reference Sheets
                  </h3>
                  <div className="divide-y divide-stone-100 dark:divide-slate-800">
                    {data.resources.map((res) => (
                      <div key={res.id} className="py-2.5 first:pt-0 last:pb-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {res.title}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {res.contentSummary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Previous / Next Chapter Editorial Footer */}
          <footer className="mt-10 pt-5 border-t border-stone-300/80 dark:border-slate-800 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {data.prevChapter ? (
              <button
                type="button"
                onClick={() => onSelectTopic?.(data.prevChapter!.id, 'intro')}
                className="group flex items-center gap-2.5 rounded-lg border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-left hover:bg-stone-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4 text-slate-500 group-hover:text-slate-900 dark:group-hover:text-slate-100" />
                <div>
                  <span className="block type-eyebrow text-slate-500">
                    Previous Chapter
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Ch. {data.prevChapter.chapterNumber}: {data.prevChapter.name}
                  </span>
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Book Index
              </button>
            )}

            {data.nextChapter ? (
              <button
                type="button"
                onClick={() => onSelectTopic?.(data.nextChapter!.id, 'intro')}
                className="group flex items-center justify-end gap-2.5 rounded-lg border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-right hover:bg-stone-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <div>
                  <span className="block type-eyebrow text-slate-500">
                    Next Chapter
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Ch. {data.nextChapter.chapterNumber}: {data.nextChapter.name}
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-slate-900 dark:group-hover:text-slate-100" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
              >
                Finish Book — Back to Library
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </footer>
        </main>
      </div>
    </div>
  );
}
