import {
  makeMcq,
  round2,
  type CurriculumQuestionSeed,
  type TopicCurriculumContent,
} from './types.ts';

function buildTablesQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // Table context 1: Campus Recruitment Offers across 4 Colleges (C1..C4) x 3 Branches (CSE, ECE, ME)
  // C1: (90, 50, 40) sum=180; C2: (120, 60, 45) sum=225; C3: (100, 75, 50) sum=225; C4: (150, 80, 70) sum=300
  const easyItems: Array<[string, string, string, [string, string, string], string]> = [
    ['Row Total Aggregation', 'Campus offers table — C1: CSE 90, ECE 50, ME 40; C2: CSE 120, ECE 60, ME 45. What is the total number of offers in C2?', '225', ['215', '235', '180'], '120 + 60 + 45 = 225 offers.'],
    ['Column Sum Extraction', 'Recruitment table — CSE offers: C1=90, C2=120, C3=100, C4=150. Find total CSE offers across all 4 colleges.', '460', ['440', '480', '450'], '90 + 120 + 100 + 150 = 460 offers.'],
    ['Maximum Cell Identification', 'Quarterly sales (units) — North(Q1=42, Q2=58), South(Q1=64, Q2=51), West(Q1=49, Q2=62). Which region-quarter had the highest sales?', 'South Q1 (64)', ['West Q2 (62)', 'North Q2 (58)', 'South Q2 (51)'], 'Comparing all 6 cells, South Q1 = 64 is maximum.'],
    ['Simple Cell Difference', 'IT Hiring Table — Firm A hired 140 in 2023 and 185 in 2024; Firm B hired 160 in 2023 and 175 in 2024. How many more did Firm A hire in 2024 than 2023?', '45', ['35', '55', '40'], '185 - 140 = 45 hires.'],
    ['Table Average Computation', 'Batch attendance — Mon: 84, Tue: 92, Wed: 88, Thu: 96, Fri: 90. Find the 5-day average attendance.', '90', ['88', '91', '92'], '(84+92+88+96+90)/5 = 450/5 = 90.'],
    ['Ratio Between Two Cells', 'Student enrollment — Science: 240, Commerce: 180, Arts: 120. What is the ratio of Science to Commerce students?', '4:3', ['3:2', '5:4', '2:1'], '240 : 180 = 4 : 3.'],
    ['Percentage Share of Row', 'Library books — Fiction: 300, Tech: 450, History: 150, Journals: 100. What % of total books are Tech books?', '45%', ['40%', '50%', '35%'], 'Total = 1,000; Tech = 450/1000 = 45%.'],
    ['Direct Lookup & Sum', 'Inventory table (boxes) — Item X: Store1=25, Store2=35; Item Y: Store1=40, Store2=30. Total boxes in Store 2?', '65', ['60', '70', '75'], 'Store 2 = 35 + 30 = 65 boxes.'],
    ['Minimum Value Comparison', 'Defect counts across shifts — Morning: 12, Afternoon: 19, Night: 8, Weekend: 15. Which shift recorded the fewest defects?', 'Night (8)', ['Morning (12)', 'Weekend (15)', 'Afternoon (19)'], '8 is the smallest value in the shift column.'],
    ['Row vs Column Difference', 'Exam passes — Math: Boys 70, Girls 80; Physics: Boys 65, Girls 75. How many total Girls passed?', '155', ['135', '145', '160'], '80 + 75 = 155 girls.'],
  ];
  easyItems.forEach((it, idx) => qs.push(makeMcq('EASY', it[0], it[1], it[2], it[3], it[4], idx)));

  const medItems: Array<[string, string, string, [string, string, string], string]> = [
    ['Percentage Growth Across Years', 'Table revenue (Rs. Lakh): Product P grew from 160 in 2023 to 200 in 2024; Product Q grew from 150 to 180. Which had higher % growth and by how much?', 'P by 5 pp (25% vs 20%)', ['Q by 5 pp', 'P by 10 pp', 'Both 20%'], 'P: +40/160 = 25%; Q: +30/150 = 20% -> P leads by 5 percentage points.'],
    ['Weighted Pass Percentage', 'Batch results table — Batch A (60 students, 80% pass), Batch B (40 students, 70% pass). What is the combined pass percentage?', '76%', ['75%', '78%', '74%'], 'Passed = 48 + 28 = 76 out of 100 = 76%.'],
    ['Salary Table Per-Capita Avg', 'Dept table — HR: 5 staff (Total Rs. 2.5L), Tech: 15 staff (Total Rs. 13.5L). Overall average monthly salary?', 'Rs. 80,000', ['Rs. 70,000', 'Rs. 85,000', 'Rs. 90,000'], 'Total Rs. 16L / 20 staff = Rs. 0.8L = Rs. 80,000.'],
    ['Female-to-Male Ratio Across Depts', 'Employee table (M, F) — Sales(40, 20), Ops(60, 40), Support(50, 40). Combined Male:Female ratio?', '3:2', ['5:3', '4:3', '2:1'], 'Total M = 150, Total F = 100 -> 150:100 = 3:2.'],
    ['Percentage Point Gap', 'Market share table — Brand X: 2022=22%, 2023=28%, 2024=35%; Brand Y: 2022=30%, 2023=27%, 2024=24%. Ratio of X’s gain to Y’s drop (2022–2024)?', '13:6', ['2:1', '11:6', '13:8'], 'X gained 35-22=13 pp; Y dropped 30-24=6 pp -> 13:6.'],
    ['Tax-Adjusted Net Income', 'Company profit before tax (Rs. Cr): 2022=40 (tax 25%), 2023=50 (tax 20%). Find combined profit AFTER tax.', 'Rs. 70 Cr', ['Rs. 68 Cr', 'Rs. 72 Cr', 'Rs. 75 Cr'], '2022 PAT = 40×0.75 = 30; 2023 PAT = 50×0.80 = 40 -> Total = Rs. 70 Cr.'],
    ['Target Achievement Index', 'Targets vs Actuals — Zone1 (100 vs 90), Zone2 (120 vs 132), Zone3 (80 vs 78). Combined actual-to-target %?', '100%', ['98%', '102%', '96%'], 'Total actual = 90+132+78 = 300; Total target = 100+120+80 = 300 -> 100%.'],
    ['Per-Unit Cost Comparison', 'Production table — Plant A: 500 units @ Rs. 20,000 total; Plant B: 800 units @ Rs. 28,000 total. Difference in unit cost?', 'Rs. 5/unit', ['Rs. 4/unit', 'Rs. 6/unit', 'Rs. 8/unit'], 'Plant A = Rs. 40/unit; Plant B = Rs. 35/unit -> Diff = Rs. 5/unit.'],
    ['Ratio of Totals Across Selected Rows', 'Export table (tons) — Wheat: 2023=120, 2024=180; Rice: 2023=150, 2024=210. Ratio of 2023 total to 2024 total?', '9:13', ['3:4', '27:38', '5:7'], '2023 = 270, 2024 = 390 -> divide by 30 = 9:13.'],
    ['Conditional Subset Percentage', 'Scholarship table — Eligible: 120 (Applied: 90, Awarded: 60). What % of applicants were awarded scholarships?', '66.67%', ['50%', '75%', '60%'], 'Awarded / Applied = 60 / 90 = 66.67%.'],
  ];
  medItems.forEach((it, idx) => qs.push(makeMcq('MEDIUM', it[0], it[1], it[2], it[3], it[4], idx)));

  const hardItems: Array<[string, string, string, [string, string, string], string]> = [
    ['Reversed Margin Table', 'Export table shows Sales = Rs. 138 Cr and Profit = 15% of Cost. What was Cost in that period?', 'Rs. 120 Cr', ['Rs. 117.3 Cr', 'Rs. 122 Cr', 'Rs. 115 Cr'], 'Cost = 138 / 1.15 = Rs. 120 Cr.'],
    ['Multi-Column Weighted Yield', 'Marks table (Score / Max) — Quant: 42/50, Verbal: 24/30, Coding: 54/60. Overall percentage score across all sections?', '85.71%', ['84.5%', '86.67%', '88.0%'], 'Total scored = 42+24+54 = 120 out of 50+30+60 = 140 -> 120/140 = 85.71%.'],
    ['Missing Cell Reconstruction', '4-Quarter sales avg = Rs. 55 Cr. Q1 = 40, Q2 = 60, and Q4 is 50% more than Q3. Find Q4 sales.', 'Rs. 72 Cr', ['Rs. 60 Cr', 'Rs. 68 Cr', 'Rs. 75 Cr'], 'Total = 220 -> Q3 + Q4 = 120. 2.5×Q3 = 120 => Q3 = 48 -> Q4 = 72 Cr.'],
    ['Nested Percentage Table', 'College table: 1,000 students total. 40% are Final Year; 60% of Final Year sit for placements; 75% of those get offers. How many Final Year students get offers?', '180', ['160', '200', '240'], '1000 × 0.40 × 0.60 × 0.75 = 180 students.'],
    ['Attrition Net Headcount', 'Headcount table — Start: 400. Q1 (+40 joined, 20 left), Q2 (+30 joined, 10 left), Q3 (+20 joined, 30 left). Net % change from start?', '+7.5%', ['+5.0%', '+10.0%', '+6.25%'], 'Net change = (+20) + (+20) + (-10) = +30. 30/400 = +7.5%.'],
    ['Effective Tax Slab Table', 'Income Rs. 12 Lakh taxed as: 0–3L @ 0%, 3–7L @ 10%, 7–12L @ 20%. Effective overall tax rate?', '11.67%', ['12.5%', '10.0%', '13.33%'], 'Tax = 0 + 0.10(4L) + 0.20(5L) = 0.4 + 1.0 = 1.4L -> 1.4/12 = 11.67%.'],
    ['Compound Growth Across Table', 'Users grew from 20,000 in 2021 to 26,620 in 2024 with uniform annual growth. Find the annual growth rate.', '10%', ['11%', '9%', '12%'], '26620/20000 = 1.331 = 1.1³ => annual rate = 10%.'],
    ['Cross-Ratio Normalization', 'Table lists Dept A (M:F = 3:2, total 150) and Dept B (M:F = 5:3, total 160). Ratio of total Males to Dept B Females?', '19:6', ['15:6', '3:1', '17:6'], 'Males = 90 + 100 = 190; Dept B Females = 60 -> 190:60 = 19:6.'],
    ['Productivity Per Hour Table', 'Shift output — Team Alpha: 6 devs × 8h = 240 tickets; Team Beta: 5 devs × 6h = 180 tickets. Which team has higher tickets/dev-hour?', 'Beta (6 vs 5)', ['Alpha (6 vs 5)', 'Equal at 5', 'Beta (7 vs 5)'], 'Alpha: 240/48 = 5; Beta: 180/30 = 6 tickets/dev-hr.'],
    ['Dynamic Inventory Valuation', 'Stock table: 100 items @ Rs. 500; price drops 10% while stock rises 20%. Percentage change in total inventory value?', '+8%', ['+10%', '+6%', '+12%'], '0.90 × 1.20 = 1.08 -> +8% total value.'],
  ];
  hardItems.forEach((it, idx) => qs.push(makeMcq('HARD', it[0], it[1], it[2], it[3], it[4], idx)));
  return qs;
}

function buildBarGraphsQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // Generate 30 bar graph questions (10E, 10M, 10H) with crisp bar series data
  const easyBars: Array<[string, string, string, [string, string, string], string]> = [
    ['Single Bar Reading', 'Bar chart of laptop sales (units): Dell=45, HP=60, Lenovo=35, Apple=20. Total sales across all brands?', '160', ['150', '170', '145'], '45 + 60 + 35 + 20 = 160 units.'],
    ['Tallest-Shortest Difference', 'Bar heights (monthly rain mm): Jun=120, Jul=240, Aug=210, Sep=90. Difference between highest and lowest?', '150 mm', ['120 mm', '160 mm', '130 mm'], '240 - 90 = 150 mm.'],
    ['Mean Bar Height', 'Exam scores bar chart: S1=72, S2=84, S3=78, S4=86. Average bar height?', '80', ['79', '81', '82'], '(72+84+78+86)/4 = 320/4 = 80.'],
    ['Bar Ratio Comparison', 'Bar chart of runs scored: Virat=96, Rohit=72, Gill=60. Ratio of Virat to Rohit?', '4:3', ['3:2', '5:4', '8:5'], '96 : 72 = 4 : 3.'],
    ['Percentage Exceeding Threshold', 'Bar chart of 5 stores (Rs. K): S1=40, S2=55, S3=70, S4=45, S5=80. How many stores exceeded Rs. 50K?', '3', ['2', '4', '1'], 'S2(55), S3(70), S5(80) -> 3 stores.'],
    ['Stacked Bar Segment', 'Stacked bar for Dept X shows 65 Full-time + 35 Interns. What fraction are Interns?', '7/20', ['7/13', '3/10', '1/3'], 'Total = 100; Interns = 35/100 = 7/20.'],
    ['Grouped Bar Difference', 'Grouped bar for 2024: Imports = 140, Exports = 115. Trade gap?', '25', ['35', '15', '30'], '140 - 115 = 25.'],
    ['Bar Value Percentage', 'Bar chart (units): Jan=50, Feb=75, Mar=100. Jan is what percentage of Mar?', '50%', ['40%', '60%', '75%'], '50 / 100 × 100 = 50%.'],
    ['Bar Sum Subset', 'Placement bars: TCS=85, Infosys=65, Wipro=50, Cognizant=40. Combined TCS and Wipro offers?', '135', ['125', '145', '150'], '85 + 50 = 135 offers.'],
    ['Second-Largest Bar', 'City temperatures bar (°C): Delhi=44, Jaipur=46, Pune=36, Chennai=41. Second-highest temperature?', '44°C', ['46°C', '41°C', '42°C'], 'Ordered: 46, 44, 41, 36 -> second-highest is 44°C.'],
  ];
  easyBars.forEach((b, idx) => qs.push(makeMcq('EASY', b[0], b[1], b[2], b[3], b[4], idx)));

  const medBars: Array<[string, string, string, [string, string, string], string]> = [
    ['Bar Growth Rate', 'Production bars (tons): 2022=240, 2023=300, 2024=360. Compare % growth in 2023 vs 2024.', '2023 higher (25% vs 20%)', ['2024 higher (25% vs 20%)', 'Both equal at 20%', '2023 higher (30% vs 25%)'], '2023: +60/240 = 25%; 2024: +60/300 = 20%.'],
    ['Grouped Bar Total Share', 'Grouped bars (Boys, Girls): A(30,20), B(40,30), C(50,30). Boys make up what % of total students?', '60%', ['55%', '62.5%', '58%'], 'Boys = 120, Total = 200 -> 120/200 = 60%.'],
    ['Stacked Bar Sub-Ratio', 'Stacked bars (Hardware, Software) in Rs. Cr: Y1(20, 30), Y2(25, 45), Y3(35, 65). Ratio of total Hardware to total Software?', '4:7', ['3:5', '8:13', '1:2'], 'HW = 80, SW = 140 -> 80:140 = 4:7.'],
    ['Above-Average Bars', 'Monthly sales bars: Jan=30, Feb=40, Mar=60, Apr=50, May=70. How many months beat the 5-month average?', '2 months', ['3 months', '1 month', '4 months'], 'Average = 250/5 = 50. Strictly above 50: Mar(60), May(70) = 2 months.'],
    ['Grouped Bar Crossover', 'Revenue vs Expense bars (Cr): 2021(40,35), 2022(50,42), 2023(60,48), 2024(70,60). Which year had the highest profit margin % on expense?', '2023 (25%)', ['2022 (22%)', '2024 (20%)', '2021 (18%)'], 'Margins: 2021=14.3%, 2022=19.0%, 2023=12/48=25%, 2024=16.7%.'],
    ['Weighted Bar Average', 'Bar chart shows unit price Rs. 20, Rs. 30, Rs. 50 for quantities 10, 20, 20. Weighted average unit price?', 'Rs. 36', ['Rs. 33.33', 'Rs. 35', 'Rs. 38'], '(200 + 600 + 1000) / 50 = 1800 / 50 = Rs. 36.'],
    ['Stacked Bar Percentage Shift', '2023 bar: 80 Online + 120 Offline. 2024 bar: 150 Online + 100 Offline. Percentage point rise in Online share?', '+20 pp', ['+15 pp', '+25 pp', '+18 pp'], '2023 Online = 80/200 = 40%; 2024 Online = 150/250 = 60% -> +20 pp.'],
    ['Target Deficit Recovery', 'Quarterly bars: Q1=45, Q2=55, Q3=60. Annual target = 240. What must Q4 reach to meet the annual target?', '80', ['75', '85', '70'], '240 - (45 + 55 + 60) = 80.'],
    ['Bar Index Comparison', 'Index bar (Base 2020=100): 2021=115, 2022=138, 2023=161. Percentage increase from 2021 to 2022?', '20%', ['23%', '18%', '22%'], '(138 - 115)/115 = 23/115 = 20%.'],
    ['Median of Bar Series', '7 daily ticket bars: 18, 24, 15, 30, 22, 27, 19. Find the median bar value.', '22', ['24', '19', '23'], 'Sorted: 15, 18, 19, 22, 24, 27, 30 -> middle = 22.'],
  ];
  medBars.forEach((b, idx) => qs.push(makeMcq('MEDIUM', b[0], b[1], b[2], b[3], b[4], idx)));

  const hardBars: Array<[string, string, string, [string, string, string], string]> = [
    ['Reversed Scale Bar Interpretation', 'Bar chart (in thousands) shows Profit% on Cost = 25% in 2024 with Revenue = Rs. 250k. What was 2024 Cost?', 'Rs. 200k', ['Rs. 187.5k', 'Rs. 210k', 'Rs. 195k'], 'Cost = 250k / 1.25 = Rs. 200k.'],
    ['Two-Bar Elasticity Ratio', 'When Price bar jumps from Rs. 40 to Rs. 50, Quantity bar drops from 100 to 85. Ratio of % Price change to % Quantity drop?', '5:3', ['4:3', '3:2', '2:1'], 'Price +25%, Quantity -15% -> 25 : 15 = 5 : 3.'],
    ['Truncated Axis Illusion', 'A bar chart starts its Y-axis at 50 instead of 0: Bar A height above baseline = 10 (value 60), Bar B height = 20 (value 70). True % excess of B over A?', '16.67%', ['100%', '50%', '20%'], 'True values are 70 vs 60 -> (70-60)/60 = 16.67% (visual height doubled falsely).'],
    ['Dual-Axis Bar Comparison', 'Primary axis Revenue(Cr): 2023=80, 2024=100; Secondary axis Profit%: 2023=15%, 2024=18% (on Revenue). % rise in absolute profit?', '50%', ['20%', '35%', '44%'], '2023 Profit = 12 Cr; 2024 Profit = 18 Cr -> +6/12 = +50%.'],
    ['Compound Bar Allocation', 'Total budget bar = Rs. 600 Cr. Infra gets 40%; Education gets 30% of REMAINDER. Education budget?', 'Rs. 108 Cr', ['Rs. 180 Cr', 'Rs. 120 Cr', 'Rs. 96 Cr'], 'Remainder = 60% of 600 = 360 Cr -> 30% of 360 = Rs. 108 Cr.'],
    ['Stacked Bar Implied Ratio', 'In a 100% stacked bar for Team A: Junior 45%, Mid 35%, Senior 20%. If Seniors = 16 staff, how many Juniors?', '36', ['32', '40', '28'], '20% = 16 => total = 80 -> 45% of 80 = 36 Juniors.'],
    ['Variance From Target Bar', 'Monthly deviations from target 100: +12, -8, +15, -5, -4, +14. Actual 6-month total?', '624', ['614', '634', '600'], 'Net deviation = +24 -> 6×100 + 24 = 624.'],
    ['Breakeven Grouped Bar', 'Fixed Cost = Rs. 1,200; Variable Cost = Rs. 30/unit; Selling Price = Rs. 50/unit. At what bar quantity do Revenue and Total Cost bars match?', '60 units', ['50 units', '40 units', '75 units'], '1200 / (50 - 30) = 60 units.'],
    ['CAGR Estimation from Bars', 'Subscriptions rose from 500 (2021) to 864 (2024) at constant annual growth. Annual growth rate?', '20%', ['18%', '22%', '24%'], '(1+r)³ = 864/500 = 1.728 = 1.2³ => 20%.'],
    ['Conditional Subgroup Removal', '5 department bars average 64. Removing the highest bar drops the average to 58. Value of highest bar?', '88', ['84', '90', '82'], '320 - 4×58 = 320 - 232 = 88.'],
  ];
  hardBars.forEach((b, idx) => qs.push(makeMcq('HARD', b[0], b[1], b[2], b[3], b[4], idx)));
  return qs;
}

function buildLineGraphsQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  const easyLine: Array<[string, string, string, [string, string, string], string]> = [
    ['Trend Slope Direction', 'Line graph of daily users (k): Mon=12, Tue=15, Wed=19, Thu=24, Fri=30. Between which two consecutive days was the increase largest?', 'Thu to Fri (+6k)', ['Wed to Thu (+5k)', 'Tue to Wed (+4k)', 'Mon to Tue (+3k)'], 'Increases: +3, +4, +5, +6 -> largest is Thu to Fri.'],
    ['Net Change Start to End', 'Line graph starts at 140 in Jan and ends at 210 in Jun. Total net increase?', '70', ['60', '80', '65'], '210 - 140 = 70.'],
    ['Peak vs Trough Span', 'Temperature line (°C): 6AM=18, 10AM=25, 2PM=34, 6PM=28, 10PM=21. Range between peak and trough?', '16°C', ['14°C', '18°C', '12°C'], '34 - 18 = 16°C.'],
    ['Intersection / Crossover Point', 'Line A: (Y1=20, Y2=30, Y3=40); Line B: (Y1=40, Y2=30, Y3=20). In which year do Lines A and B intersect?', 'Y2 (value 30)', ['Y1', 'Y3', 'Never'], 'At Y2 both series take the exact value 30.'],
    ['Linear Interpolation Midpoint', 'Assuming steady linear growth from 100 in 2020 to 160 in 2024, estimate the 2022 value.', '130', ['125', '135', '140'], 'Midpoint = (100 + 160)/2 = 130.'],
    ['Average Line Level', 'Speed line (km/h): t1=40, t2=60, t3=50, t4=70. Average speed across the 4 points?', '55 km/h', ['50 km/h', '60 km/h', '52.5 km/h'], '(40+60+50+70)/4 = 220/4 = 55 km/h.'],
    ['Absolute Drop Calculation', 'Website visits (k) fell from 95 in May to 76 in June. Percentage drop?', '20%', ['19%', '25%', '15%'], '19 / 95 × 100 = 20%.'],
    ['Cumulative Area Approximation', 'Monthly output line: Jan=30, Feb=35, Mar=45, Apr=50. Total Q1 (Jan-Mar) output?', '110', ['160', '105', '115'], '30 + 35 + 45 = 110.'],
    ['Flat Segment Identification', 'Price line: D1=50, D2=55, D3=55, D4=62, D5=58. On which interval was the rate of change zero?', 'D2 to D3', ['D1 to D2', 'D3 to D4', 'D4 to D5'], '55 to 55 has zero change.'],
    ['Ratio of Endpoints', 'Enrollment line rises from 250 in 2020 to 400 in 2024. Ratio of 2024 to 2020?', '8:5', ['5:3', '7:5', '4:3'], '400 : 250 = 8 : 5.'],
  ];
  easyLine.forEach((l, idx) => qs.push(makeMcq('EASY', l[0], l[1], l[2], l[3], l[4], idx)));

  const medLine: Array<[string, string, string, [string, string, string], string]> = [
    ['Steepest Percentage Jump', 'Series: 2021=40, 2022=52, 2023=65, 2024=78. Which year had the steepest % growth?', '2022 (30%)', ['2023 (25%)', '2024 (20%)', 'All equal'], '2022: 12/40=30%; 2023: 13/52=25%; 2024: 13/65=20%.'],
    ['Two-Line Divergence Gap', 'Line X: 50, 65, 80, 95; Line Y: 45, 50, 55, 60. Sum of gaps (X - Y) across all 4 periods?', '75', ['70', '80', '65'], 'Gaps: 5 + 15 + 25 + 30 = 75.'],
    ['3-Period Moving Average', 'Data points: 12, 18, 24, 30, 36. What is the 3-period moving average centered at the 3rd point?', '24', ['22', '26', '20'], '(18 + 24 + 30)/3 = 24.'],
    ['Successive Line Shifts', 'Index begins at 200: +15% in Year 1, -20% in Year 2, +25% in Year 3. Final index?', '230', ['220', '240', '215'], '200 × 1.15 × 0.80 × 1.25 = 230.'],
    ['Slope Ratio Comparison', 'Line A climbs 40 units in 4 hrs; Line B climbs 45 units in 3 hrs. Ratio of A’s slope to B’s slope?', '2:3', ['3:4', '4:5', '8:9'], 'Slope A = 10/hr, Slope B = 15/hr -> 10:15 = 2:3.'],
    ['Cumulative Deficit Line', 'Target = 50/mo. Actuals: M1=42, M2=56, M3=44, M4=58. Cumulative net surplus/deficit after M4?', '0 (On target)', ['+4 surplus', '-4 deficit', '+2 surplus'], 'Deviations: -8 + 6 - 6 + 8 = 0.'],
    ['Piecewise Linear Distance', 'Speed-time graph: 40 km/h from t=0 to 2h, then 60 km/h from t=2 to 5h. Total distance covered?', '260 km', ['250 km', '240 km', '280 km'], '40×2 + 60×3 = 80 + 180 = 260 km.'],
    ['Trapezoid Area Under Curve', 'Velocity ramps linearly from 10 m/s at t=0 to 30 m/s at t=6 s. Distance travelled in 6 seconds?', '120 m', ['90 m', '180 m', '100 m'], 'Area of trapezoid = 0.5×(10 + 30)×6 = 120 m.'],
    ['Recovery Percentage Trap', 'A stock line drops 20% from Rs. 100 to Rs. 80. What % rise is needed from Rs. 80 to return to Rs. 100?', '25%', ['20%', '22.5%', '30%'], 'Gain = 20 / 80 × 100 = 25%.'],
    ['Double-Line Sum Crossing', 'Line P = 20 + 5t, Line Q = 80 - 10t (t in months). At what t do they intersect?', 't = 4 months', ['t = 3 months', 't = 5 months', 't = 6 months'], '20 + 5t = 80 - 10t => 15t = 60 => t = 4.'],
  ];
  medLine.forEach((l, idx) => qs.push(makeMcq('MEDIUM', l[0], l[1], l[2], l[3], l[4], idx)));

  const hardLine: Array<[string, string, string, [string, string, string], string]> = [
    ['Ratio of Rates of Change', 'Population line (k): 2020=100, 2022=121 (exponential). Find the value in 2023 at the same annual rate.', '133.1k', ['132k', '131.5k', '135k'], '(1+r)² = 1.21 => r = 10% -> 2023 = 121 × 1.1 = 133.1k.'],
    ['Inflection & Reversal Point', 'Cumulative profit (Cr): Q1=10, Q2=28, Q3=40, Q4=35. Which quarter suffered an operating LOSS?', 'Q4 (-5 Cr)', ['Q3 (+12 Cr)', 'Q2 (+18 Cr)', 'None'], 'Quarterly profits: Q1=10, Q2=18, Q3=12, Q4 = 35 - 40 = -5 Cr.'],
    ['Two-Series Divergence Time', 'Cost C(n) = 500 + 20n; Revenue R(n) = 45n. How many units yield a Rs. 500 profit?', '40 units', ['30 units', '20 units', '50 units'], '45n - (500 + 20n) = 500 => 25n = 1000 => n = 40.'],
    ['Harmonic Mean Along Trend', 'Speed line: 1st 60 km at 30 km/h, 2nd 60 km at 60 km/h. Effective average speed?', '40 km/h', ['45 km/h', '42 km/h', '48 km/h'], '2×30×60 / (30+60) = 40 km/h.'],
    ['Multi-Year Base Shift', 'Price index (Base 2020=100): 2022=125, 2024=150. If re-indexed with Base 2022=100, what is the 2024 index?', '120', ['125', '115', '130'], '(150 / 125) × 100 = 120.'],
    ['Log-Scale Trend Ratio', 'On a semi-log chart where equal vertical steps multiply value by 2: Y1=10, Y2=20, Y3=40. What is Y5?', '160', ['80', '120', '320'], '10 × 2^(5-1) = 160.'],
    ['Exponential Decay Half-Life', 'Active users halve every 6 months: 64,000 at t=0. Users remaining after 24 months?', '4,000', ['8,000', '2,000', '16,000'], '4 half-lives -> 64,000 / 2⁴ = 4,000.'],
    ['Weighted Slope Portfolio', 'Fund A (60% weight) grew +15%; Fund B (40% weight) dropped -10%. Portfolio net return?', '+5%', ['+2.5%', '+7%', '+6%'], '0.6×15 + 0.4×(-10) = 9 - 4 = +5%.'],
    ['Net Area Difference', 'Income line steady at 80/mo for 6 mos; Expense line rises linearly from 50 (M1) to 90 (M6) (avg 70). 6-month total net savings?', '60', ['50', '70', '40'], '6×(80 - 70) = 60.'],
    ['Break-Even Elasticity', 'Selling price rises +25% while unit sales drop -20%. Net change in total revenue line?', '0% (Unchanged)', ['+5%', '-5%', '+2.5%'], '1.25 × 0.80 = 1.00 -> 0% change.'],
  ];
  hardLine.forEach((l, idx) => qs.push(makeMcq('HARD', l[0], l[1], l[2], l[3], l[4], idx)));
  return qs;
}

function buildPieChartsQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  const easyPie: Array<[string, string, string, [string, string, string], string]> = [
    ['Percent to Central Angle', 'In a pie chart, Software accounts for 25% of revenue. What is its central angle?', '90°', ['72°', '108°', '80°'], '25% of 360° = 90°.'],
    ['Angle to Value Calculation', 'Total budget is Rs. 360 Cr. Sector Education spans 60°. Find Education budget.', 'Rs. 60 Cr', ['Rs. 72 Cr', 'Rs. 50 Cr', 'Rs. 90 Cr'], '(60/360)×360 = Rs. 60 Cr.'],
    ['Remaining Sector Percentage', 'Pie sectors: Food 35%, Rent 30%, Transport 15%, Savings = rest. Find Savings %.', '20%', ['25%', '15%', '10%'], '100 - (35+30+15) = 20%.'],
    ['Sector Value Difference', 'Total Rs. 20,000 pie: A=40%, B=25%, C=35%. How much larger is A than B?', 'Rs. 3,000', ['Rs. 2,500', 'Rs. 3,500', 'Rs. 4,000'], '(40% - 25%) of 20,000 = 15% × 20,000 = Rs. 3,000.'],
    ['Angle to Percentage', 'A sector has a central angle of 54°. What percentage of the total pie does it represent?', '15%', ['12%', '18%', '20%'], '(54 / 360) × 100 = 15%.'],
    ['Total Reconstruction from One Sector', 'Sector Marketing (18%) equals Rs. 9 Lakh. What is the entire pie total?', 'Rs. 50 Lakh', ['Rs. 45 Lakh', 'Rs. 55 Lakh', 'Rs. 60 Lakh'], '9 / 0.18 = Rs. 50 Lakh.'],
    ['Sector Ratio Comparison', 'Sector X = 108°, Sector Y = 72°. What is the ratio X : Y?', '3:2', ['4:3', '5:3', '2:1'], '108 : 72 = 3 : 2.'],
    ['Combined Two-Sector Value', 'Out of 1,800 graduates: IT=30%, Core=20%, Finance=25%, Others=25%. Combined IT + Finance?', '990', ['900', '1,080', '810'], '55% of 1,800 = 990.'],
    ['Degree Sum Verification', 'Four sectors measure 90°, 120°, 85°, and x°. Find x.', '65°', ['75°', '55°', '70°'], '360 - (90+120+85) = 65°.'],
    ['Sector Average Value', 'Pie total = Rs. 900 Cr split across 5 departments. Average allocation per department?', 'Rs. 180 Cr', ['Rs. 150 Cr', 'Rs. 200 Cr', 'Rs. 225 Cr'], '900 / 5 = Rs. 180 Cr.'],
  ];
  easyPie.forEach((p, idx) => qs.push(makeMcq('EASY', p[0], p[1], p[2], p[3], p[4], idx)));

  const medPie: Array<[string, string, string, [string, string, string], string]> = [
    ['Mixed Angle & Percent Pie', 'Expenses: Salaries 144°, Rent 25%, Cloud 15%, Misc = rest. What % is Misc?', '20%', ['15%', '25%', '18%'], 'Salaries = 144/360 = 40%. Misc = 100 - (40+25+15) = 20%.'],
    ['Dual-Pie Growth Comparison', '2023 Pie (Rs. 400 Cr): R&D 20%. 2024 Pie (Rs. 500 Cr): R&D 24%. % growth in absolute R&D spend?', '50%', ['20%', '40%', '35%'], '2023 = 80 Cr; 2024 = 120 Cr -> +40/80 = +50%.'],
    ['Nested Gender Breakdown', 'Pie (1,200 staff): Ops = 40%. Within Ops, Male:Female = 3:2. Female staff in Ops?', '192', ['288', '240', '160'], 'Ops = 480; Females = (2/5)×480 = 192.'],
    ['Reallocation Effect on Pie', 'Rs. 1,000 Cr pie: Health=30% (300 Cr), Defense=40% (400 Cr). If Rs. 50 Cr shifts from Defense to Health, new Health angle?', '126°', ['108°', '120°', '135°'], 'Health = 350/1000 = 35% -> 0.35×360 = 126°.'],
    ['Percentage More Than Sector', 'Sector A = 45%, Sector B = 30%. By what % is Sector A larger than Sector B?', '50%', ['15%', '33.33%', '40%'], '(45 - 30) / 30 × 100 = 50%.'],
    ['Average of Selected Sectors', 'Pie (Rs. 720 Cr): Sectors P=75°, Q=105°, R=90°. Average value of P, Q, R?', 'Rs. 180 Cr', ['Rs. 160 Cr', 'Rs. 200 Cr', 'Rs. 210 Cr'], 'Total angle = 270° = 540 Cr -> Avg = 540/3 = Rs. 180 Cr.'],
    ['Pie to Bar Difference', 'Pie (total 500): Category M=28%. Bar count for N=190. Difference N - M?', '50', ['40', '60', '45'], 'M = 0.28×500 = 140 -> 190 - 140 = 50.'],
    ['Two-Pie Combined Share', 'City A (2,000 cars, EV=15%) & City B (3,000 cars, EV=25%). Combined EV %?', '21%', ['20%', '22%', '19%'], '(300 + 750) / 5000 = 1050/5000 = 21%.'],
    ['Sector Remainder Ratio', 'Pie = 100%: A=32%, B=28%, C & D share the rest in ratio 3:2. Find D’s angle.', '57.6°', ['86.4°', '72°', '64.8°'], 'Rest = 40%; D = (2/5)×40% = 16% -> 16×3.6 = 57.6°.'],
    ['Cost vs Revenue Pie', 'Revenue pie = Rs. 800 Cr (Region X = 25%). Cost = Rs. 600 Cr (Region X = 30%). Region X profit?', 'Rs. 20 Cr', ['Rs. 40 Cr', 'Rs. 30 Cr', 'Rs. 25 Cr'], 'Rev X = 200 Cr, Cost X = 180 Cr -> Profit = Rs. 20 Cr.'],
  ];
  medPie.forEach((p, idx) => qs.push(makeMcq('MEDIUM', p[0], p[1], p[2], p[3], p[4], idx)));

  const hardPie: Array<[string, string, string, [string, string, string], string]> = [
    ['Dual-Pie Unknown Total', 'Total Applicants pie = 3,600 (CSE=30%). Selected pie = 900 (CSE=40%). CSE selection %?', '33.33%', ['30%', '40%', '25%'], 'CSE applied = 1080; selected = 360 -> 360/1080 = 33.33%.'],
    ['Dynamic Pie Total Change', '2023 pie Rs. 500 Cr (Marketing 20%). In 2024 Marketing rises +50% while all other sectors stay constant. Marketing’s new share in 2024 pie?', '27.27%', ['30%', '25%', '28.57%'], 'Marketing = 150 Cr; Others = 400 Cr; New total = 550 Cr -> 150/550 = 27.27%.'],
    ['Nested Three-Layer Pie', 'University 2,400: Engg=50%; inside Engg, CS=40%; inside CS, Placed=85%. Placed CS students?', '408', ['480', '360', '420'], '2400 × 0.50 × 0.40 × 0.85 = 408.'],
    ['Difference in Angles Without Total', 'In a pie chart, X exceeds Y by 12.5% of the entire chart. Difference between central angles of X and Y?', '45°', ['40°', '36°', '50°'], '12.5% of 360° = 45°.'],
    ['Inverse Sector Reconstruction', 'If 24° in a pie represents Rs. 48,000, what does 135° represent?', 'Rs. 2,70,000', ['Rs. 2,40,000', 'Rs. 2,88,000', 'Rs. 2,50,000'], '1° = Rs. 2,000 -> 135 × 2,000 = Rs. 2,70,000.'],
    ['Tax Slice Deduction', 'Gross income pie = Rs. 1,000 Cr; Sector K = 36° (gross). After 30% tax on K, net value of K?', 'Rs. 70 Cr', ['Rs. 100 Cr', 'Rs. 60 Cr', 'Rs. 75 Cr'], 'Gross K = 10% = Rs. 100 Cr; Net = 70% = Rs. 70 Cr.'],
    ['Equalizing Two Sectors', 'Pie total Rs. 900 Cr: Dept A = 120°, Dept B = 80°. How many crores must move from A to B to equalize them?', 'Rs. 50 Cr', ['Rs. 100 Cr', 'Rs. 40 Cr', 'Rs. 60 Cr'], 'Difference = 40° -> move 20° = (20/360)×900 = Rs. 50 Cr.'],
    ['Two-Pie Ratio of Subsets', 'Pie 1 (1,500): A=24%. Pie 2 (2,000): B=27%. Ratio of value A in Pie 1 to value B in Pie 2?', '2:3', ['3:4', '4:5', '5:6'], 'A = 360, B = 540 -> 360:540 = 2:3.'],
    ['Conditional Exclusion Pie', 'Pie (1,000 voters): A=40%, B=35%, C=25%. If all C voters abstain, what is A’s share among remaining voters?', '53.33%', ['50%', '55%', '57.14%'], '400 / (400 + 350) = 400/750 = 53.33%.'],
    ['Degree-Weighted Average Cost', 'Energy mix pie: Coal 180° (@ Rs. 4/unit), Solar 90° (@ Rs. 2/unit), Hydro 90° (@ Rs. 2/unit). Weighted cost/unit?', 'Rs. 3/unit', ['Rs. 2.67/unit', 'Rs. 3.25/unit', 'Rs. 2.50/unit'], 'Weights 2:1:1 -> (2×4 + 1×2 + 1×2)/4 = 12/4 = Rs. 3/unit.'],
  ];
  hardPie.forEach((p, idx) => qs.push(makeMcq('HARD', p[0], p[1], p[2], p[3], p[4], idx)));
  return qs;
}

function buildHistogramsQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  const easyHist: Array<[string, string, string, [string, string, string], string]> = [
    ['Total Frequency Count', 'Histogram bin counts: [0-10): 5, [10-20): 12, [20-30): 18, [30-40]: 15. Total observations?', '50', ['45', '55', '40'], '5 + 12 + 18 + 15 = 50.'],
    ['Modal Class Identification', 'Histogram scores: [40-50): 8, [50-60): 14, [60-70): 22, [70-80]: 11. Which is the modal class?', '60-70', ['50-60', '70-80', '40-50'], 'Highest bar frequency is 22 in [60-70).'],
    ['Bin Width Reading', 'Histogram class boundaries are 10-25, 25-40, 40-55, 55-70. What is the uniform class width?', '15', ['10', '20', '14'], '25 - 10 = 15.'],
    ['Threshold Cumulative Count', 'Marks histogram: [0-20): 6, [20-40): 14, [40-60): 20, [60-80]: 10. How many scored 40 or above?', '30', ['20', '44', '24'], '20 + 10 = 30 students.'],
    ['Percentage Below Cutoff', 'Response time (ms): [0-100): 30, [100-200): 45, [200-300]: 25. % of requests under 100 ms?', '30%', ['25%', '45%', '75%'], '30 / 100 = 30%.'],
    ['Class Mark (Midpoint)', 'What is the midpoint (class mark) of the histogram bin 35–55?', '45', ['40', '50', '44'], '(35 + 55)/2 = 45.'],
    ['Ratio of Two Adjacent Bins', 'Bin [20-30) has 24 items; Bin [30-40) has 36 items. Ratio of [20-30) to [30-40)?', '2:3', ['3:4', '4:5', '1:2'], '24 : 36 = 2 : 3.'],
    ['Difference Between Peak & Lowest Bin', 'Frequencies: 7, 19, 28, 16, 10. Difference between highest and lowest bin count?', '21', ['19', '22', '18'], '28 - 7 = 21.'],
    ['Continuous Boundary Check', 'Histogram shows ages [18-25): 15, [25-32): 25. Where is a 25-year-old counted (standard half-open [a, b))?', '[25-32)', ['[18-25)', 'Both bins', 'Excluded'], 'Lower boundary is inclusive in standard [25, 32).'],
    ['Percentage in Middle Bins', 'Counts across 4 bins: 10, 20, 25, 5. What % fall in the middle two bins combined?', '75%', ['60%', '70%', '80%'], '(20 + 25) / 60 = 45/60 = 75%.'],
  ];
  easyHist.forEach((h, idx) => qs.push(makeMcq('EASY', h[0], h[1], h[2], h[3], h[4], idx)));

  const medHist: Array<[string, string, string, [string, string, string], string]> = [
    ['Grouped Mean Estimation', 'Histogram midpoints 5, 15, 25 with counts 4, 8, 8. Estimated mean?', '17', ['15', '16', '18'], '(20 + 120 + 200)/20 = 340/20 = 17.'],
    ['Median Class Location', 'Frequencies: [0-10): 8, [10-20): 14, [20-30): 18, [30-40]: 10 (N=50). Median class?', '20-30', ['10-20', '30-40', '0-10'], 'Cumulative: 8, 22, 40, 50. 25th/26th item lies in [20-30).'],
    ['Frequency Density Unequal Width', 'Bin [0-10) width 10 has 20 items; Bin [10-30) width 20 has 30 items. Ratio of bar heights (frequency density)?', '4:3', ['2:3', '3:4', '1:2'], 'Densities: 20/10 = 2.0 and 30/20 = 1.5 -> 2.0:1.5 = 4:3.'],
    ['Interpolated Median', 'N=40. Cumulative below 20 = 14; bin [20-30) has frequency 12. Linear-interpolated median?', '25', ['24', '26', '22.5'], '20 + ((20 - 14)/12)×10 = 20 + 5 = 25.'],
    ['Relative Frequency Shift', 'Old histogram N=50 had 15 in [50-60). After adding 10 new observations all inside [50-60), new % in [50-60)?', '41.67%', ['40%', '35%', '45%'], '25 / 60 = 41.67%.'],
    ['Maximum Possible Range', 'Minimum bin is [10-20) (non-empty) and maximum bin is [60-70] (non-empty). Maximum possible range of raw data?', '60', ['50', '70', '55'], 'Max - Min <= 70 - 10 = 60.'],
    ['Minimum Possible Mean', 'Counts: [10-20): 4, [20-30): 6. Minimum possible exact sample mean?', '16', ['15', '17', '20'], 'Place all items at lower bounds: (4×10 + 6×20)/10 = 160/10 = 16.'],
    ['Upper Quartile (Q3) Bin', 'N=80. Cumulative counts: B1=15, B2=35, B3=65, B4=80. Which bin contains the 75th percentile (Q3)?', 'B3', ['B2', 'B4', 'B1'], '0.75 × 80 = 60th item falls inside B3 (36..65).'],
    ['Comparing Two Histograms Mean', 'Class A midpoints (15,25,35) counts (10,10,10) vs Class B counts (5,10,15). Difference in means?', '3.33', ['2.5', '4.0', '5.0'], 'Mean A = 25; Mean B = (75+250+525)/30 = 850/30 = 28.33 -> diff 3.33.'],
    ['Skewness Direction Check', 'Histogram counts: [10-20): 35, [20-30): 25, [30-40): 12, [40-50): 5, [50-60]: 2. Skew direction?', 'Right-skewed (Positive)', ['Left-skewed (Negative)', 'Symmetric', 'Bimodal'], 'Long tail stretches right toward higher values -> positive/right skew.'],
  ];
  medHist.forEach((h, idx) => qs.push(makeMcq('MEDIUM', h[0], h[1], h[2], h[3], h[4], idx)));

  const hardHist: Array<[string, string, string, [string, string, string], string]> = [
    ['Grouped Mode Formula', 'Modal class [30-40) has f1=24; preceding f0=14; following f2=19. Width h=10. Grouped Mode?', '36.67', ['35.5', '37.5', '34.0'], 'Mode = L + [(f1-f0)/(2f1-f0-f2)]×h = 30 + (10 / (48-14-19))×10 = 30 + 100/15 = 36.67.'],
    ['Missing Bin Frequency from Mean', 'Midpoints 10, 20, 30 have counts 6, x, 4. If grouped mean is 19, find x.', '10', ['8', '12', '14'], '(60 + 20x + 120)/(10 + x) = 19 => 180 + 20x = 190 + 19x => x = 10.'],
    ['Ogive (Cumulative) Intersection', 'Less-than ogive and more-than ogive for a continuous histogram intersect at (x = 42, y = 50). What is the median?', '42', ['50', '84', '21'], 'The x-coordinate of the ogive intersection is always the exact median (42).'],
    ['Mean vs Median in Skewed Histogram', 'In a strongly right-skewed salary histogram, how do Mean and Median typically compare?', 'Mean > Median', ['Mean < Median', 'Mean = Median', 'Cannot relate'], 'High right-tail outliers pull the Mean above the Median.'],
    ['Variance Under Linear Shift', 'Every score in a histogram shifts upward by +15 marks. How does the standard deviation change?', 'Remains unchanged', ['Increases by 15', 'Increases by √15', 'Scales by 1.15'], 'Additive shifts preserve spread/standard deviation.'],
    ['Standard Deviation Under Scaling', 'Every measurement in a histogram is multiplied by 3. How does variance change?', 'Multiplies by 9', ['Multiplies by 3', 'Remains unchanged', 'Multiplies by 6'], 'Variance scales by k² = 3² = 9.'],
    ['Pass Cutoff Within a Bin', 'Histogram [30-40) has 20 uniformly distributed students, [40-50) has 15. How many pass if cutoff is 35?', '25', ['20', '30', '22'], 'Half of [30-40) (=10) plus all 15 of [40-50) = 25.'],
    ['Combined Two-Section Mean', 'Section X (N=30, mean 40) + Section Y (N=20, mean 50) merged into one histogram. Merged mean?', '44', ['45', '43', '46'], '(1200 + 1000) / 50 = 2200 / 50 = 44.'],
    ['IQR Approximation', 'Sorted cumulative quartiles: Q1 lies at 22, Median at 34, Q3 at 48. Interquartile Range (IQR)?', '26', ['12', '14', '24'], 'IQR = Q3 - Q1 = 48 - 22 = 26.'],
    ['Percentage Density Trap', 'Bin [0-20) has 30% of data; Bin [20-60) has 40% of data. Ratio of probability density of [0-20) to [20-60)?', '3:2', ['3:4', '2:1', '4:3'], 'Density1 = 30/20 = 1.5%/unit; Density2 = 40/40 = 1.0%/unit -> 3:2.'],
  ];
  hardHist.forEach((h, idx) => qs.push(makeMcq('HARD', h[0], h[1], h[2], h[3], h[4], idx)));
  return qs;
}

export const DI_PART_1: Record<string, TopicCurriculumContent> = {
  'Tables': {
    difficulty: 'EASY',
    estimatedMinutes: 30,
    summary: 'Extract multi-row totals, cell ratios, weighted averages, tax-adjusted income, and missing table entries accurately.',
    introduction: 'Tabular Data Interpretation forms the core numerical reading test in almost every placement aptitude round.',
    prerequisites: ['Percentages', 'Averages', 'Ratios'],
    conceptExplanation: 'Scan row/column headers and unit multipliers (thousands, lakhs, crores) before reading numbers. Cross-check whether a percentage column is a share of the row total, column total, or grand total.',
    subtopics: [
      { title: 'Row & Column Aggregation', summary: 'Computing horizontal and vertical totals swiftly.' },
      { title: 'Cell Ratios & Percentage Shares', summary: 'Comparing sub-categories cleanly.' },
      { title: 'Weighted Averages Across Rows', summary: 'Avoiding unweighted mean traps across unequal group sizes.' },
      { title: 'Missing Entry & Net Margin Recovery', summary: 'Working backward from averages or profit margins.' },
    ],
    formulas: [
      { title: 'Weighted Table Average', expression: 'Avg = Σ(Count_i × Value_i) / ΣCount_i', usageNotes: 'Never average row percentages directly unless group sizes match.' },
      { title: 'After-Tax Income', expression: 'PAT = PBT × (1 - TaxRate)', usageNotes: 'Apply per-year tax slabs before summing.' },
    ],
    shortcuts: [
      'Round intermediate numbers only to 3 significant digits when options are separated by >3%.',
      'Check unit multipliers in the title before writing final rupee/unit answers.',
    ],
    commonMistakes: [
      'Averaging two percentage columns without weighting by denominators.',
      'Confusing Profit % on Revenue with Profit % on Cost.',
    ],
    revisionRecommendations: 'Practice weighted pass percentages and missing-cell table reconstructions.',
    examples: [
      {
        title: 'Weighted Batch Pass %',
        problemStatement: 'Batch A (60, 80% pass) + Batch B (40, 70% pass). Combined pass %?',
        solutionSteps: ['Pass = 48 + 28 = 76 out of 100 -> 76%.'],
        finalAnswer: '76%',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Backward Cost Recovery',
        problemStatement: 'Sales = Rs. 138 Cr at 15% profit on cost. Cost?',
        solutionSteps: ['Cost = 138 / 1.15 = Rs. 120 Cr.'],
        finalAnswer: 'Rs. 120 Cr',
        difficulty: 'HARD',
      },
    ],
    questions: buildTablesQuestions(),
  },
  'Bar Graphs': {
    difficulty: 'EASY',
    estimatedMinutes: 30,
    summary: 'Interpret single, grouped, and stacked bar charts, growth rates, baseline-truncation traps, and dual-axis comparisons.',
    introduction: 'Bar charts visualize discrete category magnitudes, grouped comparisons, and stacked part-to-whole compositions.',
    prerequisites: ['Percentages', 'Ratio comparison'],
    conceptExplanation: 'For grouped bars, align legend colors carefully before subtracting or taking ratios. For stacked bars, subtract the bottom segment boundary from the top boundary to read upper segments accurately.',
    subtopics: [
      { title: 'Simple & Grouped Bar Extraction', summary: 'Comparing categories across years or segments.' },
      { title: 'Stacked Bar Deconstruction', summary: 'Isolating segment heights and composition %.' },
      { title: 'Bar Growth & Margin Trends', summary: 'Tracking YoY percentage jumps.' },
      { title: 'Truncated & Dual-Axis Traps', summary: 'Reading numeric labels rather than raw visual heights.' },
    ],
    formulas: [
      { title: 'Bar Percentage Growth', expression: 'Growth% = [(Bar_new - Bar_old) / Bar_old] × 100', usageNotes: 'Always divide by the earlier bar height.' },
      { title: 'Breakeven Bar Volume', expression: 'Q_be = Fixed Cost / (Price - Variable Cost)', usageNotes: 'Point where Revenue bar equals Total Cost bar.' },
    ],
    shortcuts: [
      'Subtract an assumed baseline mentally when finding the average of 4–6 bar heights.',
      'Beware non-zero Y-axis origins: compute ratios from true labels, never visual lengths.',
    ],
    commonMistakes: [
      'Reading cumulative height of a stacked bar as the top category’s individual value.',
      'Falling for non-zero baseline visual scaling.',
    ],
    revisionRecommendations: 'Drill stacked-bar share shifts and dual-axis profit calculations.',
    examples: [
      {
        title: 'Truncated Axis Check',
        problemStatement: 'Axis starts at 50; Bar A=60, Bar B=70. True % excess of B over A?',
        solutionSteps: ['(70 - 60) / 60 = 16.67% (visual height doubled, true value only +16.67%).'],
        finalAnswer: '16.67%',
        difficulty: 'HARD',
      },
      {
        title: 'Online Share Shift',
        problemStatement: '2023: 80 Online / 120 Offline; 2024: 150 Online / 100 Offline. Rise in Online share?',
        solutionSteps: ['2023 = 40%, 2024 = 60% -> +20 percentage points.'],
        finalAnswer: '+20 pp',
        difficulty: 'MEDIUM',
      },
    ],
    questions: buildBarGraphsQuestions(),
  },
  'Line Graphs': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Analyze time-series slopes, intersections, moving averages, trapezoid area-under-curve, and exponential trends.',
    introduction: 'Line graphs track continuous evolution over time—ideal for spotting steepest growth, crossover points, and cumulative trends.',
    prerequisites: ['Percentage change', 'Linear slopes'],
    conceptExplanation: 'Steeper absolute rise does not always mean highest percentage growth—check relative increase against the starting point! On cumulative line graphs, individual period performance equals the vertical step from the previous point.',
    subtopics: [
      { title: 'Slopes, Peaks & Intersections', summary: 'Reading rates of change and crossover periods.' },
      { title: 'Moving Averages & Smoothing', summary: 'Computing centered 3-period averages.' },
      { title: 'Cumulative vs Marginal Curves', summary: 'Converting cumulative totals back to per-quarter values.' },
      { title: 'Exponential & Base-Shift Trends', summary: 'Computing CAGR and re-basing indices.' },
    ],
    formulas: [
      { title: 'Re-Indexing a Series', expression: 'New Index(t) = [Old(t) / Old(NewBase)] × 100', usageNotes: 'Scales every point proportionally.' },
      { title: 'Trapezoid Area (Speed-Time)', expression: 'Distance = 0.5 × (v1 + v2) × Δt', usageNotes: 'Exact distance under a linearly ramping speed line.' },
    ],
    shortcuts: [
      'A downward slope on a MARGINAL profit graph still means positive profit unless the line drops below zero; on a CUMULATIVE graph, any downward dip signals an operating loss.',
      'Recovery % after a 20% drop is ALWAYS 25%, not 20%.',
    ],
    commonMistakes: [
      'Confusing cumulative graph dips with marginal slowdowns.',
      'Mistaking steepest absolute slope for highest percentage growth.',
    ],
    revisionRecommendations: 'Practice re-basing index curves and extracting marginal drops from cumulative lines.',
    examples: [
      {
        title: 'Cumulative Profit Loss Detection',
        problemStatement: 'Cumulative profit: Q1=10, Q2=28, Q3=40, Q4=35. Q4 profit?',
        solutionSteps: ['Q4 = 35 - 40 = -5 Cr (operating loss in Q4).'],
        finalAnswer: '-5 Cr',
        difficulty: 'HARD',
      },
      {
        title: 'Base Year Re-Indexing',
        problemStatement: 'Base 2020=100: 2022=125, 2024=150. Re-index 2024 with 2022=100.',
        solutionSteps: ['(150 / 125) × 100 = 120.'],
        finalAnswer: '120',
        difficulty: 'HARD',
      },
    ],
    questions: buildLineGraphsQuestions(),
  },
  'Pie Charts': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Convert between sector degrees and percentages, solve dual-pie comparisons, nested sub-breakdowns, and dynamic total shifts.',
    introduction: 'Pie charts display fractional composition out of 100% or 360°—testing rapid proportional scaling.',
    prerequisites: ['Percentages', 'Ratios'],
    conceptExplanation: 'Every 10% equals 36° and 1% equals 3.6°. When comparing two different pie charts (e.g., 2023 vs 2024), NEVER compare raw sector percentages without multiplying each by its respective pie total!',
    subtopics: [
      { title: 'Degrees-to-Percent Conversions', summary: 'Mapping 360° sectors cleanly to percentages.' },
      { title: 'Dual-Pie Total Scaling', summary: 'Computing real value changes across different total pies.' },
      { title: 'Nested Multi-Layer Breakdowns', summary: 'Chaining sub-ratios inside a pie sector.' },
      { title: 'Dynamic Share Recalculation', summary: 'Recomputing shares when one sector grows or abstains.' },
    ],
    formulas: [
      { title: 'Degree-Percent Bridge', expression: 'Degrees = Percentage × 3.6  |  Percentage = Degrees / 3.6', usageNotes: '18° = 5%, 36° = 10%, 54° = 15%, 72° = 20%, 90° = 25%.' },
      { title: 'Sector Ratio Comparison', expression: 'Value_1 / Value_2 = (%1 × Total_1) / (%2 × Total_2)', usageNotes: 'Essential across two distinct pie charts.' },
    ],
    shortcuts: [
      'Take ratios of sector angles directly when both items live in the SAME pie chart—no need to compute rupee values!',
      'Memorize 18° = 5% to convert angles like 54° (15%), 108° (30%), 126° (35%), 144° (40%) instantaneously.',
    ],
    commonMistakes: [
      'Comparing percentages across two different pie charts that have different total bases.',
      'Forgetting to update the denominator when one sector grows or is excluded.',
    ],
    revisionRecommendations: 'Drill dual-pie comparison ratios and dynamic total recalculations.',
    examples: [
      {
        title: 'Dual-Pie Selection Rate',
        problemStatement: 'Applied (3,600): CSE=30%. Selected (900): CSE=40%. CSE selection %?',
        solutionSteps: ['360 / 1080 = 1/3 = 33.33%.'],
        finalAnswer: '33.33%',
        difficulty: 'HARD',
      },
      {
        title: 'Dynamic Pie Total Shift',
        problemStatement: '500 Cr pie: Marketing 20%. Marketing grows +50% while others stay fixed. New share?',
        solutionSteps: ['New Marketing = 150, New Total = 550 -> 150/550 = 27.27%.'],
        finalAnswer: '27.27%',
        difficulty: 'HARD',
      },
    ],
    questions: buildPieChartsQuestions(),
  },
  'Histograms': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Compute grouped means, median and modal classes, unequal-width frequency density, ogive medians, and skewness properties.',
    introduction: 'Histograms represent continuous frequency distributions across adjacent class intervals.',
    prerequisites: ['Averages', 'Median & Mode', 'Percentages'],
    conceptExplanation: 'Unlike bar charts, histogram bar areas represent frequency; when class widths vary, bar height equals Frequency Density = Frequency / Class Width. Use class midpoints for estimated mean, cumulative frequencies for median/quartiles, and adjacent bin differences for grouped mode.',
    subtopics: [
      { title: 'Bins, Midpoints & Cumulative Counts', summary: 'Reading continuous half-open intervals [a, b).' },
      { title: 'Grouped Mean, Median & Mode', summary: 'Applying midpoint and interpolation formulas.' },
      { title: 'Frequency Density (Unequal Widths)', summary: 'Normalizing frequency by bin width.' },
      { title: 'Ogives, Skewness & Scaling Laws', summary: 'Relating mean/median and variance under shifts/scales.' },
    ],
    formulas: [
      { title: 'Grouped Mode', expression: 'Mode = L + [(f1 - f0) / (2f1 - f0 - f2)] × h', usageNotes: 'L = lower boundary of modal bin, f1 = modal count.' },
      { title: 'Frequency Density', expression: 'Density = Bin Frequency / Bin Width', usageNotes: 'Compare densities rather than raw counts when widths differ.' },
    ],
    shortcuts: [
      'Intersection of less-than and more-than ogives always gives the exact median on the X-axis.',
      'Adding a constant to all observations shifts Mean/Median by +c, leaving SD and Variance unchanged.',
    ],
    commonMistakes: [
      'Comparing raw frequencies directly when histogram intervals have unequal widths.',
      'Assuming variance scales by k instead of k² when data is multiplied by k.',
    ],
    revisionRecommendations: 'Practice grouped mode formulas and unequal-width frequency density ratios.',
    examples: [
      {
        title: 'Grouped Mode Formula',
        problemStatement: 'Modal bin [30-40) f1=24, f0=14, f2=19, h=10. Mode?',
        solutionSteps: ['30 + [(24-14)/(48-14-19)]×10 = 30 + (10/15)×10 = 36.67.'],
        finalAnswer: '36.67',
        difficulty: 'HARD',
      },
      {
        title: 'Frequency Density Comparison',
        problemStatement: '[0-10) has 20 items; [10-30) has 30 items. Density ratio?',
        solutionSteps: ['20/10 = 2.0 vs 30/20 = 1.5 -> 4:3.'],
        finalAnswer: '4:3',
        difficulty: 'MEDIUM',
      },
    ],
    questions: buildHistogramsQuestions(),
  },
};
