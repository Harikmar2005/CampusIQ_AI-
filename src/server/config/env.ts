export interface IntegrationStatus {
  id: 'cloudsql' | 'firebase_auth' | 'gemini' | 'judge0' | 'gcs';
  name: string;
  configured: boolean;
  mode: 'LIVE' | 'ADAPTER_UNCONFIGURED';
  purpose: string;
  requiredEnvVars: string[];
  setupInstructions: string;
}

export function getEnvConfig() {
  return {
    nodeEnv: process.env['NODE_ENV'] ?? 'development',
    port: Number(process.env['PORT'] ?? 3000),
    appUrl: process.env['APP_URL'] ?? 'http://localhost:3000',
    geminiApiKey: process.env['GEMINI_API_KEY'] ?? '',
    judge0ApiUrl: process.env['JUDGE0_API_URL'] ?? '',
    judge0ApiKey: process.env['JUDGE0_API_KEY'] ?? '',
    judge0ApiHost: process.env['JUDGE0_API_HOST'] ?? '',
    gcsBucketName: process.env['GCS_BUCKET_NAME'] ?? '',
    gcpProjectId: process.env['GCP_PROJECT_ID'] ?? '',
    sqlConfigured: Boolean(
      process.env['SQL_HOST'] &&
        process.env['SQL_USER'] &&
        process.env['SQL_PASSWORD'] &&
        process.env['SQL_DB_NAME'],
    ),
  };
}

export function getIntegrationStatuses(): IntegrationStatus[] {
  const env = getEnvConfig();

  return [
    {
      id: 'cloudsql',
      name: 'Cloud SQL (PostgreSQL + Drizzle ORM)',
      configured: env.sqlConfigured,
      mode: env.sqlConfigured ? 'LIVE' : 'ADAPTER_UNCONFIGURED',
      purpose: 'Multi-tenant relational storage for colleges, users, assessments, drives, and audit logs.',
      requiredEnvVars: ['SQL_HOST', 'SQL_USER', 'SQL_PASSWORD', 'SQL_DB_NAME'],
      setupInstructions:
        'Provisioned via AI Studio Cloud SQL runtime. Ensure SQL_HOST, SQL_USER, SQL_PASSWORD, and SQL_DB_NAME are injected.',
    },
    {
      id: 'firebase_auth',
      name: 'Firebase Authentication',
      configured: true,
      mode: 'LIVE',
      purpose: 'Identity verification with server-side ID token cryptographic validation.',
      requiredEnvVars: ['firebase-applet-config.json'],
      setupInstructions:
        'Configured via firebase-applet-config.json and verified on every protected /api/v1 route using firebase-admin.',
    },
    {
      id: 'gemini',
      name: 'Gemini AI Services (@google/genai)',
      configured: Boolean(env.geminiApiKey && env.geminiApiKey !== 'MY_GEMINI_API_KEY'),
      mode:
        env.geminiApiKey && env.geminiApiKey !== 'MY_GEMINI_API_KEY'
          ? 'LIVE'
          : 'ADAPTER_UNCONFIGURED',
      purpose:
        'Server-side AI tutor, question generator, weakness analysis, study planner, and mock interview evaluation.',
      requiredEnvVars: ['GEMINI_API_KEY'],
      setupInstructions:
        'Set GEMINI_API_KEY in AI Studio Settings > Secrets to enable live Gemini Interactions API responses.',
    },
    {
      id: 'judge0',
      name: 'Judge0 Isolated Code Execution',
      configured: Boolean(env.judge0ApiUrl && env.judge0ApiKey),
      mode: env.judge0ApiUrl && env.judge0ApiKey ? 'LIVE' : 'ADAPTER_UNCONFIGURED',
      purpose: 'Sandboxed compilation and execution for Python, C, C++, Java, and JavaScript submissions.',
      requiredEnvVars: ['JUDGE0_API_URL', 'JUDGE0_API_KEY'],
      setupInstructions:
        'Configure JUDGE0_API_URL and JUDGE0_API_KEY (e.g., self-hosted Judge0 CE/Extra or RapidAPI Judge0) in Settings > Secrets. Submitted code is never executed on the Node.js server.',
    },
    {
      id: 'gcs',
      name: 'Google Cloud Storage (GCS)',
      configured: Boolean(env.gcsBucketName),
      mode: env.gcsBucketName ? 'LIVE' : 'ADAPTER_UNCONFIGURED',
      purpose: 'Signed URL storage for student resumes, batch CSV imports, and placement report exports.',
      requiredEnvVars: ['GCS_BUCKET_NAME', 'GCP_PROJECT_ID'],
      setupInstructions:
        'Set GCS_BUCKET_NAME and GCP_PROJECT_ID with Cloud Storage IAM permissions to enable signed object uploads and downloads.',
    },
  ];
}
