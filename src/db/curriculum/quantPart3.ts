import {
  makeMcq,
  round2,
  type CurriculumQuestionSeed,
  type TopicCurriculumContent,
} from './types.ts';

function buildPartnershipQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): Equal duration investments & simple time-weighted splits
  const simplePairs = [
    { a: 12000, b: 18000, profit: 7500 },
    { a: 15000, b: 25000, profit: 8000 },
    { a: 20000, b: 30000, profit: 10000 },
    { a: 18000, b: 27000, profit: 9000 },
    { a: 24000, b: 36000, profit: 12500 },
  ];
  simplePairs.forEach((p, idx) => {
    const shareB = Math.round((p.profit * p.b) / (p.a + p.b));
    qs.push(
      makeMcq(
        'EASY',
        'Equal-Duration Investment Split',
        `A and B invest Rs. ${p.a} and Rs. ${p.b} respectively for 1 year in a startup. If total profit is Rs. ${p.profit}, what is B's share?`,
        `Rs. ${shareB}`,
        [`Rs. ${shareB - 500}`, `Rs. ${shareB + 500}`, `Rs. ${p.profit - shareB}`],
        `Profit shares match investment ratio ${p.a}:${p.b}. B's share = ${p.profit} × ${p.b}/(${p.a + p.b}) = Rs. ${shareB}.`,
        idx,
      ),
    );
  });

  const threeWay = [
    { a: 10000, b: 20000, c: 30000, profit: 12000 },
    { a: 15000, b: 20000, c: 25000, profit: 18000 },
    { a: 12000, b: 16000, c: 20000, profit: 14400 },
    { a: 8000, b: 12000, c: 16000, profit: 9000 },
    { a: 14000, b: 21000, c: 35000, profit: 20000 },
  ];
  threeWay.forEach((t, idx) => {
    const shareC = Math.round((t.profit * t.c) / (t.a + t.b + t.c));
    qs.push(
      makeMcq(
        'EASY',
        'Three-Partner Ratio Split',
        `Three founders P, Q, and R invest Rs. ${t.a}, Rs. ${t.b}, and Rs. ${t.c} for equal time. Out of Rs. ${t.profit} profit, how much does R receive?`,
        `Rs. ${shareC}`,
        [`Rs. ${shareC - 600}`, `Rs. ${shareC + 800}`, `Rs. ${Math.round((t.profit * t.a) / (t.a + t.b + t.c))}`],
        `Ratio P:Q:R = ${t.a}:${t.b}:${t.c}. R gets ${t.profit} × ${t.c}/${t.a + t.b + t.c} = Rs. ${shareC}.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): Compound partnership (Capital × Time)
  const timeCases = [
    { a: 10000, ta: 12, b: 15000, tb: 8, profit: 8000 },
    { a: 12000, ta: 9, b: 18000, tb: 6, profit: 10000 },
    { a: 20000, ta: 12, b: 30000, tb: 4, profit: 9000 },
    { a: 16000, ta: 10, b: 24000, tb: 5, profit: 14000 },
    { a: 25000, ta: 12, b: 40000, tb: 6, profit: 18000 },
  ];
  timeCases.forEach((c, idx) => {
    const wA = c.a * c.ta;
    const wB = c.b * c.tb;
    const shareA = Math.round((c.profit * wA) / (wA + wB));
    qs.push(
      makeMcq(
        'MEDIUM',
        'Compound Partnership (Capital × Time)',
        `A invests Rs. ${c.a} for ${c.ta} months and B invests Rs. ${c.b} for ${c.tb} months. If total annual profit is Rs. ${c.profit}, what is A's share?`,
        `Rs. ${shareA}`,
        [`Rs. ${shareA - 500}`, `Rs. ${shareA + 600}`, `Rs. ${shareA + 1200}`],
        `Capital×Time: A = ${wA}, B = ${wB}. A's share = ${c.profit} × ${wA}/${wA + wB} = Rs. ${shareA}.`,
        idx,
      ),
    );
  });

  const joinCases = [
    { a: 24000, b: 36000, joinMonth: 4, profit: 16000 },
    { a: 30000, b: 45000, joinMonth: 6, profit: 21000 },
    { a: 40000, b: 60000, joinMonth: 3, profit: 26000 },
    { a: 18000, b: 24000, joinMonth: 4, profit: 17000 },
    { a: 36000, b: 48000, joinMonth: 6, profit: 28000 },
  ];
  joinCases.forEach((j, idx) => {
    const wA = j.a * 12;
    const wB = j.b * (12 - j.joinMonth);
    const shareB = Math.round((j.profit * wB) / (wA + wB));
    qs.push(
      makeMcq(
        'MEDIUM',
        'Mid-Year Partner Entry',
        `A starts a firm with Rs. ${j.a}. After ${j.joinMonth} months, B joins with Rs. ${j.b}. At year-end profit is Rs. ${j.profit}. Find B's share.`,
        `Rs. ${shareB}`,
        [`Rs. ${shareB - 400}`, `Rs. ${shareB + 500}`, `Rs. ${j.profit - shareB === shareB ? shareB + 1200 : j.profit - shareB}`],
        `A works 12 months (${wA}), B works ${12 - j.joinMonth} months (${wB}). B gets ${j.profit} × ${wB}/${wA + wB} = Rs. ${shareB}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): Capital withdrawal/addition mid-year & sleeping vs working partner commission
  const workingCases = [
    { a: 40000, b: 60000, salaryPct: 20, profit: 25000 },
    { a: 30000, b: 50000, salaryPct: 10, profit: 40000 },
    { a: 50000, b: 75000, salaryPct: 25, profit: 32000 },
    { a: 20000, b: 30000, salaryPct: 15, profit: 20000 },
    { a: 45000, b: 55000, salaryPct: 20, profit: 50000 },
  ];
  workingCases.forEach((w, idx) => {
    const mgmtFee = (w.profit * w.salaryPct) / 100;
    const rem = w.profit - mgmtFee;
    const aTotal = Math.round(mgmtFee + (rem * w.a) / (w.a + w.b));
    qs.push(
      makeMcq(
        'HARD',
        'Working vs Sleeping Partner',
        `A (working partner) and B (sleeping partner) invest Rs. ${w.a} and Rs. ${w.b} for 1 year. A receives ${w.salaryPct}% of total profit as management fee and the rest is shared in capital ratio. Out of Rs. ${w.profit}, what is A's total share?`,
        `Rs. ${aTotal}`,
        [`Rs. ${aTotal - 1000}`, `Rs. ${aTotal + 1000}`, `Rs. ${Math.round((w.profit * w.a) / (w.a + w.b))}`],
        `Management fee = Rs. ${mgmtFee}. Remaining Rs. ${rem} split ${w.a}:${w.b} gives A Rs. ${aTotal - mgmtFee} more -> total Rs. ${aTotal}.`,
        idx,
      ),
    );
  });

  const midChangeCases = [
    { aInit: 20000, aDelta: 10000, bInit: 30000, bDelta: -10000, m: 6, profit: 15000 },
    { aInit: 30000, aDelta: 15000, bInit: 45000, bDelta: -15000, m: 4, profit: 24000 },
    { aInit: 24000, aDelta: 12000, bInit: 36000, bDelta: -6000, m: 6, profit: 19000 },
    { aInit: 40000, aDelta: -10000, bInit: 30000, bDelta: 20000, m: 6, profit: 22500 },
    { aInit: 15000, aDelta: 15000, bInit: 30000, bDelta: -10000, m: 6, profit: 14500 },
  ];
  midChangeCases.forEach((mc, idx) => {
    const wA = mc.aInit * mc.m + (mc.aInit + mc.aDelta) * (12 - mc.m);
    const wB = mc.bInit * mc.m + (mc.bInit + mc.bDelta) * (12 - mc.m);
    const shareA = Math.round((mc.profit * wA) / (wA + wB));
    qs.push(
      makeMcq(
        'HARD',
        'Dynamic Capital Adjustments',
        `A invests Rs. ${mc.aInit} and B invests Rs. ${mc.bInit}. After ${mc.m} months, A adjusts capital by ${mc.aDelta >= 0 ? `+Rs. ${mc.aDelta}` : `-Rs. ${Math.abs(mc.aDelta)}`} and B by ${mc.bDelta >= 0 ? `+Rs. ${mc.bDelta}` : `-Rs. ${Math.abs(mc.bDelta)}`}. Out of Rs. ${mc.profit} year-end profit, find A's share.`,
        `Rs. ${shareA}`,
        [`Rs. ${shareA - 500}`, `Rs. ${shareA + 750}`, `Rs. ${mc.profit - shareA === shareA ? shareA + 1500 : mc.profit - shareA}`],
        `Weighted capital: A = ${wA}, B = ${wB}. A's share = ${mc.profit} × ${wA}/${wA + wB} = Rs. ${shareA}.`,
        idx + 5,
      ),
    );
  });

  return qs;
}

function buildAverageQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): arithmetic average & consecutive integers
  const avgSets = [
    { nums: [18, 24, 30, 36, 42], ans: 30 },
    { nums: [12, 16, 22, 26, 34], ans: 22 },
    { nums: [45, 55, 65, 75, 85], ans: 65 },
    { nums: [19, 23, 27, 31, 35], ans: 27 },
    { nums: [32, 38, 44, 50, 56], ans: 44 },
  ];
  avgSets.forEach((s, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Arithmetic Mean',
        `Find the average of the scores: ${s.nums.join(', ')}.`,
        `${s.ans}`,
        [`${s.ans - 2}`, `${s.ans + 3}`, `${s.ans + 5}`],
        `Sum = ${s.nums.reduce((a, b) => a + b, 0)}, divided by 5 = ${s.ans}.`,
        idx,
      ),
    );
  });

  const consecCases = [
    { count: 5, avg: 23, largest: 27 },
    { count: 7, avg: 34, largest: 40 },
    { count: 5, avg: 48, largest: 52 },
    { count: 7, avg: 19, largest: 25 },
    { count: 9, avg: 41, largest: 49 },
  ];
  consecCases.forEach((c, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Consecutive Integer Means',
        `The average of ${c.count} consecutive even/odd integers spaced by 2 is ${c.avg}. What is the largest integer?`,
        `${c.largest}`,
        [`${c.largest - 2}`, `${c.largest + 2}`, `${c.avg + 2 === c.largest - 2 ? c.largest + 4 : c.avg + 2}`],
        `In a symmetric arithmetic sequence, the middle term equals the mean (${c.avg}); step forward ${(c.count - 1) / 2}×2 to get ${c.largest}.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): replacement & inclusion/exclusion
  const replaceCases = [
    { n: 8, inc: 2.5, oldVal: 60, newVal: 80 },
    { n: 10, inc: 1.5, oldVal: 50, newVal: 65 },
    { n: 12, inc: 2, oldVal: 54, newVal: 78 },
    { n: 6, inc: 3, oldVal: 42, newVal: 60 },
    { n: 15, inc: 1.2, oldVal: 48, newVal: 66 },
  ];
  replaceCases.forEach((r, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Replacement Method',
        `The average weight of ${r.n} students increases by ${r.inc} kg when a student weighing ${r.oldVal} kg is replaced by a newcomer. What is the newcomer's weight?`,
        `${r.newVal} kg`,
        [`${r.newVal - 4} kg`, `${r.newVal + 3} kg`, `${r.newVal - 8} kg`],
        `New weight = Old weight + (n × increase) = ${r.oldVal} + (${r.n} × ${r.inc}) = ${r.newVal} kg.`,
        idx,
      ),
    );
  });

  const joinAvg = [
    { n: 20, oldAvg: 65, newAvg: 66, newcomer: 86 },
    { n: 14, oldAvg: 72, newAvg: 74, newcomer: 102 },
    { n: 19, oldAvg: 50, newAvg: 52, newcomer: 90 },
    { n: 24, oldAvg: 40, newAvg: 41, newcomer: 65 },
    { n: 11, oldAvg: 36, newAvg: 38, newcomer: 60 },
  ];
  joinAvg.forEach((j, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Adding an Observation',
        `The average marks of ${j.n} students is ${j.oldAvg}. When the topper's score is included, the average rises to ${j.newAvg}. What did the topper score?`,
        `${j.newcomer}`,
        [`${j.newcomer - 4}`, `${j.newcomer + 4}`, `${j.newAvg + j.n === j.newcomer ? j.newcomer + 8 : j.newAvg + j.n}`],
        `Newcomer = ${j.newAvg} + ${j.n} × (${j.newAvg} - ${j.oldAvg}) = ${j.newcomer}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): batting averages, misread entries, weighted groups
  const misreadCases = [
    { n: 20, repAvg: 65, wrong: 45, right: 85, actual: 67 },
    { n: 25, repAvg: 72, wrong: 38, right: 88, actual: 74 },
    { n: 40, repAvg: 58, wrong: 62, right: 22, actual: 57 },
    { n: 30, repAvg: 64, wrong: 91, right: 31, actual: 62 },
    { n: 16, repAvg: 70, wrong: 54, right: 86, actual: 72 },
  ];
  misreadCases.forEach((m, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Error Correction in Means',
        `The average score of ${m.n} candidates was calculated as ${m.repAvg}. Later it was found one score was misread as ${m.wrong} instead of ${m.right}. What is the true average?`,
        `${m.actual}`,
        [`${m.actual - 1}`, `${m.actual + 1}`, `${m.actual + 2}`],
        `True avg = ${m.repAvg} + (${m.right} - ${m.wrong}) / ${m.n} = ${m.actual}.`,
        idx,
      ),
    );
  });

  const battingCases = [
    { innings: 11, runLast: 90, rise: 5, newAvg: 40 },
    { innings: 15, runLast: 110, rise: 4, newAvg: 54 },
    { innings: 12, runLast: 96, rise: 3, newAvg: 63 },
    { innings: 17, runLast: 87, rise: 3, newAvg: 39 },
    { innings: 19, runLast: 100, rise: 4, newAvg: 28 },
  ];
  battingCases.forEach((b, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Batting Average Innings',
        `A batter scores ${b.runLast} runs in the ${b.innings}th innings, increasing their career average by ${b.rise} runs. What is the new average after ${b.innings} innings?`,
        `${b.newAvg}`,
        [`${b.newAvg - b.rise}`, `${b.newAvg + 3}`, `${b.newAvg - 6}`],
        `Old avg × ${b.innings - 1} + ${b.runLast} = (Old avg + ${b.rise}) × ${b.innings} => Old avg = ${b.newAvg - b.rise}, New avg = ${b.newAvg}.`,
        idx + 5,
      ),
    );
  });

  return qs;
}

function buildAgesQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): current ratio + sum/difference
  const sumRatios = [
    { r1: 3, r2: 4, sum: 42 },
    { r1: 4, r2: 5, sum: 54 },
    { r1: 2, r2: 3, sum: 45 },
    { r1: 5, r2: 7, sum: 48 },
    { r1: 3, r2: 5, sum: 64 },
  ];
  sumRatios.forEach((sr, idx) => {
    const unit = sr.sum / (sr.r1 + sr.r2);
    const elder = sr.r2 * unit;
    qs.push(
      makeMcq(
        'EASY',
        'Present Ratio & Sum',
        `The present ages of A and B are in the ratio ${sr.r1}:${sr.r2} and their sum is ${sr.sum} years. How old is B?`,
        `${elder} years`,
        [`${sr.r1 * unit} years`, `${elder + 4} years`, `${elder - 3} years`],
        `1 part = ${sr.sum}/(${sr.r1 + sr.r2}) = ${unit}. B's age = ${sr.r2} × ${unit} = ${elder} years.`,
        idx,
      ),
    );
  });

  const diffRatios = [
    { r1: 5, r2: 3, diff: 12 },
    { r1: 7, r2: 4, diff: 18 },
    { r1: 9, r2: 5, diff: 20 },
    { r1: 6, r2: 5, diff: 7 },
    { r1: 8, r2: 5, diff: 15 },
  ];
  diffRatios.forEach((dr, idx) => {
    const unit = dr.diff / (dr.r1 - dr.r2);
    const younger = dr.r2 * unit;
    qs.push(
      makeMcq(
        'EASY',
        'Constant Age Difference',
        `The ratio of ages of P and Q is ${dr.r1}:${dr.r2}, and P is ${dr.diff} years older than Q. Find Q's present age.`,
        `${younger} years`,
        [`${dr.r1 * unit} years`, `${younger + 3} years`, `${younger - 2} years`],
        `${dr.r1 - dr.r2} parts = ${dr.diff} => 1 part = ${unit}. Q = ${dr.r2} × ${unit} = ${younger} years.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): future/past shifted ratios
  const shiftCases = [
    { a: 18, b: 24, t: 6, ra: 4, rb: 5 },
    { a: 20, b: 30, t: 10, ra: 3, rb: 4 },
    { a: 15, b: 25, t: 5, ra: 2, rb: 3 },
    { a: 24, b: 36, t: 12, ra: 3, rb: 4 },
    { a: 14, b: 21, t: 7, ra: 3, rb: 4 },
  ];
  shiftCases.forEach((s, idx) => {
    const currSum = s.a + s.b;
    qs.push(
      makeMcq(
        'MEDIUM',
        'Future & Past Age Shifts',
        `Presently the sum of A and B's ages is ${currSum} years. After ${s.t} years, their ages will be in the ratio ${s.ra}:${s.rb}. What is A's present age?`,
        `${s.a} years`,
        [`${s.b} years`, `${s.a + 3} years`, `${s.a - 2} years`],
        `After ${s.t} yrs, sum = ${currSum} + ${2 * s.t} = ${currSum + 2 * s.t}. Splitting ${s.ra}:${s.rb} gives ${s.a + s.t}, so present A = ${s.a}.`,
        idx,
      ),
    );
  });

  const parentCases = [
    { child: 12, father: 36, yearsAgo: 6, mult: 5 },
    { child: 14, father: 42, yearsAgo: 7, mult: 5 },
    { child: 15, father: 45, yearsAgo: 5, mult: 4 },
    { child: 16, father: 40, yearsAgo: 4, mult: 3 },
    { child: 18, father: 48, yearsAgo: 3, mult: 3 },
  ];
  parentCases.forEach((p, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Parent-Child Age Equations',
        `Currently a father is ${p.father / p.child === 3 ? '3 times' : `${round2(p.father / p.child)} times`} as old as his child. ${p.yearsAgo} years ago, the father was ${p.mult} times as old as the child. What is the father's present age?`,
        `${p.father} years`,
        [`${p.father - 4} years`, `${p.father + 6} years`, `${p.father - 8} years`],
        `At ${p.yearsAgo} yrs ago: (${p.father - p.yearsAgo}) = ${p.mult} × (${p.child - p.yearsAgo}). Solving gives child = ${p.child}, father = ${p.father}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): 3-person age systems & marriage/birth average shifts
  const marriageCases = [
    { n: 4, oldAvg: 24, t: 5, newMemberAvg: 24, babyAge: 4, desc: 'newborn joins -> total 5' },
    { n: 3, oldAvg: 27, t: 5, newMemberAvg: 25, babyAge: 5, desc: 'baby makes 4 members' },
  ];
  // Let's generate 5 clean family-average age questions and 5 multi-era ratio questions
  const familyQuestions = [
    { prevN: 3, prevT: 5, prevAvg: 17, currN: 4, currAvg: 17, ans: 2, exp: '3 members 5 yrs ago sum=51 -> today sum=66. 4 members today sum=68 -> child=2.' },
    { prevN: 4, prevT: 4, prevAvg: 20, currN: 5, currAvg: 20, ans: 4, exp: '4 members 4 yrs ago sum=80 -> today sum=96. 5 members today sum=100 -> baby=4.' },
    { prevN: 3, prevT: 6, prevAvg: 22, currN: 4, currAvg: 22, ans: 4, exp: '3 members 6 yrs ago sum=66 -> today sum=84. 4 members today sum=88 -> baby=4.' },
    { prevN: 5, prevT: 3, prevAvg: 19, currN: 6, currAvg: 19, ans: 4, exp: '5 members 3 yrs ago sum=95 -> today sum=110. 6 members today sum=114 -> baby=4.' },
    { prevN: 4, prevT: 6, prevAvg: 21, currN: 5, currAvg: 22, ans: 2, exp: '4 members 6 yrs ago sum=84 -> today sum=108. 5 members today sum=110 -> baby=2.' },
  ];
  familyQuestions.forEach((f, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Family Average Shift Over Time',
        `${f.prevT} years ago, the average age of a family of ${f.prevN} members was ${f.prevAvg} years. A baby having been born, the average age of the family of ${f.currN} is ${f.currAvg} years today. How old is the baby?`,
        `${f.ans} years`,
        [`${f.ans + 1} years`, `${f.ans + 2} years`, `${f.ans + 3} years`],
        f.exp,
        idx,
      ),
    );
  });
  void marriageCases;

  const twoShiftCases = [
    { a: 16, b: 28, t1: 4, r1a: 1, r1b: 2, t2: 8, r2a: 2, r2b: 3 },
    { a: 14, b: 34, t1: 4, r1a: 1, r1b: 3, t2: 6, r2a: 1, r2b: 2 },
    { a: 18, b: 30, t1: 6, r1a: 1, r1b: 2, t2: 6, r2a: 2, r2b: 3 },
    { a: 22, b: 38, t1: 6, r1a: 1, r1b: 2, t2: 10, r2a: 2, r2b: 3 },
    { a: 25, b: 40, t1: 10, r1a: 1, r1b: 2, t2: 5, r2a: 2, r2b: 3 },
  ];
  twoShiftCases.forEach((ts, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Dual-Timeline Ratio Equations',
        `${ts.t1} years ago, the ratio of A's age to B's age was ${ts.r1a}:${ts.r1b}. After ${ts.t2} years from today, their ratio will be ${ts.r2a}:${ts.r2b}. What is B's present age?`,
        `${ts.b} years`,
        [`${ts.b - 4} years`, `${ts.b + 4} years`, `${ts.a} years`],
        `Gap between timelines is ${ts.t1 + ts.t2} yrs. Checking (${ts.a - ts.t1}:${ts.b - ts.t1} = ${ts.r1a}:${ts.r1b}) and (${ts.a + ts.t2}:${ts.b + ts.t2} = ${ts.r2a}:${ts.r2b}) confirms B = ${ts.b}.`,
        idx + 5,
      ),
    );
  });

  return qs;
}

function buildMixturesQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): weighted average price & simple ratio addition
  const alligPrice = [
    { p1: 40, p2: 60, mix: 48, r1: 3, r2: 2 },
    { p1: 30, p2: 50, mix: 42, r1: 2, r2: 3 },
    { p1: 50, p2: 80, mix: 60, r1: 2, r2: 1 },
    { p1: 24, p2: 36, mix: 32, r1: 1, r2: 2 },
    { p1: 60, p2: 90, mix: 70, r1: 2, r2: 1 },
  ];
  alligPrice.forEach((ap, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Rule of Alligation',
        `In what ratio must rice at Rs. ${ap.p1}/kg be mixed with rice at Rs. ${ap.p2}/kg so that the mixture costs Rs. ${ap.mix}/kg?`,
        `${ap.r1}:${ap.r2}`,
        [`${ap.r2}:${ap.r1}`, `${ap.r1 + 1}:${ap.r2}`, `${ap.r1}:${ap.r2 + 2}`],
        `By Alligation cross: (${ap.p2} - ${ap.mix}) : (${ap.mix} - ${ap.p1}) = ${ap.p2 - ap.mix}:${ap.mix - ap.p1} = ${ap.r1}:${ap.r2}.`,
        idx,
      ),
    );
  });

  const addWater = [
    { total: 40, rM: 3, rW: 1, addW: 10 },
    { total: 60, rM: 4, rW: 1, addW: 12 },
    { total: 45, rM: 7, rW: 2, addW: 5 },
    { total: 50, rM: 3, rW: 2, addW: 10 },
    { total: 70, rM: 5, rW: 2, addW: 10 },
  ];
  addWater.forEach((aw, idx) => {
    const m = (aw.total * aw.rM) / (aw.rM + aw.rW);
    const w = aw.total - m;
    const newW = w + aw.addW;
    const pct = round2((m / (m + newW)) * 100);
    qs.push(
      makeMcq(
        'EASY',
        'Dilution by Adding Water',
        `A ${aw.total}-litre mixture has milk and water in ratio ${aw.rM}:${aw.rW}. If ${aw.addW} litres of water is added, what percentage of the new mixture is milk?`,
        `${pct}%`,
        [`${round2(Number(pct) + 5)}%`, `${round2(Number(pct) - 5)}%`, `${round2((m / aw.total) * 100)}%`],
        `Milk = ${m} L (constant), New total = ${aw.total} + ${aw.addW} = ${m + newW} L. Milk % = ${pct}%.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): milkman profit at CP, concentration blend
  const blendCases = [
    { c1: 20, q1: 30, c2: 50, q2: 20 },
    { c1: 30, q1: 40, c2: 60, q2: 20 },
    { c1: 15, q1: 20, c2: 45, q2: 40 },
    { c1: 25, q1: 30, c2: 75, q2: 20 },
    { c1: 40, q1: 50, c2: 70, q2: 25 },
  ];
  blendCases.forEach((b, idx) => {
    const avg = round2((b.c1 * b.q1 + b.c2 * b.q2) / (b.q1 + b.q2));
    qs.push(
      makeMcq(
        'MEDIUM',
        'Concentration Blending',
        `${b.q1} L of ${b.c1}% acid solution is mixed with ${b.q2} L of ${b.c2}% acid solution. Find the final acid percentage.`,
        `${avg}%`,
        [`${round2(Number(avg) + 4)}%`, `${round2(Number(avg) - 4)}%`, `${round2((b.c1 + b.c2) / 2)}%`],
        `Total acid = (${b.c1}%×${b.q1}) + (${b.c2}%×${b.q2}) divided by ${b.q1 + b.q2} L = ${avg}%.`,
        idx,
      ),
    );
  });

  const profitMix = [
    { cp: 30, sp: 32, profitPct: 20 },
    { cp: 40, sp: 40, profitPct: 25 },
    { cp: 48, sp: 44, profitPct: 10 },
    { cp: 60, sp: 60, profitPct: 20 },
    { cp: 50, sp: 45, profitPct: 20 },
  ];
  profitMix.forEach((pm, idx) => {
    const effCp = pm.sp / (1 + pm.profitPct / 100);
    // ratio of water (CP=0) to milk (CP=pm.cp) is (pm.cp - effCp) : effCp
    const waterPct = round2(((pm.cp - effCp) / pm.cp) * 100);
    qs.push(
      makeMcq(
        'MEDIUM',
        'Alligation with Profit Margin',
        `A vendor mixes water (free) with milk costing Rs. ${pm.cp}/L and sells the mixture at Rs. ${pm.sp}/L, gaining ${pm.profitPct}%. What ratio of water to milk was mixed (in water % of mixture)?`,
        `${waterPct}%`,
        [`${round2(Number(waterPct) + 5)}%`, `${round2(Number(waterPct) - 4)}%`, `${pm.profitPct === Number(waterPct) + 5 ? round2(Number(waterPct) + 10) : pm.profitPct}%`],
        `Effective CP of mixture = ${pm.sp} / ${1 + pm.profitPct / 100} = Rs. ${round2(effCp)}/L. Water fraction = (${pm.cp} - ${round2(effCp)})/${pm.cp} = ${waterPct}%.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): Repeated replacement formula V*(1 - x/V)^n
  const repCases = [
    { V: 40, x: 4, n: 2 },
    { V: 50, x: 5, n: 2 },
    { V: 60, x: 6, n: 2 },
    { V: 80, x: 8, n: 2 },
    { V: 100, x: 10, n: 2 },
    { V: 40, x: 8, n: 2 },
    { V: 50, x: 10, n: 2 },
    { V: 64, x: 8, n: 2 },
    { V: 81, x: 9, n: 2 },
    { V: 50, x: 10, n: 3 },
  ];
  repCases.forEach((rc, idx) => {
    const rem = round2(rc.V * Math.pow(1 - rc.x / rc.V, rc.n));
    qs.push(
      makeMcq(
        'HARD',
        'Repeated Replacement Formula',
        `A vessel holds ${rc.V} L of pure milk. ${rc.x} L is drawn and replaced with water; this entire process is performed ${rc.n} times in total. How much milk remains?`,
        `${rem} L`,
        [`${round2(Number(rem) - 2)} L`, `${round2(Number(rem) + 2.5)} L`, `${round2(rc.V - rc.n * rc.x) === round2(Number(rem) - 2) ? round2(Number(rem) + 5) : round2(rc.V - rc.n * rc.x)} L`],
        `Remaining milk = ${rc.V} × (1 - ${rc.x}/${rc.V})^${rc.n} = ${rem} L.`,
        idx,
      ),
    );
  });

  return qs;
}

function buildTimeWorkQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): two workers combined + man-days
  const combinedCases = [
    { a: 10, b: 15, ans: '6 days' },
    { a: 12, b: 24, ans: '8 days' },
    { a: 20, b: 30, ans: '12 days' },
    { a: 15, b: 30, ans: '10 days' },
    { a: 18, b: 36, ans: '12 days' },
  ];
  combinedCases.forEach((c, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Combined Two-Worker Rate',
        `A can complete a task in ${c.a} days and B can complete the same task in ${c.b} days. How many days will they take working together?`,
        c.ans,
        [`${parseInt(c.ans, 10) - 1} days`, `${parseInt(c.ans, 10) + 2} days`, `${(c.a + c.b) / 2} days`],
        `1/T = 1/${c.a} + 1/${c.b} => T = ${c.a}×${c.b}/(${c.a + c.b}) = ${c.ans}.`,
        idx,
      ),
    );
  });

  const mdhCases = [
    { m1: 12, d1: 10, m2: 15, d2: 8 },
    { m1: 18, d1: 12, m2: 24, d2: 9 },
    { m1: 16, d1: 15, m2: 20, d2: 12 },
    { m1: 25, d1: 8, m2: 20, d2: 10 },
    { m1: 14, d1: 15, m2: 21, d2: 10 },
  ];
  mdhCases.forEach((m, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Man-Days Equivalence',
        `If ${m.m1} workers finish a job in ${m.d1} days, how many days will ${m.m2} workers take at the same efficiency?`,
        `${m.d2} days`,
        [`${m.d2 + 2} days`, `${m.d2 - 2} days`, `${m.d2 + 4} days`],
        `M1 × D1 = M2 × D2 => ${m.m1} × ${m.d1} = ${m.m2} × D2 => D2 = ${m.d2} days.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): efficiency ratio + leaving mid-task + wages split
  const effCases = [
    { k: 2, together: 12, slow: 36 },
    { k: 3, together: 9, slow: 36 },
    { k: 2, together: 16, slow: 48 },
    { k: 4, together: 8, slow: 40 },
    { k: 3, together: 12, slow: 48 },
  ];
  effCases.forEach((e, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Work Efficiency Ratios',
        `A is ${e.k} times as efficient as B. Together they finish a project in ${e.together} days. How many days would B alone take?`,
        `${e.slow} days`,
        [`${e.slow - 6} days`, `${e.slow + 6} days`, `${e.together * e.k} days`],
        `Efficiency ratio A:B = ${e.k}:1 (total ${e.k + 1} units/day). Work = ${e.k + 1} × ${e.together} = ${e.slow} units. B alone = ${e.slow} days.`,
        idx,
      ),
    );
  });

  const wageCases = [
    { a: 10, b: 15, c: 30, totalWage: 6000 },
    { a: 12, b: 18, c: 36, totalWage: 9000 },
    { a: 15, b: 20, c: 60, totalWage: 8000 },
    { a: 8, b: 12, c: 24, totalWage: 7200 },
    { a: 10, b: 20, c: 30, totalWage: 6600 },
  ];
  wageCases.forEach((w, idx) => {
    const rA = 1 / w.a;
    const rB = 1 / w.b;
    const rC = 1 / w.c;
    const shareA = Math.round((w.totalWage * rA) / (rA + rB + rC));
    qs.push(
      makeMcq(
        'MEDIUM',
        'Work and Wages',
        `A, B, and C can individually do a task in ${w.a}, ${w.b}, and ${w.c} days. They complete it together for Rs. ${w.totalWage}. What is A's wage share?`,
        `Rs. ${shareA}`,
        [`Rs. ${shareA - 400}`, `Rs. ${shareA + 400}`, `Rs. ${Math.round(w.totalWage / 3)}`],
        `Wages divide in efficiency ratio 1/${w.a} : 1/${w.b} : 1/${w.c}. A gets Rs. ${shareA}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): alternate days + men/women/boys equations
  const altCases = [
    { a: 12, b: 15, ans: '13.25 days' }, // LCM 60 -> A=5, B=4 -> 2d=9 -> 12d=54 -> d13 A=+5 (59) -> 1/4 day B => 13.25 days
    { a: 10, b: 15, ans: '12 days' }, // LCM 30 -> 3+2=5/2d -> 12d exact
    { a: 12, b: 18, ans: '14.33 days' }, // LCM 36 -> 3+2=5/2d -> 14d=35 -> 1/3 day A => 14.33
    { a: 8, b: 12, ans: '9.5 days' }, // LCM 24 -> 3+2=5/2d -> 8d=20 -> d9 A=3 (23) -> 1/2 day B => 9.5
    { a: 15, b: 20, ans: '17 days' }, // LCM 60 -> 4+3=7/2d -> 16d=56 -> d17 A=+4 (60) => 17
  ];
  altCases.forEach((al, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Alternate-Day Work Cycles',
        `A can finish a job in ${al.a} days and B in ${al.b} days. If they work on alternate days starting with A on day 1, in how many days is the job completed?`,
        al.ans,
        [`${round2(parseFloat(al.ans) - 1)} days`, `${round2(parseFloat(al.ans) + 1)} days`, `${round2((al.a + al.b) / 2)} days`],
        `Pair 2-day cycles using LCM(${al.a}, ${al.b}) as total work and assign remainder starting with A -> ${al.ans}.`,
        idx,
      ),
    );
  });

  const mwbCases = [
    { m1: 3, w1: 4, d1: 12, m2: 6, w2: 8, d2: 6 },
    { m1: 4, w1: 6, d1: 8, m2: 2, w2: 3, d2: 16 },
    { m1: 6, w1: 8, d1: 10, m2: 12, w2: 16, d2: 5 },
    { m1: 5, w1: 10, d1: 12, m2: 10, w2: 20, d2: 6 },
    { m1: 2, w1: 6, d1: 15, m2: 3, w2: 9, d2: 10 },
  ];
  mwbCases.forEach((mw, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Proportional Group Equivalence',
        `${mw.m1} men and ${mw.w1} women finish a contract in ${mw.d1} days. Working at the same individual rates, how many days will ${mw.m2} men and ${mw.w2} women take?`,
        `${mw.d2} days`,
        [`${mw.d2 + 2} days`, `${mw.d2 - 1} days`, `${mw.d1} days`],
        `Team capacity scales proportionally (${mw.m2}:${mw.m1} = ${mw.w2}:${mw.w1}), so time scales inversely to ${mw.d2} days.`,
        idx + 5,
      ),
    );
  });

  return qs;
}

export const QUANT_PART_3: Record<string, TopicCurriculumContent> = {
  'Partnership': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Compute profit distributions across equal-time partnerships, capital × time models, mid-year entries, and working-partner salaries.',
    introduction: 'Partnership problems apply ratio and proportion to business profits where both capital size and investment duration determine shares.',
    prerequisites: ['Ratio and Proportion', 'Percentage splits'],
    conceptExplanation: 'Profit is always shared in the ratio of (Capital × Time). When partners join mid-year, withdraw capital, or add investments, sum Capital × Months piecewise over each interval. A working partner receives any agreed management salary/commission from gross profit first before the remaining profit is split by investment weights.',
    subtopics: [
      { title: 'Simple Equal-Duration Splits', summary: 'Dividing profit directly in capital ratio.' },
      { title: 'Compound Partnership (Capital × Time)', summary: 'Weighting investments by active months.' },
      { title: 'Mid-Year Entry & Exit', summary: 'Tracking piecewise capital intervals across 12 months.' },
      { title: 'Working vs Sleeping Partner Shares', summary: 'Deducting management fees before capital-weighted profit division.' },
    ],
    formulas: [
      { title: 'Weighted Profit Ratio', expression: 'Share(A) : Share(B) = (C_A × T_A) : (C_B × T_B)', usageNotes: 'Always convert T_A and T_B to identical units (months).' },
      { title: 'Working Partner Total', expression: 'Total_A = Fee + (Profit - Fee) × Weight_A / TotalWeight', usageNotes: 'Subtract salary/commission before splitting remaining profit.' },
    ],
    shortcuts: [
      'Factor out common zeros (e.g., thousands) from capital figures immediately before multiplying by months.',
      'For mid-year changes, compute capital-months piecewise: C1×t1 + C2×t2.',
    ],
    commonMistakes: [
      'Using join-month number directly as duration instead of (12 - joinMonth).',
      'Applying working partner percentage on leftover profit instead of total profit (or vice versa).',
    ],
    revisionRecommendations: 'Practice piecewise capital adjustments and working-partner commission problems.',
    examples: [
      {
        title: 'Mid-Year Entry',
        problemStatement: 'A starts with Rs. 24,000; 4 months later B joins with Rs. 36,000. Split Rs. 16,000 annual profit.',
        solutionSteps: ['A = 24 × 12 = 288; B = 36 × 8 = 288 -> Ratio 1:1.', 'Each receives Rs. 8,000.'],
        finalAnswer: 'Rs. 8,000 each',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Working Partner Commission',
        problemStatement: 'A (working) invests Rs. 40,000 and B Rs. 60,000. A gets 20% of Rs. 25,000 profit first. Find A total.',
        solutionSteps: ['Fee = 5,000. Remaining 20,000 split 2:3 -> A gets 8,000.', 'Total A = 5,000 + 8,000 = Rs. 13,000.'],
        finalAnswer: 'Rs. 13,000',
        difficulty: 'HARD',
      },
    ],
    questions: buildPartnershipQuestions(),
  },
  'Average': {
    difficulty: 'EASY',
    estimatedMinutes: 25,
    summary: 'Solve weighted means, symmetric consecutive progressions, replacement shifts, misread entries, and batting average changes.',
    introduction: 'Average represents the equalized per-item value of a dataset and frequently anchors data interpretation and word problems.',
    prerequisites: ['Basic arithmetic', 'Sum of series'],
    conceptExplanation: 'Average = Sum / Count. Rather than recomputing full totals, track deviations from the existing mean: when a value increases by Δ across n items, the mean shifts by Δ/n. For symmetric consecutive series, the mean equals the median.',
    subtopics: [
      { title: 'Arithmetic & Weighted Mean', summary: 'Balancing unequal group sizes accurately.' },
      { title: 'Consecutive Integer Means', summary: 'Using middle-term symmetry without summing.' },
      { title: 'Inclusion & Replacement Shifts', summary: 'Computing newcomer values via delta-from-mean.' },
      { title: 'Misread Observation Corrections', summary: 'Adjusting mean by (True - Wrong) / n.' },
      { title: 'Batting & Bowling Averages', summary: 'Modeling career runs per innings before and after a match.' },
    ],
    formulas: [
      { title: 'Replacement Delta', expression: 'New Value = Old Value + n × (Mean Change)', usageNotes: 'Positive change implies newcomer exceeds replaced item.' },
      { title: 'True Mean Correction', expression: 'True Mean = Reported Mean + (Correct - Wrong) / n', usageNotes: 'Subtract excess if wrong entry was higher.' },
    ],
    shortcuts: [
      'Use assumed-mean deviations (+3, -2, 0) instead of adding large 3-digit numbers.',
      'For odd count of consecutive numbers, middle number = average.',
    ],
    commonMistakes: [
      'Averaging two group averages without weighting by group sizes.',
      'Using (n - 1) instead of n when computing total sum after an addition.',
    ],
    revisionRecommendations: 'Drill batting innings problems and replacement delta shortcuts.',
    examples: [
      {
        title: 'Replacement Weight',
        problemStatement: 'Avg of 8 students rises by 2.5 kg when a 60 kg student is replaced. Find new student weight.',
        solutionSteps: ['Total gain = 8 × 2.5 = 20 kg.', 'New weight = 60 + 20 = 80 kg.'],
        finalAnswer: '80 kg',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Misread Score Correction',
        problemStatement: 'Avg of 20 scores was 65, but 45 was misread instead of 85. Find true average.',
        solutionSteps: ['Net missing sum = 85 - 45 = +40.', 'Mean adjustment = +40 / 20 = +2 -> 67.'],
        finalAnswer: '67',
        difficulty: 'HARD',
      },
    ],
    questions: buildAverageQuestions(),
  },
  'Problems on Ages': {
    difficulty: 'EASY',
    estimatedMinutes: 25,
    summary: 'Model past, present, and future age ratios, constant age gaps, parent-child equations, and family average transitions.',
    introduction: 'Age problems test linear equation setup across time shifts, exploiting the invariant that age difference never changes.',
    prerequisites: ['Linear equations in one/two variables', 'Ratio and Proportion'],
    conceptExplanation: 'As time passes by t years, every person ages by +t years, so the difference between any two people remains constant forever. Scaling ratios so their part-difference matches across two eras solves multi-timeline problems mentally without algebra.',
    subtopics: [
      { title: 'Present Ratio & Sum/Difference', summary: 'One-variable ratio part scaling.' },
      { title: 'Future & Past Timeline Shifts', summary: 'Translating ages by ±t across statements.' },
      { title: 'Parent-Child Multiplicative Equations', summary: 'Equating age ratios across two distinct dates.' },
      { title: 'Family Average Shifts Over Time', summary: 'Accounting for total aging of n existing members plus newborns.' },
    ],
    formulas: [
      { title: 'Age Difference Invariant', expression: 'Age(A, t) - Age(B, t) = Constant for all t', usageNotes: 'Equalize part differences when comparing ratios across eras.' },
      { title: 'Group Sum Progression', expression: 'Sum(today) = Sum(t years ago) + n × t', usageNotes: 'Add t for every original member before comparing with new member.' },
    ],
    shortcuts: [
      'Equalize the difference of ratio parts across past and future ratios to avoid solving simultaneous equations.',
      'Check if options satisfy divisibility by the ratio sum or past-era multiplier.',
    ],
    commonMistakes: [
      'Forgetting to add t years to ALL family members when computing current sum from a past average.',
      'Confusing "after t years" with present age in the final answer.',
    ],
    revisionRecommendations: 'Practice dual-timeline ratio equalization and family average shifts.',
    examples: [
      {
        title: 'Dual Timeline Ratio',
        problemStatement: '4 yrs ago A:B = 1:2; 8 yrs hence A:B = 2:3. Find B today.',
        solutionSteps: ['Gap = 12 yrs. Ratio difference in both eras is 1 part -> 1 part = 12 yrs.', '4 yrs ago B = 2 × 12 = 24 -> Present B = 28.'],
        finalAnswer: '28 years',
        difficulty: 'HARD',
      },
      {
        title: 'Family Baby Age',
        problemStatement: '5 yrs ago avg of 3 members was 17. Today avg of 4 (with baby) is 17. Find baby age.',
        solutionSteps: ['3 members today sum = 3×17 + 3×5 = 66.', '4 members today sum = 4×17 = 68 -> Baby = 2 yrs.'],
        finalAnswer: '2 years',
        difficulty: 'HARD',
      },
    ],
    questions: buildAgesQuestions(),
  },
  'Mixtures and Allegations': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Apply the Alligation cross rule, solve dilution/concentration problems, price mixtures with profit, and repeated replacements.',
    introduction: 'Alligation is a rapid visual shortcut for weighted averages whenever two ingredients of known values/concentrations are blended.',
    prerequisites: ['Weighted Averages', 'Percentages', 'Ratio and Proportion'],
    conceptExplanation: 'The Rule of Alligation finds the mixing ratio of cheaper and dearer ingredients to hit a target mean price or concentration. When a pure solvent or solute is added, treat its concentration as 0% or 100%. For repeated draw-and-replace operations, the remaining original fraction decays geometrically.',
    subtopics: [
      { title: 'Alligation Cross Rule', summary: 'Finding ingredient ratios from mean cost or percentage.' },
      { title: 'Concentration & Acid Blending', summary: 'Combining solutions of differing percentages.' },
      { title: 'Dilution by Adding Water', summary: 'Conserving absolute solute quantity while total volume grows.' },
      { title: 'Mixture Profit Margin', summary: 'Deriving effective CP from SP and gain% before alligating.' },
      { title: 'Repeated Replacement Formula', summary: 'Computing remaining quantity after n cycles of draw-and-refill.' },
    ],
    formulas: [
      { title: 'Alligation Ratio', expression: 'Qty(Cheaper) / Qty(Dearer) = (Dearer - Mean) / (Mean - Cheaper)', usageNotes: 'Ensure all three values are in identical units (all CP, or all %).'},
      { title: 'Repeated Replacement', expression: 'Remaining = V × (1 - x / V)^n', usageNotes: 'V = container capacity, x = replaced volume per cycle, n = cycles.' },
    ],
    shortcuts: [
      'Always convert Selling Price + Profit% to Cost Price before applying Alligation.',
      'In dilution problems, equate the constant component (e.g., milk) across before/after states.',
    ],
    commonMistakes: [
      'Mixing SP directly into an Alligation diagram built with CPs.',
      'Subtracting n×x linearly instead of compounding (1 - x/V)^n in repeated replacement.',
    ],
    revisionRecommendations: 'Master repeated replacement exponents and CP conversion before alligation.',
    examples: [
      {
        title: 'Alligation Ratio',
        problemStatement: 'Mix Rs. 40/kg and Rs. 60/kg rice to obtain Rs. 48/kg.',
        solutionSteps: ['Cheaper : Dearer = (60 - 48) : (48 - 40) = 12 : 8 = 3 : 2.'],
        finalAnswer: '3:2',
        difficulty: 'EASY',
      },
      {
        title: 'Repeated Replacement',
        problemStatement: '50 L pure milk; 5 L replaced by water twice. Milk left?',
        solutionSteps: ['50 × (1 - 5/50)² = 50 × 0.81 = 40.5 L.'],
        finalAnswer: '40.5 L',
        difficulty: 'HARD',
      },
    ],
    questions: buildMixturesQuestions(),
  },
  'Time and Work': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 35,
    summary: 'Solve combined rates via LCM work units, efficiency ratios, work-and-wages splits, man-days equivalence, and alternate-day cycles.',
    introduction: 'Time and Work models productivity rates and resource allocation—one of the top 3 quantitative topics in placement tests.',
    prerequisites: ['LCM', 'Fractions', 'Ratio and Proportion'],
    conceptExplanation: 'Instead of adding fractions (1/A + 1/B), define Total Work = LCM(times) so each worker gets an integer daily output. Wages are always proportional to total work completed by each individual (rate × days worked). For alternate-day problems, aggregate one full 2-day cycle first.',
    subtopics: [
      { title: 'Combined Work via LCM Units', summary: 'Eliminating fractions using integer work units.' },
      { title: 'Work Efficiency Ratios', summary: 'Inverting efficiency ratios to obtain time ratios.' },
      { title: 'Man-Days-Hours Equivalence', summary: 'Applying (M1·D1·H1)/W1 = (M2·D2·H2)/W2.' },
      { title: 'Work and Wages', summary: 'Splitting compensation by output share.' },
      { title: 'Alternate-Day Work Cycles', summary: 'Handling 2-day cycle remainders carefully.' },
    ],
    formulas: [
      { title: 'Combined Rate', expression: '1 / T_both = 1 / T_A + 1 / T_B', usageNotes: 'Or T_both = (A × B) / (A + B) for two workers.' },
      { title: 'Chain Rule', expression: '(M1 × D1 × H1) / W1 = (M2 × D2 × H2) / W2', usageNotes: 'Keep work in the denominator.' },
    ],
    shortcuts: [
      'Take LCM of days as Total Work so daily rates become integers.',
      'In alternate-day problems, stop cycling just before exceeding Total Work and assign remainder turn-by-turn.',
    ],
    commonMistakes: [
      'Using average of days instead of harmonic mean for combined work.',
      'Dividing fractional remainder in alternate-day problems by the combined rate instead of the active worker rate.',
    ],
    revisionRecommendations: 'Drill alternate-day cycles and wage distribution problems.',
    examples: [
      {
        title: 'Efficiency Ratio',
        problemStatement: 'A is 2× as fast as B; together they finish in 12 days. B alone?',
        solutionSteps: ['Rates A:B = 2:1 -> combined 3 units/day.', 'Total work = 3 × 12 = 36 units -> B takes 36/1 = 36 days.'],
        finalAnswer: '36 days',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Alternate-Day Work',
        problemStatement: 'A takes 15 days, B takes 20 days. Working alternate days starting with A, total days?',
        solutionSteps: ['LCM = 60 units. A = 4/day, B = 3/day -> 2-day cycle = 7 units.', '16 days = 8 cycles = 56 units. Day 17: A adds 4 -> 60 units done!'],
        finalAnswer: '17 days',
        difficulty: 'HARD',
      },
    ],
    questions: buildTimeWorkQuestions(),
  },
};
