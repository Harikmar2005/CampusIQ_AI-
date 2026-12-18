# PlacePrep AI — System Architecture & Implementation Plan

## 1. Multi-Tenant Security Model

1. **Identity Verification**: Clients authenticate with Firebase Authentication and attach short-lived ID tokens (`Authorization: Bearer <idToken>`). Every protected `/api/v1` handler verifies tokens server-side with `firebase-admin`.
2. **Role-Based Access Control (RBAC)**: Four distinct roles (`STUDENT`, `TRAINER`, `PLACEMENT_OFFICER`, `SUPER_ADMIN`) are stored in PostgreSQL `users.role` and enforced via `requireRole(...)` middleware.
3. **Tenant Isolation (`college_id`)**: All college-scoped queries and mutations call `assertTenantAccess(authUser, requestedCollegeId)`. Non-Super-Admin callers cannot query or mutate records outside their assigned `college_id`.
4. **Isolated Code Execution**: User-submitted code is never executed on the Node.js application server. `src/server/services/integrations/judge0Adapter.ts` delegates execution to an external Judge0 sandbox and explicitly returns `ADAPTER_UNCONFIGURED` when credentials are absent.
5. **Deterministic Scoring**: Readiness scores and placement drive eligibility (`src/server/services/domain/readinessService.ts`) are computed deterministically in backend TypeScript code rather than delegated to LLMs.

## 2. Phased Delivery Roadmap

- **Phase 1 (Current — Complete)**: Project structure, Tailwind v4 + shadcn/ui design system, 29-table PostgreSQL schema, `/api/v1` foundation, security middleware, Firebase Auth + registration, Landing/Login/Register pages, and 4 role dashboard shells.
- **Phase 2 (Next)**: Full timed aptitude test runner with countdown & auto-submit, interactive coding studio connected to Judge0, hidden test case evaluation, and question bank CRUD with AI verification workflow.
- **Phase 3**: Gemini weakness analysis, full AI mock interview sessions with structured rubric feedback, trainer attendance & CSV student import, and downloadable GCS placement reports.
- **Phase 4**: Playwright end-to-end suite across mobile & desktop viewports and Android client API alignment.
