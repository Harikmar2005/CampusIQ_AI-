import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  FilePlus2,
  ImagePlus,
  LayoutDashboard,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { DashboardShell, type NavItem } from '@/src/components/layout/DashboardShell';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input, Label, Skeleton } from '@/src/components/ui/input';
import { VisualDiagramViewer } from '@/src/components/visual/VisualDiagramViewer';
import {
  VisualQuestionManager,
  type StudentQuestionReportItem,
  type TrainerQuestionRecord,
  type TrainerTopicOption,
  type VisualBankStat,
} from '@/src/components/trainer/VisualQuestionManager';
import type { QuestionVisualType, VisualDiagramSpec } from '@/src/lib/visualDiagrams/types';

interface TrainerDashboardData {
  trainerProfile: {
    specialization: string;
    employeeCode: string | null;
  } | null;
  assignments: Array<{
    id: string;
    batchId: string;
    batchName: string;
    graduationYear: number;
    subjectArea: string;
    scheduleSummary: string | null;
  }>;
  batches: Array<{
    id: string;
    name: string;
    graduationYear: number;
  }>;
  cohortStudents: Array<{
    userId: string;
    fullName: string;
    rollNumber: string;
    cgpa: string;
    readinessScore: number;
    totalXp: number;
    weeklyXp: number;
    level: number;
    currentDailyStreak: number;
    dailyMissionPercent: number;
    masteredTopicsCount: number;
    lessonsCompletedCount: number;
  }>;
  assessments: Array<{
    id: string;
    title: string;
    assessmentType: string;
    durationMinutes: number;
    totalMarks: number;
    isPublished: boolean;
  }>;
  pendingAiQuestions: Array<{
    id: string;
    topic: string;
    topicName: string | null;
    difficulty: string;
    prompt: string;
    explanation: string;
    visualType?: QuestionVisualType;
    visualData?: VisualDiagramSpec | null;
    imageUrl?: string | null;
    imageAltText?: string | null;
    creatorName: string | null;
    options: Array<{ id: string; label: string; optionText: string; isCorrect: boolean }>;
  }>;
  collegeQuestions?: TrainerQuestionRecord[];
  topics?: TrainerTopicOption[];
  visualBankStats?: VisualBankStat[];
  questionReports?: StudentQuestionReportItem[];
}

const navItems: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'batches', label: 'Assigned Students', icon: Users },
  { id: 'visual-bank', label: 'Visual Questions', icon: ImagePlus },
  { id: 'ai-verify', label: 'AI Question Review', icon: ShieldCheck },
  { id: 'assessments', label: 'Assessments', icon: ClipboardList },
  { id: 'create', label: 'Create Assessment', icon: FilePlus2 },
];

export function TrainerDashboard() {
  const [activeNav, setActiveNav] = useState('overview');
  const [data, setData] = useState<TrainerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [verifyingQuestionId, setVerifyingQuestionId] = useState<string | null>(null);

  // Assessment creation form
  const [title, setTitle] = useState('');
  const [assessmentType, setAssessmentType] = useState<
    'APTITUDE' | 'CODING' | 'TECHNICAL' | 'MOCK_TEST' | 'COMPANY_SPECIFIC'
  >('APTITUDE');
  const [batchId, setBatchId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [totalMarks, setTotalMarks] = useState('100');
  const [isPublished, setIsPublished] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/v1/trainer/dashboard');
      const json = (await res.json()) as TrainerDashboardData & { error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to load trainer workspace.');
      }
      setData(json);
      if (json.batches?.length > 0 && !batchId) {
        setBatchId(json.batches[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load trainer workspace.');
    } finally {
      setLoading(false);
    }
  }, [batchId]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleVerifyQuestion = async (questionId: string, decision: 'APPROVE' | 'REJECT') => {
    setVerifyingQuestionId(questionId);
    try {
      const res = await authFetch(`/api/v1/trainer/questions/${questionId}/verify`, {
        method: 'POST',
        body: JSON.stringify({ decision }),
      });
      const json = (await res.json()) as { error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to process verification decision.');
      }
      toast.success(
        decision === 'APPROVE'
          ? 'Question verified and promoted to official college bank'
          : 'Unverified AI question removed',
      );
      await loadDashboard();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Verification request failed');
    } finally {
      setVerifyingQuestionId(null);
    }
  };

  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await authFetch('/api/v1/trainer/assessments', {
        method: 'POST',
        body: JSON.stringify({
          title,
          assessmentType,
          batchId: batchId || null,
          durationMinutes: Number(durationMinutes),
          totalMarks: Number(totalMarks),
          isPublished,
        }),
      });
      const json = (await res.json()) as { error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to create assessment.');
      }
      toast.success('Assessment saved to college workspace');
      setTitle('');
      setActiveNav('assessments');
      await loadDashboard();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create assessment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell
      roleLabel="Trainer Workspace"
      navItems={navItems}
      activeNavId={activeNav}
      onSelectNav={setActiveNav}
      primaryAction={
        <Button type="button" size="sm" onClick={() => setActiveNav('create')}>
          New Assessment
        </Button>
      }
    >
      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
          <Skeleton className="h-60 w-full" />
        </div>
      ) : error ? (
        <Card>
          <CardHeader>
            <CardTitle>Unable to load Trainer Dashboard</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button type="button" onClick={() => void loadDashboard()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : data ? (
        <div className="space-y-5">
          <div className="border-b border-slate-200 pb-4">
            <p className="text-xs font-medium text-indigo-700">
              Specialization · {data.trainerProfile?.specialization || 'Placement Training'}
            </p>
            <h1 className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Batch Coaching &amp; Assessment Operations
            </h1>
          </div>

          {activeNav === 'overview' && (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Card>
                <CardHeader className="p-3.5 pb-1 sm:p-4 sm:pb-1">
                  <CardDescription className="text-xs">Assigned Batches</CardDescription>
                  <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
                    {data.assignments.length}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3.5 pt-0 sm:p-4 sm:pt-0 text-[11px] sm:text-xs text-slate-500">
                  Active training schedules
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="p-3.5 pb-1 sm:p-4 sm:pb-1">
                  <CardDescription className="text-xs">Assigned Students</CardDescription>
                  <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
                    {data.cohortStudents.length}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3.5 pt-0 sm:p-4 sm:pt-0 text-[11px] sm:text-xs text-slate-500">
                  Enrolled in your batches
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="p-3.5 pb-1 sm:p-4 sm:pb-1">
                  <CardDescription className="text-xs">College Assessments</CardDescription>
                  <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
                    {data.assessments.length}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3.5 pt-0 sm:p-4 sm:pt-0 text-[11px] sm:text-xs text-slate-500">
                  Published &amp; draft tests
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="p-3.5 pb-1 sm:p-4 sm:pb-1">
                  <CardDescription className="text-xs">Pending AI Questions</CardDescription>
                  <CardTitle className="font-mono text-xl sm:text-2xl text-amber-700 tabular-nums">
                    {data.pendingAiQuestions?.length ?? 0}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3.5 pt-0 sm:p-4 sm:pt-0 text-[11px] sm:text-xs text-slate-500">
                  Awaiting verification
                </CardContent>
              </Card>
            </div>
          )}

          {(activeNav === 'overview' || activeNav === 'batches') && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Assigned Batches</CardTitle>
                  <CardDescription>
                    Scoped strictly to your college tenant and trainer batch assignments
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {data.assignments.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No batches have been assigned yet. Contact your Placement Officer to assign a
                      batch.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {data.assignments.map((a) => (
                        <div key={a.id} className="py-3">
                          <p className="text-sm font-medium text-slate-900">
                            {a.batchName} · {a.subjectArea}
                          </p>
                          <p className="text-xs text-slate-500">
                            Graduating {a.graduationYear} · {a.scheduleSummary || 'Schedule pending'}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Assigned Student Progress &amp; Daily Mission Telemetry</CardTitle>
                  <CardDescription>
                    Live XP, streaks, topic mastery, and today&apos;s mission completion across your assigned cohorts
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {data.cohortStudents.length === 0 ? (
                    <p className="text-sm text-slate-500">No students enrolled in assigned batches yet.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                            <th className="py-1.5 pr-4">Student</th>
                            <th className="py-1.5 pr-4">Roll No.</th>
                            <th className="py-1.5 pr-4 text-right">Level / XP</th>
                            <th className="py-1.5 pr-4 text-right">Streak</th>
                            <th className="py-1.5 pr-4 text-right">Lessons</th>
                            <th className="py-1.5 pr-4 text-right">Mastered</th>
                            <th className="py-1.5 text-right">Today Missions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {data.cohortStudents.map((s) => (
                            <tr key={s.userId} className="hover:bg-slate-50/70">
                              <td className="py-2 pr-4 font-medium text-slate-900">{s.fullName}</td>
                              <td className="py-2 pr-4 font-mono text-xs text-slate-600 tabular-nums">
                                {s.rollNumber}
                              </td>
                              <td className="py-2 pr-4 text-right font-mono tabular-nums text-indigo-700 whitespace-nowrap">
                                L{s.level} · {s.totalXp} XP
                              </td>
                              <td className="py-2 pr-4 text-right font-mono tabular-nums text-slate-700">
                                {s.currentDailyStreak}d
                              </td>
                              <td className="py-2 pr-4 text-right font-mono tabular-nums text-slate-700">
                                {s.lessonsCompletedCount}
                              </td>
                              <td className="py-2 pr-4 text-right font-mono tabular-nums text-emerald-700">
                                {s.masteredTopicsCount}
                              </td>
                              <td className="py-2 text-right font-mono font-semibold tabular-nums text-slate-900">
                                {s.dailyMissionPercent}%
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {(activeNav === 'overview' || activeNav === 'ai-verify') && (
            <Card>
              <CardHeader>
                <CardTitle>AI-Generated Question Verification Queue</CardTitle>
                <CardDescription>
                  Review Gemini-generated questions before promoting them into official college assessments
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!data.pendingAiQuestions || data.pendingAiQuestions.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No pending AI-generated questions in your college queue.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {data.pendingAiQuestions.map((q) => (
                      <div key={q.id} className="rounded-lg border border-slate-200 p-3.5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-indigo-700">
                            {q.topicName || q.topic} · {q.difficulty} · Generated by{' '}
                            {q.creatorName || 'Student'}
                          </span>
                          <span className="text-amber-700 font-medium">Unverified AI Draft</span>
                        </div>
                        <p className="text-sm font-medium text-slate-900">{q.prompt}</p>
                        {q.visualType && q.visualType !== 'NONE' && (
                          <VisualDiagramViewer
                            visualType={q.visualType}
                            visualData={q.visualData}
                            imageUrl={q.imageUrl}
                            imageAltText={q.imageAltText}
                            compact
                          />
                        )}
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {q.options.map((opt) => (
                            <div
                              key={opt.id}
                              className={`rounded-lg border px-3 py-2 text-xs ${
                                opt.isCorrect
                                  ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-950'
                                  : 'border-slate-200 text-slate-700'
                              }`}
                            >
                              {opt.label}. {opt.optionText} {opt.isCorrect ? '(Answer Key)' : ''}
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-slate-600">
                          <span className="font-semibold">Explanation:</span> {q.explanation}
                        </p>
                        <div className="flex items-center gap-2 pt-1">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => void handleVerifyQuestion(q.id, 'APPROVE')}
                            disabled={verifyingQuestionId === q.id}
                          >
                            <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                            Approve to Official Bank
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void handleVerifyQuestion(q.id, 'REJECT')}
                            disabled={verifyingQuestionId === q.id}
                          >
                            <XCircle className="mr-1.5 h-3.5 w-3.5" />
                            Reject Draft
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeNav === 'visual-bank' && (
            <VisualQuestionManager
              topics={data.topics ?? []}
              collegeQuestions={data.collegeQuestions ?? []}
              visualBankStats={data.visualBankStats ?? []}
              reports={data.questionReports ?? []}
              onRefresh={loadDashboard}
            />
          )}

          {(activeNav === 'overview' || activeNav === 'assessments') && (
            <Card>
              <CardHeader>
                <CardTitle>College Assessments</CardTitle>
                <CardDescription>Evaluations available to batches in your college</CardDescription>
              </CardHeader>
              <CardContent>
                {data.assessments.length === 0 ? (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-500">No assessments created yet.</p>
                    <Button type="button" size="sm" onClick={() => setActiveNav('create')}>
                      Create First Assessment
                    </Button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                          <th className="py-1.5 pr-4">Title</th>
                          <th className="py-1.5 pr-4">Type</th>
                          <th className="py-1.5 pr-4 text-right">Duration</th>
                          <th className="py-1.5 pr-4 text-right">Marks</th>
                          <th className="py-1.5">Visibility</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.assessments.map((a) => (
                          <tr key={a.id}>
                            <td className="py-2 pr-4 font-medium text-slate-900">{a.title}</td>
                            <td className="py-2 pr-4 text-slate-600">{a.assessmentType}</td>
                            <td className="py-2 pr-4 text-right font-mono tabular-nums text-slate-600">
                              {a.durationMinutes}m
                            </td>
                            <td className="py-2 pr-4 text-right font-mono tabular-nums text-slate-600">
                              {a.totalMarks}
                            </td>
                            <td className="py-2 text-xs font-medium">
                              {a.isPublished ? (
                                <span className="text-emerald-700">Published</span>
                              ) : (
                                <span className="text-slate-500">Draft</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeNav === 'create' && (
            <Card>
              <CardHeader>
                <CardTitle>Create Batch Assessment</CardTitle>
                <CardDescription>
                  Saved directly to PostgreSQL under your college tenant
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateAssessment} className="max-w-xl space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="assessTitle">Assessment Title</Label>
                    <Input
                      id="assessTitle"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Dynamic Programming & Graphs Evaluation"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="assessType">Assessment Type</Label>
                      <select
                        id="assessType"
                        value={assessmentType}
                        onChange={(e) =>
                          setAssessmentType(e.target.value as typeof assessmentType)
                        }
                        className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                      >
                        <option value="APTITUDE">Aptitude</option>
                        <option value="CODING">Coding</option>
                        <option value="TECHNICAL">Technical</option>
                        <option value="MOCK_TEST">Mock Test</option>
                        <option value="COMPANY_SPECIFIC">Company Specific</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="assessBatch">Target Batch</Label>
                      <select
                        id="assessBatch"
                        value={batchId}
                        onChange={(e) => setBatchId(e.target.value)}
                        className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                      >
                        <option value="">All College Batches</option>
                        {data.batches.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name} ({b.graduationYear})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="assessDuration">Duration (Minutes)</Label>
                      <Input
                        id="assessDuration"
                        type="number"
                        min="10"
                        max="240"
                        value={durationMinutes}
                        onChange={(e) => setDurationMinutes(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="assessMarks">Total Marks</Label>
                      <Input
                        id="assessMarks"
                        type="number"
                        min="10"
                        max="500"
                        value={totalMarks}
                        onChange={(e) => setTotalMarks(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                    />
                    Publish immediately to assigned students
                  </label>

                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'Saving...' : 'Save Assessment'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      ) : null}
    </DashboardShell>
  );
}
