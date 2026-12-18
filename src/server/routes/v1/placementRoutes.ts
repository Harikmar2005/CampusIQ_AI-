import { Router } from 'express';
import { and, count, desc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../../db/index.ts';
import {
  assessments,
  batches,
  colleges,
  companies,
  departments,
  driveApplications,
  placementDrives,
  studentDailyMissions,
  studentProfiles,
  studentStreaks,
  studentTopicProgress,
  studentXp,
  users,
} from '../../../db/schema.ts';
import {
  assertTenantAccess,
  requireAuth,
  requireRole,
  writeAuditLog,
  type AuthRequest,
} from '../../middleware/auth.ts';
import { ApiError } from '../../middleware/errorHandler.ts';
import { getUtcDateString } from '../../services/domain/missionService.ts';

const router = Router();

router.use(requireAuth, requireRole('PLACEMENT_OFFICER'));

router.get('/dashboard', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const today = getUtcDateString();

    const [college] = await db
      .select()
      .from(colleges)
      .where(eq(colleges.id, collegeId))
      .limit(1);

    const [{ studentCount }] = await db
      .select({ studentCount: count() })
      .from(studentProfiles)
      .where(eq(studentProfiles.collegeId, collegeId));

    const [{ assessmentCount }] = await db
      .select({ assessmentCount: count() })
      .from(assessments)
      .where(eq(assessments.collegeId, collegeId));

    const [{ applicationCount }] = await db
      .select({ applicationCount: count() })
      .from(driveApplications)
      .where(eq(driveApplications.collegeId, collegeId));

    const deptRows = await db
      .select()
      .from(departments)
      .where(eq(departments.collegeId, collegeId));

    const batchRows = await db
      .select()
      .from(batches)
      .where(eq(batches.collegeId, collegeId))
      .orderBy(desc(batches.graduationYear));

    const drives = await db
      .select({
        id: placementDrives.id,
        roleTitle: placementDrives.roleTitle,
        ctcPackage: placementDrives.ctcPackage,
        location: placementDrives.location,
        minCgpa: placementDrives.minCgpa,
        maxBacklogs: placementDrives.maxBacklogs,
        eligibleGraduationYear: placementDrives.eligibleGraduationYear,
        status: placementDrives.status,
        applicationDeadline: placementDrives.applicationDeadline,
        companyName: companies.name,
        companyIndustry: companies.industry,
      })
      .from(placementDrives)
      .innerJoin(companies, eq(placementDrives.companyId, companies.id))
      .where(eq(placementDrives.collegeId, collegeId))
      .orderBy(desc(placementDrives.createdAt));

    const studentRoster = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        rollNumber: studentProfiles.rollNumber,
        cgpa: studentProfiles.cgpa,
        activeBacklogs: studentProfiles.activeBacklogs,
        readinessScore: studentProfiles.readinessScore,
      })
      .from(studentProfiles)
      .innerJoin(users, eq(studentProfiles.userId, users.id))
      .where(eq(studentProfiles.collegeId, collegeId))
      .limit(25);

    const availableCompanies = await db
      .select({
        id: companies.id,
        name: companies.name,
        industry: companies.industry,
      })
      .from(companies);

    const [topicStats] = await db
      .select({
        avgMasteryPercent: sql<number>`coalesce(round(avg(${studentTopicProgress.completionPercent})), 0)::int`,
        masteredTopicsTotal: sql<number>`count(*) filter (where ${studentTopicProgress.masteryStatus} = 'MASTERED')::int`,
        lessonsCompletedTotal: sql<number>`count(*) filter (where ${studentTopicProgress.lessonCompleted} = true)::int`,
      })
      .from(studentTopicProgress)
      .where(eq(studentTopicProgress.collegeId, collegeId));

    const [missionStatsToday] = await db
      .select({
        totalAssignedTasks: sql<number>`coalesce(sum(${studentDailyMissions.totalTasks}), 0)::int`,
        totalCompletedTasks: sql<number>`coalesce(sum(${studentDailyMissions.completedTasks}), 0)::int`,
      })
      .from(studentDailyMissions)
      .where(
        and(
          eq(studentDailyMissions.collegeId, collegeId),
          eq(studentDailyMissions.missionDate, today),
        ),
      );

    const [streakStats] = await db
      .select({
        activeStreakStudents: sql<number>`count(*) filter (where ${studentStreaks.currentDailyStreak} > 0)::int`,
      })
      .from(studentStreaks)
      .where(eq(studentStreaks.collegeId, collegeId));

    const [xpTotals] = await db
      .select({
        totalCollegeXp: sql<number>`coalesce(sum(${studentXp.totalXp}), 0)::int`,
      })
      .from(studentXp)
      .where(eq(studentXp.collegeId, collegeId));

    const topLearners = await db
      .select({
        studentId: studentXp.studentId,
        fullName: users.fullName,
        totalXp: studentXp.totalXp,
        weeklyXp: studentXp.weeklyXp,
        level: studentXp.level,
        missionsCompletedTotal: studentXp.missionsCompletedTotal,
      })
      .from(studentXp)
      .innerJoin(users, eq(studentXp.studentId, users.id))
      .where(eq(studentXp.collegeId, collegeId))
      .orderBy(desc(studentXp.weeklyXp), desc(studentXp.totalXp))
      .limit(5);

    const dailyMissionCompletionRate =
      Number(missionStatsToday?.totalAssignedTasks ?? 0) > 0
        ? Math.round(
            (Number(missionStatsToday.totalCompletedTasks) /
              Number(missionStatsToday.totalAssignedTasks)) *
              100,
          )
        : 0;

    res.json({
      college: college ?? null,
      metrics: {
        studentCount: Number(studentCount),
        departmentCount: deptRows.length,
        batchCount: batchRows.length,
        assessmentCount: Number(assessmentCount),
        activeDriveCount: drives.filter((d) => d.status === 'OPEN').length,
        applicationCount: Number(applicationCount),
      },
      aptitudeAnalytics: {
        avgMasteryPercent: Number(topicStats?.avgMasteryPercent ?? 0),
        masteredTopicsTotal: Number(topicStats?.masteredTopicsTotal ?? 0),
        lessonsCompletedTotal: Number(topicStats?.lessonsCompletedTotal ?? 0),
        dailyMissionCompletionRate,
        activeStreakStudents: Number(streakStats?.activeStreakStudents ?? 0),
        totalCollegeXp: Number(xpTotals?.totalCollegeXp ?? 0),
        topLearners,
      },
      departments: deptRows,
      batches: batchRows,
      drives,
      companies: availableCompanies,
      studentRoster,
    });
  } catch (error) {
    next(error);
  }
});

const CreateDriveSchema = z.object({
  companyId: z.string().uuid(),
  roleTitle: z.string().trim().min(3).max(150),
  ctcPackage: z.string().trim().min(2).max(60),
  location: z.string().trim().min(2).max(100),
  minCgpa: z.coerce.number().min(0).max(10),
  maxBacklogs: z.coerce.number().int().min(0).max(20),
  eligibleGraduationYear: z.coerce.number().int().min(2024).max(2032),
  applicationDeadline: z.string().datetime(),
});

router.post('/drives', async (req: AuthRequest, res, next) => {
  try {
    const authUser = req.authUser!;
    const collegeId = assertTenantAccess(authUser);
    const body = CreateDriveSchema.parse(req.body);

    const [company] = await db
      .select({ id: companies.id })
      .from(companies)
      .where(eq(companies.id, body.companyId))
      .limit(1);

    if (!company) {
      throw new ApiError(404, 'COMPANY_NOT_FOUND', 'Selected company was not found.');
    }

    const [created] = await db
      .insert(placementDrives)
      .values({
        collegeId,
        companyId: body.companyId,
        createdById: authUser.id,
        roleTitle: body.roleTitle,
        ctcPackage: body.ctcPackage,
        location: body.location,
        minCgpa: body.minCgpa.toFixed(2),
        maxBacklogs: body.maxBacklogs,
        eligibleGraduationYear: body.eligibleGraduationYear,
        status: 'OPEN',
        applicationDeadline: new Date(body.applicationDeadline),
      })
      .returning();

    await writeAuditLog({
      collegeId,
      actorId: authUser.id,
      actorRole: authUser.role,
      action: 'PLACEMENT_DRIVE_CREATED',
      resourceType: 'PLACEMENT_DRIVE',
      resourceId: created.id,
      metadata: { roleTitle: created.roleTitle, ctcPackage: created.ctcPackage },
      ipAddress: req.ip ?? null,
    });

    res.status(201).json({ drive: created });
  } catch (error) {
    next(error);
  }
});

export default router;
