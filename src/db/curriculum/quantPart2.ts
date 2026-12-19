import {
  makeMcq,
  round2,
  type CurriculumQuestionSeed,
  type TopicCurriculumContent,
} from './types.ts';

function buildProfitLossQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): profit %, loss %, SP from CP+profit%, CP from SP+loss%
  const basicPL = [
    { cp: 400, sp: 480 },
    { cp: 500, sp: 425 },
    { cp: 600, sp: 750 },
    { cp: 800, sp: 680 },
    { cp: 250, sp: 300 },
  ];
  basicPL.forEach((c, idx) => {
    const isProfit = c.sp > c.cp;
    const pct = Math.abs(((c.sp - c.cp) / c.cp) * 100);
    const wrongOnSp = Math.abs(((c.sp - c.cp) / c.sp) * 100);
    const kind = isProfit ? 'profit' : 'loss';
    const opp = isProfit ? 'loss' : 'profit';
    qs.push(
      makeMcq(
        'EASY',
        'Basic Profit & Loss %',
        `An item bought for Rs. ${c.cp} is sold for Rs. ${c.sp}. Find the ${kind} percentage.`,
        `${round2(pct)}% ${kind}`,
        [`${round2(wrongOnSp)}% ${kind}`, `${round2(pct + 5)}% ${kind}`, `${round2(pct)}% ${opp}`],
        `${kind.toUpperCase()} = |${c.sp} - ${c.cp}| = ${Math.abs(c.sp - c.cp)}. % = (${Math.abs(c.sp - c.cp)} / ${c.cp}) × 100 = ${round2(pct)}%.`,
        idx,
      ),
    );
  });

  const cpFromSp = [
    { sp: 540, gain: 20 },
    { sp: 690, gain: 15 },
    { sp: 760, loss: 5 },
    { sp: 680, loss: 15 },
    { sp: 990, gain: 10 },
  ];
  cpFromSp.forEach((c, idx) => {
    const cp = 'gain' in c ? (c.sp * 100) / (100 + c.gain!) : (c.sp * 100) / (100 - c.loss!);
    const wrongNaive = 'gain' in c ? c.sp * (1 - c.gain! / 100) : c.sp * (1 + c.loss! / 100);
    qs.push(
      makeMcq(
        'EASY',
        'Finding Cost Price from SP',
        `By selling an article for Rs. ${c.sp}, a trader ${'gain' in c ? `gains ${c.gain}%` : `loses ${c.loss}%`}. Find its cost price.`,
        `Rs. ${cp}`,
        [`Rs. ${round2(wrongNaive)}`, `Rs. ${cp + 50}`, `Rs. ${cp - 40}`],
        `CP = (${c.sp} × 100) / ${'gain' in c ? 100 + c.gain! : 100 - c.loss!} = Rs. ${cp}.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): equal SP one profit one loss (always loss x^2/100 %), CP of m = SP of n
  const equalSp = [10, 15, 20, 25, 30];
  equalSp.forEach((x, idx) => {
    const lossPct = (x * x) / 100;
    qs.push(
      makeMcq(
        'MEDIUM',
        'Equal Selling Price Rule',
        `Two laptops are sold at Rs. 24,000 each, one at a ${x}% profit and the other at a ${x}% loss. What is the overall net percentage result?`,
        `${round2(lossPct)}% loss`,
        ['0% (No profit no loss)', `${round2(lossPct)}% profit`, `${round2(lossPct * 2)}% loss`],
        `When SP is identical with equal profit% and loss% = x%, net result is always a loss of x²/100 = ${x}²/100 = ${round2(lossPct)}%.`,
        idx,
      ),
    );
  });

  const cpEqSp = [
    { cpCount: 15, spCount: 12 },
    { cpCount: 20, spCount: 16 },
    { cpCount: 12, spCount: 15 },
    { cpCount: 25, spCount: 20 },
    { cpCount: 18, spCount: 15 },
  ];
  cpEqSp.forEach((item, idx) => {
    const diff = item.cpCount - item.spCount;
    const pct = Math.abs((diff / item.spCount) * 100);
    const kind = diff > 0 ? 'profit' : 'loss';
    qs.push(
      makeMcq(
        'MEDIUM',
        'Article Equivalence',
        `If the cost price of ${item.cpCount} pens equals the selling price of ${item.spCount} pens, find the ${kind} percentage.`,
        `${round2(pct)}% ${kind}`,
        [
          `${round2(Math.abs((diff / item.cpCount) * 100))}% ${kind}`,
          `${round2(pct + 5) === round2(Math.abs((diff / item.cpCount) * 100)) ? round2(pct + 10) : round2(pct + 5)}% ${kind}`,
          `${round2(pct)}% ${kind === 'profit' ? 'loss' : 'profit'}`,
        ],
        `% = (|${item.cpCount} - ${item.spCount}| / ${item.spCount}) × 100 = ${round2(pct)}% ${kind}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): dishonest weight fraud + markup/discount + chain transactions
  const weightCases = [
    { falseWt: 800, markUp: 0 },
    { falseWt: 900, markUp: 0 },
    { falseWt: 750, markUp: 0 },
    { falseWt: 800, markUp: 10 },
    { falseWt: 900, markUp: 20 },
  ];
  weightCases.forEach((w, idx) => {
    // True CP for falseWt grams = falseWt; Trader charges 1000 * (1 + markUp/100)
    const charged = 1000 * (1 + w.markUp / 100);
    const profitPct = ((charged - w.falseWt) / w.falseWt) * 100;
    qs.push(
      makeMcq(
        'HARD',
        'Dishonest Shopkeeper Weights',
        w.markUp === 0
          ? `A dishonest grocer claims to sell rice at cost price but uses a false weight of ${w.falseWt}g instead of 1 kg (1000g). What is his actual profit percentage?`
          : `A dealer marks goods ${w.markUp}% above cost price and uses a false weight of ${w.falseWt}g instead of 1000g. Find his actual profit percentage.`,
        `${round2(profitPct)}%`,
        [
          `${round2(((1000 - w.falseWt) / 1000) * 100 + w.markUp)}%`,
          `${round2(profitPct + 5)}%`,
          `${round2(Math.max(5, profitPct - 6))}%`,
        ],
        `Actual cost incurred = ${w.falseWt} units; revenue collected = ${charged} units. Profit% = ((${charged} - ${w.falseWt}) / ${w.falseWt}) × 100 = ${round2(profitPct)}%.`,
        idx,
      ),
    );
  });

  const chainCases = [
    { cpA: 1000, g1: 20, g2: 25 },
    { cpA: 2000, g1: 15, g2: 20 },
    { cpA: 1500, g1: 10, g2: -10 },
    { cpA: 4000, g1: 25, g2: -20 },
    { cpA: 2500, g1: 20, g2: 10 },
  ];
  chainCases.forEach((ch, idx) => {
    const finalPrice = Math.round(ch.cpA * (1 + ch.g1 / 100) * (1 + ch.g2 / 100));
    qs.push(
      makeMcq(
        'HARD',
        'Multi-Stage Supply Chain',
        `A manufacturer sells an item costing Rs. ${ch.cpA} to a wholesaler at a ${ch.g1}% profit. The wholesaler sells it to a retailer at a ${ch.g2 > 0 ? `${ch.g2}% profit` : `${Math.abs(ch.g2)}% loss`}. What price does the retailer pay?`,
        `Rs. ${finalPrice}`,
        [
          `Rs. ${Math.round(ch.cpA * (1 + (ch.g1 + ch.g2) / 100))}`,
          `Rs. ${finalPrice + 120}`,
          `Rs. ${finalPrice - 90}`,
        ],
        `${ch.cpA} × ${1 + ch.g1 / 100} × ${1 + ch.g2 / 100} = Rs. ${finalPrice}.`,
        idx + 5,
      ),
    );
  });

  return qs;
}

function buildDiscountQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): direct discount %, finding SP from MP, finding MP from SP
  const easyDisc = [
    { mp: 800, d: 15 },
    { mp: 1200, d: 25 },
    { mp: 1500, d: 20 },
    { mp: 2400, d: 10 },
    { mp: 900, d: 30 },
  ];
  easyDisc.forEach((c, idx) => {
    const sp = c.mp * (1 - c.d / 100);
    qs.push(
      makeMcq(
        'EASY',
        'Single Trade Discount',
        `A jacket marked at Rs. ${c.mp} is sold at a ${c.d}% discount. Find its selling price.`,
        `Rs. ${sp}`,
        [`Rs. ${c.mp - c.d}`, `Rs. ${sp + 60}`, `Rs. ${sp - 40}`],
        `SP = ${c.mp} × (1 - ${c.d}/100) = Rs. ${sp}.`,
        idx,
      ),
    );
  });

  const easyMp = [
    { sp: 680, d: 15 },
    { sp: 900, d: 25 },
    { sp: 1080, d: 10 },
    { sp: 1120, d: 20 },
    { sp: 1400, d: 30 },
  ];
  easyMp.forEach((c, idx) => {
    const mp = (c.sp * 100) / (100 - c.d);
    qs.push(
      makeMcq(
        'EASY',
        'Marked Price Recovery',
        `After a ${c.d}% discount, a tablet is sold for Rs. ${c.sp}. Find its marked price.`,
        `Rs. ${mp}`,
        [`Rs. ${Math.round(c.sp * (1 + c.d / 100))}`, `Rs. ${mp + 100}`, `Rs. ${mp - 80}`],
        `MP = (${c.sp} × 100) / (100 - ${c.d}) = Rs. ${mp}.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): successive discounts + buy x get y free
  const succDiscounts = [
    [20, 10],
    [25, 20],
    [30, 10],
    [10, 10],
    [40, 25],
  ];
  succDiscounts.forEach(([d1, d2], idx) => {
    const eff = d1 + d2 - (d1 * d2) / 100;
    qs.push(
      makeMcq(
        'MEDIUM',
        'Successive Discounts',
        `Find the single equivalent discount for two successive discounts of ${d1}% and ${d2}%.`,
        `${round2(eff)}%`,
        [`${d1 + d2}%`, `${round2(eff - 3)}%`, `${round2(eff + 4)}%`],
        `Equivalent discount = ${d1} + ${d2} - (${d1}×${d2})/100 = ${round2(eff)}%.`,
        idx,
      ),
    );
  });

  const buyGetFree = [
    { buy: 3, free: 1 },
    { buy: 4, free: 1 },
    { buy: 5, free: 3 },
    { buy: 7, free: 1 },
    { buy: 3, free: 2 },
  ];
  buyGetFree.forEach((bg, idx) => {
    const total = bg.buy + bg.free;
    const eff = (bg.free / total) * 100;
    qs.push(
      makeMcq(
        'MEDIUM',
        'Buy-X-Get-Y-Free Offers',
        `A store offers "Buy ${bg.buy}, Get ${bg.free} Free" on shirts of equal price. What is the effective discount percentage?`,
        `${round2(eff)}%`,
        [
          `${round2((bg.free / bg.buy) * 100)}%`,
          `${round2(eff + 5) === round2((bg.free / bg.buy) * 100) ? round2(eff + 10) : round2(eff + 5)}%`,
          `${round2(Math.max(2, eff - 5))}%`,
        ],
        `Customer receives ${total} shirts and pays for ${bg.buy}. Discount = (${bg.free}/${total}) × 100 = ${round2(eff)}%.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): markup % + discount % -> profit %, or MP-to-CP ratio given profit and discount
  const mpCpCases = [
    { disc: 20, gain: 20 },
    { disc: 10, gain: 26 },
    { disc: 25, gain: 20 },
    { disc: 15, gain: 19 },
    { disc: 12, gain: 10 },
    { disc: 20, gain: 28 },
    { disc: 10, gain: 17 },
    { disc: 25, gain: 5 },
    { disc: 16, gain: 26 },
    { disc: 20, gain: 4 },
  ];
  mpCpCases.forEach((c, idx) => {
    // MP / CP = (100 + gain) / (100 - disc) => markup% = ((MP/CP) - 1)*100
    const markupPct = (((100 + c.gain) / (100 - c.disc)) - 1) * 100;
    qs.push(
      makeMcq(
        'HARD',
        'Markup-Discount Equilibrium',
        `A merchant wants to earn a ${c.gain}% profit even after granting a ${c.disc}% discount on the marked price. By what percentage above cost price should he mark his goods?`,
        `${round2(markupPct)}%`,
        [
          `${c.gain + c.disc}%`,
          `${round2(markupPct + 5)}%`,
          `${round2(Math.max(5, markupPct - 6) === c.gain + c.disc || Math.abs(Math.max(5, markupPct - 6) - (c.gain + c.disc)) < 0.01 ? markupPct + 12 : Math.max(5, markupPct - 6))}%`,
        ],
        `CP/MP = (100 - ${c.disc}) / (100 + ${c.gain}) = ${100 - c.disc}/${100 + c.gain}. Markup% = ((${100 + c.gain} - ${100 - c.disc}) / ${100 - c.disc}) × 100 = ${round2(markupPct)}%.`,
        idx,
      ),
    );
  });

  return qs;
}

function buildSimpleInterestQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): direct SI and Amount
  const easySi = [
    { p: 5000, r: 8, t: 3 },
    { p: 8000, r: 6, t: 4 },
    { p: 12000, r: 5, t: 2 },
    { p: 4500, r: 10, t: 3 },
    { p: 6000, r: 9, t: 5 },
  ];
  easySi.forEach((c, idx) => {
    const si = (c.p * c.r * c.t) / 100;
    qs.push(
      makeMcq(
        'EASY',
        'Direct Simple Interest',
        `Find the simple interest on Rs. ${c.p} at ${c.r}% per annum for ${c.t} years.`,
        `Rs. ${si}`,
        [`Rs. ${si + 200}`, `Rs. ${si - 150}`, `Rs. ${c.p + si}`],
        `SI = (P × R × T) / 100 = (${c.p} × ${c.r} × ${c.t}) / 100 = Rs. ${si}.`,
        idx,
      ),
    );
    qs.push(
      makeMcq(
        'EASY',
        'Principal Recovery',
        `What principal yields Rs. ${si} in simple interest over ${c.t} years at ${c.r}% p.a.?`,
        `Rs. ${c.p}`,
        [`Rs. ${c.p + 1000}`, `Rs. ${c.p - 500}`, `Rs. ${c.p + 500}`],
        `P = (SI × 100) / (R × T) = (${si} × 100) / (${c.r} × ${c.t}) = Rs. ${c.p}.`,
        idx + 1,
      ),
    );
  });

  // MEDIUM (10): doubling/tripling years + rate change effect
  const doubleCases = [
    { mult: 2, t: 8, targetMult: 3 },
    { mult: 2, t: 10, targetMult: 4 },
    { mult: 3, t: 12, targetMult: 5 },
    { mult: 2, t: 5, targetMult: 4 },
    { mult: 3, t: 16, targetMult: 4 },
  ];
  doubleCases.forEach((d, idx) => {
    // (mult - 1) in t years => (targetMult - 1) in t * (targetMult - 1) / (mult - 1)
    const targetT = (d.t * (d.targetMult - 1)) / (d.mult - 1);
    qs.push(
      makeMcq(
        'MEDIUM',
        'Sum Multipliers',
        `A sum of money becomes ${d.mult} times itself in ${d.t} years at simple interest. In how many years will it become ${d.targetMult} times itself at the same rate?`,
        `${targetT} years`,
        [
          `${(d.t * d.targetMult) / d.mult} years`,
          `${targetT + 4} years`,
          `${Math.max(2, targetT - 3)} years`,
        ],
        `SI grows linearly: earning ${d.mult - 1}P takes ${d.t} yrs, so earning ${d.targetMult - 1}P takes ${d.t} × (${d.targetMult - 1}/${d.mult - 1}) = ${targetT} years.`,
        idx,
      ),
    );
  });

  const rateDiffCases = [
    { rDelta: 3, t: 4, extraSi: 600 },
    { rDelta: 2, t: 5, extraSi: 800 },
    { rDelta: 4, t: 3, extraSi: 720 },
    { rDelta: 5, t: 2, extraSi: 900 },
    { rDelta: 2.5, t: 4, extraSi: 550 },
  ];
  rateDiffCases.forEach((rc, idx) => {
    const p = (rc.extraSi * 100) / (rc.rDelta * rc.t);
    qs.push(
      makeMcq(
        'MEDIUM',
        'Rate Differential',
        `A sum put at simple interest for ${rc.t} years would have fetched Rs. ${rc.extraSi} more had it been invested at a ${rc.rDelta}% higher annual rate. Find the sum.`,
        `Rs. ${p}`,
        [`Rs. ${p + 1000}`, `Rs. ${p - 800}`, `Rs. ${p * 2}`],
        `Extra SI = P × ${rc.rDelta}% × ${rc.t} = ${rc.extraSi} => P = (${rc.extraSi} × 100) / (${rc.rDelta} × ${rc.t}) = Rs. ${p}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): two-year amount snapshots & split-principal investments
  const snapshotCases = [
    { t1: 2, a1: 2400, t2: 5, a2: 3000 }, // SI/yr = 200 -> P = 2000, R = 10%
    { t1: 3, a1: 5900, t2: 5, a2: 6500 }, // SI/yr = 300 -> P = 5000, R = 6%
    { t1: 2, a1: 7200, t2: 6, a2: 9600 }, // SI/yr = 600 -> P = 6000, R = 10%
    { t1: 3, a1: 9440, t2: 5, a2: 10400 }, // SI/yr = 480 -> P = 8000, R = 6%
    { t1: 2, a1: 4480, t2: 5, a2: 5200 }, // SI/yr = 240 -> P = 4000, R = 6%
  ];
  snapshotCases.forEach((s, idx) => {
    const siPerYr = (s.a2 - s.a1) / (s.t2 - s.t1);
    const p = s.a1 - siPerYr * s.t1;
    const rate = (siPerYr * 100) / p;
    qs.push(
      makeMcq(
        'HARD',
        'Two-Timestamp Amount Deduction',
        `A principal invested at simple interest amounts to Rs. ${s.a1} in ${s.t1} years and Rs. ${s.a2} in ${s.t2} years. Find the annual rate of interest.`,
        `${round2(rate)}%`,
        [`${round2(rate + 2)}%`, `${round2(Math.max(1, rate - 1.5))}%`, `${round2(rate * 1.5)}%`],
        `Interest over ${s.t2 - s.t1} yrs = ${s.a2 - s.a1} => ${siPerYr}/yr. Principal = ${s.a1} - ${s.t1}×${siPerYr} = ${p}. Rate = (${siPerYr}/${p})×100 = ${round2(rate)}%.`,
        idx,
      ),
    );
  });

  const splitCases = [
    { totalP: 10000, r1: 8, r2: 12, t: 2, totalSi: 1920 }, // 8% of 10k*2 = 1600 -> diff 320 / (4%*2=8%) = 4000 at 12%, 6000 at 8%
    { totalP: 12000, r1: 5, r2: 9, t: 2, totalSi: 1680 }, // 5% -> 1200 -> diff 480 / 8% = 6000 at 9%
    { totalP: 15000, r1: 6, r2: 10, t: 3, totalSi: 3420 }, // 6% -> 2700 -> diff 720 / 12% = 6000 at 10%
    { totalP: 20000, r1: 7, r2: 11, t: 2, totalSi: 3440 }, // 7% -> 2800 -> diff 640 / 8% = 8000 at 11%
    { totalP: 18000, r1: 4, r2: 10, t: 2, totalSi: 2160 }, // 4% -> 1440 -> diff 720 / 12% = 6000 at 10%
  ];
  splitCases.forEach((sp, idx) => {
    const baseSi = (sp.totalP * sp.r1 * sp.t) / 100;
    const p2 = ((sp.totalSi - baseSi) * 100) / ((sp.r2 - sp.r1) * sp.t);
    const p1 = sp.totalP - p2;
    qs.push(
      makeMcq(
        'HARD',
        'Split-Principal Equations',
        `Rs. ${sp.totalP} is split into two schemes: one at ${sp.r1}% p.a. and the rest at ${sp.r2}% p.a. simple interest. If total interest in ${sp.t} years is Rs. ${sp.totalSi}, find the amount invested at ${sp.r2}%.`,
        `Rs. ${p2}`,
        [`Rs. ${p1 === p2 ? p1 + 2000 : p1}`, `Rs. ${p2 + 1000}`, `Rs. ${Math.max(1000, p2 - 1500)}`],
        `All at ${sp.r1}% gives Rs. ${baseSi}. Extra Rs. ${sp.totalSi - baseSi} comes from (${sp.r2 - sp.r1}% × ${sp.t} yrs) on the second part => Rs. ${p2}.`,
        idx + 5,
      ),
    );
  });

  return qs;
}

function buildCompoundInterestQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): annual CI for 2 years
  const easyCi = [
    { p: 10000, r: 10, t: 2 },
    { p: 5000, r: 20, t: 2 },
    { p: 8000, r: 5, t: 2 },
    { p: 10000, r: 10, t: 3 },
    { p: 4000, r: 15, t: 2 },
  ];
  easyCi.forEach((c, idx) => {
    const amt = Math.round(c.p * Math.pow(1 + c.r / 100, c.t));
    const ci = amt - c.p;
    const si = (c.p * c.r * c.t) / 100;
    qs.push(
      makeMcq(
        'EASY',
        'Annual Compound Interest',
        `Find the compound interest on Rs. ${c.p} at ${c.r}% p.a. compounded annually for ${c.t} years.`,
        `Rs. ${ci}`,
        [`Rs. ${si}`, `Rs. ${amt}`, `Rs. ${ci + 100}`],
        `Amount = ${c.p} × (1 + ${c.r}/100)^${c.t} = ${amt}. CI = ${amt} - ${c.p} = Rs. ${ci}.`,
        idx,
      ),
    );
    qs.push(
      makeMcq(
        'EASY',
        'Compound Amount',
        `What is the total amount after ${c.t} years when Rs. ${c.p} is compounded annually at ${c.r}% p.a.?`,
        `Rs. ${amt}`,
        [`Rs. ${c.p + si}`, `Rs. ${amt + 200}`, `Rs. ${ci}`],
        `A = ${c.p} × (${1 + c.r / 100})^${c.t} = Rs. ${amt}.`,
        idx + 1,
      ),
    );
  });

  // MEDIUM (10): CI - SI difference for 2 years + half-yearly compounding
  const diff2Yr = [
    { p: 10000, r: 10 },
    { p: 5000, r: 8 },
    { p: 12000, r: 5 },
    { p: 20000, r: 12 },
    { p: 15000, r: 6 },
  ];
  diff2Yr.forEach((d, idx) => {
    const diff = (d.p * d.r * d.r) / 10000;
    qs.push(
      makeMcq(
        'MEDIUM',
        '2-Year CI vs SI Difference',
        `Find the difference between compound interest and simple interest on Rs. ${d.p} at ${d.r}% p.a. for 2 years.`,
        `Rs. ${round2(diff)}`,
        [
          `Rs. ${round2(diff * 2)}`,
          `Rs. ${round2((d.p * d.r) / 100)}`,
          `Rs. ${round2(diff + 15)}`,
        ],
        `2-year difference = P × (r/100)² = ${d.p} × (${d.r}/100)² = Rs. ${round2(diff)}.`,
        idx,
      ),
    );
  });

  const halfYr = [
    { p: 10000, r: 20, yrs: 1 },
    { p: 8000, r: 10, yrs: 1 },
    { p: 16000, r: 10, yrs: 1.5 },
    { p: 20000, r: 20, yrs: 1.5 },
    { p: 12000, r: 20, yrs: 1 },
  ];
  halfYr.forEach((h, idx) => {
    const periods = h.yrs * 2;
    const halfRate = h.r / 2;
    const ci = Math.round(h.p * Math.pow(1 + halfRate / 100, periods) - h.p);
    const annualCi = Math.round(h.p * Math.pow(1 + h.r / 100, h.yrs) - h.p);
    qs.push(
      makeMcq(
        'MEDIUM',
        'Half-Yearly Compounding',
        `Calculate the compound interest on Rs. ${h.p} at ${h.r}% p.a. for ${h.yrs} year(s) when compounded half-yearly.`,
        `Rs. ${ci}`,
        [`Rs. ${annualCi}`, `Rs. ${ci + 120}`, `Rs. ${Math.max(50, ci - 90)}`],
        `Half-yearly rate = ${halfRate}%, periods = ${periods}. CI = ${h.p}×(1+${halfRate}/100)^${periods} - ${h.p} = Rs. ${ci}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): 3-year CI-SI diff, exponential doubling time, consecutive year CI ratio
  const diff3Yr = [
    { p: 10000, r: 10 },
    { p: 8000, r: 5 },
    { p: 20000, r: 10 },
    { p: 25000, r: 20 },
    { p: 16000, r: 5 },
  ];
  diff3Yr.forEach((d, idx) => {
    const diff = (d.p * d.r * d.r * (300 + d.r)) / 1000000;
    const twoYrDiff = (d.p * d.r * d.r) / 10000;
    qs.push(
      makeMcq(
        'HARD',
        '3-Year CI vs SI Difference',
        `Find the difference between compound interest and simple interest on Rs. ${d.p} at ${d.r}% p.a. for 3 years.`,
        `Rs. ${round2(diff)}`,
        [
          `Rs. ${round2(twoYrDiff)}`,
          `Rs. ${round2(twoYrDiff * 3)}`,
          `Rs. ${round2(diff + 50)}`,
        ],
        `3-year diff = P(r/100)²(3 + r/100) = ${d.p} × (${d.r}/100)² × (3 + ${d.r / 100}) = Rs. ${round2(diff)}.`,
        idx,
      ),
    );
  });

  const ciDouble = [
    { mult: 2, t: 4, target: 8 },
    { mult: 2, t: 5, target: 16 },
    { mult: 3, t: 6, target: 27 },
    { mult: 2, t: 7, target: 8 },
    { mult: 3, t: 4, target: 9 },
  ];
  ciDouble.forEach((cd, idx) => {
    const power = Math.round(Math.log(cd.target) / Math.log(cd.mult));
    const ans = cd.t * power;
    qs.push(
      makeMcq(
        'HARD',
        'Exponential Compounding Time',
        `At compound interest, a sum becomes ${cd.mult} times itself in ${cd.t} years. In how many years will it become ${cd.target} times itself?`,
        `${ans} years`,
        [`${cd.t * (cd.target / cd.mult) === ans + cd.t ? ans + 2 * cd.t : cd.t * (cd.target / cd.mult)} years`, `${ans + cd.t} years`, `${Math.max(2, ans - 2)} years`],
        `Since ${cd.target} = ${cd.mult}^${power}, it takes ${power} compounding cycles: ${power} × ${cd.t} = ${ans} years.`,
        idx + 5,
      ),
    );
  });

  return qs;
}

function buildRatioProportionQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): combining A:B & B:C, dividing sum in ratio
  const splitRatios = [
    { total: 1200, a: 3, b: 5 },
    { total: 2100, a: 4, b: 3 },
    { total: 3600, a: 5, b: 4 },
    { total: 4500, a: 2, b: 7 },
    { total: 5500, a: 6, b: 5 },
  ];
  splitRatios.forEach((sr, idx) => {
    const partA = (sr.total * sr.a) / (sr.a + sr.b);
    const partB = sr.total - partA;
    qs.push(
      makeMcq(
        'EASY',
        'Proportional Division',
        `Divide Rs. ${sr.total} between A and B in the ratio ${sr.a}:${sr.b}. What is A's share?`,
        `Rs. ${partA}`,
        [`Rs. ${partB}`, `Rs. ${partA + 100}`, `Rs. ${Math.round(sr.total / 2)}`],
        `A's share = ${sr.total} × (${sr.a} / (${sr.a} + ${sr.b})) = Rs. ${partA}.`,
        idx,
      ),
    );
  });

  const meanProp = [
    { a: 4, b: 16, m: 8 },
    { a: 9, b: 25, m: 15 },
    { a: 12, b: 27, m: 18 },
    { a: 8, b: 32, m: 16 },
    { a: 18, b: 50, m: 30 },
  ];
  meanProp.forEach((mp, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Mean Proportional',
        `Find the mean proportional between ${mp.a} and ${mp.b}.`,
        `${mp.m}`,
        [`${(mp.a + mp.b) / 2 === mp.m + 4 ? (mp.a + mp.b) / 2 + 2 : (mp.a + mp.b) / 2}`, `${mp.m + 4}`, `${mp.m - 3}`],
        `Mean proportional = √(${mp.a} × ${mp.b}) = √${mp.a * mp.b} = ${mp.m}.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): A:B and B:C -> A:C + coin denomination ratios
  const chainRatios = [
    { a: 2, b1: 3, b2: 4, c: 5 },
    { a: 3, b1: 4, b2: 6, c: 7 },
    { a: 5, b1: 6, b2: 9, c: 10 },
    { a: 4, b1: 5, b2: 10, c: 11 },
    { a: 7, b1: 8, b2: 12, c: 13 },
  ];
  chainRatios.forEach((cr, idx) => {
    const num = cr.a * cr.b2;
    const den = cr.b1 * cr.c;
    // simplify
    let x = num;
    let y = den;
    while (y) {
      const t = y;
      y = x % y;
      x = t;
    }
    const g = x;
    const ans = `${num / g}:${den / g}`;
    qs.push(
      makeMcq(
        'MEDIUM',
        'Chain Ratios',
        `If A : B = ${cr.a} : ${cr.b1} and B : C = ${cr.b2} : ${cr.c}, find A : C in simplest form.`,
        ans,
        [`${cr.a}:${cr.c}`, `${den / g}:${num / g}`, `${num / g + 1}:${den / g + 2}`],
        `A/C = (A/B) × (B/C) = (${cr.a}/${cr.b1}) × (${cr.b2}/${cr.c}) = ${num}/${den} = ${ans}.`,
        idx,
      ),
    );
  });

  const coinCases = [
    { r1: 2, r2: 3, r5: 4, total: 140 }, // unit = 2+6+20 = 28 -> k=5 -> 5-rupee = 20
    { r1: 5, r2: 4, r5: 2, total: 230 }, // unit = 5+8+10 = 23 -> k=10 -> 5-rupee = 20
    { r1: 3, r2: 4, r5: 5, total: 216 }, // unit = 3+8+25 = 36 -> k=6 -> 5-rupee = 30
    { r1: 4, r2: 3, r5: 2, total: 160 }, // unit = 4+6+10 = 20 -> k=8 -> 5-rupee = 16
    { r1: 1, r2: 2, r5: 3, total: 200 }, // unit = 1+4+15 = 20 -> k=10 -> 5-rupee = 30
  ];
  coinCases.forEach((cc, idx) => {
    const unitVal = cc.r1 * 1 + cc.r2 * 2 + cc.r5 * 5;
    const k = cc.total / unitVal;
    const fiveCoins = cc.r5 * k;
    qs.push(
      makeMcq(
        'MEDIUM',
        'Coin Denomination Ratios',
        `A wallet contains Rs. 1, Rs. 2, and Rs. 5 coins in the ratio ${cc.r1}:${cc.r2}:${cc.r5} totaling Rs. ${cc.total}. How many Rs. 5 coins are in the wallet?`,
        `${fiveCoins}`,
        [`${cc.r2 * k}`, `${cc.r1 * k}`, `${fiveCoins + 5}`],
        `Value per unit = 1(${cc.r1}) + 2(${cc.r2}) + 5(${cc.r5}) = Rs. ${unitVal}. Multiplier k = ${cc.total}/${unitVal} = ${k}. Rs. 5 coins = ${cc.r5}×${k} = ${fiveCoins}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): income-expenditure-savings + ratio modification by addition
  const incExpCases = [
    { i1: 5, i2: 3, e1: 3, e2: 1, save: 4000 }, // 5x - 3y = 4000, 3x - y = 4000 => x = 2000 -> A inc = 10000
    { i1: 7, i2: 5, e1: 5, e2: 3, save: 6000 }, // diff 2x=2y => x=3000 -> A inc = 21000
    { i1: 4, i2: 3, e1: 3, e2: 2, save: 5000 }, // x = 5000 -> A inc = 20000
    { i1: 6, i2: 5, e1: 4, e2: 3, save: 3000 }, // 2x=2y -> x=1500 -> A inc = 9000
    { i1: 8, i2: 5, e1: 5, e2: 3, save: 2400 }, // 8x-5y=2400, 5x-3y=2400 => x=4800 -> A inc = 38400
  ];
  incExpCases.forEach((ie, idx) => {
    // Solve i1*x - e1*y = save; i2*x - e2*y = save
    const det = -ie.i1 * ie.e2 + ie.e1 * ie.i2;
    const x = (ie.save * (-ie.e2 + ie.e1)) / det;
    const incA = Math.round(ie.i1 * x);
    const incB = Math.round(ie.i2 * x);
    qs.push(
      makeMcq(
        'HARD',
        'Income, Expenditure & Savings',
        `The monthly incomes of A and B are in the ratio ${ie.i1}:${ie.i2} and their expenditures are in the ratio ${ie.e1}:${ie.e2}. If each saves Rs. ${ie.save} per month, find A's monthly income.`,
        `Rs. ${incA}`,
        [`Rs. ${incB}`, `Rs. ${incA + 2000}`, `Rs. ${Math.max(2000, incA - 3000)}`],
        `Solving ${ie.i1}x - ${ie.e1}y = ${ie.save} and ${ie.i2}x - ${ie.e2}y = ${ie.save} yields x = ${Math.round(x)}, so A's income = ${ie.i1}×${Math.round(x)} = Rs. ${incA}.`,
        idx,
      ),
    );
  });

  const modRatioCases = [
    { a: 3, b: 5, add: 10, na: 5, nb: 7 }, // (3x+10)/(5x+10) = 5/7 => 21x+70=25x+50 => 4x=20 => x=5 => small=15
    { a: 2, b: 3, add: 8, na: 4, nb: 5 }, // 10x+40=12x+32 => 2x=8 => x=4 => small=8
    { a: 4, b: 7, add: 12, na: 2, nb: 3 }, // 12x+36=14x+24 => 2x=12 => x=6 => small=24
    { a: 3, b: 4, add: 15, na: 6, nb: 7 }, // 21x+105=24x+90 => 3x=15 => x=5 => small=15
    { a: 5, b: 9, add: 14, na: 3, nb: 5 }, // 25x+70=27x+42 => 2x=28 => x=14 => small=70
  ];
  modRatioCases.forEach((mr, idx) => {
    const x = (mr.add * (mr.nb - mr.na)) / (mr.b * mr.na - mr.a * mr.nb);
    const small = mr.a * x;
    const large = mr.b * x;
    qs.push(
      makeMcq(
        'HARD',
        'Ratio Transformation',
        `Two numbers are in the ratio ${mr.a}:${mr.b}. If ${mr.add} is added to both numbers, the new ratio becomes ${mr.na}:${mr.nb}. Find the smaller original number.`,
        `${small}`,
        [`${large === small + mr.add ? large + 5 : large}`, `${small + mr.add}`, `${Math.max(2, small - 4)}`],
        `(${mr.a}x + ${mr.add}) / (${mr.b}x + ${mr.add}) = ${mr.na}/${mr.nb} => x = ${x}. Smaller number = ${mr.a}×${x} = ${small}.`,
        idx + 5,
      ),
    );
  });

  return qs;
}

export const QUANT_PART_2: Record<string, TopicCurriculumContent> = {
  'Profit and Loss': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 35,
    summary: 'Master cost/selling price calculations, equal-SP loss invariant, article equivalence, dishonest weights, and multi-stage margins.',
    introduction: 'Profit and Loss translates percentage changes directly into commercial margins. Almost every trap stems from computing percentages on Selling Price instead of Cost Price.',
    prerequisites: ['Percentages and multiplier fractions', 'Ratio manipulation'],
    conceptExplanation: 'Profit and Loss percentages are always anchored to Cost Price (CP) unless explicitly stated otherwise. When two items are sold at the exact same SP with one gaining x% and the other losing x%, the transaction always yields a net loss of x²/100%.',
    subtopics: [
      { title: 'Cost Price, Selling Price & Margins', summary: 'Computing CP, SP, and profit/loss % anchored to CP.' },
      { title: 'Equal Selling Price Invariant', summary: 'Applying x²/100% net loss when SPs match.' },
      { title: 'Article Quantity Equivalence', summary: 'Solving CP of m items = SP of n items.' },
      { title: 'Dishonest Weight Manipulation', summary: 'Actual cost vs. billed weight profit calculations.' },
      { title: 'Multi-Stage Supply Chains', summary: 'Chaining sequential manufacturer-wholesaler-retailer markups.' },
    ],
    formulas: [
      { title: 'Profit / Loss %', expression: 'Profit% = ((SP - CP) / CP) × 100', usageNotes: 'Always divide by Cost Price, never Selling Price.' },
      { title: 'Equal SP Loss Rule', expression: 'Net Loss % = (x² / 100)%', usageNotes: 'Valid when two items share identical Selling Price with +x% and -x%.' },
      { title: 'Dishonest Weight Profit', expression: 'Profit% = ((True Weight - False Weight) / False Weight) × 100', usageNotes: 'The dealer only pays for the false weight delivered.' },
    ],
    shortcuts: [
      'Use fractional multipliers: 20% profit -> SP = (6/5)CP, so CP = (5/6)SP.',
      'For "CP of 15 = SP of 12", treat 12 as the cost denominator: (15-12)/12 = 25% profit.',
    ],
    commonMistakes: [
      'Dividing profit by Selling Price instead of Cost Price.',
      'Thinking +20% on one item and -20% on another at the same SP breaks even.',
    ],
    revisionRecommendations: 'Drill dishonest-weight problems and equal-SP problems.',
    examples: [
      {
        title: 'Dishonest Weight Profit',
        problemStatement: 'A trader sells at cost price but delivers 800g instead of 1000g. Find actual profit %.',
        solutionSteps: [
          'Cost incurred for 800g = 800 units; billed for 1000g = 1000 units.',
          'Profit = 1000 - 800 = 200 units.',
          'Profit% = (200 / 800) × 100 = 25%.',
        ],
        finalAnswer: '25%',
        difficulty: 'HARD',
      },
      {
        title: 'Article Equivalence',
        problemStatement: 'CP of 20 items equals SP of 16 items. Find profit %.',
        solutionSteps: [
          'Let CP of 1 item = Rs. 1 -> CP of 16 items = 16, SP of 16 items = 20.',
          'Profit% = ((20 - 16) / 16) × 100 = 25%.',
        ],
        finalAnswer: '25% profit',
        difficulty: 'MEDIUM',
      },
    ],
    questions: buildProfitLossQuestions(),
  },
  'Discount': {
    difficulty: 'EASY',
    estimatedMinutes: 25,
    summary: 'Compute single and successive discounts, promotional free-item offers, and MP-to-CP markup margins.',
    introduction: 'Discount questions bridge Marked Price (MP) and Selling Price (SP), frequently paired with profit targets on Cost Price.',
    prerequisites: ['Percentages', 'Profit and Loss basics'],
    conceptExplanation: 'Discounts always operate on Marked Price (SP = MP × (1 - d/100)), whereas profit operates on Cost Price (SP = CP × (1 + p/100)). Equating these two expressions for SP immediately gives the universal ratio CP / MP = (100 - d) / (100 + p).',
    subtopics: [
      { title: 'Single Discount & MP Recovery', summary: 'Converting between Marked Price and Selling Price.' },
      { title: 'Successive Discounts', summary: 'Computing single equivalent discount d1 + d2 - d1d2/100.' },
      { title: 'Promotional Offers (Buy X Get Y Free)', summary: 'Evaluating effective percentage discount over total items.' },
      { title: 'Markup vs. Discount Equilibrium', summary: 'Linking MP, CP, discount %, and target profit %.' },
    ],
    formulas: [
      { title: 'Equivalent Successive Discount', expression: 'D_eq = d1 + d2 - (d1 × d2) / 100', usageNotes: 'Always strictly less than d1 + d2.' },
      { title: 'CP to MP Ratio', expression: 'CP / MP = (100 - Discount%) / (100 + Profit%)', usageNotes: 'Solves markup-after-discount problems in one step.' },
    ],
    shortcuts: [
      'For "Buy 3 Get 1 Free", divide free items by total items (1 / 4 = 25%).',
      'Use CP/MP = (100 - d)/(100 + p) whenever discount and profit % are both given.',
    ],
    commonMistakes: [
      'Dividing free items by purchased items (1/3) instead of total received (1/4).',
      'Applying discount on Cost Price instead of Marked Price.',
    ],
    revisionRecommendations: 'Practice 5 markup-discount equilibrium questions using CP/MP.',
    examples: [
      {
        title: 'Successive Trade Discounts',
        problemStatement: 'Find the single equivalent discount for 20% followed by 10%.',
        solutionSteps: ['Apply d1 + d2 - d1·d2/100 = 20 + 10 - 200/100 = 28%.'],
        finalAnswer: '28%',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Markup for Target Profit',
        problemStatement: 'How much above CP should goods be marked to earn 20% profit after a 20% discount?',
        solutionSteps: [
          'CP / MP = (100 - 20) / (100 + 20) = 80 / 120 = 2 / 3.',
          'Markup = (3 - 2) / 2 × 100 = 50%.',
        ],
        finalAnswer: '50% above CP',
        difficulty: 'HARD',
      },
    ],
    questions: buildDiscountQuestions(),
  },
  'Simple Interest': {
    difficulty: 'EASY',
    estimatedMinutes: 25,
    summary: 'Solve linear simple interest, sum doubling periods, rate differentials, two-timestamp snapshots, and split principals.',
    introduction: 'Simple Interest grows linearly each year on the original principal alone, making difference-based shortcuts extraordinarily fast.',
    prerequisites: ['Percentage calculation', 'Linear equations in one variable'],
    conceptExplanation: 'Under Simple Interest, each year adds the exact same rupee amount (P × R / 100). Thus the difference between amounts at two different years directly reveals the annual interest, letting you step backward to Year 0 to recover Principal.',
    subtopics: [
      { title: 'SI & Amount Fundamentals', summary: 'Calculating SI = PRT/100 and Amount = P + SI.' },
      { title: 'Doubling & Tripling Time', summary: 'Proportional growth of (n - 1)P.' },
      { title: 'Rate Differential Impacts', summary: 'Computing P directly from extra interest earned.' },
      { title: 'Two-Timestamp Amount Deduction', summary: 'Subtracting amounts across years to find annual SI and Principal.' },
      { title: 'Split-Principal Investments', summary: 'Solving two-rate interest allocations via alligation or equations.' },
    ],
    formulas: [
      { title: 'Simple Interest Formula', expression: 'SI = (P × R × T) / 100', usageNotes: 'Rate R is per annum and Time T is in years.' },
      { title: 'Multiplier Time Rule', expression: 'T2 / T1 = (n2 - 1) / (n1 - 1)', usageNotes: 'Relates times to become n1 and n2 times at identical SI rate.' },
    ],
    shortcuts: [
      'Think of SI as a total percentage R×T% of Principal.',
      'For split principals, pretend all money is at the lower rate and divide excess SI by rate difference.',
    ],
    commonMistakes: [
      'Using n2 / n1 instead of (n2 - 1) / (n1 - 1) in sum-doubling problems.',
      'Confusing Amount (P + SI) with Interest (SI) when solving for Principal.',
    ],
    revisionRecommendations: 'Practice two-timestamp amount snapshots and split-principal problems.',
    examples: [
      {
        title: 'Two-Timestamp Principal & Rate',
        problemStatement: 'A sum amounts to Rs. 2400 in 2 years and Rs. 3000 in 5 years at SI. Find rate.',
        solutionSteps: [
          '3 years of SI = 3000 - 2400 = Rs. 600 -> 1 year SI = Rs. 200.',
          'Principal = 2400 - 2(200) = Rs. 2000.',
          'Rate = (200 / 2000) × 100 = 10% p.a.',
        ],
        finalAnswer: '10% p.a.',
        difficulty: 'HARD',
      },
      {
        title: 'Sum Multiplier',
        problemStatement: 'A sum doubles in 8 years at SI. When will it triple?',
        solutionSteps: ['To double (+1P) takes 8 yrs; to triple (+2P) takes 2 × 8 = 16 yrs.'],
        finalAnswer: '16 years',
        difficulty: 'MEDIUM',
      },
    ],
    questions: buildSimpleInterestQuestions(),
  },
  'Compound Interest': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 35,
    summary: 'Compute annual/half-yearly compounding, 2-year and 3-year CI-SI differences, and exponential doubling cycles.',
    introduction: 'Compound Interest applies interest on previously accrued interest, creating geometric growth common across banking and campus quant exams.',
    prerequisites: ['Exponents and powers', 'Successive percentages'],
    conceptExplanation: 'Under Compound Interest, Amount grows exponentially by (1 + r/100) every compounding period. When compounded half-yearly, halve the annual rate and double the number of years. For 2-year and 3-year CI-SI differences, closed-form identities eliminate tedious power expansion.',
    subtopics: [
      { title: 'Annual Compounding & Amount', summary: 'Using A = P(1 + r/100)^n.' },
      { title: 'Half-Yearly & Quarterly Compounding', summary: 'Scaling rate and compounding periods cleanly.' },
      { title: '2-Year & 3-Year CI-SI Difference', summary: 'Closed-form P(r/100)² and P(r/100)²(3 + r/100) formulas.' },
      { title: 'Exponential Doubling Cycles', summary: 'Equal time intervals multiply principal by constant factors.' },
    ],
    formulas: [
      { title: '2-Year CI - SI Difference', expression: 'CI2 - SI2 = P × (r / 100)²', usageNotes: 'Represents the second-year interest on the first-year interest.' },
      { title: '3-Year CI - SI Difference', expression: 'CI3 - SI3 = P × (r / 100)² × (3 + r / 100)', usageNotes: 'Exact difference over 3 annual periods.' },
    ],
    shortcuts: [
      'For 2 years at r%, effective CI% is simply r + r + r²/100 (e.g., 10% -> 21%).',
      'If a sum doubles in t years under CI, it becomes 2^k times in k·t years.',
    ],
    commonMistakes: [
      'Forgetting to halve the rate when doubling periods for half-yearly compounding.',
      'Confusing CI - SI for 3 years as 3 times the 2-year difference.',
    ],
    revisionRecommendations: 'Drill 3-year CI-SI differences and half-yearly compounding problems.',
    examples: [
      {
        title: '3-Year CI vs SI Difference',
        problemStatement: 'Find CI - SI on Rs. 10,000 at 10% p.a. for 3 years.',
        solutionSteps: [
          'Apply P(r/100)²(3 + r/100) = 10000 × (0.1)² × 3.1.',
          '= 10000 × 0.01 × 3.1 = Rs. 310.',
        ],
        finalAnswer: 'Rs. 310',
        difficulty: 'HARD',
      },
      {
        title: 'Half-Yearly Compounding',
        problemStatement: 'Find CI on Rs. 10,000 at 20% p.a. compounded half-yearly for 1 year.',
        solutionSteps: [
          'Half-yearly rate = 10%, periods = 2.',
          'Amount = 10000 × 1.1² = 12100 -> CI = Rs. 2100.',
        ],
        finalAnswer: 'Rs. 2100',
        difficulty: 'MEDIUM',
      },
    ],
    questions: buildCompoundInterestQuestions(),
  },
  'Ratio and Proportion': {
    difficulty: 'EASY',
    estimatedMinutes: 30,
    summary: 'Combine chain ratios, compute mean/third proportionals, solve coin denomination counts, and model income-expenditure-savings.',
    introduction: 'Ratio and Proportion provides the structural backbone for Partnership, Ages, Mixtures, and Time & Work.',
    prerequisites: ['Fractions and simplification', 'Two-variable linear equations'],
    conceptExplanation: 'A ratio compares two quantities of the same unit. To combine A:B and B:C, equalize the common term B via LCM. In proportion problems with fixed savings, setting up two linear equations for Income - Expenditure = Savings preserves exact scaling.',
    subtopics: [
      { title: 'Proportional Division', summary: 'Splitting totals accurately across ratio shares.' },
      { title: 'Chain Ratios (A:B:C)', summary: 'Linking overlapping ratios via LCM.' },
      { title: 'Mean, Third & Fourth Proportionals', summary: 'Solving a:b :: b:c and a:b :: c:d.' },
      { title: 'Coin Denomination Counts', summary: 'Converting coin count ratios into rupee-value units.' },
      { title: 'Income, Expenditure & Savings', summary: 'Solving simultaneous ratio systems when savings are fixed.' },
    ],
    formulas: [
      { title: 'Mean Proportional', expression: 'x = √(a × b)', usageNotes: 'Satisfies a/x = x/b.' },
      { title: 'Fourth Proportional', expression: 'd = (b × c) / a', usageNotes: 'Satisfies a : b :: c : d.' },
    ],
    shortcuts: [
      'Cross-multiply (a1·b2 - a2·b1) when solving ratio transformation equations.',
      'For coin ratios, multiply count ratio by coin face value before dividing total rupees.',
    ],
    commonMistakes: [
      'Adding raw coin ratios without multiplying by coin values (Rs. 2, Rs. 5).',
      'Using the same multiplier k for both income ratio and expenditure ratio.',
    ],
    revisionRecommendations: 'Practice income-expenditure two-variable systems and coin denomination splits.',
    examples: [
      {
        title: 'Coin Denomination Breakdown',
        problemStatement: 'Rs. 1, Rs. 2, Rs. 5 coins in ratio 2:3:4 total Rs. 140. Find count of Rs. 5 coins.',
        solutionSteps: [
          'Unit value = 2(1) + 3(2) + 4(5) = 2 + 6 + 20 = Rs. 28.',
          'Multiplier k = 140 / 28 = 5 -> Rs. 5 coins = 4 × 5 = 20.',
        ],
        finalAnswer: '20 coins',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Ratio Transformation',
        problemStatement: 'Numbers in ratio 3:5 become 5:7 after adding 10 to each. Find smaller number.',
        solutionSteps: [
          'Difference in parts stays 2 (5-3 = 7-5 = 2); ratio rises by 2 parts for +10.',
          '1 part = 5 -> smaller number = 3 × 5 = 15.',
        ],
        finalAnswer: '15',
        difficulty: 'HARD',
      },
    ],
    questions: buildRatioProportionQuestions(),
  },
};
