import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  HelpCircle,
  Lightbulb,
  ListChecks,
  RotateCcw,
  Sparkles,
  Target,
  XCircle,
  Zap,
} from 'lucide-react';
import { authFetch } from '@/src/lib/firebase';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import type {
  BeginnerSectionId,
  OptionLabel,
  SanitizedBeginnerChapterGuide,
} from '@/src/db/beginnerCurriculum/types';
import type { TextbookSectionId } from '@/src/lib/textbookCatalog';

export type TutorActionType =
  | 'EXPLAIN_SIMPLE'
  | 'ANOTHER_EXAMPLE'
  | 'CALCULATION_AGAIN'
  | 'WHY_FORMULA'
  | 'ANOTHER_METHOD'
  | 'EASIER_QUESTION'
  | 'SIMILAR_QUESTION';

const TUTOR_QUICK_ACTIONS: Array<{
  action: TutorActionType;
  label: string;
  prompt: string;
}> = [
  {
    action: 'EXPLAIN_SIMPLE',
    label: 'Explain this more simply',
    prompt: 'Please explain this concept in simpler everyday words for a beginner.',
  },
  {
    action: 'ANOTHER_EXAMPLE',
    label: 'Give me another example',
    prompt: 'Please walk me through a fresh, easy example of this concept.',
  },
  {
    action: 'CALCULATION_AGAIN',
    label: 'Explain this calculation again',
    prompt: 'Please break down every calculation step one line at a time.',
  },
  {
    action: 'WHY_FORMULA',
    label: 'Why did we use this formula?',
    prompt: 'Why does this formula work here, what do its symbols mean, and when should I NOT use it?',
  },
  {
    action: 'ANOTHER_METHOD',
    label: 'Show another solving method',
    prompt: 'Can you show another way to solve this (traditional vs. shortcut vs. mental check)?',
  },
  {
    action: 'EASIER_QUESTION',
    label: 'Give me an easier question',
    prompt: 'Give me one easier warm-up question to practice without giving away the answer.',
  },
  {
    action: 'SIMILAR_QUESTION',
    label: 'Give me a similar practice question',
    prompt: 'Give me one similar question to try myself without revealing the final answer.',
  },
];

interface StructuredTutorReply {
  overview: string;
  intuition: string;
  commonPitfalls: string[];
  workedMiniExample: string;
}

interface ContextualTutorPanelProps {
  topicId: string;
  topicName: string;
  sectionTitle?: string;
  contextSnippet?: string;
  compact?: boolean;
}

export function ContextualTutorPanel({
  topicId,
  topicName,
  sectionTitle,
  contextSnippet,
  compact = false,
}: ContextualTutorPanelProps) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeAction, setActiveAction] = useState<TutorActionType | null>(null);
  const [reply, setReply] = useState<StructuredTutorReply | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const runTutorRequest = async (specificQuestion: string, actionType?: TutorActionType) => {
    const trimmed = specificQuestion.trim();
    if (!trimmed) return;
    setLoading(true);
    setActiveAction(actionType ?? null);
    setNotice(null);
    setReply(null);
    try {
      const res = await authFetch('/api/v1/aptitude/ai/explain-concept', {
        method: 'POST',
        body: JSON.stringify({
          topicId,
          specificQuestion: trimmed,
          actionType,
          sectionTitle,
          contextSnippet: contextSnippet?.slice(0, 1000),
        }),
      });
      const json = (await res.json()) as {
        data?: StructuredTutorReply;
        error?: { message: string };
      };
      if (!res.ok || !json.data) {
        setNotice(json.error?.message || 'AI Tutor is currently unavailable.');
        return;
      }
      setReply(json.data);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'AI Tutor request failed.');
    } finally {
      setLoading(false);
      setActiveAction(null);
    }
  };

  return (
    <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/60 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            AI Study Tutor — {topicName}
          </h3>
        </div>
        {sectionTitle && (
          <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-xs">
            Context: {sectionTitle}
          </span>
        )}
      </div>

      {/* 7 Beginner-Friendly Quick Actions */}
      <div className="flex flex-wrap gap-1.5">
        {TUTOR_QUICK_ACTIONS.map((item) => {
          const isRunning = loading && activeAction === item.action;
          return (
            <button
              key={item.action}
              type="button"
              disabled={loading}
              onClick={() => void runTutorRequest(item.prompt, item.action)}
              className="rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-300 hover:bg-indigo-50/70 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/40 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isRunning ? 'Thinking...' : item.label}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runTutorRequest(question);
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <Input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={`Ask a doubt about ${topicName}...`}
          className="flex-1 bg-white dark:bg-slate-950"
        />
        <Button type="submit" size="sm" disabled={loading || !question.trim()}>
          {loading && !activeAction ? 'Explaining...' : 'Ask Tutor'}
        </Button>
      </form>

      {notice && (
        <p className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
          {notice}
        </p>
      )}

      {reply && (
        <div
          className={`rounded-xl border border-indigo-200/70 dark:border-indigo-900/50 bg-indigo-50/50 dark:bg-indigo-950/25 ${
            compact ? 'p-3.5' : 'p-4'
          } space-y-3 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed`}
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              Clear Explanation
            </p>
            <p className="mt-1">{reply.overview}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              Simple Intuition
            </p>
            <p className="mt-1">{reply.intuition}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              Walkthrough / Starting Clue
            </p>
            <p className="mt-1 whitespace-pre-line font-mono text-xs bg-white/80 dark:bg-slate-900/70 rounded-lg border border-indigo-100 dark:border-indigo-900/40 p-2.5">
              {reply.workedMiniExample}
            </p>
          </div>
          {reply.commonPitfalls.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                Watch Out For
              </p>
              <ul className="mt-1 list-disc pl-4 space-y-1">
                {reply.commonPitfalls.map((p, idx) => (
                  <li key={idx}>{p}</li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-[11px] text-slate-500 dark:text-slate-400 border-t border-indigo-200/60 dark:border-indigo-900/40 pt-2">
            AI study guidance only — generated examples and practice questions are not part of the verified official question bank.
          </p>
        </div>
      )}
    </div>
  );
}

export const BEGINNER_NAV_SECTIONS: Array<{
  id: BeginnerSectionId;
  label: string;
  shortLabel: string;
  textbookSection: TextbookSectionId;
}> = [
  { id: 'understand', label: '1. Understand the Topic', shortLabel: 'Understand', textbookSection: 'intro' },
  { id: 'prerequisites', label: '2. Prerequisites', shortLabel: 'Basics', textbookSection: 'intro' },
  { id: 'step-by-step', label: '3. Learn Step by Step', shortLabel: 'Concepts', textbookSection: 'theory' },
  { id: 'formulas', label: '4. Formula Guide', shortLabel: 'Formulas', textbookSection: 'shortcuts' },
  { id: 'worked-examples', label: '5. Worked Examples', shortLabel: 'Examples', textbookSection: 'illustrations' },
  { id: 'solving-methods', label: '6. Ways to Solve', shortLabel: 'Methods', textbookSection: 'shortcuts' },
  { id: 'common-mistakes', label: '7. Common Mistakes', shortLabel: 'Mistakes', textbookSection: 'theory' },
  { id: 'guided-practice', label: '8. Guided Practice', shortLabel: 'Guided', textbookSection: 'exercise-a' },
  { id: 'independent-practice', label: '9. Independent Practice', shortLabel: 'Practice', textbookSection: 'exercise-b' },
  { id: 'understanding-check', label: '10. Understanding Check', shortLabel: 'Check', textbookSection: 'chapter-test' },
];

interface GuidedFeedback {
  isCorrect: boolean;
  selectedOptionLabel: OptionLabel;
  correctOptionLabel: OptionLabel;
  explanation: string;
  revisitSectionId: BeginnerSectionId;
  revisitLabel: string;
}

interface UnderstandingCheckSummary {
  correctCount: number;
  totalItems: number;
  scorePercent: number;
  readyForIndependentPractice: boolean;
  results: Array<{
    itemId: string;
    number: number;
    kindLabel: string;
    selectedOptionLabel: OptionLabel | null;
    correctOptionLabel: OptionLabel;
    isCorrect: boolean;
    explanation: string;
    revisitSectionId: BeginnerSectionId;
    revisitLabel: string;
    prerequisiteHint: string | null;
  }>;
  revisitRecommendations: Array<{
    sectionId: BeginnerSectionId;
    label: string;
    missedCount: number;
    prerequisiteHint: string | null;
  }>;
}

interface BeginnerReaderPanelProps {
  topicId: string;
  guide: SanitizedBeginnerChapterGuide;
  activeSection: BeginnerSectionId;
  completedSections: BeginnerSectionId[];
  onSelectSection: (sectionId: BeginnerSectionId) => void;
  onToggleSectionComplete: (sectionId: BeginnerSectionId) => void;
  onJumpToExercise: (tab: TextbookSectionId) => void;
  accentButtonClass: string;
  accentInkClass: string;
}

export function BeginnerReaderPanel({
  topicId,
  guide,
  activeSection,
  completedSections,
  onSelectSection,
  onToggleSectionComplete,
  onJumpToExercise,
  accentButtonClass,
  accentInkClass,
}: BeginnerReaderPanelProps) {
  const [expandedConcepts, setExpandedConcepts] = useState<Record<string, boolean>>(() =>
    guide.stepByStepConcepts[0] ? { [guide.stepByStepConcepts[0].id]: true } : {},
  );
  const [revealedCheckpoints, setRevealedCheckpoints] = useState<Record<string, boolean>>({});
  const [expandedExamples, setExpandedExamples] = useState<Record<string, boolean>>(() =>
    guide.workedExamples[0] ? { [guide.workedExamples[0].id]: true } : {},
  );
  const [showTutorDrawer, setShowTutorDrawer] = useState(false);

  // Guided practice state
  const [hintLevelByItem, setHintLevelByItem] = useState<Record<string, number>>({});
  const [guidedChoiceByItem, setGuidedChoiceByItem] = useState<Record<string, OptionLabel>>({});
  const [guidedFeedback, setGuidedFeedback] = useState<Record<string, GuidedFeedback>>({});
  const [guidedChecking, setGuidedChecking] = useState<Record<string, boolean>>({});
  const [guidedError, setGuidedError] = useState<Record<string, string>>({});

  // Understanding check state
  const [ucAnswers, setUcAnswers] = useState<Record<string, OptionLabel>>({});
  const [ucSubmitting, setUcSubmitting] = useState(false);
  const [ucError, setUcError] = useState<string | null>(null);
  const [ucSummary, setUcSummary] = useState<UnderstandingCheckSummary | null>(null);

  const currentIdx = BEGINNER_NAV_SECTIONS.findIndex((s) => s.id === activeSection);
  const prevSec = currentIdx > 0 ? BEGINNER_NAV_SECTIONS[currentIdx - 1] : null;
  const nextSec =
    currentIdx >= 0 && currentIdx < BEGINNER_NAV_SECTIONS.length - 1
      ? BEGINNER_NAV_SECTIONS[currentIdx + 1]
      : null;
  const isCurrentDone = completedSections.includes(activeSection);
  const currentMeta = BEGINNER_NAV_SECTIONS[currentIdx] ?? BEGINNER_NAV_SECTIONS[0];

  const getContextSnippet = (): string => {
    switch (activeSection) {
      case 'understand':
        return `${guide.understand.oneLineSummary} ${guide.understand.whatIsIt}`;
      case 'prerequisites':
        return guide.prerequisites.map((p) => `${p.title}: ${p.simpleDefinition}`).join('\n');
      case 'step-by-step':
        return guide.stepByStepConcepts.map((c) => `${c.title}: ${c.shortGoal}`).join('\n');
      case 'formulas':
        return guide.formulaGuides.map((f) => `${f.name}: ${f.expression}`).join('\n');
      case 'worked-examples':
        return guide.workedExamples[0]?.question ?? '';
      default:
        return guide.understand.oneLineSummary;
    }
  };

  const handleCheckGuided = async (itemId: string) => {
    const picked = guidedChoiceByItem[itemId];
    if (!picked) return;
    setGuidedChecking((prev) => ({ ...prev, [itemId]: true }));
    setGuidedError((prev) => ({ ...prev, [itemId]: '' }));
    try {
      const res = await authFetch(`/api/v1/aptitude/topics/${topicId}/guided-check`, {
        method: 'POST',
        body: JSON.stringify({ itemId, selectedOptionLabel: picked }),
      });
      const json = (await res.json()) as GuidedFeedback & { error?: { message: string } };
      if (!res.ok) {
        setGuidedError((prev) => ({
          ...prev,
          [itemId]: json.error?.message || 'Unable to check answer right now.',
        }));
        return;
      }
      setGuidedFeedback((prev) => ({ ...prev, [itemId]: json }));
    } catch (err) {
      setGuidedError((prev) => ({
        ...prev,
        [itemId]: err instanceof Error ? err.message : 'Network error.',
      }));
    } finally {
      setGuidedChecking((prev) => ({ ...prev, [itemId]: false }));
    }
  };

  const handleSubmitUnderstandingCheck = async () => {
    const answers = guide.understandingCheck
      .map((item) => {
        const picked = ucAnswers[item.id];
        return picked ? { itemId: item.id, selectedOptionLabel: picked } : null;
      })
      .filter(Boolean) as Array<{ itemId: string; selectedOptionLabel: OptionLabel }>;

    if (answers.length === 0) {
      setUcError('Select at least one answer before checking your understanding.');
      return;
    }

    setUcSubmitting(true);
    setUcError(null);
    try {
      const res = await authFetch(`/api/v1/aptitude/topics/${topicId}/understanding-check`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      const json = (await res.json()) as UnderstandingCheckSummary & { error?: { message: string } };
      if (!res.ok) {
        setUcError(json.error?.message || 'Unable to grade understanding check.');
        return;
      }
      setUcSummary(json);
      if (json.readyForIndependentPractice && !completedSections.includes('understanding-check')) {
        onToggleSectionComplete('understanding-check');
      }
    } catch (err) {
      setUcError(err instanceof Error ? err.message : 'Unable to grade understanding check.');
    } finally {
      setUcSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Compact Section Header + Ask Tutor Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 dark:border-slate-800 pb-3">
        <div>
          <p className={`font-mono text-xs font-bold uppercase tracking-wider ${accentInkClass}`}>
            Section {currentIdx + 1} of {BEGINNER_NAV_SECTIONS.length} · Beginner Guide
          </p>
          <h2 className="mt-0.5 type-h2 text-slate-900 dark:text-slate-50">
            {currentMeta.label.replace(/^\d+\.\s*/, '')}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTutorDrawer((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/70 dark:bg-indigo-950/30 px-2.5 py-1.5 text-xs font-semibold text-indigo-800 dark:text-indigo-200 hover:bg-indigo-100/70 dark:hover:bg-indigo-900/40 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {showTutorDrawer ? 'Hide AI Help' : 'Stuck? Ask AI'}
          </button>
          <button
            type="button"
            onClick={() => onToggleSectionComplete(activeSection)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
              isCurrentDone
                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                : 'border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-stone-50 dark:hover:bg-slate-800'
            }`}
          >
            <CheckCircle2 className={`h-3.5 w-3.5 ${isCurrentDone ? 'text-emerald-600' : 'text-slate-400'}`} />
            {isCurrentDone ? 'Section Done' : 'Mark Done'}
          </button>
        </div>
      </div>

      {showTutorDrawer && (
        <ContextualTutorPanel
          topicId={topicId}
          topicName={guide.chapterTitle}
          sectionTitle={currentMeta.label}
          contextSnippet={getContextSnippet()}
          compact
        />
      )}

      {/* 1. UNDERSTAND THE TOPIC */}
      {activeSection === 'understand' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-sky-200/80 dark:border-sky-900/60 bg-sky-50/60 dark:bg-sky-950/25 p-5 space-y-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
              <Compass className="h-3.5 w-3.5" />
              In Simple Words
            </p>
            <p className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50 leading-relaxed">
              {guide.understand.oneLineSummary}
            </p>
          </div>

          <section className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              What Is {guide.chapterTitle}?
            </h3>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 max-w-[70ch]">
              {guide.understand.whatIsIt}
            </p>
            <div className="pt-2 border-t border-stone-100 dark:border-slate-800">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Why It Matters First
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {guide.understand.whyItMatters}
              </p>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Where You See This in Real Life
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-4 leading-relaxed">
                {guide.understand.everydayUses.map((u, i) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Where It Appears in Placement Exams
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-4 leading-relaxed">
                {guide.understand.placementUses.map((u, i) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
            </div>
          </div>

          <section className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Everyday Examples Before Any Formula
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {guide.understand.everydayExamples.map((ex, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-emerald-200/80 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 space-y-1"
                >
                  <p className="text-sm font-bold text-emerald-900 dark:text-emerald-300">
                    {ex.scenario}
                  </p>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {ex.explanation}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 2. PREREQUISITES */}
      {activeSection === 'prerequisites' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Quick refreshers so nothing feels unfamiliar in the main chapter. Spend 2 minutes scanning these before jumping ahead.
          </p>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {guide.prerequisites.map((p, idx) => (
              <div
                key={p.id}
                className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
              >
                <p className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  Basic Idea {idx + 1}
                </p>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {p.title}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {p.simpleDefinition}
                </p>
                <div className="rounded-lg bg-stone-50 dark:bg-slate-800/60 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                  <p><span className="font-semibold">Example:</span> {p.tinyExample}</p>
                  <p className="font-mono text-slate-900 dark:text-slate-100">{p.quickCalculation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. LEARN STEP BY STEP */}
      {activeSection === 'step-by-step' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Work through one small idea at a time. Open each concept card, read the pattern rows, and test yourself with the quick checkpoint.
          </p>
          {guide.stepByStepConcepts.map((concept) => {
            const isOpen = Boolean(expandedConcepts[concept.id]);
            const showAnswer = Boolean(revealedCheckpoints[concept.id]);
            return (
              <section
                key={concept.id}
                className="overflow-hidden rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedConcepts((prev) => ({ ...prev, [concept.id]: !isOpen }))
                  }
                  className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-stone-50 dark:hover:bg-slate-800/50 cursor-pointer"
                >
                  <div>
                    <p className={`font-mono text-xs font-bold uppercase tracking-wider ${accentInkClass}`}>
                      Step {concept.stepNumber}
                    </p>
                    <h3 className="mt-0.5 text-base font-bold text-slate-900 dark:text-slate-100">
                      {concept.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      {concept.shortGoal}
                    </p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-stone-100 dark:border-slate-800 p-5 space-y-4">
                    <div className="rounded-lg bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-900/50 px-3.5 py-2.5 text-xs text-amber-950 dark:text-amber-200">
                      <span className="font-bold">Why it matters: </span>
                      {concept.whyItMatters}
                    </div>
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {concept.intro}
                    </p>

                    {concept.microBlocks.map((mb, mIdx) => (
                      <div
                        key={mIdx}
                        className="rounded-lg border border-stone-200 dark:border-slate-800 bg-stone-50/60 dark:bg-slate-950/50 p-4 space-y-2.5"
                      >
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {mb.title}
                        </h4>
                        <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                          {mb.explanation}
                        </p>
                        {mb.visualPattern && (
                          <div className="rounded-lg border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                            <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-stone-100 dark:border-slate-800">
                              {mb.visualPattern.caption}
                            </p>
                            <div className="divide-y divide-stone-100 dark:divide-slate-800">
                              {mb.visualPattern.rows.map((r, rIdx) => (
                                <div
                                  key={rIdx}
                                  className="px-3 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs"
                                >
                                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                                    {r.label}
                                  </span>
                                  <span className="font-mono font-bold text-blue-700 dark:text-blue-300">
                                    {r.value}
                                  </span>
                                  {r.note && (
                                    <span className="text-slate-500 dark:text-slate-400 sm:text-right">
                                      {r.note}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                          <span className="font-bold">Key takeaway: </span>
                          {mb.takeaway}
                        </p>
                      </div>
                    ))}

                    <div className="rounded-lg border border-indigo-200/70 dark:border-indigo-900/50 bg-indigo-50/50 dark:bg-indigo-950/20 p-4 space-y-2">
                      <p className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-800 dark:text-indigo-300">
                        <HelpCircle className="h-3.5 w-3.5" />
                        Quick Self-Check
                      </p>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {concept.checkpointQuestion}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedCheckpoints((prev) => ({
                            ...prev,
                            [concept.id]: !showAnswer,
                          }))
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {showAnswer ? 'Hide Answer' : 'Check My Thinking'}
                      </button>
                      {showAnswer && (
                        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 rounded-md p-2.5 border border-indigo-100 dark:border-indigo-900/40">
                          {concept.checkpointAnswer}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* 4. FORMULA GUIDE */}
      {activeSection === 'formulas' && (
        <div className="space-y-5">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Never memorize a formula blindly. Every card below explains what each symbol means, why it works, when to use it, and when NOT to use it.
          </p>
          {guide.formulaGuides.map((fg) => (
            <article
              key={fg.id}
              className="overflow-hidden rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-white dark:bg-slate-900"
            >
              <div className="h-1 w-full bg-blue-600" />
              <div className="p-5 space-y-4">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                    <Calculator className="h-3.5 w-3.5" />
                    Explained Formula
                  </p>
                  <h3 className="mt-1 text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                    {fg.name}
                  </h3>
                </div>

                <div className="rounded-lg bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-900/50 px-3.5 py-2.5 font-mono text-xs sm:text-sm font-bold text-blue-900 dark:text-blue-200 overflow-x-auto">
                  {fg.expression}
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    What Every Symbol Means
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {fg.variableMeanings.map((vm, i) => (
                      <div
                        key={i}
                        className="rounded-lg bg-stone-50 dark:bg-slate-800/60 px-3 py-2 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                          {vm.symbol}
                        </span>{' '}
                        — {vm.meaning}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Why This Formula Works
                  </p>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {fg.whyItWorks}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-lg border border-emerald-200/70 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 p-3">
                    <p className="font-bold text-emerald-800 dark:text-emerald-300">When to Use</p>
                    <p className="mt-1 text-slate-700 dark:text-slate-300 leading-relaxed">
                      {fg.whenToUse}
                    </p>
                  </div>
                  <div className="rounded-lg border border-rose-200/70 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/20 p-3">
                    <p className="font-bold text-rose-800 dark:text-rose-300">When NOT to Use</p>
                    <p className="mt-1 text-slate-700 dark:text-slate-300 leading-relaxed">
                      {fg.whenNotToUse}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-lg border border-stone-200 dark:border-slate-800 p-3 space-y-1">
                    <p className="font-bold text-slate-900 dark:text-slate-100">Simple Example</p>
                    <p className="text-slate-600 dark:text-slate-400">{fg.simpleExample.prompt}</p>
                    <p className="font-mono text-slate-900 dark:text-slate-100">
                      {fg.simpleExample.calculation}
                    </p>
                    <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                      → {fg.simpleExample.result}
                    </p>
                  </div>
                  <div className="rounded-lg border border-stone-200 dark:border-slate-800 p-3 space-y-1">
                    <p className="font-bold text-slate-900 dark:text-slate-100">Placement Application</p>
                    <p className="text-slate-600 dark:text-slate-400">{fg.placementExample.prompt}</p>
                    <p className="font-mono text-slate-900 dark:text-slate-100">
                      {fg.placementExample.calculation}
                    </p>
                    <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                      → {fg.placementExample.result}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 5. PROGRESSIVE 7-PART WORKED EXAMPLES */}
      {activeSection === 'worked-examples' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Progress calmly from Example 1 (Absolute Beginner) to Example 6 (Advanced Application). Every example shows what is given, why the method is chosen, each step with its reason, and a simple sanity check.
          </p>
          {guide.workedExamples.map((ex) => {
            const isOpen = Boolean(expandedExamples[ex.id]);
            return (
              <article
                key={ex.id}
                className="overflow-hidden rounded-xl border border-emerald-200/80 dark:border-emerald-900/60 bg-white dark:bg-slate-900"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedExamples((prev) => ({ ...prev, [ex.id]: !isOpen }))
                  }
                  className="w-full flex items-start justify-between gap-3 p-4 sm:p-5 text-left hover:bg-stone-50 dark:hover:bg-slate-800/40 cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        Example {ex.number}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="font-semibold text-slate-600 dark:text-slate-300">
                        {ex.levelLabel}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
                      {ex.question}
                    </p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-slate-500 shrink-0 mt-1" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-500 shrink-0 mt-1" />
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-stone-100 dark:border-slate-800 p-4 sm:p-5 space-y-4 text-xs sm:text-sm">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div className="rounded-lg bg-stone-50 dark:bg-slate-800/60 p-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          1. What Is Given
                        </p>
                        <ul className="mt-1 list-disc pl-4 space-y-0.5 text-slate-700 dark:text-slate-300">
                          {ex.given.map((g, i) => (
                            <li key={i}>{g}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-lg bg-stone-50 dark:bg-slate-800/60 p-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          2. What We Need to Find
                        </p>
                        <p className="mt-1 text-slate-700 dark:text-slate-300">{ex.toFind}</p>
                      </div>
                      <div className="rounded-lg bg-blue-50/60 dark:bg-blue-950/30 p-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                          3. Concept Used
                        </p>
                        <p className="mt-1 text-slate-800 dark:text-slate-200">{ex.conceptUsed}</p>
                      </div>
                      <div className="rounded-lg bg-amber-50/60 dark:bg-amber-950/25 p-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                          4. Why We Use This Method
                        </p>
                        <p className="mt-1 text-slate-800 dark:text-slate-200">{ex.whyThisMethod}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                        5. Step-by-Step Solution
                      </p>
                      <ol className="space-y-2">
                        {ex.steps.map((s, sIdx) => (
                          <li
                            key={sIdx}
                            className="rounded-lg border border-stone-200 dark:border-slate-800 p-3 space-y-1"
                          >
                            <p className="font-semibold text-slate-900 dark:text-slate-100">
                              Step {sIdx + 1}: {s.stepTitle}
                            </p>
                            <p className="font-mono text-xs sm:text-sm font-bold text-blue-800 dark:text-blue-300">
                              {s.work}
                            </p>
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              Why: {s.reason}
                            </p>
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 space-y-1">
                      <p className="text-sm font-bold text-emerald-900 dark:text-emerald-300">
                        6. Final Answer: <span className="font-mono">{ex.finalAnswer}</span>
                      </p>
                      <p className="text-xs sm:text-sm text-emerald-950 dark:text-emerald-100">
                        <span className="font-semibold">7. Simple Check: </span>
                        {ex.simpleReasoning}
                      </p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* 6. DIFFERENT WAYS TO SOLVE */}
      {activeSection === 'solving-methods' && (
        <div className="space-y-5">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Learn the safe traditional method first. Once it makes sense, use the shortcut and mental check to save time in placement exams.
          </p>
          {guide.solvingMethods.map((sm) => (
            <article
              key={sm.id}
              className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
            >
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  <Zap className="h-3.5 w-3.5" />
                  Method Comparison
                </p>
                <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                  {sm.problemType}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Sample: {sm.sampleQuestion}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-stone-200 dark:border-slate-800 bg-stone-50/70 dark:bg-slate-800/40 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      Traditional: {sm.traditionalMethod.label}
                    </span>
                    <span className="font-mono text-slate-500">
                      {sm.traditionalMethod.timeEstimate}
                    </span>
                  </div>
                  <ol className="list-decimal pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                    {sm.traditionalMethod.steps.map((st, i) => (
                      <li key={i}>{st}</li>
                    ))}
                  </ol>
                </div>
                <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/25 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-amber-900 dark:text-amber-300">
                      Shortcut: {sm.shortcutMethod.label}
                    </span>
                    <span className="font-mono text-amber-800 dark:text-amber-400">
                      {sm.shortcutMethod.timeEstimate}
                    </span>
                  </div>
                  <ol className="list-decimal pl-4 space-y-1 text-xs text-slate-800 dark:text-slate-200">
                    {sm.shortcutMethod.steps.map((st, i) => (
                      <li key={i}>{st}</li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="rounded-lg bg-sky-50/60 dark:bg-sky-950/25 border border-sky-200/70 dark:border-sky-900/50 p-3.5 text-xs space-y-1">
                <p className="font-bold text-sky-900 dark:text-sky-300">
                  Mental Math Tip: {sm.mentalMathTip.label}
                </p>
                <p className="text-slate-700 dark:text-slate-300">{sm.mentalMathTip.explanation}</p>
                <p className="text-slate-500 dark:text-slate-400">
                  Best when: {sm.mentalMathTip.bestWhen}
                </p>
              </div>

              <p className="text-xs text-slate-700 dark:text-slate-300">
                <span className="font-bold text-slate-900 dark:text-slate-100">Exam Tip: </span>
                {sm.examTip}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* 7. COMMON MISTAKES */}
      {activeSection === 'common-mistakes' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Almost every student loses easy marks to one of these traps at least once. Reading them now saves you points on exam day.
          </p>
          {guide.commonMistakes.map((cm, idx) => (
            <article
              key={cm.id}
              className="overflow-hidden rounded-xl border border-rose-200/80 dark:border-rose-900/60 bg-white dark:bg-slate-900"
            >
              <div className="h-1 w-full bg-rose-500" />
              <div className="p-4 sm:p-5 space-y-3">
                <h3 className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                  <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  Mistake {idx + 1}: {cm.title}
                </h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs sm:text-sm">
                  <div className="rounded-lg bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200/60 dark:border-rose-900/50 p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                      Common Wrong Approach
                    </p>
                    <p className="mt-1 text-slate-800 dark:text-slate-200">
                      {cm.incorrectApproach}
                    </p>
                  </div>
                  <div className="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/60 dark:border-emerald-900/50 p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      Correct Approach
                    </p>
                    <p className="mt-1 text-slate-800 dark:text-slate-200">
                      {cm.correctApproach}
                    </p>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  <span className="font-bold text-slate-900 dark:text-slate-100">Why it goes wrong: </span>
                  {cm.whyItIsWrong}
                </p>
                <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
                  Quick sanity check: {cm.quickCheckTip}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 8. GUIDED PRACTICE (PROGRESSIVE HINTS 1/2/3 — SERVER-CHECKED) */}
      {activeSection === 'guided-practice' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Try each question yourself first. If you get stuck, reveal one small hint at a time — hints never spoil the final answer.
          </p>
          {guide.guidedPractice.map((gp) => {
            const revealed = hintLevelByItem[gp.id] ?? 0;
            const picked = guidedChoiceByItem[gp.id];
            const fb = guidedFeedback[gp.id];
            const checking = Boolean(guidedChecking[gp.id]);
            const errMsg = guidedError[gp.id];
            return (
              <article
                key={gp.id}
                className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                    Guided Question {gp.number}
                  </span>
                  <span className="font-semibold text-slate-500 dark:text-slate-400">
                    {gp.difficulty}
                  </span>
                </div>
                <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">
                  {gp.question}
                </p>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {gp.options.map((opt) => {
                    const selected = picked === opt.label;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() =>
                          setGuidedChoiceByItem((prev) => ({ ...prev, [gp.id]: opt.label }))
                        }
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs sm:text-sm cursor-pointer ${
                          selected
                            ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/35 text-slate-900 dark:text-slate-50 font-semibold'
                            : 'border-stone-200 dark:border-slate-700 hover:bg-stone-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="font-mono font-bold">({opt.label})</span>
                        <span>{opt.text}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Progressive Hints */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={revealed >= 3}
                      onClick={() =>
                        setHintLevelByItem((prev) => ({
                          ...prev,
                          [gp.id]: Math.min(3, (prev[gp.id] ?? 0) + 1),
                        }))
                      }
                    >
                      <Lightbulb className="mr-1.5 h-3.5 w-3.5 text-amber-500" />
                      {revealed === 0
                        ? 'Need a Hint? (1/3)'
                        : revealed < 3
                        ? `Show Next Hint (${revealed + 1}/3)`
                        : 'All 3 Hints Shown'}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      disabled={!picked || checking}
                      onClick={() => void handleCheckGuided(gp.id)}
                      className={`${accentButtonClass} text-white`}
                    >
                      {checking ? 'Checking...' : 'Check Answer'}
                    </Button>
                  </div>

                  {revealed >= 1 && (
                    <div className="rounded-lg bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-900/50 px-3 py-2 text-xs text-amber-950 dark:text-amber-100">
                      <span className="font-bold">Hint 1 (Concept): </span>
                      {gp.hints.hint1Concept}
                    </div>
                  )}
                  {revealed >= 2 && (
                    <div className="rounded-lg bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-900/50 px-3 py-2 text-xs text-amber-950 dark:text-amber-100">
                      <span className="font-bold">Hint 2 (Approach): </span>
                      {gp.hints.hint2Approach}
                    </div>
                  )}
                  {revealed >= 3 && (
                    <div className="rounded-lg bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-900/50 px-3 py-2 text-xs text-amber-950 dark:text-amber-100">
                      <span className="font-bold">Hint 3 (First Step): </span>
                      {gp.hints.hint3FirstStep}
                    </div>
                  )}
                </div>

                {errMsg && <p className="text-xs text-rose-600 dark:text-rose-400">{errMsg}</p>}

                {fb && (
                  <div
                    className={`rounded-lg border p-3.5 text-xs sm:text-sm space-y-1.5 ${
                      fb.isCorrect
                        ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-100'
                        : 'border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-rose-950 dark:text-rose-100'
                    }`}
                  >
                    <p className="inline-flex items-center gap-1.5 font-bold">
                      {fb.isCorrect ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600" />
                      )}
                      {fb.isCorrect
                        ? `Correct! Option (${fb.correctOptionLabel})`
                        : `Not quite — correct option is (${fb.correctOptionLabel})`}
                    </p>
                    <p className="leading-relaxed">{fb.explanation}</p>
                    {!fb.isCorrect && (
                      <button
                        type="button"
                        onClick={() => onSelectSection(fb.revisitSectionId)}
                        className="font-semibold underline text-xs cursor-pointer"
                      >
                        Revisit {fb.revisitLabel} →
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* 9. INDEPENDENT PRACTICE (LINKED TO EXISTING VERIFIED DB EXERCISES) */}
      {activeSection === 'independent-practice' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <Target className="h-3.5 w-3.5" />
              No-Hint Practice Progression
            </p>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {guide.independentPractice.guidance}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {guide.independentPractice.tiers.map((tier) => {
              const targetTab: TextbookSectionId =
                tier.exerciseTab === 'EX_A'
                  ? 'exercise-a'
                  : tier.exerciseTab === 'EX_B'
                  ? 'exercise-b'
                  : tier.exerciseTab === 'EX_C'
                  ? 'exercise-c'
                  : 'exercise-d';
              return (
                <div
                  key={tier.level}
                  className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <p className={`font-mono text-xs font-bold uppercase tracking-wider ${accentInkClass}`}>
                      {tier.level}
                    </p>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {tier.label}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {tier.description}
                    </p>
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      Goal: {tier.goal}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onJumpToExercise(targetTab)}
                  >
                    Open {tier.exerciseTab.replace('_', ' ')}
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 10. UNDERSTANDING CHECK (SERVER-GRADED + REVISIT LINKS) */}
      {activeSection === 'understanding-check' && (
        <div className="space-y-5">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            This short 5-question check mixes conceptual understanding, simple application, and independent reasoning. If you miss anything, we will point you directly to the exact section to revisit.
          </p>

          {!ucSummary && (
            <div className="space-y-4">
              {guide.understandingCheck.map((item) => {
                const picked = ucAnswers[item.id];
                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                        Check {item.number}
                      </span>
                      <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                        {item.kindLabel}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">
                      {item.question}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {item.options.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() =>
                            setUcAnswers((prev) => ({ ...prev, [item.id]: opt.label }))
                          }
                          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-left text-xs sm:text-sm cursor-pointer ${
                            picked === opt.label
                              ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/35 text-slate-900 dark:text-slate-50 font-semibold'
                              : 'border-stone-200 dark:border-slate-700 hover:bg-stone-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span className="font-mono font-bold">({opt.label})</span>
                          <span>{opt.text}</span>
                        </button>
                      ))}
                    </div>
                  </article>
                );
              })}

              {ucError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{ucError}</p>
              )}

              <div className="flex justify-end">
                <Button
                  type="button"
                  disabled={ucSubmitting}
                  onClick={() => void handleSubmitUnderstandingCheck()}
                  className={`${accentButtonClass} text-white`}
                >
                  <ListChecks className="mr-1.5 h-4 w-4" />
                  {ucSubmitting ? 'Checking...' : 'Check My Understanding'}
                </Button>
              </div>
            </div>
          )}

          {ucSummary && (
            <div className="space-y-4">
              <div className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      Understanding Check Result: {ucSummary.correctCount}/{ucSummary.totalItems} ({ucSummary.scorePercent}%)
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      {ucSummary.readyForIndependentPractice
                        ? 'Great work! You have a solid grasp of the core ideas and are ready for the timed Exercises and Chapter Test.'
                        : 'Good effort! Revisit the highlighted section(s) below for a quick refresher, then try again.'}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setUcSummary(null);
                      setUcAnswers({});
                    }}
                  >
                    <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                    Try Again
                  </Button>
                </div>

                {ucSummary.revisitRecommendations.length > 0 && (
                  <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 p-4 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                      Recommended Sections to Revisit
                    </p>
                    <ul className="space-y-2 text-xs sm:text-sm">
                      {ucSummary.revisitRecommendations.map((rec, i) => (
                        <li
                          key={i}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-white/80 dark:bg-slate-900/70 px-3 py-2"
                        >
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-slate-100">
                              {rec.label} ({rec.missedCount} missed)
                            </p>
                            {rec.prerequisiteHint && (
                              <p className="text-xs text-slate-600 dark:text-slate-400">
                                {rec.prerequisiteHint}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectSection(rec.sectionId)}
                            className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
                          >
                            Go to section →
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {ucSummary.readyForIndependentPractice && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onJumpToExercise('exercise-a')}
                    className={`${accentButtonClass} text-white`}
                  >
                    <BookOpen className="mr-1.5 h-3.5 w-3.5" />
                    Start Independent Practice (Exercise A)
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                {ucSummary.results.map((r) => (
                  <div
                    key={r.itemId}
                    className="rounded-xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-xs sm:text-sm space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        {r.isCorrect ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-rose-600" />
                        )}
                        Check {r.number} ({r.kindLabel})
                      </span>
                      <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
                        Correct: ({r.correctOptionLabel})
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

      {/* Prev / Next Section Navigation */}
      <div className="flex items-center justify-between gap-3 pt-4 border-t border-stone-200 dark:border-slate-800">
        {prevSec ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onSelectSection(prevSec.id)}
          >
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
            {prevSec.shortLabel}
          </Button>
        ) : (
          <div />
        )}
        {nextSec ? (
          <Button
            type="button"
            size="sm"
            onClick={() => onSelectSection(nextSec.id)}
            className={`${accentButtonClass} text-white`}
          >
            Next: {nextSec.shortLabel}
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            onClick={() => onJumpToExercise('exercise-a')}
            className={`${accentButtonClass} text-white`}
          >
            Open Exercise A
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </div>
  );
}
