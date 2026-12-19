import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Search,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input, Skeleton } from '@/src/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/src/components/ui/tabs';

export type ExplorerTab =
  | 'all'
  | 'my-learning'
  | 'bookmarks'
  | 'incorrect'
  | 'mock-tests';

interface SubjectItem {
  id: string;
  code: string;
  name: string;
  description: string;
}

interface EnrichedTopic {
  id: string;
  subjectId: string;
  slug: string;
  name: string;
  summary: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  estimatedMinutes: number;
  lessonCount: number;
  questionCount: number;
  completionPercent: number;
  masteryStatus: 'NOT_STARTED' | 'IN_PROGRESS' | 'MASTERED';
  lessonCompleted: boolean;
  questionsAttempted: number;
  questionsCorrect: number;
  bookmarked: boolean;
  unresolvedWrongCount: number;
}

interface SyllabusResponse {
  subjects: SubjectItem[];
  topics: EnrichedTopic[];
  mockTests: Array<{
    id: string;
    title: string;
    assessmentType: string;
    durationMinutes: number;
    totalMarks: number;
  }>;
  counts: {
    totalTopics: number;
    inProgressTopics: number;
    masteredTopics: number;
    bookmarkedTopics: number;
    unresolvedWrongTotal: number;
  };
}

interface AptitudeExplorerViewProps {
  onOpenTopic: (topicId: string) => void;
  onOpenRevisionCentre: () => void;
}

export function AptitudeExplorerView({
  onOpenTopic,
  onOpenRevisionCentre,
}: AptitudeExplorerViewProps) {
  const [data, setData] = useState<SyllabusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<ExplorerTab>('all');
  const [togglingTopicId, setTogglingTopicId] = useState<string | null>(null);

  const loadSyllabus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/v1/aptitude/syllabus');
      const json = (await res.json()) as SyllabusResponse & { error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to load aptitude syllabus.');
      }
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load aptitude syllabus.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSyllabus();
  }, [loadSyllabus]);

  const subjectMap = useMemo(() => {
    if (!data) return new Map<string, SubjectItem>();
    return new Map(data.subjects.map((s) => [s.id, s]));
  }, [data]);

  const filteredTopics = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();

    return data.topics.filter((t) => {
      if (selectedSubjectId !== 'ALL' && t.subjectId !== selectedSubjectId) {
        return false;
      }
      if (activeTab === 'my-learning' && t.masteryStatus === 'NOT_STARTED') {
        return false;
      }
      if (activeTab === 'bookmarks' && !t.bookmarked) {
        return false;
      }
      if (activeTab === 'incorrect' && t.unresolvedWrongCount === 0) {
        return false;
      }
      if (q) {
        const subjectName = subjectMap.get(t.subjectId)?.name.toLowerCase() ?? '';
        const matches =
          t.name.toLowerCase().includes(q) ||
          t.summary.toLowerCase().includes(q) ||
          subjectName.includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [data, selectedSubjectId, activeTab, searchQuery, subjectMap]);

  const handleToggleBookmark = async (topicId: string) => {
    setTogglingTopicId(topicId);
    try {
      const res = await authFetch('/api/v1/aptitude/bookmarks/toggle', {
        method: 'POST',
        body: JSON.stringify({ topicId }),
      });
      const json = (await res.json()) as { bookmarked?: boolean; error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to update bookmark.');
      }
      setData((prev) =>
        prev
          ? {
              ...prev,
              topics: prev.topics.map((t) =>
                t.id === topicId ? { ...t, bookmarked: Boolean(json.bookmarked) } : t,
              ),
              counts: {
                ...prev.counts,
                bookmarkedTopics: json.bookmarked
                  ? prev.counts.bookmarkedTopics + 1
                  : Math.max(0, prev.counts.bookmarkedTopics - 1),
              },
            }
          : prev,
      );
      toast.success(json.bookmarked ? 'Topic bookmarked' : 'Bookmark removed');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to toggle bookmark');
    } finally {
      setTogglingTopicId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-20 w-full" />
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Skeleton key={i} className="h-36 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Unable to load Aptitude Syllabus</CardTitle>
          <CardDescription>{error || 'Unknown error'}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" onClick={() => void loadSyllabus()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Syllabus Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Card>
          <CardHeader className="p-3.5 pb-0.5">
            <CardDescription className="text-xs">Complete Syllabus</CardDescription>
            <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
              {data.counts.totalTopics}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3.5 pb-3 pt-0 text-[11px] sm:text-xs text-slate-500">
            Across 6 subjects
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-3.5 pb-0.5">
            <CardDescription className="text-xs">Mastered</CardDescription>
            <CardTitle className="font-mono text-xl sm:text-2xl text-emerald-700 tabular-nums">
              {data.counts.masteredTopics}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3.5 pb-3 pt-0 text-[11px] sm:text-xs text-slate-500">
            Lesson + Assessment
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-3.5 pb-0.5">
            <CardDescription className="text-xs">In Progress</CardDescription>
            <CardTitle className="font-mono text-xl sm:text-2xl text-indigo-700 tabular-nums">
              {data.counts.inProgressTopics}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3.5 pb-3 pt-0 text-[11px] sm:text-xs text-slate-500">
            Active practice topics
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-3.5 pb-0.5">
            <CardDescription className="text-xs">Bookmarked</CardDescription>
            <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
              {data.counts.bookmarkedTopics}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3.5 pb-3 pt-0 text-[11px] sm:text-xs text-slate-500">
            Saved for quick review
          </CardContent>
        </Card>
        <Card className="col-span-2 sm:col-span-1">
          <CardHeader className="p-3.5 pb-0.5">
            <CardDescription className="text-xs">Wrong Answers</CardDescription>
            <CardTitle className="font-mono text-xl sm:text-2xl text-amber-700 tabular-nums">
              {data.counts.unresolvedWrongTotal}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3.5 pb-3 pt-0">
            <button
              type="button"
              onClick={onOpenRevisionCentre}
              className="text-[11px] sm:text-xs font-semibold text-indigo-700 hover:underline cursor-pointer"
            >
              Open Revision Centre
            </button>
          </CardContent>
        </Card>
      </div>

      {/* Explorer Controls: Search + Tabs + Subject Filters */}
      <Card>
        <CardContent className="space-y-3 p-3.5 sm:p-4">
          <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as ExplorerTab)} className="min-w-0">
              <TabsList className="h-auto w-full justify-start overflow-x-auto sm:w-auto">
                <TabsTrigger value="all">All ({data.counts.totalTopics})</TabsTrigger>
                <TabsTrigger value="my-learning">
                  My Learning ({data.counts.inProgressTopics + data.counts.masteredTopics})
                </TabsTrigger>
                <TabsTrigger value="bookmarks">
                  Bookmarks ({data.counts.bookmarkedTopics})
                </TabsTrigger>
                <TabsTrigger value="incorrect">Incorrect</TabsTrigger>
                <TabsTrigger value="mock-tests">
                  Mock Tests ({data.mockTests.length})
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 106 topics..."
                  className="h-9 pl-9 text-xs sm:text-sm"
                  aria-label="Search aptitude syllabus"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onOpenRevisionCentre}
                className="h-9 whitespace-nowrap shrink-0"
              >
                Revision Centre
              </Button>
            </div>
          </div>

          {activeTab !== 'mock-tests' && (
            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setSelectedSubjectId('ALL')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  selectedSubjectId === 'ALL'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                All Subjects ({data.topics.length})
              </button>
              {data.subjects.map((sub) => {
                const subCount = data.topics.filter((t) => t.subjectId === sub.id).length;
                const active = selectedSubjectId === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSelectedSubjectId(sub.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {sub.name} ({subCount})
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Mock Tests View vs Syllabus Grid */}
      {activeTab === 'mock-tests' ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-indigo-600" />
              <span>College Mock Tests &amp; Topic Assessments</span>
            </CardTitle>
            <CardDescription>
              Published college-wide tests plus timed topic assessments inside every topic lesson
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.mockTests.length === 0 ? (
              <p className="text-sm text-slate-500">
                No college-wide mock tests published yet. You can run timed assessments inside any of the 106 aptitude topics!
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.mockTests.map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{m.title}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {m.assessmentType} · {m.durationMinutes} min · {m.totalMarks} marks
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setActiveTab('all');
                        toast.info('Open any topic below and switch to Timed Practice & Assessment.');
                      }}
                    >
                      Launch Topic Drill
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : filteredTopics.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              No topics match your current filter criteria.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => {
                setSearchQuery('');
                setSelectedSubjectId('ALL');
                setActiveTab('all');
              }}
            >
              Reset Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {filteredTopics.map((topic) => {
            const subject = subjectMap.get(topic.subjectId);
            return (
              <Card key={topic.id} className="flex flex-col justify-between">
                <CardHeader className="p-3.5 pb-2.5 sm:p-4 sm:pb-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-[11px] sm:text-xs font-medium text-indigo-700">
                      {subject?.name} · {topic.difficulty}
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleToggleBookmark(topic.id)}
                      disabled={togglingTopicId === topic.id}
                      aria-label={topic.bookmarked ? 'Remove bookmark' : 'Bookmark topic'}
                      className={`shrink-0 rounded-md p-1 transition-colors cursor-pointer ${
                        topic.bookmarked
                          ? 'text-indigo-600 hover:bg-indigo-50'
                          : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                      }`}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={topic.bookmarked ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>
                  <CardTitle className="mt-1 text-sm sm:text-[15px] leading-snug">
                    {topic.name}
                  </CardTitle>
                  <CardDescription className="line-clamp-2 text-xs">
                    {topic.summary}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3 p-3.5 pt-0 sm:p-4 sm:pt-0">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span
                        className={`font-medium ${
                          topic.masteryStatus === 'MASTERED'
                            ? 'text-emerald-700'
                            : topic.masteryStatus === 'IN_PROGRESS'
                              ? 'text-indigo-700'
                              : 'text-slate-500'
                        }`}
                      >
                        {topic.masteryStatus === 'MASTERED'
                          ? 'Mastered'
                          : topic.masteryStatus === 'IN_PROGRESS'
                            ? 'In Progress'
                            : 'Not Started'}
                      </span>
                      <span className="font-mono font-semibold text-slate-700">
                        {topic.completionPercent}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full transition-all duration-300 ${
                          topic.masteryStatus === 'MASTERED' ? 'bg-emerald-600' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${topic.completionPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 tabular-nums">
                    <span>
                      {topic.lessonCount} lesson · {topic.questionCount} Qs ·{' '}
                      {topic.estimatedMinutes}m
                    </span>
                    {topic.unresolvedWrongCount > 0 && (
                      <span className="font-medium text-amber-700">
                        {topic.unresolvedWrongCount} missed
                      </span>
                    )}
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant={topic.masteryStatus === 'MASTERED' ? 'outline' : 'default'}
                    onClick={() => onOpenTopic(topic.id)}
                    className="w-full"
                  >
                    {topic.lessonCompleted ? (
                      <>
                        <CheckCircle2 className="mr-1.5 h-4 w-4" />
                        Review &amp; Practice
                      </>
                    ) : (
                      <>
                        <BookOpen className="mr-1.5 h-4 w-4" />
                        Open Lesson
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
