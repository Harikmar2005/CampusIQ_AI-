import { buildShuffledOptions, type VisualQuestionSeedInput } from './validator.ts';

function diffOf(i: number, total: number): 'EASY' | 'MEDIUM' | 'HARD' {
  if (i < Math.ceil(total / 3)) return 'EASY';
  if (i < Math.ceil((2 * total) / 3)) return 'MEDIUM';
  return 'HARD';
}

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function buildQuantVisualBank(): VisualQuestionSeedInput[] {
  const qs: VisualQuestionSeedInput[] = [];

  // 1. Geometry Figures (20): right triangles & coordinate lines
  const triples: Array<[number, number, number]> = [
    [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [9, 40, 41],
  ];
  for (let i = 0; i < 20; i++) {
    if (i < 12) {
      const [a, b, c] = triples[i % triples.length];
      const mult = Math.floor(i / 5) + 1;
      const base = a * mult;
      const height = b * mult;
      const hyp = c * mult;
      const area = (base * height) / 2;
      const perim = base + height + hyp;
      const askArea = i % 2 === 0;
      const ans = askArea ? `${area} sq. units` : `${perim} units`;
      const dist: [string, string, string] = askArea
        ? [`${area * 2} sq. units`, `${area + base} sq. units`, `${Math.max(1, area - height)} sq. units`]
        : [`${perim + mult} units`, `${perim - mult * 2} units`, `${base + height} units`];

      qs.push({
        topicSlug: 'quantitative-aptitude--geometry',
        subtopicTag: 'Right Triangle Geometry',
        difficulty: diffOf(i, 20),
        prompt: `Geometry Figure #${i + 1}: Given a right-angled triangle with base ${base} units and perpendicular height ${height} units, find its ${askArea ? 'area' : 'perimeter'}.`,
        explanation: `Hypotenuse = √(${base}² + ${height}²) = ${hyp}. Area = ½ × ${base} × ${height} = ${area}. Perimeter = ${base} + ${height} + ${hyp} = ${perim}.`,
        options: buildShuffledOptions(ans, dist, i),
        visualType: 'SVG_GENERATOR',
        visualData: {
          generator: 'GEOMETRY_FIGURE',
          mode: 'right_triangle',
          title: `Right Triangle #${i + 1}`,
          labels: { base: `b = ${base}`, height: `h = ${height}`, hyp: askArea ? `c = ${hyp}` : `c = ?` },
        },
        imageAltText: `Right triangle geometry diagram with base ${base} and height ${height}`,
        recomputeCheck: () => base * base + height * height === hyp * hyp,
      });
    } else {
      const k = i - 12;
      const x1 = 1 + (k % 3);
      const y1 = 1 + (k % 2);
      const [dx, dy, d] = triples[k % 3];
      const x2 = x1 + dx;
      const y2 = y1 + dy;
      const ans = `${d} units`;
      const dist: [string, string, string] = [`${d + 1} units`, `${d + 3} units`, `${Math.max(1, d - 1)} units`];

      qs.push({
        topicSlug: 'quantitative-aptitude--geometry',
        subtopicTag: 'Coordinate Geometry',
        difficulty: diffOf(i, 20),
        prompt: `Coordinate Plane #${k + 1}: Find the Euclidean distance between point P(${x1}, ${y1}) and point Q(${x2}, ${y2}).`,
        explanation: `Distance = √((${x2} − ${x1})² + (${y2} − ${y1})²) = √(${dx}² + ${dy}²) = √${dx * dx + dy * dy} = ${d} units.`,
        options: buildShuffledOptions(ans, dist, i + 1),
        visualType: 'SVG_GENERATOR',
        visualData: {
          generator: 'GEOMETRY_FIGURE',
          mode: 'coordinate_line',
          title: `Coordinate Segment PQ (#${k + 1})`,
          labels: {},
          points: [
            { x: x1 - 4, y: y1, label: `P(${x1},${y1})` },
            { x: x2 - 4, y: y2, label: `Q(${x2},${y2})` },
          ],
        },
        imageAltText: `Coordinate geometry line segment connecting P(${x1}, ${y1}) to Q(${x2}, ${y2})`,
        recomputeCheck: () => Math.hypot(x2 - x1, y2 - y1) === d,
      });
    }
  }

  // 2. Mensuration Diagrams (15): rectangle, trapezium, cylinder, cone
  for (let i = 0; i < 15; i++) {
    const kind = i % 3;
    if (kind === 0) {
      const l = 12 + i * 2;
      const b = 8 + (i % 5) * 2;
      const area = l * b;
      const perim = 2 * (l + b);
      qs.push({
        topicSlug: 'quantitative-aptitude--mensuration',
        subtopicTag: 'Rectangle Mensuration',
        difficulty: diffOf(i, 15),
        prompt: `Mensuration #${i + 1}: A rectangular hall measures ${l} m × ${b} m. What is its floor area?`,
        explanation: `Area = length × breadth = ${l} × ${b} = ${area} m². (Perimeter is ${perim} m for reference.)`,
        options: buildShuffledOptions(`${area} m²`, [`${perim} m²`, `${area + l} m²`, `${area - b} m²`], i),
        visualType: 'SVG_GENERATOR',
        visualData: {
          generator: 'GEOMETRY_FIGURE',
          mode: 'rectangle',
          title: `Rectangular Hall (${l}m × ${b}m)`,
          labels: { length: `${l} m`, breadth: `${b} m` },
        },
        imageAltText: `Labeled rectangle diagram of length ${l} meters and breadth ${b} meters`,
        recomputeCheck: () => l * b === area,
      });
    } else if (kind === 1) {
      const top = 8 + i;
      const base = 16 + i;
      const height = 6 + (i % 4) * 2;
      const area = ((top + base) * height) / 2;
      qs.push({
        topicSlug: 'quantitative-aptitude--mensuration',
        subtopicTag: 'Trapezium Area',
        difficulty: diffOf(i, 15),
        prompt: `Mensuration #${i + 1}: Calculate the area of the trapezium with parallel sides ${top} cm and ${base} cm, and perpendicular height ${height} cm.`,
        explanation: `Area = ½ × (a + b) × h = ½ × (${top} + ${base}) × ${height} = ${area} cm².`,
        options: buildShuffledOptions(`${area} cm²`, [`${(top + base) * height} cm²`, `${area + height * 2} cm²`, `${Math.max(10, area - top)} cm²`], i + 1),
        visualType: 'SVG_GENERATOR',
        visualData: {
          generator: 'GEOMETRY_FIGURE',
          mode: 'trapezium',
          title: `Trapezium Figure #${i + 1}`,
          labels: { top: `a = ${top} cm`, base: `b = ${base} cm`, height: `h = ${height} cm` },
        },
        imageAltText: `Trapezium diagram with parallel sides ${top} cm and ${base} cm and height ${height} cm`,
        recomputeCheck: () => ((top + base) * height) / 2 === area,
      });
    } else {
      const r = 7;
      const h = 10 + (i % 6) * 2;
      // Using pi = 22/7 so exact integer volume
      const vol = 22 * r * h;
      qs.push({
        topicSlug: 'quantitative-aptitude--mensuration',
        subtopicTag: 'Cylinder Volume',
        difficulty: diffOf(i, 15),
        prompt: `Mensuration #${i + 1}: Using π = 22/7, find the volume of the right circular cylinder with radius r = ${r} cm and height h = ${h} cm.`,
        explanation: `V = πr²h = (22/7) × ${r}² × ${h} = 22 × ${r} × ${h} = ${vol} cm³.`,
        options: buildShuffledOptions(`${vol} cm³`, [`${vol + 154} cm³`, `${Math.round(vol / 2)} cm³`, `${vol - 154} cm³`], i + 2),
        visualType: 'SVG_GENERATOR',
        visualData: {
          generator: 'GEOMETRY_FIGURE',
          mode: 'cylinder',
          title: `Right Circular Cylinder (#${i + 1})`,
          labels: { radius: `r = ${r} cm`, height: `h = ${h} cm` },
        },
        imageAltText: `Cylinder diagram with radius ${r} cm and height ${h} cm`,
        recomputeCheck: () => (22 / 7) * r * r * h === vol,
      });
    }
  }

  // 3. Probability Trees (15)
  for (let i = 0; i < 15; i++) {
    const red = 2 + (i % 4);
    const blue = 3 + ((i + 1) % 4);
    const total = red + blue;
    // Two independent draws WITH replacement for clean exact fraction
    const probBothRed = r2((red / total) * (red / total));
    const probDiff = r2(2 * (red / total) * (blue / total));
    const askSame = i % 2 === 0;
    const ans = askSame ? `${red * red}/${total * total}` : `${2 * red * blue}/${total * total}`;
    const dist: [string, string, string] = askSame
      ? [`${red}/${total * total}`, `${red * blue}/${total * total}`, `${blue * blue}/${total * total}`]
      : [`${red * blue}/${total * total}`, `${red * red}/${total * total}`, `${Math.max(1, 2 * red * blue - 2)}/${total * total}`];

    qs.push({
      topicSlug: 'quantitative-aptitude--probability',
      subtopicTag: 'Probability Tree (With Replacement)',
      difficulty: diffOf(i, 15),
      prompt: `Probability Tree #${i + 1}: A bag holds ${red} Red and ${blue} Blue balls. Two balls are drawn sequentially WITH replacement. What is the probability of drawing ${askSame ? 'two Red balls' : 'one Red and one Blue ball (in any order)'}?`,
      explanation: askSame
        ? `Following branch R → R: (${red}/${total}) × (${red}/${total}) = ${red * red}/${total * total} (≈ ${probBothRed}).`
        : `Adding branches R → B and B → R: 2 × (${red}/${total}) × (${blue}/${total}) = ${2 * red * blue}/${total * total} (≈ ${probDiff}).`,
      options: buildShuffledOptions(ans, dist, i),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'PROBABILITY_TREE',
        title: `2-Draw Tree (${red}R, ${blue}B, With Replacement)`,
        rootLabel: 'Bag',
        branches: [
          {
            label: 'Red',
            prob: `${red}/${total}`,
            children: [
              { label: 'R, R', prob: `${red}/${total}`, highlight: askSame },
              { label: 'R, B', prob: `${blue}/${total}`, highlight: !askSame },
            ],
          },
          {
            label: 'Blue',
            prob: `${blue}/${total}`,
            children: [
              { label: 'B, R', prob: `${red}/${total}`, highlight: !askSame },
              { label: 'B, B', prob: `${blue}/${total}`, highlight: false },
            ],
          },
        ],
      },
      imageAltText: `Probability tree for drawing two balls with replacement from ${red} red and ${blue} blue balls`,
      recomputeCheck: () => red * red + 2 * red * blue + blue * blue === total * total,
    });
  }

  // 4. Time & Work Flow Diagrams (10)
  const workPairs: Array<[number, number]> = [
    [10, 15], [12, 24], [6, 12], [20, 30], [15, 30],
    [18, 36], [8, 24], [12, 36], [10, 40], [14, 28],
  ];
  for (let i = 0; i < 10; i++) {
    const [a, b] = workPairs[i];
    const combined = r2((a * b) / (a + b));
    qs.push({
      topicSlug: 'quantitative-aptitude--time-and-work',
      subtopicTag: 'Combined Work Network',
      difficulty: diffOf(i, 10),
      prompt: `Work Flow #${i + 1}: Worker A alone completes a job in ${a} days, while Worker B alone takes ${b} days. Working simultaneously, how many days do they need?`,
      explanation: `Combined rate = 1/${a} + 1/${b} = (${a + b})/(${a * b}). Total days = (${a}×${b})/(${a + b}) = ${combined} days.`,
      options: buildShuffledOptions(`${combined} days`, [`${r2(combined + 2)} days`, `${r2((a + b) / 2)} days`, `${r2(Math.max(1, combined - 1.5))} days`], i),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'FLOW_NETWORK',
        mode: 'work_timeline',
        title: `Parallel Work Completion #${i + 1}`,
        nodes: [
          { id: 'a', label: `Worker A`, sublabel: `${a} days alone`, level: 0, row: 0, tone: 'accent' },
          { id: 'b', label: `Worker B`, sublabel: `${b} days alone`, level: 0, row: 1, tone: 'accent' },
          { id: 'job', label: `Completed Job`, sublabel: `Together: ? days`, level: 1, row: 0.5, tone: 'positive' },
        ],
        edges: [
          { from: 'a', to: 'job', label: `1/${a} per day` },
          { from: 'b', to: 'job', label: `1/${b} per day` },
        ],
      },
      imageAltText: `Time and work flow diagram combining Worker A (${a} days) and Worker B (${b} days) into one shared job`,
      recomputeCheck: () => Math.abs((a * b) / (a + b) - combined) < 0.01,
    });
  }

  // 5. Pipes & Cisterns Flow Diagrams (10)
  const pipePairs: Array<[number, number]> = [
    [10, 20], [12, 24], [8, 16], [15, 30], [6, 12],
    [10, 30], [12, 36], [9, 18], [14, 28], [20, 40],
  ];
  for (let i = 0; i < 10; i++) {
    const [fillHrs, drainHrs] = pipePairs[i];
    const netHrs = r2((fillHrs * drainHrs) / (drainHrs - fillHrs));
    qs.push({
      topicSlug: 'quantitative-aptitude--pipes-and-cisterns',
      subtopicTag: 'Inlet-Outlet Tank Diagram',
      difficulty: diffOf(i, 10),
      prompt: `Cistern Flow #${i + 1}: Inlet Pipe P fills the tank in ${fillHrs} h while Leak Q empties a full tank in ${drainHrs} h. If both are open together, in how many hours does the empty tank fill?`,
      explanation: `Net fill rate = 1/${fillHrs} − 1/${drainHrs} = (${drainHrs - fillHrs})/(${fillHrs * drainHrs}). Time to fill = ${netHrs} hours.`,
      options: buildShuffledOptions(`${netHrs} hours`, [`${fillHrs + 2} hours`, `${drainHrs + fillHrs} hours`, `${Math.max(1, fillHrs - 2)} hours`], i + 1),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'FLOW_NETWORK',
        mode: 'pipes_tank',
        title: `Inlet vs Leak System #${i + 1}`,
        nodes: [
          { id: 'in', label: 'Inlet Pipe P', sublabel: `+1/${fillHrs} tank/hr`, level: 0, row: 0, tone: 'positive' },
          { id: 'tank', label: 'Cistern Tank', sublabel: 'Fill time = ?', level: 1, row: 0.5, tone: 'accent' },
          { id: 'out', label: 'Outlet Leak Q', sublabel: `−1/${drainHrs} tank/hr`, level: 2, row: 0, tone: 'negative' },
        ],
        edges: [
          { from: 'in', to: 'tank', label: 'fills' },
          { from: 'tank', to: 'out', label: 'drains', dashed: true },
        ],
      },
      imageAltText: `Pipes and cisterns network showing inlet filling in ${fillHrs} hours and outlet leaking in ${drainHrs} hours`,
      recomputeCheck: () => Math.abs((fillHrs * drainHrs) / (drainHrs - fillHrs) - netHrs) < 0.01,
    });
  }

  // 6. Time Speed Distance / Movement Diagrams (10)
  for (let i = 0; i < 10; i++) {
    const s1 = 40 + i * 5;
    const s2 = 60 + i * 5;
    const dist = (s1 + s2) * (i % 3 + 2);
    const meetHr = dist / (s1 + s2);
    qs.push({
      topicSlug: 'quantitative-aptitude--time-speed-and-distance',
      subtopicTag: 'Relative Motion Path',
      difficulty: diffOf(i, 10),
      prompt: `Motion Diagram #${i + 1}: Two trains start simultaneously ${dist} km apart and travel directly toward each other at ${s1} km/h and ${s2} km/h. After how many hours do they meet?`,
      explanation: `Opposite-direction relative speed = ${s1} + ${s2} = ${s1 + s2} km/h. Meeting time = ${dist} / ${s1 + s2} = ${meetHr} hours.`,
      options: buildShuffledOptions(`${meetHr} hours`, [`${meetHr + 1} hours`, `${r2(dist / s1)} hours`, `${Math.max(0.5, meetHr - 0.5)} hours`], i),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'RANKING_LINE',
        title: `Head-On Approach — ${dist} km Separation`,
        markers: [
          { pos: 8, label: `Train A`, sublabel: `${s1} km/h →`, highlight: true },
          { pos: 50, label: `Meet ?`, sublabel: `${dist} km total` },
          { pos: 92, label: `Train B`, sublabel: `← ${s2} km/h`, highlight: true },
        ],
      },
      imageAltText: `Distance diagram showing Train A at ${s1} km/h and Train B at ${s2} km/h approaching each other across ${dist} km`,
      recomputeCheck: () => (s1 + s2) * meetHr === dist,
    });
  }

  return qs;
}
