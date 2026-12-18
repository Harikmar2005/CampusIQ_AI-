import { describe, expect, it } from 'vitest';
import {
  calculateDeterministicReadiness,
  evaluateDriveEligibility,
} from '../src/server/services/domain/readinessService.ts';

describe('calculateDeterministicReadiness', () => {
  it('computes weighted score deterministically and classifies PLACEMENT_READY at >= 75', () => {
    const result = calculateDeterministicReadiness({
      aptitudeAveragePercent: 80,
      codingSolvedRatio: 0.8,
      mockTestAveragePercent: 80,
      studyPlanCompletionRatio: 1,
      cgpa: 8.5,
    });

    expect(result.overallScore).toBe(83);
    expect(result.tier).toBe('PLACEMENT_READY');
    expect(result.weights).toEqual({
      aptitude: 20,
      coding: 24,
      assessments: 20,
      consistency: 10,
      academics: 9,
    });
  });

  it('clamps out-of-range inputs and returns FOUNDATION below 50', () => {
    const result = calculateDeterministicReadiness({
      aptitudeAveragePercent: -10,
      codingSolvedRatio: 0,
      mockTestAveragePercent: 20,
      studyPlanCompletionRatio: 0,
      cgpa: 6.0,
    });

    expect(result.overallScore).toBe(11);
    expect(result.tier).toBe('FOUNDATION');
  });
});

describe('evaluateDriveEligibility', () => {
  it('allows eligible students matching CGPA, backlogs, and batch year', () => {
    const res = evaluateDriveEligibility({
      studentCgpa: 8.1,
      studentBacklogs: 0,
      studentGradYear: 2027,
      driveMinCgpa: 7.5,
      driveMaxBacklogs: 0,
      driveGradYear: 2027,
    });
    expect(res.eligible).toBe(true);
    expect(res.reasons).toHaveLength(0);
  });

  it('rejects students failing CGPA, backlog, or batch year criteria with clear reasons', () => {
    const res = evaluateDriveEligibility({
      studentCgpa: 6.4,
      studentBacklogs: 2,
      studentGradYear: 2026,
      driveMinCgpa: 7.5,
      driveMaxBacklogs: 0,
      driveGradYear: 2027,
    });
    expect(res.eligible).toBe(false);
    expect(res.reasons).toHaveLength(3);
  });
});
