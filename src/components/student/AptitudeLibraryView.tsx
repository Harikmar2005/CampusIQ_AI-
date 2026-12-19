import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  RotateCcw,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { getDifficultyTheme } from '@/src/lib/subjectTheme';
import {
  getBookDefinition,
  getOrderedBookChapters,
  type BookCode,
} from '@/src/lib/textbookCatalog';
import { Button } from '@/src/components/ui/button';
import { Input, Skeleton } from '@/src/components/ui/input';

interface BookRollup {
  code: BookCode;
  bookNumber: string;
  volumeLabel: string;
  title: string;
  subtitle: string;
  description: string;
  editionLabel: string;
  chapterCount: number;
  crossRefCount: number;
  completedChapters: number;
  inProgressChapters: number;
  totalProgressPercent: number;
  totalIllustrations: number;
  totalQuestions: number;
  numericQuestionsTotal: number;
  publishedQuestionsTotal: number;
  autoValidatedQuestionsTotal: number;
  currentChapter: {
    topicId: string;
    chapterNumber: number;
    name: string;
    lastSection: string;
    completionPercent: number;
  } | null;
}

interface TopicItem {
  id: string;
  subjectId: string;
  slug: string;
  name: string;
  summary: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  estimatedMinutes: number;
  displayOrder: number;
  unitName?: string | null;
  chapterNumber?: number | null;
  illustrationCount: number;
  questionCount: number;
  numericQuestionCount?: number;
  visualQuestionCount?: number;
  publishedCount?: number;
  autoValidatedCount?: number;
  exerciseCounts?: { A: number; B: number; C: number; D: number };
  completionPercent: number;
  masteryStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'MASTERED';
  lessonCompleted: boolean;
  questionsAttempted: number;
  questionsCorrect: number;
  lastSection?: string;
  bookmarked: boolean;
  unresolvedWrongCount: number;
}

interface MockTestItem {
  id: string;
  title: string;
  assessmentType: string;
  durationMinutes: number;
  totalMarks: number;
}

interface SyllabusPayload {
  books: BookRollup[];
  topics: TopicItem[];
  mockTests: MockTestItem[];
  counts: {
    totalTopics: number;
    inProgressTopics: number;
    masteredTopics: number;
    bookmarkedTopics: number;
    unresolvedWrongTotal: number;
    visualQuestionsTotal: number;
    numericQuestionsTotal: number;
    verifiedQuestionsTotal: number;
    autoValidatedQuestionsTotal: number;
    totalPracticeQuestions: number;
  };
}

interface AptitudeLibraryViewProps {
  onOpenTopic: (topicId: string, initialSection?: string) => void;
  onOpenRevisionCentre: () => void;
  initialBookCode?: BookCode | null;
  onBookChange?: (bookCode: BookCode | null) => void;
}

export function AptitudeLibraryView({
  onOpenTopic,
  onOpenRevisionCentre,
  initialBookCode = null,
  onBookChange,
}: AptitudeLibraryViewProps) {
  const [data, setData] = useState<SyllabusPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedBookCode, setSelectedBookCode] = useState<BookCode | null>(initialBookCode);
  const [libraryPanel, setLibraryPanel] = useState<'BOOKS' | 'BOOKMARKS' | 'MOCK_TESTS' | 'PROGRESS'>('BOOKS');
  const [chapterSearch, setChapterSearch] = useState('');
  const [chapterFilter, setChapterFilter] = useState<'ALL' | 'IN_PROGRESS' | 'MASTERED' | 'NOT_STARTED' | 'BOOKMARKED'>('ALL');

  const selectBook = (code: BookCode | null) => {
    setSelectedBookCode(code);
    setChapterSearch('');
    setChapterFilter('ALL');
    onBookChange?.(code);
  };

  const loadLibrary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/v1/aptitude/syllabus');
      const json = (await res.json()) as SyllabusPayload & { error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to load Aptitude Study Library.');
      }
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Aptitude Study Library.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLibrary();
  }, [loadLibrary]);

  const handleToggleBookmark = async (e: React.MouseEvent, topicId: string) => {
    e.stopPropagation();
    try {
      const res = await authFetch('/api/v1/aptitude/bookmarks/toggle', {
        method: 'POST',
        body: JSON.stringify({ topicId }),
      });
      const json = (await res.json()) as { bookmarked?: boolean; error?: { message: string } };
      if (!res.ok) throw new Error(json.error?.message || 'Unable to update bookmark.');
      setData((prev) =>
        prev
          ? {
              ...prev,
              topics: prev.topics.map((t) =>
                t.id === topicId ? { ...t, bookmarked: Boolean(json.bookmarked) } : t,
              ),
            }
          : prev,
      );
      toast.success(json.bookmarked ? 'Chapter bookmarked' : 'Bookmark removed');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Bookmark update failed');
    }
  };

  const selectedBookDef = useMemo(
    () => (selectedBookCode ? getBookDefinition(selectedBookCode) : null),
    [selectedBookCode],
  );
  const selectedBookRollup = useMemo(
    () =>
      selectedBookCode && data ? data.books.find((b) => b.code === selectedBookCode) ?? null : null,
    [selectedBookCode, data],
  );

  const groupedChapters = useMemo(() => {
    if (!selectedBookCode || !data) return [];
    const ordered = getOrderedBookChapters(selectedBookCode, data.topics, {
      includeCrossReferences: true,
    });
    const q = chapterSearch.trim().toLowerCase();
    const filtered = ordered.filter((entry) => {
      const t = entry.topic;
      if (chapterFilter === 'MASTERED' && t.masteryStatus !== 'MASTERED') return false;
      if (chapterFilter === 'IN_PROGRESS' && t.masteryStatus !== 'IN_PROGRESS') return false;
      if (chapterFilter === 'NOT_STARTED' && t.masteryStatus !== 'NOT_STARTED') return false;
      if (chapterFilter === 'BOOKMARKED' && !t.bookmarked) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        entry.unitTitle.toLowerCase().includes(q) ||
        String(entry.chapterNumber).includes(q)
      );
    });

    const groups = new Map<
      string,
      {
        unitNumber: number;
        unitTitle: string;
        unitDescription: string;
        isCrossReference: boolean;
        chapters: typeof filtered;
      }
    >();
    for (const entry of filtered) {
      const key = `${entry.unitNumber}:${entry.unitTitle}`;
      const existing = groups.get(key);
      if (existing) {
        existing.chapters.push(entry);
      } else {
        groups.set(key, {
          unitNumber: entry.unitNumber,
          unitTitle: entry.unitTitle,
          unitDescription: entry.unitDescription,
          isCrossReference: entry.isCrossReference,
          chapters: [entry],
        });
      }
    }
    return Array.from(groups.values());
  }, [selectedBookCode, data, chapterSearch, chapterFilter]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-36 w-full" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-52 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Unable to load Aptitude Study Library
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {error || 'No curriculum data available.'}
        </p>
        <Button type="button" onClick={() => void loadLibrary()} className="mt-4">
          Retry
        </Button>
      </div>
    );
  }

  // =========================================================================
  // BOOK CHAPTER INDEX (TABLE OF CONTENTS)
  // =========================================================================
  if (selectedBookDef && selectedBookRollup) {
    return (
      <div className="rounded-2xl border border-stone-200/90 dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-950 p-4 sm:p-6 space-y-6">
        {/* Book Cover Header */}
        <div className={`overflow-hidden rounded-xl border ${selectedBookDef.accent.coverBorder} ${selectedBookDef.accent.coverBg}`}>
          <div className={`h-1.5 w-full ${selectedBookDef.accent.spineBar}`} />
          <div className="p-5 sm:p-6">
            <button
              type="button"
              onClick={() => selectBook(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Textbook Library
            </button>

            <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl space-y-1.5">
                <p className={`text-xs font-bold tracking-wider uppercase ${selectedBookDef.accent.ink}`}>
                  {selectedBookDef.bookNumber} · {selectedBookDef.volumeLabel}
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {selectedBookDef.title}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-[68ch]">
                  {selectedBookDef.description}
                </p>
              </div>

              <div className="flex flex-col sm:items-end gap-2 shrink-0">
                <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  <span>{selectedBookRollup.chapterCount} chapters</span>
                  {selectedBookRollup.crossRefCount > 0 && (
                    <span>+ {selectedBookRollup.crossRefCount} DI refs</span>
                  )}
                  <span>{selectedBookRollup.totalIllustrations} illustrations</span>
                  <span>{selectedBookRollup.totalQuestions} questions</span>
                </div>
                {selectedBookRollup.currentChapter && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() =>
                      onOpenTopic(
                        selectedBookRollup.currentChapter!.topicId,
                        selectedBookRollup.currentChapter!.lastSection,
                      )
                    }
                    className={`${selectedBookDef.accent.buttonBg} ${selectedBookDef.accent.buttonHover} text-white`}
                  >
                    Continue Ch. {selectedBookRollup.currentChapter.chapterNumber}:{' '}
                    {selectedBookRollup.currentChapter.name}
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>

            {/* Book Progress Line */}
            <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
              <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                <span>
                  {selectedBookRollup.completedChapters} of {selectedBookRollup.chapterCount} chapters completed
                </span>
                <span className="font-mono font-semibold">{selectedBookRollup.totalProgressPercent}%</span>
              </div>
              <div className={`mt-1.5 h-1.5 w-full overflow-hidden rounded-full ${selectedBookDef.accent.progressTrack}`}>
                <div
                  className={`h-full transition-all duration-300 ${selectedBookDef.accent.progressFill}`}
                  style={{ width: `${selectedBookRollup.totalProgressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filter Row */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-stone-200 dark:border-slate-800 pb-4">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              value={chapterSearch}
              onChange={(e) => setChapterSearch(e.target.value)}
              placeholder="Search chapter number, title, or unit..."
              className="pl-9 bg-white dark:bg-slate-900 border-stone-300 dark:border-slate-700"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['ALL', 'All Chapters'],
                ['IN_PROGRESS', 'In Progress'],
                ['MASTERED', 'Mastered'],
                ['NOT_STARTED', 'Not Started'],
                ['BOOKMARKED', 'Bookmarked'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setChapterFilter(key)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  chapterFilter === key
                    ? `${selectedBookDef.accent.buttonBg} text-white`
                    : 'text-slate-600 hover:bg-stone-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Table of Contents grouped by Units */}
        {groupedChapters.length === 0 ? (
          <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-12 text-center text-sm text-slate-500">
            No chapters match your current filter.
          </div>
        ) : (
          <div className="space-y-7">
            {groupedChapters.map((unit) => (
              <section key={`${unit.unitNumber}-${unit.unitTitle}`} className="space-y-2.5">
                <div className="border-b border-stone-300/80 dark:border-slate-800 pb-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                      {unit.unitTitle}
                    </h2>
                    {unit.isCrossReference && (
                      <span className="text-xs font-medium text-orange-800 dark:text-orange-300">
                        Cross-referenced from Book 04 (Data Interpretation)
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    {unit.unitDescription}
                  </p>
                </div>

                <div className="divide-y divide-stone-200 dark:divide-slate-800 rounded-xl border border-stone-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                  {unit.chapters.map((entry) => {
                    const ch = entry.topic;
                    const diff = getDifficultyTheme(ch.difficulty);
                    const statusLabel =
                      ch.masteryStatus === 'MASTERED'
                        ? 'Mastered'
                        : ch.lessonCompleted
                          ? 'Lesson Read'
                          : ch.masteryStatus === 'IN_PROGRESS'
                            ? `${ch.completionPercent}% studied`
                            : 'Not started';
                    return (
                      <div
                        key={`${unit.unitNumber}-${ch.id}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => onOpenTopic(ch.id, ch.lastSection || 'intro')}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onOpenTopic(ch.id, ch.lastSection || 'intro');
                          }
                        }}
                        className="group flex flex-col gap-3 px-4 py-4 sm:px-5 hover:bg-stone-50/90 dark:hover:bg-slate-800/60 transition-colors cursor-pointer sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-3.5 min-w-0 flex-1">
                          <div className="shrink-0 w-10 pt-0.5">
                            <span className={`font-mono text-sm font-bold tabular-nums ${selectedBookDef.accent.ink}`}>
                              {String(entry.chapterNumber).padStart(2, '0')}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                              <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:underline">
                                {ch.name}
                              </h3>
                              <span className={`text-[11px] font-medium ${diff.text}`}>
                                {diff.shortLabel}
                              </span>
                              {ch.masteryStatus === 'MASTERED' && (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-1 max-w-[68ch]">
                              {ch.summary}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {ch.estimatedMinutes} min
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <FileText className="h-3 w-3" />
                                {ch.illustrationCount} illustrations
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Layers className="h-3 w-3" />
                                4 exercises (A–D)
                              </span>
                              <span>
                                {ch.questionCount} questions
                                {(ch.numericQuestionCount ?? 0) > 0
                                  ? ` (${ch.numericQuestionCount} numeric)`
                                  : ''}
                              </span>
                              {ch.unresolvedWrongCount > 0 && (
                                <span className="font-medium text-amber-700 dark:text-amber-400">
                                  {ch.unresolvedWrongCount} to revise
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 pl-13 sm:pl-0 shrink-0">
                          <div className="w-24 text-right">
                            <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                              {statusLabel}
                            </p>
                            <div className="mt-1 h-1 w-full rounded-full bg-stone-200 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full ${
                                  ch.masteryStatus === 'MASTERED'
                                    ? 'bg-emerald-600'
                                    : selectedBookDef.accent.progressFill
                                }`}
                                style={{ width: `${ch.completionPercent}%` }}
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => void handleToggleBookmark(e, ch.id)}
                            aria-label={`Bookmark ${ch.name}`}
                            className="p-1.5 rounded-md text-slate-400 hover:text-amber-600 hover:bg-stone-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Bookmark
                              className={`h-4 w-4 ${
                                ch.bookmarked ? 'fill-amber-500 text-amber-500' : ''
                              }`}
                            />
                          </button>
                          <span className={`inline-flex items-center gap-1 text-xs font-semibold ${selectedBookDef.accent.ink}`}>
                            {ch.lastSection && ch.lastSection !== 'intro' ? 'Resume' : 'Open'}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // MAIN TEXTBOOK LIBRARY HOME (6 VOLUMES)
  // =========================================================================
  const primaryBook = data.books[0];
  const primaryDef = primaryBook ? getBookDefinition(primaryBook.code) : null;
  const secondaryBooks = data.books.slice(1);
  const bookmarkedTopics = data.topics.filter((t) => t.bookmarked);

  return (
    <div className="rounded-2xl border border-stone-200/90 dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-950 p-4 sm:p-6 space-y-6">
      {/* Library Title & Quiet Navigation Links */}
      <div className="flex flex-col gap-4 border-b border-stone-300/80 dark:border-slate-800 pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400">
            Structured Self-Study Series · Original Editions
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Aptitude Textbook Library
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-[66ch]">
            Six organized volumes progressing from theory and numbered illustrations through shortcuts, Exercises A–D, worked solution books, and chapter tests.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium shrink-0">
          <button
            type="button"
            onClick={() => setLibraryPanel('BOOKS')}
            className={`rounded-md px-3 py-1.5 cursor-pointer transition-colors ${
              libraryPanel === 'BOOKS'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-700 hover:bg-stone-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            Study Books (6)
          </button>
          <button
            type="button"
            onClick={() => setLibraryPanel('BOOKMARKS')}
            className={`rounded-md px-3 py-1.5 cursor-pointer transition-colors ${
              libraryPanel === 'BOOKMARKS'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-700 hover:bg-stone-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            Bookmarks ({data.counts.bookmarkedTopics})
          </button>
          <button
            type="button"
            onClick={() => setLibraryPanel('PROGRESS')}
            className={`rounded-md px-3 py-1.5 cursor-pointer transition-colors ${
              libraryPanel === 'PROGRESS'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-700 hover:bg-stone-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            My Progress
          </button>
          <button
            type="button"
            onClick={() => setLibraryPanel('MOCK_TESTS')}
            className={`rounded-md px-3 py-1.5 cursor-pointer transition-colors ${
              libraryPanel === 'MOCK_TESTS'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-700 hover:bg-stone-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            Mock Tests ({data.mockTests.length})
          </button>
          <button
            type="button"
            onClick={onOpenRevisionCentre}
            className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-amber-800 hover:bg-amber-100/70 dark:text-amber-300 dark:hover:bg-amber-950/50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Incorrect Answers ({data.counts.unresolvedWrongTotal})
          </button>
        </nav>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Total Chapters', value: String(data.counts.totalTopics) },
          { label: 'Mastered', value: `${data.counts.masteredTopics} / ${data.counts.totalTopics}` },
          { label: 'Practice Questions', value: data.counts.totalPracticeQuestions.toLocaleString() },
          { label: 'Numeric Input Sets', value: String(data.counts.numericQuestionsTotal ?? 0) },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5"
          >
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
            <p className="mt-0.5 font-mono text-lg font-bold text-slate-900 dark:text-slate-50 tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {libraryPanel === 'BOOKS' && (
        <div className="space-y-5">
          {/* Primary Featured Volume: BOOK 01 — Quantitative Aptitude */}
          {primaryBook && primaryDef && (
            <article
              className={`overflow-hidden rounded-xl border ${primaryDef.accent.coverBorder} ${primaryDef.accent.coverBg}`}
            >
              <div className={`h-1.5 w-full ${primaryDef.accent.spineBar}`} />
              <div className="p-5 sm:p-7 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-2.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className={`text-xs font-bold tracking-widest uppercase ${primaryDef.accent.ink}`}>
                      {primaryBook.bookNumber} · Primary Study Volume
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {primaryBook.editionLabel}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                    {primaryBook.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-[65ch]">
                    {primaryBook.description}
                  </p>
                  <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                    <span className="font-semibold">
                      {primaryBook.chapterCount} Chapters (+ {primaryBook.crossRefCount} DI refs)
                    </span>
                    <span>{primaryBook.completedChapters} Completed</span>
                    <span>{primaryBook.totalIllustrations} Solved Illustrations</span>
                    <span>{primaryBook.totalQuestions} Questions</span>
                    <span>{primaryBook.numericQuestionsTotal} Numeric Input</span>
                  </div>
                </div>

                <div className="w-full lg:w-80 space-y-3.5 shrink-0 rounded-lg border border-blue-200/70 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 p-4">
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                      <span>Volume Progress</span>
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                        {primaryBook.totalProgressPercent}%
                      </span>
                    </div>
                    <div className={`mt-1.5 h-2 w-full overflow-hidden rounded-full ${primaryDef.accent.progressTrack}`}>
                      <div
                        className={`h-full transition-all duration-300 ${primaryDef.accent.progressFill}`}
                        style={{ width: `${primaryBook.totalProgressPercent}%` }}
                      />
                    </div>
                  </div>
                  {primaryBook.currentChapter && (
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      <span className="block text-[11px] uppercase tracking-wider text-slate-500">
                        Current Chapter
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        Chapter {primaryBook.currentChapter.chapterNumber}:{' '}
                        {primaryBook.currentChapter.name}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {primaryBook.currentChapter && (
                      <Button
                        type="button"
                        size="sm"
                        className={`flex-1 ${primaryDef.accent.buttonBg} ${primaryDef.accent.buttonHover} text-white`}
                        onClick={() =>
                          onOpenTopic(
                            primaryBook.currentChapter!.topicId,
                            primaryBook.currentChapter!.lastSection,
                          )
                        }
                      >
                        Continue Studying
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => selectBook(primaryBook.code)}
                      className="flex-1 bg-white dark:bg-slate-900"
                    >
                      Explore Chapters
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          )}

          {/* Secondary Volumes: BOOK 02 – BOOK 06 */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {secondaryBooks.map((book) => {
              const def = getBookDefinition(book.code);
              return (
                <article
                  key={book.code}
                  className={`flex flex-col justify-between overflow-hidden rounded-xl border ${def.accent.coverBorder} ${def.accent.coverBg}`}
                >
                  <div>
                    <div className={`h-1.5 w-full ${def.accent.spineBar}`} />
                    <div className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[11px] font-bold tracking-widest uppercase ${def.accent.ink}`}>
                          {book.bookNumber}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {book.chapterCount} chapters
                        </span>
                      </div>
                      <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
                        {book.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                        {book.description}
                      </p>
                      <div className="pt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                        <span>{book.completedChapters}/{book.chapterCount} completed</span>
                        <span>·</span>
                        <span>{book.totalIllustrations} illustrations</span>
                        <span>·</span>
                        <span>{book.totalQuestions} questions</span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-200/70 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/70 p-4 space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                        <span className="truncate pr-2">
                          {book.currentChapter
                            ? `Ch. ${book.currentChapter.chapterNumber}: ${book.currentChapter.name}`
                            : 'Ready to start'}
                        </span>
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 shrink-0">
                          {book.totalProgressPercent}%
                        </span>
                      </div>
                      <div className={`mt-1.5 h-1.5 w-full overflow-hidden rounded-full ${def.accent.progressTrack}`}>
                        <div
                          className={`h-full transition-all duration-300 ${def.accent.progressFill}`}
                          style={{ width: `${book.totalProgressPercent}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {book.currentChapter && (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() =>
                            onOpenTopic(
                              book.currentChapter!.topicId,
                              book.currentChapter!.lastSection,
                            )
                          }
                          className={`flex-1 ${def.accent.buttonBg} ${def.accent.buttonHover} text-white`}
                        >
                          Continue Studying
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => selectBook(book.code)}
                        className="flex-1 bg-white dark:bg-slate-900"
                      >
                        Explore Chapters
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {libraryPanel === 'BOOKMARKS' && (
        <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-stone-200 dark:divide-slate-800">
          {bookmarkedTopics.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No bookmarked chapters yet. Open any book and bookmark chapters for quick revision.
            </div>
          ) : (
            bookmarkedTopics.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-stone-50 dark:hover:bg-slate-800/50"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.unitName || 'Aptitude Chapter'} · {t.completionPercent}% progress
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onOpenTopic(t.id, t.lastSection || 'intro')}
                  >
                    Open Chapter
                  </Button>
                  <button
                    type="button"
                    onClick={(e) => void handleToggleBookmark(e, t.id)}
                    className="p-1.5 text-amber-500 hover:text-slate-400 cursor-pointer"
                    aria-label={`Remove bookmark for ${t.name}`}
                  >
                    <Bookmark className="h-4 w-4 fill-amber-500" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {libraryPanel === 'PROGRESS' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-stone-200 dark:divide-slate-800">
            {data.books.map((book) => {
              const def = getBookDefinition(book.code);
              return (
                <div
                  key={book.code}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className={`text-[11px] font-bold tracking-wider uppercase ${def.accent.ink}`}>
                      {book.bookNumber}
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {book.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {book.completedChapters} completed · {book.inProgressChapters} in progress ·{' '}
                      {book.chapterCount} total chapters
                    </p>
                  </div>
                  <div className="flex items-center gap-4 sm:w-72 shrink-0">
                    <div className="flex-1">
                      <div className={`h-2 w-full rounded-full overflow-hidden ${def.accent.progressTrack}`}>
                        <div
                          className={`h-full ${def.accent.progressFill}`}
                          style={{ width: `${book.totalProgressPercent}%` }}
                        />
                      </div>
                    </div>
                    <span className="w-10 text-right font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100">
                      {book.totalProgressPercent}%
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => selectBook(book.code)}
                    >
                      Open
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {libraryPanel === 'MOCK_TESTS' && (
        <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-stone-200 dark:divide-slate-800">
          {data.mockTests.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No published college mock tests assigned to your cohort yet. Use any chapter’s Exercise D or Chapter Test for timed practice.
            </div>
          ) : (
            data.mockTests.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <BookOpen className="h-4 w-4 text-slate-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {m.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {m.assessmentType} · {m.durationMinutes} min · {m.totalMarks} marks
                    </p>
                  </div>
                </div>
                <span className="text-xs font-medium text-slate-500 shrink-0">
                  Cohort Assessment
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
