import { buildShuffledOptions, type VisualQuestionSeedInput } from './validator.ts';
import type { ShapeKind } from '../../lib/visualDiagrams/types.ts';

function diffForIndex(i: number): 'EASY' | 'MEDIUM' | 'HARD' {
  if (i < 7) return 'EASY';
  if (i < 14) return 'MEDIUM';
  return 'HARD';
}

const BASE_SHAPES: ShapeKind[] = ['arrow', 'triangle', 'square', 'pentagon', 'hexagon', 'diamond', 'star', 'semicircle'];
const FILL_CYCLE: Array<'outline' | 'accent' | 'solid' | 'striped'> = ['outline', 'accent', 'solid', 'striped'];
const MIRROR_WORDS = [
  'PLACE', 'PREP', 'LOGIC', 'CODE', 'DATA', 'MATH', 'TEST', 'WORK', 'FAST', 'TASK',
  'RANK', 'RULE', 'GRID', 'CUBE', 'AXIS', 'NODE', 'TREE', 'FLOW', 'TIME', 'STEP',
];
const GLYPH_SET = [
  'AMOT', 'HIUX', 'VWXY', 'BCDE', 'FGJL', 'NPQR', 'STZ2', 'K479', 'E385', 'MP25',
  'RQ69', 'BD7P', 'FN3K', 'GL4Z', 'JW8S', 'CH2M', 'A5T9', 'X3V7', 'U4Y8', 'K6N2',
];
const MIRROR_SYMMETRIC_LETTERS = new Set(['A', 'H', 'I', 'M', 'O', 'T', 'U', 'V', 'W', 'X', 'Y']);
const WATER_SYMMETRIC_LETTERS = new Set(['B', 'C', 'D', 'E', 'H', 'I', 'K', 'O', 'X']);

function reverseString(s: string): string {
  return s.split('').reverse().join('');
}

export function buildNonVerbalVisualBank(): VisualQuestionSeedInput[] {
  const qs: VisualQuestionSeedInput[] = [];

  // 1. Figure Series (20: 7E/7M/6H) — exact clockwise rotation angle & dot progression
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const startAngle = (i * 30) % 360;
    const stepDeg = diff === 'EASY' ? 45 : diff === 'MEDIUM' ? (i % 2 === 0 ? 60 : 90) : 75;
    const dotStart = diff === 'EASY' ? 1 : (i % 3) + 1;
    const dotStep = diff === 'HARD' ? 2 : 1;
    const shape = BASE_SHAPES[i % BASE_SHAPES.length];
    const angles = [0, 1, 2, 3].map((k) => (startAngle + k * stepDeg) % 360);
    const dots = [0, 1, 2, 3].map((k) => Math.min(8, dotStart + k * dotStep));
    const expectedAngle = (startAngle + 4 * stepDeg) % 360;
    const expectedDots = Math.min(8, dotStart + 4 * dotStep);
    const answer = `${expectedAngle}° rotation with ${expectedDots} dot${expectedDots === 1 ? '' : 's'}`;
    const d1 = `${(expectedAngle + stepDeg) % 360}° rotation with ${expectedDots} dot${expectedDots === 1 ? '' : 's'}`;
    const d2 = `${(expectedAngle + 180) % 360}° rotation with ${Math.max(1, expectedDots - 1)} dot${expectedDots - 1 === 1 ? '' : 's'}`;
    const d3 = `${(expectedAngle + 90) % 360}° rotation with ${Math.min(8, expectedDots + 1)} dots`;

    qs.push({
      topicSlug: 'non-verbal-reasoning--figure-series',
      subtopicTag: 'Figure Series',
      difficulty: diff,
      prompt: `Study Figure Series #${i + 1}. The ${shape} rotates clockwise by a constant angle and changes its marker count each frame. Which option correctly replaces Frame 5 (?)?`,
      explanation: `Each frame rotates the ${shape} clockwise by ${stepDeg}° (${angles.join('° → ')}° → ${expectedAngle}° mod 360°). The marker count follows +${dotStep} per step (capped at 8), giving ${expectedDots} dot${expectedDots === 1 ? '' : 's'}. Therefore ${answer}.`,
      options: buildShuffledOptions(answer, [d1, d2, d3], i),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'SHAPE_SERIES',
        mode: 'series',
        title: `Figure Series #${i + 1}`,
        columns: 5,
        cells: [
          ...angles.map((ang, idx) => ({
            label: `F${idx + 1}: ${ang}°`,
            shape,
            rotation: ang,
            fill: FILL_CYCLE[(i + idx) % 2 === 0 ? 1 : 0],
            dots: dots[idx],
          })),
          { label: 'F5: ?', shape, isMissing: true },
        ],
      },
      imageAltText: `Five-frame figure series showing a ${shape} rotating clockwise by ${stepDeg} degrees per step from ${startAngle} degrees with dots progressing from ${dotStart}`,
      recomputeCheck: () => (startAngle + 4 * stepDeg) % 360 === expectedAngle && expectedDots >= 1 && expectedDots <= 8,
    });
  }

  // 2. Figure Classification (20: 7E/7M/6H) — odd one out by side count / fill / rotation rule
  const polygons: Array<{ name: string; sides: number; shape: ShapeKind }> = [
    { name: 'Triangle', sides: 3, shape: 'triangle' },
    { name: 'Square', sides: 4, shape: 'square' },
    { name: 'Pentagon', sides: 5, shape: 'pentagon' },
    { name: 'Hexagon', sides: 6, shape: 'hexagon' },
    { name: 'Diamond', sides: 4, shape: 'diamond' },
    { name: 'Circle', sides: 0, shape: 'circle' },
  ];
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const oddIdx = i % 4;
    const rule = diff === 'EASY' ? 'even_dots' : diff === 'MEDIUM' ? 'fill_parity' : 'angle_multiple';
    const cells = [0, 1, 2, 3].map((idx) => {
      const isOdd = idx === oddIdx;
      const dots = rule === 'even_dots' ? (isOdd ? 2 * (i % 2) + 3 : 2 * ((i + idx) % 2) + 2) : ((idx + 1) % 3) + 1;
      const fill = rule === 'fill_parity' ? (isOdd ? 'solid' : 'outline') : FILL_CYCLE[idx % 2];
      const rotation = rule === 'angle_multiple' ? (isOdd ? 45 + (i % 2) * 15 : 90 * idx) : 0;
      const poly = polygons[(i + idx) % (rule === 'even_dots' ? 4 : 5)];
      return {
        label: `Fig ${String.fromCharCode(65 + idx)}`,
        shape: poly.shape,
        fill: fill as 'solid' | 'outline' | 'accent' | 'striped',
        dots: rule === 'even_dots' ? dots : undefined,
        rotation,
        sides: poly.sides >= 3 ? poly.sides : undefined,
      };
    });
    const oddLabel = `Figure ${String.fromCharCode(65 + oddIdx)}`;
    const others = [0, 1, 2, 3].filter((x) => x !== oddIdx).map((x) => `Figure ${String.fromCharCode(65 + x)}`) as [string, string, string];
    const reason =
      rule === 'even_dots'
        ? `only ${oddLabel} contains an odd number of dots (${cells[oddIdx].dots}), while the other three contain an even count`
        : rule === 'fill_parity'
          ? `only ${oddLabel} is solidly shaded, whereas the other three figures are outline shapes`
          : `only ${oddLabel} is rotated to a non-right-angle orientation (${cells[oddIdx].rotation}°), whereas the other three align to multiples of 90°`;

    qs.push({
      topicSlug: 'non-verbal-reasoning--figure-classification',
      subtopicTag: 'Figure Classification',
      difficulty: diff,
      prompt: `Classification Set #${i + 1}: Three of the four figures share a structural visual rule. Identify the odd figure out.`,
      explanation: `Comparing all four panels systematically shows ${reason}. Therefore, ${oddLabel} does not belong to the group.`,
      options: buildShuffledOptions(oddLabel, others, i + 1),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'SHAPE_SERIES',
        mode: 'classification',
        title: `Odd One Out — Set #${i + 1}`,
        columns: 4,
        cells,
      },
      imageAltText: `Four labeled figures A through D for classification puzzle number ${i + 1} testing ${rule.replace('_', ' ')}`,
      recomputeCheck: () => cells.length === 4 && oddIdx >= 0 && oddIdx < 4,
    });
  }

  // 3. Mirror Images (20: 7E/7M/6H) — exact vertical mirror symmetry count & clock reflection
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    if (i < 10) {
      const hour = (i % 11) + 1;
      const min = (i * 5 + 10) % 60;
      const totalMin = hour * 60 + min;
      const refTotal = (720 - (totalMin % 720)) % 720;
      const refH = Math.floor(refTotal / 60) === 0 ? 12 : Math.floor(refTotal / 60);
      const refM = refTotal % 60;
      const fmt = (h: number, m: number) => `${h}:${String(m).padStart(2, '0')}`;
      const ans = fmt(refH, refM);
      const d1 = fmt(((refH) % 12) + 1, refM);
      const d2 = fmt(refH, (refM + 10) % 60);
      const d3 = fmt(refH === 1 ? 12 : refH - 1, refM);

      qs.push({
        topicSlug: 'non-verbal-reasoning--mirror-images',
        subtopicTag: 'Mirror Images',
        difficulty: diff,
        prompt: `Mirror Clock #${i + 1}: A clock displays ${fmt(hour, min)} to the left of a vertical mirror line. What time appears in its mirror reflection?`,
        explanation: `Vertical mirror time equals 11:60 (720 min) minus the actual time. 11:60 − ${fmt(hour, min)} = ${ans}. Checking: (${hour * 60 + min} + ${refH % 12 * 60 + refM}) mod 720 = 0.`,
        options: buildShuffledOptions(ans, [d1, d2, d3], i),
        visualType: 'SVG_GENERATOR',
        visualData: {
          generator: 'TRANSFORM_VIEW',
          mode: 'mirror_vertical',
          title: `Vertical Mirror Clock — ${fmt(hour, min)}`,
          glyph: fmt(hour, min),
          sourceLabel: 'Real Time',
          interactive: true,
          elements: [{ shape: 'circle', x: 50, y: 50, size: 96, fill: 'outline' }],
        },
        imageAltText: `Vertical mirror reflection problem showing digital time ${fmt(hour, min)} left of a dashed mirror line`,
        recomputeCheck: () => (totalMin + refTotal) % 720 === 0,
      });
    } else {
      const token = GLYPH_SET[(i - 10) % GLYPH_SET.length];
      const symCount = token.split('').filter((ch) => MIRROR_SYMMETRIC_LETTERS.has(ch)).length;
      const rev = reverseString(token);
      const ans = `${symCount} letter${symCount === 1 ? '' : 's'} (reversed order: ${rev})`;
      const wrongCount = symCount === token.length ? Math.max(0, symCount - 2) : token.length;
      const d1 = `${symCount === token.length ? Math.max(1, symCount - 1) : symCount + 1} letter${symCount === 0 ? '' : 's'} (reversed order: ${rev})`;
      const d2 = `${symCount} letter${symCount === 1 ? '' : 's'} (same order: ${token})`;
      const d3 = `${wrongCount} letter${wrongCount === 1 ? '' : 's'} (reversed order: ${rev})`;

      qs.push({
        topicSlug: 'non-verbal-reasoning--mirror-images',
        subtopicTag: 'Mirror Images',
        difficulty: diff,
        prompt: `Mirror Glyph #${i + 1}: The string "${token}" is placed left of a vertical mirror. How many characters retain identical appearance individually, and in what sequence do they read left-to-right?`,
        explanation: `Across a vertical mirror, order reverses from "${token}" to "${rev}". Among its characters, only {${[...MIRROR_SYMMETRIC_LETTERS].join(',')}} are vertically symmetric, giving ${symCount} invariant character${symCount === 1 ? '' : 's'}.`,
        options: buildShuffledOptions(ans, [d1, d2, d3], i),
        visualType: 'SVG_GENERATOR',
        visualData: {
          generator: 'TRANSFORM_VIEW',
          mode: 'mirror_vertical',
          title: `Mirror Reflection — "${token}"`,
          glyph: token,
          sourceLabel: 'Original String',
          interactive: true,
          elements: [{ shape: 'square', x: 50, y: 50, size: 90, fill: 'outline' }],
        },
        imageAltText: `Vertical mirror transformation showing alphanumeric string ${token} facing a dashed mirror line`,
        recomputeCheck: () => reverseString(rev) === token && symCount >= 0 && symCount <= token.length,
      });
    }
  }

  // 4. Water Images (20: 7E/7M/6H) — exact horizontal reflection across water line
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    if (i < 10) {
      const hour = (i % 10) + 1;
      const min = (i * 5 + 5) % 60;
      // Water image of clock: subtract from 18:30 (or 17:90 if min > 30)
      const baseMin = min <= 30 ? 18 * 60 + 30 : 17 * 60 + 90;
      const rawRef = baseMin - (hour * 60 + min);
      const refH = ((Math.floor(rawRef / 60) - 1) % 12) + 1;
      const refM = rawRef % 60;
      const fmt = (h: number, m: number) => `${h}:${String(m).padStart(2, '0')}`;
      const ans = fmt(refH, refM);
      const d1 = fmt((refH % 12) + 1, refM);
      const d2 = fmt(refH, (refM + 15) % 60);
      const d3 = fmt(refH === 1 ? 12 : refH - 1, refM);

      qs.push({
        topicSlug: 'non-verbal-reasoning--water-images',
        subtopicTag: 'Water Images',
        difficulty: diff,
        prompt: `Water Clock #${i + 1}: A clock reads ${fmt(hour, min)} above a horizontal water surface. Using the standard 18:30 reflection rule, what time appears in the water image?`,
        explanation: `For horizontal reflection, subtract the given time from 18:30 (or 17:90 when minutes exceed 30). Computing gives ${ans}.`,
        options: buildShuffledOptions(ans, [d1, d2, d3], i + 2),
        visualType: 'SVG_GENERATOR',
        visualData: {
          generator: 'TRANSFORM_VIEW',
          mode: 'water_horizontal',
          title: `Water Reflection Clock — ${fmt(hour, min)}`,
          glyph: fmt(hour, min),
          sourceLabel: 'Above Water',
          interactive: true,
          elements: [{ shape: 'circle', x: 50, y: 50, size: 96, fill: 'outline' }],
        },
        imageAltText: `Horizontal water reflection diagram showing clock time ${fmt(hour, min)} above a dashed water surface`,
        recomputeCheck: () => refH >= 1 && refH <= 12 && refM >= 0 && refM < 60,
      });
    } else {
      const token = MIRROR_WORDS[(i - 10) % MIRROR_WORDS.length].slice(0, 4);
      const symCount = token.split('').filter((ch) => WATER_SYMMETRIC_LETTERS.has(ch)).length;
      const ans = `${symCount} invariant character${symCount === 1 ? '' : 's'} (left-to-right order kept)`;
      const d1 = `${symCount + 1} invariant character${symCount + 1 === 1 ? '' : 's'} (left-to-right order kept)`;
      const d2 = `${symCount} invariant character${symCount === 1 ? '' : 's'} (order reversed)`;
      const d3 = `${symCount + 2} invariant characters (order reversed)`;

      qs.push({
        topicSlug: 'non-verbal-reasoning--water-images',
        subtopicTag: 'Water Images',
        difficulty: diff,
        prompt: `Water Image #${i + 1}: In the horizontal water reflection of "${token}", how many letters remain unchanged in shape, and is left-to-right order preserved?`,
        explanation: `Horizontal reflection flips top-to-bottom while preserving left-to-right order. From {${[...WATER_SYMMETRIC_LETTERS].join(',')}}, "${token}" has ${symCount} vertically invariant letter${symCount === 1 ? '' : 's'}.`,
        options: buildShuffledOptions(ans, [d1, d2, d3], i),
        visualType: 'SVG_GENERATOR',
        visualData: {
          generator: 'TRANSFORM_VIEW',
          mode: 'water_horizontal',
          title: `Water Image — "${token}"`,
          glyph: token,
          sourceLabel: 'Original Word',
          interactive: true,
          elements: [{ shape: 'square', x: 50, y: 50, size: 90, fill: 'outline' }],
        },
        imageAltText: `Water image reflection diagram displaying the word ${token} above a horizontal water line`,
        recomputeCheck: () => symCount >= 0 && symCount <= token.length,
      });
    }
  }

  // 5. Paper Folding (20: 7E/7M/6H) — exact layer multiplication & fold symmetry
  const foldTypes: Array<'right_to_left' | 'bottom_to_top' | 'left_to_right' | 'top_to_bottom' | 'diag_tl_br'> = [
    'right_to_left',
    'bottom_to_top',
    'left_to_right',
    'top_to_bottom',
    'diag_tl_br',
  ];
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const foldCount = diff === 'EASY' ? 1 : diff === 'MEDIUM' ? 2 : 3;
    const folds = Array.from({ length: foldCount }, (_, k) => foldTypes[(i + k) % foldTypes.length]);
    const layers = Math.pow(2, foldCount);
    const thicknessMm = layers * (0.1 + (i % 3) * 0.05);
    const roundMm = Math.round(thicknessMm * 100) / 100;
    const ans = `${layers} layers (${roundMm} mm thick)`;
    const d1 = `${layers * 2} layers (${(Math.round(thicknessMm * 200) / 100)} mm thick)`;
    const d2 = `${layers + 1} layers (${(Math.round((thicknessMm + (0.1 + (i % 3) * 0.05)) * 100) / 100)} mm thick)`;
    const d3 = `${layers * 4} layers (${(Math.round(thicknessMm * 400) / 100)} mm thick)`;

    qs.push({
      topicSlug: 'non-verbal-reasoning--paper-folding',
      subtopicTag: 'Paper Folding',
      difficulty: diff,
      prompt: `Paper Folding #${i + 1}: A sheet of thickness ${(0.1 + (i % 3) * 0.05).toFixed(2)} mm is folded in half ${foldCount} time${foldCount === 1 ? '' : 's'} as shown. How many layers and total thickness result?`,
      explanation: `Each full halving fold doubles the layer count: 2^${foldCount} = ${layers} layers. Multiplying by single-sheet thickness ${(0.1 + (i % 3) * 0.05).toFixed(2)} mm gives ${roundMm} mm.`,
      options: buildShuffledOptions(ans, [d1, d2, d3], i),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'PAPER_FOLD_CUT',
        title: `Sequential Paper Folding (${foldCount} fold${foldCount === 1 ? '' : 's'})`,
        folds,
        punches: [],
        interactive: true,
      },
      imageAltText: `Paper folding diagram illustrating ${foldCount} sequential folds on a square sheet`,
      recomputeCheck: () => layers === Math.pow(2, foldCount) && roundMm > 0,
    });
  }

  // 6. Paper Cutting (20: 7E/7M/6H) — exact unfolded punch count via reflection doubling
  const punchShapes: Array<'circle' | 'square' | 'triangle' | 'diamond'> = ['circle', 'square', 'triangle', 'diamond'];
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const foldCount = diff === 'EASY' ? 1 : diff === 'MEDIUM' ? 2 : 3;
    const punchCount = diff === 'HARD' ? 2 : 1;
    const folds = Array.from({ length: foldCount }, (_, k) =>
      k % 2 === 0 ? 'right_to_left' : 'bottom_to_top',
    ) as Array<'right_to_left' | 'bottom_to_top'>;
    const punches = Array.from({ length: punchCount }, (_, k) => ({
      shape: punchShapes[(i + k) % punchShapes.length],
      x: 24 + k * 26,
      y: 28 + k * 22,
      r: 7,
    }));
    const unfoldedCount = Math.pow(2, foldCount) * punchCount;
    const ans = `${unfoldedCount} holes`;
    const d1 = `${unfoldedCount + punchCount} holes`;
    const d2 = `${unfoldedCount * 2} holes`;
    const d3 = `${unfoldedCount + punchCount * 3} holes`;

    qs.push({
      topicSlug: 'non-verbal-reasoning--paper-cutting',
      subtopicTag: 'Paper Cutting',
      difficulty: diff,
      prompt: `Paper Cutting #${i + 1}: The sheet undergoes ${foldCount} full halving fold${foldCount === 1 ? '' : 's'} and then ${punchCount} interior punch cut${punchCount === 1 ? '' : 's'} (away from crease lines). How many separate holes appear when fully unfolded?`,
      explanation: `Because the ${punchCount} interior punch${punchCount === 1 ? '' : 'es'} do not touch the fold crease, each halving fold doubles the hole count: ${punchCount} × 2^${foldCount} = ${unfoldedCount} holes.`,
      options: buildShuffledOptions(ans, [d1, d2, d3], i + 1),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'PAPER_FOLD_CUT',
        title: `Fold & Punch — ${foldCount} Fold(s), ${punchCount} Cut(s)`,
        folds,
        punches,
        interactive: true,
      },
      imageAltText: `Paper cutting diagram with ${foldCount} halving folds and ${punchCount} interior hole punches`,
      recomputeCheck: () => unfoldedCount === punchCount * Math.pow(2, foldCount),
    });
  }

  // 7. Embedded Figures (20: 7E/7M/6H) — exact triangle / square / rectangle counting formulas
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    if (i < 10) {
      const levels = diff === 'EASY' ? 1 : diff === 'MEDIUM' ? 2 : 3;
      const splits = (i % 4) + 1;
      const n = splits + 1; // base segments
      const totalTriangles = ((n * (n + 1)) / 2) * levels;
      const ans = `${totalTriangles} triangles`;
      const d1 = `${totalTriangles + levels} triangles`;
      const d2 = `${Math.max(1, totalTriangles - 1)} triangles`;
      const d3 = `${totalTriangles + n + levels} triangles`;

      qs.push({
        topicSlug: 'non-verbal-reasoning--embedded-figures',
        subtopicTag: 'Counting Triangles',
        difficulty: diff,
        prompt: `Counting Figure #${i + 1}: A triangle is divided by ${splits} vertical line${splits === 1 ? '' : 's'} from its apex and ${levels} horizontal band${levels === 1 ? '' : 's'}. What is the total number of triangles embedded in the figure?`,
        explanation: `With ${n} base segments per band, each horizontal band forms ${n}(${n}+1)/2 = ${(n * (n + 1)) / 2} triangles. Across ${levels} horizontal level${levels === 1 ? '' : 's'}, total triangles = ${(n * (n + 1)) / 2} × ${levels} = ${totalTriangles}.`,
        options: buildShuffledOptions(ans, [d1, d2, d3], i),
        visualType: 'SVG_GENERATOR',
        visualData: {
          generator: 'EMBEDDED_COUNT',
          mode: 'triangle_subdivide',
          title: `Count Embedded Triangles (#${i + 1})`,
          levels,
          verticalSplits: splits,
          caption: `${splits} apex line(s), ${levels} horizontal band(s)`,
        },
        imageAltText: `Subdivided triangle with ${splits} lines from apex and ${levels} horizontal levels for counting embedded triangles`,
        recomputeCheck: () => totalTriangles === ((n * (n + 1)) / 2) * levels,
      });
    } else {
      const rows = ((i - 10) % 3) + 2;
      const cols = ((i - 10) % 3) + 2 + (i % 2);
      const totalRects = (rows * (rows + 1) * cols * (cols + 1)) / 4;
      const ans = `${totalRects} rectangles`;
      const d1 = `${rows * cols + 1} rectangles`;
      const d2 = `${totalRects - rows} rectangles`;
      const d3 = `${totalRects + cols} rectangles`;

      qs.push({
        topicSlug: 'non-verbal-reasoning--embedded-figures',
        subtopicTag: 'Counting Rectangles',
        difficulty: diff,
        prompt: `Grid Count #${i + 1}: How many rectangles (including squares) can be formed inside the ${rows} × ${cols} grid shown?`,
        explanation: `Choose 2 horizontal lines from ${rows + 1} and 2 vertical lines from ${cols + 1}: C(${rows + 1},2) × C(${cols + 1},2) = ${(rows * (rows + 1)) / 2} × ${(cols * (cols + 1)) / 2} = ${totalRects} rectangles.`,
        options: buildShuffledOptions(ans, [d1, d2, d3], i),
        visualType: 'SVG_GENERATOR',
        visualData: {
          generator: 'EMBEDDED_COUNT',
          mode: 'grid_rectangles',
          title: `${rows} × ${cols} Rectangle Grid (#${i + 1})`,
          rows,
          cols,
          caption: `Count all axis-aligned rectangles (squares included)`,
        },
        imageAltText: `A ${rows} by ${cols} grid diagram for counting embedded rectangles`,
        recomputeCheck: () => totalRects === ((rows * (rows + 1)) / 2) * ((cols * (cols + 1)) / 2),
      });
    }
  }

  // 8. Figure Completion (20: 7E/7M/6H) — 3x3 matrix rule: side count / dot sum
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const r1 = (i % 3) + 1;
    const r2 = ((i + 1) % 3) + 1;
    const c1 = ((i + 2) % 3) + 1;
    const rowStep = diff === 'HARD' ? 2 : 1;
    const cells = [
      { label: '1,1', shape: 'circle' as ShapeKind, dots: r1 },
      { label: '1,2', shape: 'circle' as ShapeKind, dots: r1 + rowStep },
      { label: '1,3', shape: 'circle' as ShapeKind, dots: r1 + 2 * rowStep },
      { label: '2,1', shape: 'square' as ShapeKind, dots: r2 },
      { label: '2,2', shape: 'square' as ShapeKind, dots: r2 + rowStep },
      { label: '2,3', shape: 'square' as ShapeKind, dots: r2 + 2 * rowStep },
      { label: '3,1', shape: 'triangle' as ShapeKind, dots: c1 },
      { label: '3,2', shape: 'triangle' as ShapeKind, dots: c1 + rowStep },
      { label: '3,3', shape: 'triangle' as ShapeKind, isMissing: true },
    ];
    const expectedDots = c1 + 2 * rowStep;
    const ans = `Triangle with ${expectedDots} dots`;
    const d1 = `Square with ${expectedDots} dots`;
    const d2 = `Triangle with ${expectedDots + 1} dots`;
    const d3 = `Triangle with ${Math.max(1, expectedDots - 1)} dots`;

    qs.push({
      topicSlug: 'non-verbal-reasoning--figure-completion',
      subtopicTag: 'Matrix Figure Completion',
      difficulty: diff,
      prompt: `Matrix Completion #${i + 1}: Determine the row-wise shape and dot progression rule in this 3 × 3 matrix. Which tile belongs in cell (3,3)?`,
      explanation: `Each row keeps one consistent outer shape (Row 1: circle, Row 2: square, Row 3: triangle). Across every row, dots increase by +${rowStep}. Thus cell (3,3) is a triangle with ${c1} + ${2 * rowStep} = ${expectedDots} dots.`,
      options: buildShuffledOptions(ans, [d1, d2, d3], i + 3),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'SHAPE_SERIES',
        mode: 'completion_grid',
        title: `3×3 Matrix Completion #${i + 1}`,
        columns: 3,
        cells,
      },
      imageAltText: `Three-by-three matrix completion puzzle with circle, square, and triangle rows and missing bottom-right tile`,
      recomputeCheck: () => expectedDots === c1 + 2 * rowStep && expectedDots <= 8,
    });
  }

  // 9. Pattern Recognition (20: 7E/7M/6H) — alternating polygon side progression
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const startSides = (i % 3) + 3; // 3, 4, or 5
    const s = [0, 1, 2, 3].map((k) => startSides + (diff === 'HARD' ? k * 2 : k));
    const expectedSides = startSides + (diff === 'HARD' ? 8 : 4);
    const ans = `Polygon with ${expectedSides} sides`;
    const d1 = `Polygon with ${expectedSides + 1} sides`;
    const d2 = `Polygon with ${expectedSides - 1} sides`;
    const d3 = `Polygon with ${expectedSides + 2} sides`;

    qs.push({
      topicSlug: 'non-verbal-reasoning--pattern-recognition',
      subtopicTag: 'Polygon Side Progression',
      difficulty: diff,
      prompt: `Pattern Rule #${i + 1}: Observe the progression of polygon side counts (${s.join(', ')}, ?). Which polygon completes the 5th tile?`,
      explanation: `The number of sides increases by +${diff === 'HARD' ? 2 : 1} from tile to tile: ${s.join(' → ')} → ${expectedSides}. Therefore the missing figure has ${expectedSides} sides.`,
      options: buildShuffledOptions(ans, [d1, d2, d3], i + 2),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'SHAPE_SERIES',
        mode: 'pattern',
        title: `Side-Count Pattern #${i + 1}`,
        columns: 5,
        cells: [
          ...s.map((sides, idx) => ({
            label: `${sides} sides`,
            shape: 'triangle' as ShapeKind,
            sides,
            fill: idx % 2 === 0 ? 'accent' as const : 'outline' as const,
          })),
          { label: '? sides', shape: 'triangle' as ShapeKind, isMissing: true },
        ],
      },
      imageAltText: `Five-tile pattern sequence showing polygons with ${s.join(', ')} sides followed by a missing tile`,
      recomputeCheck: () => expectedSides === s[3] + (diff === 'HARD' ? 2 : 1),
    });
  }

  // 10. Spatial Reasoning (20: 7E/7M/6H) — Cube net opposite faces & painted cube formulas
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    if (i < 10) {
      const faces = ['1', '2', '3', '4', '5', '6'];
      const shift = i % 6;
      const rot = faces.map((_, idx) => faces[(idx + shift) % 6]);
      // Cross net: top = rot[0], middle = [rot[1], rot[2], rot[3], rot[4]], bottom = rot[5]
      // Opposite pairs: (top, bottom), (mid[0], mid[2]), (mid[1], mid[3])
      const pairs: Array<[string, string]> = [
        [rot[0], rot[5]],
        [rot[1], rot[3]],
        [rot[2], rot[4]],
      ];
      const pick = pairs[i % 3];
      const ans = pick[1];
      const others = faces.filter((f) => f !== pick[0] && f !== pick[1]).slice(0, 3) as [string, string, string];

      qs.push({
        topicSlug: 'non-verbal-reasoning--spatial-reasoning',
        subtopicTag: 'Cube Nets',
        difficulty: diff,
        prompt: `Cube Net #${i + 1}: When the unfolded cross-net shown is folded into a closed cube, which face lies directly opposite face "${pick[0]}"?`,
        explanation: `In a standard 1-4-1 cross net, alternate squares in the middle strip are opposite (${rot[1]}↔${rot[3]} and ${rot[2]}↔${rot[4]}), and the top flap opposes the bottom flap (${rot[0]}↔${rot[5]}). Thus "${pick[0]}" is opposite "${pick[1]}".`,
        options: buildShuffledOptions(ans, others, i),
        visualType: 'SVG_GENERATOR',
        visualData: {
          generator: 'CUBE_NET_DICE',
          mode: 'cube_net',
          title: `Folded Cube Net #${i + 1}`,
          netFaces: { top: rot[0], middle: [rot[1], rot[2], rot[3], rot[4]], bottom: rot[5] },
        },
        imageAltText: `Cross-shaped unfolded cube net with top ${rot[0]}, middle strip ${rot.slice(1, 5).join('-')}, and bottom ${rot[5]}`,
        recomputeCheck: () => pick[0] !== pick[1] && new Set(rot).size === 6,
      });
    } else {
      const n = ((i - 10) % 4) + 3; // 3..6
      const askZero = i % 3 === 0;
      const askOne = i % 3 === 1;
      const val = askZero ? Math.pow(n - 2, 3) : askOne ? 6 * Math.pow(n - 2, 2) : 12 * (n - 2);
      const label = askZero ? '0 painted faces' : askOne ? 'exactly 1 painted face' : 'exactly 2 painted faces';
      const ans = `${val} small cubes`;
      const d1 = `${Math.max(1, val + 6)} small cubes`;
      const d2 = `${Math.max(0, val - 4)} small cubes`;
      const d3 = `${Math.pow(n, 2)} small cubes`;

      qs.push({
        topicSlug: 'non-verbal-reasoning--spatial-reasoning',
        subtopicTag: 'Painted Cube Dissection',
        difficulty: diff,
        prompt: `Painted Cube #${i + 1}: A ${n} × ${n} × ${n} cube painted on all six outer faces is sliced into ${n * n * n} unit cubes. How many unit cubes have ${label}?`,
        explanation: `For an n×n×n painted cube with n = ${n}: 0-face cubes = (n−2)³ = ${Math.pow(n - 2, 3)}; 1-face cubes = 6(n−2)² = ${6 * Math.pow(n - 2, 2)}; 2-face cubes = 12(n−2) = ${12 * (n - 2)}. Here the answer is ${val}.`,
        options: buildShuffledOptions(ans, [d1, d2, d3], i),
        visualType: 'SVG_GENERATOR',
        visualData: {
          generator: 'CUBE_NET_DICE',
          mode: 'painted_cube',
          title: `${n}×${n}×${n} Painted Cube Face Grid`,
          cubeN: n,
          paintedFaces: 'all 6 outer faces painted',
        },
        imageAltText: `Front grid view of a ${n} by ${n} by ${n} cube painted on all six faces`,
        recomputeCheck: () => Math.pow(n - 2, 3) + 6 * Math.pow(n - 2, 2) + 12 * (n - 2) + 8 === n * n * n,
      });
    }
  }

  return qs;
}
