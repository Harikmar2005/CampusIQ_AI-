# PlacePrep AI — Deployment & Integration Setup Guide

## Required Secrets & Environment Variables

Configure sensitive credentials in **AI Studio Settings > Secrets** (never in client code or `.env.example`):

1. **Cloud SQL PostgreSQL**: Automatically injected (`SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`).
2. **Firebase Authentication**: Configured via `firebase-applet-config.json` and verified server-side.
3. **Gemini AI (`GEMINI_API_KEY`)**: Required for `/api/v1/student/tutor/hint` and AI services.
4. **Judge0 Isolated Execution (`JUDGE0_API_URL`, `JUDGE0_API_KEY`, optional `JUDGE0_API_HOST`)**: Required to compile and run Python, C, C++, Java, and JavaScript submissions in an isolated sandbox.
5. **Google Cloud Storage (`GCS_BUCKET_NAME`, `GCP_PROJECT_ID`)**: Required for signed student resume uploads and archival placement report exports.

## Cloud Run Build & Start

```bash
npm run build
npm run start
```
