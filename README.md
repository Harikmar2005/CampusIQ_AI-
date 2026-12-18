# PlacePrep AI

Multi-tenant college placement preparation, technical assessment, isolated coding practice, AI tutoring, and campus recruitment management platform.

## Phase 1 Foundation Status

Implemented in Phase 1:
- **Multi-Tenant PostgreSQL Database (29 Tables)**: Provisioned on Cloud SQL for PostgreSQL using Drizzle ORM (`src/db/schema.ts`) with UUID primary keys, foreign keys, composite indexes, and `college_id` tenant ownership. Note: AI Studio provisions Cloud SQL PostgreSQL with Drizzle ORM instead of Prisma.
- **Server-Side Authentication & RBAC**: Firebase Authentication ID token verification (`firebase-admin`) on every protected `/api/v1` route, server-enforced roles (`STUDENT`, `TRAINER`, `PLACEMENT_OFFICER`, `SUPER_ADMIN`), strict `college_id` tenant isolation, and immutable `audit_logs`.
- **Versioned REST API (`/api/v1`)**: Designed for both the React SPA and future Android clients, backed by Zod validation, Helmet security headers, CORS allowlisting, and rate limiting.
- **Integration Adapters**: Server-side Gemini AI client (`@google/genai` Interactions API), Judge0 isolated code execution adapter, and Google Cloud Storage (GCS) adapter with explicit configuration status reporting.
- **Frontend Application**: Editorial landing page, Firebase Google Sign-In, multi-tenant college onboarding registration, and four role-specific dashboard shells.

## Project Structure

- `server.ts` — Express server entry point mounting `/api/v1`, security middleware, and Vite SPA middleware
- `src/db/schema.ts` — Normalized 29-table PostgreSQL schema
- `src/db/index.ts` — Cloud SQL `pg.Pool` connection pool
- `src/db/seed.ts` — Idempotent catalog seeder for starter colleges, departments, batches, categories, and sample drives
- `src/server/middleware/` — Auth verification, RBAC, tenant isolation, security headers, rate limiting, and centralized error handling
- `src/server/routes/v1/` — Versioned REST endpoints (`auth`, `student`, `trainer`, `placement`, `admin`, `public`)
- `src/server/services/` — Deterministic readiness scoring, Gemini AI Interactions service, Judge0 adapter, GCS adapter
- `src/pages/` — Landing, Login, Register, and role-specific dashboards
- `docs/` — Architecture, database schema, API v1 specification, and Cloud Run deployment guide

## Local Development & Verification

```bash
npm run dev      # Starts Express + Vite on port 3000
npm run lint     # TypeScript type-check (tsc --noEmit)
npm test         # Runs Vitest unit & API security tests
npm run build    # Builds production frontend bundle
```
