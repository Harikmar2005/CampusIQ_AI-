import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { getTableColumns } from 'drizzle-orm';
import { studyFocusSessions } from '../src/db/schema.ts';

describe('Dark Student Dashboard Overview', () => {
  it('defines study_focus_sessions table with tenant & student columns', () => {
    const cols = getTableColumns(studyFocusSessions);
    expect(Object.keys(cols)).toEqual(
      expect.arrayContaining([
        'id',
        'collegeId',
        'studentId',
        'sessionType',
        'durationMinutes',
        'completedAt',
        'createdAt',
      ]),
    );
  });

  it('uses exact requested CampusIQ AI dark navy color palette tokens', () => {
    const css = fs.readFileSync(path.resolve('src/index.css'), 'utf8');
    for (const token of [
      '#070D1B',
      '#0B1224',
      '#0A1020',
      '#111C32',
      '#398BFF',
      '#35D5F2',
      '#F5F7FF',
      '#9AAAC4',
    ]) {
      expect(css).toContain(token);
    }
  });

  it('preserves all 9 Student Dashboard navigation routes', () => {
    const source = fs.readFileSync(
      path.resolve('src/pages/dashboards/StudentDashboard.tsx'),
      'utf8',
    );
    for (const id of [
      'overview',
      'missions',
      'aptitude',
      'revision',
      'practice',
      'study-plan',
      'ai-tutor',
      'drives',
      'profile',
    ]) {
      expect(source).toContain(`id: '${id}'`);
    }
  });

  it('defaults DashboardShell to dark mode unless user explicitly selects light', () => {
    const shell = fs.readFileSync(
      path.resolve('src/components/layout/DashboardShell.tsx'),
      'utf8',
    );
    expect(shell).toContain("getItem(THEME_STORAGE_KEY) !== 'light'");
    expect(shell).toContain('bg-[#0A1020]');
    expect(shell).toContain('CampusIQ');
  });

  it('contains zero fake battery, CPU, RAM, or network telemetry in overview widgets', () => {
    const overviewDir = path.resolve('src/components/student/overview');
    const files = fs.readdirSync(overviewDir).filter((f) => f.endsWith('.tsx'));
    expect(files.length).toBeGreaterThanOrEqual(9);
    const forbidden = /\b(battery|wifi|network speed|disk space|ram usage|cpu usage)\b/i;
    for (const file of files) {
      const content = fs.readFileSync(path.join(overviewDir, file), 'utf8');
      expect(content, `${file} must not display fake system telemetry`).not.toMatch(forbidden);
    }
  });

  it('enforces tenant isolation and bounded validation in studentRoutes focus-sessions', () => {
    const routes = fs.readFileSync(
      path.resolve('src/server/routes/v1/studentRoutes.ts'),
      'utf8',
    );
    expect(routes).toContain("router.post('/focus-sessions'");
    expect(routes).toContain('assertTenantAccess(authUser)');
    expect(routes).toContain("eq(studyFocusSessions.collegeId, collegeId)");
    expect(routes).toContain('durationMinutes: z.number().int().min(1).max(120)');
  });
});
