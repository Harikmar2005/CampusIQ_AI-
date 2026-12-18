import { Router } from 'express';
import { count, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../../db/index.ts';
import {
  batches,
  colleges,
  departments,
  notifications,
  studentProfiles,
  studyPlans,
  studyPlanTasks,
  trainers,
  users,
} from '../../../db/schema.ts';
import { verifyFirebaseToken, writeAuditLog, type AuthRequest } from '../../middleware/auth.ts';
import { ApiError } from '../../middleware/errorHandler.ts';
import { authRateLimiter } from '../../middleware/security.ts';

const router = Router();

const RegisterSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  role: z.enum(['STUDENT', 'TRAINER', 'PLACEMENT_OFFICER', 'SUPER_ADMIN']),
  collegeId: z.string().uuid('Select a valid college').optional(),
  departmentId: z.string().uuid().optional().nullable(),
  batchId: z.string().uuid().optional().nullable(),
  rollNumber: z.string().trim().min(2).max(40).optional(),
  cgpa: z.coerce.number().min(0).max(10).optional(),
  targetRole: z.string().trim().max(100).optional(),
  specialization: z.string().trim().min(2).max(120).optional(),
});

async function checkCanClaimSuperAdmin(email?: string): Promise<boolean> {
  const configuredAdminEmail = process.env['SUPER_ADMIN_EMAIL']?.trim().toLowerCase();
  if (configuredAdminEmail && email?.trim().toLowerCase() === configuredAdminEmail) {
    return true;
  }
  const [{ total }] = await db
    .select({ total: count() })
    .from(users)
    .where(eq(users.role, 'SUPER_ADMIN'));
  return Number(total) === 0;
}

router.get('/me', authRateLimiter, verifyFirebaseToken, async (req: AuthRequest, res, next) => {
  try {
    const firebaseUser = req.firebaseUser!;
    const [existingUser] = await db
      .select({
        id: users.id,
        firebaseUid: users.firebaseUid,
        collegeId: users.collegeId,
        email: users.email,
        fullName: users.fullName,
        avatarUrl: users.avatarUrl,
        role: users.role,
        status: users.status,
        lastLoginAt: users.lastLoginAt,
      })
      .from(users)
      .where(eq(users.firebaseUid, firebaseUser.uid))
      .limit(1);

    if (!existingUser) {
      const canClaimSuperAdmin = await checkCanClaimSuperAdmin(firebaseUser.email);
      res.json({
        authenticated: true,
        registered: false,
        canClaimSuperAdmin,
        firebase: {
          uid: firebaseUser.uid,
          email: firebaseUser.email ?? '',
          name: (firebaseUser['name'] as string | undefined) ?? '',
          picture: (firebaseUser['picture'] as string | undefined) ?? null,
        },
      });
      return;
    }

    await db
      .update(users)
      .set({ lastLoginAt: new Date(), updatedAt: new Date() })
      .where(eq(users.id, existingUser.id));

    let college = null;
    if (existingUser.collegeId) {
      const [foundCollege] = await db
        .select({
          id: colleges.id,
          name: colleges.name,
          code: colleges.code,
          domain: colleges.domain,
          city: colleges.city,
          state: colleges.state,
        })
        .from(colleges)
        .where(eq(colleges.id, existingUser.collegeId))
        .limit(1);
      college = foundCollege ?? null;
    }

    res.json({
      authenticated: true,
      registered: true,
      user: existingUser,
      college,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/register', authRateLimiter, verifyFirebaseToken, async (req: AuthRequest, res, next) => {
  try {
    const firebaseUser = req.firebaseUser!;
    const email = firebaseUser.email;
    if (!email) {
      throw new ApiError(400, 'EMAIL_REQUIRED', 'Authenticated account must include a verified email address.');
    }

    const body = RegisterSchema.parse(req.body);

    const [alreadyRegistered] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.firebaseUid, firebaseUser.uid))
      .limit(1);

    if (alreadyRegistered) {
      throw new ApiError(409, 'ALREADY_REGISTERED', 'Account profile is already registered.');
    }

    if (body.role === 'SUPER_ADMIN') {
      const allowed = await checkCanClaimSuperAdmin(email);
      if (!allowed) {
        throw new ApiError(
          403,
          'SUPER_ADMIN_RESTRICTED',
          'A Super Admin already exists. Contact the platform administrator for role elevation.',
        );
      }
    } else if (!body.collegeId) {
      throw new ApiError(400, 'COLLEGE_REQUIRED', 'Please select your college to register.');
    }

    let resolvedCollegeId: string | null = body.collegeId ?? null;
    if (resolvedCollegeId) {
      const [college] = await db
        .select({ id: colleges.id, isActive: colleges.isActive })
        .from(colleges)
        .where(eq(colleges.id, resolvedCollegeId))
        .limit(1);

      if (!college || !college.isActive) {
        throw new ApiError(404, 'COLLEGE_NOT_FOUND', 'Selected college was not found or is inactive.');
      }

      if (body.departmentId) {
        const [dept] = await db
          .select({ id: departments.id, collegeId: departments.collegeId })
          .from(departments)
          .where(eq(departments.id, body.departmentId))
          .limit(1);
        if (!dept || dept.collegeId !== resolvedCollegeId) {
          throw new ApiError(400, 'INVALID_DEPARTMENT', 'Department does not belong to the selected college.');
        }
      }

      if (body.batchId) {
        const [batch] = await db
          .select({ id: batches.id, collegeId: batches.collegeId })
          .from(batches)
          .where(eq(batches.id, body.batchId))
          .limit(1);
        if (!batch || batch.collegeId !== resolvedCollegeId) {
          throw new ApiError(400, 'INVALID_BATCH', 'Batch does not belong to the selected college.');
        }
      }
    }

    if (body.role === 'STUDENT' && !body.rollNumber) {
      throw new ApiError(400, 'ROLL_NUMBER_REQUIRED', 'Roll number is required for student registration.');
    }

    const createdUser = await db.transaction(async (tx) => {
      const [newUser] = await tx
        .insert(users)
        .values({
          firebaseUid: firebaseUser.uid,
          collegeId: resolvedCollegeId,
          email,
          fullName: body.fullName,
          avatarUrl: (firebaseUser['picture'] as string | undefined) ?? null,
          role: body.role,
          status: 'ACTIVE',
          lastLoginAt: new Date(),
        })
        .returning();

      if (body.role === 'STUDENT' && resolvedCollegeId) {
        await tx.insert(studentProfiles).values({
          userId: newUser.id,
          collegeId: resolvedCollegeId,
          departmentId: body.departmentId ?? null,
          batchId: body.batchId ?? null,
          rollNumber: body.rollNumber!,
          cgpa: (body.cgpa ?? 7.5).toFixed(2),
          targetRole: body.targetRole || 'Software Engineer',
          skills: ['Problem Solving', 'Data Structures'],
          readinessScore: 0,
        });

        const [starterPlan] = await tx
          .insert(studyPlans)
          .values({
            collegeId: resolvedCollegeId,
            studentId: newUser.id,
            title: 'Foundation Placement Readiness Plan',
            targetCompanies: ['Zoho Corporation', 'Razorpay Engineering'],
            weeklyHours: 10,
            isAiGenerated: false,
            promptVersion: 'baseline-v1',
          })
          .returning();

        await tx.insert(studyPlanTasks).values([
          {
            studyPlanId: starterPlan.id,
            weekNumber: 1,
            domain: 'QUANTITATIVE',
            title: 'Complete Time & Work Diagnostic Set',
            description: 'Solve 15 medium-difficulty quantitative aptitude questions under timed practice.',
          },
          {
            studyPlanId: starterPlan.id,
            weekNumber: 1,
            domain: 'CODING',
            title: 'Solve Pair Sum in Sorted Telemetry Stream',
            description: 'Implement O(n) hash map or two-pointer lookup and verify sample cases.',
          },
          {
            studyPlanId: starterPlan.id,
            weekNumber: 2,
            domain: 'TECHNICAL',
            title: 'Review OS & DBMS Indexing Fundamentals',
            description: 'Prepare core interview concepts for campus technical rounds.',
          },
        ]);
      }

      if (body.role === 'TRAINER' && resolvedCollegeId) {
        await tx.insert(trainers).values({
          userId: newUser.id,
          collegeId: resolvedCollegeId,
          specialization: body.specialization || 'Aptitude & Technical Training',
        });
      }

      await tx.insert(notifications).values({
        collegeId: resolvedCollegeId,
        userId: newUser.id,
        title: 'Welcome to PlacePrep AI',
        message: `Your ${body.role.replace('_', ' ').toLowerCase()} workspace is active.`,
        category: 'SYSTEM',
      });

      return newUser;
    });

    await writeAuditLog({
      collegeId: resolvedCollegeId,
      actorId: createdUser.id,
      actorRole: createdUser.role,
      action: 'USER_REGISTERED',
      resourceType: 'USER',
      resourceId: createdUser.id,
      metadata: { role: createdUser.role },
      ipAddress: req.ip ?? null,
    });

    res.status(201).json({
      registered: true,
      user: createdUser,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
