import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../../lib/firebase-admin.ts';
import { db } from '../../db/index.ts';
import { auditLogs, users } from '../../db/schema.ts';
import { ApiError } from './errorHandler.ts';

export type UserRole = 'STUDENT' | 'TRAINER' | 'PLACEMENT_OFFICER' | 'SUPER_ADMIN';

export interface AuthenticatedUserRecord {
  id: string;
  firebaseUid: string;
  collegeId: string | null;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: UserRole;
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED';
}

export interface AuthRequest extends Request {
  firebaseUser?: DecodedIdToken;
  authUser?: AuthenticatedUserRecord;
}

/**
 * Verifies the Firebase ID token from Authorization: Bearer <token>.
 * Does not require an existing PlacePrep user profile row (used by /auth/me and /auth/register).
 */
export async function verifyFirebaseToken(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(new ApiError(401, 'UNAUTHORIZED', 'Missing Bearer authorization token.'));
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    next(new ApiError(401, 'UNAUTHORIZED', 'Empty authorization token.'));
    return;
  }

  try {
    req.firebaseUser = await adminAuth.verifyIdToken(token);
    next();
  } catch (error) {
    console.error('Firebase token verification failed:', error);
    next(new ApiError(401, 'INVALID_TOKEN', 'Authentication token is invalid or expired.'));
  }
}

/**
 * Requires both a verified Firebase ID token AND an active registered PlacePrep user record.
 */
export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  await verifyFirebaseToken(req, res, async (err?: unknown) => {
    if (err) {
      next(err);
      return;
    }

    if (!req.firebaseUser) {
      next(new ApiError(401, 'UNAUTHORIZED', 'Authentication context missing.'));
      return;
    }

    try {
      const [user] = await db
        .select({
          id: users.id,
          firebaseUid: users.firebaseUid,
          collegeId: users.collegeId,
          email: users.email,
          fullName: users.fullName,
          avatarUrl: users.avatarUrl,
          role: users.role,
          status: users.status,
        })
        .from(users)
        .where(eq(users.firebaseUid, req.firebaseUser.uid))
        .limit(1);

      if (!user) {
        next(
          new ApiError(
            403,
            'PROFILE_REQUIRED',
            'Account registration is incomplete. Complete onboarding to access the workspace.',
          ),
        );
        return;
      }

      if (user.status === 'SUSPENDED') {
        next(
          new ApiError(
            403,
            'ACCOUNT_SUSPENDED',
            'This account has been suspended by an administrator.',
          ),
        );
        return;
      }

      req.authUser = user;
      next();
    } catch (dbErr) {
      next(new ApiError(500, 'DATABASE_ERROR', 'Unable to verify account profile.', dbErr));
    }
  });
}

/**
 * Enforces server-side RBAC on routes.
 */
export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      next(new ApiError(401, 'UNAUTHORIZED', 'Authentication required.'));
      return;
    }

    if (!allowedRoles.includes(req.authUser.role)) {
      next(
        new ApiError(
          403,
          'FORBIDDEN_ROLE',
          `Access denied for role ${req.authUser.role}.`,
        ),
      );
      return;
    }

    next();
  };
}

/**
 * Strictly enforces college_id tenant isolation.
 * Non-Super-Admin callers may never read or mutate resources belonging to another college.
 */
export function assertTenantAccess(
  authUser: AuthenticatedUserRecord,
  requestedCollegeId?: string | null,
): string {
  if (authUser.role === 'SUPER_ADMIN') {
    if (requestedCollegeId) {
      return requestedCollegeId;
    }
    if (authUser.collegeId) {
      return authUser.collegeId;
    }
    throw new ApiError(400, 'COLLEGE_REQUIRED', 'Target collegeId is required for this operation.');
  }

  if (!authUser.collegeId) {
    throw new ApiError(403, 'TENANT_UNBOUND', 'User is not assigned to a college tenant.');
  }

  if (requestedCollegeId && requestedCollegeId !== authUser.collegeId) {
    throw new ApiError(
      403,
      'CROSS_TENANT_FORBIDDEN',
      'Cross-college tenant access is strictly prohibited.',
    );
  }

  return authUser.collegeId;
}

export async function writeAuditLog(params: {
  collegeId?: string | null;
  actorId?: string | null;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
}): Promise<void> {
  try {
    await db.insert(auditLogs).values({
      collegeId: params.collegeId ?? null,
      actorId: params.actorId ?? null,
      actorRole: params.actorRole,
      action: params.action,
      resourceType: params.resourceType,
      resourceId: params.resourceId ?? null,
      metadata: params.metadata ?? {},
      ipAddress: params.ipAddress ?? null,
    });
  } catch (error) {
    // Never crash business operations if audit persistence encounters a transient error,
    // but log clearly on the server for observability.
    console.error('Failed to persist audit log:', error);
  }
}
