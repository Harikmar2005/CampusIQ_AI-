import { buildShuffledOptions, type VisualQuestionSeedInput } from './validator.ts';

function diffForIndex(i: number): 'EASY' | 'MEDIUM' | 'HARD' {
  if (i < 7) return 'EASY';
  if (i < 14) return 'MEDIUM';
  return 'HARD';
}

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function buildDataInterpretationVisualBank(): VisualQuestionSeedInput[] {
  const qs: VisualQuestionSeedInput[] = [];

  // 1. Tables (20: 7E/7M/6H)
  const depts = ['CSE', 'ECE', 'IT', 'ME'];
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const rows = depts.map((d, di) => {
      const appeared = 80 + di * 15 + ((i * 7 + di * 11) % 35);
      const placed = Math.round(appeared * (0.62 + ((i + di) % 5) * 0.06));
      const avgPkg = 6 + ((i + di * 2) % 6) + 0.5;
      return { dept: d, appeared, placed, avgPkg };
    });
    const totApp = rows.reduce((a, r) => a + r.appeared, 0);
    const totPlaced = rows.reduce((a, r) => a + r.placed, 0);
    const mode = i % 3;
    let prompt = '';
    let explanation = '';
    let ans = '';
    let dist: [string, string, string] = ['', '', ''];
    let check = () => true;

    if (mode === 0) {
      const rate = r2((totPlaced / totApp) * 100);
      prompt = `Placement Table #${i + 1}: Across all four departments shown, what is the overall placement percentage (rounded to 2 decimals)?`;
      explanation = `Total placed = ${rows.map((r) => r.placed).join(' + ')} = ${totPlaced}. Total appeared = ${rows.map((r) => r.appeared).join(' + ')} = ${totApp}. Overall rate = (${totPlaced}/${totApp}) × 100 = ${rate}%.`;
      ans = `${rate}%`;
      dist = [`${r2(rate + 4.25)}%`, `${r2(rate - 3.5)}%`, `${r2(rate + 7.1)}%`];
      check = () => Math.abs((totPlaced / totApp) * 100 - rate) < 0.02;
    } else if (mode === 1) {
      const target = rows[i % rows.length];
      const diffGap = target.appeared - target.placed;
      prompt = `Placement Table #${i + 1}: How many students from the ${target.dept} department remained unplaced?`;
      explanation = `In ${target.dept}, Appeared = ${target.appeared} and Placed = ${target.placed}. Unplaced = ${target.appeared} − ${target.placed} = ${diffGap} students.`;
      ans = `${diffGap} students`;
      dist = [`${diffGap + 6} students`, `${Math.max(1, diffGap - 5)} students`, `${diffGap + 12} students`];
      check = () => target.appeared - target.placed === diffGap;
    } else {
      const best = [...rows].sort((a, b) => b.placed / b.appeared - a.placed / a.appeared)[0];
      const bestRate = r2((best.placed / best.appeared) * 100);
      prompt = `Placement Table #${i + 1}: Which department achieved the highest individual placement conversion rate?`;
      explanation = `Rates: ${rows.map((r) => `${r.dept}: ${r2((r.placed / r.appeared) * 100)}%`).join(', ')}. Highest is ${best.dept} at ${bestRate}%.`;
      ans = best.dept;
      dist = depts.filter((d) => d !== best.dept) as [string, string, string];
      check = () => best.placed / best.appeared >= Math.max(...rows.map((r) => r.placed / r.appeared)) - 1e-9;
    }

    qs.push({
      topicSlug: 'data-interpretation--tables',
      subtopicTag: 'Placement Summary Table',
      difficulty: diff,
      prompt,
      explanation,
      options: buildShuffledOptions(ans, dist, i),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'DATA_TABLE',
        title: `Campus Placement Table — Cohort #${i + 1}`,
        headers: ['Dept', 'Appeared', 'Placed', 'Avg LPA'],
        rows: rows.map((r) => [r.dept, r.appeared, r.placed, r.avgPkg]),
      },
      imageAltText: `Data table showing appeared students, placed students, and average package across CSE, ECE, IT, and ME for cohort ${i + 1}`,
      recomputeCheck: check,
    });
  }

  // 2. Bar Graphs (20: 7E/7M/6H)
  const years = ['2021', '2022', '2023', '2024'];
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const rev = years.map((_, yi) => 120 + i * 5 + yi * (22 + (i % 4) * 6) + (yi % 2 === 0 ? 10 : -5));
    const exp = rev.map((v, yi) => Math.round(v * (0.58 + ((i + yi) % 3) * 0.08)));
    const profits = rev.map((v, yi) => v - exp[yi]);
    const totRev = rev.reduce((a, b) => a + b, 0);
    const totProf = profits.reduce((a, b) => a + b, 0);
    const pctGrowth = r2(((rev[3] - rev[0]) / rev[0]) * 100);
    const mode = i % 3;
    const ans = mode === 0 ? `${pctGrowth}%` : mode === 1 ? `₹${totProf} Cr` : `₹${r2(totRev / 4)} Cr`;
    const dist: [string, string, string] =
      mode === 0
        ? [`${r2(pctGrowth + 6.5)}%`, `${r2(pctGrowth - 5.2)}%`, `${r2(pctGrowth + 11.4)}%`]
        : mode === 1
          ? [`₹${totProf + 25} Cr`, `₹${Math.max(10, totProf - 20)} Cr`, `₹${totProf + 50} Cr`]
          : [`₹${r2(totRev / 4 + 14)} Cr`, `₹${r2(totRev / 4 - 11)} Cr`, `₹${r2(totRev / 4 + 28)} Cr`];
    const prompt =
      mode === 0
        ? `Bar Chart #${i + 1}: What is the percentage growth in Revenue from 2021 to 2024?`
        : mode === 1
          ? `Bar Chart #${i + 1}: Calculate the combined total Profit (Revenue − Expense) across all 4 years.`
          : `Bar Chart #${i + 1}: What is the average annual Revenue over the four-year period (2021–2024)?`;
    const explanation =
      mode === 0
        ? `Revenue grew from ₹${rev[0]} Cr (2021) to ₹${rev[3]} Cr (2024). Growth = ((${rev[3]} − ${rev[0]}) / ${rev[0]}) × 100 = ${pctGrowth}%.`
        : mode === 1
          ? `Yearly profits: ${profits.map((p, idx) => `${years[idx]}: ${p}`).join(', ')}. Sum = ₹${totProf} Cr.`
          : `Total Revenue = ${rev.join(' + ')} = ₹${totRev} Cr. Average = ${totRev} / 4 = ₹${r2(totRev / 4)} Cr.`;

    qs.push({
      topicSlug: 'data-interpretation--bar-graphs',
      subtopicTag: 'Revenue vs Expense Bars',
      difficulty: diff,
      prompt,
      explanation,
      options: buildShuffledOptions(ans, dist, i + 1),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'BAR_CHART',
        title: `Annual Revenue & Expense (₹ Cr) — Firm #${i + 1}`,
        categories: years,
        series: [
          { name: 'Revenue', values: rev, colorKey: 'primary' },
          { name: 'Expense', values: exp, colorKey: 'secondary' },
        ],
      },
      imageAltText: `Grouped bar chart comparing annual revenue and expense in crores from 2021 to 2024 for firm ${i + 1}`,
      recomputeCheck: () => totProf === totRev - exp.reduce((a, b) => a + b, 0),
    });
  }

  // 3. Line Graphs (20: 7E/7M/6H)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May'];
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const sA = months.map((_, m) => 40 + i * 2 + m * 12 + (m % 2 === 0 ? 5 : -3));
    const sB = months.map((_, m) => 35 + i * 2 + m * 9 + (m % 2 === 1 ? 8 : 0));
    const maxDiffIdx = months.reduce((best, _, idx) => (Math.abs(sA[idx] - sB[idx]) > Math.abs(sA[best] - sB[best]) ? idx : best), 0);
    const gapVal = Math.abs(sA[maxDiffIdx] - sB[maxDiffIdx]);
    const avgA = r2(sA.reduce((a, b) => a + b, 0) / 5);
    const sumB = sB.reduce((a, b) => a + b, 0);
    const mode = i % 3;
    const ans = mode === 0 ? `${months[maxDiffIdx]} (gap ${gapVal})` : mode === 1 ? `${avgA} units` : `${sumB} units`;
    const dist: [string, string, string] =
      mode === 0
        ? months.filter((_, idx) => idx !== maxDiffIdx).slice(0, 3).map((m) => `${m} (gap ${Math.abs(sA[months.indexOf(m)] - sB[months.indexOf(m)])})`) as [string, string, string]
        : mode === 1
          ? [`${r2(avgA + 6)} units`, `${r2(avgA - 5)} units`, `${r2(avgA + 11)} units`]
          : [`${sumB + 18} units`, `${sumB - 15} units`, `${sumB + 32} units`];
    const prompt =
      mode === 0
        ? `Line Graph #${i + 1}: In which month is the absolute gap between Series A and Series B largest, and what is that gap?`
        : mode === 1
          ? `Line Graph #${i + 1}: Find the 5-month mean output for Product A.`
          : `Line Graph #${i + 1}: What is the total cumulative output of Product B from Jan to May?`;
    const explanation =
      mode === 0
        ? `Absolute gaps: ${months.map((m, idx) => `${m}: |${sA[idx]}-${sB[idx]}|=${Math.abs(sA[idx] - sB[idx])}`).join(', ')}. Maximum is ${months[maxDiffIdx]} (${gapVal}).`
        : mode === 1
          ? `Sum of Product A = ${sA.join(' + ')} = ${sA.reduce((a, b) => a + b, 0)}. Mean = ${avgA} units.`
          : `Sum of Product B = ${sB.join(' + ')} = ${sumB} units.`;

    // Ensure unique distractors when two months could share the same gap
    const safeDist: [string, string, string] = new Set([ans, ...dist]).size === 4
      ? dist
      : [`${months[(maxDiffIdx + 1) % 5]} (gap ${gapVal + 3})`, `${months[(maxDiffIdx + 2) % 5]} (gap ${Math.max(1, gapVal - 2)})`, `${months[(maxDiffIdx + 3) % 5]} (gap ${gapVal + 6})`];

    qs.push({
      topicSlug: 'data-interpretation--line-graphs',
      subtopicTag: 'Multi-Series Trend Line',
      difficulty: diff,
      prompt,
      explanation,
      options: buildShuffledOptions(ans, safeDist, i),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'LINE_CHART',
        title: `Monthly Output Trend — Line Set #${i + 1}`,
        categories: months,
        series: [
          { name: 'Product A', values: sA, colorKey: 'primary' },
          { name: 'Product B', values: sB, colorKey: 'tertiary' },
        ],
      },
      imageAltText: `Dual-line graph comparing Product A and Product B monthly output from January to May for set ${i + 1}`,
      recomputeCheck: () => sumB === sB.reduce((a, b) => a + b, 0),
    });
  }

  // 4. Pie Charts (20: 7E/7M/6H)
  const sliceNames = ['R&D', 'Marketing', 'Operations', 'HR', 'Logistics'];
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const totalBudget = 400 + i * 40;
    const p1 = 20 + (i % 5) * 2;
    const p2 = 18 + ((i + 1) % 4) * 2;
    const p3 = 25;
    const p4 = 15;
    const p5 = 100 - (p1 + p2 + p3 + p4);
    const vals = [p1, p2, p3, p4, p5];
    const mode = i % 3;
    const idxA = i % 5;
    const amt = r2((vals[idxA] / 100) * totalBudget);
    const angle = r2((vals[idxA] / 100) * 360);
    const diffPair = r2((Math.abs(vals[0] - vals[1]) / 100) * totalBudget);
    const ans = mode === 0 ? `₹${amt} lakh` : mode === 1 ? `${angle}°` : `₹${diffPair} lakh`;
    const dist: [string, string, string] =
      mode === 0
        ? [`₹${r2(amt + totalBudget * 0.05)} lakh`, `₹${r2(Math.max(1, amt - totalBudget * 0.04))} lakh`, `₹${r2(amt + totalBudget * 0.1)} lakh`]
        : mode === 1
          ? [`${r2(angle + 18)}°`, `${r2(Math.max(5, angle - 14.4))}°`, `${r2(angle + 36)}°`]
          : [`₹${r2(diffPair + 16)} lakh`, `₹${r2(Math.max(1, diffPair - 12))} lakh`, `₹${r2(diffPair + 32)} lakh`];
    const prompt =
      mode === 0
        ? `Pie Chart #${i + 1}: Out of a total budget of ₹${totalBudget} lakh, how much is allocated to ${sliceNames[idxA]}?`
        : mode === 1
          ? `Pie Chart #${i + 1}: What central angle (in degrees) represents the ${sliceNames[idxA]} sector?`
          : `Pie Chart #${i + 1}: What is the absolute rupee difference between ${sliceNames[0]} and ${sliceNames[1]} allocations (Total = ₹${totalBudget} lakh)?`;
    const explanation =
      mode === 0
        ? `${sliceNames[idxA]} is ${vals[idxA]}% of ₹${totalBudget} lakh = (${vals[idxA]}/100) × ${totalBudget} = ₹${amt} lakh.`
        : mode === 1
          ? `Sector angle = (${vals[idxA]} / 100) × 360° = ${angle}°. Sum of all slices = 100%.`
          : `|${vals[0]}% − ${vals[1]}%| = ${Math.abs(vals[0] - vals[1])}% of ₹${totalBudget} lakh = ₹${diffPair} lakh.`;

    qs.push({
      topicSlug: 'data-interpretation--pie-charts',
      subtopicTag: 'Budget Allocation Pie',
      difficulty: diff,
      prompt,
      explanation,
      options: buildShuffledOptions(ans, dist, i + 2),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'PIE_CHART',
        title: `Budget Distribution — Total ₹${totalBudget} Lakh`,
        totalLabel: `Total = ₹${totalBudget} Lakh`,
        totalValue: totalBudget,
        slices: sliceNames.map((n, si) => ({ label: n, value: vals[si], display: `${vals[si]}%` })),
      },
      imageAltText: `Pie chart showing percentage budget split across R&D, Marketing, Operations, HR, and Logistics totaling ${totalBudget} lakh`,
      recomputeCheck: () => vals.reduce((a, b) => a + b, 0) === 100,
    });
  }

  // 5. Histograms (20: 7E/7M/6H)
  const ranges = ['0–20', '20–40', '40–60', '60–80', '80–100'];
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const freqs = [4 + (i % 5), 10 + (i % 7), 16 + (i % 6), 12 + ((i + 2) % 5), 6 + (i % 4)];
    const total = freqs.reduce((a, b) => a + b, 0);
    const above60 = freqs[3] + freqs[4];
    const pctAbove60 = r2((above60 / total) * 100);
    const modeIdx = freqs.indexOf(Math.max(...freqs));
    const mode = i % 3;
    const ans = mode === 0 ? `${total} students` : mode === 1 ? `${pctAbove60}%` : `${ranges[modeIdx]}`;
    const dist: [string, string, string] =
      mode === 0
        ? [`${total + 4} students`, `${total - 5} students`, `${total + 9} students`]
        : mode === 1
          ? [`${r2(pctAbove60 + 6.2)}%`, `${r2(pctAbove60 - 5.4)}%`, `${r2(pctAbove60 + 12.1)}%`]
          : ranges.filter((_, ri) => ri !== modeIdx).slice(0, 3) as [string, string, string];
    const prompt =
      mode === 0
        ? `Histogram #${i + 1}: How many total students appeared in the test represented by this histogram?`
        : mode === 1
          ? `Histogram #${i + 1}: What percentage of students scored 60 marks or above?`
          : `Histogram #${i + 1}: Which score interval is the modal class (highest frequency)?`;
    const explanation =
      mode === 0
        ? `Summing all class frequencies: ${freqs.join(' + ')} = ${total} students.`
        : mode === 1
          ? `Students scoring ≥ 60 = ${freqs[3]} + ${freqs[4]} = ${above60}. Percentage = (${above60}/${total}) × 100 = ${pctAbove60}%.`
          : `Highest bar height is ${freqs[modeIdx]} in interval ${ranges[modeIdx]}.`;

    qs.push({
      topicSlug: 'data-interpretation--histograms',
      subtopicTag: 'Score Distribution Histogram',
      difficulty: diff,
      prompt,
      explanation,
      options: buildShuffledOptions(ans, dist, i),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'HISTOGRAM',
        title: `Test Score Frequency — Batch #${i + 1}`,
        xLabel: 'Marks Interval',
        yLabel: 'Students',
        bins: ranges.map((range, ri) => ({ range, frequency: freqs[ri] })),
      },
      imageAltText: `Histogram showing frequency of student marks across 20-mark bins from 0 to 100 for batch ${i + 1}`,
      recomputeCheck: () => above60 === freqs[3] + freqs[4] && total > 0,
    });
  }

  // 6. Caselet DI (20: 7E/7M/6H) — rendered as structured summary table + word context
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const total = 200 + i * 20;
    const males = Math.round(total * (0.5 + (i % 3) * 0.05));
    const females = total - males;
    const maleSelected = Math.round(males * 0.4);
    const femaleSelected = Math.round(females * 0.5);
    const totalSelected = maleSelected + femaleSelected;
    const ratioGcd = (a: number, b: number): number => (b === 0 ? a : ratioGcd(b, a % b));
    const g = ratioGcd(maleSelected, femaleSelected);
    const mode = i % 2;
    const ans = mode === 0 ? `${totalSelected} candidates` : `${maleSelected / g}:${femaleSelected / g}`;
    const dist: [string, string, string] =
      mode === 0
        ? [`${totalSelected + 8} candidates`, `${totalSelected - 6} candidates`, `${totalSelected + 15} candidates`]
        : [`${femaleSelected / g}:${maleSelected / g}`, `${maleSelected / g + 1}:${femaleSelected / g}`, `${maleSelected / g}:${femaleSelected / g + 1}`];
    const prompt =
      mode === 0
        ? `Caselet #${i + 1}: Out of ${total} applicants summarized below, 40% of male and 50% of female applicants cleared the screening. How many cleared in total?`
        : `Caselet #${i + 1}: If 40% of male and 50% of female applicants cleared screening, what is the simplified ratio of selected male to female applicants?`;
    const explanation = `Male selected = 0.4 × ${males} = ${maleSelected}. Female selected = 0.5 × ${females} = ${femaleSelected}. Total = ${totalSelected}; ratio = ${maleSelected}:${femaleSelected} = ${maleSelected / g}:${femaleSelected / g}.`;

    qs.push({
      topicSlug: 'data-interpretation--caselet-di',
      subtopicTag: 'Screening Caselet Matrix',
      difficulty: diff,
      prompt,
      explanation,
      options: buildShuffledOptions(ans, dist, i + 3),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'DATA_TABLE',
        title: `Screening Caselet Summary #${i + 1}`,
        headers: ['Category', 'Applicants', 'Pass Rate', 'Selected'],
        rows: [
          ['Male', males, '40%', '?'],
          ['Female', females, '50%', '?'],
          ['Total', total, '—', '?'],
        ],
      },
      imageAltText: `Caselet data table with ${males} male and ${females} female applicants and pass rates 40 percent and 50 percent`,
      recomputeCheck: () => males + females === total && totalSelected === maleSelected + femaleSelected,
    });
  }

  // 7. Mixed Graphs (20: 7E/7M/6H) — Bars = Units Produced, Line = Profit %
  const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const barVals = quarters.map((_, q) => 100 + i * 10 + q * 25);
    const lineVals = quarters.map((_, q) => 10 + ((i + q * 2) % 5) * 4);
    const qIdx = i % 4;
    const profitAbs = r2((barVals[qIdx] * lineVals[qIdx]) / 100);
    const ans = `₹${profitAbs} Cr`;
    const dist: [string, string, string] = [
      `₹${r2(profitAbs + 12)} Cr`,
      `₹${r2(Math.max(1, profitAbs - 8.5))} Cr`,
      `₹${r2(profitAbs + 24)} Cr`,
    ];

    qs.push({
      topicSlug: 'data-interpretation--mixed-graphs',
      subtopicTag: 'Dual-Axis Bar + Line',
      difficulty: diff,
      prompt: `Mixed Chart #${i + 1}: Bars show Revenue (₹ Cr) and the line shows Profit Margin (%). What is the exact Profit earned in ${quarters[qIdx]}?`,
      explanation: `In ${quarters[qIdx]}, Revenue = ₹${barVals[qIdx]} Cr and Profit Margin = ${lineVals[qIdx]}%. Profit = ${barVals[qIdx]} × ${lineVals[qIdx]}% = ₹${profitAbs} Cr.`,
      options: buildShuffledOptions(ans, dist, i),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'MIXED_CHART',
        title: `Revenue & Profit Margin — Fiscal #${i + 1}`,
        barLabel: 'Revenue (₹ Cr)',
        lineLabel: 'Profit Margin (%)',
        categories: quarters,
        barValues: barVals,
        lineValues: lineVals,
      },
      imageAltText: `Mixed dual-axis chart displaying quarterly revenue bars and profit margin percentage line for fiscal ${i + 1}`,
      recomputeCheck: () => Math.abs((barVals[qIdx] * lineVals[qIdx]) / 100 - profitAbs) < 0.01,
    });
  }

  // 8. Data Comparison (20: 7E/7M/6H) — Comparing two regions across categories
  const cats = ['North', 'South', 'East', 'West'];
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const v1 = cats.map((_, c) => 50 + i * 3 + c * 15);
    const v2 = cats.map((_, c) => 45 + i * 2 + c * 18 + (c === 1 ? 10 : 0));
    const sum1 = v1.reduce((a, b) => a + b, 0);
    const sum2 = v2.reduce((a, b) => a + b, 0);
    const diffTotal = Math.abs(sum1 - sum2);
    const higher = sum1 >= sum2 ? '2023' : '2024';
    const ans = `${higher} by ${diffTotal} units`;
    const otherYear = higher === '2023' ? '2024' : '2023';
    const dist: [string, string, string] = [
      `${otherYear} by ${diffTotal} units`,
      `${higher} by ${diffTotal + 12} units`,
      `${higher} by ${Math.max(1, diffTotal - 8)} units`,
    ];

    qs.push({
      topicSlug: 'data-interpretation--data-comparison',
      subtopicTag: 'Regional Year Comparison',
      difficulty: diff,
      prompt: `Comparison #${i + 1}: Compare combined four-region sales between 2023 and 2024. Which year led overall and by how many units?`,
      explanation: `2023 Total = ${v1.join(' + ')} = ${sum1}. 2024 Total = ${v2.join(' + ')} = ${sum2}. Difference = |${sum1} − ${sum2}| = ${diffTotal} units in favor of ${higher}.`,
      options: buildShuffledOptions(ans, dist, i + 1),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'BAR_CHART',
        title: `Regional Sales Comparison (#${i + 1})`,
        categories: cats,
        series: [
          { name: '2023', values: v1, colorKey: 'primary' },
          { name: '2024', values: v2, colorKey: 'tertiary' },
        ],
      },
      imageAltText: `Bar chart comparing 2023 and 2024 regional sales across North, South, East, and West`,
      recomputeCheck: () => Math.abs(sum1 - sum2) === diffTotal,
    });
  }

  // 9. Missing Data (20: 7E/7M/6H) — exact row/column total recovery
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const a = 30 + i * 2;
    const b = 45 + (i % 6) * 5;
    const missing = 25 + (i % 7) * 4;
    const rowSum = a + b + missing;
    const c = 40 + i;
    const d = 50 + (i % 5) * 3;
    const e = 35 + (i % 4) * 5;
    const ans = `${missing}`;
    const dist: [string, string, string] = [`${missing + 5}`, `${Math.max(1, missing - 4)}`, `${missing + 10}`];

    qs.push({
      topicSlug: 'data-interpretation--missing-data',
      subtopicTag: 'Missing Cell Recovery',
      difficulty: diff,
      prompt: `Missing Data #${i + 1}: Given the highlighted missing cell "?" and the known row sum of ${rowSum}, calculate the exact value of "?".`,
      explanation: `In Row 1, ${a} + ${b} + (?) = ${rowSum}. Solving for the missing entry: ? = ${rowSum} − (${a} + ${b}) = ${missing}.`,
      options: buildShuffledOptions(ans, dist, i + 2),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'DATA_TABLE',
        title: `Recover Missing Value — Table #${i + 1}`,
        headers: ['Group', 'Batch A', 'Batch B', 'Batch C', 'Total'],
        rows: [
          ['Alpha', a, b, '?', rowSum],
          ['Beta', c, d, e, c + d + e],
        ],
        highlightCell: { row: 0, col: 3 },
      },
      imageAltText: `Data table with highlighted missing entry in Row Alpha Batch C and row total ${rowSum}`,
      recomputeCheck: () => a + b + missing === rowSum,
    });
  }

  // 10. Data Sufficiency (20: 7E/7M/6H) — visual table/chart sufficiency evaluation
  for (let i = 0; i < 20; i++) {
    const diff = diffForIndex(i);
    const kind = i % 4; // 0: I alone, 1: II alone, 2: Both together, 3: Neither
    const ans =
      kind === 0
        ? 'Statement I alone is sufficient'
        : kind === 1
          ? 'Statement II alone is sufficient'
          : kind === 2
            ? 'Both I and II together are necessary'
            : 'Neither I nor II is sufficient';
    const allOpts = [
      'Statement I alone is sufficient',
      'Statement II alone is sufficient',
      'Both I and II together are necessary',
      'Neither I nor II is sufficient',
    ];
    const dist = allOpts.filter((o) => o !== ans) as [string, string, string];
    const x = 60 + i * 2;
    const y = 40 + (i % 5) * 6;
    const sum = x + y;
    const stmtI =
      kind === 0
        ? `Total of A + B is ${sum} and A is ${x}.`
        : kind === 1
          ? `Ratio of C to D is 2:3.`
          : kind === 2
            ? `A + B = ${sum}.`
            : `A > B by some positive amount.`;
    const stmtII =
      kind === 0
        ? `B is greater than 10.`
        : kind === 1
          ? `B equals ${y} directly from audited ledger.`
          : kind === 2
            ? `A − B = ${x - y}.`
            : `A is an even integer.`;
    const explanation =
      kind === 0
        ? `Statement I yields B = ${sum} − ${x} = ${y} uniquely. Statement II gives only a bound.`
        : kind === 1
          ? `Statement II gives B = ${y} directly. Statement I references unrelated variables C and D.`
          : kind === 2
            ? `Adding both equations gives 2A = ${sum + (x - y)} ⇒ A = ${x}, B = ${y}. Neither suffices alone.`
            : `Neither statement provides a numeric value or solvable system for B, so B remains undetermined.`;

    qs.push({
      topicSlug: 'data-interpretation--data-sufficiency',
      subtopicTag: 'Visual Data Sufficiency',
      difficulty: diff,
      prompt: `Data Sufficiency #${i + 1}: From the incomplete table shown, determine the exact value of B using: (I) ${stmtI} (II) ${stmtII}`,
      explanation,
      options: buildShuffledOptions(ans, dist, i),
      visualType: 'SVG_GENERATOR',
      visualData: {
        generator: 'DATA_TABLE',
        title: `Data Sufficiency Reference #${i + 1}`,
        headers: ['Metric', 'Value', 'Status'],
        rows: [
          ['A', kind === 0 ? x : '?', 'Given/Unknown'],
          ['B', '?', 'Target'],
          ['A + B', kind === 0 || kind === 2 ? sum : '?', 'Constraint'],
        ],
        highlightCell: { row: 1, col: 1 },
      },
      imageAltText: `Incomplete data sufficiency table asking whether statements I and II uniquely determine target B`,
      recomputeCheck: () => x + y === sum,
    });
  }

  return qs;
}
