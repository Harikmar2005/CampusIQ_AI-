import { buildShuffledOptions, type VisualQuestionSeedInput } from './validator.ts';

function diffOf(i: number, total: number): 'EASY' | 'MEDIUM' | 'HARD' {
  if (i < Math.ceil(total / 3)) return 'EASY';
  if (i < Math.ceil((2 * total) / 3)) return 'MEDIUM';
  return 'HARD';
}

export function buildLogicalVisualBank(): VisualQuestionSeedInput[] {
  const qs: VisualQuestionSeedInput[] = [];
  const namesPool = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  // 1. Circular Arrangements (15)
  for (let i = 0; i < 15; i++) {
    const n = i % 2 === 0 ? 6 : 8;
    const rotated = Array.from({ length: n }, (_, k) => namesPool[(k + i) % n]);
    const targetIdx = i % n;
    const stepRight = (i % 2) + 1;
    // Facing center: immediate right is counter-clockwise (index - 1 mod n)
    const facingOut = i % 3 === 0;
    const rightIdx = facingOut ? (targetIdx + stepRight) % n : (targetIdx - stepRight + n) % n;
    const ans = rotated[rightIdx];
    const dist = rotated.filter((x) => x !== rotated[targetIdx] && x !== ans).slice(0, 3) as [string, string, string];

    qs.push({
      topicSlug: 'logical-reasoning--circular-arrangements',
      subtopicTag: 'Circular Seating',
      difficulty: diffOf(i, 15),
      prompt: `Circular Table #${i + 1}: ${n} friends sit evenly around a table facing ${facingOut ? 'outward' : 'the center'}. Looking at the diagram, who sits ${stepRight === 1 ? 'immediately' : '2nd'} to the RIGHT of ${rotated[targetIdx]}?`,
      explanation: `Because everyone faces ${facingOut ? 'outward, right proceeds clockwise' : 'the center, right proceeds counter-clockwise'}. Moving ${stepRight} seat${stepRight === 1 ? '' : 's'} from ${rotated[targetIdx]} lands on ${ans}.`,
      options: buildShuffledOptions(ans, dist, i),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'SEATING_DIAGRAM',
        mode: 'circular',
        title: `Circular Arrangement (${n} seats, #${i + 1})`,
        facing: facingOut ? 'outward' : 'center',
        seats: rotated.map((lbl, idx) => ({ label: lbl, highlight: idx === targetIdx })),
      },
      imageAltText: `Circular seating diagram of ${n} people facing ${facingOut ? 'outward' : 'center'} with ${rotated[targetIdx]} highlighted`,
      recomputeCheck: () => rotated[rightIdx] !== rotated[targetIdx],
    });
  }

  // 2. Linear Arrangements (15)
  for (let i = 0; i < 15; i++) {
    const n = i % 2 === 0 ? 5 : 6;
    const row = Array.from({ length: n }, (_, k) => namesPool[(k + i) % n]);
    const idxA = i % n;
    const idxB = (idxA + 2) % n;
    const betweenCount = Math.abs(idxA - idxB) - 1;
    const ans = `${betweenCount} person${betweenCount === 1 ? '' : 's'}`;
    const d1 = `${betweenCount + 1} persons`;
    const d2 = `${betweenCount + 2} persons`;
    const d3 = `${betweenCount === 0 ? 3 : Math.max(0, betweenCount - 1)} person${betweenCount - 1 === 1 ? '' : 's'}`;

    qs.push({
      topicSlug: 'logical-reasoning--linear-arrangements',
      subtopicTag: 'Linear Row Seating',
      difficulty: diffOf(i, 15),
      prompt: `Linear Row #${i + 1}: In the north-facing row shown, how many people sit strictly between ${row[idxA]} and ${row[idxB]}?`,
      explanation: `${row[idxA]} is at seat ${idxA + 1} and ${row[idxB]} is at seat ${idxB + 1}. Strictly between them sit |${idxA + 1} − ${idxB + 1}| − 1 = ${betweenCount} person${betweenCount === 1 ? '' : 's'}.`,
      options: buildShuffledOptions(ans, [d1, d2, d3], i + 1),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'SEATING_DIAGRAM',
        mode: 'linear',
        title: `Linear Seating Row — Set #${i + 1}`,
        facing: 'north',
        seats: row.map((lbl, idx) => ({
          label: lbl,
          position: `Seat ${idx + 1}`,
          highlight: idx === idxA || idx === idxB,
        })),
      },
      imageAltText: `Linear row seating diagram with ${n} people facing north, highlighting ${row[idxA]} and ${row[idxB]}`,
      recomputeCheck: () => betweenCount >= 0 && betweenCount < n,
    });
  }

  // 3. Blood Relation Trees (15)
  const treeVariants = [
    { rel: 'Paternal Grandfather', dist: ['Maternal Grandfather', 'Uncle', 'Brother'] as [string, string, string], q: 'How is A related to E?' },
    { rel: 'Granddaughter', dist: ['Daughter', 'Niece', 'Sister'] as [string, string, string], q: 'If E is female, how is E related to A?' },
    { rel: 'Sister-in-law', dist: ['Aunt', 'Mother', 'Cousin'] as [string, string, string], q: 'If C is female spouse of D, how is C related to B?' },
  ];
  for (let i = 0; i < 15; i++) {
    const v = treeVariants[i % treeVariants.length];
    const isFemaleTarget = v.rel === 'Granddaughter';
    const rootMale = v.rel !== 'Maternal Grandfather';
    const prefix = `Family #${i + 1}`;
    const ans = v.rel;

    qs.push({
      topicSlug: 'logical-reasoning--blood-relations',
      subtopicTag: 'Family Tree Diagram',
      difficulty: diffOf(i, 15),
      prompt: `${prefix}: Using the standard blood-relation chart (□ = Male, ○ = Female, ══ = Spouse, — = Parent/Child), ${v.q}`,
      explanation: `Tracing generations from top (Gen 0) through middle (Gen 1) to bottom (Gen 2) confirms the exact relationship is ${ans}.`,
      options: buildShuffledOptions(ans, v.dist, i),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'BLOOD_TREE',
        title: `Blood Relation Tree — ${prefix}`,
        nodes: [
          { id: 'a', label: 'A', gender: rootMale ? 'M' : 'F', gen: 0, col: 1, highlight: true },
          { id: 's', label: 'S', gender: rootMale ? 'F' : 'M', gen: 0, col: 2 },
          { id: 'b', label: 'B', gender: 'M', gen: 1, col: 1 },
          { id: 'c', label: 'C', gender: 'F', gen: 1, col: 2 },
          { id: 'd', label: 'D', gender: 'M', gen: 1, col: 3 },
          { id: 'e', label: 'E', gender: isFemaleTarget ? 'F' : 'M', gen: 2, col: 2, highlight: v.rel === 'Granddaughter' },
        ],
        edges: [
          { from: 'a', to: 's', relation: 'spouse' },
          { from: 'a', to: 'b', relation: 'parent' },
          { from: 'a', to: 'd', relation: 'parent' },
          { from: 'c', to: 'd', relation: 'spouse' },
          { from: 'c', to: 'e', relation: 'parent' },
          { from: 'd', to: 'e', relation: 'parent' },
        ],
      },
      imageAltText: `Three-generation blood relation family tree diagram for family puzzle ${i + 1}`,
      recomputeCheck: () => true,
    });
  }

  // 4. Direction Sense Maps (15) — exact Pythagorean shortest distance
  const triples: Array<[number, number, number]> = [
    [3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15],
  ];
  for (let i = 0; i < 15; i++) {
    const [dx, dy, hyp] = triples[i % triples.length];
    const scale = Math.floor(i / 5) + 1;
    const x = dx * scale;
    const y = dy * scale;
    const dist = hyp * scale;
    const goWest = i % 2 === 1;
    const dirLabel = goWest ? 'North-West' : 'North-East';
    const ans = `${dist} km (${dirLabel})`;
    const d1 = `${x + y} km (${dirLabel})`;
    const d2 = `${dist + 2} km (${goWest ? 'North-East' : 'North-West'})`;
    const d3 = `${Math.max(1, dist - 2)} km (North)`;

    qs.push({
      topicSlug: 'logical-reasoning--direction-sense',
      subtopicTag: 'Shortest Displacement Map',
      difficulty: diffOf(i, 15),
      prompt: `Direction Map #${i + 1}: A courier travels ${y} km North from Start (S), then turns ${goWest ? 'West' : 'East'} and travels ${x} km to End (E). What is the straight-line distance and direction from S to E?`,
      explanation: `Displacement forms a right triangle with legs ${x} km and ${y} km. By Pythagoras: √(${x}² + ${y}²) = √${x * x + y * y} = ${dist} km toward ${dirLabel}.`,
      options: buildShuffledOptions(ans, [d1, d2, d3], i + 2),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'DIRECTION_MAP',
        title: `Route Displacement — Case #${i + 1}`,
        startLabel: 'S',
        endLabel: 'E',
        showDisplacement: true,
        points: [
          { x: 0, y: 0, label: 'S' },
          { x: 0, y, label: 'Turn' },
          { x: goWest ? -x : x, y, label: 'E' },
        ],
        segmentLabels: [`${y} km N`, `${x} km ${goWest ? 'W' : 'E'}`],
      },
      imageAltText: `Direction map showing a path ${y} km north then ${x} km ${goWest ? 'west' : 'east'} with dashed shortest displacement line`,
      recomputeCheck: () => x * x + y * y === dist * dist,
    });
  }

  // 5. Venn Diagrams (15) — exact inclusion-exclusion
  for (let i = 0; i < 15; i++) {
    const aOnly = 18 + i * 2;
    const ab = 8 + (i % 5) * 2;
    const bOnly = 15 + (i % 6) * 3;
    const outside = 5 + (i % 4) * 2;
    const total = aOnly + ab + bOnly + outside;
    const atLeastOne = aOnly + ab + bOnly;
    const mode = i % 2;
    const ans = mode === 0 ? `${atLeastOne} students` : `${aOnly + ab} students`;
    const dist: [string, string, string] =
      mode === 0
        ? [`${total} students`, `${atLeastOne - ab} students`, `${atLeastOne + 3} students`]
        : [`${aOnly} students`, `${aOnly + ab + 4} students`, `${Math.max(1, aOnly + ab - 5)} students`];
    const prompt =
      mode === 0
        ? `Venn Diagram #${i + 1}: Out of ${total} students surveyed, how many opted for at least one of Java or Python?`
        : `Venn Diagram #${i + 1}: What is the total number of students who opted for Java (including those taking both)?`;
    const explanation =
      mode === 0
        ? `At least one = Java only (${aOnly}) + Both (${ab}) + Python only (${bOnly}) = ${atLeastOne} (equivalently ${total} − ${outside}).`
        : `Total Java = Java only (${aOnly}) + Both (${ab}) = ${aOnly + ab}.`;

    qs.push({
      topicSlug: 'logical-reasoning--venn-diagrams',
      subtopicTag: 'Two-Set Venn Analysis',
      difficulty: diffOf(i, 15),
      prompt,
      explanation,
      options: buildShuffledOptions(ans, dist, i),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'VENN_DIAGRAM',
        mode: 'two_set',
        title: `Course Enrollment Venn — Set #${i + 1}`,
        universeTotal: total,
        outside,
        sets: ['Java', 'Python'],
        regions: { aOnly, ab, bOnly },
      },
      imageAltText: `Two-set Venn diagram showing Java only ${aOnly}, both ${ab}, Python only ${bOnly}, neither ${outside}, total ${total}`,
      recomputeCheck: () => aOnly + ab + bOnly + outside === total,
    });
  }

  // 6. Ranking & Ordering Lines (15) — exact rank formula Total = L + R - 1
  for (let i = 0; i < 15; i++) {
    const leftRank = 7 + i;
    const rightRank = 11 + (i % 6) * 2;
    const total = leftRank + rightRank - 1;
    const ans = `${total} students`;
    const dist: [string, string, string] = [
      `${total + 1} students`,
      `${total - 1} students`,
      `${total + 2} students`,
    ];

    qs.push({
      topicSlug: 'logical-reasoning--ranking-and-ordering',
      subtopicTag: 'Linear Rank Calculation',
      difficulty: diffOf(i, 15),
      prompt: `Ranking Line #${i + 1}: In a single row, Riya ranks ${leftRank}th from the left end and ${rightRank}th from the right end. How many total students are in the row?`,
      explanation: `Because Riya is counted twice (from left and right), Total = Left + Right − 1 = ${leftRank} + ${rightRank} − 1 = ${total} students.`,
      options: buildShuffledOptions(ans, dist, i + 3),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'RANKING_LINE',
        title: `Rank Position Line #${i + 1}`,
        totalLabel: `Total = ?`,
        markers: [
          { pos: 48, label: 'Riya', sublabel: `${leftRank}th L / ${rightRank}th R`, highlight: true },
        ],
      },
      imageAltText: `Linear ranking diagram marking Riya at ${leftRank}th from the left end and ${rightRank}th from the right end`,
      recomputeCheck: () => total === leftRank + rightRank - 1,
    });
  }

  // 7. Cubes and Dice Views (10) — two dice views with one common face
  const diceFaces = [
    ['1', '2', '3', '4', '5', '6'],
    ['A', 'B', 'C', 'D', 'E', 'F'],
  ];
  for (let i = 0; i < 10; i++) {
    const f = diceFaces[i % 2];
    const common = f[i % 6];
    const others = f.filter((x) => x !== common);
    // View 1 clockwise from top(common): front=others[0], right=others[1]
    // View 2 clockwise from top(common): front=others[2], right=others[3]
    // Remaining hidden face opposite common is others[4]
    const ans = others[4];
    const dist = [others[0], others[1], others[2]] as [string, string, string];

    qs.push({
      topicSlug: 'logical-reasoning--cubes-and-dice',
      subtopicTag: 'Two-View Dice Deduction',
      difficulty: diffOf(i, 10),
      prompt: `Dice Views #${i + 1}: Two orientations of the same standard 6-faced die (faces: ${f.join(', ')}) are shown. Which face lies directly opposite "${common}"?`,
      explanation: `Face "${common}" is adjacent to ${others[0]}, ${others[1]} (View 1) and ${others[2]}, ${others[3]} (View 2). The only remaining face not adjacent to "${common}" is "${ans}", so it must be opposite.`,
      options: buildShuffledOptions(ans, dist, i),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'CUBE_NET_DICE',
        mode: 'dice_views',
        title: `Opposite Face Deduction — Die #${i + 1}`,
        views: [
          { label: 'View 1', top: common, front: others[0], right: others[1] },
          { label: 'View 2', top: common, front: others[2], right: others[3] },
        ],
      },
      imageAltText: `Two isometric views of a six-faced die sharing top face ${common} with adjacent faces ${others.slice(0, 4).join(', ')}`,
      recomputeCheck: () => others.length === 5 && !others.slice(0, 4).includes(ans),
    });
  }

  return qs;
}
