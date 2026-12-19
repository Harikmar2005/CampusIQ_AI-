import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, Pencil, Save, ShieldCheck, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { VisualDiagramViewer } from '@/src/components/visual/VisualDiagramViewer';
import type {
  QuestionVerificationStatus,
  QuestionVisualType,
  VisualDiagramSpec,
  VisualGeneratorType,
} from '@/src/lib/visualDiagrams/types';

export interface TrainerTopicOption {
  id: string;
  slug: string;
  name: string;
  subjectCode: string;
  subjectName: string;
}

export interface TrainerQuestionRecord {
  id: string;
  aptitudeTopicId: string | null;
  topic: string;
  topicName: string | null;
  subtopicTag: string | null;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  prompt: string;
  explanation: string;
  visualType: QuestionVisualType;
  visualData: VisualDiagramSpec | null;
  imageUrl: string | null;
  imageAltText: string | null;
  visualVersion: number;
  sourceType: string;
  isVerified: boolean;
  verificationStatus: QuestionVerificationStatus;
  options: Array<{ id: string; label: string; optionText: string; isCorrect: boolean }>;
}

export interface VisualBankStat {
  subjectName: string;
  visualCount: number;
  publishedVisualCount: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
}

export interface StudentQuestionReportItem {
  id: string;
  questionId: string;
  questionPrompt: string;
  topic: string;
  reason: string;
  details: string | null;
  status: 'OPEN' | 'REVIEWED' | 'RESOLVED' | 'DISMISSED';
  reporterName: string;
  createdAt: string;
}

interface VisualQuestionManagerProps {
  topics: TrainerTopicOption[];
  collegeQuestions: TrainerQuestionRecord[];
  visualBankStats: VisualBankStat[];
  reports: StudentQuestionReportItem[];
  onRefresh: () => Promise<void>;
}

const TEMPLATES: Record<VisualGeneratorType, VisualDiagramSpec> = {
  SHAPE_SERIES: {
    generator: 'SHAPE_SERIES',
    mode: 'series',
    title: 'Sample Figure Series',
    columns: 5,
    cells: [
      { label: 'F1', shape: 'arrow', rotation: 0, fill: 'accent' },
      { label: 'F2', shape: 'arrow', rotation: 90, fill: 'accent' },
      { label: 'F3', shape: 'arrow', rotation: 180, fill: 'accent' },
      { label: 'F4', shape: 'arrow', rotation: 270, fill: 'accent' },
      { label: 'F5', shape: 'arrow', isMissing: true },
    ],
  },
  TRANSFORM_VIEW: {
    generator: 'TRANSFORM_VIEW',
    mode: 'mirror_vertical',
    title: 'Mirror Image Preview',
    glyph: '3:40',
    sourceLabel: 'Real Time',
    interactive: true,
    elements: [{ shape: 'circle', x: 50, y: 50, size: 96, fill: 'outline' }],
  },
  PAPER_FOLD_CUT: {
    generator: 'PAPER_FOLD_CUT',
    title: 'Fold & Punch Preview',
    folds: ['right_to_left', 'bottom_to_top'],
    punches: [{ shape: 'circle', x: 30, y: 30, r: 7 }],
    interactive: true,
  },
  EMBEDDED_COUNT: {
    generator: 'EMBEDDED_COUNT',
    mode: 'triangle_subdivide',
    title: 'Subdivided Triangle Count',
    levels: 2,
    verticalSplits: 2,
  },
  CUBE_NET_DICE: {
    generator: 'CUBE_NET_DICE',
    mode: 'dice_views',
    title: 'Two-View Dice Deduction',
    views: [
      { label: 'View 1', top: '1', front: '2', right: '3' },
      { label: 'View 2', top: '1', front: '4', right: '5' },
    ],
  },
  DATA_TABLE: {
    generator: 'DATA_TABLE',
    title: 'Department Summary Table',
    headers: ['Dept', 'Appeared', 'Placed'],
    rows: [
      ['CSE', 120, 108],
      ['ECE', 100, 82],
    ],
  },
  BAR_CHART: {
    generator: 'BAR_CHART',
    title: 'Quarterly Revenue (₹ Cr)',
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],
    series: [{ name: 'Revenue', values: [40, 55, 48, 70], colorKey: 'primary' }],
  },
  LINE_CHART: {
    generator: 'LINE_CHART',
    title: 'Monthly Growth Trend',
    categories: ['Jan', 'Feb', 'Mar', 'Apr'],
    series: [{ name: 'Users', values: [120, 150, 165, 210], colorKey: 'primary' }],
  },
  PIE_CHART: {
    generator: 'PIE_CHART',
    title: 'Expense Split',
    slices: [
      { label: 'R&D', value: 40, display: '40%' },
      { label: 'Ops', value: 35, display: '35%' },
      { label: 'Sales', value: 25, display: '25%' },
    ],
  },
  HISTOGRAM: {
    generator: 'HISTOGRAM',
    title: 'Score Distribution',
    bins: [
      { range: '0-20', frequency: 5 },
      { range: '20-40', frequency: 12 },
      { range: '40-60', frequency: 18 },
      { range: '60-80', frequency: 9 },
    ],
  },
  MIXED_CHART: {
    generator: 'MIXED_CHART',
    title: 'Revenue vs Margin',
    barLabel: 'Revenue',
    lineLabel: 'Margin %',
    categories: ['Q1', 'Q2', 'Q3'],
    barValues: [100, 140, 180],
    lineValues: [12, 16, 14],
  },
  SEATING_DIAGRAM: {
    generator: 'SEATING_DIAGRAM',
    mode: 'circular',
    title: 'Circular Seating',
    facing: 'center',
    seats: ['A', 'B', 'C', 'D', 'E', 'F'].map((label, i) => ({ label, highlight: i === 0 })),
  },
  BLOOD_TREE: {
    generator: 'BLOOD_TREE',
    title: 'Blood Relation Tree',
    nodes: [
      { id: 'a', label: 'A', gender: 'M', gen: 0, col: 1, highlight: true },
      { id: 'b', label: 'B', gender: 'F', gen: 1, col: 1 },
    ],
    edges: [{ from: 'a', to: 'b', relation: 'parent' }],
  },
  DIRECTION_MAP: {
    generator: 'DIRECTION_MAP',
    title: 'Route Displacement Map',
    showDisplacement: true,
    points: [
      { x: 0, y: 0, label: 'S' },
      { x: 0, y: 4, label: 'Turn' },
      { x: 3, y: 4, label: 'E' },
    ],
    segmentLabels: ['4 km N', '3 km E'],
  },
  VENN_DIAGRAM: {
    generator: 'VENN_DIAGRAM',
    mode: 'two_set',
    title: 'Course Enrollment Venn',
    universeTotal: 100,
    outside: 10,
    sets: ['Java', 'Python'],
    regions: { aOnly: 35, ab: 25, bOnly: 30 },
  },
  RANKING_LINE: {
    generator: 'RANKING_LINE',
    title: 'Linear Ranking Line',
    markers: [{ pos: 50, label: 'Riya', sublabel: '10th L / 15th R', highlight: true }],
  },
  GEOMETRY_FIGURE: {
    generator: 'GEOMETRY_FIGURE',
    mode: 'right_triangle',
    title: 'Right Triangle Figure',
    labels: { base: 'b = 6', height: 'h = 8', hyp: 'c = ?' },
  },
  PROBABILITY_TREE: {
    generator: 'PROBABILITY_TREE',
    title: 'Probability Tree',
    rootLabel: 'Bag',
    branches: [
      { label: 'Red', prob: '2/5', children: [{ label: 'R,R', prob: '2/5', highlight: true }] },
      { label: 'Blue', prob: '3/5', children: [{ label: 'B,R', prob: '2/5' }] },
    ],
  },
  FLOW_NETWORK: {
    generator: 'FLOW_NETWORK',
    mode: 'work_timeline',
    title: 'Work Flow Network',
    nodes: [
      { id: 'a', label: 'Worker A', sublabel: '10 days', level: 0, row: 0, tone: 'accent' },
      { id: 'b', label: 'Done', level: 1, row: 0, tone: 'positive' },
    ],
    edges: [{ from: 'a', to: 'b', label: '1/10 / day' }],
  },
};

export function VisualQuestionManager({
  topics,
  collegeQuestions,
  visualBankStats,
  reports,
  onRefresh,
}: VisualQuestionManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [topicId, setTopicId] = useState(topics[0]?.id ?? '');
  const [subtopicTag, setSubtopicTag] = useState('Visual Reasoning');
  const [difficulty, setDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
  const [visualType, setVisualType] = useState<QuestionVisualType>('SVG_GENERATOR');
  const [templateKey, setTemplateKey] = useState<VisualGeneratorType>('BAR_CHART');
  const [visualJson, setVisualJson] = useState<string>(JSON.stringify(TEMPLATES.BAR_CHART, null, 2));
  const [imageUrl, setImageUrl] = useState('');
  const [imageAltText, setImageAltText] = useState('Bar chart displaying quarterly revenue across Q1 through Q4');
  const [prompt, setPrompt] = useState('');
  const [explanation, setExplanation] = useState('');
  const [options, setOptions] = useState([
    { label: 'A' as const, text: '', isCorrect: true },
    { label: 'B' as const, text: '', isCorrect: false },
    { label: 'C' as const, text: '', isCorrect: false },
    { label: 'D' as const, text: '', isCorrect: false },
  ]);
  const [publishStatus, setPublishStatus] = useState<'DRAFT' | 'AUTO_VALIDATED' | 'TRAINER_REVIEWED' | 'PUBLISHED'>('PUBLISHED');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [validationOk, setValidationOk] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const parsedPreviewSpec = useMemo<VisualDiagramSpec | null>(() => {
    if (visualType !== 'SVG_GENERATOR') return null;
    try {
      const obj = JSON.parse(visualJson) as VisualDiagramSpec;
      return obj && typeof obj === 'object' && 'generator' in obj ? obj : null;
    } catch {
      return null;
    }
  }, [visualType, visualJson]);

  const handleSelectTemplate = (gen: VisualGeneratorType) => {
    setTemplateKey(gen);
    setVisualJson(JSON.stringify(TEMPLATES[gen], null, 2));
    setValidationErrors([]);
    setValidationOk(null);
  };

  const handleLoadForEdit = (q: TrainerQuestionRecord) => {
    setEditingId(q.id);
    if (q.aptitudeTopicId) setTopicId(q.aptitudeTopicId);
    setSubtopicTag(q.subtopicTag ?? q.topic);
    setDifficulty(q.difficulty);
    setVisualType(q.visualType);
    if (q.visualData) {
      setTemplateKey(q.visualData.generator);
      setVisualJson(JSON.stringify(q.visualData, null, 2));
    }
    setImageUrl(q.imageUrl ?? '');
    setImageAltText(q.imageAltText ?? '');
    setPrompt(q.prompt);
    setExplanation(q.explanation);
    setOptions(
      (['A', 'B', 'C', 'D'] as const).map((lbl, idx) => {
        const match = q.options.find((o) => o.label === lbl) ?? q.options[idx];
        return { label: lbl, text: match?.optionText ?? '', isCorrect: Boolean(match?.isCorrect) };
      }),
    );
    setPublishStatus(
      q.verificationStatus === 'REJECTED' ? 'DRAFT' : q.verificationStatus,
    );
    toast.info('Loaded question into editor');
  };

  const resetForm = () => {
    setEditingId(null);
    setPrompt('');
    setExplanation('');
    setOptions([
      { label: 'A', text: '', isCorrect: true },
      { label: 'B', text: '', isCorrect: false },
      { label: 'C', text: '', isCorrect: false },
      { label: 'D', text: '', isCorrect: false },
    ]);
    setValidationErrors([]);
    setValidationOk(null);
  };

  const buildPayload = () => {
    let parsedVisualData: VisualDiagramSpec | null = null;
    if (visualType === 'SVG_GENERATOR') {
      parsedVisualData = JSON.parse(visualJson) as VisualDiagramSpec;
    }
    return {
      topicId,
      subtopicTag,
      difficulty,
      prompt,
      explanation,
      visualType,
      visualData: parsedVisualData,
      imageUrl: visualType === 'IMAGE_ASSET' ? imageUrl.trim() : null,
      imageAltText: imageAltText.trim(),
      publishStatus,
      options,
    };
  };

  const handleValidatePreview = async () => {
    setValidationErrors([]);
    setValidationOk(null);
    try {
      const payload = buildPayload();
      const res = await authFetch('/api/v1/trainer/questions/validate-preview', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        valid?: boolean;
        errors?: string[];
        svgByteLength?: number | null;
        error?: { message: string };
      };
      if (!res.ok) {
        setValidationErrors([json.error?.message || 'Validation endpoint failed']);
        return;
      }
      if (json.valid) {
        setValidationOk(
          `Passed automated 10-point check${json.svgByteLength ? ` (SVG ${json.svgByteLength} bytes)` : ''}.`,
        );
      } else {
        setValidationErrors(json.errors ?? ['Validation failed']);
      }
    } catch (err) {
      setValidationErrors([err instanceof Error ? err.message : 'Invalid diagram JSON']);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setValidationErrors([]);
    try {
      const payload = buildPayload();
      const url = editingId ? `/api/v1/trainer/questions/${editingId}` : '/api/v1/trainer/questions';
      const res = await authFetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { error?: { message: string; details?: string[] } };
      if (!res.ok) {
        setValidationErrors(json.error?.details ?? [json.error?.message || 'Save failed']);
        return;
      }
      toast.success(editingId ? 'Question updated' : 'Visual question saved');
      resetForm();
      await onRefresh();
    } catch (err) {
      setValidationErrors([err instanceof Error ? err.message : 'Invalid diagram JSON']);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateReport = async (reportId: string, status: 'RESOLVED' | 'DISMISSED') => {
    try {
      const res = await authFetch(`/api/v1/trainer/reports/${reportId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Unable to update report');
      toast.success(`Report marked ${status.toLowerCase()}`);
      await onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update report');
    }
  };

  const totalVisual = visualBankStats.reduce((a, b) => a + Number(b.visualCount), 0);
  const totalPublished = visualBankStats.reduce((a, b) => a + Number(b.publishedVisualCount), 0);

  return (
    <div className="space-y-4">
      {/* Live Visual Bank Coverage Summary */}
      <Card>
        <CardHeader className="p-4 pb-2.5">
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
            <span>Visual Aptitude Bank Coverage ({totalPublished} published / {totalVisual} visual total)</span>
          </CardTitle>
          <CardDescription>Live PostgreSQL counts across subjects (global + your college tenant)</CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-1.5 pr-4">Subject</th>
                  <th className="py-1.5 pr-3 text-right">Published</th>
                  <th className="py-1.5 pr-3 text-right">Easy</th>
                  <th className="py-1.5 pr-3 text-right">Medium</th>
                  <th className="py-1.5 text-right">Hard</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visualBankStats.map((s) => (
                  <tr key={s.subjectName}>
                    <td className="py-1.5 pr-4 font-medium text-slate-900">{s.subjectName}</td>
                    <td className="py-1.5 pr-3 text-right font-mono font-semibold text-indigo-700 tabular-nums">{s.publishedVisualCount}</td>
                    <td className="py-1.5 pr-3 text-right font-mono text-emerald-700 tabular-nums">{s.easyCount}</td>
                    <td className="py-1.5 pr-3 text-right font-mono text-amber-700 tabular-nums">{s.mediumCount}</td>
                    <td className="py-1.5 text-right font-mono text-rose-700 tabular-nums">{s.hardCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Create / Edit Visual Question Studio */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader className="p-4 pb-2.5">
            <CardTitle className="text-base">
              {editingId ? 'Edit College Question' : 'Create Visual Aptitude Question'}
            </CardTitle>
            <CardDescription>
              Author structured SVG diagrams or link verified HTTPS diagram assets with instant validation
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="space-y-1">
                  <Label htmlFor="vqTopic" className="text-xs">Topic</Label>
                  <select
                    id="vqTopic"
                    value={topicId}
                    onChange={(e) => setTopicId(e.target.value)}
                    className="flex h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900"
                  >
                    {topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.subjectName}: {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="vqSubtopic" className="text-xs">Subtopic Label</Label>
                  <Input id="vqSubtopic" value={subtopicTag} onChange={(e) => setSubtopicTag(e.target.value)} className="h-9 text-xs" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="vqDiff" className="text-xs">Difficulty</Label>
                  <select
                    id="vqDiff"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as 'EASY' | 'MEDIUM' | 'HARD')}
                    className="flex h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900"
                  >
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="space-y-1">
                  <Label htmlFor="vqVisualType" className="text-xs">Visual Source</Label>
                  <select
                    id="vqVisualType"
                    value={visualType}
                    onChange={(e) => setVisualType(e.target.value as QuestionVisualType)}
                    className="flex h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900"
                  >
                    <option value="SVG_GENERATOR">SVG Generator Template</option>
                    <option value="IMAGE_ASSET">External HTTPS / Asset URL</option>
                    <option value="NONE">Text Only</option>
                  </select>
                </div>
                {visualType === 'SVG_GENERATOR' && (
                  <div className="space-y-1">
                    <Label htmlFor="vqTemplate" className="text-xs">Diagram Template</Label>
                    <select
                      id="vqTemplate"
                      value={templateKey}
                      onChange={(e) => handleSelectTemplate(e.target.value as VisualGeneratorType)}
                      className="flex h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900"
                    >
                      {(Object.keys(TEMPLATES) as VisualGeneratorType[]).map((k) => (
                        <option key={k} value={k}>{k}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="space-y-1">
                  <Label htmlFor="vqStatus" className="text-xs">Workflow Status</Label>
                  <select
                    id="vqStatus"
                    value={publishStatus}
                    onChange={(e) => setPublishStatus(e.target.value as typeof publishStatus)}
                    className="flex h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900"
                  >
                    <option value="PUBLISHED">Publish Now</option>
                    <option value="TRAINER_REVIEWED">Trainer Reviewed</option>
                    <option value="AUTO_VALIDATED">Auto-Validated Draft</option>
                    <option value="DRAFT">Draft</option>
                  </select>
                </div>
              </div>

              {visualType === 'SVG_GENERATOR' && (
                <div className="space-y-1">
                  <Label htmlFor="vqJson" className="text-xs">Structured Diagram Payload (JSON)</Label>
                  <textarea
                    id="vqJson"
                    rows={6}
                    value={visualJson}
                    onChange={(e) => setVisualJson(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px] text-slate-900"
                  />
                </div>
              )}

              {visualType === 'IMAGE_ASSET' && (
                <div className="space-y-1">
                  <Label htmlFor="vqImgUrl" className="text-xs">Image URL (https:// or /assets/)</Label>
                  <Input id="vqImgUrl" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." className="h-9 text-xs" />
                </div>
              )}

              {visualType !== 'NONE' && (
                <div className="space-y-1">
                  <Label htmlFor="vqAlt" className="text-xs">Accessible Alt Description</Label>
                  <Input id="vqAlt" value={imageAltText} onChange={(e) => setImageAltText(e.target.value)} className="h-9 text-xs" required />
                </div>
              )}

              <div className="space-y-1">
                <Label htmlFor="vqPrompt" className="text-xs">Question Prompt</Label>
                <textarea
                  id="vqPrompt"
                  rows={2}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {options.map((opt, idx) => (
                  <div key={opt.label} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2">
                    <input
                      type="radio"
                      name="vqCorrect"
                      checked={opt.isCorrect}
                      onChange={() =>
                        setOptions((prev) => prev.map((o, i) => ({ ...o, isCorrect: i === idx })))
                      }
                      aria-label={`Mark option ${opt.label} as correct`}
                      className="h-3.5 w-3.5 text-indigo-600"
                    />
                    <span className="font-mono text-xs font-bold text-indigo-700">{opt.label}</span>
                    <Input
                      value={opt.text}
                      onChange={(e) =>
                        setOptions((prev) => prev.map((o, i) => (i === idx ? { ...o, text: e.target.value } : o)))
                      }
                      placeholder={`Option ${opt.label}`}
                      required
                      className="h-7 border-0 px-1 text-xs shadow-none focus-visible:ring-0"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-1">
                <Label htmlFor="vqExp" className="text-xs">Worked Explanation (min 25 chars)</Label>
                <textarea
                  id="vqExp"
                  rows={2}
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-900"
                />
              </div>

              {validationErrors.length > 0 && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-900">
                  {validationErrors.map((err, i) => <p key={i}>• {err}</p>)}
                </div>
              )}
              {validationOk && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-900">
                  {validationOk}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button type="button" size="sm" variant="outline" onClick={() => void handleValidatePreview()}>
                  <Eye className="mr-1.5 h-3.5 w-3.5" />
                  Validate Check
                </Button>
                <Button type="submit" size="sm" disabled={saving}>
                  <Save className="mr-1.5 h-3.5 w-3.5" />
                  {saving ? 'Saving...' : editingId ? 'Update Question' : 'Save Question'}
                </Button>
                {editingId && (
                  <Button type="button" size="sm" variant="outline" onClick={resetForm}>
                    Cancel Edit
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Live Diagram Preview */}
        <Card className="xl:col-span-5">
          <CardHeader className="p-4 pb-2.5">
            <CardTitle className="text-base">Live Diagram Preview</CardTitle>
            <CardDescription>Matches student rendering including zoom, theme, and mobile inspect</CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-3">
            {visualType === 'SVG_GENERATOR' && parsedPreviewSpec ? (
              <VisualDiagramViewer
                visualType="SVG_GENERATOR"
                visualData={parsedPreviewSpec}
                imageAltText={imageAltText}
              />
            ) : visualType === 'IMAGE_ASSET' && imageUrl ? (
              <VisualDiagramViewer
                visualType="IMAGE_ASSET"
                imageUrl={imageUrl}
                imageAltText={imageAltText}
              />
            ) : (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-xs text-slate-500">
                {visualType === 'SVG_GENERATOR' ? 'Fix JSON syntax to preview diagram.' : 'No visual figure attached.'}
              </div>
            )}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 space-y-1">
              <p className="font-semibold text-slate-800">Quality Checklist</p>
              <p>• One unambiguous question and 4 distinct options</p>
              <p>• Diagram labels and units match question statement</p>
              <p>• Accessible alt text describes key figures and values</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Student Reports Queue */}
      <Card>
        <CardHeader className="p-4 pb-2.5">
          <CardTitle className="text-base">Student-Reported Questions ({reports.length})</CardTitle>
          <CardDescription>Issues flagged by students inside your college tenant</CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          {reports.length === 0 ? (
            <p className="text-xs text-slate-500">No open student question reports right now.</p>
          ) : (
            <div className="space-y-2.5">
              {reports.map((r) => (
                <div key={r.id} className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 p-3 sm:flex-row sm:items-center">
                  <div className="min-w-0 space-y-0.5 text-xs">
                    <p className="font-semibold text-slate-900 truncate">{r.topic} · {r.reason.replace(/_/g, ' ')} · {r.status}</p>
                    <p className="text-slate-600 truncate">{r.questionPrompt}</p>
                    {r.details && <p className="text-slate-500">Note from {r.reporterName}: {r.details}</p>}
                  </div>
                  {r.status === 'OPEN' && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button type="button" size="sm" variant="outline" onClick={() => void handleUpdateReport(r.id, 'RESOLVED')}>
                        <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                        Resolve
                      </Button>
                      <Button type="button" size="sm" variant="outline" onClick={() => void handleUpdateReport(r.id, 'DISMISSED')}>
                        <XCircle className="mr-1 h-3.5 w-3.5" />
                        Dismiss
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* College Authored Questions List */}
      <Card>
        <CardHeader className="p-4 pb-2.5">
          <CardTitle className="text-base">College Questions ({collegeQuestions.length})</CardTitle>
          <CardDescription>Click Edit to modify diagram payloads, options, or publish status</CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          {collegeQuestions.length === 0 ? (
            <p className="text-xs text-slate-500">No college-owned questions authored yet. Use the studio above to create one.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {collegeQuestions.map((q) => (
                <div key={q.id} className="flex flex-col justify-between gap-2 py-2.5 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900">{q.prompt}</p>
                    <p className="text-[11px] text-slate-500">
                      {q.topicName || q.topic} · {q.difficulty} · {q.visualType} · {q.verificationStatus} · v{q.visualVersion}
                    </p>
                  </div>
                  <Button type="button" size="sm" variant="outline" onClick={() => handleLoadForEdit(q)} className="shrink-0">
                    <Pencil className="mr-1 h-3 w-3" />
                    Edit
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
