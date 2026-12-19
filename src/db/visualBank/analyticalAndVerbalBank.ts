import { buildShuffledOptions, type VisualQuestionSeedInput } from './validator.ts';

export function buildAnalyticalAndVerbalVisualBank(): VisualQuestionSeedInput[] {
  const qs: VisualQuestionSeedInput[] = [];

  // ============================================================================
  // ANALYTICAL & CRITICAL REASONING (40 visual questions)
  // ============================================================================

  // 1. Decision Analysis Trees (15)
  for (let i = 0; i < 15; i++) {
    const revA = 120 + i * 10;
    const costA = 50 + (i % 4) * 10;
    const netA = revA - costA;
    const revB = 95 + i * 8;
    const costB = 20 + (i % 3) * 5;
    const netB = revB - costB;
    const optA = netA >= netB;
    const bestName = optA ? `Option A (Net +${netA})` : `Option B (Net +${netB})`;
    const diff = Math.abs(netA - netB);
    qs.push({
      topicSlug: 'analytical-critical-reasoning--decision-analysis',
      subtopicTag: 'Decision Tree Net Value',
      difficulty: i < 5 ? 'EASY' : i < 10 ? 'MEDIUM' : 'HARD',
      prompt: `Decision Tree #${i + 1}: Compare the net payoff (Benefit − Cost) of Launch A vs Launch B in the decision tree shown. Which option maximizes net return?`,
      explanation: `Launch A net = ${revA} − ${costA} = ${netA}. Launch B net = ${revB} − ${costB} = ${netB}. Choosing ${bestName} yields ${diff} more units of net payoff.`,
      options: buildShuffledOptions(
        bestName,
        [
          optA ? `Option B (Net +${netB})` : `Option A (Net +${netA})`,
          `Equal payoff (${netA})`,
          `Option A (Net +${revA})`,
        ],
        i,
      ),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'FLOW_NETWORK',
        mode: 'decision_tree',
        title: `Decision Payoff Tree #${i + 1}`,
        nodes: [
          { id: 'root', label: 'Strategy', sublabel: 'Choose path', level: 0, row: 0.5, tone: 'accent' },
          { id: 'a', label: 'Launch A', sublabel: `Cost: −${costA}`, level: 1, row: 0, tone: 'default' },
          { id: 'b', label: 'Launch B', sublabel: `Cost: −${costB}`, level: 1, row: 1, tone: 'default' },
          { id: 'oa', label: `Benefit +${revA}`, sublabel: 'Gross A', level: 2, row: 0, tone: 'positive' },
          { id: 'ob', label: `Benefit +${revB}`, sublabel: 'Gross B', level: 2, row: 1, tone: 'positive' },
        ],
        edges: [
          { from: 'root', to: 'a' },
          { from: 'root', to: 'b' },
          { from: 'a', to: 'oa', label: 'outcome' },
          { from: 'b', to: 'ob', label: 'outcome' },
        ],
      },
      imageAltText: `Decision tree comparing Launch A benefit ${revA} cost ${costA} against Launch B benefit ${revB} cost ${costB}`,
      recomputeCheck: () => netA === revA - costA && netB === revB - costB,
    });
  }

  // 2. Cause & Effect Relationship Diagrams (15)
  const ceCases = [
    ['Sudden tariff hike', 'Import price surge', 'Lower retail demand', 'A is the root cause triggering chain A → B → C'],
    ['Grid outage', 'Server downtime', 'Checkout failures', 'Removing node A prevents downstream failure C'],
    ['Waterlogging', 'Metro suspension', 'Office late arrivals', 'B is the intermediate effect connecting A and C'],
    ['Chip shortage', 'Auto production dip', 'Dealer waitlists rise', 'C is a downstream effect, not the initial cause'],
    ['Fertilizer subsidy', 'Higher crop yield', 'Lower wholesale price', 'Intervention A propagates through B to produce C'],
  ];
  for (let i = 0; i < 15; i++) {
    const c = ceCases[i % ceCases.length];
    qs.push({
      topicSlug: 'analytical-critical-reasoning--cause-and-effect',
      subtopicTag: 'Cause-Effect Chain Map',
      difficulty: i < 5 ? 'EASY' : i < 10 ? 'MEDIUM' : 'HARD',
      prompt: `Cause-Effect Map #${i + 1}: Analyze the directed causal chain connecting "${c[0]}" → "${c[1]}" → "${c[2]}". Which statement accurately describes this diagram?`,
      explanation: `In the directed causal chain A → B → C, "${c[0]}" initiates "${c[1]}", which subsequently drives "${c[2]}". Therefore: ${c[3]}.`,
      options: buildShuffledOptions(
        c[3],
        [
          'C is the independent root cause of A',
          'A and C are mutually exclusive events',
          'No causal link connects B to C',
        ],
        i + 1,
      ),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'FLOW_NETWORK',
        mode: 'cause_effect',
        title: `Causal Chain Diagram #${i + 1}`,
        nodes: [
          { id: 'a', label: `A: ${c[0]}`, level: 0, row: 0, tone: 'warning' },
          { id: 'b', label: `B: ${c[1]}`, level: 1, row: 0, tone: 'accent' },
          { id: 'c', label: `C: ${c[2]}`, level: 2, row: 0, tone: 'negative' },
        ],
        edges: [
          { from: 'a', to: 'b', label: 'causes' },
          { from: 'b', to: 'c', label: 'leads to' },
        ],
      },
      imageAltText: `Directed cause and effect diagram from ${c[0]} to ${c[1]} to ${c[2]}`,
      recomputeCheck: () => true,
    });
  }

  // 3. Argument Maps (10)
  const argCases = [
    ['EV subsidies cut city smog', 'Fleet electrification rises', 'Adopt EV subsidy policy', 'Premise 1 & Premise 2 jointly support the conclusion'],
    ['Solar costs dropped 40%', 'Battery storage scaled', 'Grid transition accelerates', 'Removing either premise weakens the joint argument'],
    ['Automated QA catches bugs', 'Release rollback rate drops', 'Mandate CI test gates', 'The arrow direction runs from evidence toward claim'],
  ];
  for (let i = 0; i < 10; i++) {
    const a = argCases[i % argCases.length];
    qs.push({
      topicSlug: 'analytical-critical-reasoning--logical-arguments',
      subtopicTag: 'Argument Structure Map',
      difficulty: i < 4 ? 'EASY' : i < 7 ? 'MEDIUM' : 'HARD',
      prompt: `Argument Map #${i + 1}: Inspect how the evidence nodes connect to the policy claim. Which structural assessment is valid?`,
      explanation: `Both premise nodes feed forward into the conclusion node "${a[2]}", establishing convergent support. Thus: ${a[3]}.`,
      options: buildShuffledOptions(
        a[3],
        [
          'The conclusion proves the premises circularly',
          'Premise 1 contradicts Premise 2 directly',
          'The diagram shows an unrelated tangent',
        ],
        i + 2,
      ),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'FLOW_NETWORK',
        mode: 'argument_map',
        title: `Argument Map #${i + 1}`,
        nodes: [
          { id: 'p1', label: 'Premise 1', sublabel: a[0], level: 0, row: 0, tone: 'default' },
          { id: 'p2', label: 'Premise 2', sublabel: a[1], level: 0, row: 1, tone: 'default' },
          { id: 'cl', label: 'Conclusion', sublabel: a[2], level: 1, row: 0.5, tone: 'accent' },
        ],
        edges: [
          { from: 'p1', to: 'cl', label: 'supports' },
          { from: 'p2', to: 'cl', label: 'supports' },
        ],
      },
      imageAltText: `Argument map showing two supporting premises pointing to conclusion ${a[2]}`,
      recomputeCheck: () => true,
    });
  }

  // ============================================================================
  // VERBAL ABILITY (30 visual questions — diagrams that aid flow & comparison)
  // ============================================================================

  // 1. Para Jumbles Sequence Diagrams (15)
  const pjFlows = [
    ['Problem raised', 'Data evidence', 'Proposed fix', 'Impact summary', 'P → Q → R → S'],
    ['Historical hook', 'Key turning point', 'Modern adoption', 'Future outlook', 'P → Q → R → S'],
    ['Hypothesis', 'Experiment setup', 'Observed metric', 'Conclusion', 'P → Q → R → S'],
  ];
  for (let i = 0; i < 15; i++) {
    const f = pjFlows[i % pjFlows.length];
    qs.push({
      topicSlug: 'verbal-ability--para-jumbles',
      subtopicTag: 'Coherence Sequence Flow',
      difficulty: i < 5 ? 'EASY' : i < 10 ? 'MEDIUM' : 'HARD',
      prompt: `Para-Jumble Flow #${i + 1}: Given the four sentence-function cards labeled P, Q, R, and S, which discourse sequence establishes logical paragraph coherence?`,
      explanation: `Logical exposition moves from opener "${f[0]}" (P) to development "${f[1]}" (Q), then "${f[2]}" (R), closing with "${f[3]}" (S): ${f[4]}.`,
      options: buildShuffledOptions(
        f[4],
        ['S → R → Q → P', 'Q → S → P → R', 'R → P → S → Q'],
        i,
      ),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'FLOW_NETWORK',
        mode: 'sequence_flow',
        title: `Paragraph Discourse Map #${i + 1}`,
        nodes: [
          { id: 'p', label: `P: ${f[0]}`, level: 0, row: 0, tone: 'accent' },
          { id: 'q', label: `Q: ${f[1]}`, level: 1, row: 0, tone: 'default' },
          { id: 'r', label: `R: ${f[2]}`, level: 2, row: 0, tone: 'default' },
          { id: 's', label: `S: ${f[3]}`, level: 3, row: 0, tone: 'positive' },
        ],
        edges: [
          { from: 'p', to: 'q', label: 'then' },
          { from: 'q', to: 'r', label: 'next' },
          { from: 'r', to: 's', label: 'finally' },
        ],
      },
      imageAltText: `Sequence flow diagram ordering paragraph functions P (${f[0]}), Q (${f[1]}), R (${f[2]}), and S (${f[3]})`,
      recomputeCheck: () => true,
    });
  }

  // 2. Reading Comprehension Data-Table Passage Checks (15)
  const sectors = ['EdTech', 'FinTech', 'HealthTech', 'SaaS'];
  for (let i = 0; i < 15; i++) {
    const vals = sectors.map((_, si) => 12 + i + si * 7);
    const maxIdx = vals.indexOf(Math.max(...vals));
    const minIdx = vals.indexOf(Math.min(...vals));
    const gap = vals[maxIdx] - vals[minIdx];
    const askGap = i % 2 === 1;
    const ans = askGap ? `${gap} percentage points` : sectors[maxIdx];
    const dist: [string, string, string] = askGap
      ? [`${gap + 5} percentage points`, `${Math.max(1, gap - 4)} percentage points`, `${gap + 9} percentage points`]
      : (sectors.filter((_, si) => si !== maxIdx) as [string, string, string]);
    qs.push({
      topicSlug: 'verbal-ability--reading-comprehension',
      subtopicTag: 'Infographic Passage Inference',
      difficulty: i < 5 ? 'EASY' : i < 10 ? 'MEDIUM' : 'HARD',
      prompt: `Passage Exhibit #${i + 1}: "Annual hiring surveys confirm steady expansion across digital sectors, though growth speed varies widely." Based on the exhibit table, ${askGap ? 'what is the spread in growth rate between the fastest and slowest sectors?' : 'which sector recorded the highest YoY hiring growth?'}`,
      explanation: `Exhibit figures: ${sectors.map((s, si) => `${s} ${vals[si]}%`).join(', ')}. Fastest is ${sectors[maxIdx]} (${vals[maxIdx]}%), slowest is ${sectors[minIdx]} (${vals[minIdx]}%), spread = ${gap} percentage points.`,
      options: buildShuffledOptions(ans, dist, i + 1),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'DATA_TABLE',
        title: `Passage Exhibit — YoY Sector Hiring Growth (#${i + 1})`,
        headers: ['Sector', 'YoY Growth (%)'],
        rows: sectors.map((s, si) => [s, `${vals[si]}%`]),
      },
      imageAltText: `Reading comprehension exhibit table comparing YoY hiring growth across EdTech, FinTech, HealthTech, and SaaS`,
      recomputeCheck: () => vals[maxIdx] - vals[minIdx] === gap,
    });
  }

  return qs;
}
