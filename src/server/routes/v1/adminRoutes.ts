import { Router } from 'express';
import { count, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../../db/index.ts';
import {
  aiConversations,
  auditLogs,
  colleges,
  placementDrives,
  platformConfigs,
  questions,
  users,
} from '../../../db/schema.ts';
import { requireAuth, requireRole, writeAuditLog, type AuthRequest } from '../../middleware/auth.ts';
import { ApiError } from '../../middleware/errorHandler.ts';

const router = Router();

router.use(requireAuth, requireRole('SUPER_ADMIN'));

router.get('/dashboard', async (_req: AuthRequest, res, next) => {
  try {
    const allColleges = await db
      .select()
      .from(colleges)
      .orderBy(desc(colleges.createdAt));

    const [{ totalUsers }] = await db.select({ totalUsers: count() }).from(users);
    const [{ totalQuestions }] = await db.select({ totalQuestions: count() }).from(questions);
    const [{ totalDrives }] = await db.select({ totalDrives: count() }).from(placementDrives);
    const [{ totalAiSessions }] = await db
      .select({ totalAiSessions: count() })
      .from(aiConversations);

    const recentUsers = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        role: users.role,
        status: users.status,
        collegeId: users.collegeId,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(20);

    const recentAuditLogs = await db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.createdAt))
      .limit(25);

    const configs = await db.select().from(platformConfigs);

    res.json({
      metrics: {
        collegeCount: allColleges.length,
        userCount: Number(totalUsers),
        questionBankCount: Number(totalQuestions),
        activeDriveCount: Number(totalDrives),
        aiSessionCount: Number(totalAiSessions),
      },
      colleges: allColleges,
      users: recentUsers,
      auditLogs: recentAuditLogs,
      configs,
    });
  } catch (error) {
    next(error);
  }
});

const OnboardCollegeSchema = z.object({
  name: z.string().trim().min(3).max(160),
  code: z
    .string()
    .trim()
    .min(2)
    .max(24)
    .regex(/^[A-Z0-9-]+$/, 'Code must contain uppercase letters, numbers, or hyphens only'),
  domain: z.string().trim().min(3).max(120),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  tier: z.enum(['STANDARD', 'ENTERPRISE']).default('STANDARD'),
  aiDailyTokenLimit: z.coerce.number().int().min(10000).max(10000000).default(250000),
});

router.post('/colleges', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const body = OnboardCollegeSchema.parse(req.body);

    const [created] = await db
      .insert(colleges)
      .values({
        name: body.name,
        code: body.code,
        domain: body.domain.toLowerCase(),
        city: body.city,
        state: body.state,
        tier: body.tier,
        aiDailyTokenLimit: body.aiDailyTokenLimit,
      })
      .returning();

    await writeAuditLog({
      collegeId: created.id,
      actorId: authUser.id,
      actorRole: authUser.role,
      action: 'COLLEGE_ONBOARDED',
      resourceType: 'COLLEGE',
      resourceId: created.id,
      metadata: { code: created.code, domain: created.domain },
      ipAddress: req.ip ?? null,
    });

    res.status(201).json({ college: created });
  } catch (error) {
    next(error);
  }
});

const UpdateUserRoleSchema = z.object({
  role: z.enum(['STUDENT', 'TRAINER', 'PLACEMENT_OFFICER', 'SUPER_ADMIN']),
  status: z.enum(['ACTIVE', 'PENDING', 'SUSPENDED']).optional(),
});

router.patch('/users/:userId/role', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const targetUserId = String(req.params['userId']);
    const body = UpdateUserRoleSchema.parse(req.body);

    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.id, targetUserId))
      .limit(1);

    if (!existing) {
      throw new ApiError(404, 'USER_NOT_FOUND', 'Target user was not found.');
    }

    const [updated] = await db
      .update(users)
      .set({
        role: body.role,
        ...(body.status ? { status: body.status } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.id, targetUserId))
      .returning();

    await writeAuditLog({
      collegeId: updated.collegeId,
      actorId: authUser.id,
      actorRole: authUser.role,
      action: 'USER_ROLE_UPDATED',
      resourceType: 'USER',
      resourceId: updated.id,
      metadata: { previousRole: existing.role, newRole: updated.role, status: updated.status },
      ipAddress: req.ip ?? null,
    });

    res.json({ user: updated });
  } catch (error) {
    next(error);
  }
});

export default router;
