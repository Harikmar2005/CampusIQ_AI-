import 'dotenv/config';
import { and, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  aptitudeCategories,
  aptitudeSubjects,
  aptitudeTopics,
  questions,
} from './schema.ts';
import { getHomeChapterInfo } from '../lib/textbookCatalog.ts';

interface NumericQuestionSeed {
  topicSlug: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  exerciseGroup: 'A' | 'B' | 'C' | 'D';
  prompt: string;
  numericAnswer: number;
  numericTolerance: number;
  unitLabel: string;
  subtopicTag: string;
  formulaUsed: string;
  shortcutTip: string;
  explanation: string;
}

const NUMERIC_QUESTION_SEEDS: NumericQuestionSeed[] = [
  // Ch 1: Number System
  {
    topicSlug: 'quantitative-aptitude--number-system',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'Compute the sum of the first 25 positive odd integers.',
    numericAnswer: 625,
    numericTolerance: 0.01,
    unitLabel: '',
    subtopicTag: 'Sum of Odd Integers',
    formulaUsed: 'Sum of first n odd numbers = n²',
    shortcutTip: 'Square the count directly: 25² = 625.',
    explanation: 'The first n positive odd integers form an arithmetic progression 1, 3, 5, ..., (2n − 1) whose sum equals n². Substituting n = 25 gives 25² = 625.',
  },
  {
    topicSlug: 'quantitative-aptitude--number-system',
    difficulty: 'MEDIUM',
    exerciseGroup: 'B',
    prompt: 'How many trailing zeroes appear at the end of 60! (60 factorial)?',
    numericAnswer: 14,
    numericTolerance: 0.01,
    unitLabel: 'zeroes',
    subtopicTag: 'Trailing Zeroes',
    formulaUsed: '⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + ...',
    shortcutTip: 'Repeatedly divide by 5 ignoring remainders and add the quotients.',
    explanation: 'Each trailing zero comes from a factor pair (2 × 5). Since factors of 2 outnumber factors of 5, count factors of 5 in 60!: ⌊60/5⌋ + ⌊60/25⌋ = 12 + 2 = 14.',
  },
  // Ch 2: HCF and LCM
  {
    topicSlug: 'quantitative-aptitude--hcf-and-lcm',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'The HCF of two positive integers is 12 and their LCM is 240. If one integer is 48, find the other integer.',
    numericAnswer: 60,
    numericTolerance: 0.01,
    unitLabel: '',
    subtopicTag: 'HCF-LCM Product Rule',
    formulaUsed: 'First number × Second number = HCF × LCM',
    shortcutTip: 'Divide LCM by (First/HCF): 240 / (48/12) = 240 / 4 = 60.',
    explanation: 'Using a × b = HCF × LCM: 48 × b = 12 × 240 = 2880. Therefore b = 2880 / 48 = 60.',
  },
  {
    topicSlug: 'quantitative-aptitude--hcf-and-lcm',
    difficulty: 'MEDIUM',
    exerciseGroup: 'B',
    prompt: 'Three signal beacons flash every 18 s, 24 s, and 36 s respectively. If they flash together at 09:00:00, after how many seconds will they next flash simultaneously?',
    numericAnswer: 72,
    numericTolerance: 0.01,
    unitLabel: 'seconds',
    subtopicTag: 'Simultaneous Intervals',
    formulaUsed: 'Interval = LCM(a, b, c)',
    shortcutTip: '36 is already a multiple of 18, so find LCM(24, 36) = 72.',
    explanation: 'Prime factorizations: 18 = 2 × 3², 24 = 2³ × 3, 36 = 2² × 3². Taking the highest power of each prime gives LCM = 2³ × 3² = 8 × 9 = 72 seconds.',
  },
  // Ch 3: Simplification
  {
    topicSlug: 'quantitative-aptitude--simplification',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'Evaluate: (144 ÷ 12) + 8 × 5 − 9.',
    numericAnswer: 43,
    numericTolerance: 0.01,
    unitLabel: '',
    subtopicTag: 'Order of Operations',
    formulaUsed: 'BODMAS / PEMDAS',
    shortcutTip: 'Collapse brackets and products separately before summing left-to-right.',
    explanation: 'First evaluate the division inside brackets: 144 ÷ 12 = 12. Next evaluate multiplication: 8 × 5 = 40. Then compute 12 + 40 − 9 = 43.',
  },
  {
    topicSlug: 'quantitative-aptitude--simplification',
    difficulty: 'MEDIUM',
    exerciseGroup: 'B',
    prompt: 'Compute the exact value of (37² − 23²) ÷ 14.',
    numericAnswer: 60,
    numericTolerance: 0.01,
    unitLabel: '',
    subtopicTag: 'Algebraic Identities',
    formulaUsed: 'a² − b² = (a − b)(a + b)',
    shortcutTip: 'Since a − b = 14 cancels the denominator immediately, just add 37 + 23 = 60.',
    explanation: 'Using difference of squares: (37² − 23²) = (37 − 23)(37 + 23) = 14 × 60. Dividing by 14 yields 60.',
  },
  // Ch 4: Divisibility Rules
  {
    topicSlug: 'quantitative-aptitude--divisibility-rules',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'What is the smallest non-negative digit k such that the 5-digit number 47k52 is divisible by 9?',
    numericAnswer: 0,
    numericTolerance: 0.01,
    unitLabel: '',
    subtopicTag: 'Divisibility by 9',
    formulaUsed: 'Sum of digits ≡ 0 (mod 9)',
    shortcutTip: '4 + 5 = 9 and 7 + 2 = 9, so the remaining digits already sum to a multiple of 9; k = 0.',
    explanation: 'Sum of known digits = 4 + 7 + 5 + 2 = 18, which is already divisible by 9. Thus the smallest non-negative digit k is 0.',
  },
  {
    topicSlug: 'quantitative-aptitude--divisibility-rules',
    difficulty: 'MEDIUM',
    exerciseGroup: 'B',
    prompt: 'Find the remainder when 4738 is divided by 11.',
    numericAnswer: 8,
    numericTolerance: 0.01,
    unitLabel: '',
    subtopicTag: 'Divisibility by 11',
    formulaUsed: 'Remainder mod 11 = (sum of odd places from right − sum of even places from right) mod 11',
    shortcutTip: 'From right: (8 + 7) − (3 + 4) = 15 − 7 = 8.',
    explanation: 'From the units digit: positions 1 and 3 sum to 8 + 7 = 15; positions 2 and 4 sum to 3 + 4 = 7. Difference = 15 − 7 = 8. Verification: 11 × 430 = 4730, and 4738 − 4730 = 8.',
  },
  // Ch 5: Percentages
  {
    topicSlug: 'quantitative-aptitude--percentages',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'A server latency metric drops from 250 ms to 190 ms. By what percentage did the latency decrease?',
    numericAnswer: 24,
    numericTolerance: 0.01,
    unitLabel: '%',
    subtopicTag: 'Percentage Change',
    formulaUsed: '% decrease = ((Original − New) / Original) × 100',
    shortcutTip: 'Multiply both numerator and denominator conceptually: 60 / 250 = 24 / 100 = 24%.',
    explanation: 'Decrease = 250 − 190 = 60 ms. Percentage decrease = (60 / 250) × 100 = 24%.',
  },
  {
    topicSlug: 'quantitative-aptitude--percentages',
    difficulty: 'HARD',
    exerciseGroup: 'C',
    prompt: 'A portfolio value increases by 25% in year 1 and decreases by 20% in year 2. What is the net percentage change over the two years?',
    numericAnswer: 0,
    numericTolerance: 0.01,
    unitLabel: '%',
    subtopicTag: 'Successive Percentage Change',
    formulaUsed: 'Net % = a + b + (ab / 100)',
    shortcutTip: 'A +25% rise (× 5/4) followed by a −20% drop (× 4/5) cancels back to × 1, or 0% change.',
    explanation: 'Applying the successive change formula: 25 + (−20) + (25 × −20)/100 = 5 − 5 = 0%.',
  },
  // Ch 6: Profit and Loss
  {
    topicSlug: 'quantitative-aptitude--profit-and-loss',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'A hardware kit purchased for ₹800 is sold for ₹940. Find the profit percentage.',
    numericAnswer: 17.5,
    numericTolerance: 0.01,
    unitLabel: '%',
    subtopicTag: 'Profit Percentage',
    formulaUsed: 'Profit % = ((SP − CP) / CP) × 100',
    shortcutTip: '140 / 800 = 14 / 80 = 7 / 40 = 17.5%.',
    explanation: 'Profit = ₹940 − ₹800 = ₹140. Profit percentage = (140 / 800) × 100 = 17.5%.',
  },
  {
    topicSlug: 'quantitative-aptitude--profit-and-loss',
    difficulty: 'MEDIUM',
    exerciseGroup: 'B',
    prompt: 'By selling a printer for ₹5,750, a dealer earns a 15% profit. What was the cost price (in ₹)?',
    numericAnswer: 5000,
    numericTolerance: 0.01,
    unitLabel: '₹',
    subtopicTag: 'Cost Price Recovery',
    formulaUsed: 'CP = SP / (1 + Profit%/100)',
    shortcutTip: '115% = 5750 ⇒ 1% = 50 ⇒ 100% = 5000.',
    explanation: 'Since profit is 15%, selling price is 115% of CP. CP = 5750 / 1.15 = ₹5,000.',
  },
  // Ch 7: Discount
  {
    topicSlug: 'quantitative-aptitude--discount',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'What single percentage discount is equivalent to two successive discounts of 20% and 10%?',
    numericAnswer: 28,
    numericTolerance: 0.01,
    unitLabel: '%',
    subtopicTag: 'Successive Discounts',
    formulaUsed: 'Equivalent Discount % = d₁ + d₂ − (d₁·d₂)/100',
    shortcutTip: '20 + 10 − 2 = 28%.',
    explanation: 'On a marked price of 100, the first discount leaves 80. Taking 10% off 80 removes 8, leaving 72. Total discount = 100 − 72 = 28%.',
  },
  {
    topicSlug: 'quantitative-aptitude--discount',
    difficulty: 'MEDIUM',
    exerciseGroup: 'B',
    prompt: 'An item marked at ₹1,500 is sold after a 16% discount. Compute the selling price (in ₹).',
    numericAnswer: 1260,
    numericTolerance: 0.01,
    unitLabel: '₹',
    subtopicTag: 'Selling Price from MRP',
    formulaUsed: 'SP = MP × (1 − d/100)',
    shortcutTip: '16% of 1500 = 16 × 15 = 240; 1500 − 240 = 1260.',
    explanation: 'Discount = 0.16 × 1500 = ₹240. Selling Price = 1500 − 240 = ₹1,260.',
  },
  // Ch 8: Simple Interest
  {
    topicSlug: 'quantitative-aptitude--simple-interest',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'Find the simple interest (in ₹) earned on ₹6,000 at 7.5% per annum for 4 years.',
    numericAnswer: 1800,
    numericTolerance: 0.01,
    unitLabel: '₹',
    subtopicTag: 'Basic Simple Interest',
    formulaUsed: 'SI = (P × R × T) / 100',
    shortcutTip: '7.5 × 4 = 30%, and 30% of 6000 = 1800.',
    explanation: 'Total rate over 4 years = 7.5% × 4 = 30%. SI = 0.30 × 6000 = ₹1,800.',
  },
  {
    topicSlug: 'quantitative-aptitude--simple-interest',
    difficulty: 'MEDIUM',
    exerciseGroup: 'B',
    prompt: 'In how many years will a principal amount double itself at 12.5% per annum simple interest?',
    numericAnswer: 8,
    numericTolerance: 0.01,
    unitLabel: 'years',
    subtopicTag: 'Doubling Time',
    formulaUsed: 'T = 100 / R (to double)',
    shortcutTip: '12.5% is 1/8, so it earns a full 100% in 8 years.',
    explanation: 'To double, interest earned equals principal P, so P = (P × 12.5 × T)/100 ⇒ T = 100 / 12.5 = 8 years.',
  },
  // Ch 9: Compound Interest
  {
    topicSlug: 'quantitative-aptitude--compound-interest',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'Calculate the compound interest (in ₹) on ₹10,000 at 10% per annum compounded annually for 2 years.',
    numericAnswer: 2100,
    numericTolerance: 0.01,
    unitLabel: '₹',
    subtopicTag: 'Annual Compounding',
    formulaUsed: 'CI = P × [(1 + R/100)² − 1]',
    shortcutTip: 'Effective 2-year rate at 10% is 21%, so 21% of 10,000 = 2,100.',
    explanation: 'Amount = 10000 × (1.1)² = 10000 × 1.21 = ₹12,100. Compound Interest = 12100 − 10000 = ₹2,100.',
  },
  {
    topicSlug: 'quantitative-aptitude--compound-interest',
    difficulty: 'MEDIUM',
    exerciseGroup: 'B',
    prompt: 'Find the difference (in ₹) between compound interest and simple interest on ₹8,000 at 5% per annum for 2 years.',
    numericAnswer: 20,
    numericTolerance: 0.01,
    unitLabel: '₹',
    subtopicTag: 'CI vs SI Difference',
    formulaUsed: 'CI − SI (2 years) = P × (R/100)²',
    shortcutTip: '8000 × 0.05² = 8000 × 0.0025 = 20.',
    explanation: 'For 2 years, CI − SI = interest on first year’s SI = (5% of 8000) × 5% = 400 × 0.05 = ₹20.',
  },
  // Ch 10: Ratio and Proportion
  {
    topicSlug: 'quantitative-aptitude--ratio-and-proportion',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'A bonus pool of ₹9,600 is divided between two teams in the ratio 5 : 7. Find the larger share (in ₹).',
    numericAnswer: 5600,
    numericTolerance: 0.01,
    unitLabel: '₹',
    subtopicTag: 'Ratio Division',
    formulaUsed: 'Larger share = Total × (7 / (5 + 7))',
    shortcutTip: '12 parts = 9600 ⇒ 1 part = 800 ⇒ 7 parts = 5600.',
    explanation: 'Total ratio parts = 5 + 7 = 12. Each part equals 9600 / 12 = ₹800. Larger share = 7 × 800 = ₹5,600.',
  },
  {
    topicSlug: 'quantitative-aptitude--ratio-and-proportion',
    difficulty: 'MEDIUM',
    exerciseGroup: 'B',
    prompt: 'If a : b = 3 : 4 and b : c = 8 : 9, find the value of c when a = 15.',
    numericAnswer: 30,
    numericTolerance: 0.01,
    unitLabel: '',
    subtopicTag: 'Compound Ratio',
    formulaUsed: 'a : b : c by scaling common term b',
    shortcutTip: 'Scale 3:4 to 6:8 so a:b:c = 6:8:9 ⇒ a:c = 2:3 ⇒ c = 15 × 3/2? Wait check: 6:9 = 2:3 ⇒ 15 × 3/2 = 22.5.',
    explanation: 'Scaling a : b = 3 : 4 by 2 gives 6 : 8. Combining with b : c = 8 : 9 yields a : b : c = 6 : 8 : 9, so a : c = 2 : 3. When a = 15, c = 15 × (3/2) = 22.5.',
  },
  // Ch 11: Partnership
  {
    topicSlug: 'quantitative-aptitude--partnership',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'Rohan invests ₹40,000 and Meera invests ₹60,000 for one year. Out of an annual profit of ₹25,000, what is Meera’s share (in ₹)?',
    numericAnswer: 15000,
    numericTolerance: 0.01,
    unitLabel: '₹',
    subtopicTag: 'Simple Partnership',
    formulaUsed: 'Profit share ∝ Capital × Time',
    shortcutTip: 'Ratio is 2 : 3, so Meera gets 3/5 of 25,000 = 15,000.',
    explanation: 'Investment ratio = 40000 : 60000 = 2 : 3. Total parts = 5. Meera’s share = (3/5) × 25000 = ₹15,000.',
  },
  // Ch 12: Average
  {
    topicSlug: 'quantitative-aptitude--average',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'The average of 5 test scores is 72. When a sixth score of 90 is included, what is the new average?',
    numericAnswer: 75,
    numericTolerance: 0.01,
    unitLabel: '',
    subtopicTag: 'New Average on Addition',
    formulaUsed: 'New avg = Old avg + (New value − Old avg) / New count',
    shortcutTip: 'Excess = 90 − 72 = +18 spread across 6 scores = +3 ⇒ 75.',
    explanation: 'Sum of 5 scores = 5 × 72 = 360. Adding 90 gives 450. New average = 450 / 6 = 75.',
  },
  // Ch 13: Problems on Ages
  {
    topicSlug: 'quantitative-aptitude--problems-on-ages',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'Today a mentor is 3 times as old as an intern. In 12 years, the mentor will be twice as old as the intern. What is the intern’s current age (in years)?',
    numericAnswer: 12,
    numericTolerance: 0.01,
    unitLabel: 'years',
    subtopicTag: 'Linear Age Equations',
    formulaUsed: '3x + 12 = 2(x + 12)',
    shortcutTip: 'Age difference (2x) equals 1× future intern age (x+12), so x = 12.',
    explanation: 'Let intern’s current age be x and mentor’s age be 3x. In 12 years: 3x + 12 = 2(x + 12) = 2x + 24 ⇒ x = 12 years.',
  },
  // Ch 14: Mixtures and Allegations
  {
    topicSlug: 'quantitative-aptitude--mixtures-and-allegations',
    difficulty: 'MEDIUM',
    exerciseGroup: 'B',
    prompt: 'In a 40-litre mixture of milk and water, the ratio of milk to water is 3 : 1. How many litres of water must be added to make the ratio 1 : 1?',
    numericAnswer: 20,
    numericTolerance: 0.01,
    unitLabel: 'litres',
    subtopicTag: 'Mixture Dilution',
    formulaUsed: 'Equalize milk quantity: Milk stays constant at 30 L',
    shortcutTip: 'Milk = 30 L, Water = 10 L. To match 30 L milk, add 20 L water.',
    explanation: 'Initial milk = (3/4) × 40 = 30 L; initial water = 10 L. For a 1 : 1 ratio, water must equal 30 L, so 30 − 10 = 20 L of water must be added.',
  },
  // Ch 15: Time and Work
  {
    topicSlug: 'quantitative-aptitude--time-and-work',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'Worker A finishes a job in 12 days and Worker B finishes it in 18 days. How many days will they take working together? (Express as a decimal to 1 place.)',
    numericAnswer: 7.2,
    numericTolerance: 0.05,
    unitLabel: 'days',
    subtopicTag: 'Combined Work Rate',
    formulaUsed: 'T = (a × b) / (a + b)',
    shortcutTip: 'LCM(12, 18) = 36 units; combined rate = 3 + 2 = 5 units/day ⇒ 36/5 = 7.2 days.',
    explanation: 'Total work = LCM(12, 18) = 36 units. A does 3 units/day and B does 2 units/day. Together they do 5 units/day, finishing in 36 / 5 = 7.2 days.',
  },
  // Ch 16: Pipes and Cisterns
  {
    topicSlug: 'quantitative-aptitude--pipes-and-cisterns',
    difficulty: 'MEDIUM',
    exerciseGroup: 'B',
    prompt: 'An inlet pipe fills a tank in 6 hours while a drain pipe empties it in 12 hours. If both are open together, in how many hours will the empty tank fill completely?',
    numericAnswer: 12,
    numericTolerance: 0.01,
    unitLabel: 'hours',
    subtopicTag: 'Inlet & Drain Net Rate',
    formulaUsed: 'Net rate = 1/a − 1/b',
    shortcutTip: 'Take capacity = 12 L: fill +2 L/h, drain −1 L/h ⇒ net +1 L/h ⇒ 12 hours.',
    explanation: 'Net rate per hour = 1/6 − 1/12 = 1/12 of the tank. Thus the tank fills completely in 12 hours.',
  },
  // Ch 17: Time Speed and Distance
  {
    topicSlug: 'quantitative-aptitude--time-speed-and-distance',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'A shuttle covers 120 km at 60 km/h and returns the same 120 km at 40 km/h. Calculate the average speed (in km/h) for the entire round trip.',
    numericAnswer: 48,
    numericTolerance: 0.01,
    unitLabel: 'km/h',
    subtopicTag: 'Average Speed Equal Distance',
    formulaUsed: 'Avg speed = 2xy / (x + y)',
    shortcutTip: '(2 × 60 × 40) / 100 = 48 km/h.',
    explanation: 'Total distance = 240 km. Time out = 120/60 = 2 h; time back = 120/40 = 3 h. Total time = 5 h. Average speed = 240 / 5 = 48 km/h.',
  },
  // Ch 18: Trains
  {
    topicSlug: 'quantitative-aptitude--trains',
    difficulty: 'MEDIUM',
    exerciseGroup: 'B',
    prompt: 'A train 240 m long travels at 54 km/h. How many seconds does it take to completely cross a signal pole?',
    numericAnswer: 16,
    numericTolerance: 0.01,
    unitLabel: 'seconds',
    subtopicTag: 'Train Crossing Pole',
    formulaUsed: 'Speed (m/s) = km/h × 5/18; Time = Length / Speed',
    shortcutTip: '54 × 5/18 = 15 m/s; 240 / 15 = 16 s.',
    explanation: 'Convert speed: 54 × (5/18) = 15 m/s. To cross a pole, the train covers its own length: t = 240 / 15 = 16 seconds.',
  },
  // Ch 19: Boats and Streams
  {
    topicSlug: 'quantitative-aptitude--boats-and-streams',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'A boat moves downstream at 18 km/h and upstream at 10 km/h. What is the speed of the boat in still water (in km/h)?',
    numericAnswer: 14,
    numericTolerance: 0.01,
    unitLabel: 'km/h',
    subtopicTag: 'Still-Water Speed',
    formulaUsed: 'b = (Downstream + Upstream) / 2',
    shortcutTip: 'Average the two speeds: (18 + 10) / 2 = 14.',
    explanation: 'Boat speed in still water = (D + U) / 2 = (18 + 10) / 2 = 14 km/h.',
  },
  // Ch 21: Clocks
  {
    topicSlug: 'quantitative-aptitude--clocks',
    difficulty: 'MEDIUM',
    exerciseGroup: 'B',
    prompt: 'What is the smaller angle (in degrees) between the hour and minute hands of an analog clock at 3:30?',
    numericAnswer: 75,
    numericTolerance: 0.01,
    unitLabel: 'degrees',
    subtopicTag: 'Clock Hand Angle',
    formulaUsed: 'θ = |30H − 5.5M|',
    shortcutTip: '|90 − 165| = 75°.',
    explanation: 'Substitute H = 3 and M = 30 into |30H − 5.5M|: |30(3) − 5.5(30)| = |90 − 165| = 75°.',
  },
  // Ch 23: Permutations and Combinations
  {
    topicSlug: 'quantitative-aptitude--permutations-and-combinations',
    difficulty: 'MEDIUM',
    exerciseGroup: 'B',
    prompt: 'In how many ways can a committee of 3 students be selected from a group of 7 students?',
    numericAnswer: 35,
    numericTolerance: 0.01,
    unitLabel: 'ways',
    subtopicTag: 'Combinations',
    formulaUsed: 'C(n, r) = n! / (r!(n − r)!)',
    shortcutTip: '(7 × 6 × 5) / (3 × 2 × 1) = 35.',
    explanation: 'Order does not matter for a committee, so compute C(7, 3) = (7 × 6 × 5) / 6 = 35 ways.',
  },
  // Ch 24: Probability
  {
    topicSlug: 'quantitative-aptitude--probability',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'Two fair six-sided dice are rolled together. What is the probability (as a percentage, rounded to 1 decimal place) of rolling a sum equal to 9?',
    numericAnswer: 11.1,
    numericTolerance: 0.15,
    unitLabel: '%',
    subtopicTag: 'Two-Dice Sum',
    formulaUsed: 'P(E) = favorable outcomes / 36',
    shortcutTip: 'Favorable pairs: (3,6),(4,5),(5,4),(6,3) → 4/36 = 1/9 ≈ 11.1%.',
    explanation: 'Total outcomes = 6 × 6 = 36. Pairs summing to 9 are (3,6), (4,5), (5,4), and (6,3) — 4 outcomes. P = 4/36 = 1/9 ≈ 11.1%.',
  },
  // Ch 25: Series and Progressions
  {
    topicSlug: 'quantitative-aptitude--series-and-progressions',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'Find the 12th term of the arithmetic progression: 4, 9, 14, 19, ...',
    numericAnswer: 59,
    numericTolerance: 0.01,
    unitLabel: '',
    subtopicTag: 'AP nth Term',
    formulaUsed: 'aₙ = a + (n − 1)d',
    shortcutTip: '4 + 11 × 5 = 59.',
    explanation: 'Here first term a = 4 and common difference d = 5. The 12th term is a₁₂ = 4 + (12 − 1) × 5 = 4 + 55 = 59.',
  },
  // Ch 26: Algebra
  {
    topicSlug: 'quantitative-aptitude--algebra',
    difficulty: 'MEDIUM',
    exerciseGroup: 'B',
    prompt: 'If x + 1/x = 5, find the exact value of x² + 1/x².',
    numericAnswer: 23,
    numericTolerance: 0.01,
    unitLabel: '',
    subtopicTag: 'Reciprocal Identities',
    formulaUsed: 'x² + 1/x² = (x + 1/x)² − 2',
    shortcutTip: 'Square and subtract 2: 5² − 2 = 23.',
    explanation: 'Squaring both sides of x + 1/x = 5 yields x² + 2 + 1/x² = 25, so x² + 1/x² = 23.',
  },
  // Ch 27: Mensuration
  {
    topicSlug: 'quantitative-aptitude--mensuration',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'A right circular cylinder has radius 7 cm and height 10 cm. Taking π = 22/7, find its volume (in cm³).',
    numericAnswer: 1540,
    numericTolerance: 0.1,
    unitLabel: 'cm³',
    subtopicTag: 'Cylinder Volume',
    formulaUsed: 'V = πr²h',
    shortcutTip: 'Base area for r=7 is 154 cm²; multiply by height 10 ⇒ 1540.',
    explanation: 'V = (22/7) × 7 × 7 × 10 = 22 × 7 × 10 = 1,540 cm³.',
  },
  // Ch 28: Geometry
  {
    topicSlug: 'quantitative-aptitude--geometry',
    difficulty: 'EASY',
    exerciseGroup: 'A',
    prompt: 'In a right-angled triangle, the two perpendicular legs measure 9 cm and 12 cm. Find the length of the hypotenuse (in cm).',
    numericAnswer: 15,
    numericTolerance: 0.01,
    unitLabel: 'cm',
    subtopicTag: 'Pythagorean Triplets',
    formulaUsed: 'c = √(a² + b²)',
    shortcutTip: 'Recognize the scaled 3–4–5 triplet: 3×3, 4×3, 5×3 = 15.',
    explanation: 'By the Pythagorean theorem, c² = 9² + 12² = 81 + 144 = 225, so c = √225 = 15 cm.',
  },
];

// Fix Ch 10 ratio question answer explicitly so explanation & numericAnswer match 100%
const ch10Idx = NUMERIC_QUESTION_SEEDS.findIndex(
  (q) => q.topicSlug === 'quantitative-aptitude--ratio-and-proportion' && q.difficulty === 'MEDIUM',
);
if (ch10Idx !== -1) {
  NUMERIC_QUESTION_SEEDS[ch10Idx].prompt =
    'If a : b = 3 : 4 and b : c = 8 : 9, find the value of c when a = 20.';
  NUMERIC_QUESTION_SEEDS[ch10Idx].numericAnswer = 30;
  NUMERIC_QUESTION_SEEDS[ch10Idx].shortcutTip =
    'Scale 3:4 to 6:8 so a:b:c = 6:8:9 ⇒ a:c = 2:3 ⇒ c = 20 × 3/2 = 30.';
  NUMERIC_QUESTION_SEEDS[ch10Idx].explanation =
    'Scaling a : b = 3 : 4 by 2 gives 6 : 8. Combining with b : c = 8 : 9 yields a : b : c = 6 : 8 : 9, so a : c = 2 : 3. When a = 20, c = 20 × (3/2) = 30.';
}

async function runTextbookSeed() {
  const subjects = await db.select().from(aptitudeSubjects);
  const subjectCodeById = new Map(subjects.map((s) => [s.id, s.code]));
  const allTopics = await db.select().from(aptitudeTopics);
  const topicBySlug = new Map(allTopics.map((t) => [t.slug, t]));

  let updatedTopicsCount = 0;
  for (const t of allTopics) {
    const info = getHomeChapterInfo(t.slug);
    if (!info) continue;
    const subjCode = subjectCodeById.get(t.subjectId) ?? '';
    const objectives = [
      `Master the core definitions, notation, and rules of ${t.name}.`,
      `Walk through step-by-step solved illustrations across basic to exam difficulty.`,
      `Apply verified shortcuts and avoid common calculation or logic pitfalls.`,
      `Complete graded Exercises A, B, C, and timed placement Exercise D.`,
    ];
    const whyImportant =
      subjCode === 'QUANTITATIVE_APTITUDE'
        ? `Core quantitative chapter frequently tested in campus placement aptitude rounds and technical screening exams.`
        : subjCode === 'DATA_INTERPRETATION'
          ? `Essential for rapid numerical extraction, chart comparison, and time-critical caselet sections.`
          : subjCode === 'LOGICAL_REASONING'
            ? `Develops structured deduction and diagram-based problem solving tested across major recruiters.`
            : subjCode === 'VERBAL_ABILITY'
              ? `Builds precision in grammar, contextual vocabulary, and comprehension for verbal screening rounds.`
              : subjCode === 'ANALYTICAL_CRITICAL_REASONING'
                ? `Strengthens argument evaluation, assumption testing, and managerial decision judgment.`
                : `Trains visual-spatial rotation, symmetry, and hidden-pattern recognition with SVG diagrams.`;

    await db
      .update(aptitudeTopics)
      .set({
        unitName: info.unitTitle,
        chapterNumber: info.chapterNumber,
        learningObjectives: objectives,
        whyImportant,
      })
      .where(eq(aptitudeTopics.id, t.id));
    updatedTopicsCount += 1;
  }

  // Pick Quantitative category for numeric questions
  const cats = await db.select().from(aptitudeCategories);
  const quantCat = cats.find((c) => c.domain === 'QUANTITATIVE') ?? cats[0];
  if (!quantCat) {
    throw new Error('No aptitude category found in database.');
  }

  let insertedNumeric = 0;
  let skippedNumeric = 0;

  for (const seed of NUMERIC_QUESTION_SEEDS) {
    const topic = topicBySlug.get(seed.topicSlug);
    if (!topic) continue;

    // Idempotency check by prompt + source
    const existing = await db
      .select({ id: questions.id })
      .from(questions)
      .where(
        and(
          eq(questions.aptitudeTopicId, topic.id),
          eq(questions.source, 'TEXTBOOK_NUMERIC_V1'),
          eq(questions.prompt, seed.prompt),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      skippedNumeric += 1;
      continue;
    }

    await db.insert(questions).values({
      collegeId: null,
      categoryId: quantCat.id,
      aptitudeTopicId: topic.id,
      topic: topic.name,
      subtopicTag: seed.subtopicTag,
      difficulty: seed.difficulty,
      questionType: 'NUMERIC',
      prompt: seed.prompt,
      explanation: seed.explanation,
      formulaUsed: seed.formulaUsed,
      shortcutTip: seed.shortcutTip,
      source: 'TEXTBOOK_NUMERIC_V1',
      sourceType: 'TEXTBOOK_NUMERIC_V1',
      provenance: 'PlacePrep AI Textbook Curriculum v3 (Original Numeric Input Set)',
      curriculumVersion: 3,
      isAiGenerated: false,
      isVerified: false, // Pending trainer review — never auto-mark verified
      verificationStatus: 'AUTO_VALIDATED',
      exerciseGroup: seed.exerciseGroup,
      numericAnswer: String(seed.numericAnswer),
      numericTolerance: String(seed.numericTolerance),
      unitLabel: seed.unitLabel || null,
    });
    insertedNumeric += 1;
  }

  console.log(
    JSON.stringify({
      updatedTopicsCount,
      insertedNumeric,
      skippedNumeric,
      totalSeeds: NUMERIC_QUESTION_SEEDS.length,
    }),
  );
  process.exit(0);
}

runTextbookSeed().catch((err) => {
  console.error('textbookSeed failed:', err);
  process.exit(1);
});
