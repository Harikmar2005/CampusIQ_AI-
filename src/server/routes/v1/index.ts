import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../../../db/index.ts';
import { batches, colleges, departments } from '../../../db/schema.ts';
import { ensureCatalogSeeded } from '../../../db/seed.ts';
import { getIntegrationStatuses } from '../../config/env.ts';
import { requireAuth } from '../../middleware/auth.ts';
import authRoutes from './authRoutes.ts';
import studentRoutes from './studentRoutes.ts';
import trainerRoutes from './trainerRoutes.ts';
import placementRoutes from './placementRoutes.ts';
import adminRoutes from './adminRoutes.ts';
import missionsRoutes from './missionsRoutes.ts';
import aptitudeRoutes from './aptitudeRoutes.ts';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'placeprep-ai',
    apiVersion: 'v1',
    timestamp: new Date().toISOString(),
  });
});

router.get('/colleges/public', async (_req, res, next) => {
  try {
    await ensureCatalogSeeded();

    const activeColleges = await db
      .select({
        id: colleges.id,
        name: colleges.name,
        code: colleges.code,
        domain: colleges.domain,
        city: colleges.city,
        state: colleges.state,
      })
      .from(colleges)
      .where(eq(colleges.isActive, true));

    const allDepartments = await db
      .select({
        id: departments.id,
        collegeId: departments.collegeId,
        name: departments.name,
        code: departments.code,
      })
      .from(departments);

    const allBatches = await db
      .select({
        id: batches.id,
        collegeId: batches.collegeId,
        departmentId: batches.departmentId,
        name: batches.name,
        graduationYear: batches.graduationYear,
      })
      .from(batches)
      .where(eq(batches.isActive, true));

    res.json({
      colleges: activeColleges,
      departments: allDepartments,
      batches: allBatches,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/integrations/status', requireAuth, (_req, res) => {
  res.json({
    integrations: getIntegrationStatuses(),
  });
});

router.use('/auth', authRoutes);
router.use('/student', studentRoutes);
router.use('/missions', missionsRoutes);
router.use('/aptitude', aptitudeRoutes);
router.use('/trainer', trainerRoutes);
router.use('/placement', placementRoutes);
router.use('/admin', adminRoutes);

export default router;
