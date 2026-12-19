import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Skeleton } from '@/src/components/ui/input';

interface WrongAnswerItem {
  id: string;
  questionId: string;
  topicId: string | null;
  topicName: string | null;
  wrongAttemptsCount: number;
  reattemptedCount: number;
  resolved: boolean;
  aiExplanation: string | null;
  lastAttemptedAt: string;
  prompt: string;
  difficulty: string;
  explanation: string | null;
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
    const selectedOptionId = selectedOptions[item.id];
    if (!selectedOptionId) {
      toast.info('Select an answer choice before reattempting.');
      return;
    }

    setSubmittingId(item.id);
    try {
      const res = await authFetch(`/api/v1/aptitude/questions/${item.questionId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ selectedOptionId }),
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
        toast.info('Still incorrect — inspect the AI mistake breakdown or topic lesson.');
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
                <RotateCcw className="h-5 w-5 text-indigo-600" />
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
                className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  filter === 'UNRESOLVED'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Needs Revision ({unresolvedCount})
              </button>
              <button
                type="button"
                onClick={() => setFilter('RESOLVED')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  filter === 'RESOLVED'
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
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
            <p className="text-sm font-medium text-slate-700">
              {filter === 'UNRESOLVED'
                ? 'No unresolved mistakes queued right now. Practice more topics in the Aptitude Syllabus!'
                : 'No resolved revision questions recorded yet.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {visibleItems.map((item) => (
            <Card key={item.id}>
              <CardHeader className="p-4 pb-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-indigo-700">
                    {item.topicName || 'Aptitude'} · {item.difficulty} · Missed{' '}
                    {item.wrongAttemptsCount}x
                  </span>
                  {item.resolved ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Resolved
                    </span>
                  ) : (
                    <span className="font-medium text-amber-700">Pending Reattempt</span>
                  )}
                </div>
                <CardTitle className="mt-1 text-base font-medium">{item.prompt}</CardTitle>
              </CardHeader>

              <CardContent className="space-y-3 px-4 pb-4 pt-0">
                {!item.resolved && (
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
                              ? 'border-indigo-600 bg-indigo-50 text-slate-900'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <span className="font-mono text-xs font-bold text-indigo-700">
                            {opt.label}.
                          </span>
                          <span>{opt.optionText}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  {!item.resolved && (
                    <Button
                      type="button"
                      size="sm"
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
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    {aiNoticeById[item.id]}
                  </div>
                )}

                {item.aiExplanation && (
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-3.5 text-xs text-slate-800">
                    <p className="font-semibold text-indigo-700">AI-Generated Mistake Breakdown</p>
                    <p className="mt-1 leading-relaxed">{item.aiExplanation}</p>
                  </div>
                )}

                {item.resolved && item.explanation && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5 text-xs text-emerald-950">
                    <p className="font-semibold">Official Solution</p>
                    <p className="mt-1 leading-relaxed">{item.explanation}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
