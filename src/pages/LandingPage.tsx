import React, { useState } from 'react';
import { ArrowRight, BookOpenCheck, Building2, Code2, ShieldCheck } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/ui/tabs';

interface LandingPageProps {
  onNavigate: (path: string) => void;
  isSignedIn: boolean;
}

export function LandingPage({ onNavigate, isSignedIn }: LandingPageProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [codingImgError, setCodingImgError] = useState(false);
  const [mentorImgError, setMentorImgError] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-15 max-w-[1440px] items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6 lg:gap-8 lg:px-8">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="font-['Plus_Jakarta_Sans'] text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            PlacePrep AI
          </button>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a
              href="#modules"
              className="transition-colors hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Modules
            </a>
            <a
              href="#roles"
              className="transition-colors hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Roles
            </a>
            <a
              href="#architecture"
              className="transition-colors hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Architecture
            </a>
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="transition-colors hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign in
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <Button
              type="button"
              variant="default"
              size="default"
              onClick={() => onNavigate(isSignedIn ? '/dashboard' : '/register')}
              className="whitespace-nowrap shrink-0"
            >
              {isSignedIn ? 'Open Workspace' : 'Get Started'}
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Split */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-semibold tracking-wide text-indigo-700">
                Multi-Tenant Campus Placement Infrastructure
              </p>
              <h1
                className="mt-3 font-['Plus_Jakarta_Sans'] font-bold tracking-tight text-slate-900"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.08, textWrap: 'balance' }}
              >
                Structured placement readiness for every college cohort.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
                PlacePrep AI unifies quantitative aptitude drills, sandboxed multi-language coding
                assessments, Gemini-guided tutoring, and campus recruitment drives inside strict
                college-isolated workspaces.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button
                  type="button"
                  size="lg"
                  onClick={() => onNavigate(isSignedIn ? '/dashboard' : '/register')}
                >
                  {isSignedIn ? 'Go to Dashboard' : 'Register Campus Account'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => onNavigate('/login')}
                >
                  Sign in with Google
                </Button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span>Role-based access control</span>
                <span aria-hidden="true">·</span>
                <span>College tenant isolation</span>
                <span aria-hidden="true">·</span>
                <span>Versioned /api/v1 REST API</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_campus_placement_1797602494066.jpg"
                    alt="University engineering students collaborating in a modern learning commons"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[320px] flex-col justify-between bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-8 text-white">
                    <Building2 className="h-10 w-10 text-indigo-400" />
                    <div>
                      <p className="text-lg font-semibold">Campus Engineering Commons</p>
                      <p className="mt-1 text-sm text-slate-300">
                        Aptitude, Coding, Mock Interviews, and Placement Drives
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-column Architectural KPI Strip below hero split */}
          <div className="mt-8 grid grid-cols-2 gap-3 border-t border-slate-200 pt-6 sm:gap-4 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="font-mono text-xl sm:text-2xl font-semibold text-slate-900 tabular-nums">4</p>
              <p className="mt-0.5 text-xs font-medium text-slate-600">
                Isolated Role Workspaces (Student, Trainer, Officer, Admin)
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="font-mono text-xl sm:text-2xl font-semibold text-slate-900 tabular-nums">106</p>
              <p className="mt-0.5 text-xs font-medium text-slate-600">
                Structured Aptitude Topics Across 6 Placement Subjects
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="font-mono text-xl sm:text-2xl font-semibold text-slate-900 tabular-nums">46</p>
              <p className="mt-0.5 text-xs font-medium text-slate-600">
                Normalized PostgreSQL Tables with UUID &amp; Tenant Keys
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="font-mono text-xl sm:text-2xl font-semibold text-slate-900 tabular-nums">100%</p>
              <p className="mt-0.5 text-xs font-medium text-slate-600">
                Deterministic Scoring &amp; Drive Eligibility Rules
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Modules Bento Grid */}
      <section id="modules" className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="max-w-2xl">
          <h2 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Integrated Preparation & Campus Placement Modules
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Designed around deterministic evaluation, strict hidden test case isolation, and
            verifiable AI guidance.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-indigo-700">01. Practice & Assessment</p>
              <h3 className="mt-2 text-xl font-semibold text-slate-900">
                Multi-Language Coding Studio & Timed Aptitude Engine
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Students practice Python, C, C++, Java, and JavaScript problems alongside
                topic-tagged quantitative, logical, and verbal tracks. Hidden test cases and answer
                keys remain strictly on the server.
              </p>
            </div>
            <div className="mt-6 aspect-[16/10] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              {!codingImgError ? (
                <img
                  src="/src/assets/images/module_coding_studio_1797602494526.jpg"
                  alt="Student solving algorithmic problems on a laptop with engineering notes"
                  referrerPolicy="no-referrer"
                  onError={() => setCodingImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-slate-900 text-slate-300">
                  <Code2 className="h-10 w-10 text-indigo-400" />
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-violet-700">02. Cohort Mentoring</p>
              <h3 className="mt-2 text-xl font-semibold text-slate-900">
                Trainer Schedules & Placement Cell Drives
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Trainers assign batch assessments and monitor topic mastery, while Placement Officers
                publish drives with deterministic CGPA and backlog eligibility checks.
              </p>
            </div>
            <div className="mt-6 aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              {!mentorImgError ? (
                <img
                  src="/src/assets/images/module_cohort_mentoring_1797602495571.jpg"
                  alt="Placement trainer reviewing system architecture diagrams with students"
                  referrerPolicy="no-referrer"
                  onError={() => setMentorImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-slate-900 text-slate-300">
                  <BookOpenCheck className="h-10 w-10 text-violet-400" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Role-Specific Workflows */}
      <section id="roles" className="border-y border-slate-200 bg-white py-10 lg:py-12">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-['Plus_Jakarta_Sans'] text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Purpose-Built Workspaces by Role
            </h2>
            <p className="mt-2 text-base text-slate-600">
              Server-side RBAC routes each authenticated user to the workspace matched to their
              institutional role.
            </p>
          </div>

          <Tabs defaultValue="student" className="mt-8">
            <TabsList className="flex-wrap">
              <TabsTrigger value="student">Student</TabsTrigger>
              <TabsTrigger value="trainer">Trainer</TabsTrigger>
              <TabsTrigger value="placement">Placement Officer</TabsTrigger>
              <TabsTrigger value="admin">Super Admin</TabsTrigger>
            </TabsList>

            <TabsContent value="student">
              <div className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-slate-50/70 p-6 md:grid-cols-3">
                <div>
                  <h3 className="font-semibold text-slate-900">Aptitude & Coding Tracks</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Structured Quantitative, Logical, Verbal, and 5-language coding practice with
                    bookmarking and mistake review.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">AI Tutor & Study Plans</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Schema-validated Gemini hints based on your actual attempt history, guiding
                    reasoning before revealing solutions.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Drive Eligibility & Readiness</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Real-time readiness index and automated CGPA/backlog verification for campus
                    recruitment drives.
                  </p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="trainer">
              <div className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-slate-50/70 p-6 md:grid-cols-3">
                <div>
                  <h3 className="font-semibold text-slate-900">Assigned Batch Oversight</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    View assigned college batches, student readiness distributions, and scheduled
                    coaching sessions.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Assessment Authoring</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Publish timed aptitude, coding, and company-specific evaluations directly to
                    cohort students.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Verified Question Curation</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Review and approve questions before adding them to official graded assessments.
                  </p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="placement">
              <div className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-slate-50/70 p-6 md:grid-cols-3">
                <div>
                  <h3 className="font-semibold text-slate-900">Departments & Batches</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Organize academic departments, graduating cohorts, and student rosters within
                    your college tenant.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Recruitment Drive Management</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Launch company drives with minimum CGPA, backlog limits, and application
                    deadlines enforced automatically.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Shortlisting & Reports</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Track student applications, verify eligibility, and prepare cohort placement
                    exports.
                  </p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="admin">
              <div className="grid grid-cols-1 gap-6 rounded-xl border border-slate-200 bg-slate-50/70 p-6 md:grid-cols-3">
                <div>
                  <h3 className="font-semibold text-slate-900">College Onboarding</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Provision new college tenants with dedicated domains, tiers, and daily AI token
                    quotas.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">RBAC & Audit Logs</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Manage user roles, account statuses, and inspect immutable security audit
                    trails across the platform.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Adapter Governance</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Monitor live connectivity for Cloud SQL, Firebase Auth, Gemini AI, Judge0, and
                    Cloud Storage.
                  </p>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Architecture & Security Section */}
      <section id="architecture" className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="rounded-xl border border-slate-200 bg-slate-900 p-6 text-white sm:p-8">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-medium text-indigo-300">
                <ShieldCheck className="h-4 w-4" />
                <span>Security & Multi-Tenant Architecture</span>
              </div>
              <h2 className="mt-3 font-['Plus_Jakarta_Sans'] text-2xl font-bold tracking-tight">
                API-First Foundation Ready for Web and Android Clients
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Every request passes through Helmet security headers, strict CORS validation,
                rate limiting, cryptographic Firebase ID token verification, and server-side
                college tenant scoping under versioned /api/v1 endpoints.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Button
                type="button"
                variant="default"
                size="lg"
                onClick={() => onNavigate(isSignedIn ? '/dashboard' : '/register')}
              >
                {isSignedIn ? 'Open Workspace' : 'Create Account'}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <span className="font-['Plus_Jakarta_Sans'] text-sm font-semibold text-slate-900">
            PlacePrep AI
          </span>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#modules" className="hover:text-slate-900">
              Modules
            </a>
            <a href="#roles" className="hover:text-slate-900">
              Roles
            </a>
            <button type="button" onClick={() => onNavigate('/login')} className="hover:text-slate-900 cursor-pointer">
              Sign in
            </button>
            <span>© {new Date().getFullYear()} PlacePrep AI</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
