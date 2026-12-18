import { describe, expect, it } from 'vitest';
import {
  assertTenantAccess,
  requireRole,
  type AuthenticatedUserRecord,
  type AuthRequest,
} from '../src/server/middleware/auth.ts';
import { executeWithJudge0 } from '../src/server/services/integrations/judge0Adapter.ts';

function makeUser(overrides: Partial<AuthenticatedUserRecord>): AuthenticatedUserRecord {
  return {
    id: '00000000-0000-0000-0000-000000000001',
    firebaseUid: 'fb-uid-1',
    collegeId: '11111111-1111-1111-1111-111111111111',
    email: 'student@niet.edu.in',
    fullName: 'Test Student',
    avatarUrl: null,
    role: 'STUDENT',
    status: 'ACTIVE',
    ...overrides,
  };
}

describe('Multi-tenant isolation (assertTenantAccess)', () => {
  it('blocks cross-college tenant access for non-super-admin roles', () => {
    const student = makeUser({
      role: 'STUDENT',
      collegeId: '11111111-1111-1111-1111-111111111111',
    });

    expect(() =>
      assertTenantAccess(student, '22222222-2222-2222-2222-222222222222'),
    ).toThrow(/Cross-college tenant access is strictly prohibited/i);
  });

  it('permits same-college access and Super Admin cross-tenant scoping', () => {
    const officer = makeUser({
      role: 'PLACEMENT_OFFICER',
      collegeId: '11111111-1111-1111-1111-111111111111',
    });
    expect(assertTenantAccess(officer, '11111111-1111-1111-1111-111111111111')).toBe(
      '11111111-1111-1111-1111-111111111111',
    );

    const superAdmin = makeUser({ role: 'SUPER_ADMIN', collegeId: null });
    expect(assertTenantAccess(superAdmin, '22222222-2222-2222-2222-222222222222')).toBe(
      '22222222-2222-2222-2222-222222222222',
    );
  });
});

describe('Server-side RBAC (requireRole)', () => {
  it('rejects unauthorized roles via next(ApiError)', () => {
    const middleware = requireRole('PLACEMENT_OFFICER', 'SUPER_ADMIN');
    const req = { authUser: makeUser({ role: 'STUDENT' }) } as AuthRequest;
    let capturedError: unknown = null;

    middleware(req, {} as never, (err?: unknown) => {
      capturedError = err;
    });

    expect(capturedError).toBeInstanceOf(Error);
    expect((capturedError as { statusCode?: number }).statusCode).toBe(403);
  });

  it('allows authorized roles', () => {
    const middleware = requireRole('TRAINER', 'PLACEMENT_OFFICER');
    const req = { authUser: makeUser({ role: 'TRAINER' }) } as AuthRequest;
    let capturedError: unknown = null;

    middleware(req, {} as never, (err?: unknown) => {
      capturedError = err;
    });

    expect(capturedError).toBeUndefined();
  });
});

describe('Judge0 Isolated Code Execution Adapter', () => {
  it('never fakes code execution when Judge0 credentials are unconfigured', async () => {
    const prevUrl = process.env['JUDGE0_API_URL'];
    const prevKey = process.env['JUDGE0_API_KEY'];
    delete process.env['JUDGE0_API_URL'];
    delete process.env['JUDGE0_API_KEY'];

    const result = await executeWithJudge0({
      language: 'PYTHON',
      sourceCode: 'print(42)',
      stdin: '',
    });

    expect(result.configured).toBe(false);
    expect(result.status).toBe('ADAPTER_UNCONFIGURED');
    expect(result.stdout).toBeNull();

    if (prevUrl !== undefined) process.env['JUDGE0_API_URL'] = prevUrl;
    if (prevKey !== undefined) process.env['JUDGE0_API_KEY'] = prevKey;
  });
});
