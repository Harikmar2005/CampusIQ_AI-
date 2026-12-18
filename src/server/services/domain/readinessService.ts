/**
 * Deterministic backend readiness & assessment scoring calculations.
 * Never delegates numerical scoring or readiness percentages to LLMs.
 */

export interface ReadinessInput {
  aptitudeAveragePercent: number;
  codingSolvedRatio: number; // 0 to 1
  mockTestAveragePercent: number;
  studyPlanCompletionRatio: number; // 0 to 1
  cgpa: number;
}

export interface ReadinessBreakdown {
  overallScore: number;
  tier: 'PLACEMENT_READY' | 'DEVELOPING' | 'FOUNDATION';
  weights: {
    aptitude: number;
    coding: number;
    assessments: number;
    consistency: number;
    academics: number;
  };
}

export function calculateDeterministicReadiness(input: ReadinessInput): ReadinessBreakdown {
  const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

  const aptitude = clamp(input.aptitudeAveragePercent, 0, 100) * 0.25;
  const coding = clamp(input.codingSolvedRatio * 100, 0, 100) * 0.30;
  const assessments = clamp(input.mockTestAveragePercent, 0, 100) * 0.25;
  const consistency = clamp(input.studyPlanCompletionRatio * 100, 0, 100) * 0.10;
  const academics = clamp((input.cgpa / 10) * 100, 0, 100) * 0.10;

  const overallScore = Math.round(aptitude + coding + assessments + consistency + academics);

  let tier: ReadinessBreakdown['tier'] = 'FOUNDATION';
  if (overallScore >= 75) {
    tier = 'PLACEMENT_READY';
  } else if (overallScore >= 50) {
    tier = 'DEVELOPING';
  }

  return {
    overallScore,
    tier,
    weights: {
      aptitude: Math.round(aptitude),
      coding: Math.round(coding),
      assessments: Math.round(assessments),
      consistency: Math.round(consistency),
      academics: Math.round(academics),
    },
  };
}

export function evaluateDriveEligibility(params: {
  studentCgpa: number;
  studentBacklogs: number;
  studentGradYear: number | null;
  driveMinCgpa: number;
  driveMaxBacklogs: number;
  driveGradYear: number;
}): { eligible: boolean; reasons: string[] } {
  const reasons: string[] = [];

  if (params.studentCgpa < params.driveMinCgpa) {
    reasons.push(`Minimum CGPA ${params.driveMinCgpa.toFixed(2)} required (yours: ${params.studentCgpa.toFixed(2)})`);
  }
  if (params.studentBacklogs > params.driveMaxBacklogs) {
    reasons.push(`Maximum ${params.driveMaxBacklogs} active backlogs allowed (yours: ${params.studentBacklogs})`);
  }
  if (params.studentGradYear !== null && params.studentGradYear !== params.driveGradYear) {
    reasons.push(`Restricted to ${params.driveGradYear} graduating batch`);
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}
