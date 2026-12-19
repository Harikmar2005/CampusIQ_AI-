import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Eye,
  Flag,
  RotateCcw,
  XCircle,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { getDifficultyTheme } from '@/src/lib/subjectTheme';
import { CALLOUT_STYLES, type BookCode, getBookDefinition } from '@/src/lib/textbookCatalog';
import { VisualDiagramViewer } from '@/src/components/visual/VisualDiagramViewer';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import type { QuestionVisualType, VisualDiagramSpec } from '@/src/lib/visualDiagrams/types';

export interface ExerciseQuestion {
  id: string;
  subtopicTag?: string | null;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  questionType: string;
  prompt: string;
  isAiGenerated: boolean;
  isVerified: boolean;
  verificationStatus?: string;
  sourceType?: string;
  exerciseGroup?: string | null;
  unitLabel?: string | null;
  bookmarked?: boolean;
  visualType?: QuestionVisualType;
  visualData?: VisualDiagramSpec | null;
  imageUrl?: string | null;
  imageAltText?: string | null;
  options: Array<{ id: string; label: string; optionText: string }>;
}

interface GradedFeedback {
  mode: 'SUBMITTED' | 'REVEALED';
  isCorrect?: boolean;
  selectedOptionId?: string | null;
  selectedLabel?: string | null;
  selectedOptionText?: string | null;
  correctOptionId?: string | null;
  correctLabel?: string | null;
  correctOptionText?: string | null;
  submittedNumeric?: number | null;
  correctNumeric?: number | null;
  unitLabel?: string | null;
  explanation: string;
  formulaUsed?: string | null;
  shortcutTip?: string | null;
  xpAwardedNow?: number;
}

interface ExerciseQuestionCardProps {
  index: number;
  question: ExerciseQuestion;
  bookCode: BookCode;
  onBookmarkedChange?: (questionId: string, bookmarked: boolean) => void;
  onProgressUpdated?: () => void;
}

export function ExerciseQuestionCard({
  index,
  question,
  bookCode,
  onBookmarkedChange,
  onProgressUpdated,
}: ExerciseQuestionCardProps) {
  const book = getBookDefinition(bookCode);
  const diff = getDifficultyTheme(question.difficulty);
  const isNumeric = question.questionType === 'NUMERIC';

  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [numericValue, setNumericValue] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [feedback, setFeedback] = useState<GradedFeedback | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('AMBIGUOUS_WORDING');
  const [reportDetails, setReportDetails] = useState('');
  const [reporting, setReporting] = useState(false);

  const handleSubmit = async () => {
    if (isNumeric) {
      if (!numericValue.trim()) {
        toast.info('Enter a numeric answer first.');
        return;
      }
    } else if (!selectedOptionId) {
      toast.info('Select an option before checking your answer.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authFetch(`/api/v1/aptitude/questions/${question.id}/submit`, {
        method: 'POST',
        body: JSON.stringify(
          isNumeric ? { numericAnswer: numericValue.trim() } : { selectedOptionId },
        ),
      });
      const json = (await res.json()) as {
        isCorrect: boolean;
        selectedOptionId?: string | null;
        selectedLabel?: string | null;
        selectedOptionText?: string | null;
        correctOptionId?: string | null;
        correctLabel?: string | null;
        correctOptionText?: string | null;
        submittedNumeric?: number | null;
        correctNumeric?: number | null;
        unitLabel?: string | null;
        explanation: string;
        formulaUsed?: string | null;
        shortcutTip?: string | null;
        missionReward?: { xpAwardedNow: number };
        error?: { message: string };
      };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to grade answer.');
      }

      setFeedback({
        mode: 'SUBMITTED',
        isCorrect: json.isCorrect,
        selectedOptionId: json.selectedOptionId,
        selectedLabel: json.selectedLabel,
        selectedOptionText: json.selectedOptionText,
        correctOptionId: json.correctOptionId,
        correctLabel: json.correctLabel,
        correctOptionText: json.correctOptionText,
        submittedNumeric: json.submittedNumeric,
        correctNumeric: json.correctNumeric,
        unitLabel: json.unitLabel ?? question.unitLabel,
        explanation: json.explanation,
        formulaUsed: json.formulaUsed,
        shortcutTip: json.shortcutTip,
        xpAwardedNow: json.missionReward?.xpAwardedNow ?? 0,
      });
      if (json.isCorrect) {
        toast.success(
          json.missionReward?.xpAwardedNow
            ? `Correct! +${json.missionReward.xpAwardedNow} XP earned`
            : 'Correct answer!',
        );
      } else {
        toast.info('Incorrect — review the worked solution below or retry.');
      }
      onProgressUpdated?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevealSolution = async () => {
    setRevealing(true);
    try {
      const res = await authFetch(`/api/v1/aptitude/questions/${question.id}/reveal-solution`, {
        method: 'POST',
      });
      const json = (await res.json()) as {
        correctOptionId?: string | null;
        correctLabel?: string | null;
        correctOptionText?: string | null;
        correctNumeric?: number | null;
        unitLabel?: string | null;
        explanation: string;
        formulaUsed?: string | null;
        shortcutTip?: string | null;
        error?: { message: string };
      };
      if (!res.ok) throw new Error(json.error?.message || 'Unable to load solution.');
      setFeedback({
        mode: 'REVEALED',
        correctOptionId: json.correctOptionId,
        correctLabel: json.correctLabel,
        correctOptionText: json.correctOptionText,
        correctNumeric: json.correctNumeric,
        unitLabel: json.unitLabel ?? question.unitLabel,
        explanation: json.explanation,
        formulaUsed: json.formulaUsed,
        shortcutTip: json.shortcutTip,
        xpAwardedNow: 0,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not reveal solution');
    } finally {
      setRevealing(false);
    }
  };

  const handleRetry = () => {
    setFeedback(null);
    setSelectedOptionId('');
    setNumericValue('');
  };

  const handleToggleBookmark = async () => {
    try {
      const res = await authFetch('/api/v1/aptitude/bookmarks/toggle', {
        method: 'POST',
        body: JSON.stringify({ questionId: question.id }),
      });
      const json = (await res.json()) as { bookmarked?: boolean; error?: { message: string } };
      if (!res.ok) throw new Error(json.error?.message || 'Bookmark failed');
      onBookmarkedChange?.(question.id, Boolean(json.bookmarked));
      toast.success(json.bookmarked ? 'Question bookmarked' : 'Question bookmark removed');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Bookmark update failed');
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setReporting(true);
    try {
      const res = await authFetch(`/api/v1/aptitude/questions/${question.id}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason: reportReason, details: reportDetails || undefined }),
      });
      if (!res.ok) {
        const body = (await res.json()) as { error?: { message: string } };
        throw new Error(body.error?.message || 'Unable to submit report.');
      }
      toast.success('Reported to trainer review queue');
      setShowReport(false);
      setReportDetails('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Report failed');
    } finally {
      setReporting(false);
    }
  };

  return (
    <article className="overflow-hidden rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 dark:border-slate-800 bg-stone-50/70 dark:bg-slate-900/80 px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
          <span className={`font-mono font-bold tabular-nums ${book.accent.ink}`}>
            Q{index}.
          </span>
          <span className={`font-medium ${diff.text}`}>{diff.shortLabel}</span>
          {isNumeric && (
            <>
              <span className="text-stone-300 dark:text-slate-700">·</span>
              <span className="font-medium text-slate-700 dark:text-slate-300">Numeric Input</span>
            </>
          )}
          {question.subtopicTag && (
            <>
              <span className="text-stone-300 dark:text-slate-700">·</span>
              <span className="text-slate-600 dark:text-slate-400">{question.subtopicTag}</span>
            </>
          )}
          {!question.isVerified && question.verificationStatus === 'AUTO_VALIDATED' && (
            <>
              <span className="text-stone-300 dark:text-slate-700">·</span>
              <span className="text-amber-700 dark:text-amber-400">Auto-validated</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => void handleToggleBookmark()}
            aria-label="Bookmark question"
            className="rounded p-1.5 text-slate-400 hover:bg-stone-200/70 hover:text-amber-600 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${question.bookmarked ? 'fill-amber-500 text-amber-500' : ''}`}
            />
          </button>
          <button
            type="button"
            onClick={() => setShowReport((v) => !v)}
            aria-label="Report question issue"
            className="rounded p-1.5 text-slate-400 hover:bg-stone-200/70 hover:text-rose-600 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Flag className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        <p className="text-sm sm:text-[15px] leading-relaxed text-slate-900 dark:text-slate-100 max-w-[72ch]">
          {question.prompt}
        </p>

        {question.visualType && question.visualType !== 'NONE' && (
          <VisualDiagramViewer
            visualType={question.visualType}
            visualData={question.visualData}
            imageUrl={question.imageUrl}
            imageAltText={question.imageAltText}
          />
        )}

        {/* Answer Input: Numeric or MCQ */}
        {isNumeric ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center max-w-md">
            <div className="relative flex-1">
              <Input
                type="text"
                inputMode="decimal"
                value={numericValue}
                disabled={feedback?.mode === 'SUBMITTED'}
                onChange={(e) => setNumericValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && feedback?.mode !== 'SUBMITTED') {
                    void handleSubmit();
                  }
                }}
                placeholder="Type your numeric answer..."
                className="font-mono text-sm bg-white dark:bg-slate-950 border-stone-300 dark:border-slate-700 pr-16"
              />
              {question.unitLabel && (
                <span className="pointer-events-none absolute right-3 top-2.5 text-xs font-medium text-slate-500">
                  {question.unitLabel}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {question.options.map((opt) => {
              const isSelected = selectedOptionId === opt.id;
              const isRevealedCorrect =
                feedback && feedback.correctOptionId === opt.id;
              const isWrongSelected =
                feedback?.mode === 'SUBMITTED' &&
                !feedback.isCorrect &&
                feedback.selectedOptionId === opt.id;

              let styleClass =
                'border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-stone-50 dark:hover:bg-slate-800/70 text-slate-800 dark:text-slate-200';
              if (isRevealedCorrect) {
                styleClass =
                  'border-emerald-400 dark:border-emerald-700 bg-emerald-50/80 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100';
              } else if (isWrongSelected) {
                styleClass =
                  'border-rose-400 dark:border-rose-700 bg-rose-50/80 dark:bg-rose-950/35 text-rose-950 dark:text-rose-100';
              } else if (isSelected) {
                styleClass = `${book.accent.softBorder} ${book.accent.softSurface} text-slate-900 dark:text-slate-50`;
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={feedback?.mode === 'SUBMITTED'}
                  onClick={() => setSelectedOptionId(opt.id)}
                  className={`flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left text-xs sm:text-sm transition-colors cursor-pointer disabled:cursor-default ${styleClass}`}
                >
                  <span className="font-mono text-xs font-bold pt-0.5 shrink-0">
                    ({opt.label})
                  </span>
                  <span className="leading-snug">{opt.optionText}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {feedback?.mode !== 'SUBMITTED' && (
            <Button
              type="button"
              size="sm"
              onClick={() => void handleSubmit()}
              disabled={submitting}
              className={`${book.accent.buttonBg} ${book.accent.buttonHover} text-white`}
            >
              {submitting ? 'Checking...' : 'Check Answer'}
            </Button>
          )}
          {!feedback && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void handleRevealSolution()}
              disabled={revealing}
            >
              <Eye className="mr-1.5 h-3.5 w-3.5" />
              {revealing ? 'Loading...' : 'View Solution'}
            </Button>
          )}
          {feedback && (
            <Button type="button" size="sm" variant="outline" onClick={handleRetry}>
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Retry Question
            </Button>
          )}
        </div>

        {/* Answer & Solution Book Panel */}
        {feedback && (
          <div
            className={`overflow-hidden rounded-lg border ${
              feedback.mode === 'SUBMITTED'
                ? feedback.isCorrect
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/25'
                  : 'border-rose-300 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/25'
                : 'border-stone-300 dark:border-slate-700 bg-stone-50/80 dark:bg-slate-800/50'
            }`}
          >
            <div className="px-4 py-3 space-y-2.5 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {feedback.mode === 'SUBMITTED' ? (
                  <p
                    className={`inline-flex items-center gap-1.5 font-semibold ${
                      feedback.isCorrect
                        ? 'text-emerald-800 dark:text-emerald-300'
                        : 'text-rose-800 dark:text-rose-300'
                    }`}
                  >
                    {feedback.isCorrect ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    {feedback.isCorrect ? 'Correct Answer' : 'Incorrect Answer'}
                  </p>
                ) : (
                  <p className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                    <Eye className="h-4 w-4" />
                    Answer &amp; Solution Book (Viewed without attempt — 0 XP)
                  </p>
                )}

                <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                  Correct:{' '}
                  {isNumeric
                    ? `${feedback.correctNumeric ?? ''}${feedback.unitLabel ? ` ${feedback.unitLabel}` : ''}`
                    : `(${feedback.correctLabel}) ${feedback.correctOptionText ?? ''}`}
                </span>
              </div>

              {feedback.mode === 'SUBMITTED' && !feedback.isCorrect && (
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  Your answer:{' '}
                  <span className="font-mono font-semibold">
                    {isNumeric
                      ? `${feedback.submittedNumeric ?? ''}${feedback.unitLabel ? ` ${feedback.unitLabel}` : ''}`
                      : `(${feedback.selectedLabel}) ${feedback.selectedOptionText ?? ''}`}
                  </span>
                </p>
              )}

              <div className="pt-1 text-slate-800 dark:text-slate-200 leading-relaxed max-w-[70ch]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Step-by-Step Solution
                </p>
                <p className="mt-1">{feedback.explanation}</p>
              </div>

              {(feedback.formulaUsed || feedback.shortcutTip) && (
                <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
                  {feedback.formulaUsed && (
                    <div className={`rounded-md border p-2.5 ${CALLOUT_STYLES.formula.border} ${CALLOUT_STYLES.formula.surface}`}>
                      <p className={`text-[11px] font-bold uppercase tracking-wider ${CALLOUT_STYLES.formula.tag}`}>
                        Formula / Rule Used
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-slate-900 dark:text-slate-100">
                        {feedback.formulaUsed}
                      </p>
                    </div>
                  )}
                  {feedback.shortcutTip && (
                    <div className={`rounded-md border p-2.5 ${CALLOUT_STYLES.shortcut.border} ${CALLOUT_STYLES.shortcut.surface}`}>
                      <p className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider ${CALLOUT_STYLES.shortcut.tag}`}>
                        <Zap className="h-3 w-3" />
                        Alternative Shortcut
                      </p>
                      <p className="mt-0.5 text-xs text-slate-800 dark:text-slate-200">
                        {feedback.shortcutTip}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Optional Issue Report Form */}
        {showReport && (
          <form
            onSubmit={(e) => void handleSubmitReport(e)}
            className="rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800/60 p-3 space-y-2.5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="rounded-md border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
              >
                <option value="INCORRECT_ANSWER">Incorrect answer key</option>
                <option value="DIAGRAM_MISMATCH">Diagram mismatch</option>
                <option value="AMBIGUOUS_WORDING">Ambiguous wording</option>
                <option value="DUPLICATE_QUESTION">Duplicate question</option>
                <option value="OTHER">Other issue</option>
              </select>
              <Input
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Optional note for reviewer..."
                className="flex-1 min-w-44 h-8 text-xs bg-white dark:bg-slate-900"
              />
              <Button type="submit" size="sm" variant="outline" disabled={reporting}>
                {reporting ? 'Sending...' : 'Submit Report'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </article>
  );
}
