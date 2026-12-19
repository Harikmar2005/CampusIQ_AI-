import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '@/src/lib/firebase';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { useAuth } from '@/src/context/AuthContext';
import type { BatchSummary, CollegeSummary, DepartmentSummary, UserRole } from '@/src/types/placeprep';

interface RegisterPageProps {
  onNavigate: (path: string) => void;
}

export function RegisterPage({ onNavigate }: RegisterPageProps) {
  const {
    firebaseSignedIn,
    registered,
    canClaimSuperAdmin,
    firebaseInfo,
    signIn,
    refreshSession,
    loading: authLoading,
  } = useAuth();

  const [colleges, setColleges] = useState<CollegeSummary[]>([]);
  const [departments, setDepartments] = useState<DepartmentSummary[]>([]);
  const [batches, setBatches] = useState<BatchSummary[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('STUDENT');
  const [collegeId, setCollegeId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [batchId, setBatchId] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [cgpa, setCgpa] = useState('8.20');
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [specialization, setSpecialization] = useState('Aptitude & DSA Training');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (firebaseInfo?.name && !fullName) {
      setFullName(firebaseInfo.name);
    }
  }, [firebaseInfo, fullName]);

  useEffect(() => {
    let active = true;
    (async () => {
      setCatalogLoading(true);
      setCatalogError(null);
      try {
        const res = await fetch('/api/v1/colleges/public');
        const data = (await res.json()) as {
          colleges?: CollegeSummary[];
          departments?: DepartmentSummary[];
          batches?: BatchSummary[];
          error?: { message: string };
        };
        if (!res.ok) {
          throw new Error(data.error?.message || 'Unable to load college catalog.');
        }
        if (active) {
          const list = data.colleges ?? [];
          setColleges(list);
          setDepartments(data.departments ?? []);
          setBatches(data.batches ?? []);
          if (list.length > 0) {
            setCollegeId(list[0].id);
          }
        }
      } catch (err) {
        if (active) {
          setCatalogError(err instanceof Error ? err.message : 'Unable to load colleges.');
        }
      } finally {
        if (active) setCatalogLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filteredDepartments = useMemo(
    () => departments.filter((d) => d.collegeId === collegeId),
    [departments, collegeId],
  );

  const filteredBatches = useMemo(
    () =>
      batches.filter(
        (b) => b.collegeId === collegeId && (!departmentId || b.departmentId === departmentId),
      ),
    [batches, collegeId, departmentId],
  );

  useEffect(() => {
    if (filteredDepartments.length > 0 && !filteredDepartments.some((d) => d.id === departmentId)) {
      setDepartmentId(filteredDepartments[0].id);
    } else if (filteredDepartments.length === 0) {
      setDepartmentId('');
    }
  }, [filteredDepartments, departmentId]);

  useEffect(() => {
    if (filteredBatches.length > 0 && !filteredBatches.some((b) => b.id === batchId)) {
      setBatchId(filteredBatches[0].id);
    } else if (filteredBatches.length === 0) {
      setBatchId('');
    }
  }, [filteredBatches, batchId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const payload: Record<string, unknown> = {
        fullName: fullName.trim(),
        role,
      };
      if (role !== 'SUPER_ADMIN') {
        payload.collegeId = collegeId;
      } else if (collegeId) {
        payload.collegeId = collegeId;
      }

      if (role === 'STUDENT') {
        payload.departmentId = departmentId || null;
        payload.batchId = batchId || null;
        payload.rollNumber = rollNumber.trim();
        payload.cgpa = Number(cgpa);
        payload.targetRole = targetRole.trim();
      } else if (role === 'TRAINER') {
        payload.specialization = specialization.trim();
      }

      const res = await authFetch('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        registered?: boolean;
        error?: { message: string; details?: Array<{ path: string; message: string }> };
      };

      if (!res.ok) {
        const detailMsg = data.error?.details?.[0]?.message;
        throw new Error(detailMsg || data.error?.message || 'Registration failed.');
      }

      toast.success('Workspace profile created');
      await refreshSession();
      onNavigate('/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete registration.';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (registered) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Profile Already Registered</CardTitle>
            <CardDescription>Your account is active and linked to your workspace.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button type="button" className="w-full" onClick={() => onNavigate('/dashboard')}>
              Open Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-15 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="font-['Plus_Jakarta_Sans'] text-lg font-bold tracking-tight text-slate-900 cursor-pointer whitespace-nowrap"
          >
            PlacePrep AI
          </button>
          <Button type="button" variant="ghost" size="sm" onClick={() => onNavigate('/')} className="shrink-0 whitespace-nowrap">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center px-3 py-6 sm:px-6 sm:py-8">
        <div className="w-full max-w-xl">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Campus Account Registration</CardTitle>
              <CardDescription>
                Link your verified Google identity to a college tenant and institutional role.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {!firebaseSignedIn ? (
                <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm font-medium text-slate-900">
                    Step 1. Verify your identity with Google
                  </p>
                  <p className="text-sm text-slate-600">
                    PlacePrep AI uses Firebase Authentication so passwords are never stored in
                    plaintext. Sign in to continue onboarding.
                  </p>
                  <Button
                    type="button"
                    variant="navy"
                    size="lg"
                    disabled={authLoading}
                    onClick={() => void signIn()}
                  >
                    {authLoading ? 'Connecting...' : 'Sign in with Google'}
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                    <span className="truncate">
                      Verified as <span className="font-medium">{firebaseInfo?.email}</span>
                    </span>
                  </div>

                  {catalogError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                    >
                      {catalogError}
                    </div>
                  )}

                  {formError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input
                        id="fullName"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Aarav Krishnan"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="role">Institutional Role</Label>
                      <select
                        id="role"
                        value={role}
                        onChange={(e) => setRole(e.target.value as UserRole)}
                        className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                      >
                        <option value="STUDENT">Student</option>
                        <option value="TRAINER">Trainer</option>
                        <option value="PLACEMENT_OFFICER">Placement Officer</option>
                        {canClaimSuperAdmin && (
                          <option value="SUPER_ADMIN">Platform Super Admin</option>
                        )}
                      </select>
                    </div>
                  </div>

                  {role !== 'SUPER_ADMIN' && (
                    <div className="space-y-1.5">
                      <Label htmlFor="collegeId">College Tenant</Label>
                      <select
                        id="collegeId"
                        value={collegeId}
                        onChange={(e) => setCollegeId(e.target.value)}
                        disabled={catalogLoading}
                        required
                        className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                      >
                        {colleges.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.code})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {role === 'STUDENT' && (
                    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <p className="text-xs font-semibold text-slate-700">Academic Cohort Details</p>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label htmlFor="departmentId">Department</Label>
                          <select
                            id="departmentId"
                            value={departmentId}
                            onChange={(e) => setDepartmentId(e.target.value)}
                            className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                          >
                            {filteredDepartments.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name} ({d.code})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="batchId">Batch</Label>
                          <select
                            id="batchId"
                            value={batchId}
                            onChange={(e) => setBatchId(e.target.value)}
                            className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                          >
                            {filteredBatches.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name} ({b.graduationYear})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="rollNumber">University Roll Number</Label>
                          <Input
                            id="rollNumber"
                            value={rollNumber}
                            onChange={(e) => setRollNumber(e.target.value)}
                            placeholder="23CSE104"
                            required
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="cgpa">Current CGPA (0 - 10)</Label>
                          <Input
                            id="cgpa"
                            type="number"
                            step="0.01"
                            min="0"
                            max="10"
                            value={cgpa}
                            onChange={(e) => setCgpa(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="targetRole">Target Placement Role</Label>
                        <Input
                          id="targetRole"
                          value={targetRole}
                          onChange={(e) => setTargetRole(e.target.value)}
                          placeholder="Backend Software Engineer"
                        />
                      </div>
                    </div>
                  )}

                  {role === 'TRAINER' && (
                    <div className="space-y-1.5">
                      <Label htmlFor="specialization">Training Specialization</Label>
                      <Input
                        id="specialization"
                        value={specialization}
                        onChange={(e) => setSpecialization(e.target.value)}
                        placeholder="Quantitative Aptitude & Data Structures"
                        required
                      />
                    </div>
                  )}

                  <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={() => onNavigate('/login')}
                      className="text-center text-sm text-slate-600 hover:text-slate-900 cursor-pointer sm:text-left"
                    >
                      Already registered? Sign in
                    </button>
                    <Button
                      type="submit"
                      size="lg"
                      disabled={submitting || catalogLoading}
                      className="w-full sm:w-auto"
                    >
                      {submitting ? 'Creating Workspace...' : 'Complete Registration'}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
