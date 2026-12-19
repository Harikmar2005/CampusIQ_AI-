import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Briefcase, Building2, LayoutDashboard, PlusCircle, Users } from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { DashboardShell, type NavItem } from '@/src/components/layout/DashboardShell';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input, Label, Skeleton } from '@/src/components/ui/input';

interface PlacementDashboardData {
  college: {
    name: string;
    code: string;
    city: string;
    state: string;
  } | null;
  metrics: {
    studentCount: number;
    departmentCount: number;
    batchCount: number;
    assessmentCount: number;
    activeDriveCount: number;
    applicationCount: number;
  };
  aptitudeAnalytics?: {
    avgMasteryPercent: number;
    masteredTopicsTotal: number;
    lessonsCompletedTotal: number;
    dailyMissionCompletionRate: number;
    activeStreakStudents: number;
    totalCollegeXp: number;
    topLearners: Array<{
      studentId: string;
      fullName: string;
      totalXp: number;
      weeklyXp: number;
      level: number;
      missionsCompletedTotal: number;
    }>;
  };
  departments: Array<{
    id: string;
    name: string;
    code: string;
    hodName: string | null;
  }>;
  batches: Array<{
    id: string;
    name: string;
    graduationYear: number;
    section: string | null;
  }>;
  drives: Array<{
    id: string;
    roleTitle: string;
    ctcPackage: string;
    location: string;
    minCgpa: string;
    maxBacklogs: number;
    eligibleGraduationYear: number;
    status: string;
    applicationDeadline: string;
    companyName: string;
  }>;
  companies: Array<{
    id: string;
    name: string;
    industry: string;
  }>;
  studentRoster: Array<{
    id: string;
    fullName: string;
    email: string;
    rollNumber: string;
    cgpa: string;
    activeBacklogs: number;
    readinessScore: number;
  }>;
}

const navItems: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'drives', label: 'Placement Drives', icon: Briefcase },
  { id: 'students', label: 'Student Roster', icon: Users },
  { id: 'structure', label: 'Departments & Batches', icon: Building2 },
  { id: 'launch-drive', label: 'Launch Drive', icon: PlusCircle },
];

export function PlacementDashboard() {
  const [activeNav, setActiveNav] = useState('overview');
  const [data, setData] = useState<PlacementDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Launch Drive form
  const [companyId, setCompanyId] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [ctcPackage, setCtcPackage] = useState('12.0 LPA');
  const [location, setLocation] = useState('Bengaluru');
  const [minCgpa, setMinCgpa] = useState('7.00');
  const [maxBacklogs, setMaxBacklogs] = useState('0');
  const [gradYear, setGradYear] = useState('2027');
  const [submitting, setSubmitting] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/v1/placement/dashboard');
      const json = (await res.json()) as PlacementDashboardData & { error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to load placement office workspace.');
      }
      setData(json);
      if (json.companies?.length > 0 && !companyId) {
        setCompanyId(json.companies[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load placement workspace.');
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const filteredRoster = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return data.studentRoster;
    return data.studentRoster.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q),
    );
  }, [data, searchQuery]);

  const handleLaunchDrive = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const deadline = new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString();
      const res = await authFetch('/api/v1/placement/drives', {
        method: 'POST',
        body: JSON.stringify({
          companyId,
          roleTitle,
          ctcPackage,
          location,
          minCgpa: Number(minCgpa),
          maxBacklogs: Number(maxBacklogs),
          eligibleGraduationYear: Number(gradYear),
          applicationDeadline: deadline,
        }),
      });
      const json = (await res.json()) as { error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Failed to launch placement drive.');
      }
      toast.success('Placement drive published to college students');
      setRoleTitle('');
      setActiveNav('drives');
      await loadDashboard();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to launch placement drive');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell
      roleLabel="Placement Cell"
      navItems={navItems}
      activeNavId={activeNav}
      onSelectNav={setActiveNav}
      primaryAction={
        <Button type="button" size="sm" onClick={() => setActiveNav('launch-drive')}>
          Launch Drive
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
            <CardTitle>Unable to load Placement Cell Dashboard</CardTitle>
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
              {data.college?.name} · {data.college?.code}
            </p>
            <h1 className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Campus Placement &amp; Recruitment Operations
            </h1>
          </div>

          {activeNav === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Card>
                  <CardHeader className="p-3.5 pb-1 sm:p-4 sm:pb-1">
                    <CardDescription className="text-xs">Registered Students</CardDescription>
                    <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
                      {data.metrics.studentCount}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3.5 pt-0 sm:p-4 sm:pt-0 text-[11px] sm:text-xs text-slate-500">
                    Across {data.metrics.batchCount} active batches
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="p-3.5 pb-1 sm:p-4 sm:pb-1">
                    <CardDescription className="text-xs">Open Drives</CardDescription>
                    <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
                      {data.metrics.activeDriveCount}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3.5 pt-0 sm:p-4 sm:pt-0 text-[11px] sm:text-xs text-slate-500">
                    Accepting eligible applications
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="p-3.5 pb-1 sm:p-4 sm:pb-1">
                    <CardDescription className="text-xs">Drive Applications</CardDescription>
                    <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
                      {data.metrics.applicationCount}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3.5 pt-0 sm:p-4 sm:pt-0 text-[11px] sm:text-xs text-slate-500">
                    Total verified submissions
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="p-3.5 pb-1 sm:p-4 sm:pb-1">
                    <CardDescription className="text-xs">College Assessments</CardDescription>
                    <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
                      {data.metrics.assessmentCount}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3.5 pt-0 sm:p-4 sm:pt-0 text-[11px] sm:text-xs text-slate-500">
                    Active cohort evaluations
                  </CardContent>
                </Card>
              </div>

              {data.aptitudeAnalytics && (
                <Card>
                  <CardHeader>
                    <CardTitle>College Aptitude &amp; Daily Mission Analytics</CardTitle>
                    <CardDescription>
                      Tenant-wide learning momentum, daily mission completion, and top performers
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                      <div className="rounded-lg border border-slate-200 p-3">
                        <p className="text-xs text-slate-500">Avg Topic Mastery</p>
                        <p className="mt-0.5 font-mono text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                          {data.aptitudeAnalytics.avgMasteryPercent}%
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200 p-3">
                        <p className="text-xs text-slate-500">Missions Today</p>
                        <p className="mt-0.5 font-mono text-lg sm:text-xl font-bold text-indigo-700 tabular-nums">
                          {data.aptitudeAnalytics.dailyMissionCompletionRate}%
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200 p-3">
                        <p className="text-xs text-slate-500">Active Streaks</p>
                        <p className="mt-0.5 font-mono text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                          {data.aptitudeAnalytics.activeStreakStudents}
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200 p-3">
                        <p className="text-xs text-slate-500">Topics Mastered</p>
                        <p className="mt-0.5 font-mono text-lg sm:text-xl font-bold text-emerald-700 tabular-nums">
                          {data.aptitudeAnalytics.masteredTopicsTotal}
                        </p>
                      </div>
                      <div className="col-span-2 sm:col-span-1 rounded-lg border border-slate-200 p-3">
                        <p className="text-xs text-slate-500">Total College XP</p>
                        <p className="mt-0.5 font-mono text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                          {data.aptitudeAnalytics.totalCollegeXp}
                        </p>
                      </div>
                    </div>

                    {data.aptitudeAnalytics.topLearners.length > 0 && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead>
                            <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                              <th className="py-2 pr-4">Top Weekly Learners</th>
                              <th className="py-2 pr-4 text-right">Level</th>
                              <th className="py-2 pr-4 text-right">Missions</th>
                              <th className="py-2 pr-4 text-right">Weekly XP</th>
                              <th className="py-2 text-right">Total XP</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {data.aptitudeAnalytics.topLearners.map((learner) => (
                              <tr key={learner.studentId}>
                                <td className="py-2.5 pr-4 font-medium text-slate-900">
                                  {learner.fullName}
                                </td>
                                <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-slate-600">
                                  {learner.level}
                                </td>
                                <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-slate-600">
                                  {learner.missionsCompletedTotal}
                                </td>
                                <td className="py-2.5 pr-4 text-right font-mono font-semibold tabular-nums text-indigo-700">
                                  {learner.weeklyXp} XP
                                </td>
                                <td className="py-2.5 text-right font-mono tabular-nums text-slate-700">
                                  {learner.totalXp} XP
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
            </div>
          )}

          {(activeNav === 'overview' || activeNav === 'drives') && (
            <Card>
              <CardHeader>
                <CardTitle>Campus Recruitment Drives</CardTitle>
                <CardDescription>Tenant-isolated drives managed by your college</CardDescription>
              </CardHeader>
              <CardContent>
                {data.drives.length === 0 ? (
                  <p className="text-sm text-slate-500">No placement drives launched yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                          <th className="py-1.5 pr-4">Company &amp; Role</th>
                          <th className="py-1.5 pr-4">Location</th>
                          <th className="py-1.5 pr-4 text-right">CTC</th>
                          <th className="py-1.5 pr-4 text-right">Min CGPA</th>
                          <th className="py-1.5 pr-4 text-right">Batch</th>
                          <th className="py-1.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.drives.map((d) => (
                          <tr key={d.id}>
                            <td className="py-2 pr-4">
                              <p className="font-medium text-slate-900">{d.companyName}</p>
                              <p className="text-xs text-slate-500">{d.roleTitle}</p>
                            </td>
                            <td className="py-2 pr-4 text-slate-600">{d.location}</td>
                            <td className="py-2 pr-4 text-right font-mono tabular-nums text-slate-900">
                              {d.ctcPackage}
                            </td>
                            <td className="py-2 pr-4 text-right font-mono tabular-nums text-slate-600">
                              {d.minCgpa}
                            </td>
                            <td className="py-2 pr-4 text-right font-mono tabular-nums text-slate-600">
                              {d.eligibleGraduationYear}
                            </td>
                            <td className="py-2 text-xs font-medium text-indigo-700">{d.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeNav === 'students' && (
            <Card>
              <CardHeader>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <CardTitle>College Student Roster</CardTitle>
                    <CardDescription>Academic eligibility and readiness metrics</CardDescription>
                  </div>
                  <div className="w-full sm:w-64">
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter by name or roll number..."
                      aria-label="Filter student roster"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredRoster.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No registered students match the current filter.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                          <th className="py-1.5 pr-4">Student</th>
                          <th className="py-1.5 pr-4">Roll Number</th>
                          <th className="py-1.5 pr-4 text-right">CGPA</th>
                          <th className="py-1.5 pr-4 text-right">Backlogs</th>
                          <th className="py-1.5 text-right">Readiness</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredRoster.map((s) => (
                          <tr key={s.id}>
                            <td className="py-2 pr-4">
                              <p className="font-medium text-slate-900">{s.fullName}</p>
                              <p className="text-xs text-slate-500">{s.email}</p>
                            </td>
                            <td className="py-2 pr-4 font-mono tabular-nums text-slate-700">
                              {s.rollNumber}
                            </td>
                            <td className="py-2 pr-4 text-right font-mono tabular-nums text-slate-700">
                              {s.cgpa}
                            </td>
                            <td className="py-2 pr-4 text-right font-mono tabular-nums text-slate-700">
                              {s.activeBacklogs}
                            </td>
                            <td className="py-2 text-right font-mono tabular-nums font-medium text-indigo-700">
                              {s.readinessScore}%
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

          {activeNav === 'structure' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Departments</CardTitle>
                  <CardDescription>Academic divisions within your college</CardDescription>
                </CardHeader>
                <CardContent className="divide-y divide-slate-100">
                  {data.departments.map((d) => (
                    <div key={d.id} className="py-3 first:pt-0 last:pb-0">
                      <p className="text-sm font-medium text-slate-900">
                        {d.name} ({d.code})
                      </p>
                      <p className="text-xs text-slate-500">HOD: {d.hodName || 'Unassigned'}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Graduating Batches</CardTitle>
                  <CardDescription>Active student cohorts</CardDescription>
                </CardHeader>
                <CardContent className="divide-y divide-slate-100">
                  {data.batches.map((b) => (
                    <div key={b.id} className="py-3 first:pt-0 last:pb-0">
                      <p className="text-sm font-medium text-slate-900">{b.name}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        Class of {b.graduationYear} · Section {b.section || 'A'}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {activeNav === 'launch-drive' && (
            <Card>
              <CardHeader>
                <CardTitle>Launch Campus Recruitment Drive</CardTitle>
                <CardDescription>
                  Students meeting CGPA and backlog thresholds can apply directly
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLaunchDrive} className="max-w-xl space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="driveCompany">Company</Label>
                    <select
                      id="driveCompany"
                      value={companyId}
                      onChange={(e) => setCompanyId(e.target.value)}
                      required
                      className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                    >
                      {data.companies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.industry})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="driveRole">Role Title</Label>
                      <Input
                        id="driveRole"
                        value={roleTitle}
                        onChange={(e) => setRoleTitle(e.target.value)}
                        placeholder="Associate Software Engineer"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="driveCtc">CTC Package</Label>
                      <Input
                        id="driveCtc"
                        value={ctcPackage}
                        onChange={(e) => setCtcPackage(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="driveLoc">Work Location</Label>
                      <Input
                        id="driveLoc"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="driveYear">Eligible Graduation Year</Label>
                      <Input
                        id="driveYear"
                        type="number"
                        value={gradYear}
                        onChange={(e) => setGradYear(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="driveCgpa">Minimum CGPA</Label>
                      <Input
                        id="driveCgpa"
                        type="number"
                        step="0.1"
                        min="0"
                        max="10"
                        value={minCgpa}
                        onChange={(e) => setMinCgpa(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="driveBacklogs">Max Active Backlogs</Label>
                      <Input
                        id="driveBacklogs"
                        type="number"
                        min="0"
                        max="20"
                        value={maxBacklogs}
                        onChange={(e) => setMaxBacklogs(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'Publishing Drive...' : 'Publish Placement Drive'}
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
