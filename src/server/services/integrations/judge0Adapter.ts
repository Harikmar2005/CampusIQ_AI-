import { getEnvConfig } from '../../config/env.ts';

export type SupportedCodingLanguage = 'PYTHON' | 'C' | 'CPP' | 'JAVA' | 'JAVASCRIPT';

export const JUDGE0_LANGUAGE_IDS: Record<SupportedCodingLanguage, number> = {
  C: 50,
  CPP: 54,
  JAVA: 62,
  JAVASCRIPT: 63,
  PYTHON: 71,
};

export interface Judge0ExecutionRequest {
  language: SupportedCodingLanguage;
  sourceCode: string;
  stdin: string;
  expectedOutput?: string;
  timeLimitSeconds?: number;
  memoryLimitKb?: number;
}

export interface Judge0ExecutionResult {
  configured: boolean;
  status:
    | 'ACCEPTED'
    | 'WRONG_ANSWER'
    | 'TIME_LIMIT_EXCEEDED'
    | 'COMPILATION_ERROR'
    | 'RUNTIME_ERROR'
    | 'ADAPTER_UNCONFIGURED';
  stdout: string | null;
  stderr: string | null;
  compileOutput: string | null;
  timeMs: number | null;
  memoryKb: number | null;
  judge0Token: string | null;
  setupMessage?: string;
}

/**
 * Isolated coding execution adapter.
 * Strictly delegates execution to an external Judge0 sandbox; never executes
 * user-submitted code inside the PlacePrep Node.js runtime.
 */
export async function executeWithJudge0(
  payload: Judge0ExecutionRequest,
): Promise<Judge0ExecutionResult> {
  const { judge0ApiUrl, judge0ApiKey, judge0ApiHost } = getEnvConfig();

  if (!judge0ApiUrl || !judge0ApiKey) {
    return {
      configured: false,
      status: 'ADAPTER_UNCONFIGURED',
      stdout: null,
      stderr: null,
      compileOutput: null,
      timeMs: null,
      memoryKb: null,
      judge0Token: null,
      setupMessage:
        'Judge0 isolated execution adapter is not configured. Set JUDGE0_API_URL and JUDGE0_API_KEY on the server to enable sandboxed code execution.',
    };
  }

  const normalizedUrl = judge0ApiUrl.replace(/\/+$/, '');
  const languageId = JUDGE0_LANGUAGE_IDS[payload.language];

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Auth-Token': judge0ApiKey,
  };
  if (judge0ApiHost) {
    headers['X-RapidAPI-Key'] = judge0ApiKey;
    headers['X-RapidAPI-Host'] = judge0ApiHost;
  }

  const response = await fetch(`${normalizedUrl}/submissions?base64_encoded=false&wait=true`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      language_id: languageId,
      source_code: payload.sourceCode,
      stdin: payload.stdin,
      expected_output: payload.expectedOutput,
      cpu_time_limit: payload.timeLimitSeconds ?? 2,
      memory_limit: payload.memoryLimitKb ?? 262144,
    }),
  });

  if (!response.ok) {
    throw new Error(`Judge0 upstream returned HTTP ${response.status}`);
  }

  const data = (await response.json()) as {
    token?: string;
    stdout?: string | null;
    stderr?: string | null;
    compile_output?: string | null;
    time?: string | null;
    memory?: number | null;
    status?: { id: number; description: string };
  };

  const statusId = data.status?.id ?? 13;
  let mappedStatus: Judge0ExecutionResult['status'] = 'RUNTIME_ERROR';
  if (statusId === 3) mappedStatus = 'ACCEPTED';
  else if (statusId === 4) mappedStatus = 'WRONG_ANSWER';
  else if (statusId === 5) mappedStatus = 'TIME_LIMIT_EXCEEDED';
  else if (statusId === 6) mappedStatus = 'COMPILATION_ERROR';

  return {
    configured: true,
    status: mappedStatus,
    stdout: data.stdout ?? null,
    stderr: data.stderr ?? null,
    compileOutput: data.compile_output ?? null,
    timeMs: data.time ? Math.round(Number(data.time) * 1000) : null,
    memoryKb: data.memory ?? null,
    judge0Token: data.token ?? null,
  };
}
