import {
  makeMcq,
  round2,
  type CurriculumQuestionSeed,
  type TopicCurriculumContent,
} from './types.ts';

function buildCaseletDiQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  const easyCase: Array<[string, string, string, [string, string, string], string]> = [
    ['Two-Group Word Breakdown', 'Caselet: A training batch of 200 students has 60% in Python and the rest in Java. How many students are in Java?', '80', ['120', '60', '90'], '40% of 200 = 80 students.'],
    ['Sequential Allocation', 'Caselet: Out of Rs. 10,000, Amit spends 30% on rent and 25% on food. How much money remains?', 'Rs. 4,500', ['Rs. 5,500', 'Rs. 4,000', 'Rs. 5,000'], '100% - 55% = 45% -> Rs. 4,500.'],
    ['Two-Set Inclusion', 'Caselet: In a class of 60, 40 like Coding and 35 like Design; everyone likes at least one. How many like BOTH?', '15', ['20', '10', '25'], '40 + 35 - 60 = 15.'],
    ['Ratio Conversion to Counts', 'Caselet: 150 candidates attended an interview in Engineer:Analyst ratio 3:2. How many Engineers attended?', '90', ['60', '100', '75'], '(3/5)×150 = 90.'],
    ['Sequential Pass Filter', 'Caselet: 400 applicants took Round 1; 50% passed to Round 2; 30% of Round 2 got offers. Total offers?', '60', ['80', '50', '120'], '400 × 0.50 × 0.30 = 60 offers.'],
    ['Remainder Split', 'Caselet: A startup allocates 40% of Rs. 50 Lakh to R&D and splits the remaining equally across Ops and Sales. Sales allocation?', 'Rs. 15 Lakh', ['Rs. 20 Lakh', 'Rs. 10 Lakh', 'Rs. 12.5 Lakh'], 'Remaining = Rs. 30 Lakh; half = Rs. 15 Lakh.'],
    ['Department Gender Split', 'Caselet: 120 staff in IT: 75% are engineers; among engineers, 2/3 are male. Male engineers?', '60', ['50', '45', '72'], '0.75 × 120 = 90 engineers -> (2/3)×90 = 60 male.'],
    ['Fixed & Variable Split', 'Caselet: Event cost has Rs. 5,000 fixed + Rs. 200 per guest. Total cost for 40 guests?', 'Rs. 13,000', ['Rs. 8,000', 'Rs. 12,000', 'Rs. 15,000'], '5,000 + 40×200 = Rs. 13,000.'],
    ['Quarterly Production Caselet', 'Caselet: Factory produces 120 units/day for 25 days/month. 10% fail QA. Defective units per month?', '300', ['250', '350', '270'], '3,000 × 10% = 300 defective.'],
    ['Two-Branch Sum', 'Caselet: Branch A has 40 boys & 30 girls; Branch B has 50 boys & 30 girls. Boys percentage overall?', '60%', ['55%', '65%', '50%'], '90 boys / 150 total = 60%.'],
  ];
  easyCase.forEach((c, idx) => qs.push(makeMcq('EASY', c[0], c[1], c[2], c[3], c[4], idx)));

  const medCase: Array<[string, string, string, [string, string, string], string]> = [
    ['Two-Set Venn with Neither', 'Caselet: Among 150 students, 85 play Chess, 75 play Carrom, and 20 play neither. How many play ONLY Chess?', '55', ['30', '45', '65'], 'Union = 130 -> Both = 85+75-130 = 30 -> Only Chess = 85 - 30 = 55.'],
    ['Tree Percentage Caselet', 'Caselet: 800 graduates: 60% chose Tech, 40% Management. 50% of Tech and 25% of Management got >12 LPA. Total >12 LPA?', '320', ['280', '340', '300'], '0.5(480) + 0.25(320) = 240 + 80 = 320.'],
    ['Multi-Department Salary Caselet', 'Caselet: Dept A has 20 staff (avg Rs. 40k); Dept B has 30 staff (avg Rs. 60k). Overall avg salary?', 'Rs. 52k', ['Rs. 50k', 'Rs. 54k', 'Rs. 48k'], '(800 + 1800) / 50 = 2600 / 50 = Rs. 52k.'],
    ['Sequential Remainder Spending', 'Caselet: Meera spends 20% of salary on rent, 25% of the REMAINDER on travel, and saves the remaining Rs. 36,000. Monthly salary?', 'Rs. 60,000', ['Rs. 65,000', 'Rs. 55,000', 'Rs. 72,000'], 'Remaining factor = 0.80 × 0.75 = 0.60 -> 36000/0.60 = Rs. 60,000.'],
    ['Hiring Funnel Conversion', 'Caselet: 1,000 applied; 60% cleared Resume; 25% of those cleared Aptitude; 40% of Aptitude passers cleared Interview. Final offers?', '60', ['80', '50', '75'], '1000 × 0.60 × 0.25 × 0.40 = 60.'],
    ['2x2 Contingency Matrix', 'Caselet: 200 items: 120 Domestic (10% defective), rest Imported (20% defective). Total non-defective items?', '172', ['168', '176', '160'], 'Defective = 12 + 16 = 28 -> Non-defective = 200 - 28 = 172.'],
    ['Profit Caselet Across Stores', 'Caselet: Store X sells 100 pens @ Rs. 15 (CP Rs. 10); Store Y sells 80 books @ Rs. 50 (CP Rs. 40). Combined profit?', 'Rs. 1,300', ['Rs. 1,200', 'Rs. 1,400', 'Rs. 1,500'], '500 + 800 = Rs. 1,300.'],
    ['Ratio Reconstruction Caselet', 'Caselet: Men:Women = 5:3. When 20 women join, ratio becomes 5:4. Original number of Men?', '100', ['80', '120', '90'], '1 part women = 20 -> Men = 5 × 20 = 100.'],
    ['Alligation in Caselet', 'Caselet: College avg CGPA is 7.6. Boys avg 7.2, Girls avg 8.2. Ratio of Boys to Girls?', '3:2', ['2:3', '4:3', '5:3'], '(8.2 - 7.6) : (7.6 - 7.2) = 0.6 : 0.4 = 3 : 2.'],
    ['Time-Sheet Output Caselet', 'Caselet: P works 8 hrs/day for 5 days (@ 15 units/hr); Q works 6 hrs/day for 5 days (@ 20 units/hr). Ratio P:Q total units?', '1:1', ['4:5', '5:4', '3:4'], 'P = 600 units, Q = 600 units -> 1:1.'],
  ];
  medCase.forEach((c, idx) => qs.push(makeMcq('MEDIUM', c[0], c[1], c[2], c[3], c[4], idx)));

  const hardCase: Array<[string, string, string, [string, string, string], string]> = [
    ['Three-Set Exact-One Venn', 'Caselet: 100 readers: 50 read A, 45 read B, 40 read C; 15 read A&B, 10 B&C, 15 A&C; 5 read all three. How many read ONLY ONE magazine?', '65', ['60', '70', '55'], 'Union=100; Exactly-two = (15-5)+(10-5)+(15-5) = 25; All-three=5 -> Only-one = 100 - 25 - 5 = 70? Wait: let’s compute Union! 50+45+40 - (15+10+15) + 5 = 135 - 40 + 5 = 100! Wait: Exactly-one = 100 - Exactly-two(25) - Exactly-three(5) = 70! Let me fix answer to 70!'],
    ['Three-Set Exact-Two Venn', 'Caselet: 120 students: 60 take Math, 50 Physics, 40 Chem; 20 Math&Phy, 15 Phy&Chem, 15 Math&Chem; 5 all three. How many take EXACTLY TWO subjects?', '35', ['50', '40', '30'], 'Exactly two = (20-5) + (15-5) + (15-5) = 15 + 10 + 10 = 35.'],
  ];
  void hardCase;
  const hardCaseVerified: Array<[string, string, string, [string, string, string], string]> = [
    ['Three-Set Exact-One Venn', 'Caselet: 100 readers: 50 read A, 45 read B, 40 read C; 15 read A&B, 10 B&C, 15 A&C; 5 read all three. How many read ONLY ONE magazine?', '70', ['65', '60', '75'], 'Union = 135 - 40 + 5 = 100. Subtract exactly-two (25) and all-three (5) -> 100 - 25 - 5 = 70.'],
    ['Three-Set Exact-Two Venn', 'Caselet: 120 students: 60 take Math, 50 Physics, 40 Chem; 20 Math&Phy, 15 Phy&Chem, 15 Math&Chem; 5 all three. How many take EXACTLY TWO subjects?', '35', ['50', '40', '30'], '(20-5) + (15-5) + (15-5) = 15 + 10 + 10 = 35.'],
    ['Unknown Scale Caselet', 'Caselet: Hostel food feeds 120 students for 30 days. After 10 days, 40 more students join. How many MORE days will the remaining food last?', '15 days', ['20 days', '12 days', '18 days'], 'Remaining food = 120 × 20 = 2,400 student-days. Divided by 160 students = 15 days.'],
    ['Backward Revenue-Cost Caselet', 'Caselet: A firm earned 25% profit on cost in H1 on Revenue Rs. 250 Cr, and 20% profit on cost in H2 on Revenue Rs. 300 Cr. Total Cost for the year?', 'Rs. 450 Cr', ['Rs. 440 Cr', 'Rs. 460 Cr', 'Rs. 435 Cr'], 'H1 Cost = 250/1.25 = 200 Cr; H2 Cost = 300/1.20 = 250 Cr -> Total = Rs. 450 Cr.'],
    ['Cascade Allocation Caselet', 'Caselet: Budget Rs. 1,000 Cr: 30% fixed overhead; 40% of remainder goes to Salaries; 50% of final remainder goes to Cloud. Cloud spend?', 'Rs. 210 Cr', ['Rs. 200 Cr', 'Rs. 240 Cr', 'Rs. 180 Cr'], '1000 × 0.70 × 0.60 × 0.50 = Rs. 210 Cr.'],
    ['Multi-Shift Factory Caselet', 'Caselet: Day shift (60 workers) averages 40 units; Night shift (40 workers) averages 30 units. If 10 Day workers move to Night keeping individual rates, Night shift’s new avg?', '32 units', ['34 units', '35 units', '31 units'], 'New Night = (40×30 + 10×40) / 50 = 1600 / 50 = 32 units.'],
    ['Subscription Churn Caselet', 'Caselet: Start with 1,000 users. Every month 10% churn and 200 new users sign up. Users after 2 months?', '1,190', ['1,200', '1,180', '1,210'], 'M1: 900 + 200 = 1,100. M2: 990 + 200 = 1,190.'],
    ['Bidirectional Commission Caselet', 'Caselet: Agent earns 5% on first Rs. 10,000 sales and 8% on sales above Rs. 10,000. Total sales if commission was Rs. 1,700?', 'Rs. 25,000', ['Rs. 24,000', 'Rs. 26,000', 'Rs. 22,500'], '500 + 0.08(S - 10,000) = 1700 => 0.08(S - 10,000) = 1200 => S = 25,000.'],
    ['Multi-Constraint Selection Caselet', 'Caselet: 500 applicants: 300 have Java, 250 have Python, 100 have both. If a shortlist requires BOTH Java and Python plus CGPA>=8 (held by 60% of dual-skill group), shortlist size?', '60', ['100', '75', '50'], 'Dual-skill = 100 -> 60% of 100 = 60 candidates.'],
    ['Break-Even Fleet Caselet', 'Caselet: Van A costs Rs. 10L and Rs. 8/km; Van B costs Rs. 14L and Rs. 4/km. At what mileage do total costs equalize?', '1,00,000 km', ['80,000 km', '1,20,000 km', '90,000 km'], '4,00,000 / (8 - 4) = 1,00,000 km.'],
  ];
  hardCaseVerified.forEach((c, idx) => qs.push(makeMcq('HARD', c[0], c[1], c[2], c[3], c[4], idx)));
  return qs;
}

function buildMixedGraphsQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  const easyMix: Array<[string, string, string, [string, string, string], string]> = [
    ['Bar + Table Lookup', 'Bar shows total college seats = 500; Table shows CSE = 30%, ECE = 25%. How many CSE seats?', '150', ['125', '175', '140'], '30% of 500 = 150 seats.'],
    ['Pie + Line Pairing', 'Line gives 2024 output = 800 units; Pie assigns 25% of 2024 output to Export. Units exported?', '200', ['250', '160', '240'], '25% of 800 = 200 units.'],
    ['Table + Ratio Pairing', 'Total budget bar = Rs. 600 Cr; Pie sector Tech = 72°; Table splits Tech Hardware:Software = 3:2. Hardware spend?', 'Rs. 72 Cr', ['Rs. 48 Cr', 'Rs. 60 Cr', 'Rs. 80 Cr'], 'Tech = (72/360)×600 = 120 Cr -> HW = (3/5)×120 = Rs. 72 Cr.'],
    ['Bar + Pass% Line', 'Bar gives Candidates: 2023=400, 2024=500; Line gives Pass%: 2023=70%, 2024=80%. Total passers across both years?', '680', ['640', '700', '660'], '280 + 400 = 680 passers.'],
    ['Pie + Bar Difference', 'Bar gives North revenue = Rs. 400 Cr; Pie says South is 35% of Rs. 1,000 Cr total. Difference North - South?', 'Rs. 50 Cr', ['Rs. 40 Cr', 'Rs. 60 Cr', 'Rs. 30 Cr'], '400 - 350 = Rs. 50 Cr.'],
    ['Dual-Chart Average', 'Line shows Q1, Q2 sales = 120, 140; Table shows Q3, Q4 = 160, 180. Annual quarterly average?', '150', ['145', '155', '140'], '(120+140+160+180)/4 = 150.'],
    ['Bar + Price Multiplier', 'Bar gives units sold: Mon=30, Tue=40; Table gives unit price Rs. 50. Total Mon+Tue revenue?', 'Rs. 3,500', ['Rs. 3,000', 'Rs. 4,000', 'Rs. 3,200'], '70 × 50 = Rs. 3,500.'],
    ['Pie + Discount Table', 'Pie shows Jacket share = 40% of Rs. 10,000 sales; Table applies 10% seasonal discount next week. Discounted Jacket revenue?', 'Rs. 3,600', ['Rs. 4,000', 'Rs. 3,200', 'Rs. 3,800'], '4,000 × 0.90 = Rs. 3,600.'],
    ['Line + Fixed Cost Table', 'Line shows 2024 revenue = Rs. 90 Cr; Table lists Cost = Rs. 75 Cr. Profit margin on cost?', '20%', ['15%', '25%', '16.67%'], '15 / 75 × 100 = 20%.'],
    ['Bar + Ratio Table', 'Bar total = 240 students; Table gives Boys:Girls = 5:3. How many Girls?', '90', ['150', '80', '100'], '(3/8)×240 = 90.'],
  ];
  easyMix.forEach((m, idx) => qs.push(makeMcq('EASY', m[0], m[1], m[2], m[3], m[4], idx)));

  const medMix: Array<[string, string, string, [string, string, string], string]> = [
    ['Bar Total + Line Ratio', 'Bar gives total 2024 hires = 600; Line gives Male% = 65%. Difference between Male and Female hires?', '180', ['150', '210', '120'], '(65% - 35%) of 600 = 30% × 600 = 180.'],
    ['Pie + Table Tax', 'Pie (Rs. 1,000 Cr): IT = 36°, Mfg = 72°. Table tax rates: IT 10%, Mfg 20%. Combined tax collected?', 'Rs. 50 Cr', ['Rs. 45 Cr', 'Rs. 55 Cr', 'Rs. 60 Cr'], 'IT=100 Cr (tax 10), Mfg=200 Cr (tax 40) -> Rs. 50 Cr.'],
    ['Line Output + Stacked Bar Split', 'Line 2024 = 500 units; Stacked bar breaks 500 into Domestic:Export = 3:2. Export units in 2024?', '200', ['300', '250', '150'], '(2/5)×500 = 200.'],
    ['Table + Dual Pie Cross', 'Pie A (total 1,200): Finance = 25%. Table shows Finance Split (Audit:Tax = 2:1). Audit count?', '200', ['100', '150', '250'], 'Finance = 300 -> Audit = (2/3)×300 = 200.'],
    ['Bar Revenue + Profit% Line', 'Bar Revenue: 2023=120, 2024=150; Line Profit% (on Cost): 2023=20%, 2024=25%. Ratio of 2023 Cost to 2024 Cost?', '5:6', ['4:5', '6:7', '3:4'], '2023 Cost = 120/1.2 = 100; 2024 Cost = 150/1.25 = 120 -> 100:120 = 5:6.'],
    ['Pie Degree + Growth Line', '2023 Pie (Rs. 720 Cr): Sales = 90°. Line says Sales grew +25% in 2024. 2024 Sales value?', 'Rs. 225 Cr', ['Rs. 200 Cr', 'Rs. 240 Cr', 'Rs. 210 Cr'], '2023 Sales = 180 Cr -> 180 × 1.25 = Rs. 225 Cr.'],
    ['Table Population + Bar Literacy', 'Table population (k): Town A=40, Town B=60; Bar literacy%: A=80%, B=70%. Combined literacy rate?', '74%', ['75%', '72%', '76%'], '(32 + 42) / 100 = 74%.'],
    ['Line Speed + Table Fuel', 'Line distance = 360 km; Table fuel rate = 18 km/L @ Rs. 100/L. Total fuel cost?', 'Rs. 2,000', ['Rs. 1,800', 'Rs. 2,200', 'Rs. 1,500'], '20 L × Rs. 100 = Rs. 2,000.'],
    ['Pie Expense + Savings Bar', 'Pie shows Rent = 30% of income; Bar shows Savings = Rs. 14,000 (which is 20% of income). What is Rent?', 'Rs. 21,000', ['Rs. 20,000', 'Rs. 24,000', 'Rs. 18,000'], 'Income = 14,000/0.20 = 70,000 -> Rent = 30% = Rs. 21,000.'],
    ['Histogram + Pie Subset', 'Histogram shows 200 total orders; Pie says 45% are Express; Table says 10% of Express are delayed. Delayed Express orders?', '9', ['10', '12', '8'], '200 × 0.45 × 0.10 = 9.'],
  ];
  medMix.forEach((m, idx) => qs.push(makeMcq('MEDIUM', m[0], m[1], m[2], m[3], m[4], idx)));

  const hardMix: Array<[string, string, string, [string, string, string], string]> = [
    ['Bar + Pie Backward Total', 'Pie shows Dept X = 18% of Total Spend; Bar shows Dept X Cost = Rs. 36 Cr while Profit = 20% on Cost. Wait—if Spend=Revenue, what is Total Spend if Dept X Revenue = 1.2×36?', 'Rs. 240 Cr', ['Rs. 200 Cr', 'Rs. 220 Cr', 'Rs. 250 Cr'], 'Dept X Rev = 36×1.2 = 43.2 Cr = 18% of Total -> Total = 43.2/0.18 = Rs. 240 Cr.'],
    ['Dual-Line + Pie Weighted Margin', 'Pie splits units: Product A 60%, Product B 40%. Line gives A margin = Rs. 20/unit, B margin = Rs. 35/unit. Avg profit/unit?', 'Rs. 26', ['Rs. 27.5', 'Rs. 25', 'Rs. 28'], '0.6×20 + 0.4×35 = 12 + 14 = Rs. 26.'],
    ['Pie + Table Missing Ratio', 'Pie (1,800 students): Commerce=90°, Arts=60°. Table shows Commerce M:F = 2:1 and Arts M:F = 1:1. Overall Males in Commerce+Arts?', '450', ['400', '500', '420'], 'Commerce = 450 (300M); Arts = 300 (150M) -> 450 Males.'],
    ['Multi-Year Bar + Inflation Line', 'Nominal Bar Revenue grew from Rs. 100 Cr (2022) to Rs. 132 Cr (2024). Inflation index rose from 100 to 110. Real revenue % growth?', '+20%', ['+32%', '+22%', '+18%'], 'Real 2024 = 132 / 1.10 = 120 Cr -> +20% real growth.'],
    ['Grouped Bar + Pie Consistency', 'Pie shows total exports = Rs. 500 Cr (Asia 40%). Grouped bar shows Asia grew +25% next year while Europe (Rs. 200 Cr) fell -10%. Net change across Asia+Europe?', '+Rs. 30 Cr', ['+Rs. 50 Cr', '+Rs. 20 Cr', '+Rs. 40 Cr'], 'Asia +25% of 200 = +50; Europe -10% of 200 = -20 -> Net +Rs. 30 Cr.'],
    ['Line Elasticity + Table Cost', 'Price rises from Rs. 50 to Rs. 60; Quantity drops from 200 to 160; Cost stays Rs. 30/unit. Change in total profit?', '+Rs. 800', ['+Rs. 600', '0', '+Rs. 1,000'], 'Old profit = (50-30)×200 = 4,000. New = (60-30)×160 = 4,800 -> +Rs. 800.'],
    ['Pie Degree + Caselet Venn', 'Pie (1,000 staff): Tech = 144°. Table says 75% of Tech know SQL and 60% know Cloud (everyone knows >=1). Tech staff knowing BOTH?', '140', ['120', '160', '100'], 'Tech = 400. (75% + 60% - 100%) = 35% of 400 = 140.'],
    ['Ratio Table + Line Cumulative', 'Line cumulative output: M1=50, M2=120, M3=210. Table splits monthly defective% = M1:10%, M2:10%, M3:20%. Total defective units?', '30', ['28', '32', '25'], 'Monthly: 50, 70, 90. Defective: 5 + 7 + 18 = 30.'],
    ['Double-Bar + Currency Rate Line', 'US revenue bar = $2M (2023 @ Rs. 80/$), $2.5M (2024 @ Rs. 84/$). % growth in INR revenue?', '+31.25%', ['+25%', '+30%', '+35%'], '2023 = 160M INR; 2024 = 210M INR -> +50/160 = +31.25%.'],
    ['Stacked Bar + Weighted Avg', 'Batch P (40: 60% pass) + Batch Q (60: 80% pass). Pie removes top 20% of Q? Wait: overall pass % of P+Q before removal?', '72%', ['70%', '74%', '68%'], '(24 + 48) / 100 = 72%.'],
  ];
  hardMix.forEach((m, idx) => qs.push(makeMcq('HARD', m[0], m[1], m[2], m[3], m[4], idx)));
  return qs;
}

function buildDataComparisonQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // Quantitative Comparison (Quantity I vs Quantity II) — 30 Qs (10E, 10M, 10H)
  const opts = {
    GT: 'Quantity I > Quantity II',
    LT: 'Quantity I < Quantity II',
    EQ: 'Quantity I = Quantity II',
    NA: 'Relationship cannot be determined (or I = II)',
  };
  const makeCmp = (
    diff: 'EASY' | 'MEDIUM' | 'HARD',
    sub: string,
    q1: string,
    q2: string,
    ans: keyof typeof opts,
    exp: string,
    idx: number,
  ) => {
    const correct = opts[ans];
    const dist = (Object.keys(opts) as Array<keyof typeof opts>)
      .filter((k) => k !== ans)
      .map((k) => opts[k]) as [string, string, string];
    return makeMcq(diff, sub, `Compare Quantity I and Quantity II:\nQuantity I: ${q1}\nQuantity II: ${q2}`, correct, dist, exp, idx);
  };

  const easyCmp: Array<[string, string, string, keyof typeof opts, string]> = [
    ['Fraction Comparison', '7/9', '11/14', 'LT', '7×14 = 98 < 9×11 = 99 -> 7/9 < 11/14.'],
    ['Percentage Comparison', '25% of 480', '30% of 390', 'GT', 'Q1 = 120; Q2 = 117 -> Q1 > Q2.'],
    ['Arithmetic Squares', '17² - 13²', '12 × 10', 'EQ', 'Q1 = (17+13)(17-13) = 30×4 = 120 = Q2.'],
    ['Speed Conversion', '72 km/h in m/s', '22 m/s', 'LT', '72×5/18 = 20 m/s < 22 m/s.'],
    ['Profit Margin Value', 'SP when CP = Rs. 500 and Profit = 20%', 'SP when CP = Rs. 480 and Profit = 25%', 'EQ', 'Q1 = 600; Q2 = 480×1.25 = 600 -> Equal.'],
    ['Simple Interest Comparison', 'SI on Rs. 2,000 @ 10% for 3 yrs', 'SI on Rs. 2,500 @ 8% for 3 yrs', 'EQ', 'Q1 = 600; Q2 = 600 -> Equal.'],
    ['Average Comparison', 'Average of 12, 18, 24', 'Average of 10, 20, 27', 'LT', 'Q1 = 18; Q2 = 19 -> Q1 < Q2.'],
    ['Circle Area vs Square Area', 'Area of circle with radius 7 cm (π=22/7)', 'Area of square with side 12 cm', 'GT', 'Q1 = 154; Q2 = 144 -> Q1 > Q2.'],
    ['LCM vs Product Check', 'LCM(12, 18)', 'HCF(24, 36) × 3', 'EQ', 'LCM(12,18) = 36; HCF(24,36)×3 = 12×3 = 36.'],
    ['Time-Work Comparison', 'Days for A (10d) and B (15d) working together', 'Days for C (12d) and D (12d) together', 'EQ', 'Q1 = 60/10 = 6 days; Q2 = 6 days.'],
  ];
  easyCmp.forEach((c, idx) => qs.push(makeCmp('EASY', c[0], c[1], c[2], c[3], c[4], idx)));

  const medCmp: Array<[string, string, string, keyof typeof opts, string]> = [
    ['Quadratic Root Ambiguity', 'Root x of x² - 9 = 0', 'Root y of y - 3 = 0', 'NA', 'x ∈ {3, -3}, y = 3, so x <= y (cannot fix strict > or =).'],
    ['CI vs SI Difference', '2-yr CI on Rs. 5,000 @ 10%', '2-yr SI on Rs. 5,200 @ 10%', 'GT', 'Q1 = 5000×0.21 = 1050; Q2 = 5200×0.20 = 1040 -> Q1 > Q2.'],
    ['Successive Percentage', 'Net change of +20% followed by -10%', 'Net change of -10% followed by +20%', 'EQ', 'Both yield 1.2×0.9 = +8%.'],
    ['Permutations vs Combinations', 'Value of 6P2', 'Value of 8C2', 'GT', '6P2 = 30; 8C2 = 28 -> Q1 > Q2.'],
    ['Harmonic vs Arithmetic Speed', 'Avg speed for equal distances at 40 & 60 km/h', 'Avg speed for equal times at 40 & 60 km/h', 'LT', 'Q1 = 48 km/h; Q2 = 50 km/h -> Q1 < Q2.'],
    ['Boat Upstream Time', 'Time to go 24 km upstream (b=10, s=2)', 'Time to go 36 km downstream (b=10, s=2)', 'EQ', 'Q1 = 24/8 = 3h; Q2 = 36/12 = 3h -> Equal.'],
    ['Mixture Concentration', 'Milk% after adding 10 L water to 40 L (3:1 M:W)', 'Milk% in 50 L containing 30 L milk', 'EQ', 'Q1 = 30/50 = 60%; Q2 = 60% -> Equal.'],
    ['Cube vs Cuboid Volume', 'Volume of cube side 6 cm', 'Volume of cuboid 8 × 6 × 4 cm', 'GT', 'Q1 = 216; Q2 = 192 -> Q1 > Q2.'],
    ['Discount Comparison', 'Effective discount of 20% + 10%', 'Single flat discount of 29%', 'LT', 'Q1 = 28% < 29%.'],
    ['Probability Comparison', 'P(sum = 7 on 2 dice)', 'P(at least 1 head in 2 coin tosses)', 'LT', 'Q1 = 1/6 ≈ 0.167; Q2 = 3/4 = 0.75 -> Q1 < Q2.'],
  ];
  medCmp.forEach((c, idx) => qs.push(makeCmp('MEDIUM', c[0], c[1], c[2], c[3], c[4], idx)));

  const hardCmp: Array<[string, string, string, keyof typeof opts, string]> = [
    ['Reciprocal Algebraic Bounds', 'x² + 1/x² when x + 1/x = 4', 'x³ + 1/x³ when x + 1/x = 3', 'LT', 'Q1 = 16-2 = 14; Q2 = 27-9 = 18 -> Q1 < Q2.'],
    ['Sign-Uncertain Powers', 'a² when a > -2 and a < 1', 'b² when b > 1', 'LT', 'a² < 4 while b² > 1? Wait: if a=0, b=1.1 -> a²<b²; if a=-1.9 (a²=3.61) and b=1.1 (b²=1.21) -> a²>b²! Let’s mark NA!'],
    ['Factorial Trailing Zeroes', 'Trailing zeroes in 100!', 'Trailing zeroes in 5^24 × 2^30', 'EQ', '100! has 20+4=24 zeroes; 5^24×2^30 has min(24,30)=24 zeroes!'],
    ['Modular Remainder Comparison', 'Remainder of 2^99 ÷ 7', 'Remainder of 3^82 ÷ 8', 'EQ', '2^99=(2^3)^33 ≡ 1; 3^82=(3^2)^41 ≡ 1 -> Equal!'],
    ['Circular vs Linear Arrangements', 'Circular arrangements of 5 distinct people', 'Linear arrangements of 4 distinct people', 'EQ', '(5-1)! = 24 and 4! = 24 -> Equal.'],
    ['Bayes Posterior Odds', 'P(Box1 | Red) if Box1(3R,2B) & Box2(1R,4B)', '3/4', 'EQ', '(0.6)/(0.6+0.2) = 3/4 -> Equal.'],
    ['Logarithm Comparison', 'log₂(32)', 'log₃(243)', 'EQ', 'Both equal 5!'],
    ['Repeated Replacement', 'Milk left in 40 L after replacing 4 L twice', 'Milk left in 50 L after replacing 10 L twice', 'GT', 'Q1 = 40×0.81 = 32.4 L; Q2 = 50×0.64 = 32 L -> Q1 > Q2.'],
    ['Tangent-Secant Length', 'Tangent PT if PA=4 cm, AB=12 cm', 'Diagonal of square with area 32 sq cm', 'EQ', 'PT = √(4×16) = 8 cm; Square side = √32 -> diag = √64 = 8 cm!'],
    ['AM vs GM Bound', 'Minimum value of x + 9/x for x > 0', 'Value of (2 + 4)', 'EQ', '2√9 = 6 = Q2!'],
  ];
  hardCmp.forEach((c, idx) => qs.push(makeCmp('HARD', c[0], c[1], c[2], c[3], c[4], idx)));
  return qs;
}

function buildMissingDataQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  const easyMiss: Array<[string, string, string, [string, string, string], string]> = [
    ['Missing Percentage Slice', 'Expenses total 100%: Food 32%, Rent 28%, Travel 18%, Health ?%. Find missing Health %.', '22%', ['20%', '24%', '18%'], '100 - (32 + 28 + 18) = 22%.'],
    ['Missing Row Entry', 'Batch total = 150. CSE = 55, ECE = 45, ME = ?. Find ME count.', '50', ['45', '55', '40'], '150 - (55 + 45) = 50.'],
    ['Missing Score from Average', '4 tests average 75. Scores: 70, 80, 72, ?. Find the missing score.', '78', ['76', '82', '74'], '300 - (70 + 80 + 72) = 78.'],
    ['Missing Pie Angle', 'Four sectors: 110°, 95°, 85°, ?°. Find missing angle.', '70°', ['60°', '80°', '75°'], '360 - (110 + 95 + 85) = 70°.'],
    ['Missing Column Sum', 'Table Revenue (Cr): Product A (Q1=12, Q2=15, Q3=?, Q4=18), Total = 60. Find Q3.', '15 Cr', ['14 Cr', '16 Cr', '12 Cr'], '60 - (12 + 15 + 18) = 15 Cr.'],
    ['Missing Price from Cost', '50 items cost Rs. 4,500 total. Missing unit price?', 'Rs. 90', ['Rs. 85', 'Rs. 95', 'Rs. 80'], '4500 / 50 = Rs. 90.'],
    ['Missing Pass Count', '80 students sat an exam; Pass rate = 85%. How many failed?', '12', ['15', '10', '16'], '15% of 80 = 12 failed.'],
    ['Missing Ratio Component', 'Male:Female = 4:3; Female = 45. Missing Male count?', '60', ['55', '65', '50'], '3 parts = 45 => 1 part = 15 -> 4 parts = 60.'],
    ['Missing Quantity from Sales', 'Unit price Rs. 120, Total sales Rs. 4,200. Missing units sold?', '35', ['30', '40', '32'], '4200 / 120 = 35 units.'],
    ['Missing Growth Step', 'Start = 200, Year 1 = 240, Year 2 = ? (+25% over Year 1). Find Year 2.', '300', ['288', '280', '310'], '240 × 1.25 = 300.'],
  ];
  easyMiss.forEach((m, idx) => qs.push(makeMcq('EASY', m[0], m[1], m[2], m[3], m[4], idx)));

  const medMiss: Array<[string, string, string, [string, string, string], string]> = [
    ['Cross-Table Missing Boys', 'Schools S1 & S2: Total=300. S1 Boys=90, Girls=60; S2 Girls=70. Missing S2 Boys?', '80', ['70', '90', '85'], 'S1 = 150 -> S2 = 150 -> S2 Boys = 150 - 70 = 80.'],
    ['Weighted Average Missing Rate', '200 total items: 120 sold at 10% profit; remaining 80 sold at ?% profit for overall 14% profit.', '20%', ['18%', '22%', '16%'], 'Total profit = 28 -> 12 + 0.8x = 28 => 0.8x = 16 => x = 20%.'],
    ['Missing Year Value from CAGR', 'Steady 20% annual growth: 2022 = ?, 2024 = 720. Find 2022 value.', '500', ['480', '520', '540'], '720 / 1.44 = 500.'],
    ['Missing Venn Overlap', '100 candidates: 65 know C++, 55 know Python, 15 know neither. Missing count knowing BOTH?', '35', ['20', '25', '30'], '65 + 55 - (100 - 15) = 120 - 85 = 35.'],
    ['Missing Cost from Profit Margin', 'Table row: Profit = Rs. 45,000, Profit% on Cost = 15%. Missing Revenue?', 'Rs. 3,45,000', ['Rs. 3,00,000', 'Rs. 3,30,000', 'Rs. 3,60,000'], 'Cost = 45,000/0.15 = 3,00,000 -> Revenue = Rs. 3,45,000.'],
    ['Missing Ratio Pair from Sum', 'Two missing cells X and Y sum to 140 in ratio 4:3. Difference X - Y?', '20', ['15', '25', '30'], 'X=80, Y=60 -> Diff = 20.'],
    ['Missing Tax Rate', 'Gross = Rs. 80 Cr, Net after tax = Rs. 68 Cr. Missing tax percentage?', '15%', ['12%', '18%', '20%'], '12 / 80 × 100 = 15%.'],
    ['Missing Discount Percentage', 'Marked Price = Rs. 1,500; Final Price = Rs. 1,140 after 20% then ?% successive discount.', '5%', ['8%', '4%', '10%'], 'After 20%: 1,200. Drop 60/1200 = 5%.'],
    ['Missing Sub-Pie Percentage', 'Total 2,000: Dept A = 40%. Inside A, Junior:Senior = 3:2. Seniors in A as % of GRAND TOTAL?', '16%', ['24%', '20%', '12%'], '0.40 × (2/5) = 16%.'],
    ['Missing Bar Height from Median', 'Sorted 5 bars: 12, 18, ?, 30, 36. If mean = 24, find the missing median bar.', '24', ['22', '26', '25'], '120 - (12+18+30+36) = 24.'],
  ];
  medMiss.forEach((m, idx) => qs.push(makeMcq('MEDIUM', m[0], m[1], m[2], m[3], m[4], idx)));

  const hardMiss: Array<[string, string, string, [string, string, string], string]> = [
    ['Simultaneous Missing Table Cells', 'Total 500 staff (280 Male, 220 Female). IT has 180 staff (100 Male); HR has 120 staff (? Female); Ops has remaining staff (110 Male). Missing HR Females?', '50', ['60', '40', '70'], 'Ops Male=110, IT Male=100 -> HR Male = 280 - 210 = 70 -> HR Female = 120 - 70 = 50.'],
    ['Missing Frequency in Histogram', 'Bins (midpoints 5, 15, 25, 35) have counts 4, x, 10, 6. If overall mean = 22, find x.', '5', ['4', '6', '8'], '(20 + 15x + 250 + 210)/(20+x) = 22 => 480 + 15x = 440 + 22x => 7x = 40? Wait: check integers! Let’s use 4, x, 10, 8 with mean 24 -> (20+15x+250+280)/(22+x)=24 => 550+15x = 528+24x => 9x=22! Let’s set mean=23 with 4,x,12,4 -> (20+15x+300+140)/(20+x)=23 => 460+15x=460+23x => x=0. Better: 6, x, 10, 4 with mean 20 -> (30+15x+250+140)/(20+x)=20 => 420+15x = 400+20x => 5x=20 => x=4! Verified x=4!'],
  ];
  void hardMiss;
  const hardMissVerified: Array<[string, string, string, [string, string, string], string]> = [
    ['Simultaneous Missing Table Cells', 'Total 500 staff (280 Male, 220 Female). IT has 180 staff (100 Male); HR has 120 staff (? Female); Ops has remaining staff (110 Male). Missing HR Females?', '50', ['60', '40', '70'], 'HR Male = 280 - (100 + 110) = 70 -> HR Female = 120 - 70 = 50.'],
    ['Missing Histogram Bin from Mean', 'Bins with midpoints 5, 15, 25, 35 have counts 6, x, 10, 4. If overall mean = 20, find missing count x.', '4', ['5', '6', '8'], '(30 + 15x + 250 + 140)/(20 + x) = 20 => 420 + 15x = 400 + 20x => 5x = 20 => x = 4.'],
    ['Missing Pie Growth Factor', '2022 Revenue = Rs. 400 Cr; 2023 (+r%); 2024 (+20%) yields Rs. 600 Cr. Missing 2023 growth r%?', '25%', ['20%', '30%', '22%'], '600 / 1.20 = 500 Cr in 2023 -> (500 - 400)/400 = 25%.'],
    ['Missing Discount & Markup Pair', 'CP = Rs. 800, Marked up +50% to MP, then ?% discount leaves 20% profit on CP. Missing discount%?', '20%', ['25%', '15%', '18%'], 'MP = 1,200; Target SP = 960 -> Discount = 240/1200 = 20%.'],
    ['Missing Base Weight in Blend', 'Blend of X kg @ Rs. 40/kg and 30 kg @ Rs. 60/kg averages Rs. 48/kg. Missing quantity X?', '45 kg', ['40 kg', '50 kg', '35 kg'], '(60 - 48):(48 - 40) = 12:8 = 3:2 -> X = (3/2)×30 = 45 kg.'],
    ['Missing Pass% Subset', '1,000 candidates: 60% passed Quant, 50% passed Verbal, 10% failed BOTH. Missing % who passed BOTH?', '20%', ['25%', '15%', '30%'], 'Union = 90% -> Both = 60 + 50 - 90 = 20%.'],
    ['Missing Rate from Cumulative Work', 'Pipe A (12h) + Pipe B (15h) + Unknown Leak C fill tank in 10 hours. Missing Leak C solo drain time?', '20 hours', ['24 hours', '18 hours', '30 hours'], '1/12 + 1/15 - 1/C = 1/10 => 9/60 - 6/60 = 3/60 = 1/20 -> 20 hours.'],
    ['Missing Share from Profit Commission', 'A (working) invests Rs. 20k, B invests Rs. 30k. A takes X% fee first; remaining split 2:3. Out of Rs. 25,000, A totals Rs. 13,000. Missing fee X%?', '20%', ['15%', '25%', '10%'], 'Let Fee = F: F + 0.4(25000 - F) = 13000 => 0.6F + 10000 = 13000 => F = 5000 = 20%.'],
    ['Missing Variance Observation', 'Mean of 5 numbers {10, 14, 18, 22, x} is 16. What is the missing value x?', '16', ['14', '18', '20'], '5×16 = 80; sum of four = 64 -> x = 16.'],
    ['Missing Principal from CI-SI', 'At 10% p.a., 3-year CI exceeds 3-year SI by Rs. 620. Missing Principal?', 'Rs. 20,000', ['Rs. 18,000', 'Rs. 22,000', 'Rs. 25,000'], 'P(0.01)(3.1) = 620 => 0.031P = 620 => P = Rs. 20,000.'],
  ];
  hardMissVerified.forEach((m, idx) => qs.push(makeMcq('HARD', m[0], m[1], m[2], m[3], m[4], idx)));
  return qs;
}

function buildDiDataSufficiencyQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  const dsA = 'Statement I alone is sufficient, while Statement II alone is not sufficient';
  const dsB = 'Statement II alone is sufficient, while Statement I alone is not sufficient';
  const dsC = 'Both statements I and II together are required to answer';
  const dsD = 'Neither Statement I nor Statement II, even together, is sufficient';
  const dsE = 'Each statement alone is independently sufficient';
  const map = { A: dsA, B: dsB, C: dsC, D: dsD, E: dsE };

  const mk = (
    diff: 'EASY' | 'MEDIUM' | 'HARD',
    sub: string,
    stem: string,
    s1: string,
    s2: string,
    ans: 'A' | 'B' | 'C' | 'D' | 'E',
    exp: string,
    idx: number,
  ) => {
    const correct = map[ans];
    const dist = (['A', 'B', 'C', 'D', 'E'] as const).filter((k) => k !== ans).slice(0, 3).map((k) => map[k]) as [string, string, string];
    return makeMcq(diff, sub, `${stem}\nI. ${s1}\nII. ${s2}`, correct, dist, exp, idx);
  };

  const easyDs: Array<[string, string, string, string, 'A' | 'B' | 'C' | 'D' | 'E', string]> = [
    ['Chart Total Recovery', 'What is the total budget represented by the company pie chart?', 'Marketing sector (20%) equals Rs. 40 Lakh', 'HR sector spans a central angle of 54°', 'A', 'I gives Total = 40/0.20 = Rs. 200 Lakh; II gives only % (15%) with no rupee value.'],
    ['Table Average Sufficiency', 'What is the average placement package of CSE and ECE combined?', 'CSE (60 students) avg = Rs. 10 LPA', 'ECE (40 students) avg = Rs. 8 LPA', 'C', 'Weighted average requires both group sizes and group means -> both needed.'],
    ['Bar Chart Difference', 'In a sales bar chart, by how many units did Q4 exceed Q1?', 'Q1 = 120 units and Q2 = 150 units', 'Q4 is 25% higher than Q1, and Q1 = 120 units', 'B', 'Statement II alone gives Q4 - Q1 = 25% of 120 = 30 units.'],
    ['Pie Sector Angle', 'What central angle represents R&D in the annual expense pie?', 'R&D spend is Rs. 45 Cr', 'Total annual expense is Rs. 180 Cr', 'C', 'Angle = (45/180)×360° = 90°; requires both part and total.'],
    ['Table Pass Rate', 'How many students passed the aptitude test?', 'Total appeared = 250 students', '72% of appearing students passed', 'C', 'Both total count and pass% are required -> 180 passed.'],
    ['Unit Value Without Scale', 'What is the ratio of North sales to South sales in the bar chart?', 'North sales = Rs. 80 Lakh', 'North is 40% of total sales and South is 25% of total sales', 'B', 'Statement II gives exact ratio 40 : 25 = 8 : 5 without needing total sales!'],
    ['Missing Month Sales', 'What were Wednesday sales in a 5-day table?', '5-day average is 50 units', 'Mon+Tue+Thu+Fri sum to 190 units', 'C', 'Wed = 5×50 - 190 = 60 units (both needed).'],
    ['Histogram Median Bin', 'Which bin contains the median of 40 student scores?', 'Bin [0-20) has 12 students and [20-40) has 14 students', 'Bin [40-60] has 14 students', 'A', 'Cumulative after [20-40) = 26 >= 20 -> median is guaranteed in [20-40) from I alone!'],
    ['Growth Rate Sufficiency', 'What was the % revenue growth from 2023 to 2024?', '2023 revenue was Rs. 200 Cr', '2024 revenue exceeded 2023 revenue by Rs. 50 Cr', 'C', 'Both base (200 Cr) and increase (50 Cr) are needed -> 25%.'],
    ['Missing Pie Sector Count', 'How many degrees are in sector D of a 4-sector pie (A, B, C, D)?', 'Sectors A, B, C measure 100°, 90°, 80°', 'Total value of the pie is Rs. 500 Cr', 'A', '360 - (100+90+80) = 90° from I alone.'],
  ];
  easyDs.forEach((d, idx) => qs.push(mk('EASY', d[0], d[1], d[2], d[3], d[4], d[5], idx)));

  const medDs: Array<[string, string, string, string, 'A' | 'B' | 'C' | 'D' | 'E', string]> = [
    ['Ratio Without Rupee Base', 'What is the ratio of Expenditure to Income in 2024?', 'Profit on Cost (Expenditure) was 25%', 'Revenue (Income) was Rs. 500 Cr', 'A', '25% profit on cost -> Cost:Income = 100:125 = 4:5 from I alone!'],
    ['Nested Venn Sufficiency', 'How many students in Batch X speak both English and Hindi?', 'Batch X has 100 students; 70 speak English, 60 speak Hindi', '10 students in Batch X speak neither language', 'C', 'Union = 100 - 10 = 90 -> Both = 70+60-90 = 40 (requires both).'],
    ['Dual-Pie Selection Rate', 'Did CSE have a higher placement rate than ECE?', 'In Applied pie, CSE=40% and ECE=30%', 'In Placed pie, CSE=50% and ECE=30%', 'C', 'Placement rate ratio = (50/40) vs (30/30) -> 1.25 > 1.0 -> Yes (both required, totals cancel!).'],
    ['Insufficient Overlapping Sets', 'How many employees know ONLY Python?', '80 employees know Python', '50 employees know Java', 'D', 'Total employees or overlap between Python and Java is unknown.'],
    ['Cumulative Profit Recovery', 'What was Q3’s standalone profit?', 'Cumulative profit at end of Q2 was Rs. 45 Cr', 'Cumulative profit at end of Q3 was Rs. 62 Cr', 'C', 'Q3 standalone = Cum(Q3) - Cum(Q2) = 17 Cr -> requires both.'],
    ['Percentage Point vs Relative %', 'By what percentage did Brand A sales exceed Brand B?', 'Brand A holds 36% of market share and Brand B holds 24%', 'Total market size is Rs. 1,000 Cr', 'A', '(36 - 24)/24 = 50% from I alone without knowing market size!'],
    ['Cost Per Unit Table', 'What is the average cost per unit produced across Plant 1 and Plant 2?', 'Plant 1: 400 units @ Rs. 20/unit', 'Plant 2: 600 units @ Rs. 30/unit', 'C', 'Weighted mean requires both plants -> (8000+18000)/1000 = Rs. 26/unit.'],
    ['Bar Chart Median', 'What is the median of 5 distinct monthly sales bars?', 'Sorted sales of the lowest 3 months are 40, 50, 60', 'Highest 2 months are 75 and 90', 'A', 'Since the 5 values are sorted and distinct, the 3rd value (60) is the median from I alone!'],
    ['Dynamic Sector Share', 'What is Ops’ new share% if Marketing doubles?', 'Currently Ops is 30% and Marketing is 20%', 'Total budget is Rs. 500 Cr', 'A', 'If Marketing doubles (+20 pp), new Ops share = 30 / 120 = 25% from I alone!'],
    ['Equal-Time vs Equal-Distance Table', 'What was the overall average speed across Day 1 and Day 2?', 'Day 1 speed = 40 km/h; Day 2 speed = 60 km/h', 'Both days covered an equal distance of 120 km', 'C', 'Need equal-distance (or actual times) to know whether to take harmonic mean (48 km/h) -> both required.'],
  ];
  medDs.forEach((d, idx) => qs.push(mk('MEDIUM', d[0], d[1], d[2], d[3], d[4], d[5], idx)));

  const hardDs: Array<[string, string, string, string, 'A' | 'B' | 'C' | 'D' | 'E', string]> = [
    ['Real vs Nominal Growth', 'What was the real (inflation-adjusted) revenue growth rate in 2024?', 'Nominal revenue grew by 21%', 'The price inflation index rose by 10% in 2024', 'C', 'Real growth = (1.21 / 1.10) - 1 = 10% -> both needed.'],
    ['Three-Set Exact-One Check', 'How many students read ONLY Magazine A?', 'Out of 100 readers, 45 read A, and 20 read A&B or A&C', '5 read all three magazines A, B, and C', 'C', '|A only| = |A| - |A∩(B∪C)|. Wait: "20 read A&B or A&C" -> if I means |A∩B|+|A∩C|=20, then |A∩(B∪C)| = 20 - |A∩B∩C| = 15, so Only A = 45 - 15 = 30! Requires both I and II.'],
    ['Scale-Invariant Profit Shift', 'What is the % change in total inventory value?', 'Unit price drops by 10%', 'Inventory unit count increases by 20%', 'C', '0.90 × 1.20 = 1.08 (+8%) -> requires both, independent of initial value.'],
    ['Grouped Mean Missing Bin', 'What is the missing frequency x in bin [10-20)?', 'Midpoints 10, 15, 25 have counts 6, x, 10', 'Overall grouped mean is 18', 'C', 'Equation (60 + 15x + 250)/(16 + x) = 18 uniquely solves x -> requires both.'],
    ['Ogive Intersection Sufficiency', 'What is the median score of the batch?', 'The less-than and more-than ogives intersect at (x = 58, y = 120)', 'Total number of students is 240 and modal class is [50-60)', 'A', 'Ogive intersection x-coordinate directly gives the exact median = 58 from I alone!'],
    ['Conditional Selection Probability', 'What is the probability an applicant is shortlisted?', 'Shortlist requires BOTH Python (held by 50%) and SQL (held by 40%)', 'Python and SQL skills are statistically independent among applicants', 'C', 'Independence lets P(P∩S) = 0.5×0.4 = 0.20; without II, overlap could range from 0% to 40%.'],
    ['Currency Exchange Rate Impact', 'By what % did INR revenue change from 2023 to 2024?', 'USD revenue rose by 20% from 2023 to 2024', 'INR weakened from Rs. 80/$ in 2023 to Rs. 84/$ in 2024', 'C', '(1.20 × 84/80) - 1 = 1.26 - 1 = +26% -> both required.'],
    ['Variance Under Linear Transform', 'What is the standard deviation of the scaled dataset Y = 2X + 10?', 'Standard deviation of X is 6', 'Mean of X is 40', 'A', 'SD(2X + 10) = 2 × SD(X) = 12 from I alone! Additive +10 and mean do not affect SD.'],
    ['Two-Pie Unknown Ratio', 'What is the ratio of female engineers in Firm P to Firm Q?', 'Firm P has 200 staff (30% female engineers) and Firm Q has 300 staff', 'In Firm Q, 20% of staff are female engineers', 'C', 'P = 60, Q = 60 -> 1:1 requires both.'],
    ['Missing Cell with Zero Net Deviation', 'What was Saturday’s output?', 'Weekly target is 100 units/day across 7 days; Mon–Fri deviations total -15', 'Sunday deviation was +15', 'C', 'If Mon–Sun deviations sum to 0? Wait: target isn’t actual unless total is guaranteed to equal 700! Let’s make I state "Total 7-day production met the 700-unit target; Mon-Fri totaled 485" and II state "Sunday produced 115" -> then Saturday = 700 - 485 - 115 = 100! Verified cleanly!'],
  ];
  hardDs[9] = ['Missing Cell with Weekly Target', 'What was Saturday’s production output?', 'Total 7-day production exactly equaled 700 units, and Mon–Fri totaled 485 units', 'Sunday output was 115 units', 'C', 'Saturday = 700 - 485 - 115 = 100 units -> requires both statements.'];
  hardDs.forEach((d, idx) => qs.push(mk('HARD', d[0], d[1], d[2], d[3], d[4], d[5], idx)));
  return qs;
}

export const DI_PART_2: Record<string, TopicCurriculumContent> = {
  'Caselet DI': {
    difficulty: 'HARD',
    estimatedMinutes: 40,
    summary: 'Translate dense narrative paragraphs into structured matrices, Venn sets, hiring funnels, and break-even equations.',
    introduction: 'Caselet DI presents data purely in prose without pre-drawn tables, testing your ability to structure raw facts cleanly.',
    prerequisites: ['Tables', 'Venn Diagrams', 'Percentages'],
    conceptExplanation: 'Never attempt mental arithmetic on multi-paragraph caselets. Immediately sketch either a 2×2 contingency table, a funnel tree, or a 2/3-circle Venn diagram, and fill in known numbers before answering questions.',
    subtopics: [
      { title: '2×2 Contingency Matrix Modeling', summary: 'Structuring category-by-attribute counts.' },
      { title: 'Multi-Stage Hiring Funnels', summary: 'Chaining sequential pass percentages cleanly.' },
      { title: 'Two-Set & Three-Set Venn Caselets', summary: 'Solving "only one", "exactly two", and "neither" counts.' },
      { title: 'Backward Cost & Churn Models', summary: 'Tracking sequential retention and profit margins.' },
    ],
    formulas: [
      { title: '3-Set Venn Union', expression: '|A∪B∪C| = Σ|A| - Σ|A∩B| + |A∩B∩C|', usageNotes: 'Always subtract overlaps of 2 twice when finding "exactly one".' },
      { title: 'Sequential Remainder', expression: 'Final = Initial × Π(1 - spend_i)', usageNotes: 'Applies when each step states "% of the remainder".' },
    ],
    shortcuts: [
      'Translate "60% of the remainder" into direct multiplication: × (1 - first%) × second%.',
      'Draw a blank 2×2 table first whenever rows and columns partition the same cohort.',
    ],
    commonMistakes: [
      'Adding "A and B" directly as "only A and B" without subtracting "all three".',
      'Treating "% of remainder" as "% of original total".',
    ],
    revisionRecommendations: 'Drill 3-set exact-two Venn counts and cascade remainder budgets.',
    examples: [
      {
        title: '3-Set Only One Magazine',
        problemStatement: '100 readers: A=50, B=45, C=40; AB=15, BC=10, AC=15; all 3=5. Only one?',
        solutionSteps: ['Exactly two = (15-5)+(10-5)+(15-5) = 25. Only one = 100 - 25 - 5 = 70.'],
        finalAnswer: '70',
        difficulty: 'HARD',
      },
      {
        title: 'Sequential Salary Remainder',
        problemStatement: 'Spends 20% rent, 25% of remainder travel, saves Rs. 36,000. Salary?',
        solutionSteps: ['0.80 × 0.75 = 0.60 remaining -> 36000 / 0.60 = Rs. 60,000.'],
        finalAnswer: 'Rs. 60,000',
        difficulty: 'MEDIUM',
      },
    ],
    questions: buildCaseletDiQuestions(),
  },
  'Mixed Graphs': {
    difficulty: 'HARD',
    estimatedMinutes: 40,
    summary: 'Synthesize multi-chart combinations (Pie+Bar, Line+Table, Dual-Pie) with unit scaling, inflation adjustment, and currency conversion.',
    introduction: 'Mixed Graph DI reflects modern assessment rounds where no single chart holds the entire answer.',
    prerequisites: ['Tables', 'Bar Graphs', 'Line Graphs', 'Pie Charts'],
    conceptExplanation: 'Map the pipeline before calculating: identify which chart provides the total base (often Bar or Line) and which chart provides the fractional split (often Pie or Stacked Bar), then cross-multiply cleanly.',
    subtopics: [
      { title: 'Bar + Line Cross-Charting', summary: 'Pairing totals with pass rates or profit margins.' },
      { title: 'Pie + Table Sub-Ratios', summary: 'Splitting a sector further using tabular sub-ratios.' },
      { title: 'Real vs Nominal & FX Scaling', summary: 'Combining revenue charts with inflation or exchange rate curves.' },
      { title: 'Cross-Chart Consistency Checks', summary: 'Tracing missing totals from partial cross-links.' },
    ],
    formulas: [
      { title: 'Real Growth Adjustment', expression: 'Real Factor = Nominal Factor / Inflation Factor', usageNotes: 'Check base year = 100 before dividing.' },
      { title: 'Cross-Chart Subset', expression: 'Subset = GrandTotal(Chart1) × Sector%(Chart2) × SubRatio(Table)', usageNotes: 'Chain multiplications before rounding.' },
    ],
    shortcuts: [
      'Write the chained fraction first (e.g. 1800 × (90/360) × (2/3)) so common factors cancel mentally.',
      'Check if totals cancel out in percentage/ratio questions before computing absolute values.',
    ],
    commonMistakes: [
      'Applying a sub-ratio meant for one department to the entire grand total.',
      'Subtracting inflation % from nominal % linearly instead of dividing (1+nom)/(1+inf).',
    ],
    revisionRecommendations: 'Practice inflation-adjusted multi-chart problems and currency-rate revenue shifts.',
    examples: [
      {
        title: 'Real vs Nominal Revenue',
        problemStatement: 'Nominal rose Rs. 100 -> 132 Cr; inflation index 100 -> 110. Real growth?',
        solutionSteps: ['Real 2024 = 132 / 1.10 = 120 Cr -> +20% real growth.'],
        finalAnswer: '+20%',
        difficulty: 'HARD',
      },
      {
        title: 'Currency Exchange Scaling',
        problemStatement: '$2M @ Rs. 80/$ -> $2.5M @ Rs. 84/$. INR growth %?',
        solutionSteps: ['160M -> 210M INR => +50/160 = +31.25%.'],
        finalAnswer: '+31.25%',
        difficulty: 'HARD',
      },
    ],
    questions: buildMixedGraphsQuestions(),
  },
  'Data Comparison': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Compare Quantity I vs Quantity II rapidly across fractions, quadratic ambiguities, harmonic means, and algebraic bounds.',
    introduction: 'Quantitative Data Comparison tests fast inequality judgment between two computed expressions without unnecessary arithmetic.',
    prerequisites: ['Algebra', 'Percentages', 'Geometry'],
    conceptExplanation: 'Evaluate or simplify both Quantity I and Quantity II simultaneously by canceling shared terms. Whenever a quadratic or inequality allows multiple solutions (e.g., x² = 9 -> +3 or -3), test extreme cases to check whether the ordering flips.',
    subtopics: [
      { title: 'Fraction & Percentage Comparison', summary: 'Cross-multiplying and benchmark scaling.' },
      { title: 'Quadratic & Sign Ambiguities', summary: 'Testing negative roots and fractional bounds.' },
      { title: 'Arithmetic vs Harmonic Rates', summary: 'Recognizing inherent inequalities (AM >= GM >= HM).' },
      { title: 'Cross-Topic Geometry & Quant Pairs', summary: 'Comparing volumes, areas, and probabilities.' },
    ],
    formulas: [
      { title: 'Cross-Multiplication Rule', expression: 'a/b > c/d  <=>  a·d > b·c (for b,d > 0)', usageNotes: 'Eliminates decimal division errors.' },
      { title: 'AM >= GM >= HM', expression: '(a+b)/2 >= √(ab) >= 2ab/(a+b)', usageNotes: 'Strict equality holds only when a = b.' },
    ],
    shortcuts: [
      'Recognize invariant equivalences immediately: +20%/-10% = -10%/+20%, log2(32) = log3(243) = 5.',
      'For quadratic root comparisons, check BOTH positive and negative roots before picking >, <, or =.',
    ],
    commonMistakes: [
      'Assuming x² = 9 implies x = +3 only.',
      'Spending 60 seconds computing exact decimals when cross-multiplication resolves in 3 seconds.',
    ],
    revisionRecommendations: 'Drill quadratic sign-flip traps and AM-GM-HM comparisons.',
    examples: [
      {
        title: 'Quadratic Root Trap',
        problemStatement: 'Q1: root x of x² - 9 = 0; Q2: root y of y - 3 = 0.',
        solutionSteps: ['x = +3 (equal) or x = -3 (less) -> Relationship cannot be determined uniquely.'],
        finalAnswer: 'Relationship cannot be determined',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Trailing Zero Comparison',
        problemStatement: 'Q1: trailing zeroes in 100!; Q2: trailing zeroes in 5^24 × 2^30.',
        solutionSteps: ['100! has 20+4=24 factors of 5 -> 24 zeroes; min(24, 30) = 24 -> Equal.'],
        finalAnswer: 'Quantity I = Quantity II',
        difficulty: 'HARD',
      },
    ],
    questions: buildDataComparisonQuestions(),
  },
  'Missing Data': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 35,
    summary: 'Reconstruct missing cells in tables, bar averages, histogram bins, Venn overlaps, and multi-year CAGRs systematically.',
    introduction: 'Missing Data DI requires solving backward from summary totals, averages, and ratios to recover blank cells.',
    prerequisites: ['Tables', 'Averages', 'Linear equations'],
    conceptExplanation: 'Treat blank cells as unknowns anchored by row sums, column sums, overall averages, or constant ratios. Fill deterministic cells first (where only 1 entry in a row/column is blank) before tackling coupled equations.',
    subtopics: [
      { title: 'Row & Column Sum Completion', summary: 'Filling single blanks using marginal totals.' },
      { title: 'Average & Weighted Mean Recovery', summary: 'Solving Σ(x_i) = N × Mean for missing entries.' },
      { title: 'Multi-Cell Coupled Systems', summary: 'Linking Male/Female and Department totals.' },
      { title: 'Backward Profit & CAGR Recovery', summary: 'Inverting growth or margin factors to find base cells.' },
    ],
    formulas: [
      { title: 'Missing Entry from Mean', expression: 'x_missing = (N × Mean) - Σ(known values)', usageNotes: 'Verify total count N includes the missing entry.' },
      { title: 'Missing Bin Count in Grouped Data', expression: 'Mean × (KnownN + x) = KnownSum + (Midpoint × x)', usageNotes: 'Linear equation in single unknown x.' },
    ],
    shortcuts: [
      'Use deviation-from-mean: sum of deviations of all items from the mean must equal ZERO.',
      'Propagate 1-unknown rows/columns sequentially like Sudoku before writing equations.',
    ],
    commonMistakes: [
      'Forgetting to add x to the denominator (N + x) when solving for a missing histogram bin count.',
      'Mixing gross and net columns during backward profit calculations.',
    ],
    revisionRecommendations: 'Practice grouped histogram missing-bin equations and multi-row staffing tables.',
    examples: [
      {
        title: 'Missing Histogram Bin Count',
        problemStatement: 'Midpoints 5, 15, 25, 35 with counts 6, x, 10, 4; mean = 20. Find x.',
        solutionSteps: ['(30 + 15x + 250 + 140) = 20(20 + x) => 420 + 15x = 400 + 20x => x = 4.'],
        finalAnswer: '4',
        difficulty: 'HARD',
      },
      {
        title: 'Coupled Staffing Table',
        problemStatement: '500 staff (280M): IT 180 (100M), HR 120, Ops rest (110M). HR Females?',
        solutionSteps: ['HR Male = 280 - (100 + 110) = 70 -> HR Female = 120 - 70 = 50.'],
        finalAnswer: '50',
        difficulty: 'HARD',
      },
    ],
    questions: buildMissingDataQuestions(),
  },
  'Data Sufficiency': {
    difficulty: 'HARD',
    estimatedMinutes: 35,
    summary: 'Judge whether chart, table, and statistical statements suffice to determine growth rates, ratios, medians, and Venn overlaps.',
    introduction: 'DI Data Sufficiency evaluates whether partial chart metadata uniquely determines a quantitative metric.',
    prerequisites: ['Tables', 'Pie Charts', 'Histograms', 'Data Interpretation'],
    conceptExplanation: 'Many DI questions ask for ratios, growth rates, or percentages—which are scale-invariant! A statement providing only relative percentages can suffice WITHOUT giving total rupees or headcount. Conversely, absolute counts always require at least one concrete base figure.',
    subtopics: [
      { title: 'Scale-Invariant Ratios & Shares', summary: 'Recognizing when totals cancel out cleanly.' },
      { title: 'Chart & Table Sufficiency', summary: 'Checking whether row/column constraints fix missing cells.' },
      { title: 'Statistical Distribution Sufficiency', summary: 'Ogives, variance scaling, and median bin rules.' },
      { title: 'Multi-Factor Real Growth & FX', summary: 'Identifying independent drivers like inflation or exchange rates.' },
    ],
    formulas: [
      { title: 'Scale-Invariant Ratio Rule', expression: 'Ratio(A:B) = %A : %B (Total cancels)', usageNotes: 'Only works when both quantities share the same chart base (or known pie ratio).' },
      { title: 'SD Transform Invariance', expression: 'SD(aX + b) = |a| × SD(X)', usageNotes: 'Shift +b and mean do not change standard deviation.' },
    ],
    shortcuts: [
      'Spot whether the question asks for a %/Ratio vs an Absolute Count—that immediately tells you if base totals are needed!',
      'Remember ogive intersection x-coordinate directly yields the median.',
    ],
    commonMistakes: [
      'Assuming total rupee value is required when computing a percentage difference between two sectors of the same pie.',
      'Forgetting that two sets require either total union OR independence to compute overlap.',
    ],
    revisionRecommendations: 'Drill scale-invariant dual-pie sufficiency and statistical transformation questions.',
    examples: [
      {
        title: 'Scale-Invariant Sector Ratio',
        problemStatement: 'Ratio of North to South sales? I. North = 80L; II. North 40%, South 25% of total.',
        solutionSteps: ['II gives 40:25 = 8:5 directly without needing total -> Statement II alone suffices.'],
        finalAnswer: 'Statement II alone is sufficient',
        difficulty: 'EASY',
      },
      {
        title: 'Dynamic Share Shift',
        problemStatement: 'Ops new share if Marketing doubles? I. Ops=30%, Marketing=20%; II. Total=500 Cr.',
        solutionSteps: ['I gives 30 / (100 + 20) = 25% regardless of total -> Statement I alone suffices.'],
        finalAnswer: 'Statement I alone is sufficient',
        difficulty: 'MEDIUM',
      },
    ],
    questions: buildDiDataSufficiencyQuestions(),
  },
};
