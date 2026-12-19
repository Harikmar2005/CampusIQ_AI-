import React, { useCallback, useEffect, useState } from 'react';
import { Activity, Building2, Cpu, LayoutDashboard, ShieldAlert, Users } from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { DashboardShell, type NavItem } from '@/src/components/layout/DashboardShell';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input, Label, Skeleton } from '@/src/components/ui/input';
import type { IntegrationItem, UserRole } from '@/src/types/placeprep';

interface AdminDashboardData {
  metrics: {
    collegeCount: number;
    userCount: number;
    questionBankCount: number;
    activeDriveCount: number;
    aiSessionCount: number;
  };
  colleges: Array<{
    id: string;
    name: string;
    code: string;
    domain: string;
    city: string;
    state: string;
    tier: string;
    aiDailyTokenLimit: number;
    isActive: boolean;
  }>;
  users: Array<{
    id: string;
    fullName: string;
    email: string;
    role: UserRole;
    status: 'ACTIVE' | 'PENDING' | 'SUSPENDED';
    collegeId: string | null;
  }>;
  auditLogs: Array<{
    id: string;
    actorRole: string;
    action: string;
    resourceType: string;
    resourceId: string | null;
    createdAt: string;
  }>;
}

const navItems: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'colleges', label: 'Colleges', icon: Building2 },
  { id: 'users', label: 'Users & RBAC', icon: Users },
  { id: 'audit', label: 'Audit Logs', icon: ShieldAlert },
  { id: 'integrations', label: 'Integrations', icon: Cpu },
];

export function AdminDashboard() {
  const [activeNav, setActiveNav] = useState('overview');
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Onboard college form
  const [collegeName, setCollegeName] = useState('');
  const [collegeCode, setCollegeCode] = useState('');
  const [collegeDomain, setCollegeDomain] = useState('');
  const [collegeCity, setCollegeCity] = useState('');
  const [collegeState, setCollegeState] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [adminRes, intRes] = await Promise.all([
        authFetch('/api/v1/admin/dashboard'),
        authFetch('/api/v1/integrations/status'),
      ]);
      const adminJson = (await adminRes.json()) as AdminDashboardData & {
        error?: { message: string };
      };
      if (!adminRes.ok) {
        throw new Error(adminJson.error?.message || 'Unable to load admin console.');
      }
      setData(adminJson);

      if (intRes.ok) {
        const intJson = (await intRes.json()) as { integrations?: IntegrationItem[] };
        setIntegrations(intJson.integrations ?? []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin console.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleOnboardCollege = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await authFetch('/api/v1/admin/colleges', {
        method: 'POST',
        body: JSON.stringify({
          name: collegeName,
          code: collegeCode.toUpperCase(),
          domain: collegeDomain.toLowerCase(),
          city: collegeCity,
          state: collegeState,
          tier: 'STANDARD',
          aiDailyTokenLimit: 250000,
        }),
      });
      const json = (await res.json()) as { error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Failed to onboard college.');
      }
      toast.success('College tenant onboarded');
      setCollegeName('');
      setCollegeCode('');
      setCollegeDomain('');
      setCollegeCity('');
      setCollegeState('');
      await loadDashboard();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to onboard college');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
      const res = await authFetch(`/api/v1/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole }),
      });
      const json = (await res.json()) as { error?: { message: string } };
      if (!res.ok) {
        throw new Error(json.error?.message || 'Unable to update role.');
      }
      toast.success('User role updated and audited');
      await loadDashboard();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Role update failed');
    }
  };

  return (
    <DashboardShell
      roleLabel="Super Admin Console"
      navItems={navItems}
      activeNavId={activeNav}
      onSelectNav={setActiveNav}
      primaryAction={
        <Button type="button" size="sm" onClick={() => setActiveNav('integrations')}>
          Adapter Status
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
            <CardTitle>Unable to load Super Admin Console</CardTitle>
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
              Platform Governance · Multi-Tenant Control Plane
            </p>
            <h1 className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Platform Tenants, RBAC &amp; Integration Readiness
            </h1>
          </div>

          {activeNav === 'overview' && (
            <>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Card>
                  <CardHeader className="p-3.5 pb-1 sm:p-4 sm:pb-1">
                    <CardDescription className="text-xs">Onboarded Colleges</CardDescription>
                    <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
                      {data.metrics.collegeCount}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3.5 pt-0 sm:p-4 sm:pt-0 text-[11px] sm:text-xs text-slate-500">
                    Active tenant partitions
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="p-3.5 pb-1 sm:p-4 sm:pb-1">
                    <CardDescription className="text-xs">Platform Users</CardDescription>
                    <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
                      {data.metrics.userCount}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3.5 pt-0 sm:p-4 sm:pt-0 text-[11px] sm:text-xs text-slate-500">
                    Verified Firebase identities
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="p-3.5 pb-1 sm:p-4 sm:pb-1">
                    <CardDescription className="text-xs">Question Bank Items</CardDescription>
                    <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
                      {data.metrics.questionBankCount}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3.5 pt-0 sm:p-4 sm:pt-0 text-[11px] sm:text-xs text-slate-500">
                    Verified aptitude catalog
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="p-3.5 pb-1 sm:p-4 sm:pb-1">
                    <CardDescription className="text-xs">Active Drives</CardDescription>
                    <CardTitle className="font-mono text-xl sm:text-2xl tabular-nums">
                      {data.metrics.activeDriveCount}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3.5 pt-0 sm:p-4 sm:pt-0 text-[11px] sm:text-xs text-slate-500">
                    Across all college tenants
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>External Integration Adapters</CardTitle>
                  <CardDescription>
                    Live verification of database, auth, AI, sandboxed code execution, and storage
                    adapters
                  </CardDescription>
                </CardHeader>
                <CardContent className="divide-y divide-slate-100">
                  {integrations.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500">{item.purpose}</p>
                      </div>
                      <span
                        className={`text-xs font-medium shrink-0 ${
                          item.configured ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {item.configured ? 'Configured (Live)' : 'Setup Required'}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </>
          )}

          {activeNav === 'colleges' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <Card className="lg:col-span-7">
                <CardHeader>
                  <CardTitle>College Tenants</CardTitle>
                  <CardDescription>All isolated institutional workspaces</CardDescription>
                </CardHeader>
                <CardContent className="divide-y divide-slate-100">
                  {data.colleges.map((c) => (
                    <div key={c.id} className="flex items-center justify-between gap-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {c.name} ({c.code})
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {c.domain} · {c.city}, {c.state} · AI Quota {c.aiDailyTokenLimit.toLocaleString()}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-indigo-700">{c.tier}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="lg:col-span-5">
                <CardHeader>
                  <CardTitle>Onboard New College</CardTitle>
                  <CardDescription>Provision a new tenant partition</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleOnboardCollege} className="space-y-3.5">
                    <div className="space-y-1">
                      <Label htmlFor="cName">College Name</Label>
                      <Input
                        id="cName"
                        value={collegeName}
                        onChange={(e) => setCollegeName(e.target.value)}
                        placeholder="Vellore Institute of Engineering"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label htmlFor="cCode">Code</Label>
                        <Input
                          id="cCode"
                          value={collegeCode}
                          onChange={(e) => setCollegeCode(e.target.value)}
                          placeholder="VIE-VLR"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="cDomain">Domain</Label>
                        <Input
                          id="cDomain"
                          value={collegeDomain}
                          onChange={(e) => setCollegeDomain(e.target.value)}
                          placeholder="vie.edu.in"
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label htmlFor="cCity">City</Label>
                        <Input
                          id="cCity"
                          value={collegeCity}
                          onChange={(e) => setCollegeCity(e.target.value)}
                          placeholder="Vellore"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="cState">State</Label>
                        <Input
                          id="cState"
                          value={collegeState}
                          onChange={(e) => setCollegeState(e.target.value)}
                          placeholder="Tamil Nadu"
                          required
                        />
                      </div>
                    </div>
                    <Button type="submit" className="w-full" disabled={submitting}>
                      {submitting ? 'Provisioning...' : 'Onboard College Tenant'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          )}

          {activeNav === 'users' && (
            <Card>
              <CardHeader>
                <CardTitle>Platform User & Role Governance</CardTitle>
                <CardDescription>Server-enforced RBAC role assignments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                        <th className="py-1.5 pr-4">User</th>
                        <th className="py-1.5 pr-4">Status</th>
                        <th className="py-1.5">Assigned Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.users.map((u) => (
                        <tr key={u.id}>
                          <td className="py-2 pr-4">
                            <p className="font-medium text-slate-900">{u.fullName}</p>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </td>
                          <td className="py-2 pr-4 text-xs text-slate-600">{u.status}</td>
                          <td className="py-2">
                            <select
                              value={u.role}
                              onChange={(e) =>
                                void handleRoleChange(u.id, e.target.value as UserRole)
                              }
                              aria-label={`Change role for ${u.email}`}
                              className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-900"
                            >
                              <option value="STUDENT">STUDENT</option>
                              <option value="TRAINER">TRAINER</option>
                              <option value="PLACEMENT_OFFICER">PLACEMENT_OFFICER</option>
                              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {activeNav === 'audit' && (
            <Card>
              <CardHeader>
                <CardTitle>Security & Governance Audit Logs</CardTitle>
                <CardDescription>Immutable server-recorded mutations</CardDescription>
              </CardHeader>
              <CardContent>
                {data.auditLogs.length === 0 ? (
                  <p className="text-sm text-slate-500">No audit events recorded yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {data.auditLogs.map((log) => (
                      <div key={log.id} className="flex items-center justify-between gap-4 py-3">
                        <div>
                          <p className="font-mono text-xs font-semibold text-slate-900">
                            {log.action}
                          </p>
                          <p className="text-xs text-slate-500">
                            {log.actorRole} · {log.resourceType}{' '}
                            {log.resourceId ? `(${log.resourceId.slice(0, 8)})` : ''}
                          </p>
                        </div>
                        <span className="font-mono text-xs text-slate-400 tabular-nums">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeNav === 'integrations' && (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
              {integrations.map((item) => (
                <Card key={item.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-3">
                      <CardTitle className="text-base">{item.name}</CardTitle>
                      <span
                        className={`text-xs font-semibold ${
                          item.configured ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {item.mode}
                      </span>
                    </div>
                    <CardDescription>{item.purpose}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs text-slate-600">
                    <p>
                      <span className="font-semibold text-slate-800">Required variables: </span>
                      <span className="font-mono">{item.requiredEnvVars.join(', ')}</span>
                    </p>
                    <p>{item.setupInstructions}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </DashboardShell>
  );
}
