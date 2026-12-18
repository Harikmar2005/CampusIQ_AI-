# PlacePrep AI — REST API v1 Specification

Base path: `/api/v1`  
Authentication: `Authorization: Bearer <Firebase_ID_Token>` (JSON over HTTPS, shared by Web and Android clients).

## Public Endpoints
- `GET /api/v1/health` — Service health & version check
- `GET /api/v1/colleges/public` — Active colleges, departments, and batches for onboarding

## Authentication & Onboarding
- `GET /api/v1/auth/me` — Verify Firebase ID token and fetch PlacePrep profile
- `POST /api/v1/auth/register` — Complete role & college onboarding (`STUDENT`, `TRAINER`, `PLACEMENT_OFFICER`, or first-run `SUPER_ADMIN`)

## Student Endpoints (`STUDENT`)
- `GET /api/v1/student/dashboard` — Deterministic readiness breakdown, gamification summary (XP, level, streak, today missions), assessments, coding problems, study plan, drives, notifications
- `PATCH /api/v1/student/study-tasks/:taskId` — Toggle completion on owned study plan task
- `POST /api/v1/student/tutor/hint` — Request schema-validated conceptual hint from Gemini AI

## Daily Mission Centre & Gamification (`STUDENT`)
- `GET /api/v1/missions/today` — Auto-generate or load today's personalized 7-category missions (`LEARN`, `PRACTICE`, `SPEED`, `CODING`, `REVISION`, `MOCK_TEST`, `WEEKLY_CHALLENGE`), streaks, XP/level, badges, weekly college leaderboard, and monthly stats
- `POST /api/v1/missions/regenerate` — Refresh pending unstarted daily missions from current student progress
- `POST /api/v1/missions/tasks/:taskId/verify` — Server-verified completion check & atomic XP/streak/badge award (prevents duplicate claims)

## Complete Aptitude Syllabus & AI Learning (`STUDENT`)
- `GET /api/v1/aptitude/syllabus` — Complete 6-subject, 106-topic explorer with mastery %, bookmarks, unresolved mistake counts, and mock tests
- `GET /api/v1/aptitude/topics/:topicId` — Full lesson content (intro, concept explanation, formulas, shortcuts, solved examples, resources, tiered practice questions without answer keys)
- `POST /api/v1/aptitude/topics/:topicId/lesson-complete` — Mark topic lesson completed and advance `LEARN` mission
- `POST /api/v1/aptitude/questions/:questionId/submit` — Server-side MCQ grading, explanation reveal, wrong-answer tracking, and `PRACTICE`/`REVISION` mission progression
- `POST /api/v1/aptitude/topics/:topicId/assessment` — Timed practice & topic assessment grading unlocking `SPEED`, `MOCK_TEST`, and `WEEKLY_CHALLENGE` XP
- `POST /api/v1/aptitude/bookmarks/toggle` — Toggle bookmark on topic or question
- `GET /api/v1/aptitude/wrong-answers` — Revision Centre feed of unresolved and resolved incorrect attempts
- `POST /api/v1/aptitude/ai/explain-concept` — Schema-validated Gemini concept explanation
- `POST /api/v1/aptitude/ai/generate-question` — Generate & store AI practice question (`isVerified: false` until trainer verification)
- `POST /api/v1/aptitude/ai/progressive-hint` — Stepped Level 1–3 Gemini hint
- `POST /api/v1/aptitude/ai/explain-wrong-answer` — Targeted Gemini breakdown of missed question
- `POST /api/v1/aptitude/ai/revision-recommendations` — AI revision plan from weak topics & unresolved mistakes
- `POST /api/v1/aptitude/ai/learning-schedule` — Persist AI-generated multi-week study schedule

## Trainer Endpoints (`TRAINER`)
- `GET /api/v1/trainer/dashboard` — Assigned batches, cohort student XP/streak/mission telemetry, assessments, and pending AI-generated question verification queue
- `POST /api/v1/trainer/assessments` — Create and publish a college assessment
- `POST /api/v1/trainer/questions/:questionId/verify` — Approve (`isVerified: true`) or reject an AI-generated question in college scope

## Placement Officer Endpoints (`PLACEMENT_OFFICER`)
- `GET /api/v1/placement/dashboard` — College KPIs, aptitude mastery & daily mission completion analytics, top weekly learners, departments, batches, drives, student roster
- `POST /api/v1/placement/drives` — Publish a company placement drive with eligibility rules

## Super Admin Endpoints (`SUPER_ADMIN`)
- `GET /api/v1/admin/dashboard` — Platform-wide tenants, user counts, audit logs, configs
- `POST /api/v1/admin/colleges` — Onboard a new college tenant
- `PATCH /api/v1/admin/users/:userId/role` — Update user role or status with audit log
- `GET /api/v1/integrations/status` — Live configuration status for Cloud SQL, Firebase Auth, Gemini, Judge0, and GCS
