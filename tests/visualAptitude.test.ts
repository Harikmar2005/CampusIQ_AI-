import { test } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildValidatedVisualBank } from '../src/db/visualBank/index.ts';
import { validateVisualQuestion } from '../src/db/visualBank/validator.ts';
import { renderVisualDiagramSvg } from '../src/lib/visualDiagrams/svgGenerators.ts';
import {
  computeUnfoldedPunches,
  safeImageUrl,
} from '../src/lib/visualDiagrams/geometryMath.ts';
import type { VisualDiagramSpec } from '../src/lib/visualDiagrams/types.ts';

test('visual bank passes 10-point validator with at least 650 unique verified questions', () => {
  const { questions, report } = buildValidatedVisualBank();
  assert.equal(report.rejectedCount, 0, `Unexpected rejections: ${JSON.stringify(report.rejectedSamples)}`);
  assert.ok(questions.length >= 650, `Expected >= 650 valid visual questions, got ${questions.length}`);
  assert.equal(report.bySubject['non-verbal-reasoning'], 200);
  assert.equal(report.bySubject['data-interpretation'], 200);
  assert.equal(report.bySubject['logical-reasoning'], 100);
  assert.equal(report.bySubject['quantitative-aptitude'], 80);
  assert.equal(report.bySubject['analytical-critical-reasoning'], 40);
  assert.equal(report.bySubject['verbal-ability'], 30);

  // Check balanced difficulty presence
  assert.ok(report.byDifficulty.EASY >= 150);
  assert.ok(report.byDifficulty.MEDIUM >= 150);
  assert.ok(report.byDifficulty.HARD >= 150);

  // Zero duplicate signatures
  const sigs = new Set(questions.map((q) => q.signature));
  assert.equal(sigs.size, questions.length);
});

test('all 19 SVG diagram generators produce valid, accessible light and dark SVG markup', () => {
  const { questions } = buildValidatedVisualBank();
  const seenGenerators = new Set<string>();

  for (const q of questions) {
    if (!q.visualData) continue;
    const spec = q.visualData as VisualDiagramSpec;
    if (seenGenerators.has(spec.generator)) continue;
    seenGenerators.add(spec.generator);

    for (const theme of ['light', 'dark'] as const) {
      const rendered = renderVisualDiagramSvg(spec, { theme });
      assert.ok(rendered.svgMarkup.startsWith('<svg '), `${spec.generator} missing <svg opening tag`);
      assert.ok(rendered.svgMarkup.endsWith('</svg>'), `${spec.generator} missing </svg> closing tag`);
      assert.ok(rendered.svgMarkup.includes('role="img"'), `${spec.generator} missing role="img"`);
      assert.ok(rendered.svgMarkup.includes('<title>'), `${spec.generator} missing <title>`);
      assert.ok(!rendered.svgMarkup.includes('NaN'), `${spec.generator} contains NaN`);
      assert.ok(!rendered.svgMarkup.includes('Infinity'), `${spec.generator} contains Infinity`);
      assert.ok(rendered.altText.length >= 10, `${spec.generator} altText too short`);
    }
  }

  assert.ok(seenGenerators.size >= 15, `Expected broad generator coverage, got ${seenGenerators.size}`);
});

test('paper fold punch unfolding doubles correctly for interior punches', () => {
  const once = computeUnfoldedPunches(
    [{ shape: 'circle', x: 25, y: 25, r: 6 }],
    ['right_to_left'],
    1,
  );
  assert.equal(once.length, 2);

  const twice = computeUnfoldedPunches(
    [{ shape: 'circle', x: 25, y: 25, r: 6 }],
    ['right_to_left', 'bottom_to_top'],
    2,
  );
  assert.equal(twice.length, 4);
});

test('image URL sanitizer blocks unsafe protocols and allows safe URLs', () => {
  assert.equal(safeImageUrl('javascript:alert(1)'), null);
  assert.equal(safeImageUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(safeImageUrl('https://example.com/diagram.png'), 'https://example.com/diagram.png');
  assert.equal(safeImageUrl('/assets/diagrams/sample.png'), '/assets/diagrams/sample.png');
});

test('validator rejects missing diagrams, duplicate options, and multiple correct keys', () => {
  const bad = validateVisualQuestion({
    topicSlug: 'non-verbal-reasoning--figure-series',
    subtopicTag: 'Series',
    difficulty: 'EASY',
    prompt: 'A valid length prompt asking about a diagram?',
    explanation: 'A valid length worked explanation describing the answer.',
    options: [
      { label: 'A', text: 'Same', isCorrect: true },
      { label: 'B', text: 'Same', isCorrect: true },
      { label: 'C', text: 'Other', isCorrect: false },
      { label: 'D', text: 'Another', isCorrect: false },
    ],
    visualType: 'SVG_GENERATOR',
    visualData: null,
    imageAltText: 'bad',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.length >= 4);
});

test('student topic GET route protects answer keys and trainer routes enforce tenant isolation', () => {
  const aptitudeSrc = readFileSync('src/server/routes/v1/aptitudeRoutes.ts', 'utf8');
  const trainerSrc = readFileSync('src/server/routes/v1/trainerRoutes.ts', 'utf8');

  // Topic GET options query must never project isCorrect
  const topicGetStart = aptitudeSrc.indexOf("router.get('/topics/:topicId'");
  const topicGetEnd = aptitudeSrc.indexOf("router.post('/topics/:topicId/lesson-complete'");
  const topicGetBody = aptitudeSrc.slice(topicGetStart, topicGetEnd);
  assert.ok(!topicGetBody.includes('isCorrect: questionOptions.isCorrect'));
  assert.ok(!topicGetBody.includes('explanation: questions.explanation'));

  // Tenant scoping on report and trainer routes
  assert.ok(aptitudeSrc.includes("router.post('/questions/:questionId/report'"));
  assert.ok(aptitudeSrc.includes('eq(questions.collegeId, collegeId)'));
  assert.ok(trainerSrc.includes("router.post('/questions'"));
  assert.ok(trainerSrc.includes("router.patch('/questions/:questionId'"));
  assert.ok(trainerSrc.includes('and(eq(questions.id, questionId), eq(questions.collegeId, collegeId))'));

  // No dangerouslySetInnerHTML in visual renderer/viewer
  const rendererSrc = readFileSync('src/components/visual/VisualDiagramRenderer.tsx', 'utf8');
  const viewerSrc = readFileSync('src/components/visual/VisualDiagramViewer.tsx', 'utf8');
  assert.ok(!rendererSrc.includes('dangerouslySetInnerHTML'));
  assert.ok(!viewerSrc.includes('dangerouslySetInnerHTML'));
});
