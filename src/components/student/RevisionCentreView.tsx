import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { getDifficultyTheme, getSubjectTheme } from '@/src/lib/subjectTheme';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input, Skeleton } from '@/src/components/ui/input';
import { VisualDiagramViewer } from '@/src/components/visual/VisualDiagramViewer';
import type { QuestionVisualType, VisualDiagramSpec } from '@/src/lib/visualDiagrams/types';

interface WrongAnswerItem {
  id: string;
  questionId: string;
  topicId: string | null;
  topicName: string | null;
  subjectCode?: string | null;
  subtopicTag?: string | null;
  wrongAttemptsCount: number;
  reattemptedCount: number;
  resolved: boolean;
  aiExplanation: string | null;
  lastAttemptedAt: string;
  prompt: string;
  questionType?: string;
  unitLabel?: string | null;
  numericResponse?: string | null;
  difficulty: string;
  explanation: string | null;
  formulaUsed?: string | null;
  shortcutTip?: string | null;
  visualType?: QuestionVisualType;
  visualData?: VisualDiagramSpec | null;
  imageUrl?: string | null;
  imageAltText?: string | null;
  options: Array<{ id: string; label: string; optionText: string }>;
}

interface RevisionCentreViewProps {
  onOpenTopic: (topicId: string) => void;
  onProgressUpdated?: () => void;
}

export function RevisionCentreView({
  onOpenTopic,
  onProgressUpdated,
}: RevisionCentreViewProps) {
  const [items, setItems] = useState<WrongAnswerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'UNRESOLVED' | 'RESOLVED'>('UNRESOLVED');

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [numericInputs, setNumericInputs] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [aiLoadingId, setAiLoadingId] = useState<string | null>(null);
  const [aiNoticeById, setAiNoticeById] = useState<Record<string, string>>({});

  const loadWrongAnswers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/v1/aptitude/wrong-answers');
      const json = (await res.json()) as {
        items?: WrongAnswerItem[];
        error?: { message: string };
      };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to load revision queue.');
      }
      setItems(json.items ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load revision queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWrongAnswers();
  }, [loadWrongAnswers]);

  const handleReattempt = async (item: WrongAnswerItem) => {
    const isNumeric = item.questionType === 'NUMERIC';
    const selectedOptionId = selectedOptions[item.id];
    const numericVal = numericInputs[item.id]?.trim();
    if (isNumeric) {
      if (!numericVal) {
        toast.info('Enter a numeric answer before reattempting.');
        return;
      }
    } else if (!selectedOptionId) {
      toast.info('Select an answer choice before reattempting.');
      return;
    }

    setSubmittingId(item.id);
    try {
      const res = await authFetch(`/api/v1/aptitude/questions/${item.questionId}/submit`, {
        method: 'POST',
        body: JSON.stringify(
          isNumeric ? { numericAnswer: numericVal } : { selectedOptionId },
        ),
      });
      const json = (await res.json()) as {
        isCorrect: boolean;
        explanation: string;
        resolvedPreviousWrong: boolean;
        missionReward?: { xpAwardedNow: number };
        error?: { message: string };
      };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Failed to grade reattempt.');
      }

      if (json.isCorrect) {
        toast.success(
          json.missionReward && json.missionReward.xpAwardedNow > 0
            ? `Resolved! +${json.missionReward.xpAwardedNow} Revision XP awarded`
            : 'Resolved! Question mastered.',
        );
      } else {
        toast.info('Still incorrect — inspect the mistake breakdown or topic lesson.');
      }
      await loadWrongAnswers();
      onProgressUpdated?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Reattempt failed');
    } finally {
      setSubmittingId(null);
    }
  };

  const handleExplainMistake = async (item: WrongAnswerItem) => {
    setAiLoadingId(item.id);
    setAiNoticeById((prev) => ({ ...prev, [item.id]: '' }));
    try {
      const res = await authFetch('/api/v1/aptitude/ai/explain-wrong-answer', {
        method: 'POST',
        body: JSON.stringify({ wrongAnswerId: item.id }),
      });
      const json = (await res.json()) as {
        data?: {
          whyChosenOptionIsIncorrect: string;
          conceptualCorrection: string;
        };
        error?: { message: string };
      };
      if (!res.ok) {
        setAiNoticeById((prev) => ({
          ...prev,
          [item.id]: json.error?.message || 'AI mistake explanation unavailable.',
        }));
        return;
      }
      if (json.data) {
        const combined = `${json.data.whyChosenOptionIsIncorrect} ${json.data.conceptualCorrection}`;
        setItems((prev) =>
          prev.map((row) => (row.id === item.id ? { ...row, aiExplanation: combined } : row)),
        );
      }
    } catch (err) {
      setAiNoticeById((prev) => ({
        ...prev,
        [item.id]: err instanceof Error ? err.message : 'Request failed.',
      }));
    } finally {
      setAiLoadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Unable to load Revision Centre</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" onClick={() => void loadWrongAnswers()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const visibleItems = items.filter((item) =>
    filter === 'UNRESOLVED' ? !item.resolved : item.resolved,
  );
  const unresolvedCount = items.filter((i) => !i.resolved).length;
  const resolvedCount = items.filter((i) => i.resolved).length;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="p-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <RotateCcw className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <span>Incorrect Answer Revision Centre</span>
              </CardTitle>
              <CardDescription>
                Reattempt missed questions to earn Revision Mission XP and lock in concept mastery
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFilter('UNRESOLVED')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  filter === 'UNRESOLVED'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                Needs Revision ({unresolvedCount})
              </button>
              <button
                type="button"
                onClick={() => setFilter('RESOLVED')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  filter === 'RESOLVED'
                    ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                Resolved ({resolvedCount})
              </button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {visibleItems.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {filter === 'UNRESOLVED'
                ? 'No unresolved mistakes queued right now. Practice more topics in the Aptitude Syllabus!'
                : 'No resolved revision questions recorded yet.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {visibleItems.map((item) => {
            const sTheme = getSubjectTheme(item.subjectCode);
            const dTheme = getDifficultyTheme(item.difficulty);
            return (
              <Card key={item.id} className={`overflow-hidden border ${sTheme.softBorder}`}>
                <div className={`h-1 w-full ${sTheme.topBar}`} />
                <CardHeader className={`p-4 pb-2.5 ${sTheme.softBg}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className={`font-semibold ${sTheme.text}`}>
                        {item.topicName || 'Aptitude'}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className={`font-semibold ${dTheme.text}`}>{dTheme.shortLabel}</span>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className="text-slate-600 dark:text-slate-400">
                        Missed {item.wrongAttemptsCount}x
                      </span>
                    </div>
                    {item.resolved ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Resolved
                      </span>
                    ) : (
                      <span className="font-semibold text-amber-700 dark:text-amber-400">
                        Pending Reattempt
                      </span>
                    )}
                  </div>
                  <CardTitle className="mt-1.5 type-question font-medium text-slate-900 dark:text-slate-100 max-w-[72ch]">
                    {item.prompt}
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-3 p-4">
                  {item.visualType && item.visualType !== 'NONE' && (
                    <VisualDiagramViewer
                      visualType={item.visualType}
                      visualData={item.visualData}
                      imageUrl={item.imageUrl}
                      imageAltText={item.imageAltText}
                      compact
                    />
                  )}
                  {!item.resolved &&
                    (item.questionType === 'NUMERIC' ? (
                      <div className="relative max-w-xs">
                        <Input
                          type="text"
                          inputMode="decimal"
                          value={numericInputs[item.id] ?? ''}
                          onChange={(e) =>
                            setNumericInputs((prev) => ({ ...prev, [item.id]: e.target.value }))
                          }
                          placeholder="Enter numeric answer..."
                          className="font-mono text-sm pr-14 bg-white dark:bg-slate-950"
                        />
                        {item.unitLabel && (
                          <span className="pointer-events-none absolute right-3 top-2.5 text-xs text-slate-500">
                            {item.unitLabel}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {item.options.map((opt) => {
                          const picked = selectedOptions[item.id] === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                setSelectedOptions((prev) => ({ ...prev, [item.id]: opt.id }))
                              }
                              className={`flex items-start gap-2 rounded-lg border p-2.5 text-left text-xs sm:text-sm cursor-pointer ${
                                picked
                                  ? `${sTheme.softBorder} ${sTheme.softBg} text-slate-900 dark:text-slate-50`
                                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80'
                              }`}
                            >
                              <span className={`font-mono text-xs font-bold ${sTheme.text}`}>
                                {opt.label}.
                              </span>
                              <span>{opt.optionText}</span>
                            </button>
                          );
                        })}
                      </div>
                    ))}

                  <div className="flex flex-wrap items-center gap-2.5">
                    {!item.resolved && (
                      <Button
                        type="button"
                        size="sm"
                        className={`${sTheme.solidBg} text-white ${sTheme.solidHover}`}
                        onClick={() => void handleReattempt(item)}
                        disabled={submittingId === item.id}
                      >
                        {submittingId === item.id ? 'Checking...' : 'Submit Reattempt'}
                      </Button>
                    )}

                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void handleExplainMistake(item)}
                      disabled={aiLoadingId === item.id}
                    >
                      <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                      {aiLoadingId === item.id ? 'Analyzing...' : 'AI Mistake Explanation'}
                    </Button>

                    {item.topicId && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => onOpenTopic(item.topicId!)}
                      >
                        Review Topic Lesson
                      </Button>
                    )}
                  </div>

                  {aiNoticeById[item.id] && (
                    <div className="rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-200">
                      {aiNoticeById[item.id]}
                    </div>
                  )}

                  {item.aiExplanation && (
                    <div className={`rounded-lg border ${sTheme.softBorder} ${sTheme.softBg} p-3.5 text-slate-800 dark:text-slate-200`}>
                      <p className={`type-label font-semibold ${sTheme.text}`}>Mistake Breakdown</p>
                      <p className="mt-1 type-explanation">{item.aiExplanation}</p>
                    </div>
                  )}

                  {item.resolved && item.explanation && (
                    <div className="space-y-2 rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5">
                      <p className="type-label font-semibold text-emerald-900 dark:text-emerald-200">
                        Official Solution
                      </p>
                      <p className="type-explanation text-emerald-950 dark:text-emerald-100">
                        {item.explanation}
                      </p>
                      {(item.formulaUsed || item.shortcutTip) && (
                        <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                          {item.formulaUsed && (
                            <div className={`rounded-md border p-2 ${sTheme.formulaCard}`}>
                              <span className={`font-semibold ${sTheme.text}`}>Formula: </span>
                              <span className="font-mono text-slate-900 dark:text-slate-100">
                                {item.formulaUsed}
                              </span>
                            </div>
                          )}
                          {item.shortcutTip && (
                            <div className="rounded-md border border-amber-200 dark:border-amber-900/50 bg-amber-50/80 dark:bg-amber-950/25 p-2">
                              <span className="inline-flex items-center gap-1 font-semibold text-amber-800 dark:text-amber-300">
                                <Zap className="h-3 w-3" />
                                Shortcut:{' '}
                              </span>
                              <span className="text-slate-800 dark:text-slate-200">
                                {item.shortcutTip}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
