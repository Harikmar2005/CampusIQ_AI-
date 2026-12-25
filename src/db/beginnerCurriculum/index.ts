import { getAllEnhancedTopics } from '../curriculumEnhanced/index.ts';
import { NUMBER_SYSTEM_GUIDE } from './numberSystem.ts';
import {
  BeginnerChapterGuide,
  BeginnerChapterValidationReport,
  CurriculumCompletionEntry,
  CurriculumCompletionSummary,
  CurriculumStatus,
  SanitizedBeginnerChapterGuide,
  sanitizeBeginnerGuideForClient,
  validateBeginnerChapter,
} from './types.ts';

export * from './types.ts';
export { NUMBER_SYSTEM_GUIDE };

export const BEGINNER_GUIDES_BY_SLUG: Record<string, BeginnerChapterGuide> = {
  [NUMBER_SYSTEM_GUIDE.topicSlug]: NUMBER_SYSTEM_GUIDE,
};

export function getBeginnerChapterBySlug(slug: string): BeginnerChapterGuide | null {
  return BEGINNER_GUIDES_BY_SLUG[slug] ?? null;
}

export function getSanitizedBeginnerGuide(slug: string): SanitizedBeginnerChapterGuide | null {
  const guide = getBeginnerChapterBySlug(slug);
  return guide ? sanitizeBeginnerGuideForClient(guide) : null;
}

export function getTopicCurriculumStatus(slug: string): CurriculumStatus {
  const guide = getBeginnerChapterBySlug(slug);
  return guide ? guide.status : 'AUDITED';
}

export function validateAllBeginnerChapters(): BeginnerChapterValidationReport[] {
  return Object.values(BEGINNER_GUIDES_BY_SLUG).map((guide) => validateBeginnerChapter(guide));
}

export function getCurriculumCompletionReport(): CurriculumCompletionSummary {
  const allTopics = getAllEnhancedTopics();
  const byStatus: Record<CurriculumStatus, number> = {
    AUDITED: 0,
    DRAFT: 0,
    PILOT_READY: 0,
    VALIDATED: 0,
    PUBLISHED: 0,
  };
  const pilotReadySlugs: string[] = [];
  let topicsWithWeakLegacyContent = 0;

  const entries: CurriculumCompletionEntry[] = allTopics.map((topic) => {
    const guide = getBeginnerChapterBySlug(topic.slug);
    const status: CurriculumStatus = guide ? guide.status : 'AUDITED';
    byStatus[status] += 1;
    if (status === 'PILOT_READY') pilotReadySlugs.push(topic.slug);

    const legacyMistakesCount = topic.commonMistakes.length;
    const legacyExamplesCount = topic.examples.length;
    const legacyPrerequisitesCount = topic.prerequisites.length;
    const legacyConceptLength = topic.conceptExplanation.trim().length;
    const shortQuestionExplanations = topic.questions.filter(
      (q) => q.explanation.trim().length < 30,
    ).length;

    const gaps: string[] = [];
    if (!guide) {
      if (legacyMistakesCount < 5) gaps.push('Needs 5+ common mistakes');
      if (legacyExamplesCount < 5) gaps.push('Needs 5+ progressive worked examples');
      if (legacyPrerequisitesCount < 3) gaps.push('Needs 3+ beginner prerequisites');
      if (legacyConceptLength < 250) gaps.push('Concept overview too brief for beginners');
      if (shortQuestionExplanations > 0) {
        gaps.push(`${shortQuestionExplanations} short question explanation(s)`);
      }
      gaps.push('Missing 10-section beginner guide (guided hints & understanding check)');
    }

    if (gaps.length > 0) topicsWithWeakLegacyContent += 1;

    return {
      topicSlug: topic.slug,
      topicName: topic.topicName,
      subjectSlug: topic.subjectCode.toLowerCase().replace(/_/g, '-'),
      status,
      hasBeginnerGuide: Boolean(guide),
      legacyMistakesCount,
      legacyExamplesCount,
      legacyPrerequisitesCount,
      legacyConceptLength,
      shortQuestionExplanations,
      gaps,
    };
  });

  return {
    totalTopics: allTopics.length,
    byStatus,
    pilotReadySlugs,
    topicsWithWeakLegacyContent,
    entries,
  };
}
