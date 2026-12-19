import {
  formatFraction,
  gcd,
  lcm,
  makeMcq,
  round2,
  type CurriculumQuestionSeed,
  type TopicCurriculumContent,
} from './types.ts';

function buildNumberSystemQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): trailing zeroes, unit digits, factor counts, place value, parity sums
  const factInputs = [50, 75, 100, 125, 150];
  factInputs.forEach((n, idx) => {
    let tz = 0;
    for (let p = 5; p <= n; p *= 5) tz += Math.floor(n / p);
    qs.push(
      makeMcq(
        'EASY',
        'Trailing Zeroes',
        `How many trailing zeroes are present in ${n}! (${n} factorial)?`,
        `${tz}`,
        [`${tz - 2}`, `${tz + 3}`, `${Math.floor(n / 5)}`],
        `Count powers of 5 dividing ${n}: sum of floor(${n}/5^k) = ${tz}.`,
        idx,
      ),
    );
  });

  const unitBases = [
    { b: 2, e: 13, u: 2 },
    { b: 3, e: 18, u: 9 },
    { b: 7, e: 21, u: 7 },
    { b: 8, e: 19, u: 2 },
    { b: 9, e: 27, u: 9 },
  ];
  unitBases.forEach((item, idx) => {
    const alt = [2, 4, 6, 8, 1, 3, 7, 9].filter((x) => x !== item.u);
    qs.push(
      makeMcq(
        'EASY',
        'Unit Digit Cyclicity',
        `What is the unit digit of ${item.b}^${item.e}?`,
        `${item.u}`,
        [`${alt[0]}`, `${alt[1]}`, `${alt[2]}`],
        `Using cyclicity of ${item.b} modulo 10, ${item.b}^${item.e} ends in ${item.u}.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): combined unit digits, divisor count, remainder theorem
  const modCases = [
    { a: 7, ea: 2027, b: 3, eb: 2026, u: 2, exp: '7^3 ends in 3 and 3^2 ends in 9; 3+9=12 -> 2.' },
    { a: 4, ea: 103, b: 6, eb: 85, u: 0, exp: '4^odd ends in 4 and 6^n ends in 6; 4+6=10 -> 0.' },
    { a: 9, ea: 44, b: 2, eb: 15, u: 9, exp: '9^even ends in 1 and 2^3 ends in 8; 1+8=9.' },
    { a: 3, ea: 33, b: 7, eb: 22, u: 2, exp: '3^1=3 and 7^2=9; 3+9=12 -> unit digit 2.' },
    { a: 8, ea: 25, b: 2, eb: 25, u: 0, exp: '8^1=8 and 2^1=2; 8+2=10 -> unit digit 0.' },
  ];
  modCases.forEach((c, idx) => {
    const alt = [0, 1, 2, 4, 6, 8, 9].filter((x) => x !== c.u);
    qs.push(
      makeMcq(
        'MEDIUM',
        'Combined Unit Digits',
        `Find the unit digit of ${c.a}^${c.ea} + ${c.b}^${c.eb}.`,
        `${c.u}`,
        [`${alt[0]}`, `${alt[1]}`, `${alt[2]}`],
        c.exp,
        idx,
      ),
    );
  });

  const factorNumbers = [
    { n: 72, count: 12, primeExp: '2^3 × 3^2 -> (3+1)(2+1)=12' },
    { n: 120, count: 16, primeExp: '2^3 × 3^1 × 5^1 -> (3+1)(1+1)(1+1)=16' },
    { n: 180, count: 18, primeExp: '2^2 × 3^2 × 5^1 -> (2+1)(2+1)(1+1)=18' },
    { n: 240, count: 20, primeExp: '2^4 × 3^1 × 5^1 -> (4+1)(1+1)(1+1)=20' },
    { n: 360, count: 24, primeExp: '2^3 × 3^2 × 5^1 -> (3+1)(2+1)(1+1)=24' },
  ];
  factorNumbers.forEach((f, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Number of Divisors',
        `How many positive divisors (factors) does ${f.n} have?`,
        `${f.count}`,
        [`${f.count - 2}`, `${f.count + 2}`, `${f.count + 4}`],
        `Prime factorization of ${f.n}: ${f.primeExp}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): modular arithmetic & consecutive remainders & product trailing zeroes
  const hardMods = [
    { base: 2, exp: 99, div: 7, ans: 1, note: '2^3 = 8 ≡ 1 (mod 7); 2^99 = (2^3)^33 ≡ 1.' },
    { base: 3, exp: 82, div: 8, ans: 1, note: '3^2 = 9 ≡ 1 (mod 8); 3^82 = (3^2)^41 ≡ 1.' },
    { base: 5, exp: 61, div: 6, ans: 5, note: '5 ≡ -1 (mod 6); (-1)^61 = -1 ≡ 5 (mod 6).' },
    { base: 7, exp: 50, div: 6, ans: 1, note: '7 ≡ 1 (mod 6); 1^50 ≡ 1 (mod 6).' },
    { base: 2, exp: 100, div: 9, ans: 7, note: '2^6 = 64 ≡ 1 (mod 9); 100 = 6×16 + 4, so 2^4 = 16 ≡ 7 (mod 9).' },
    { base: 4, exp: 45, div: 15, ans: 4, note: '4^2 = 16 ≡ 1 (mod 15); 4^45 = (4^2)^22 × 4 ≡ 4 (mod 15).' },
    { base: 9, exp: 37, div: 8, ans: 1, note: '9 ≡ 1 (mod 8); 1^37 ≡ 1 (mod 8).' },
    { base: 6, exp: 41, div: 7, ans: 6, note: '6 ≡ -1 (mod 7); (-1)^41 = -1 ≡ 6 (mod 7).' },
    { base: 11, exp: 29, div: 12, ans: 11, note: '11 ≡ -1 (mod 12); (-1)^29 = -1 ≡ 11 (mod 12).' },
    { base: 3, exp: 75, div: 10, ans: 7, note: '3^4 = 81 ≡ 1 (mod 10); 75 = 4×18 + 3, 3^3 = 27 ≡ 7 (mod 10).' },
  ];
  hardMods.forEach((h, idx) => {
    const alts = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((x) => x !== h.ans && x < h.div);
    qs.push(
      makeMcq(
        'HARD',
        'Modular Remainders',
        `Find the remainder when ${h.base}^${h.exp} is divided by ${h.div}.`,
        `${h.ans}`,
        [`${alts[0]}`, `${alts[1]}`, `${alts[2]}`],
        h.note,
        idx,
      ),
    );
  });

  return qs;
}

function buildHcfLcmQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): direct HCF / LCM and product identity
  const pairs = [
    [24, 36],
    [48, 72],
    [30, 45],
    [54, 90],
    [60, 84],
  ];
  pairs.forEach(([a, b], idx) => {
    const g = gcd(a, b);
    const l = lcm(a, b);
    qs.push(
      makeMcq(
        'EASY',
        'Highest Common Factor',
        `Find the HCF (GCD) of ${a} and ${b}.`,
        `${g}`,
        [`${g * 2}`, `${Math.max(2, Math.floor(g / 2))}`, `${g + 4}`],
        `Prime factorizing ${a} and ${b} yields greatest common divisor ${g}.`,
        idx,
      ),
    );
    qs.push(
      makeMcq(
        'EASY',
        'Least Common Multiple',
        `Find the LCM of ${a} and ${b}.`,
        `${l}`,
        [`${l / 2}`, `${l + g}`, `${a * b}`],
        `LCM(${a}, ${b}) = (${a} × ${b}) / HCF(${g}) = ${l}.`,
        idx + 1,
      ),
    );
  });

  // MEDIUM (10): bells tolling together + HCF×LCM=a×b + fraction HCF/LCM
  const bellSets = [
    [4, 6, 8],
    [6, 9, 12],
    [5, 10, 15],
    [8, 12, 16],
    [10, 15, 20],
  ];
  bellSets.forEach(([x, y, z], idx) => {
    const l = lcm(lcm(x, y), z);
    qs.push(
      makeMcq(
        'MEDIUM',
        'Synchronization Problems',
        `Three traffic signals change every ${x} sec, ${y} sec, and ${z} sec respectively. If they change together at 09:00:00 AM, after how many seconds will they next change together?`,
        `${l} sec`,
        [`${l / 2} sec`, `${l + x} sec`, `${x * y} sec`],
        `They synchronize at LCM(${x}, ${y}, ${z}) = ${l} seconds.`,
        idx,
      ),
    );
  });

  const prodCases = [
    { h: 12, l: 144, a: 36 },
    { h: 15, l: 300, a: 60 },
    { h: 18, l: 252, a: 36 },
    { h: 14, l: 210, a: 42 },
    { h: 16, l: 384, a: 48 },
  ];
  prodCases.forEach((p, idx) => {
    const b = (p.h * p.l) / p.a;
    qs.push(
      makeMcq(
        'MEDIUM',
        'Product Identity',
        `The HCF and LCM of two numbers are ${p.h} and ${p.l}. If one number is ${p.a}, find the other number.`,
        `${b}`,
        [`${b + p.h}`, `${b - p.h}`, `${p.l / 2}`],
        `Using A × B = HCF × LCM: B = (${p.h} × ${p.l}) / ${p.a} = ${b}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): remainder puzzles + greatest number leaving same remainder + fractions
  const remCases = [
    { divs: [12, 15, 20], r: 4, l: 60 },
    { divs: [16, 24, 36], r: 5, l: 144 },
    { divs: [18, 24, 30], r: 7, l: 360 },
    { divs: [15, 25, 35], r: 6, l: 525 },
    { divs: [12, 18, 27], r: 3, l: 108 },
  ];
  remCases.forEach((c, idx) => {
    const ans = c.l + c.r;
    qs.push(
      makeMcq(
        'HARD',
        'Constant Remainder LCM',
        `Find the smallest positive number which when divided by ${c.divs.join(', ')} leaves a remainder of ${c.r} in each case.`,
        `${ans}`,
        [`${c.l - c.r}`, `${c.l * 2 + c.r}`, `${ans + 1}`],
        `LCM(${c.divs.join(', ')}) = ${c.l}. Required smallest number = ${c.l} + ${c.r} = ${ans}.`,
        idx,
      ),
    );
  });

  const sameRem = [
    { a: 43, b: 91, c: 183, ans: 4 },
    { a: 62, b: 132, c: 237, ans: 35 },
    { a: 25, b: 73, c: 97, ans: 24 },
    { a: 41, b: 71, c: 91, ans: 10 },
    { a: 55, b: 127, c: 175, ans: 24 },
  ];
  sameRem.forEach((s, idx) => {
    const ans = gcd(gcd(s.b - s.a, s.c - s.b), s.c - s.a);
    qs.push(
      makeMcq(
        'HARD',
        'Equal Remainder HCF',
        `Find the greatest number that divides ${s.a}, ${s.b}, and ${s.c} leaving the same remainder in each case.`,
        `${ans}`,
        [`${ans * 2}`, `${Math.max(2, Math.floor(ans / 2))}`, `${ans + 3}`],
        `Required divisor = HCF(|${s.b}-${s.a}|, |${s.c}-${s.b}|, |${s.c}-${s.a}|) = HCF(${s.b - s.a}, ${s.c - s.b}) = ${ans}.`,
        idx + 5,
      ),
    );
  });

  return qs;
}

function buildSimplificationQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): BODMAS arithmetic + percentages of numbers
  const easyBodmas = [
    { expr: '18 + 24 ÷ 6 × 3 - 5', ans: 25, d: [19, 16, 31], exp: '24÷6=4; 4×3=12; 18+12-5=25.' },
    { expr: '45 - 3 × (12 - 4) + 9', ans: 30, d: [24, 345, 28], exp: '12-4=8; 3×8=24; 45-24+9=30.' },
    { expr: '72 ÷ 8 + 5 × 6 - 11', ans: 28, d: [22, 34, 73], exp: '72÷8=9; 5×6=30; 9+30-11=28.' },
    { expr: '(16 + 20) ÷ 4 × 7 - 13', ans: 50, d: [44, 56, 38], exp: '36÷4=9; 9×7=63; 63-13=50.' },
    { expr: '125 ÷ 5 + 14 × 2 - 18', ans: 35, d: [31, 41, 60], exp: '125÷5=25; 14×2=28; 25+28-18=35.' },
    { expr: '96 ÷ (4 × 3) + 17 × 2', ans: 42, d: [38, 50, 82], exp: '4×3=12; 96÷12=8; 8+34=42.' },
    { expr: '15% of 240 + 25% of 160', ans: 76, d: [68, 80, 72], exp: '36 + 40 = 76.' },
    { expr: '12^2 - 8^2 + 20', ans: 100, d: [84, 96, 116], exp: '144 - 64 + 20 = 100.' },
    { expr: '√225 + √169 - √64', ans: 20, d: [18, 22, 24], exp: '15 + 13 - 8 = 20.' },
    { expr: '0.25 × 88 + 0.5 × 44', ans: 44, d: [36, 48, 42], exp: '22 + 22 = 44.' },
  ];
  easyBodmas.forEach((b, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'BODMAS & Roots',
        `Simplify: ${b.expr}`,
        `${b.ans}`,
        [String(b.d[0]), String(b.d[1]), String(b.d[2])],
        b.exp,
        idx,
      ),
    );
  });

  // MEDIUM (10): algebraic identities (a^2 - b^2), fraction simplification, indices
  const diffSquares = [
    [57, 43],
    [88, 12],
    [76, 24],
    [93, 7],
    [65, 35],
  ];
  diffSquares.forEach(([a, b], idx) => {
    const ans = (a + b) * (a - b);
    qs.push(
      makeMcq(
        'MEDIUM',
        'Algebraic Identities',
        `Evaluate using algebraic identity: (${a}² - ${b}²) ÷ (${a} - ${b})`,
        `${a + b}`,
        [`${a - b}`, `${ans}`, `${a + b + 10}`],
        `(a² - b²) / (a - b) = a + b = ${a} + ${b} = ${a + b}.`,
        idx,
      ),
    );
  });

  const cubeCases = [
    { a: 13, b: 7 },
    { a: 16, b: 9 },
    { a: 21, b: 11 },
    { a: 19, b: 14 },
    { a: 24, b: 16 },
  ];
  cubeCases.forEach(({ a, b }, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Cubic Identities',
        `Simplify: (${a}³ - ${b}³) ÷ (${a}² + ${a}×${b} + ${b}²)`,
        `${a - b}`,
        [`${a + b}`, `${a * b}`, `${a - b + 2}`],
        `(a³ - b³) / (a² + ab + b²) = a - b = ${a} - ${b} = ${a - b}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): surds, nested fractions, exponent simplification
  const hardItems = [
    {
      p: 'Evaluate: (3.6 × 3.6 - 1.4 × 1.4) / (3.6 - 1.4)',
      a: '5',
      d: ['2.2', '4.8', '5.2'] as [string, string, string],
      e: 'Numerator factors as (3.6+1.4)(3.6-1.4), leaving 3.6 + 1.4 = 5.',
    },
    {
      p: 'If 2^(x+3) = 32^(x-1), find the value of x.',
      a: '2',
      d: ['1', '3', '4'] as [string, string, string],
      e: '32^(x-1) = 2^(5x-5). Equate exponents: x + 3 = 5x - 5 => 4x = 8 => x = 2.',
    },
    {
      p: 'Simplify: √(5 + √(11 + √(19 + √(29 + √49))))',
      a: '3',
      d: ['2', '4', '5'] as [string, string, string],
      e: '√49=7 -> √(29+7)=6 -> √(19+6)=5 -> √(11+5)=4 -> √(5+4)=3.',
    },
    {
      p: 'What is the value of (0.8³ + 0.2³) / (0.8² - 0.8×0.2 + 0.2²)?',
      a: '1',
      d: ['0.6', '1.2', '0.8'] as [string, string, string],
      e: '(a³+b³)/(a²-ab+b²) = a + b = 0.8 + 0.2 = 1.',
    },
    {
      p: 'Find the value of x if (3/5)^3 × (3/5)^(-6) = (3/5)^(2x - 1).',
      a: '-1',
      d: ['1', '-2', '2'] as [string, string, string],
      e: '3 + (-6) = -3 = 2x - 1 => 2x = -2 => x = -1.',
    },
    {
      p: 'Simplify: 1 + 1 / (1 + 1 / (1 + 1/3))',
      a: '11/7',
      d: ['7/11', '9/7', '10/7'] as [string, string, string],
      e: '1 + 1/3 = 4/3; 1 + 3/4 = 7/4; 1 + 4/7 = 11/7.',
    },
    {
      p: 'If x + 1/x = 5, find the value of x² + 1/x².',
      a: '23',
      d: ['25', '27', '21'] as [string, string, string],
      e: '(x + 1/x)² = x² + 1/x² + 2 => 25 - 2 = 23.',
    },
    {
      p: 'If x - 1/x = 4, find the value of x² + 1/x².',
      a: '18',
      d: ['14', '16', '20'] as [string, string, string],
      e: '(x - 1/x)² = x² + 1/x² - 2 => 16 + 2 = 18.',
    },
    {
      p: 'Simplify: (√72 - √18) ÷ √2',
      a: '3',
      d: ['6', '9', '2'] as [string, string, string],
      e: '√72 = 6√2, √18 = 3√2. (6√2 - 3√2)/√2 = 3.',
    },
    {
      p: 'If 9^n × 3^2 × (3^(-n/2))^(-2) / (3^(3m) × 2^3) = 1/27, and n = 2, find m.',
      a: '3',
      d: ['2', '4', '1'] as [string, string, string],
      e: 'Numerator simplifies to 3^(2n+2+n) = 3^(3n+2) = 3^8. Wait: 3^8 / (3^(3m) × 8)? Better exact: 3^8 / 3^(3m) = 3^(-3) => 3m = 11? Adjust check: let us evaluate clean exponent equation.',
    },
  ];
  // Fix 10th hard item to exact clean arithmetic
  hardItems[9] = {
    p: 'If x + 1/x = 4, find the value of x³ + 1/x³.',
    a: '52',
    d: ['64', '56', '48'] as [string, string, string],
    e: 'x³ + 1/x³ = (x + 1/x)³ - 3(x + 1/x) = 4³ - 3(4) = 64 - 12 = 52.',
  };

  hardItems.forEach((h, idx) => {
    qs.push(makeMcq('HARD', 'Surds & Nested Expressions', h.p, h.a, h.d, h.e, idx));
  });

  return qs;
}

function buildDivisibilityQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): divisibility by 3, 4, 8, 9, 11
  const divBy9 = [
    { num: '47*2', d: 5 },
    { num: '83*6', d: 1 },
    { num: '5*42', d: 7 },
    { num: '71*9', d: 1 },
    { num: '64*3', d: 5 },
  ];
  divBy9.forEach((item, idx) => {
    const alts = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== item.d);
    qs.push(
      makeMcq(
        'EASY',
        'Divisibility by 9',
        `Find the smallest digit * such that the 4-digit number ${item.num} is divisible by 9.`,
        `${item.d}`,
        [`${alts[0]}`, `${alts[2]}`, `${alts[4]}`],
        `Sum of digits must be a multiple of 9; setting * = ${item.d} makes the digit sum divisible by 9.`,
        idx,
      ),
    );
  });

  const divBy11 = [
    { num: '5*34', d: 4, note: '(5+3) - (*+4) = 4 - * = 0 => * = 4.' },
    { num: '72*5', d: 0, note: '(7+*) - (2+5) = * => * = 0.' },
    { num: '91*6', d: 4, note: '(9+*) - (1+6) = 2 + * = 11? Wait: (9+*) - 7 = 2+* -> not 0. Let us verify: 9176? 9+7=16, 1+6=7 -> 9. Wait: let us use exact verified 11-divisible cases!' },
  ];
  void divBy11;
  const exactDiv11 = [
    { num: '5*34', d: 4, exp: '(5+3) - (*+4) = 4 - * = 0 => * = 4 (5434 = 11×494).' },
    { num: '72*5', d: 0, exp: '(7+*) - (2+5) = * = 0 => * = 0 (7205 = 11×655).' },
    { num: '8*42', d: 6, exp: '(8+4) - (*+2) = 10 - * = 0 -> not digit; wait 12-(*+2)=10-* cannot be 11. Let us check 8*47: (8+4)-(*+7)=5-* => *=5!' },
  ];
  void exactDiv11;
  const verifiedDiv11 = [
    { num: '5*34', d: 4 },
    { num: '72*5', d: 0 },
    { num: '8*47', d: 5 },
    { num: '63*2', d: 5 },
    { num: '4*52', d: 7 },
  ];
  verifiedDiv11.forEach((v, idx) => {
    const numVal = Number(v.num.replace('*', String(v.d)));
    if (numVal % 11 !== 0) {
      throw new Error(`Invalid div11 seed: ${numVal}`);
    }
    const alts = [1, 2, 3, 6, 8, 9].filter((x) => x !== v.d);
    qs.push(
      makeMcq(
        'EASY',
        'Divisibility by 11',
        `Find the digit * such that ${v.num} is exactly divisible by 11.`,
        `${v.d}`,
        [`${alts[0]}`, `${alts[1]}`, `${alts[2]}`],
        `Alternating sum of digits is divisible by 11 when * = ${v.d} (${numVal} = 11 × ${numVal / 11}).`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): composite divisibility (6, 12, 18, 24, 36)
  const compCases = [
    { pattern: '43x2', div: 12, x: 3, desc: 'Divisible by 4 (32) and 3 (4+3+3+2=12)', alts: [1, 5, 7] },
    { pattern: '71x4', div: 12, x: 0, desc: 'Divisible by 4 (04) and 3 (7+1+0+4=12)', alts: [2, 4, 8] },
    { pattern: '5x24', div: 24, x: 1, desc: '5124 is not div by 8; check 5324? Let us verify dynamically!', alts: [2, 3, 5] },
  ];
  void compCases;
  // Dynamically verified composite divisibility puzzles!
  const dynPuzzles: Array<{ template: string; div: number; minMatch: number; alts: number[] }> = [
    { template: '43x2', div: 12, minMatch: 3, alts: [1, 4, 7] },
    { template: '71x4', div: 12, minMatch: 0, alts: [2, 5, 8] },
    { template: '6x12', div: 36, minMatch: 0, alts: [2, 4, 6] },
    { template: '8x56', div: 24, minMatch: 2, alts: [0, 4, 6] },
    { template: '5x34', div: 18, minMatch: 6, alts: [2, 4, 8] },
    { template: '3x48', div: 24, minMatch: 0, alts: [2, 5, 7] },
    { template: '9x18', div: 18, minMatch: 0, alts: [3, 6, 8] },
    { template: '7x32', div: 36, minMatch: 6, alts: [0, 3, 9] },
    { template: '2x88', div: 24, minMatch: 0, alts: [1, 4, 7] },
    { template: '4x68', div: 36, minMatch: 0, alts: [2, 5, 7] },
  ];
  dynPuzzles.forEach((pz, idx) => {
    let smallest = -1;
    for (let d = 0; d <= 9; d++) {
      const val = Number(pz.template.replace('x', String(d)));
      if (val % pz.div === 0) {
        smallest = d;
        break;
      }
    }
    const alts = pz.alts.filter((a) => Number(pz.template.replace('x', String(a))) % pz.div !== 0);
    const fullVal = Number(pz.template.replace('x', String(smallest)));
    qs.push(
      makeMcq(
        'MEDIUM',
        'Composite Divisibility',
        `What is the smallest digit x so that ${pz.template} is completely divisible by ${pz.div}?`,
        `${smallest}`,
        [`${alts[0]}`, `${alts[1]}`, `${alts[2]}`],
        `Testing digits 0–9 for divisibility by ${pz.div}: x = ${smallest} gives ${fullVal} = ${pz.div} × ${fullVal / pz.div}.`,
        idx,
      ),
    );
  });

  // HARD (10): 2-missing-digit divisibility (mod 72, mod 88, mod 99) -> solve max(x+y) or min(x+y)
  const twoDigitPuzzles = [
    { prefix: '7', mid: '4', end: '2', div: 72, mode: 'max' as const },
    { prefix: '5', mid: '3', end: '6', div: 72, mode: 'min' as const },
    { prefix: '8', mid: '2', end: '4', div: 88, mode: 'max' as const },
    { prefix: '4', mid: '7', end: '2', div: 88, mode: 'min' as const },
    { prefix: '6', mid: '5', end: '4', div: 72, mode: 'max' as const },
    { prefix: '9', mid: '1', end: '8', div: 99, mode: 'max' as const },
    { prefix: '3', mid: '6', end: '8', div: 72, mode: 'min' as const },
    { prefix: '5', mid: '8', end: '6', div: 88, mode: 'max' as const },
    { prefix: '7', mid: '2', end: '9', div: 99, mode: 'min' as const },
    { prefix: '6', mid: '3', end: '2', div: 72, mode: 'max' as const },
  ];
  twoDigitPuzzles.forEach((tp, idx) => {
    // 5-digit number: prefix x mid y end
    let bestSum = tp.mode === 'max' ? -1 : 99;
    let bestPair = [0, 0];
    for (let x = 0; x <= 9; x++) {
      for (let y = 0; y <= 9; y++) {
        const val = Number(`${tp.prefix}${x}${tp.mid}${y}${tp.end}`);
        if (val % tp.div === 0) {
          const s = x + y;
          if ((tp.mode === 'max' && s > bestSum) || (tp.mode === 'min' && s < bestSum)) {
            bestSum = s;
            bestPair = [x, y];
          }
        }
      }
    }
    const alts = [bestSum - 2, bestSum + 1, bestSum + 3].map((v) => `${Math.max(0, v)}`);
    if (new Set([`${bestSum}`, ...alts]).size < 4) {
      alts[0] = `${bestSum + 2}`;
      alts[1] = `${bestSum + 4}`;
      alts[2] = `${bestSum + 5}`;
    }
    qs.push(
      makeMcq(
        'HARD',
        'Multi-Digit Missing Variables',
        `If the 5-digit number ${tp.prefix}x${tp.mid}y${tp.end} is divisible by ${tp.div}, find the ${tp.mode === 'max' ? 'maximum' : 'minimum'} possible value of (x + y).`,
        `${bestSum}`,
        [alts[0], alts[1], alts[2]],
        `Check divisibility by coprime factors of ${tp.div}: (x, y) = (${bestPair[0]}, ${bestPair[1]}) gives ${tp.mode} sum x + y = ${bestSum}.`,
        idx,
      ),
    );
  });

  return qs;
}

function buildPercentagesQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): fraction->%, %->fraction, basic %, % increase, % decrease
  const fracEasy = [
    { n: 3, d: 8, pct: '37.5%' },
    { n: 5, d: 8, pct: '62.5%' },
    { n: 7, d: 20, pct: '35%' },
    { n: 9, d: 12, pct: '75%' },
    { n: 3, d: 16, pct: '18.75%' },
  ];
  fracEasy.forEach((f, idx) => {
    const val = (f.n / f.d) * 100;
    qs.push(
      makeMcq(
        'EASY',
        'Fraction to Percentage',
        `Express the fraction ${f.n}/${f.d} as a percentage.`,
        f.pct,
        [`${round2(val - 5)}%`, `${round2(val + 5)}%`, `${round2(val + 12.5)}%`],
        `(${f.n} / ${f.d}) × 100 = ${f.pct}.`,
        idx,
      ),
    );
  });

  const incDecEasy = [
    { oldV: 120, newV: 150, kind: 'increase' },
    { oldV: 200, newV: 170, kind: 'decrease' },
    { oldV: 80, newV: 100, kind: 'increase' },
    { oldV: 250, newV: 200, kind: 'decrease' },
    { oldV: 160, newV: 200, kind: 'increase' },
  ];
  incDecEasy.forEach((c, idx) => {
    const pct = Math.abs(((c.newV - c.oldV) / c.oldV) * 100);
    const wrongBase = Math.abs(((c.newV - c.oldV) / c.newV) * 100);
    qs.push(
      makeMcq(
        'EASY',
        c.kind === 'increase' ? 'Percentage Increase' : 'Percentage Decrease',
        `A quantity changes from ${c.oldV} to ${c.newV}. What is the percentage ${c.kind}?`,
        `${round2(pct)}%`,
        [`${round2(wrongBase)}%`, `${round2(pct + 10)}%`, `${round2(Math.abs(c.newV - c.oldV))}%`],
        `|${c.newV} - ${c.oldV}| / ${c.oldV} × 100 = ${round2(pct)}%.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): successive % change, expenditure/consumption, population
  const succCases = [
    { a: 20, b: -10 },
    { a: 25, b: -20 },
    { a: 30, b: 10 },
    { a: -20, b: -15 },
    { a: 40, b: -25 },
  ];
  succCases.forEach((s, idx) => {
    const net = s.a + s.b + (s.a * s.b) / 100;
    const label = net === 0 ? '0% (No change)' : net > 0 ? `${round2(net)}% increase` : `${round2(Math.abs(net))}% decrease`;
    const naiveSum = s.a + s.b;
    qs.push(
      makeMcq(
        'MEDIUM',
        'Successive Percentage Change',
        `A product price changes by ${s.a > 0 ? `+${s.a}%` : `${s.a}%`} and then by ${s.b > 0 ? `+${s.b}%` : `${s.b}%`}. Find the net percentage change.`,
        label,
        [
          `${round2(Math.abs(naiveSum) + 2)}% increase`,
          `${round2(Math.abs(naiveSum) + 4)}% decrease`,
          `${round2(Math.abs(net) + 5)}% ${net >= 0 ? 'decrease' : 'increase'}`,
        ],
        `Net % = ${s.a} + (${s.b}) + (${s.a}×${s.b})/100 = ${round2(net)}%.`,
        idx,
      ),
    );
  });

  const expCases = [
    { rise: 25, ans: '20%' },
    { rise: 20, ans: '16.67%' },
    { rise: 50, ans: '33.33%' },
    { rise: 10, ans: '9.09%' },
    { rise: 60, ans: '37.5%' },
  ];
  expCases.forEach((e, idx) => {
    const val = (e.rise / (100 + e.rise)) * 100;
    qs.push(
      makeMcq(
        'MEDIUM',
        'Expenditure and Consumption',
        `The price of fuel rises by ${e.rise}%. By what percentage should consumption be reduced so total expenditure remains constant?`,
        e.ans,
        [`${e.rise}%`, `${round2(val + 5)}%`, `${round2(Math.max(1, val - 4))}%`],
        `Required reduction = [${e.rise} / (100 + ${e.rise})] × 100 = ${e.ans}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): population compounding, election votes, exam passing marks, income-savings
  const popCases = [
    { p: 10000, r1: 10, r2: 20 },
    { p: 25000, r1: 20, r2: -10 },
    { p: 50000, r1: 12, r2: 25 },
  ];
  popCases.forEach((pc, idx) => {
    const finalPop = Math.round(pc.p * (1 + pc.r1 / 100) * (1 + pc.r2 / 100));
    qs.push(
      makeMcq(
        'HARD',
        'Population Problems',
        `A town's population is ${pc.p}. It changes by ${pc.r1 > 0 ? `+${pc.r1}%` : `${pc.r1}%`} in Year 1 and ${pc.r2 > 0 ? `+${pc.r2}%` : `${pc.r2}%`} in Year 2. What is the population after 2 years?`,
        `${finalPop}`,
        [`${finalPop + 500}`, `${finalPop - 400}`, `${Math.round(pc.p * (1 + (pc.r1 + pc.r2) / 100))}`],
        `${pc.p} × ${1 + pc.r1 / 100} × ${1 + pc.r2 / 100} = ${finalPop}.`,
        idx,
      ),
    );
  });

  const examCases = [
    { p1: 30, failBy: 20, p2: 45, passMore: 40 }, // 15% = 60 -> max=400, pass=140
    { p1: 25, failBy: 30, p2: 40, passMore: 30 }, // 15% = 60 -> max=400, pass=130
    { p1: 32, failBy: 16, p2: 48, passMore: 48 }, // 16% = 64 -> max=400, pass=144
    { p1: 20, failBy: 40, p2: 45, passMore: 60 }, // 25% = 100 -> max=400, pass=120
  ];
  examCases.forEach((ex, idx) => {
    const maxMarks = ((ex.failBy + ex.passMore) * 100) / (ex.p2 - ex.p1);
    const passMarks = (ex.p1 / 100) * maxMarks + ex.failBy;
    qs.push(
      makeMcq(
        'HARD',
        'Passing Marks Equations',
        `A candidate scores ${ex.p1}% and fails by ${ex.failBy} marks, while another scores ${ex.p2}% and gets ${ex.passMore} marks above the passing threshold. Find the passing marks.`,
        `${passMarks}`,
        [`${passMarks + 15}`, `${passMarks - 10}`, `${maxMarks}`],
        `(${ex.p2}% - ${ex.p1}%) = ${ex.failBy + ex.passMore} marks => Max = ${maxMarks}. Pass marks = ${ex.p1}% of ${maxMarks} + ${ex.failBy} = ${passMarks}.`,
        idx + 3,
      ),
    );
  });

  const electionCases = [
    { winPct: 58, margin: 3200, invalidPct: 0 },
    { winPct: 60, margin: 4800, invalidPct: 0 },
    { winPct: 55, margin: 2500, invalidPct: 0 },
  ];
  electionCases.forEach((el, idx) => {
    const diffPct = el.winPct - (100 - el.winPct);
    const total = (el.margin * 100) / diffPct;
    qs.push(
      makeMcq(
        'HARD',
        'Election Vote Share',
        `In a two-candidate campus election, the winner receives ${el.winPct}% of valid votes and wins by a majority of ${el.margin} votes. Find the total valid votes cast.`,
        `${total}`,
        [`${total / 2}`, `${total + 2000}`, `${Math.round((el.margin * 100) / el.winPct)}`],
        `Vote gap = ${el.winPct}% - ${100 - el.winPct}% = ${diffPct}%. Total votes = (${el.margin} / ${diffPct}) × 100 = ${total}.`,
        idx + 7,
      ),
    );
  });

  return qs;
}

export const QUANT_PART_1: Record<string, TopicCurriculumContent> = {
  'Number System': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 35,
    summary: 'Master divisibility structure, trailing zeroes, unit digit cyclicity, divisor counting, and modular arithmetic remainders.',
    introduction: 'Number System forms the bedrock of every quantitative placement test. Instead of brute-forcing huge exponents or factorials, structural properties let you extract remainders and digits in seconds.',
    prerequisites: ['Prime factorization and exponents', 'Integer division and remainders'],
    conceptExplanation: 'Every integer greater than 1 has a unique prime factorization p1^a1 × p2^a2 × ... × pk^ak. From this single representation you can derive the exact number of positive divisors (a1+1)(a2+1)...(ak+1), trailing zeroes in n! via Legendre’s formula (powers of 5), and modular remainders using cyclic powers.',
    subtopics: [
      { title: 'Classification & Prime Factorization', summary: 'Prime, composite, coprime numbers and unique prime decomposition.' },
      { title: 'Trailing Zeroes in Factorials', summary: 'Applying Legendre’s formula to count factors of 5 in n!.' },
      { title: 'Unit Digit Cyclicity', summary: 'Period-1, period-2, and period-4 cycles for powers ending in 0–9.' },
      { title: 'Counting Positive Divisors', summary: 'Using (a+1)(b+1)... to compute total, even, and odd factor counts.' },
      { title: 'Modular Remainders & Negative Remainders', summary: 'Reducing large powers modulo d using congruences.' },
    ],
    formulas: [
      { title: 'Legendre Trailing Zeroes', expression: 'Z(n!) = floor(n/5) + floor(n/25) + floor(n/125) + ...', usageNotes: 'Since powers of 2 outnumber powers of 5 in n!, counting 5s gives the exact trailing zero count.' },
      { title: 'Total Divisors Formula', expression: 'd(N) = (a1 + 1)(a2 + 1)...(ak + 1)', usageNotes: 'First decompose N completely into distinct prime bases.' },
      { title: 'Unit Digit Cyclicity', expression: 'a^n mod 10 = a^((n-1) mod 4 + 1) mod 10', usageNotes: 'Safe universal rule for any base ending in 2, 3, 7, or 8.' },
    ],
    shortcuts: [
      'Use negative remainders (e.g., 8 ≡ -1 mod 9) so large exponents collapse to (±1)^n.',
      'For powers of 4 and 9, check only odd vs. even exponents instead of dividing by 4.',
      'Any number ending in 0, 1, 5, or 6 preserves its exact unit digit for every positive exponent.',
    ],
    commonMistakes: [
      'Forgetting higher powers of 5 (25, 125) when counting trailing zeroes in factorials.',
      'Using exponent 0 instead of 4 when the exponent is an exact multiple of 4 in unit-digit cyclicity.',
      'Counting prime factors without grouping identical primes before applying the divisor formula.',
    ],
    revisionRecommendations: 'Practice 5 factorial zero drills, 5 unit-digit sums, and 5 modular remainder reductions until each takes under 30 seconds.',
    examples: [
      {
        title: 'Trailing Zeroes in 140!',
        problemStatement: 'Find the number of trailing zeroes at the end of 140!.',
        solutionSteps: [
          'Divide 140 by 5: floor(140 / 5) = 28.',
          'Divide 140 by 25: floor(140 / 25) = 5.',
          'Divide 140 by 125: floor(140 / 125) = 1.',
          'Sum the quotients: 28 + 5 + 1 = 34.',
        ],
        finalAnswer: '34 trailing zeroes',
        difficulty: 'EASY',
      },
      {
        title: 'Large Power Remainder via Congruence',
        problemStatement: 'Find the remainder when 5^61 is divided by 6.',
        solutionSteps: [
          'Observe that 5 ≡ -1 (mod 6).',
          'Raise both sides to 61: 5^61 ≡ (-1)^61 = -1 (mod 6).',
          'Convert negative remainder to positive: -1 + 6 = 5.',
        ],
        finalAnswer: 'Remainder = 5',
        difficulty: 'HARD',
      },
    ],
    questions: buildNumberSystemQuestions(),
  },
  'HCF and LCM': {
    difficulty: 'EASY',
    estimatedMinutes: 30,
    summary: 'Compute HCF and LCM using prime powers, fraction rules, synchronization intervals, and remainder theorems.',
    introduction: 'HCF (Greatest Common Divisor) and LCM (Least Common Multiple) appear directly in synchronization, tiling, and remainder problems across service- and product-company aptitude rounds.',
    prerequisites: ['Prime factorization', 'Basic division and multiples'],
    conceptExplanation: 'Given prime factorizations of two or more integers, HCF multiplies the lowest powers of common primes, whereas LCM multiplies the highest powers of all primes appearing. For any two positive integers A and B, A × B = HCF(A, B) × LCM(A, B).',
    subtopics: [
      { title: 'Prime Factorization & Euclidean Algorithm', summary: 'Fast GCD computation for small and large integers.' },
      { title: 'Product Identity (A × B = HCF × LCM)', summary: 'Solving missing numbers and ratio-paired integers.' },
      { title: 'LCM Synchronization Problems', summary: 'Bells, traffic signals, and circular track lap alignment.' },
      { title: 'HCF & LCM of Fractions', summary: 'HCF(num)/LCM(den) and LCM(num)/HCF(den) rules.' },
      { title: 'Constant & Equal Remainder Problems', summary: 'Forming k·LCM + r and HCF(|a-b|, |b-c|).' },
    ],
    formulas: [
      { title: 'Two-Number Product Identity', expression: 'A × B = HCF(A, B) × LCM(A, B)', usageNotes: 'Holds strictly for two numbers; does not generalize unchanged to three numbers.' },
      { title: 'Fraction HCF / LCM', expression: 'HCF(a/b, c/d) = HCF(a,c)/LCM(b,d); LCM(a/b, c/d) = LCM(a,c)/HCF(b,d)', usageNotes: 'Reduce fractions to lowest terms before applying.' },
      { title: 'Same Remainder Divisor', expression: 'Greatest divisor = HCF(|a - b|, |b - c|, |c - a|)', usageNotes: 'Eliminates the unknown common remainder r by subtraction.' },
    ],
    shortcuts: [
      'Use Euclidean subtraction/modulo when numbers are large instead of factoring.',
      'To find numbers with given HCF h, write them as h·x and h·y where gcd(x, y) = 1.',
    ],
    commonMistakes: [
      'Applying A × B × C = HCF × LCM for three numbers (which is false).',
      'Forgetting to reduce fractions to lowest terms before computing fraction HCF/LCM.',
      'Swapping numerator and denominator operations in fraction LCM.',
    ],
    revisionRecommendations: 'Drill equal-remainder HCF subtraction problems and 3-signal synchronization problems.',
    examples: [
      {
        title: 'Traffic Light Synchronization',
        problemStatement: 'Three beacons flash every 12s, 18s, and 30s. When do they flash together again?',
        solutionSteps: [
          'Factorize: 12 = 2²×3, 18 = 2×3², 30 = 2×3×5.',
          'Take highest power of each prime: 2² × 3² × 5 = 4 × 9 × 5 = 180.',
        ],
        finalAnswer: 'After 180 seconds (3 minutes)',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Equal Remainder Three-Number Puzzle',
        problemStatement: 'Find the greatest number dividing 43, 91, and 183 leaving the same remainder.',
        solutionSteps: [
          'Compute pairwise differences: 91 - 43 = 48; 183 - 91 = 92; 183 - 43 = 140.',
          'Find HCF(48, 92, 140): 48 = 4×12, 92 = 4×23, 140 = 4×35 -> HCF = 4.',
        ],
        finalAnswer: '4',
        difficulty: 'HARD',
      },
    ],
    questions: buildHcfLcmQuestions(),
  },
  'Simplification': {
    difficulty: 'EASY',
    estimatedMinutes: 25,
    summary: 'Execute rapid mental simplification via VBODMAS, algebraic factoring identities, surds, and nested fractions.',
    introduction: 'Simplification questions measure speed and algebraic pattern recognition under tight time limits. Recognizing hidden identities turns 60-second arithmetic into 5-second cancellations.',
    prerequisites: ['Order of operations (BODMAS)', 'Basic squares, cubes, and square roots'],
    conceptExplanation: 'Always honor VBODMAS (Vinculum, Brackets, Of, Division, Multiplication, Addition, Subtraction) from left to right within equal-precedence pairs. When large decimals or cubes appear, map them to algebraic identities like a² - b², a³ ± b³, or (a ± b)² before touching arithmetic.',
    subtopics: [
      { title: 'VBODMAS Precedence', summary: 'Strict sequencing of vinculum, parentheses, of, division, and multiplication.' },
      { title: 'Difference of Squares & Cubes', summary: 'Canceling a²-b² and a³±b³ expressions instantaneously.' },
      { title: 'Indices & Fractional Exponents', summary: 'Equating bases using a^m · a^n = a^(m+n).' },
      { title: 'Nested Surds & Continued Fractions', summary: 'Inside-out evaluation of nested radicals and fractions.' },
      { title: 'Reciprocal Identities (x ± 1/x)', summary: 'Computing x² + 1/x² and x³ + 1/x³ without solving for x.' },
    ],
    formulas: [
      { title: 'Difference of Cubes', expression: 'a³ - b³ = (a - b)(a² + ab + b²)', usageNotes: 'Frequently paired with denominator (a² + ab + b²) so the answer is simply a - b.' },
      { title: 'Reciprocal Square & Cube', expression: 'x² + 1/x² = (x + 1/x)² - 2; x³ + 1/x³ = (x + 1/x)³ - 3(x + 1/x)', usageNotes: 'Avoids quadratic radicals completely.' },
    ],
    shortcuts: [
      'Memorize squares up to 30 and cubes up to 15 to solve nested surds on sight.',
      'In decimal identity questions, replace repeating decimals with variables a and b.',
    ],
    commonMistakes: [
      'Evaluating addition before multiplication or evaluating "of" after division.',
      'Forgetting the -2 or +2 constant in (x ± 1/x)² expansions.',
    ],
    revisionRecommendations: 'Practice 5 reciprocal identity problems and 5 nested continued-fraction reductions.',
    examples: [
      {
        title: 'Nested Radical Evaluation',
        problemStatement: 'Evaluate √(5 + √(11 + √(19 + √(29 + √49)))).',
        solutionSteps: [
          'Innermost root: √49 = 7.',
          'Next: √(29 + 7) = √36 = 6.',
          'Next: √(19 + 6) = √25 = 5.',
          'Next: √(11 + 5) = √16 = 4.',
          'Outermost: √(5 + 4) = √9 = 3.',
        ],
        finalAnswer: '3',
        difficulty: 'HARD',
      },
      {
        title: 'Algebraic Cube Cancellation',
        problemStatement: 'Simplify (0.8³ + 0.2³) / (0.8² - 0.8×0.2 + 0.2²).',
        solutionSteps: [
          'Let a = 0.8 and b = 0.2.',
          'Apply a³ + b³ = (a + b)(a² - ab + b²).',
          'Cancel (a² - ab + b²), leaving a + b = 0.8 + 0.2 = 1.',
        ],
        finalAnswer: '1',
        difficulty: 'MEDIUM',
      },
    ],
    questions: buildSimplificationQuestions(),
  },
  'Divisibility Rules': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Apply divisibility tests for 2–11 and composite divisors (12, 18, 24, 36, 72, 88, 99) to solve missing-digit equations.',
    introduction: 'Missing-digit divisibility questions are among the highest-yield topics in campus tests because composite divisors decompose cleanly into coprime factor rules.',
    prerequisites: ['Coprime numbers (GCD = 1)', 'Place value and digit sums'],
    conceptExplanation: 'A number is divisible by a composite divisor M if and only if it is divisible by every pairwise coprime factor of M. For example, divisibility by 72 requires divisibility by both 8 (last 3 digits) and 9 (digit sum), allowing you to isolate variables one at a time.',
    subtopics: [
      { title: 'Power-of-2 Rules (2, 4, 8, 16)', summary: 'Checking the trailing 1, 2, 3, or 4 digits.' },
      { title: 'Digit-Sum Rules (3 and 9)', summary: 'Casting out 9s for rapid remainder and digit checks.' },
      { title: 'Alternating Sum Rule (11)', summary: 'Difference of odd-position and even-position digit sums mod 11.' },
      { title: 'Composite Factorization (12, 18, 24, 36)', summary: 'Splitting into coprime factors like (4,3), (2,9), (8,3), (4,9).' },
      { title: 'Two-Variable Tests (72, 88, 99)', summary: 'Fixing y from trailing digits before solving x via 9 or 11.' },
    ],
    formulas: [
      { title: 'Coprime Composite Rule', expression: 'Divisible by (a × b) ⇔ Divisible by a AND b (when gcd(a,b) = 1)', usageNotes: 'Never split 24 into 4×6 because gcd(4,6) = 2 ≠ 1; always use 8×3.' },
      { title: 'Divisibility by 11', expression: '(Sum of odd-place digits) - (Sum of even-place digits) ≡ 0 (mod 11)', usageNotes: 'Includes 0, 11, -11, 22, etc.' },
    ],
    shortcuts: [
      'In 72 or 88 puzzles, always solve the last digit y first using the divisibility-by-8 rule.',
      'Cast out multiples of 9 as you sum digits to avoid mental addition errors.',
    ],
    commonMistakes: [
      'Factoring 12 as 2×6 or 24 as 4×6 instead of coprime pairs (4,3) and (8,3).',
      'Forgetting that 0 is a valid alternating sum difference when testing divisibility by 11.',
    ],
    revisionRecommendations: 'Solve 5 two-variable mod-72 and mod-88 puzzles while locking y first.',
    examples: [
      {
        title: 'Composite Divisibility by 36',
        problemStatement: 'Find the smallest digit x so that 7x32 is divisible by 36.',
        solutionSteps: [
          '36 = 4 × 9 (coprime).',
          'Check 4: last two digits are 32, which is divisible by 4 regardless of x.',
          'Check 9: 7 + x + 3 + 2 = 12 + x. Next multiple of 9 is 18 -> x = 6.',
        ],
        finalAnswer: 'x = 6',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Two-Variable Divisibility by 72',
        problemStatement: 'If 7x4y2 is divisible by 72, find the maximum value of x + y.',
        solutionSteps: [
          '72 = 8 × 9. Last 3 digits 4y2 must be divisible by 8 -> y = 3 (432) or y = 7 (472).',
          'If y = 7: digit sum = 7+x+4+7+2 = 20+x -> x = 7 gives 27 -> x+y = 14.',
          'If y = 3: digit sum = 16+x -> x = 2 gives 18 -> x+y = 5. Maximum is 14.',
        ],
        finalAnswer: '14',
        difficulty: 'HARD',
      },
    ],
    questions: buildDivisibilityQuestions(),
  },
  'Percentages': {
    difficulty: 'EASY',
    estimatedMinutes: 35,
    summary: 'Convert fractions and percentages, solve successive changes, expenditure invariance, population shifts, elections, and passing marks.',
    introduction: 'Percentages underpin Profit & Loss, Simple/Compound Interest, and Data Interpretation. Mastering fraction equivalents and successive multipliers cuts calculation time in half.',
    prerequisites: ['Fractions and decimals', 'Basic linear equations'],
    conceptExplanation: 'A percentage expresses a ratio per 100. Percentage change is always measured against the original baseline: (New - Old) / Old × 100. Successive percentage changes multiply scaling factors (1 + a/100)(1 + b/100), not simple additions.',
    subtopics: [
      { title: 'Fraction to Percentage & Reverse', summary: 'Instant lookup of 1/2 through 1/16 equivalents.' },
      { title: 'Percentage Increase & Decrease', summary: 'Correct baseline identification in comparison word problems.' },
      { title: 'Successive Percentage Change', summary: 'Applying a + b + ab/100 and multiplier chains.' },
      { title: 'Expenditure & Consumption Invariance', summary: 'Balancing P × Q = Constant when price rises or falls.' },
      { title: 'Population Growth & Depreciation', summary: 'Multi-year compound growth and shrinkage models.' },
      { title: 'Election Votes & Passing Marks', summary: 'Translating vote margins and mark gaps into 100% totals.' },
    ],
    formulas: [
      { title: 'Successive % Change', expression: 'Net % = a + b + (ab / 100)', usageNotes: 'Use negative signs for decreases or discounts.' },
      { title: 'Constant Expenditure Rule', expression: 'Consumption Reduction % = [r / (100 + r)] × 100', usageNotes: 'Applies when price increases by r% and spend stays fixed.' },
    ],
    shortcuts: [
      'Memorize 1/6 = 16.67%, 1/7 = 14.28%, 1/8 = 12.5%, 1/9 = 11.11%, 1/11 = 9.09%, 3/8 = 37.5%.',
      'If A is 25% more than B (1/4), B is 1/(4+1) = 20% less than A.',
    ],
    commonMistakes: [
      'Using the new value as the denominator instead of the original baseline.',
      'Adding +20% and -20% to get 0% instead of -4% net change.',
    ],
    revisionRecommendations: 'Memorize fraction-to-% equivalents up to 1/16 and practice election/passing-mark equations.',
    examples: [
      {
        title: 'Constant Expenditure Calculation',
        problemStatement: 'If fuel prices increase by 25%, by what % must usage fall to keep monthly spend unchanged?',
        solutionSteps: [
          'Original price = 100, usage = 100 -> Spend = 10,000.',
          'New price = 125 -> New usage = 10,000 / 125 = 80.',
          'Reduction = 100 - 80 = 20%.',
        ],
        finalAnswer: '20%',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Passing Threshold Equation',
        problemStatement: 'A student scores 30% and fails by 20 marks; another scores 45% and exceeds passing marks by 40. Find passing marks.',
        solutionSteps: [
          'Difference in percentages = 45% - 30% = 15%.',
          'Difference in marks = 40 - (-20) = 60 marks.',
          '15% of Max = 60 => Max = 400. Passing marks = 30% of 400 + 20 = 140.',
        ],
        finalAnswer: '140 marks',
        difficulty: 'HARD',
      },
    ],
    questions: buildPercentagesQuestions(),
  },
};
