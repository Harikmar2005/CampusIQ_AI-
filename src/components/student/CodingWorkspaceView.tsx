import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Code2,
  History,
  Play,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { Button } from '@/src/components/ui/button';
import { Skeleton } from '@/src/components/ui/input';

type SupportedLanguage = 'PYTHON' | 'C' | 'CPP' | 'JAVA' | 'JAVASCRIPT';

interface CodingProblemDetail {
  id: string;
  title: string;
  slug: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  topics: string[];
  statement: string;
  constraints: string;
  sampleInput: string;
  sampleOutput: string;
  starterCode: Record<string, string>;
  timeLimitMs: number;
  memoryLimitKb: number;
}

interface SampleTestCase {
  id: string;
  inputData: string;
  expectedOutput: string;
  orderIndex: number;
}

interface CodingSubmissionSummary {
  id: string;
  language: SupportedLanguage;
  status:
    | 'PENDING'
    | 'RUNNING'
    | 'ACCEPTED'
    | 'WRONG_ANSWER'
    | 'TIME_LIMIT_EXCEEDED'
    | 'COMPILATION_ERROR'
    | 'RUNTIME_ERROR'
    | 'ADAPTER_UNCONFIGURED';
  passedCases: number;
  totalCases: number;
  executionTimeMs: number | null;
  memoryUsedKb: number | null;
  createdAt: string;
}

interface ExecutionResult {
  configured: boolean;
  status: CodingSubmissionSummary['status'];
  stdout: string | null;
  stderr: string | null;
  compileOutput: string | null;
  timeMs: number | null;
  memoryKb: number | null;
  judge0Token: string | null;
  setupMessage?: string;
}

interface CodingWorkspaceViewProps {
  problemId: string;
  onBack: () => void;
  onProgressUpdated?: () => void;
}

const LANGUAGES: Array<{ value: SupportedLanguage; label: string }> = [
  { value: 'PYTHON', label: 'Python 3' },
  { value: 'JAVASCRIPT', label: 'JavaScript' },
  { value: 'JAVA', label: 'Java' },
  { value: 'CPP', label: 'C++' },
  { value: 'C', label: 'C' },
];

const DEFAULT_STARTER: Record<SupportedLanguage, string> = {
  PYTHON: `import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your solution here\n    print(data)\n\nif __name__ == "__main__":\n    solve()\n`,
  JAVASCRIPT: `const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf8').trim();\n// Write your solution here\nconsole.log(input);\n`,
  JAVA: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your solution here\n    }\n}\n`,
  CPP: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n`,
  C: `#include <stdio.h>\n\nint main(void) {\n    // Write your solution here\n    return 0;\n}\n`,
};

function getStarterForLanguage(problem: CodingProblemDetail | null, language: SupportedLanguage) {
  if (!problem) return DEFAULT_STARTER[language];
  const fromMap =
    problem.starterCode[language] ??
    problem.starterCode[language.toLowerCase()] ??
    (language === 'CPP' ? problem.starterCode['cpp'] ?? problem.starterCode['c++'] : undefined) ??
    (language === 'JAVASCRIPT' ? problem.starterCode['js'] : undefined);
  return fromMap || DEFAULT_STARTER[language];
}

function getStatusClass(status: CodingSubmissionSummary['status']) {
  if (status === 'ACCEPTED') return 'text-emerald-700';
  if (status === 'ADAPTER_UNCONFIGURED' || status === 'PENDING' || status === 'RUNNING') {
    return 'text-amber-700';
  }
  return 'text-rose-700';
}

function getDifficultyClass(difficulty: CodingProblemDetail['difficulty']) {
  if (difficulty === 'EASY') return 'text-emerald-700';
  if (difficulty === 'HARD') return 'text-rose-700';
  return 'text-amber-700';
}

export function CodingWorkspaceView({
  problemId,
  onBack,
  onProgressUpdated,
}: CodingWorkspaceViewProps) {
  const [problem, setProblem] = useState<CodingProblemDetail | null>(null);
  const [sampleCases, setSampleCases] = useState<SampleTestCase[]>([]);
  const [submissions, setSubmissions] = useState<CodingSubmissionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [language, setLanguage] = useState<SupportedLanguage>('PYTHON');
  const [codeByLang, setCodeByLang] = useState<Partial<Record<SupportedLanguage, string>>>({});
  const [leftTab, setLeftTab] = useState<'problem' | 'submissions'>('problem');
  const [consoleTab, setConsoleTab] = useState<'output' | 'stdin'>('output');
  const [customStdin, setCustomStdin] = useState('');
  const [running, setRunning] = useState(false);
  const [execution, setExecution] = useState<ExecutionResult | null>(null);

  // Desktop split-pane width percentage (clamped 28% - 65%)
  const [splitPercent, setSplitPercent] = useState(44);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);

  const loadProblem = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/v1/student/coding/problems/${problemId}`);
      const json = (await res.json()) as {
        problem?: CodingProblemDetail;
        sampleCases?: SampleTestCase[];
        recentSubmissions?: CodingSubmissionSummary[];
        error?: { message: string };
      };
      if (!res.ok || !json.problem) {
        throw new Error(json.error?.message || 'Unable to load coding problem.');
      }
      setProblem(json.problem);
      setSampleCases(json.sampleCases ?? []);
      setSubmissions(json.recentSubmissions ?? []);
      setCodeByLang({
        PYTHON: getStarterForLanguage(json.problem, 'PYTHON'),
        JAVASCRIPT: getStarterForLanguage(json.problem, 'JAVASCRIPT'),
        JAVA: getStarterForLanguage(json.problem, 'JAVA'),
        CPP: getStarterForLanguage(json.problem, 'CPP'),
        C: getStarterForLanguage(json.problem, 'C'),
      });
      setExecution(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load coding problem.');
    } finally {
      setLoading(false);
    }
  }, [problemId]);

  useEffect(() => {
    void loadProblem();
  }, [loadProblem]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const next = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitPercent(Math.min(65, Math.max(28, next)));
    };
    const handlePointerUp = () => {
      isDraggingRef.current = false;
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const currentCode = codeByLang[language] ?? getStarterForLanguage(problem, language);

  const handleCodeChange = (value: string) => {
    setCodeByLang((prev) => ({ ...prev, [language]: value }));
  };

  const handleResetCode = () => {
    setCodeByLang((prev) => ({
      ...prev,
      [language]: getStarterForLanguage(problem, language),
    }));
    toast.info(`Reset ${language} starter template.`);
  };

  const handleSubmit = async (useCustom: boolean) => {
    if (!problem) return;
    if (!currentCode.trim()) {
      toast.info('Write your solution before running.');
      return;
    }

    setRunning(true);
    setConsoleTab('output');
    try {
      const res = await authFetch(`/api/v1/student/coding/problems/${problem.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          language,
          sourceCode: currentCode,
          customStdin: useCustom ? customStdin : undefined,
        }),
      });
      const json = (await res.json()) as {
        execution?: ExecutionResult;
        submission?: CodingSubmissionSummary;
        missionReward?: { xpAwardedNow: number } | null;
        error?: { message: string };
      };
      if (!res.ok || !json.execution) {
        throw new Error(json.error?.message || 'Submission request failed.');
      }

      setExecution(json.execution);
      if (json.submission) {
        setSubmissions((prev) => [json.submission!, ...prev.slice(0, 11)]);
      }

      if (json.execution.status === 'ADAPTER_UNCONFIGURED') {
        toast.info('Judge0 execution adapter is not configured on this server.');
      } else if (json.execution.status === 'ACCEPTED') {
        toast.success(
          json.missionReward && json.missionReward.xpAwardedNow > 0
            ? `Accepted! +${json.missionReward.xpAwardedNow} Coding XP awarded`
            : 'Accepted against sample test case.',
        );
        onProgressUpdated?.();
      } else {
        toast.info(`Execution status: ${json.execution.status.replace(/_/g, ' ')}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to submit solution.');
    } finally {
      setRunning(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <Skeleton className="h-[480px] w-full" />
          <Skeleton className="h-[480px] w-full" />
        </div>
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="rounded-[var(--card-radius)] border border-slate-200 bg-white p-5">
        <p className="text-sm font-semibold text-slate-900">Unable to load coding problem</p>
        <p className="mt-1 text-xs text-slate-600">{error || 'Problem not found.'}</p>
        <div className="mt-4 flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
            Back to Coding Problems
          </Button>
          <Button type="button" size="sm" onClick={() => void loadProblem()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 min-w-0">
      {/* Compact Workspace Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--card-radius)] border border-slate-200 bg-white px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onBack}
            className="h-8 shrink-0 px-2.5 text-xs"
          >
            <ArrowLeft className="mr-1 h-3.5 w-3.5" />
            Problems
          </Button>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-slate-900">{problem.title}</h2>
            <p className="truncate text-[11px] font-medium text-slate-500">
              <span className={getDifficultyClass(problem.difficulty)}>{problem.difficulty}</span>
              {problem.topics.length > 0 ? ` · ${problem.topics.slice(0, 3).join(' · ')}` : ''}
              {` · ${problem.timeLimitMs}ms · ${Math.round(problem.memoryLimitKb / 1024)}MB`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1 text-[11px] font-medium text-slate-500 sm:inline-flex">
            <Clock className="h-3.5 w-3.5" />
            Judge0 Sandbox
          </span>
        </div>
      </div>

      {/* Resizable Split-Pane on Desktop, Vertical Stack on Mobile/Tablet */}
      <div
        ref={containerRef}
        className="flex min-w-0 flex-col gap-3 lg:h-[calc(100vh-11.25rem)] lg:min-h-[540px] lg:flex-row lg:gap-0"
      >
        {/* Left Pane: Problem Statement & Submissions */}
        <section
          style={{ ['--split-left' as string]: `${splitPercent}%` }}
          className="flex min-h-[300px] min-w-0 flex-col overflow-hidden rounded-[var(--card-radius)] border border-slate-200 bg-white lg:w-[var(--split-left)] lg:shrink-0"
        >
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50/70 px-3">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setLeftTab('problem')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  leftTab === 'problem'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                Problem
              </button>
              <button
                type="button"
                onClick={() => setLeftTab('submissions')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  leftTab === 'submissions'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <History className="h-3.5 w-3.5" />
                Submissions ({submissions.length})
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 text-sm text-slate-800 space-y-4">
            {leftTab === 'problem' ? (
              <>
                <div className="max-w-[70ch] whitespace-pre-line leading-relaxed text-[13px] sm:text-sm text-slate-700">
                  {problem.statement}
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Constraints
                  </h3>
                  <pre className="mt-1.5 overflow-x-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800">
                    {problem.constraints}
                  </pre>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Sample Input
                    </h3>
                    <pre className="mt-1 overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-2.5 font-mono text-xs text-slate-100">
                      {problem.sampleInput}
                    </pre>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Sample Output
                    </h3>
                    <pre className="mt-1 overflow-x-auto rounded-lg border border-slate-200 bg-slate-950 p-2.5 font-mono text-xs text-emerald-300">
                      {problem.sampleOutput}
                    </pre>
                  </div>
                </div>

                {sampleCases.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Public Test Cases ({sampleCases.length})
                    </h3>
                    {sampleCases.map((tc, idx) => (
                      <div
                        key={tc.id}
                        className="rounded-lg border border-slate-200 bg-slate-50/60 p-2.5 text-xs"
                      >
                        <p className="font-semibold text-slate-700">Case {idx + 1}</p>
                        <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <div className="min-w-0">
                            <span className="text-[10px] font-semibold uppercase text-slate-500">
                              Input
                            </span>
                            <pre className="mt-0.5 overflow-x-auto rounded bg-white p-1.5 font-mono text-[11px] text-slate-800 border border-slate-200">
                              {tc.inputData}
                            </pre>
                          </div>
                          <div className="min-w-0">
                            <span className="text-[10px] font-semibold uppercase text-slate-500">
                              Expected
                            </span>
                            <pre className="mt-0.5 overflow-x-auto rounded bg-white p-1.5 font-mono text-[11px] text-slate-800 border border-slate-200">
                              {tc.expectedOutput}
                            </pre>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : submissions.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No submissions recorded for this problem yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="pb-2 pr-2 font-medium">Status</th>
                      <th className="pb-2 pr-2 font-medium">Lang</th>
                      <th className="pb-2 pr-2 font-medium">Cases</th>
                      <th className="pb-2 font-medium">When</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map((sub) => (
                      <tr key={sub.id} className="border-b border-slate-100 last:border-0">
                        <td className={`py-2 pr-2 font-semibold ${getStatusClass(sub.status)}`}>
                          {sub.status.replace(/_/g, ' ')}
                        </td>
                        <td className="py-2 pr-2 font-mono text-slate-700">{sub.language}</td>
                        <td className="py-2 pr-2 tabular-nums text-slate-600">
                          {sub.totalCases > 0 ? `${sub.passedCases}/${sub.totalCases}` : 'Custom'}
                        </td>
                        <td className="py-2 text-slate-500 whitespace-nowrap">
                          {new Date(sub.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* Desktop Resize Handle */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize problem and editor panels"
          onPointerDown={() => {
            isDraggingRef.current = true;
            document.body.style.userSelect = 'none';
            document.body.style.cursor = 'col-resize';
          }}
          className="hidden lg:flex w-2.5 shrink-0 cursor-col-resize items-center justify-center group"
        >
          <div className="h-12 w-1 rounded-full bg-slate-200 transition-colors group-hover:bg-indigo-400" />
        </div>

        {/* Right Pane: Code Editor & Console */}
        <section className="flex min-h-[460px] min-w-0 flex-1 flex-col overflow-hidden rounded-[var(--card-radius)] border border-slate-200 bg-white">
          {/* Editor Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 px-3 py-2">
            <div className="flex items-center gap-2">
              <label htmlFor="coding-lang-select" className="sr-only">
                Language
              </label>
              <select
                id="coding-lang-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                className="h-8 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetCode}
                className="h-8 px-2.5 text-xs"
                title="Reset starter template"
              >
                <RotateCcw className="mr-1 h-3.5 w-3.5" />
                Reset
              </Button>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={running}
                onClick={() => void handleSubmit(true)}
                className="h-8 px-2.5 text-xs whitespace-nowrap"
              >
                Run Input
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={running}
                onClick={() => void handleSubmit(false)}
                className="h-8 px-3 text-xs whitespace-nowrap"
              >
                <Play className="mr-1 h-3.5 w-3.5" />
                {running ? 'Running...' : 'Run & Submit'}
              </Button>
            </div>
          </div>

          {/* Code Textarea */}
          <div className="flex min-h-[240px] flex-1 flex-col bg-slate-950 min-w-0">
            <textarea
              value={currentCode}
              onChange={(e) => handleCodeChange(e.target.value)}
              spellCheck={false}
              aria-label="Source code editor"
              className="h-full w-full flex-1 resize-none overflow-auto bg-slate-950 p-3.5 font-mono text-[12.5px] leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          {/* Compact Bottom Execution Console */}
          <div className="flex h-[190px] shrink-0 flex-col border-t border-slate-200 bg-white">
            <div className="flex h-9 shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50 px-3">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setConsoleTab('output')}
                  className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium cursor-pointer ${
                    consoleTab === 'output'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5" />
                  Execution Output
                </button>
                <button
                  type="button"
                  onClick={() => setConsoleTab('stdin')}
                  className={`rounded px-2 py-0.5 text-xs font-medium cursor-pointer ${
                    consoleTab === 'stdin'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Custom Input
                </button>
              </div>
              {execution && (
                <span
                  className={`text-[11px] font-semibold whitespace-nowrap ${getStatusClass(execution.status)}`}
                >
                  {execution.status.replace(/_/g, ' ')}
                  {execution.timeMs !== null ? ` · ${execution.timeMs}ms` : ''}
                  {execution.memoryKb !== null ? ` · ${Math.round(execution.memoryKb / 1024)}MB` : ''}
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 text-xs">
              {consoleTab === 'stdin' ? (
                <textarea
                  value={customStdin}
                  onChange={(e) => setCustomStdin(e.target.value)}
                  placeholder="Enter custom stdin to test with 'Run Input'..."
                  className="h-full w-full resize-none rounded-md border border-slate-200 bg-slate-50 p-2 font-mono text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                />
              ) : !execution ? (
                <p className="text-slate-500">
                  Click <span className="font-semibold text-slate-700">Run & Submit</span> to
                  execute your code against the sample test case inside the isolated Judge0 sandbox.
                </p>
              ) : !execution.configured ? (
                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-amber-950">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div className="min-w-0 space-y-1">
                    <p className="font-semibold">Judge0 Sandbox Not Configured</p>
                    <p className="leading-relaxed text-amber-900">{execution.setupMessage}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 font-semibold">
                    {execution.status === 'ACCEPTED' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-600" />
                    )}
                    <span className={getStatusClass(execution.status)}>
                      {execution.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  {execution.compileOutput && (
                    <pre className="overflow-x-auto rounded bg-rose-50 p-2 font-mono text-[11px] text-rose-900 border border-rose-200">
                      {execution.compileOutput}
                    </pre>
                  )}
                  {execution.stderr && (
                    <pre className="overflow-x-auto rounded bg-rose-50 p-2 font-mono text-[11px] text-rose-900 border border-rose-200">
                      {execution.stderr}
                    </pre>
                  )}
                  {execution.stdout !== null && (
                    <pre className="overflow-x-auto rounded bg-slate-950 p-2 font-mono text-[11px] text-slate-100">
                      {execution.stdout || '(empty stdout)'}
                    </pre>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
