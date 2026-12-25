import { BeginnerChapterGuide } from './types.ts';

export const NUMBER_SYSTEM_GUIDE: BeginnerChapterGuide = {
  topicSlug: 'quantitative-aptitude--number-system',
  subjectSlug: 'quantitative-aptitude',
  chapterTitle: 'Number System',
  status: 'PILOT_READY',
  version: 1,
  estimatedMinutes: 55,
  lastReviewedAt: '2026-12-25',

  // ── 1. UNDERSTAND THE TOPIC ────────────────────────────────────────────────
  understand: {
    oneLineSummary:
      'Number System teaches you how numbers are built, grouped, divided, and how their hidden patterns help you solve big calculations quickly without multiplying everything out.',
    whatIsIt:
      'Think of numbers like buildings made from small bricks called prime numbers. Instead of doing huge, slow multiplication on paper, the Number System teaches you to look inside a number—find its building blocks, spot repeating endings, count how cleanly it divides, and predict remainders. Once you see these patterns, questions that look scary at first become calm, short puzzles.',
    whyItMatters:
      'Almost every Quantitative Aptitude chapter—HCF & LCM, Divisibility, Simplification, Percentages, and Ratios—quietly relies on how comfortable you are with factors, primes, remainders, and powers. Mastering this chapter first removes the fear of big numbers across your entire placement preparation.',
    everydayUses: [
      'Splitting a bill or packing items equally into boxes with nothing left over (factors & divisibility).',
      'Checking what day of the week a date falls on 100 days from today (remainders cycle every 7 days).',
      'Estimating quickly at a shop whether ₹1,200 can be divided evenly among 15 friends without grabbing a calculator.',
      'Scheduling repeating tasks or alarms that line up together (prime building blocks).',
    ],
    placementUses: [
      'Direct questions on trailing zeroes in large factorials like 60! or 140! (asked heavily in TCS, Infosys, Cognizant, and Wipro).',
      'Finding the last digit (unit digit) of giant powers such as 7^95 or 3^44 without a calculator.',
      'Counting total, even, or odd divisors of numbers like 72, 120, or 180.',
      'Finding remainders of products and large powers like 2^33 divided by 9 or 19^100 divided by 20.',
    ],
    everydayExamples: [
      {
        scenario: 'Day-of-the-week clock (Remainders)',
        explanation:
          'If today is Monday and someone asks what day it will be 15 days later, you do not count 15 times on your fingers. Every 7 days brings you back to Monday. Since 15 leaves a remainder of 1 when divided by 7, 15 days after Monday is simply 1 day forward: Tuesday. That is modular remainder thinking in real life.',
      },
      {
        scenario: 'Packing chocolates in boxes (Factors & Primes)',
        explanation:
          'Suppose you have 12 chocolates to pack in equal-sized boxes with none left over. You can make boxes of 1, 2, 3, 4, 6, or 12 chocolates. Those six numbers are the factors of 12. Notice you cannot use boxes of 5 because 2 chocolates would be left over. With 13 chocolates (a prime number), you only have two choices: 1 big box of 13, or 13 tiny boxes of 1.',
      },
      {
        scenario: 'Pairing shoes to make zeroes (Trailing Zeroes)',
        explanation:
          'Imagine you want to know how many complete pairs of shoes you can make from 12 left shoes and 3 right shoes. Even though you have 12 left shoes, you can only make 3 complete pairs because right shoes run out first. Trailing zeroes work the exact same way: every zero comes from pairing one 2 with one 5 (because 2 × 5 = 10). In factorials, 5s are much rarer than 2s, so counting the 5s tells you the exact number of zeroes.',
      },
    ],
  },

  // ── 2. PREREQUISITES ───────────────────────────────────────────────────────
  prerequisites: [
    {
      id: 'prereq-division',
      title: 'Quotient and Remainder',
      simpleDefinition:
        'When you divide one whole number by another, the quotient tells you how many full groups fit inside, and the remainder is whatever is left over.',
      tinyExample: 'If 17 candies are shared equally among 5 friends, each gets 3 candies and 2 are left over.',
      quickCalculation: '17 ÷ 5 → Quotient = 3, Remainder = 2 (check: 5 × 3 + 2 = 17).',
      relatedTopicSlug: 'quantitative-aptitude--simplification',
    },
    {
      id: 'prereq-exponents',
      title: 'Powers (Exponents)',
      simpleDefinition:
        'A power is simply repeated multiplication of the same number. The small raised number tells you how many times to multiply.',
      tinyExample: '2^4 means multiplying 2 by itself 4 times.',
      quickCalculation: '2^4 = 2 × 2 × 2 × 2 = 16. Also remember: any non-zero number raised to 0 equals 1 (e.g., 5^0 = 1).',
    },
    {
      id: 'prereq-factors',
      title: 'Factors vs. Multiples',
      simpleDefinition:
        'A factor divides a number cleanly with remainder 0 (smaller or equal). A multiple is what you get from its multiplication table (bigger or equal).',
      tinyExample: 'For the number 6: 1, 2, 3, 6 are its factors; 6, 12, 18, 24 are its multiples.',
      quickCalculation: 'Is 4 a factor of 20? Yes, because 20 ÷ 4 = 5 with remainder 0.',
      relatedTopicSlug: 'quantitative-aptitude--divisibility-rules',
    },
    {
      id: 'prereq-primes',
      title: 'Prime vs. Composite Numbers',
      simpleDefinition:
        'A prime number has exactly 2 different factors: 1 and itself. A composite number has more than 2 factors. The number 1 is special—it is neither prime nor composite.',
      tinyExample: '2, 3, 5, 7, 11 are prime. 4, 6, 8, 9, 10 are composite. Notice 2 is the only even prime number.',
      quickCalculation: 'Is 9 prime? No, because its factors are 1, 3, and 9 (3 factors). Is 13 prime? Yes (only 1 and 13).',
    },
    {
      id: 'prereq-factorial',
      title: 'What Factorial (n!) Means',
      simpleDefinition:
        'A factorial written as n! means multiplying all whole numbers from 1 up to n together.',
      tinyExample: '4! means 1 × 2 × 3 × 4.',
      quickCalculation: '1! = 1, 2! = 2, 3! = 6, 4! = 24, 5! = 120.',
    },
    {
      id: 'prereq-floor',
      title: 'Floor Value ⌊x⌋ (Ignore the Decimal)',
      simpleDefinition:
        'The floor symbol ⌊x⌋ simply means: divide normally, then keep only the whole-number part (drop everything after the decimal point for positive numbers).',
      tinyExample: 'If 27 ÷ 5 = 5.4, the floor value is just 5—because only 5 full groups of 5 fit inside 27.',
      quickCalculation: '⌊14 ÷ 5⌋ = ⌊2.8⌋ = 2.  ⌊60 ÷ 25⌋ = ⌊2.4⌋ = 2.',
    },
  ],

  // ── 3. LEARN STEP BY STEP ──────────────────────────────────────────────────
  stepByStepConcepts: [
    {
      id: 'step-classification',
      stepNumber: 1,
      title: 'Number Family & Prime Building Blocks',
      shortGoal: 'Know which number is prime, composite, even, or odd—and split any number into prime bricks.',
      whyItMatters:
        'Almost every shortcut in Number System starts by writing a number as a product of its prime factors.',
      intro:
        'Before counting divisors or remainders, let us organize numbers into a clear family tree. Natural numbers start at 1 (1, 2, 3...). Whole numbers add 0 (0, 1, 2, 3...). Integers add negative numbers (...-2, -1, 0, 1, 2...). Inside positive whole numbers, every number greater than 1 can be broken down into prime numbers multiplied together.',
      microBlocks: [
        {
          title: 'Factor Tree Method (Prime Factorization)',
          explanation:
            'To split a number into prime factors, keep dividing it by the smallest prime that works (2, then 3, then 5, then 7...) until you reach 1. Group identical primes using powers.',
          visualPattern: {
            caption: 'Splitting 72 step by step',
            rows: [
              { label: 'Step 1', value: '72 ÷ 2 = 36', note: 'Keep one 2' },
              { label: 'Step 2', value: '36 ÷ 2 = 18', note: 'Keep second 2' },
              { label: 'Step 3', value: '18 ÷ 2 = 9', note: 'Keep third 2' },
              { label: 'Step 4', value: '9 ÷ 3 = 3', note: 'Keep one 3' },
              { label: 'Step 5', value: '3 ÷ 3 = 1', note: 'Keep second 3 — stop at 1!' },
              { label: 'Result', value: '72 = 2^3 × 3^2', note: 'Three 2s and two 3s' },
            ],
          },
          takeaway: 'Stop dividing when you reach 1. Check your work by multiplying back: 8 × 9 = 72.',
        },
        {
          title: 'Three Quick Facts Placement Exams Love to Test',
          explanation:
            'Small definition traps catch many hurried students. Remember these three facts clearly:',
          visualPattern: {
            caption: 'Must-know number facts',
            rows: [
              { label: 'About 1', value: 'Neither prime nor composite', note: 'Has only one factor (1)' },
              { label: 'About 2', value: 'Only even prime number', note: 'All other even numbers divide by 2' },
              { label: 'About 0', value: 'Even integer', note: '0 = 2 × 0, so it divides evenly by 2' },
              { label: 'Co-prime pair', value: 'HCF = 1', note: 'Example: 8 and 9 share no factor > 1 (neither needs to be prime!)' },
            ],
          },
          takeaway: 'Two numbers are co-prime whenever their only common factor is 1—even if both are composite like 8 and 9.',
        },
      ],
      checkpointQuestion: 'What is the prime factorization of 120?',
      checkpointAnswer: '120 = 2 × 60 = 2 × 2 × 30 = 2 × 2 × 2 × 15 = 2^3 × 3^1 × 5^1. Quick check: 8 × 3 × 5 = 120.',
    },
    {
      id: 'step-trailing-zeroes',
      stepNumber: 2,
      title: 'Trailing Zeroes in Factorials (Starting From Small Examples)',
      shortGoal: 'Count how many zeroes appear at the end of any factorial like 25! or 140! in under 15 seconds.',
      whyItMatters:
        'This is one of the most repeated placement questions because students who try to multiply out 25! get stuck, while students who see the 2 × 5 pattern solve it mentally.',
      intro:
        'A "trailing zero" is simply a zero at the very end of a number (for example, 120 has 1 trailing zero; 5,400 has 2 trailing zeroes). How is a zero created at the end? Only by multiplying a 2 and a 5, because 2 × 5 = 10.',
      microBlocks: [
        {
          title: 'First, Watch Small Factorials Grow',
          explanation:
            'Look at 5! = 1 × 2 × 3 × 4 × 5 = 120. Inside 5!, the even numbers (2 and 4) give us three 2s, while only the number 5 gives us a 5. We can make only ONE pair of (2 × 5), so 5! ends in 1 zero. Now look at 10! = 3,628,800: we have lots of 2s, and two multiples of 5 (5 and 10), so we get 2 zeroes.',
          visualPattern: {
            caption: 'Counting pairs of (2 × 5) inside factorials',
            rows: [
              { label: '5!', value: '120 → 1 zero', note: 'One 5 (in 5); plenty of 2s' },
              { label: '10!', value: '3,628,800 → 2 zeroes', note: 'Two 5s (in 5 and 10)' },
              { label: '20!', value: '4 zeroes', note: '5, 10, 15, 20 give four 5s' },
              { label: '25!', value: '6 zeroes (WAIT — WHY 6?)', note: '5, 10, 15, 20 give 4, and 25 = 5×5 gives TWO 5s!' },
            ],
          },
          takeaway: 'Because 2s are always more common than 5s in a factorial, the number of trailing zeroes is ALWAYS equal to the total number of 5s hiding inside the multiplication.',
        },
        {
          title: 'Why 25! Gives 6 Zeroes Instead of 5 (Legendre’s Idea Made Simple)',
          explanation:
            'First, divide 25 by 5 to count every multiple of 5 (5, 10, 15, 20, 25): that gives 5. But 25 is equal to 5 × 5, so it hides one EXTRA factor of 5 that we did not count yet! Dividing 25 by 25 gives that 1 extra five. Total = 5 + 1 = 6 zeroes. Similarly, 125 = 5 × 5 × 5 hides two extra fives (counted by dividing by 25 and again by 125).',
          visualPattern: {
            caption: 'Simple repeated-division method for 140!',
            rows: [
              { label: '140 ÷ 5', value: '28', note: 'One 5 from each multiple of 5' },
              { label: '140 ÷ 25', value: '5 (drop .6)', note: 'Extra 5 from 25, 50, 75, 100, 125' },
              { label: '140 ÷ 125', value: '1 (drop .12)', note: 'Third 5 from 125' },
              { label: '140 ÷ 625', value: '0', note: '625 is larger than 140 — stop!' },
              { label: 'Add them', value: '28 + 5 + 1 = 34 zeroes', note: 'Exact answer in 5 seconds' },
            ],
          },
          takeaway: 'Keep dividing the previous whole quotient by 5 too! Notice 140÷5 = 28, 28÷5 = 5, 5÷5 = 1 → 28 + 5 + 1 = 34. Same result, even easier arithmetic.',
        },
      ],
      checkpointQuestion: 'How many trailing zeroes does 50! have?',
      checkpointAnswer: '⌊50/5⌋ + ⌊50/25⌋ = 10 + 2 = 12 zeroes. (Shortcut check: 50÷5 = 10, 10÷5 = 2 → 10 + 2 = 12.)',
    },
    {
      id: 'step-unit-digit',
      stepNumber: 3,
      title: 'Unit Digit Cyclicity (Finding the Last Digit of Big Powers)',
      shortGoal: 'Find the very last digit of huge powers like 7^25 or 3^44 in seconds.',
      whyItMatters:
        'When multiplying two numbers together, the last digit of the answer depends ONLY on the last digits of the original numbers. You can throw away every other digit!',
      intro:
        'Watch what happens when you keep multiplying a digit by itself and look ONLY at the last digit. A repeating loop always appears—this repeating loop is called cyclicity.',
      microBlocks: [
        {
          title: 'Observe the Pattern for Powers of 2',
          explanation:
            'Multiply by 2 repeatedly and record only the last digit:',
          visualPattern: {
            caption: 'Unit digits of 2^1 through 2^8',
            rows: [
              { label: '2^1 = 2', value: 'Ends in 2', note: 'Position 1' },
              { label: '2^2 = 4', value: 'Ends in 4', note: 'Position 2' },
              { label: '2^3 = 8', value: 'Ends in 8', note: 'Position 3' },
              { label: '2^4 = 16', value: 'Ends in 6', note: 'Position 4 (end of cycle)' },
              { label: '2^5 = 32', value: 'Ends in 2', note: 'Repeats from Position 1!' },
              { label: '2^6 = 64', value: 'Ends in 4', note: 'Position 2 again' },
            ],
          },
          takeaway: 'Because the loop repeats every 4 steps, divide the exponent by 4 and look at the remainder. If the remainder is 0, pick the 4th position (NOT position 0!).',
        },
        {
          title: 'Three Easy Cyclicity Groups (Nothing Heavy to Memorize)',
          explanation:
            'Every single digit from 0 to 9 falls into one of three simple groups:',
          visualPattern: {
            caption: 'All 10 digits grouped by loop length',
            rows: [
              { label: '0, 1, 5, 6', value: 'Cycle length 1', note: 'Their last digit NEVER changes (e.g., 6^99 ends in 6)' },
              { label: '4 and 9', value: 'Cycle length 2', note: '4: odd→4, even→6 | 9: odd→9, even→1' },
              { label: '2, 3, 7, 8', value: 'Cycle length 4', note: 'Divide power by 4; rem 0 means use power 4' },
            ],
          },
          takeaway: 'For base 2, 3, 7, or 8: if the exponent is 44 (divisible by 4, remainder 0), compute the 4th power of the unit digit—so 3^44 matches 3^4 = 81 → ends in 1.',
        },
      ],
      checkpointQuestion: 'What is the unit digit of 7^25?',
      checkpointAnswer: 'Base 7 has cycle 4: 7, 9, 3, 1. Divide 25 by 4 → remainder is 1. The 1st digit in the cycle is 7.',
    },
    {
      id: 'step-divisors',
      stepNumber: 4,
      title: 'Counting Positive, Even & Odd Divisors',
      shortGoal: 'Count every factor of a number without listing them out and risking missing one.',
      whyItMatters:
        'Listing factors of 12 is easy, but listing factors of 180 or 360 during a timed test wastes minutes and leads to missed pairs.',
      intro:
        'Once a number is written in prime-power form like 12 = 2^2 × 3^1, you can build any factor of 12 by choosing how many 2s to include and how many 3s to include.',
      microBlocks: [
        {
          title: 'Why We Add 1 to Every Exponent',
          explanation:
            'In 12 = 2^2 × 3^1, how many choices do we have for the power of 2? We can pick NO 2s (2^0 = 1), ONE 2 (2^1 = 2), or TWO 2s (2^2 = 4). That is 2 + 1 = 3 choices! Similarly, for 3^1 we can pick 3^0 = 1 or 3^1 = 3 (1 + 1 = 2 choices). Multiplying the choices gives 3 × 2 = 6 factors: 1, 2, 3, 4, 6, 12.',
          visualPattern: {
            caption: 'Choosing powers to build every factor of 12',
            rows: [
              { label: 'Pick 2^0 (1)', value: '1×1=1,  1×3=3', note: '2 factors' },
              { label: 'Pick 2^1 (2)', value: '2×1=2,  2×3=6', note: '2 factors' },
              { label: 'Pick 2^2 (4)', value: '4×1=4,  4×3=12', note: '2 factors' },
              { label: 'Total choices', value: '(2+1) × (1+1) = 6', note: 'Matches our list exactly!' },
            ],
          },
          takeaway: 'The "+1" is simply there because you are also allowed to use zero copies of that prime (prime^0 = 1).',
        },
        {
          title: 'How to Separate Odd Factors and Even Factors',
          explanation:
            'A number is odd if and only if it contains NO factor of 2. A number is even if it contains AT LEAST one factor of 2.',
          visualPattern: {
            caption: 'Applying this to 72 = 2^3 × 3^2',
            rows: [
              { label: 'Total factors', value: '(3+1) × (2+1) = 12', note: 'Any number of 2s (0..3)' },
              { label: 'Odd factors', value: '1 × (2+1) = 3', note: 'Skip the 2s completely! (1, 3, 9)' },
              { label: 'Even factors', value: '3 × (2+1) = 9', note: 'Must pick 2^1, 2^2, or 2^3 — or Total − Odd = 12 − 3' },
            ],
          },
          takeaway: 'Easiest safe habit: find Total factors, find Odd factors (by ignoring the power of 2), then subtract: Even = Total − Odd.',
        },
      ],
      checkpointQuestion: 'Why does every perfect square (like 36 or 100) have an odd number of total factors?',
      checkpointAnswer: 'Because in a perfect square, all prime exponents are even. Adding 1 to an even number makes it odd, and multiplying odd numbers always gives an odd result (e.g., 36 = 2^2 × 3^2 → 3 × 3 = 9 factors).',
    },
    {
      id: 'step-remainders',
      stepNumber: 5,
      title: 'Remainders & The Negative Remainder Shortcut',
      shortGoal: 'Find remainders of sums, products, and giant powers without actually dividing giant numbers.',
      whyItMatters:
        'Computing 19^100 is impossible by hand, yet thinking of 19 as "1 less than 20" solves 19^100 ÷ 20 in two seconds.',
      intro:
        'When dividing by a divisor d, you can replace each number by its remainder BEFORE adding, subtracting, or multiplying. Even better, you are allowed to use a "negative remainder" when a number is just below a multiple of d.',
      microBlocks: [
        {
          title: 'Replace First, Multiply Second',
          explanation:
            'Suppose you need the remainder of (17 × 23) ÷ 5. Instead of computing 17 × 23 = 391 and dividing by 5, look at each number separately: 17 leaves remainder 2 when divided by 5, and 23 leaves remainder 3. Multiply those tiny remainders: 2 × 3 = 6. Since 6 is still bigger than 5, divide 6 by 5 → remainder 1. (Check: 391 = 5 × 78 + 1!)',
          takeaway: 'Always reduce your final answer so it sits neatly between 0 and (divisor − 1).',
        },
        {
          title: 'Understanding Negative Remainders Without Confusion',
          explanation:
            'Consider 19 ÷ 20. Technically the positive remainder is 19. But notice 19 is just 1 step BELOW 20! Calling it −1 makes powers effortless. Because (−1)^even = +1 and (−1)^odd = −1. If your final remainder comes out negative (say −1 when dividing by 20), simply add the divisor back once: −1 + 20 = 19.',
          visualPattern: {
            caption: 'Converting between positive and negative remainders',
            rows: [
              { label: '19 ÷ 20', value: 'Positive: 19  |  Negative: −1', note: 'Notice 19 − 20 = −1' },
              { label: '14 ÷ 15', value: 'Positive: 14  |  Negative: −1', note: 'Notice 14 − 15 = −1' },
              { label: '8 ÷ 9', value: 'Positive: 8  |  Negative: −1', note: 'Very useful since 2^3 = 8!' },
              { label: 'Rule to fix −r', value: 'Add divisor once (d − r)', note: 'Example: −1 mod 15 → 15 − 1 = 14' },
            ],
          },
          takeaway: 'A negative remainder is never the final answer on an exam—always add the divisor once at the end to turn it positive.',
        },
      ],
      checkpointQuestion: 'What is the remainder when 14^15 is divided by 15?',
      checkpointAnswer: '14 leaves remainder −1 when divided by 15. (−1)^15 = −1 (odd power keeps the minus sign). Add 15 back: −1 + 15 = 14.',
    },
  ],

  // ── 4. FORMULA GUIDE ───────────────────────────────────────────────────────
  formulaGuides: [
    {
      id: 'formula-trailing-zeroes',
      name: 'Trailing Zeroes in n! (Legendre’s Formula for 5)',
      expression: 'Z = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + ⌊n/625⌋ + …',
      variableMeanings: [
        { symbol: 'Z', meaning: 'Exact number of zeroes at the very end of n!' },
        { symbol: 'n', meaning: 'The positive whole number inside the factorial (for example, 60 in 60!).' },
        { symbol: '⌊ ⌋', meaning: 'Floor symbol: keep only the whole-number part after dividing (drop decimals).' },
        { symbol: '5, 25, 125…', meaning: 'Increasing powers of 5 (5^1, 5^2, 5^3…). Stop once the power is bigger than n.' },
      ],
      whyItWorks:
        'Each trailing zero comes from one pair of (2 × 5). A factorial always contains far more 2s than 5s, so counting all factors of 5 inside 1 × 2 × … × n tells us the exact zero count. Dividing by 5 counts one 5 from every multiple of 5; dividing by 25 adds the bonus second 5 from 25, 50, 75…; dividing by 125 adds the bonus third 5 from 125, 250…',
      whenToUse: 'Whenever a question asks for trailing zeroes at the end of a factorial like 50!, 100!, or 140!.',
      whenNotToUse:
        'Do NOT apply this blindly to a sum of factorials like 10! + 20! (take the smaller zero count when they differ) or to a product with extra 2s/5s missing (count both 2s and 5s separately in that case, and take the smaller count).',
      simpleExample: {
        prompt: 'Find trailing zeroes in 25!.',
        calculation: '⌊25/5⌋ + ⌊25/25⌋ = 5 + 1',
        result: '6 trailing zeroes',
      },
      placementExample: {
        prompt: 'How many zeroes are at the end of 140!?',
        calculation: '⌊140/5⌋ + ⌊140/25⌋ + ⌊140/125⌋ = 28 + 5 + 1',
        result: '34 trailing zeroes',
      },
    },
    {
      id: 'formula-divisor-count',
      name: 'Total, Odd & Even Divisors Formula',
      expression: 'If N = 2^a × p^b × q^c …  →  Total = (a+1)(b+1)(c+1),  Odd = (b+1)(c+1),  Even = a(b+1)(c+1)',
      variableMeanings: [
        { symbol: 'N', meaning: 'Any positive integer greater than 1.' },
        { symbol: '2, p, q', meaning: 'Different prime factors of N (where p, q are odd primes like 3, 5, 7).' },
        { symbol: 'a', meaning: 'Power of 2 (how many times 2 divides N). If N is odd, a = 0.' },
        { symbol: 'b, c', meaning: 'Powers (exponents) of each odd prime factor.' },
      ],
      whyItWorks:
        'To build any factor of N, you choose how many copies of each prime to multiply in. For a prime with power k, you can pick 0, 1, 2, …, or k copies—giving (k + 1) choices. To force an odd factor, you must pick zero copies of 2 (only 1 choice). To force an even factor, you must pick at least one 2 (a choices).',
      whenToUse: 'Counting total positive divisors, even divisors, or odd divisors of any integer.',
      whenNotToUse:
        'Do NOT apply this before fully factoring the base into primes! For example, writing 12 = 4 × 3 and using (1+1)(1+1)=4 is WRONG because 4 is not prime. Always break 4 down to 2^2 first.',
      simpleExample: {
        prompt: 'How many total positive factors does 36 have?',
        calculation: '36 = 2^2 × 3^2 → (2+1)(2+1) = 3 × 3',
        result: '9 factors',
      },
      placementExample: {
        prompt: 'Find the number of even factors of 180.',
        calculation: '180 = 2^2 × 3^2 × 5^1 → Even = 2 × (2+1) × (1+1) = 2 × 3 × 2',
        result: '12 even factors (out of 18 total)',
      },
    },
    {
      id: 'formula-unit-cyclicity',
      name: 'Unit Digit Cyclicity Rule (for bases ending in 2, 3, 7, 8)',
      expression: 'r = exponent mod 4  (if r = 0, use r = 4);  Unit Digit = last digit of (base_unit)^r',
      variableMeanings: [
        { symbol: 'base_unit', meaning: 'Only the very last digit of the base number (ignore earlier digits).' },
        { symbol: 'exponent', meaning: 'The power the number is raised to.' },
        { symbol: 'r', meaning: 'The remainder when the exponent is divided by 4. If divisible by 4, replace 0 with 4.' },
      ],
      whyItWorks:
        'For last digits 2, 3, 7, and 8, multiplying repeatedly loops back to the starting digit every 4 steps. So only the position inside the 4-step loop matters.',
      whenToUse: 'Finding the units (last) digit of positive whole-number powers like 237^25 or 18^14.',
      whenNotToUse:
        'Do NOT plug in exponent = 0 (any non-zero number raised to 0 ends in 1). Also remember that digits 0, 1, 5, 6 never change and 4, 9 cycle every 2 steps.',
      simpleExample: {
        prompt: 'Find the unit digit of 2^19.',
        calculation: '19 ÷ 4 leaves remainder 3 → 2^3 = 8',
        result: '8',
      },
      placementExample: {
        prompt: 'Find the unit digit of 3^44.',
        calculation: '44 ÷ 4 leaves remainder 0 → use 4th step: 3^4 = 81',
        result: '1',
      },
    },
    {
      id: 'formula-modular-rem',
      name: 'Remainder Product & Power Rule',
      expression: 'rem(A × B, d) = rem(rem(A, d) × rem(B, d), d)   and   if A ≡ −1 (mod d), then A^k ≡ (−1)^k (mod d)',
      variableMeanings: [
        { symbol: 'A, B', meaning: 'The numbers being multiplied or raised to a power.' },
        { symbol: 'd', meaning: 'The divisor (the number you are dividing by).' },
        { symbol: 'k', meaning: 'A positive whole-number exponent.' },
        { symbol: 'rem(x, d)', meaning: 'The remainder when x is divided by d (converted to 0 … d−1 at the end).' },
      ],
      whyItWorks:
        'Every number can be written as (a clean multiple of d) + (a small remainder). When you multiply two numbers, every term containing the multiple of d still divides evenly by d, leaving ONLY the product of the small remainders behind.',
      whenToUse: 'Finding remainders of large sums, products, or powers such as (29 × 31) ÷ 7 or 19^100 ÷ 20.',
      whenNotToUse:
        'Do NOT cancel common factors between numerator and divisor without multiplying them back into the final remainder! (Example: for 6 ÷ 4, cancelling 2 gives 3 ÷ 2 rem 1, so the true remainder is 1 × 2 = 2, not 1.)',
      simpleExample: {
        prompt: 'Find the remainder when (17 × 23) is divided by 5.',
        calculation: '17→2, 23→3 → 2 × 3 = 6 → 6 ÷ 5 leaves 1',
        result: 'Remainder 1',
      },
      placementExample: {
        prompt: 'Find the remainder when 2^33 is divided by 9.',
        calculation: '2^3 = 8 ≡ −1 (mod 9) → (2^3)^11 ≡ (−1)^11 = −1 → −1 + 9 = 8',
        result: 'Remainder 8',
      },
    },
  ],

  // ── 5. WORKED EXAMPLES (6 PROGRESSIVE 7-PART WALKTHROUGHS) ─────────────────
  workedExamples: [
    {
      id: 'ex-1-beginner',
      number: 1,
      level: 'ABSOLUTE_BEGINNER',
      levelLabel: 'Absolute Beginner',
      question: 'How many positive factors (divisors) does the number 36 have?',
      given: ['The number N = 36.'],
      toFind: 'The total count of positive whole numbers that divide 36 evenly with remainder 0.',
      conceptUsed: 'Prime factorization and the Total Divisors formula.',
      whyThisMethod:
        'Instead of guessing factors and risking forgetting one (like 6 or 12), breaking 36 into prime building blocks gives a guaranteed exact count.',
      steps: [
        {
          stepTitle: 'Break 36 into prime factors',
          work: '36 = 2 × 18 = 2 × 2 × 9 = 2 × 2 × 3 × 3 = 2^2 × 3^2',
          reason: 'Keep dividing by the smallest prime until only primes remain.',
        },
        {
          stepTitle: 'Read the exponents of each prime',
          work: 'Exponent of 2 is 2.  Exponent of 3 is 2.',
          reason: 'We only need the raised powers (not the bases).',
        },
        {
          stepTitle: 'Add 1 to each exponent and multiply',
          work: '(2 + 1) × (2 + 1) = 3 × 3 = 9',
          reason: 'We add 1 to allow using zero copies of a prime (e.g., 2^0 = 1).',
        },
      ],
      finalAnswer: '9 factors',
      simpleReasoning:
        'You can verify by listing them: 1, 2, 3, 4, 6, 9, 12, 18, 36. Count them—exactly 9!',
    },
    {
      id: 'ex-2-easy',
      number: 2,
      level: 'EASY',
      levelLabel: 'Easy',
      question: 'Find the number of trailing zeroes at the end of 60!.',
      given: ['Factorial 60! = 1 × 2 × 3 × … × 60.'],
      toFind: 'How many zeroes appear continuously at the very end of 60!.',
      conceptUsed: 'Trailing zeroes come from (2 × 5) pairs, so count all factors of 5.',
      whyThisMethod:
        'Multiplying 60! directly produces an 82-digit number—impossible by hand! Counting powers of 5 finds the exact answer in two divisions.',
      steps: [
        {
          stepTitle: 'Count multiples of 5 up to 60',
          work: '⌊60 ÷ 5⌋ = 12',
          reason: 'Numbers 5, 10, 15, …, 60 each contribute at least one 5.',
        },
        {
          stepTitle: 'Count multiples of 25 up to 60',
          work: '⌊60 ÷ 25⌋ = ⌊2.4⌋ = 2',
          reason: 'Numbers 25 and 50 are multiples of 25 (= 5 × 5), so each hides one extra 5.',
        },
        {
          stepTitle: 'Check the next power of 5 (125)',
          work: '125 > 60, so stop here.',
          reason: 'No number in 1…60 is big enough to be divisible by 125.',
        },
        {
          stepTitle: 'Add the counts together',
          work: '12 + 2 = 14',
          reason: 'Every factor of 5 pairs up with an abundant factor of 2 to make a zero.',
        },
      ],
      finalAnswer: '14 trailing zeroes',
      simpleReasoning:
        'There are 12 regular fives plus 2 bonus fives inside 25 and 50, giving 14 zeroes in total.',
    },
    {
      id: 'ex-3-easy',
      number: 3,
      level: 'EASY',
      levelLabel: 'Easy',
      question: 'Find the remainder when (29 × 31) is divided by 7.',
      given: ['Product: 29 × 31', 'Divisor: 7'],
      toFind: 'The remainder left over after dividing 29 × 31 by 7.',
      conceptUsed: 'Replacing numbers by their smaller remainders before multiplying.',
      whyThisMethod:
        'We avoid multiplying 29 × 31 = 899 completely by keeping the numbers tiny right from the start.',
      steps: [
        {
          stepTitle: 'Find remainder of 29 divided by 7',
          work: '29 = 7 × 4 + 1 → remainder is 1',
          reason: '28 is the closest multiple of 7 below 29.',
        },
        {
          stepTitle: 'Find remainder of 31 divided by 7',
          work: '31 = 7 × 4 + 3 → remainder is 3',
          reason: '28 is the closest multiple of 7 below 31.',
        },
        {
          stepTitle: 'Multiply the small remainders',
          work: '1 × 3 = 3',
          reason: 'Since 3 is already between 0 and 6, no further division is needed.',
        },
      ],
      finalAnswer: 'Remainder 3',
      simpleReasoning:
        'Cross-check: 29 × 31 = 899, and 7 × 128 = 896, leaving 899 − 896 = 3. The shortcut gives the exact same answer with almost zero arithmetic!',
    },
    {
      id: 'ex-4-medium',
      number: 4,
      level: 'MEDIUM',
      levelLabel: 'Medium',
      question: 'How many EVEN factors and how many ODD factors does 120 have?',
      given: ['Number N = 120.'],
      toFind: 'Count of odd positive factors and count of even positive factors of 120.',
      conceptUsed: 'Prime factorization separating the power of 2 from odd primes.',
      whyThisMethod:
        'Every even factor must contain at least one 2, while every odd factor must contain zero 2s. Splitting the prime form makes both counts automatic.',
      steps: [
        {
          stepTitle: 'Find the prime factorization of 120',
          work: '120 = 2 × 60 = 2 × 2 × 30 = 2 × 2 × 2 × 15 = 2^3 × 3^1 × 5^1',
          reason: 'Check: 8 × 3 × 5 = 120.',
        },
        {
          stepTitle: 'Count total factors',
          work: '(3 + 1) × (1 + 1) × (1 + 1) = 4 × 2 × 2 = 16',
          reason: 'Add 1 to every prime exponent and multiply.',
        },
        {
          stepTitle: 'Count odd factors (ignore the 2^3)',
          work: '(1 + 1) × (1 + 1) = 2 × 2 = 4',
          reason: 'An odd factor cannot contain any factor of 2.',
        },
        {
          stepTitle: 'Subtract to find even factors',
          work: '16 − 4 = 12',
          reason: 'Every factor of 120 is either odd or even—no overlap exists.',
        },
      ],
      finalAnswer: '12 even factors and 4 odd factors',
      simpleReasoning:
        'Double-check odd factors: 1, 3, 5, and 15 (exactly 4!). Everything else among the 16 factors is even (12!).',
    },
    {
      id: 'ex-5-placement',
      number: 5,
      level: 'PLACEMENT',
      levelLabel: 'Placement Level',
      question: 'Find the unit (last) digit of (7^95 − 3^58).',
      given: ['Two large powers: 7^95 and 3^58.'],
      toFind: 'The very last digit after subtracting 3^58 from 7^95.',
      conceptUsed: 'Unit digit cyclicity of length 4, plus borrowing 10 when subtracting digits.',
      whyThisMethod:
        'Both 7^95 and 3^58 have dozens of digits, so we only track their last digits—and remember to borrow 10 if the first last digit is smaller than the second.',
      steps: [
        {
          stepTitle: 'Find the unit digit of 7^95',
          work: '95 ÷ 4 = 23 remainder 3 → 7^3 = 343 → ends in 3',
          reason: '7 has a cycle of 4 (7, 9, 3, 1); remainder 3 selects the 3rd value.',
        },
        {
          stepTitle: 'Find the unit digit of 3^58',
          work: '58 ÷ 4 = 14 remainder 2 → 3^2 = 9 → ends in 9',
          reason: '3 has a cycle of 4 (3, 9, 7, 1); remainder 2 selects the 2nd value.',
        },
        {
          stepTitle: 'Subtract the unit digits carefully',
          work: 'Since 3 < 9, borrow 10 from the tens place: (10 + 3) − 9 = 13 − 9 = 4',
          reason: 'Because 7^95 is vastly bigger than 3^58, the answer is positive and borrowing 10 mimics normal subtraction.',
        },
      ],
      finalAnswer: '4',
      simpleReasoning:
        'Just like 103 − 19 ends in 4 (NOT −6!), you must borrow 10 when the first unit digit is smaller than the second.',
    },
    {
      id: 'ex-6-advanced',
      number: 6,
      level: 'ADVANCED',
      levelLabel: 'Advanced Application',
      question: 'What is the remainder when 2^33 is divided by 9?',
      given: ['Dividend: 2^33', 'Divisor: 9'],
      toFind: 'The positive remainder (from 0 to 8) when 2^33 is divided by 9.',
      conceptUsed: 'Rewriting powers to spot a remainder of +1 or −1.',
      whyThisMethod:
        'If we group 2s until we get close to 9, we notice 2^3 = 8, which is just 1 less than 9 (−1)! That turns a giant 10-digit power into (−1)^11.',
      steps: [
        {
          stepTitle: 'Find a small power of 2 near a multiple of 9',
          work: '2^1 = 2,  2^2 = 4,  2^3 = 8',
          reason: '8 is only 1 below 9, so 8 leaves remainder −1 when divided by 9.',
        },
        {
          stepTitle: 'Rewrite 2^33 in groups of 2^3',
          work: '33 = 3 × 11  →  2^33 = (2^3)^11 = 8^11',
          reason: 'Power rule: (a^m)^n = a^(m×n).',
        },
        {
          stepTitle: 'Replace 8 with its negative remainder −1',
          work: '8^11 ≡ (−1)^11 = −1 (mod 9)',
          reason: 'An odd power of −1 stays −1.',
        },
        {
          stepTitle: 'Convert negative remainder to positive',
          work: '−1 + 9 = 8',
          reason: 'Always add the divisor once so the final remainder is between 0 and 8.',
        },
      ],
      finalAnswer: 'Remainder 8',
      simpleReasoning:
        'Finding a small power that equals divisor ± 1 is the single most powerful trick for giant power remainder questions.',
    },
  ],

  // ── 6. DIFFERENT WAYS TO SOLVE ─────────────────────────────────────────────
  solvingMethods: [
    {
      id: 'method-trailing-zeroes',
      problemType: 'Counting Trailing Zeroes in 140!',
      sampleQuestion: 'How many zeroes end the number 140!?',
      traditionalMethod: {
        label: 'Formula Division Method',
        steps: [
          'Write out powers of 5: 5, 25, 125.',
          'Compute ⌊140/5⌋ = 28.',
          'Compute ⌊140/25⌋ = 5.',
          'Compute ⌊140/125⌋ = 1.',
          'Add: 28 + 5 + 1 = 34.',
        ],
        timeEstimate: '~20 seconds',
      },
      shortcutMethod: {
        label: 'Chain-Divide by 5 Shortcut',
        steps: [
          'Divide 140 by 5 → write 28.',
          'Divide that result 28 by 5 → write 5 (ignore remainder).',
          'Divide that result 5 by 5 → write 1.',
          'Stop (1 < 5) and add: 28 + 5 + 1 = 34.',
        ],
        timeEstimate: '~6 seconds',
      },
      mentalMathTip: {
        label: 'Doubling Trick for Dividing by 5',
        explanation:
          'To divide quickly by 5 in your head, double the number and drop the last digit: 140×2=280 → 28; 28×2=56 → 5; 5×2=10 → 1.',
        bestWhen: 'Any mental factorial question up to 500!.',
      },
      examTip: 'Always double-check you did NOT add the starting number 140 itself into the sum!',
    },
    {
      id: 'method-unit-digit',
      problemType: 'Unit Digit of Large Powers',
      sampleQuestion: 'Find the unit digit of 137^25.',
      traditionalMethod: {
        label: 'Expand First Few Powers',
        steps: [
          'Ignore 13 and keep only base digit 7.',
          'Write out 7^1=7, 7^2=49(9), 7^3=343(3), 7^4=2401(1).',
          'Compute 25 ÷ 4 = 6 remainder 1.',
          'Pick the 1st term in the list → 7.',
        ],
        timeEstimate: '~25 seconds',
      },
      shortcutMethod: {
        label: 'Last-Two-Digits Divisibility by 4',
        steps: [
          'For huge exponents (like 7^9425), only divide the last 2 digits by 4!',
          '25 mod 4 = 1.',
          'Unit digit = 7^1 = 7.',
        ],
        timeEstimate: '~5 seconds',
      },
      mentalMathTip: {
        label: 'Know the Instant Digit Shortcuts',
        explanation:
          '0, 1, 5, 6 never change. 4^odd=4, 4^even=6. 9^odd=9, 9^even=1. Only 2, 3, 7, 8 ever need dividing by 4.',
        bestWhen: 'Multi-term expressions like 5^99 + 6^88 + 9^12.',
      },
      examTip: 'When the exponent ends in 00 or is divisible by 4, NEVER write x^0 = 1 for even bases (e.g., 2^40 ends in 6, NOT 1!).',
    },
  ],

  // ── 7. COMMON MISTAKES ─────────────────────────────────────────────────────
  commonMistakes: [
    {
      id: 'mistake-1-prime',
      title: 'Treating 1 as a Prime Number',
      incorrectApproach: 'Listing prime numbers as 1, 2, 3, 5, 7… when counting primes.',
      whyItIsWrong:
        'A prime number must have EXACTLY two distinct factors (1 and itself). The number 1 has only one factor (itself).',
      correctApproach: 'Always start the prime list at 2: 2, 3, 5, 7, 11, 13… Remember 1 is neither prime nor composite.',
      quickCheckTip: 'Count the factors of the number: exactly 2 means prime.',
    },
    {
      id: 'mistake-2-trailing-25',
      title: 'Dividing by 5 Only Once in Trailing Zeroes',
      incorrectApproach: 'Saying 25! has 25 ÷ 5 = 5 trailing zeroes.',
      whyItIsWrong:
        '25 = 5 × 5 contains TWO factors of 5, not one! Stopping after one division misses all bonus 5s hiding inside 25, 50, 75, 125…',
      correctApproach: 'Keep dividing by 5 until the quotient is less than 5: ⌊25/5⌋ + ⌊25/25⌋ = 5 + 1 = 6 zeroes.',
      quickCheckTip: 'If n ≥ 25, there is ALWAYS at least one extra division to do.',
    },
    {
      id: 'mistake-3-rem-zero-cycle',
      title: 'Using Power 0 When Exponent Is Divisible by 4',
      incorrectApproach: 'For 2^20: 20 ÷ 4 has remainder 0, so writing 2^0 = 1.',
      whyItIsWrong:
        'Every positive power of 2 is EVEN, so 2^20 can never end in the odd digit 1! Remainder 0 means you completed a full cycle of 4, landing on the 4th position.',
      correctApproach: 'When remainder = 0, use exponent 4: 2^4 = 16 → unit digit is 6.',
      quickCheckTip: 'Sanity check parity: even bases ALWAYS end in even digits; odd bases ALWAYS end in odd digits.',
    },
    {
      id: 'mistake-4-non-prime-factors',
      title: 'Applying the Divisor Formula Before Complete Prime Factorization',
      incorrectApproach: 'Writing 36 = 4 × 9 and computing (1+1)(1+1) = 4 factors.',
      whyItIsWrong:
        '4 and 9 are composite numbers, not primes. You miss factors formed by splitting 4 into 2×2 and 9 into 3×3.',
      correctApproach: 'Always split completely into primes first: 36 = 2^2 × 3^2 → (2+1)(2+1) = 9 factors.',
      quickCheckTip: 'Confirm every base in your power expression is in {2, 3, 5, 7, 11, 13…}.',
    },
    {
      id: 'mistake-5-negative-unit-sub',
      title: 'Leaving a Negative Answer When Subtracting Unit Digits',
      incorrectApproach: 'For 7^95 − 3^58: unit digits are 3 and 9, so writing 3 − 9 = −6.',
      whyItIsWrong:
        'A positive integer cannot have a negative digit in its units place. You forgot to borrow 10 from the tens place.',
      correctApproach: 'When the first unit digit is smaller, add 10 before subtracting: (10 + 3) − 9 = 4.',
      quickCheckTip: 'Always verify your final unit digit is between 0 and 9.',
    },
    {
      id: 'mistake-6-negative-remainder',
      title: 'Stopping at a Negative Remainder',
      incorrectApproach: 'For 14^15 ÷ 15: finding (−1)^15 = −1 and selecting −1 as the answer.',
      whyItIsWrong:
        'In standard placement aptitude questions, the remainder when dividing by d must always be between 0 and d − 1.',
      correctApproach: 'Add the divisor once to turn the negative remainder positive: −1 + 15 = 14.',
      quickCheckTip: 'Negative remainders are a temporary helper step—never your final answer.',
    },
  ],

  // ── 8. GUIDED PRACTICE (HINTS 1/2/3 — SERVER-GRADED, ZERO SPOILERS) ────────
  guidedPractice: [
    {
      id: 'gp-1-zeroes-75',
      number: 1,
      difficulty: 'EASY',
      question: 'How many trailing zeroes are there at the end of 75!?',
      options: [
        { label: 'A', text: '15' },
        { label: 'B', text: '16' },
        { label: 'C', text: '18' },
        { label: 'D', text: '20' },
      ],
      hints: {
        hint1Concept: 'Each trailing zero comes from a pair of (2 × 5). Count how many factors of 5 fit inside 75!.',
        hint2Approach: 'Remember to count both regular multiples of 5 AND the extra 5s hiding inside multiples of 25.',
        hint3FirstStep: 'Compute ⌊75 ÷ 5⌋ first, then divide that whole result by 5 again and add the two numbers together.',
      },
      correctOptionLabel: 'C',
      explanation:
        '⌊75/5⌋ = 15 and ⌊75/25⌋ = 3 (125 > 75 so stop). Adding gives 15 + 3 = 18 trailing zeroes.',
      revisitSectionId: 'step-by-step',
      revisitLabel: 'Step 2: Trailing Zeroes in Factorials',
    },
    {
      id: 'gp-2-unit-2pow19',
      number: 2,
      difficulty: 'EASY',
      question: 'What is the unit (last) digit of 2^19?',
      options: [
        { label: 'A', text: '2' },
        { label: 'B', text: '4' },
        { label: 'C', text: '6' },
        { label: 'D', text: '8' },
      ],
      hints: {
        hint1Concept: 'Last digits of powers of 2 repeat in a loop of 4: 2, 4, 8, 6.',
        hint2Approach: 'Divide the exponent 19 by 4 and look ONLY at the remainder.',
        hint3FirstStep: 'Find 19 = (4 × 4) + r. Match that remainder r to the same position in the cycle (2, 4, 8, 6).',
      },
      correctOptionLabel: 'D',
      explanation:
        '19 ÷ 4 gives quotient 4 and remainder 3. The 3rd position in the cycle (2, 4, 8, 6) is 2^3 = 8.',
      revisitSectionId: 'step-by-step',
      revisitLabel: 'Step 3: Unit Digit Cyclicity',
    },
    {
      id: 'gp-3-factors-48',
      number: 3,
      difficulty: 'MEDIUM',
      question: 'How many total positive factors (divisors) does 48 have?',
      options: [
        { label: 'A', text: '8' },
        { label: 'B', text: '9' },
        { label: 'C', text: '10' },
        { label: 'D', text: '12' },
      ],
      hints: {
        hint1Concept: 'Use prime factorization first so you do not miss any factor pairs.',
        hint2Approach: 'Once you write 48 as 2^a × 3^b, the total factor count is (a + 1) × (b + 1).',
        hint3FirstStep: 'Keep dividing 48 by 2 until you reach an odd number: 48 → 24 → 12 → 6 → 3.',
      },
      correctOptionLabel: 'C',
      explanation:
        '48 = 2^4 × 3^1. Adding 1 to each exponent gives (4 + 1) × (1 + 1) = 5 × 2 = 10 total factors (1, 2, 3, 4, 6, 8, 12, 16, 24, 48).',
      revisitSectionId: 'step-by-step',
      revisitLabel: 'Step 4: Counting Divisors',
    },
    {
      id: 'gp-4-unit-product',
      number: 4,
      difficulty: 'MEDIUM',
      question: 'What is the unit digit of (3^17 × 7^25)?',
      options: [
        { label: 'A', text: '1' },
        { label: 'B', text: '3' },
        { label: 'C', text: '7' },
        { label: 'D', text: '9' },
      ],
      hints: {
        hint1Concept: 'Find the unit digit of each power separately, then multiply just those two last digits.',
        hint2Approach: 'Both 3 and 7 have a cyclicity of 4, so divide both exponents (17 and 25) by 4.',
        hint3FirstStep: 'Find the remainder of 17 ÷ 4 and 25 ÷ 4, then pick the matching positions in 3^r and 7^r.',
      },
      correctOptionLabel: 'A',
      explanation:
        '17 mod 4 = 1 → 3^1 ends in 3. 25 mod 4 = 1 → 7^1 ends in 7. Multiply last digits: 3 × 7 = 21 → unit digit is 1.',
      revisitSectionId: 'formulas',
      revisitLabel: 'Formula Guide: Unit Digit Cyclicity',
    },
    {
      id: 'gp-5-remainder-neg',
      number: 5,
      difficulty: 'HARD',
      question: 'What is the remainder when 19^100 is divided by 20?',
      options: [
        { label: 'A', text: '0' },
        { label: 'B', text: '1' },
        { label: 'C', text: '10' },
        { label: 'D', text: '19' },
      ],
      hints: {
        hint1Concept: 'Notice how close 19 is to the divisor 20—negative remainder makes this instant.',
        hint2Approach: 'Replace 19 with its remainder relative to 20, then raise that tiny number to the 100th power.',
        hint3FirstStep: 'Write 19 ≡ −1 (mod 20) and decide what sign (−1) raised to an even exponent produces.',
      },
      correctOptionLabel: 'B',
      explanation:
        '19 leaves remainder −1 when divided by 20. Raising −1 to the even power 100 gives (−1)^100 = +1. Since 1 is between 0 and 19, the remainder is 1.',
      revisitSectionId: 'step-by-step',
      revisitLabel: 'Step 5: Remainders & Negative Remainder',
    },
  ],

  // ── 9. INDEPENDENT PRACTICE TIERS (LINKED TO EXISTING VERIFIED DB EXERCISES)
  independentPractice: {
    guidance:
      'Now apply what you learned without hints! Start with Exercise A and move up only when you feel comfortable explaining your reasoning out loud.',
    tiers: [
      {
        level: 'BEGINNER',
        label: 'Beginner Warm-Up',
        exerciseTab: 'EX_A',
        description: 'Foundational MCQs checking definitions, prime factorization, and basic trailing zeroes.',
        goal: 'Aim for 80%+ accuracy calmly before checking speed.',
      },
      {
        level: 'EASY',
        label: 'Core Skill Practice',
        exerciseTab: 'EX_B',
        description: 'Standard textbook problems on cyclicity, divisor counts, and simple remainders.',
        goal: 'Solve without looking back at the Formula Guide.',
      },
      {
        level: 'MEDIUM',
        label: 'Placement Application',
        exerciseTab: 'EX_C',
        description: 'Multi-step exam-style questions combining powers, remainders, and factor properties.',
        goal: 'Aim to spot the shortest valid method under 90 seconds.',
      },
      {
        level: 'HARD',
        label: 'Challenge Set',
        exerciseTab: 'EX_D',
        description: 'High-difficulty numerical and tricky placement problems.',
        goal: 'Focus on accuracy and review every solution explanation afterward.',
      },
    ],
  },

  // ── 10. UNDERSTANDING CHECK (SERVER-GRADED WITH REVISIT RECOMMENDATIONS) ───
  understandingCheck: [
    {
      id: 'uc-1-conceptual-1',
      number: 1,
      kind: 'CONCEPTUAL',
      kindLabel: 'Conceptual Check',
      question: 'Which statement about prime and composite numbers is TRUE?',
      options: [
        { label: 'A', text: '1 is the smallest prime number.' },
        { label: 'B', text: 'All prime numbers are odd.' },
        { label: 'C', text: '2 is the only even prime number, and 1 is neither prime nor composite.' },
        { label: 'D', text: 'Two numbers are co-prime only if both of them are prime.' },
      ],
      correctOptionLabel: 'C',
      explanation:
        'A prime number has exactly 2 distinct factors. 1 has only 1 factor (neither), 2 has factors {1, 2} (the only even prime), and co-prime only requires HCF = 1 (like 8 and 9).',
      revisitSectionId: 'step-by-step',
      revisitLabel: 'Step 1: Number Family & Prime Building Blocks',
      prerequisiteHint: 'Review "Prime vs. Composite Numbers" in Prerequisites.',
    },
    {
      id: 'uc-2-conceptual-zeroes',
      number: 2,
      kind: 'CONCEPTUAL',
      kindLabel: 'Conceptual Check',
      question: 'When counting trailing zeroes in n!, why do we divide by 25 in addition to dividing by 5?',
      options: [
        { label: 'A', text: 'Because 25 is a multiple of 2.' },
        { label: 'B', text: 'Because every multiple of 25 contains an extra factor of 5 that dividing by 5 alone does not count.' },
        { label: 'C', text: 'Because trailing zeroes always appear in groups of 25.' },
        { label: 'D', text: 'Because 5! already has 25 zeroes.' },
      ],
      correctOptionLabel: 'B',
      explanation:
        '25 = 5 × 5 hides two factors of 5. Dividing n by 5 counts only one 5 from 25, 50, 75…, so dividing by 25 adds the missing second factor of 5.',
      revisitSectionId: 'step-by-step',
      revisitLabel: 'Step 2: Trailing Zeroes in Factorials',
      prerequisiteHint: 'Review "What Factorial (n!) Means" and "Floor Value ⌊x⌋".',
    },
    {
      id: 'uc-3-simple-divisors',
      number: 3,
      kind: 'SIMPLE_APPLICATION',
      kindLabel: 'Simple Application',
      question: 'How many total positive factors does 100 have?',
      options: [
        { label: 'A', text: '6' },
        { label: 'B', text: '8' },
        { label: 'C', text: '9' },
        { label: 'D', text: '10' },
      ],
      correctOptionLabel: 'C',
      explanation:
        '100 = 2^2 × 5^2 → (2 + 1)(2 + 1) = 3 × 3 = 9 factors (1, 2, 4, 5, 10, 20, 25, 50, 100). Notice 100 is a perfect square, so its factor count is odd!',
      revisitSectionId: 'formulas',
      revisitLabel: 'Formula Guide: Total, Odd & Even Divisors',
      prerequisiteHint: 'Make sure you factor 100 into prime powers first (not 10 × 10).',
    },
    {
      id: 'uc-4-simple-unit',
      number: 4,
      kind: 'SIMPLE_APPLICATION',
      kindLabel: 'Simple Application',
      question: 'What is the unit digit of 3^44?',
      options: [
        { label: 'A', text: '1' },
        { label: 'B', text: '3' },
        { label: 'C', text: '7' },
        { label: 'D', text: '9' },
      ],
      correctOptionLabel: 'A',
      explanation:
        '44 is divisible by 4 (remainder 0), so pick the 4th position in the cycle of 3 (3, 9, 7, 1), which is 3^4 = 81 → unit digit 1.',
      revisitSectionId: 'common-mistakes',
      revisitLabel: 'Common Mistakes: Using Power 0 When Remainder Is 0',
      prerequisiteHint: 'Remember: cycle position 4 replaces remainder 0.',
    },
    {
      id: 'uc-5-independent-rem',
      number: 5,
      kind: 'INDEPENDENT',
      kindLabel: 'Independent Check',
      question: 'What is the remainder when 14^15 is divided by 15?',
      options: [
        { label: 'A', text: '0' },
        { label: 'B', text: '1' },
        { label: 'C', text: '13' },
        { label: 'D', text: '14' },
      ],
      correctOptionLabel: 'D',
      explanation:
        '14 ≡ −1 (mod 15). Because 15 is odd, (−1)^15 = −1. Adding the divisor once turns −1 into the valid positive remainder −1 + 15 = 14.',
      revisitSectionId: 'step-by-step',
      revisitLabel: 'Step 5: Remainders & Negative Remainder',
      prerequisiteHint: 'Review "Quotient and Remainder" and "Negative Remainders".',
    },
  ],
};
