import { createHash } from 'node:crypto';
import { renderVisualDiagramSvg } from '../../lib/visualDiagrams/svgGenerators.ts';
import { safeImageUrl } from '../../lib/visualDiagrams/geometryMath.ts';
import {
  VisualDiagramSpecSchema,
  type QuestionVerificationStatus,
  type QuestionVisualType,
  type VisualDiagramSpec,
} from '../../lib/visualDiagrams/types.ts';

export interface VisualQuestionSeedInput {
  topicSlug: string;
  subtopicTag: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  prompt: string;
  explanation: string;
  options: Array<{ label: 'A' | 'B' | 'C' | 'D'; text: string; isCorrect: boolean }>;
  visualType: QuestionVisualType;
  visualData: VisualDiagramSpec | null;
  imageUrl?: string | null;
  imageAltText: string;
  verificationStatus?: QuestionVerificationStatus;
  recomputeCheck?: () => boolean;
}

export interface ValidationOutcome {
  valid: boolean;
  errors: string[];
  signature: string;
  svgByteLength?: number;
}

export function normalizePromptSignature(topicSlug: string, prompt: string): string {
  const clean = `${topicSlug}::${prompt.toLowerCase().replace(/\s+/g, ' ').trim()}`;
  return createHash('sha256').update(clean).digest('hex').slice(0, 20);
}

export function validateVisualQuestion(
  q: VisualQuestionSeedInput,
  seenSignatures?: Set<string>,
): ValidationOutcome {
  const errors: string[] = [];

  if (!q.topicSlug || !q.topicSlug.includes('--')) {
    errors.push('Invalid topicSlug format.');
  }
  if (!q.prompt || q.prompt.trim().length < 16) {
    errors.push('Prompt is too short or empty.');
  }
  if (!q.explanation || q.explanation.trim().length < 25) {
    errors.push('Worked explanation must be at least 25 characters.');
  }
  if (!['EASY', 'MEDIUM', 'HARD'].includes(q.difficulty)) {
    errors.push('Invalid difficulty level.');
  }

  // Options: strictly 4 unique options with exactly 1 correct answer
  if (!Array.isArray(q.options) || q.options.length !== 4) {
    errors.push('Question must provide exactly 4 options.');
  } else {
    const correctCount = q.options.filter((o) => o.isCorrect).length;
    if (correctCount !== 1) {
      errors.push(`Expected exactly 1 correct option, found ${correctCount}.`);
    }
    const normalizedOpts = q.options.map((o) => o.text.trim().toLowerCase());
    if (new Set(normalizedOpts).size !== 4) {
      errors.push('All 4 options must be distinct (no duplicate distractors).');
    }
    if (normalizedOpts.some((t) => t.length === 0)) {
      errors.push('Option text cannot be empty.');
    }
  }

  let svgByteLength: number | undefined;
  if (q.visualType === 'SVG_GENERATOR') {
    if (!q.visualData) {
      errors.push('SVG_GENERATOR requires visualData payload.');
    } else {
      const parsed = VisualDiagramSpecSchema.safeParse(q.visualData);
      if (!parsed.success) {
        errors.push(`Invalid visualData schema: ${parsed.error.message}`);
      } else {
        try {
          const rendered = renderVisualDiagramSvg(q.visualData, { theme: 'light' });
          svgByteLength = rendered.svgMarkup.length;
          if (!rendered.svgMarkup.startsWith('<svg') || !rendered.svgMarkup.endsWith('</svg>')) {
            errors.push('Generated SVG markup failed root tag integrity check.');
          }
          if (rendered.svgMarkup.includes('NaN') || rendered.svgMarkup.includes('Infinity')) {
            errors.push('Generated SVG markup contains invalid numeric coordinate (NaN/Infinity).');
          }
        } catch (err) {
          errors.push(`SVG generator threw error: ${err instanceof Error ? err.message : String(err)}`);
        }
      }
    }
    if (!q.imageAltText || q.imageAltText.trim().length < 10) {
      errors.push('Visual question requires descriptive imageAltText (>= 10 chars).');
    }
  } else if (q.visualType === 'IMAGE_ASSET') {
    const safe = safeImageUrl(q.imageUrl);
    if (!safe) {
      errors.push('IMAGE_ASSET requires a valid https://, http://, or /assets/ URL.');
    }
    if (!q.imageAltText || q.imageAltText.trim().length < 10) {
      errors.push('IMAGE_ASSET requires descriptive imageAltText (>= 10 chars).');
    }
  }

  if (q.recomputeCheck) {
    try {
      if (!q.recomputeCheck()) {
        errors.push('Independent numerical/spatial recomputation check returned false.');
      }
    } catch (err) {
      errors.push(`Recomputation check threw: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  const signature = normalizePromptSignature(q.topicSlug, q.prompt);
  if (seenSignatures) {
    if (seenSignatures.has(signature)) {
      errors.push('Duplicate question prompt detected within topic.');
    } else {
      seenSignatures.add(signature);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    signature,
    svgByteLength,
  };
}

/**
 * Helper to deterministically rotate correct option label across A/B/C/D
 * so answer keys are evenly distributed.
 */
export function buildShuffledOptions(
  correctText: string,
  distractors: [string, string, string],
  seedIndex: number,
): Array<{ label: 'A' | 'B' | 'C' | 'D'; text: string; isCorrect: boolean }> {
  const labels: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
  const correctPos = Math.abs(seedIndex) % 4;
  const result: Array<{ label: 'A' | 'B' | 'C' | 'D'; text: string; isCorrect: boolean }> = [];
  let di = 0;
  for (let i = 0; i < 4; i++) {
    if (i === correctPos) {
      result.push({ label: labels[i], text: correctText, isCorrect: true });
    } else {
      result.push({ label: labels[i], text: distractors[di++], isCorrect: false });
    }
  }
  return result;
}
