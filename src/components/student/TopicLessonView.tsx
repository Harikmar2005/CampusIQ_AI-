import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lightbulb,
  Play,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input, Label, Skeleton } from '@/src/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/ui/tabs';

interface QuestionOption {
  id: string;
  label: string;
  optionText: string;
}

interface TopicQuestion {
  id: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  questionType: string;
  prompt: string;
  isAiGenerated: boolean;
  isVerified: boolean;
  options: QuestionOption[];
}

interface TopicLessonPayload {
  subject: { id: string; code: string; name: string } | null;
  topic: {
    id: string;
    name: string;
    summary: string;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    estimatedMinutes: number;
  };
  subtopics: Array<{ id: string; title: string; summary: string }>;
  lesson: {
    id: string;
    title: string;
    introduction: string;
    conceptExplanation: string;
    shortcutsAndTechniques: string[];
    revisionRecommendations: string;
    estimatedMinutes: number;
  } | null;
  examples: Array<{
    id: string;
    title: string;
    problemStatement: string;
    solutionSteps: string[];
    finalAnswer: string;
    difficulty: string;
  }>;
  formulas: Array<{
    id: string;
    title: string;
    expression: string;
    usageNotes: string;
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
  };
  bookmarked: boolean;
  questions: TopicQuestion[];
}

interface QuestionFeedback {
  isCorrect: boolean;
  correctLabel: string | null;
  explanation: string;
  resolvedPreviousWrong: boolean;
}

interface TopicLessonViewProps {
  topicId: string;
  onBack: () => void;
  onProgressUpdated?: () => void;
}

export function TopicLessonView({ topicId, onBack, onProgressUpdated }: TopicLessonViewProps) {
  const [data, setData] = useState<TopicLessonPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [completingLesson, setCompletingLesson] = useState(false);
  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | 'EASY' | 'MEDIUM' | 'HARD'>('ALL');
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [questionFeedback, setQuestionFeedback] = useState<Record<string, QuestionFeedback>>({});
  const [submittingQuestionId, setSubmittingQuestionId] = useState<string | null>(null);

  // Timed Practice & Assessment state
  const [examMode, setExamMode] = useState<'TIMED_PRACTICE' | 'TOPIC_ASSESSMENT'>('TIMED_PRACTICE');
  const [examActive, setExamActive] = useState(false);
  const [examSecondsLeft, setExamSecondsLeft] = useState(300);
  const [examTotalSeconds, setExamTotalSeconds] = useState(300);
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [examSubmitting, setExamSubmitting] = useState(false);
  const [examResult, setExamResult] = useState<{
    mode: string;
    correctCount: number;
    totalQuestions: number;
    scorePercent: number;
    elapsedSeconds: number;
    results: Array<{ questionId: string; isCorrect: boolean; explanation: string }>;
  } | null>(null);

  // AI Tutor & Practice Question Generation state
  const [aiGenDifficulty, setAiGenDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
  const [aiGenLoading, setAiGenLoading] = useState(false);
  const [aiGenNotice, setAiGenNotice] = useState<string | null>(null);

  const [explainInput, setExplainInput] = useState('');
  const [explainLoading, setExplainLoading] = useState(false);
  const [explainNotice, setExplainNotice] = useState<string | null>(null);
  const [explainResult, setExplainResult] = useState<{
    intuitiveAnalogy: string;
    stepByStepCoreIdea: string[];
    commonPitfall: string;
    quickCheckQuestion: string;
    model?: string;
  } | null>(null);

  const [hintPrompt, setHintPrompt] = useState('');
  const [hintLevel, setHintLevel] = useState<1 | 2 | 3>(1);
  const [hintLoading, setHintLoading] = useState(false);
  const [hintNotice, setHintNotice] = useState<string | null>(null);
  const [hintResult, setHintResult] = useState<{
    hint: string;
    conceptSummary: string;
    nextPracticeStep: string;
  } | null>(null);

  const loadTopic = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/v1/aptitude/topics/${topicId}`);
      const json = (await res.json()) as TopicLessonPayload & { error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to load topic lesson.');
      }
      setData(json);
      if (json.questions.length > 0 && !hintPrompt) {
        setHintPrompt(json.questions[0].prompt);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load topic lesson.');
    } finally {
      setLoading(false);
    }
  }, [topicId, hintPrompt]);

  useEffect(() => {
    void loadTopic();
  }, [loadTopic]);

  const handleSubmitExam = useCallback(async () => {
    if (!data || examSubmitting) return;
    const answersList = Object.entries(examAnswers).map(([questionId, selectedOptionId]) => ({
      questionId,
      selectedOptionId,
    }));

    if (answersList.length === 0) {
      toast.info('Select at least one answer before submitting.');
      return;
    }

    setExamSubmitting(true);
    try {
      const elapsedSeconds = Math.max(1, examTotalSeconds - examSecondsLeft);
      const res = await authFetch(`/api/v1/aptitude/topics/${data.topic.id}/assessment`, {
        method: 'POST',
        body: JSON.stringify({
          mode: examMode,
          elapsedSeconds,
          answers: answersList,
        }),
      });
      const json = (await res.json()) as {
        mode: string;
        correctCount: number;
        totalQuestions: number;
        scorePercent: number;
        elapsedSeconds: number;
        results: Array<{ questionId: string; isCorrect: boolean; explanation: string }>;
        progress?: TopicLessonPayload['progress'];
        missionReward?: { xpAwardedNow: number; unlockedBadges: string[] };
        error?: { message: string };
      };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to grade assessment.');
      }
      setExamActive(false);
      setExamResult(json);
      if (json.progress) {
        setData((prev) => (prev ? { ...prev, progress: json.progress! } : prev));
      }
      if (json.missionReward && json.missionReward.xpAwardedNow > 0) {
        toast.success(`Mission reward unlocked: +${json.missionReward.xpAwardedNow} XP!`);
      } else {
        toast.success(`Graded: ${json.scorePercent}% (${json.correctCount}/${json.totalQuestions})`);
      }
      onProgressUpdated?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit timed session');
    } finally {
      setExamSubmitting(false);
    }
  }, [data, examSubmitting, examAnswers, examTotalSeconds, examSecondsLeft, examMode, onProgressUpdated]);

  useEffect(() => {
    if (!examActive) return;
    const timer = window.setInterval(() => {
      setExamSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [examActive, handleSubmitExam]);

  const handleMarkLessonComplete = async () => {
    if (!data) return;
    setCompletingLesson(true);
    try {
      const res = await authFetch(`/api/v1/aptitude/topics/${data.topic.id}/lesson-complete`, {
        method: 'POST',
      });
      const json = (await res.json()) as {
        progress?: TopicLessonPayload['progress'];
        missionReward?: { xpAwardedNow: number; unlockedBadges: string[] };
        error?: { message: string };
      };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to complete lesson.');
      }
      if (json.progress) {
        setData((prev) => (prev ? { ...prev, progress: json.progress! } : prev));
      }
      if (json.missionReward && json.missionReward.xpAwardedNow > 0) {
        toast.success(`Lesson complete! +${json.missionReward.xpAwardedNow} XP awarded`);
      } else {
        toast.success('Lesson marked complete');
      }
      onProgressUpdated?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to complete lesson');
    } finally {
      setCompletingLesson(false);
    }
  };

  const handleToggleBookmark = async () => {
    if (!data) return;
    try {
      const res = await authFetch('/api/v1/aptitude/bookmarks/toggle', {
        method: 'POST',
        body: JSON.stringify({ topicId: data.topic.id }),
      });
      const json = (await res.json()) as { bookmarked?: boolean; error?: { message: string } };
      if (!res.ok) throw new Error(json.error?.message || 'Bookmark failed');
      setData((prev) => (prev ? { ...prev, bookmarked: Boolean(json.bookmarked) } : prev));
      toast.success(json.bookmarked ? 'Topic bookmarked' : 'Bookmark removed');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Bookmark update failed');
    }
  };

  const handleSubmitPracticeAnswer = async (questionId: string) => {
    const selectedOptionId = selectedOptions[questionId];
    if (!selectedOptionId) {
      toast.info('Choose an option first.');
      return;
    }
    setSubmittingQuestionId(questionId);
    try {
      const res = await authFetch(`/api/v1/aptitude/questions/${questionId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ selectedOptionId }),
      });
      const json = (await res.json()) as QuestionFeedback & {
        progress?: TopicLessonPayload['progress'];
        missionReward?: { xpAwardedNow: number; unlockedBadges: string[] };
        error?: { message: string };
      };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Could not grade answer.');
      }
      setQuestionFeedback((prev) => ({ ...prev, [questionId]: json }));
      if (json.progress) {
        setData((prev) => (prev ? { ...prev, progress: json.progress! } : prev));
      }
      if (json.missionReward && json.missionReward.xpAwardedNow > 0) {
        toast.success(`Mission progressed! +${json.missionReward.xpAwardedNow} XP awarded`);
      }
      onProgressUpdated?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit answer');
    } finally {
      setSubmittingQuestionId(null);
    }
  };

  const handleGenerateAiQuestion = async () => {
    if (!data) return;
    setAiGenLoading(true);
    setAiGenNotice(null);
    try {
      const res = await authFetch('/api/v1/aptitude/ai/generate-question', {
        method: 'POST',
        body: JSON.stringify({ topicId: data.topic.id, difficulty: aiGenDifficulty }),
      });
      const json = (await res.json()) as {
        question?: TopicQuestion;
        error?: { message: string };
      };
      if (!res.ok) {
        setAiGenNotice(json.error?.message || 'AI Question generator unavailable.');
        return;
      }
      if (json.question) {
        setData((prev) =>
          prev ? { ...prev, questions: [json.question!, ...prev.questions] } : prev,
        );
        toast.success('AI practice question added (pending trainer verification for official bank)');
      }
    } catch (err) {
      setAiGenNotice(err instanceof Error ? err.message : 'AI request failed.');
    } finally {
      setAiGenLoading(false);
    }
  };

  const handleExplainConcept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setExplainLoading(true);
    setExplainNotice(null);
    setExplainResult(null);
    try {
      const res = await authFetch('/api/v1/aptitude/ai/explain-concept', {
        method: 'POST',
        body: JSON.stringify({ topicId: data.topic.id, specificQuestion: explainInput }),
      });
      const json = (await res.json()) as {
        data?: {
          intuitiveAnalogy: string;
          stepByStepCoreIdea: string[];
          commonPitfall: string;
          quickCheckQuestion: string;
        };
        model?: string;
        error?: { message: string };
      };
      if (!res.ok) {
        setExplainNotice(json.error?.message || 'AI concept tutor unavailable.');
        return;
      }
      if (json.data) {
        setExplainResult({ ...json.data, model: json.model });
      }
    } catch (err) {
      setExplainNotice(err instanceof Error ? err.message : 'AI concept request failed.');
    } finally {
      setExplainLoading(false);
    }
  };

  const handleRequestProgressiveHint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setHintLoading(true);
    setHintNotice(null);
    setHintResult(null);
    try {
      const res = await authFetch('/api/v1/aptitude/ai/progressive-hint', {
        method: 'POST',
        body: JSON.stringify({
          topicName: data.topic.name,
          questionPrompt: hintPrompt,
          hintLevel,
        }),
      });
      const json = (await res.json()) as {
        data?: {
          hint: string;
          conceptSummary: string;
          nextPracticeStep: string;
        };
        error?: { message: string };
      };
      if (!res.ok) {
        setHintNotice(json.error?.message || 'AI hint service unavailable.');
        return;
      }
      if (json.data) {
        setHintResult(json.data);
      }
    } catch (err) {
      setHintNotice(err instanceof Error ? err.message : 'AI hint request failed.');
    } finally {
      setHintLoading(false);
    }
  };

  const filteredQuestions = useMemo(() => {
    if (!data) return [];
    if (difficultyFilter === 'ALL') return data.questions;
    return data.questions.filter((q) => q.difficulty === difficultyFilter);
  }, [data, difficultyFilter]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Unable to load Topic Lesson</CardTitle>
          <CardDescription>{error || 'Unknown error'}</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-3">
          <Button type="button" variant="outline" onClick={onBack}>
            Back to Syllabus
          </Button>
          <Button type="button" onClick={() => void loadTopic()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      {/* Topic Lesson Header */}
      <Card>
        <CardContent className="p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
            <div className="space-y-1.5 min-w-0">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:underline cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Aptitude Syllabus
              </button>
              <p className="text-xs font-medium text-slate-500">
                {data.subject?.name} · {data.topic.difficulty} · {data.topic.estimatedMinutes} min
              </p>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                {data.topic.name}
              </h2>
              <p className="max-w-[72ch] text-xs sm:text-sm text-slate-600">{data.topic.summary}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-right">
                <p className="text-xs text-slate-500">Topic Mastery</p>
                <p className="font-mono text-base font-bold text-slate-900 tabular-nums">
                  {data.progress.completionPercent}% · {data.progress.masteryStatus}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleToggleBookmark()}
              >
                <Bookmark
                  className="mr-1.5 h-4 w-4"
                  fill={data.bookmarked ? 'currentColor' : 'none'}
                />
                {data.bookmarked ? 'Bookmarked' : 'Bookmark'}
              </Button>
              <Button
                type="button"
                size="sm"
                variant={data.progress.lessonCompleted ? 'outline' : 'default'}
                onClick={() => void handleMarkLessonComplete()}
                disabled={completingLesson}
              >
                <CheckCircle2 className="mr-1.5 h-4 w-4" />
                {data.progress.lessonCompleted
                  ? 'Lesson Completed'
                  : completingLesson
                    ? 'Saving...'
                    : 'Mark Lesson Complete'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Lesson Tabs */}
      <Tabs defaultValue="lesson">
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="lesson">Lesson &amp; Formulas</TabsTrigger>
          <TabsTrigger value="practice">Practice Questions ({data.questions.length})</TabsTrigger>
          <TabsTrigger value="timed">Timed Practice &amp; Assessment</TabsTrigger>
          <TabsTrigger value="ai-tutor">AI Tutor &amp; Hints</TabsTrigger>
        </TabsList>

        {/* 1. Lesson, Formulas, Shortcuts, Solved Examples, Resources */}
        <TabsContent value="lesson" className="space-y-4">
          {data.lesson && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <Card className="lg:col-span-7">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-indigo-600" />
                    <span>{data.lesson.title}</span>
                  </CardTitle>
                  <CardDescription>Introduction &amp; Concept Explanation</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="max-w-[72ch]">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Introduction
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700">
                      {data.lesson.introduction}
                    </p>
                  </div>
                  <div className="max-w-[72ch]">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Concept Explanation
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-slate-800">
                      {data.lesson.conceptExplanation}
                    </p>
                  </div>
                  {data.subtopics.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Subtopics Covered
                      </h4>
                      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {data.subtopics.map((st) => (
                          <div key={st.id} className="rounded-lg border border-slate-200 p-3">
                            <p className="text-sm font-semibold text-slate-900">{st.title}</p>
                            <p className="mt-0.5 text-xs text-slate-600">{st.summary}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="lg:col-span-5">
                <CardHeader>
                  <CardTitle>Important Formulas &amp; Shortcuts</CardTitle>
                  <CardDescription>High-speed placement test techniques</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-3">
                    {data.formulas.map((f) => (
                      <div key={f.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                        <p className="text-xs font-semibold text-indigo-700">{f.title}</p>
                        <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
                          {f.expression}
                        </p>
                        <p className="mt-1 text-xs text-slate-600">{f.usageNotes}</p>
                      </div>
                    ))}
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Shortcuts &amp; Techniques
                    </h4>
                    <ul className="mt-2 space-y-2 text-sm text-slate-700">
                      {data.lesson.shortcutsAndTechniques.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-3.5">
                    <p className="text-xs font-semibold text-indigo-800">Revision Recommendation</p>
                    <p className="mt-1 text-xs text-slate-700">
                      {data.lesson.revisionRecommendations}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Solved Examples & Lesson Resources */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-8">
              <CardHeader>
                <CardTitle>Solved Examples</CardTitle>
                <CardDescription>Step-by-step walkthroughs before attempting practice sets</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.examples.map((ex) => (
                  <div key={ex.id} className="rounded-lg border border-slate-200 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">{ex.title}</p>
                      <span className="text-xs font-medium text-slate-500">{ex.difficulty}</span>
                    </div>
                    <p className="mt-2 text-sm font-medium text-slate-800">{ex.problemStatement}</p>
                    <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-slate-600">
                      {ex.solutionSteps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                    <p className="mt-3 font-mono text-xs font-semibold text-emerald-700">
                      Final Answer: {ex.finalAnswer}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="lg:col-span-4">
              <CardHeader>
                <CardTitle>Study Resources</CardTitle>
                <CardDescription>Reference sheets &amp; revision notes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.resources.map((resItem) => (
                  <div key={resItem.id} className="rounded-lg border border-slate-200 p-3.5">
                    <p className="text-xs font-semibold text-indigo-700">{resItem.resourceType}</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">{resItem.title}</p>
                    <p className="mt-1 text-xs text-slate-600">{resItem.contentSummary}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 2. Tiered Practice Questions + AI Practice Generator */}
        <TabsContent value="practice" className="space-y-4">
          <Card>
            <CardContent className="flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-2">
                {(['ALL', 'EASY', 'MEDIUM', 'HARD'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficultyFilter(lvl)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      difficultyFilter === lvl
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {lvl === 'ALL'
                      ? 'All Levels'
                      : lvl === 'EASY'
                        ? 'Beginner (Easy)'
                        : lvl === 'MEDIUM'
                          ? 'Intermediate (Medium)'
                          : 'Advanced (Hard)'}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={aiGenDifficulty}
                  onChange={(e) => setAiGenDifficulty(e.target.value as 'EASY' | 'MEDIUM' | 'HARD')}
                  aria-label="AI Question Difficulty"
                  className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900"
                >
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void handleGenerateAiQuestion()}
                  disabled={aiGenLoading}
                >
                  <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                  {aiGenLoading ? 'Generating...' : 'AI Practice Question'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {aiGenNotice && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              {aiGenNotice}
            </div>
          )}

          <div className="space-y-3">
            {filteredQuestions.map((q, idx) => {
              const fb = questionFeedback[q.id];
              return (
                <Card key={q.id}>
                  <CardHeader className="p-4 pb-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-indigo-700">
                        Question {idx + 1} · {q.difficulty}
                        {q.isAiGenerated && (
                          <span className="ml-2 text-amber-700">
                            · AI-Generated {q.isVerified ? '(Verified)' : '(Pending Trainer Review)'}
                          </span>
                        )}
                      </span>
                    </div>
                    <CardTitle className="mt-1 text-sm sm:text-[15px] font-medium leading-snug max-w-[76ch]">
                      {q.prompt}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 px-4 pb-4 pt-0">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt) => {
                        const selected = selectedOptions[q.id] === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              setSelectedOptions((prev) => ({ ...prev, [q.id]: opt.id }))
                            }
                            className={`flex items-start gap-2 rounded-lg border p-2.5 text-left text-xs sm:text-sm transition-colors cursor-pointer ${
                              selected
                                ? 'border-indigo-600 bg-indigo-50/70 text-slate-900'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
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

                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => void handleSubmitPracticeAnswer(q.id)}
                        disabled={submittingQuestionId === q.id}
                      >
                        {submittingQuestionId === q.id ? 'Checking...' : 'Check Answer'}
                      </Button>
                    </div>

                    {fb && (
                      <div
                        className={`rounded-lg border p-3.5 text-sm ${
                          fb.isCorrect
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                            : 'border-rose-200 bg-rose-50 text-rose-950'
                        }`}
                      >
                        <p className="font-semibold">
                          {fb.isCorrect
                            ? 'Correct Answer!'
                            : `Incorrect — Correct option is ${fb.correctLabel ?? 'verified below'}. Added to Revision Centre.`}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed opacity-90">{fb.explanation}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* 3. Timed Practice & Topic Assessment */}
        <TabsContent value="timed" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-indigo-600" />
                    <span>Timed Practice &amp; Topic Assessment</span>
                  </CardTitle>
                  <CardDescription>
                    Best Timed Score: {data.progress.timedPracticeBestScore}% · Best Assessment Score:{' '}
                    {data.progress.assessmentBestScore}%
                  </CardDescription>
                </div>

                {examActive && (
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 font-mono text-lg font-bold text-indigo-800 tabular-nums">
                    {formatTimer(examSecondsLeft)}
                  </div>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              {!examActive && (
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={examMode}
                    onChange={(e) =>
                      setExamMode(e.target.value as 'TIMED_PRACTICE' | 'TOPIC_ASSESSMENT')
                    }
                    className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900"
                    aria-label="Timed Session Mode"
                  >
                    <option value="TIMED_PRACTICE">Timed Speed Practice (5 min sprint)</option>
                    <option value="TOPIC_ASSESSMENT">Topic Mastery Assessment (10 min)</option>
                  </select>
                  <Button
                    type="button"
                    onClick={() => {
                      const secs = examMode === 'TIMED_PRACTICE' ? 300 : 600;
                      setExamSecondsLeft(secs);
                      setExamTotalSeconds(secs);
                      setExamAnswers({});
                      setExamResult(null);
                      setExamActive(true);
                    }}
                  >
                    <Play className="mr-1.5 h-4 w-4" />
                    Start Session
                  </Button>
                </div>
              )}

              {examActive && (
                <div className="space-y-5">
                  {data.questions.map((q, idx) => (
                    <div key={q.id} className="rounded-xl border border-slate-200 p-4 space-y-3">
                      <p className="text-sm font-semibold text-slate-900">
                        Q{idx + 1}. {q.prompt}
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {q.options.map((opt) => {
                          const picked = examAnswers[q.id] === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                setExamAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                              }
                              className={`flex items-start gap-2 rounded-lg border p-2.5 text-left text-sm cursor-pointer ${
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
                    </div>
                  ))}
                  <div className="flex items-center gap-3">
                    <Button
                      type="button"
                      onClick={() => void handleSubmitExam()}
                      disabled={examSubmitting}
                    >
                      {examSubmitting ? 'Grading...' : 'Submit & Grade'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setExamActive(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {examResult && (
                <div className="space-y-4 rounded-xl border border-indigo-200 bg-indigo-50/40 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-base font-bold text-slate-900">
                      Session Score: {examResult.scorePercent}% ({examResult.correctCount}/
                      {examResult.totalQuestions})
                    </p>
                    <p className="font-mono text-xs text-slate-600 tabular-nums">
                      Time: {examResult.elapsedSeconds}s
                    </p>
                  </div>
                  <div className="space-y-2">
                    {examResult.results.map((r, i) => (
                      <div key={r.questionId} className="rounded-lg border border-slate-200 bg-white p-3">
                        <p
                          className={`text-xs font-semibold ${
                            r.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          Question {i + 1}: {r.isCorrect ? 'Correct' : 'Incorrect (Queued for Revision)'}
                        </p>
                        <p className="mt-1 text-xs text-slate-700">{r.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 4. AI Tutor: Explain Concept + Progressive 3-Level Hints */}
        <TabsContent value="ai-tutor" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-indigo-600" />
                <span>Explain Concept (Gemini AI)</span>
              </CardTitle>
              <CardDescription>
                Ask about any formula, shortcut, or mental model inside {data.topic.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleExplainConcept} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="explainQ">What would you like clarified?</Label>
                  <Input
                    id="explainQ"
                    value={explainInput}
                    onChange={(e) => setExplainInput(e.target.value)}
                    placeholder={`Why does the shortcut in ${data.topic.name} work?`}
                    required
                  />
                </div>
                <Button type="submit" disabled={explainLoading}>
                  {explainLoading ? 'Explaining...' : 'Explain Concept'}
                </Button>
              </form>

              {explainNotice && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                  {explainNotice}
                </div>
              )}

              {explainResult && (
                <div className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 text-sm">
                  <p className="text-xs font-medium text-indigo-700">
                    AI-Generated Explanation · {explainResult.model}
                  </p>
                  <p className="text-slate-800">{explainResult.intuitiveAnalogy}</p>
                  <ul className="list-disc space-y-1 pl-5 text-xs text-slate-700">
                    {explainResult.stepByStepCoreIdea.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                  <p className="text-xs text-amber-800">
                    <span className="font-semibold">Common Pitfall:</span> {explainResult.commonPitfall}
                  </p>
                  <p className="text-xs font-medium text-indigo-900">
                    Check Yourself: {explainResult.quickCheckQuestion}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-600" />
                <span>Progressive Hints (Levels 1–3)</span>
              </CardTitle>
              <CardDescription>
                Get stepped hints before revealing the full solution
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleRequestProgressiveHint} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="hintPromptInput">Problem Statement</Label>
                  <textarea
                    id="hintPromptInput"
                    rows={3}
                    value={hintPrompt}
                    onChange={(e) => setHintPrompt(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={hintLevel}
                    onChange={(e) => setHintLevel(Number(e.target.value) as 1 | 2 | 3)}
                    aria-label="Hint Level"
                    className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900"
                  >
                    <option value={1}>Level 1 · Gentle Nudge</option>
                    <option value={2}>Level 2 · Key Equation / Setup</option>
                    <option value={3}>Level 3 · Detailed Near-Solution Clue</option>
                  </select>
                  <Button type="submit" disabled={hintLoading}>
                    {hintLoading ? 'Generating Hint...' : 'Get Hint'}
                  </Button>
                </div>
              </form>

              {hintNotice && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                  {hintNotice}
                </div>
              )}

              {hintResult && (
                <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 text-sm">
                  <p className="text-xs font-medium text-indigo-700">AI-Generated Level {hintLevel} Hint</p>
                  <p className="text-slate-900">{hintResult.hint}</p>
                  <p className="text-xs text-slate-700">
                    <span className="font-semibold">Concept:</span> {hintResult.conceptSummary}
                  </p>
                  <p className="text-xs text-slate-700">
                    <span className="font-semibold">Next Step:</span> {hintResult.nextPracticeStep}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
