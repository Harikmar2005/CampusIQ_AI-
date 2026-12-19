import {
  formatFraction,
  makeMcq,
  nCr,
  nPr,
  round2,
  type CurriculumQuestionSeed,
  type TopicCurriculumContent,
} from './types.ts';

function buildClocksQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): exact hour angles & simple half-hour angles
  const easyTimes = [
    { h: 2, m: 0, ang: 60 },
    { h: 4, m: 0, ang: 120 },
    { h: 5, m: 0, ang: 150 },
    { h: 3, m: 30, ang: 75 },
    { h: 4, m: 20, ang: 10 },
    { h: 5, m: 10, ang: 95 },
    { h: 6, m: 30, ang: 15 },
    { h: 7, m: 20, ang: 100 },
    { h: 8, m: 20, ang: 130 },
    { h: 9, m: 30, ang: 105 },
  ];
  easyTimes.forEach((t, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Angle Between Clock Hands',
        `What is the smaller angle between the hour and minute hands of a clock at ${t.h}:${t.m.toString().padStart(2, '0')}?`,
        `${t.ang}°`,
        [`${t.ang + 15}°`, `${t.ang === 10 ? 5 : Math.abs(t.ang - 10)}°`, `${t.ang + 30}°`],
        `Angle = |30×${t.h} - 5.5×${t.m}| = |${30 * t.h} - ${5.5 * t.m}| = ${t.ang}°.`,
        idx,
      ),
    );
  });

  // MEDIUM (10): reflex angles, mirror time, overlap/straight frequency
  const mirrorTimes = [
    { h: 3, m: 25, mh: 8, mm: 35 },
    { h: 4, m: 15, mh: 7, mm: 45 },
    { h: 8, m: 40, mh: 3, mm: 20 },
    { h: 10, m: 10, mh: 1, mm: 50 },
    { h: 5, m: 50, mh: 6, mm: 10 },
  ];
  mirrorTimes.forEach((mt, idx) => {
    const mirrorStr = `${mt.mh}:${mt.mm.toString().padStart(2, '0')}`;
    const timeStr = `${mt.h}:${mt.m.toString().padStart(2, '0')}`;
    qs.push(
      makeMcq(
        'MEDIUM',
        'Mirror Image Clock Time',
        `A clock viewed in a vertical plane mirror shows ${timeStr}. What is the actual time?`,
        mirrorStr,
        [`${mt.mh}:${(mt.mm + 10) % 60}`, `${(mt.mh + 1) % 12 || 12}:${mt.mm.toString().padStart(2, '0')}`, `${12 - mt.h}:${mt.m.toString().padStart(2, '0')}`],
        `Subtract ${timeStr} from 11:60 -> 11:${60} - ${timeStr} = ${mirrorStr}.`,
        idx,
      ),
    );
  });

  const reflexCases = [
    { h: 10, m: 25, reflex: 197.5 }, // |300 - 137.5| = 162.5 -> reflex = 360 - 162.5 = 197.5
    { h: 9, m: 15, reflex: 187.5 },  // |270 - 82.5| = 187.5 (> 180, already reflex)
    { h: 8, m: 10, reflex: 185 },    // |240 - 55| = 185 -> reflex is 185!
    { h: 11, m: 20, reflex: 220 },   // |330 - 110| = 220 -> reflex is 220!
    { h: 2, m: 50, reflex: 215 },    // |60 - 275| = 215 -> reflex is 215!
  ];
  reflexCases.forEach((rc, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Reflex Angle Computation',
        `Find the reflex angle (> 180°) between the hands of a clock at ${rc.h}:${rc.m.toString().padStart(2, '0')}.`,
        `${rc.reflex}°`,
        [`${360 - rc.reflex}°`, `${360 - rc.reflex === rc.reflex - 15 ? rc.reflex - 25 : rc.reflex - 15}°`, `${rc.reflex + 10}°`],
        `Compute raw angle |30H - 5.5M| and take the value >= 180° (or 360° - acute) = ${rc.reflex}°.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): exact coincidence minutes & faulty clock gain/loss
  const coincideHours = [
    { h: 2, ans: '2:10 10/11', mins: '10 10/11' },
    { h: 3, ans: '3:16 4/11', mins: '16 4/11' },
    { h: 4, ans: '4:21 9/11', mins: '21 9/11' },
    { h: 5, ans: '5:27 3/11', mins: '27 3/11' },
    { h: 7, ans: '7:38 2/11', mins: '38 2/11' },
  ];
  coincideHours.forEach((ch, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Hand Coincidence Timing',
        `At what time between ${ch.h} o'clock and ${ch.h + 1} o'clock do the minute and hour hands coincide (overlap)?`,
        `${ch.mins} mins past ${ch.h}`,
        [`${ch.h * 5} mins past ${ch.h}`, `${ch.h * 5 + 2} mins past ${ch.h}`, `${ch.h * 5 + 4} 1/11 mins past ${ch.h}`],
        `Coincidence occurs when 5.5m = 30×${ch.h} -> m = ${60 * ch.h}/11 = ${ch.mins} mins past ${ch.h}.`,
        idx,
      ),
    );
  });

  const faultyCases = [
    { fastMinPerH: 2, hours: 10, trueTime: '6:00 PM', shown: '6:20 PM' },
    { slowMinPerH: 3, hours: 8, trueTime: '4:00 PM', shown: '3:36 PM' },
    { fastMinPerH: 4, hours: 6, trueTime: '3:00 PM', shown: '3:24 PM' },
    { slowMinPerH: 2, hours: 12, trueTime: '8:00 PM', shown: '7:36 PM' },
    { fastMinPerH: 5, hours: 9, trueTime: '5:00 PM', shown: '5:45 PM' },
  ];
  faultyCases.forEach((fc, idx) => {
    const rate = 'fastMinPerH' in fc ? `gains ${fc.fastMinPerH} mins per hour` : `loses ${fc.slowMinPerH} mins per hour`;
    qs.push(
      makeMcq(
        'HARD',
        'Faulty Clock Drift',
        `A clock is set correctly at 8:00 AM, but it ${rate}. What time does this faulty clock display when the true elapsed time is ${fc.hours} hours (at ${fc.trueTime})?`,
        fc.shown,
        [`${fc.trueTime}`, `12:00 PM`, `7:15 PM`],
        `Over ${fc.hours} true hours, drift accumulates proportionally to ${fc.shown}.`,
        idx + 5,
      ),
    );
  });

  return qs;
}

function buildCalendarsQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  // EASY (10): day shift after N days & leap year identification
  const shiftDays = [
    { start: 'Monday', add: 45 },
    { start: 'Wednesday', add: 60 },
    { start: 'Friday', add: 100 },
    { start: 'Sunday', add: 75 },
    { start: 'Thursday', add: 52 },
  ];
  shiftDays.forEach((sd, idx) => {
    const sIdx = days.indexOf(sd.start);
    const ans = days[(sIdx + (sd.add % 7)) % 7];
    const alts = days.filter((d) => d !== ans);
    qs.push(
      makeMcq(
        'EASY',
        'Odd Days Modulo 7',
        `If today is ${sd.start}, what day of the week will it be after ${sd.add} days?`,
        ans,
        [alts[0], alts[2], alts[4]],
        `${sd.add} mod 7 = ${sd.add % 7} odd days. Moving ${sd.add % 7} days from ${sd.start} lands on ${ans}.`,
        idx,
      ),
    );
  });

  const leapSets = [
    { leap: 2024, non: [1900, 2100, 2022] },
    { leap: 2000, non: [1800, 1900, 2019] },
    { leap: 1600, non: [1700, 1800, 2023] },
    { leap: 2016, non: [1900, 2018, 2021] },
    { leap: 2400, non: [2100, 2200, 2300] },
  ];
  leapSets.forEach((ls, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Century & Leap Year Rules',
        `Set ${idx + 1}: Which of the following years is a leap year?`,
        `${ls.leap}`,
        [`${ls.non[0]}`, `${ls.non[1]}`, `${ls.non[2]}`],
        `Non-century years must be divisible by 4, while century years must be divisible by 400 -> ${ls.leap} is a leap year.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): exact date-to-date year jumps & century odd days
  const sameDateJumps = [
    { y1: 2021, d1: 'Monday', y2: 2022, ans: 'Tuesday' },
    { y1: 2023, d1: 'Sunday', y2: 2024, dMonth: 'March 10', ans: 'Tuesday' },
    { y1: 2019, d1: 'Friday', y2: 2021, ans: 'Sunday' }, // wait: 2020 is leap -> +1 +2 = +3 -> Monday! Let's compute strictly!
  ];
  void sameDateJumps;
  const exactYearJumps = [
    { date: 'March 15', y1: 2021, d1: 'Monday', y2: 2023, odd: 2 },
    { date: 'June 10', y1: 2023, d1: 'Saturday', y2: 2025, odd: 3 }, // crosses Feb 29, 2024 -> 1+2 = 3
    { date: 'January 20', y1: 2024, d1: 'Saturday', y2: 2025, odd: 2 }, // crosses Feb 29, 2024 -> +2
    { date: 'April 5', y1: 2024, d1: 'Friday', y2: 2026, odd: 2 }, // Apr 2024 to Apr 2026 skips Feb 2024 -> +1+1 = 2
    { date: 'October 2', y1: 2019, d1: 'Wednesday', y2: 2021, odd: 3 }, // crosses Feb 29, 2020 -> +2+1 = 3
  ];
  exactYearJumps.forEach((ej, idx) => {
    const ans = days[(days.indexOf(ej.d1) + ej.odd) % 7];
    const alts = days.filter((d) => d !== ans);
    qs.push(
      makeMcq(
        'MEDIUM',
        'Multi-Year Date Transitions',
        `If ${ej.date}, ${ej.y1} was a ${ej.d1}, what day of the week was ${ej.date}, ${ej.y2}?`,
        ans,
        [alts[1], alts[3], alts[5]],
        `Count 1 odd day per ordinary year and 2 odd days whenever February 29 is crossed (${ej.odd} odd days total) -> ${ans}.`,
        idx,
      ),
    );
  });

  const calendarFacts = [
    { q: 'How many odd days are contained in 100 ordinary+leap years (one century)?', a: '5 odd days', d: ['4 odd days', '6 odd days', '3 odd days'], exp: '100 years have 76 ordinary + 24 leap years = 76 + 48 = 124 odd days ≡ 5 (mod 7).' },
    { q: 'How many odd days are contained in 200 years?', a: '3 odd days', d: ['2 odd days', '5 odd days', '1 odd day'], exp: '5 × 2 = 10 ≡ 3 (mod 7).' },
    { q: 'How many odd days are contained in 300 years?', a: '1 odd day', d: ['3 odd days', '5 odd days', '2 odd days'], exp: '5 × 3 = 15 ≡ 1 (mod 7).' },
    { q: 'How many odd days are contained in 400 years?', a: '0 odd days', d: ['1 odd day', '5 odd days', '4 odd days'], exp: '5×4 + 1 (400th leap year) = 21 ≡ 0 (mod 7).' },
    { q: 'In a non-leap year, which two months always start on the exact same day of the week?', a: 'January and October', d: ['January and July', 'March and December', 'April and August'], exp: 'Jan(3)+Feb(0)+Mar(3)+Apr(2)+May(3)+Jun(2)+Jul(3)+Aug(3)+Sep(2) = 21 ≡ 0 (mod 7).' },
  ];
  calendarFacts.forEach((cf, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Century Odd-Day Cycles',
        cf.q,
        cf.a,
        cf.d as [string, string, string],
        cf.exp,
        idx + 5,
      ),
    );
  });

  // HARD (10): exact historical date day-of-week & calendar repetition years
  const repeatYears = [
    { yr: 2023, ans: '2034', exp: 'Ordinary year just before a leap year (2024) repeats after +11 years -> 2034.' },
    { yr: 2024, ans: '2052', exp: 'A leap year calendar repeats identically only after +28 years -> 2052.' },
    { yr: 2025, ans: '2031', exp: 'Year immediately after a leap year (leap+1) repeats after +6 years -> 2031.' },
    { yr: 2019, ans: '2030', exp: '2019 is leap+3, so its calendar repeats after +11 years -> 2030.' },
    { yr: 2017, ans: '2023', exp: '2017 is leap+1 (after 2016), so its calendar repeats after +6 years -> 2023.' },
  ];
  repeatYears.forEach((ry, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Calendar Repetition Rules',
        `The entire annual calendar of year ${ry.yr} will match identically with which upcoming year?`,
        ry.ans,
        [`${ry.yr + 5}`, `${ry.yr + 12}`, `${ry.yr + 7}`],
        ry.exp,
        idx,
      ),
    );
  });

  const exactDates = [
    { label: 'August 15, 1947', ans: 'Friday', exp: '1900 yrs (1) + 46 yrs (11 leap + 35 ord = 57≡1) + 1947 Jan..Aug15 (3+0+3+2+3+2+3+15=31≡3) -> 1+1+3=5 = Friday.' },
    { label: 'January 26, 1950', ans: 'Thursday', exp: '1900(1) + 49 yrs(12 leap+37 ord=61≡5) + 26(≡5) -> 11≡4 = Thursday.' },
    { label: 'March 1, 2020', ans: 'Sunday', exp: '2000(0) + 19 yrs(4 leap+15 ord=23≡2) + Jan(3)+Feb2020(1)+Mar1(1) = 7≡0 = Sunday.' },
    { label: 'January 1, 2001', ans: 'Monday', exp: '2000 completed years = 0 odd days; Jan 1 gives 1 odd day = Monday.' },
    { label: 'December 31, 2000', ans: 'Sunday', exp: '2000 years = 0 odd days -> Sunday.' },
  ];
  exactDates.forEach((ed, idx) => {
    const alts = days.filter((d) => d !== ed.ans);
    qs.push(
      makeMcq(
        'HARD',
        'Exact Calendar Anchor Computation',
        `What day of the week fell on ${ed.label}?`,
        ed.ans,
        [alts[0], alts[2], alts[4]],
        ed.exp,
        idx + 5,
      ),
    );
  });

  return qs;
}

function buildPncQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): nPr, nCr, distinct letter arrangements
  const combPairs = [
    { n: 6, r: 2 },
    { n: 7, r: 3 },
    { n: 8, r: 2 },
    { n: 9, r: 3 },
    { n: 10, r: 2 },
  ];
  combPairs.forEach((cp, idx) => {
    const val = nCr(cp.n, cp.r);
    qs.push(
      makeMcq(
        'EASY',
        'Basic Combinations (nCr)',
        `In how many ways can a committee of ${cp.r} students be selected from a batch of ${cp.n} students?`,
        `${val}`,
        [`${nPr(cp.n, cp.r)}`, `${val - 3}`, `${val + 5}`],
        `Order does not matter: C(${cp.n}, ${cp.r}) = ${val}.`,
        idx,
      ),
    );
  });

  const wordPerms = [
    { word: 'CODE', ans: 24 },
    { word: 'TABLE', ans: 120 },
    { word: 'STACK', ans: 120 },
    { word: 'QUERY', ans: 120 },
    { word: 'APPLE', ans: 60 },
  ];
  wordPerms.forEach((wp, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Linear Word Permutations',
        `How many distinct words (with or without meaning) can be formed using all the letters of "${wp.word}"?`,
        `${wp.ans}`,
        [`${wp.ans / 2}`, `${wp.ans + 24}`, `${wp.word.length * 10}`],
        `"${wp.word}" has ${wp.word.length} letters${wp.word === 'APPLE' ? ' with P repeated twice (5!/2! = 60)' : ` all distinct (${wp.word.length}! = ${wp.ans})`}.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): repeated-letter words, vowels together, committee with >= constraint
  const vowelWords = [
    { word: 'DETAIL', vowels: 'E,A,I (3)', cons: 'D,T,L (3)', ans: 144 }, // 4! * 3! = 144
    { word: 'ORACLE', vowels: 'O,A,E (3)', cons: 'R,C,L (3)', ans: 144 },
    { word: 'MATRIX', vowels: 'A,I (2)', cons: 'M,T,R,X (4)', ans: 240 }, // 5! * 2! = 240
    { word: 'BINARY', vowels: 'I,A (2)', cons: 'B,N,R,Y (4)', ans: 240 },
    { word: 'VECTOR', vowels: 'E,O (2)', cons: 'V,C,T,R (4)', ans: 240 },
  ];
  vowelWords.forEach((vw, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Grouping Constraint (Vowels Together)',
        `In how many ways can the letters of "${vw.word}" be arranged so that all vowels always stay together?`,
        `${vw.ans}`,
        [`${vw.ans * 2}`, `${vw.ans / 2}`, `720`],
        `Treat vowels ${vw.vowels} as 1 block with consonants ${vw.cons} -> ${vw.ans} arrangements.`,
        idx,
      ),
    );
  });

  const committeeCases = [
    { men: 5, women: 4, total: 4, exactW: 2, ans: nCr(4, 2) * nCr(5, 2) },
    { men: 6, women: 4, total: 4, exactW: 2, ans: nCr(4, 2) * nCr(6, 2) },
    { men: 5, women: 5, total: 4, exactW: 3, ans: nCr(5, 3) * nCr(5, 1) },
    { men: 7, women: 3, total: 3, exactW: 1, ans: nCr(3, 1) * nCr(7, 2) },
    { men: 4, women: 6, total: 4, exactW: 2, ans: nCr(6, 2) * nCr(4, 2) },
  ];
  committeeCases.forEach((cc, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Constrained Committee Selection',
        `From ${cc.men} men and ${cc.women} women, a ${cc.total}-member panel must contain exactly ${cc.exactW} women. How many panels are possible?`,
        `${cc.ans}`,
        [`${cc.ans - 10}`, `${cc.ans + 15}`, `${nCr(cc.men + cc.women, cc.total)}`],
        `C(${cc.women}, ${cc.exactW}) × C(${cc.men}, ${cc.total - cc.exactW}) = ${cc.ans}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): circular arrangements, Stars & Bars, at least 1, digits without 0 leading
  const circular = [
    { n: 5, ans: 24 },
    { n: 6, ans: 120 },
    { n: 7, ans: 720 },
  ];
  circular.forEach((c, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Circular Permutations',
        `In how many distinct ways can ${c.n} team leads sit around a circular conference table?`,
        `${c.ans}`,
        [`${c.ans * c.n}`, `${c.ans / 2}`, `${c.ans + 24}`],
        `Circular permutation of ${c.n} distinct people is (${c.n} - 1)! = ${c.ans}.`,
        idx,
      ),
    );
  });

  const hardMix = [
    {
      sub: 'Stars and Bars Distribution',
      q: 'How many non-negative integer solutions exist for x + y + z = 7?',
      a: `${nCr(7 + 3 - 1, 3 - 1)}`, // C(9,2)=36
      d: ['28', '45', '21'] as [string, string, string],
      exp: 'Stars and Bars: C(n + k - 1, k - 1) = C(9, 2) = 36.',
    },
    {
      sub: 'Positive Integer Partitions',
      q: 'How many positive integer solutions (x, y, z >= 1) satisfy x + y + z = 8?',
      a: `${nCr(8 - 1, 3 - 1)}`, // C(7,2)=21
      d: ['36', '28', '15'] as [string, string, string],
      exp: 'Give 1 to each variable first -> C(8 - 1, 3 - 1) = C(7, 2) = 21.',
    },
    {
      sub: 'At-Least Committee Selection',
      q: 'From 5 engineers and 4 designers, how many 4-member teams have at least 1 designer?',
      a: `${nCr(9, 4) - nCr(5, 4)}`, // 126 - 5 = 121
      d: ['126', '116', '120'] as [string, string, string],
      exp: 'Total teams C(9,4)=126 minus all-engineer teams C(5,4)=5 gives 121.',
    },
    {
      sub: 'Digit Formation Without Repetition',
      q: 'How many 4-digit even numbers can be formed using digits {1, 2, 3, 4, 5} without repetition?',
      a: '48', // unit digit in {2,4} (2 choices) × 4×3×2 = 48
      d: ['24', '60', '120'] as [string, string, string],
      exp: 'Last digit has 2 choices (2 or 4); remaining 3 places = 4×3×2 = 24 -> 2×24 = 48.',
    },
    {
      sub: 'Diagonal Count in Polygons',
      q: 'How many diagonals does a convex 10-sided polygon (decagon) have?',
      a: '35', // 10*7/2 = 35
      d: ['45', '40', '30'] as [string, string, string],
      exp: 'n(n - 3)/2 = 10×7/2 = 35 diagonals.',
    },
    {
      sub: 'Word Arrangements with Repeated Letters',
      q: 'How many distinct permutations can be made from the letters of "ASSESS"?',
      a: '30', // 6! / (4! * 1! * 1!) = 720 / 24 = 30
      d: ['60', '120', '15'] as [string, string, string],
      exp: '6 letters with S repeated 4 times: 6!/4! = 720/24 = 30.',
    },
    {
      sub: 'Handshake Counting',
      q: 'Every guest at a summit shakes hands once with every other guest. If 66 handshakes occurred, how many guests attended?',
      a: '12', // 12*11/2 = 66
      d: ['11', '13', '14'] as [string, string, string],
      exp: 'n(n - 1)/2 = 66 => n(n - 1) = 132 => n = 12.',
    },
  ];
  hardMix.forEach((hm, idx) => {
    qs.push(makeMcq('HARD', hm.sub, hm.q, hm.a, hm.d, hm.exp, idx + 3));
  });

  return qs;
}

function buildProbabilityQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): dice sums, single card draws, coin tosses
  const diceSums = [
    { sum: 7, fav: 6 },
    { sum: 8, fav: 5 },
    { sum: 9, fav: 4 },
    { sum: 10, fav: 3 },
    { sum: 11, fav: 2 },
  ];
  diceSums.forEach((ds, idx) => {
    const ans = formatFraction(ds.fav, 36);
    const pool = [formatFraction(ds.fav + 1, 36), formatFraction(ds.fav - 1 || 7, 36), '1/4', '5/36', '11/36', '1/3'];
    const alts = Array.from(new Set(pool.filter((x) => x !== ans)));
    qs.push(
      makeMcq(
        'EASY',
        'Two-Dice Sample Space',
        `Two fair six-sided dice are rolled together. What is the probability of obtaining a sum of ${ds.sum}?`,
        ans,
        [alts[0], alts[1], alts[2]],
        `There are ${ds.fav} favorable pairs out of 36 total outcomes -> ${ans}.`,
        idx,
      ),
    );
  });

  const easyCards = [
    { q: 'One card is drawn from a standard 52-card deck. Probability it is a King?', a: '1/13', d: ['1/52', '1/26', '4/13'], exp: '4 Kings / 52 cards = 1/13.' },
    { q: 'One card is drawn from a 52-card deck. Probability it is a red Queen?', a: '1/26', d: ['1/13', '1/52', '1/4'], exp: '2 red Queens / 52 = 1/26.' },
    { q: 'Three fair coins are tossed simultaneously. Probability of getting all heads?', a: '1/8', d: ['1/4', '3/8', '1/6'], exp: '(1/2)^3 = 1/8.' },
    { q: 'Three fair coins are tossed. Probability of getting exactly two heads?', a: '3/8', d: ['1/2', '1/4', '5/8'], exp: 'C(3,2)/8 = 3/8.' },
    { q: 'A bag contains 3 green and 7 yellow balls. One ball is drawn at random. Probability it is green?', a: '3/10', d: ['7/10', '3/7', '1/3'], exp: '3 / (3 + 7) = 3/10.' },
  ];
  easyCards.forEach((ec, idx) => {
    qs.push(makeMcq('EASY', 'Classical Sample Space', ec.q, ec.a, ec.d as [string, string, string], ec.exp, idx + 5));
  });

  // MEDIUM (10): without replacement draws & complement "at least one"
  const noRep = [
    { r: 4, b: 6, fav: 4 * 3, tot: 10 * 9, desc: 'both red' },
    { r: 5, b: 5, fav: 5 * 4, tot: 10 * 9, desc: 'both red' },
    { r: 3, b: 7, fav: 3 * 2, tot: 10 * 9, desc: 'both red' },
    { r: 6, b: 4, fav: 6 * 5, tot: 10 * 9, desc: 'both red' },
    { r: 4, b: 8, fav: 4 * 3, tot: 12 * 11, desc: 'both red' },
  ];
  noRep.forEach((nr, idx) => {
    const ans = formatFraction(nr.fav, nr.tot);
    qs.push(
      makeMcq(
        'MEDIUM',
        'Drawing Without Replacement',
        `A box has ${nr.r} red and ${nr.b} blue balls. Two balls are drawn sequentially without replacement. What is the probability that both are red?`,
        ans,
        [formatFraction(nr.r * nr.r, (nr.r + nr.b) * (nr.r + nr.b)), formatFraction(nr.fav + 4, nr.tot), '1/2'],
        `P = (${nr.r}/${nr.r + nr.b}) × (${nr.r - 1}/${nr.r + nr.b - 1}) = ${ans}.`,
        idx,
      ),
    );
  });

  const oneEach = [
    { r: 4, b: 6, ans: '8/15' },  // C(4,1)*C(6,1)/C(10,2) = 24/45 = 8/15
    { r: 5, b: 5, ans: '5/9' },   // 25/45 = 5/9
    { r: 3, b: 7, ans: '7/15' },  // 21/45 = 7/15
    { r: 6, b: 3, ans: '1/2' },   // 18/36 = 1/2
    { r: 5, b: 4, ans: '5/9' },   // 20/36 = 5/9
  ];
  oneEach.forEach((oe, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Hypergeometric Pair Selection',
        `A bag holds ${oe.r} white and ${oe.b} black marbles. Two marbles are drawn at random. Find the probability of drawing one of each color.`,
        oe.ans,
        ['1/3', '2/5', '7/18'],
        `P = C(${oe.r},1)×C(${oe.b},1) / C(${oe.r + oe.b},2) = ${oe.ans}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): independent events (at least one), Bayes' theorem, conditional probability
  const hardProb = [
    {
      sub: 'Complement Rule (At Least One)',
      q: 'A candidate applies to 3 firms independently with selection probabilities 1/3, 1/4, and 1/5. Find the probability of getting at least one offer.',
      a: '3/5',
      d: ['2/5', '47/60', '1/2'] as [string, string, string],
      exp: 'P(none) = (2/3)×(3/4)×(4/5) = 2/5. Therefore P(at least one) = 1 - 2/5 = 3/5.',
    },
    {
      sub: 'Complement Rule (At Least One)',
      q: 'A problem is given to three students whose individual probabilities of solving it are 1/2, 1/3, and 1/4. What is the probability the problem is solved?',
      a: '3/4',
      d: ['1/4', '13/24', '2/3'] as [string, string, string],
      exp: 'P(none solves) = (1/2)×(2/3)×(3/4) = 1/4 -> P(solved) = 1 - 1/4 = 3/4.',
    },
    {
      sub: 'Independent Target Hit',
      q: 'Two servers have independent uptime probabilities 0.9 and 0.8. What is the probability that at least one server stays online?',
      a: '0.98',
      d: ['0.72', '0.85', '0.92'] as [string, string, string],
      exp: 'P(both fail) = 0.1 × 0.2 = 0.02 -> P(at least one online) = 1 - 0.02 = 0.98.',
    },
    {
      sub: 'Conditional Probability',
      q: 'Two dice are rolled and their sum is observed to be 8. What is the conditional probability that one die shows 4?',
      a: '1/5',
      d: ['1/6', '2/5', '1/36'] as [string, string, string],
      exp: 'Sum=8 pairs: (2,6),(3,5),(4,4),(5,3),(6,2) = 5 outcomes; only (4,4) shows 4 -> 1/5.',
    },
    {
      sub: 'Bayes Theorem',
      q: 'Box I has 3 red, 2 blue balls; Box II has 1 red, 4 blue balls. A box is picked fairly and a red ball is drawn. Probability it came from Box I?',
      a: '3/4',
      d: ['1/2', '3/5', '2/3'] as [string, string, string],
      exp: 'P(Box I | Red) = (0.5×3/5) / (0.5×3/5 + 0.5×1/5) = 3 / (3 + 1) = 3/4.',
    },
    {
      sub: 'Bayes Theorem',
      q: 'Machine A makes 60% of chips (2% defective) and Machine B makes 40% (3% defective). If a chip is defective, probability it came from Machine A?',
      a: '1/2',
      d: ['3/5', '2/5', '3/4'] as [string, string, string],
      exp: 'P(A|Def) = (0.6×0.02) / (0.6×0.02 + 0.4×0.03) = 0.012 / (0.012 + 0.012) = 1/2.',
    },
    {
      sub: 'Dice Divisibility Probability',
      q: 'Two fair dice are thrown. What is the probability that the product of their face numbers is divisible by 6?',
      a: '5/12',
      d: ['1/3', '7/18', '1/2'] as [string, string, string],
      exp: '15 pairs out of 36 yield a product divisible by 6 (15/36 = 5/12).',
    },
    {
      sub: 'Leap Year Weekday Odds',
      q: 'What is the probability that a randomly selected leap year contains 53 Sundays?',
      a: '2/7',
      d: ['1/7', '3/7', '53/366'] as [string, string, string],
      exp: 'A leap year has 52 weeks + 2 odd days; 2 out of 7 consecutive day pairs include Sunday -> 2/7.',
    },
    {
      sub: 'Ordinary Year Weekday Odds',
      q: 'What is the probability that a non-leap year has 53 Mondays?',
      a: '1/7',
      d: ['2/7', '1/365', '3/7'] as [string, string, string],
      exp: 'An ordinary year has 52 weeks + 1 extra day (1 out of 7 possibilities is Monday) -> 1/7.',
    },
    {
      sub: 'Seating Adjacent Probability',
      q: '5 friends sit randomly in a row. What is the probability that two specific friends A and B sit next to each other?',
      a: '2/5',
      d: ['1/5', '3/5', '1/4'] as [string, string, string],
      exp: 'Favorable = 4! × 2! = 48; Total = 5! = 120 -> 48/120 = 2/5.',
    },
  ];
  hardProb.forEach((hp, idx) => {
    qs.push(makeMcq('HARD', hp.sub, hp.q, hp.a, hp.d, hp.exp, idx));
  });

  return qs;
}

function buildProgressionsQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): nth term & sum of AP
  const apTerms = [
    { a: 5, d: 4, n: 12, ans: 49 },
    { a: 7, d: 3, n: 15, ans: 49 },
    { a: 10, d: 6, n: 11, ans: 70 },
    { a: 3, d: 5, n: 20, ans: 98 },
    { a: 12, d: 7, n: 10, ans: 75 },
  ];
  apTerms.forEach((ap, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'nth Term of an AP',
        `Find the ${ap.n}th term of the arithmetic progression: ${ap.a}, ${ap.a + ap.d}, ${ap.a + 2 * ap.d}, ...`,
        `${ap.ans}`,
        [`${ap.ans - ap.d}`, `${ap.ans + ap.d}`, `${ap.ans + 2}`],
        `T_${ap.n} = ${ap.a} + (${ap.n} - 1)×${ap.d} = ${ap.ans}.`,
        idx,
      ),
    );
  });

  const apSums = [
    { a: 2, d: 2, n: 20, sum: 420 },
    { a: 1, d: 2, n: 15, sum: 225 },
    { a: 5, d: 5, n: 10, sum: 275 },
    { a: 3, d: 3, n: 12, sum: 234 },
    { a: 4, d: 4, n: 10, sum: 220 },
  ];
  apSums.forEach((as, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Sum of First n Terms (AP)',
        `Calculate the sum of the first ${as.n} terms of the AP: ${as.a}, ${as.a + as.d}, ${as.a + 2 * as.d}, ...`,
        `${as.sum}`,
        [`${as.sum - 20}`, `${as.sum + 25}`, `${as.sum + 10}`],
        `S_n = (n/2)[2a + (n-1)d] = (${as.n}/2)[${2 * as.a} + ${(as.n - 1) * as.d}] = ${as.sum}.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): GP terms, infinite GP sum, AM/GM
  const infGps = [
    { a: 12, rStr: '1/2', sum: 24 },
    { a: 18, rStr: '1/3', sum: 27 },
    { a: 24, rStr: '1/4', sum: 32 },
    { a: 10, rStr: '1/5', sum: 12.5 },
    { a: 15, rStr: '2/5', sum: 25 },
  ];
  infGps.forEach((ig, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Infinite Geometric Series',
        `Find the sum to infinity of the geometric progression with first term ${ig.a} and common ratio r = ${ig.rStr}.`,
        `${ig.sum}`,
        [`${ig.sum + 4}`, `${ig.sum - 3}`, `${ig.a * 2 + 2}`],
        `S_∞ = a / (1 - r) = ${ig.a} / (1 - ${ig.rStr}) = ${ig.sum}.`,
        idx,
      ),
    );
  });

  const gpTerms = [
    { a: 3, r: 2, n: 6, ans: 96 },
    { a: 2, r: 3, n: 5, ans: 162 },
    { a: 5, r: 2, n: 6, ans: 160 },
    { a: 4, r: 3, n: 4, ans: 108 },
    { a: 6, r: 2, n: 5, ans: 96 },
  ];
  gpTerms.forEach((gp, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'nth Term of a GP',
        `Find the ${gp.n}th term of the geometric progression: ${gp.a}, ${gp.a * gp.r}, ${gp.a * gp.r * gp.r}, ...`,
        `${gp.ans}`,
        [`${gp.ans * gp.r}`, `${gp.ans / gp.r}`, `${gp.ans + 12}`],
        `T_${gp.n} = ${gp.a} × ${gp.r}^(${gp.n} - 1) = ${gp.ans}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): HP, AM-GM inequality, sum of squares/cubes, bouncing ball, AP-GP systems
  const hardSeq = [
    {
      sub: 'Harmonic Progression (HP)',
      q: 'If the 3rd term of a Harmonic Progression is 1/7 and the 7th term is 1/15, what is the 10th term?',
      a: '1/21',
      d: ['1/19', '1/23', '1/17'] as [string, string, string],
      exp: 'Reciprocal AP has T3 = 7 and T7 = 15 => 4d = 8 => d = 2, a = 3 -> T10 = 3 + 9(2) = 21 -> HP term = 1/21.',
    },
    {
      sub: 'Infinite Geometric Bounce',
      q: 'A ball dropped from 60 m rebounds to 2/3 of its previous height on every bounce. Total vertical distance travelled before coming to rest?',
      a: '300 m',
      d: ['180 m', '240 m', '360 m'] as [string, string, string],
      exp: 'D = h × (1 + r)/(1 - r) = 60 × (5/3)/(1/3) = 300 m.',
    },
    {
      sub: 'Sum of Squares Identity',
      q: 'Evaluate 1² + 2² + 3² + ... + 10².',
      a: '385',
      d: ['330', '405', '355'] as [string, string, string],
      exp: 'n(n+1)(2n+1)/6 = 10×11×21/6 = 385.',
    },
    {
      sub: 'Sum of Cubes Identity',
      q: 'Evaluate 1³ + 2³ + 3³ + ... + 8³.',
      a: '1296',
      d: ['1024', '1440', '1156'] as [string, string, string],
      exp: '[n(n+1)/2]² = (8×9/2)² = 36² = 1296.',
    },
    {
      sub: 'AM-GM Minimum Value',
      q: 'For positive real number x > 0, what is the minimum possible value of x + 16/x?',
      a: '8',
      d: ['4', '16', '10'] as [string, string, string],
      exp: 'By AM >= GM: (x + 16/x)/2 >= √(x · 16/x) = 4 => x + 16/x >= 8.',
    },
    {
      sub: 'Telescoping Partial Fractions',
      q: 'Find the sum: 1/(1×2) + 1/(2×3) + 1/(3×4) + ... + 1/(19×20).',
      a: '19/20',
      d: ['18/19', '20/21', '1/20'] as [string, string, string],
      exp: 'Each term splits as 1/k - 1/(k+1), telescoping to 1 - 1/20 = 19/20.',
    },
    {
      sub: 'AP Three-Term Sum & Product',
      q: 'Three numbers in AP sum to 24 and their product is 440. What is the largest of the three numbers?',
      a: '11',
      d: ['10', '12', '14'] as [string, string, string],
      exp: 'Middle term = 24/3 = 8. (8-d)(8+d) = 440/8 = 55 => 64 - d² = 55 => d = 3 -> numbers 5, 8, 11.',
    },
    {
      sub: 'GP Three-Term Product',
      q: 'Three numbers in GP have product 216 and sum 21. What is the smallest number?',
      a: '3',
      d: ['2', '4', '6'] as [string, string, string],
      exp: 'Middle term = 216^(1/3) = 6. 6/r + 6 + 6r = 21 => r = 2 -> terms 3, 6, 12.',
    },
    {
      sub: 'Sum of Multiples in Range',
      q: 'Find the sum of all integers between 100 and 200 (inclusive) that are divisible by 7.',
      a: '2107',
      d: ['2093', '2142', '1995'] as [string, string, string],
      exp: 'Multiples: 105 to 196 -> n = (196-105)/7 + 1 = 14 terms. Sum = 14/2 × (105 + 196) = 7 × 301 = 2107.',
    },
    {
      sub: 'Special Series 7+77+777...',
      q: 'What is the sum of the first 3 terms of 7 + 77 + 777 + ...?',
      a: '861',
      d: ['847', '854', '875'] as [string, string, string],
      exp: '7 + 77 + 777 = 861.',
    },
  ];
  hardSeq.forEach((hs, idx) => {
    qs.push(makeMcq('HARD', hs.sub, hs.q, hs.a, hs.d, hs.exp, idx));
  });

  return qs;
}

export const QUANT_PART_5: Record<string, TopicCurriculumContent> = {
  'Clocks': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Compute exact and reflex hand angles, vertical mirror times, hand coincidence intervals, and faulty clock drift.',
    introduction: 'Clock reasoning converts circular angular motion (6°/min for minute hand vs 0.5°/min for hour hand) into quick arithmetic.',
    prerequisites: ['Angles in a circle (360°)', 'Relative angular speed'],
    conceptExplanation: 'The minute hand sweeps 6°/min while the hour hand sweeps 0.5°/min, yielding a constant relative speed of 5.5°/min (11/2°/min). Therefore, the angle at H:M is always |30H - 5.5M|. In any 12-hour span, hands coincide 11 times, oppose 11 times, and are perpendicular 22 times.',
    subtopics: [
      { title: 'Clock Hand Angle Formula', summary: 'Evaluating |30H - 5.5M| cleanly.' },
      { title: 'Reflex & Acute Angles', summary: 'Selecting <=180° vs >180° angles as requested.' },
      { title: 'Mirror Image Clock Times', summary: 'Subtracting display time from 11:60.' },
      { title: 'Coincidence & Opposition Timings', summary: 'Solving 5.5M = 30H ± θ for exact fractions.' },
      { title: 'Faulty Clock Gain/Loss', summary: 'Tracking cumulative drift per true hour.' },
    ],
    formulas: [
      { title: 'Angle Between Hands', expression: 'θ = |30H - (11/2)M|', usageNotes: 'If θ > 180°, acute angle = 360° - θ.' },
      { title: 'Mirror Time Identity', expression: 'Actual Time = 11:60 - Mirror Time', usageNotes: 'Use 23:60 when hours >= 12.' },
    ],
    shortcuts: [
      'Hands overlap every 65 5/11 minutes, never every 60 or 65 minutes.',
      'Subtract minutes from 60 and hours from 11 for instant mirror-image clocks.',
    ],
    commonMistakes: [
      'Returning the reflex angle (>180°) when the question asks for the smaller angle.',
      'Assuming clock hands coincide 12 times in 12 hours instead of 11.',
    ],
    revisionRecommendations: 'Drill 11-denominator coincidence fractions and faulty clock gain/loss proportions.',
    examples: [
      {
        title: 'Hand Angle at 4:20',
        problemStatement: 'Find the smaller angle between hands at 4:20.',
        solutionSteps: ['|30(4) - 5.5(20)| = |120 - 110| = 10°.'],
        finalAnswer: '10°',
        difficulty: 'EASY',
      },
      {
        title: 'Hand Coincidence Between 3 and 4',
        problemStatement: 'When between 3 and 4 o’clock do hands overlap?',
        solutionSteps: ['5.5m = 30×3 = 90 => m = 180/11 = 16 4/11 mins past 3.'],
        finalAnswer: '16 4/11 mins past 3',
        difficulty: 'HARD',
      },
    ],
    questions: buildClocksQuestions(),
  },
  'Calendars': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Master modulo-7 odd-day arithmetic, century leap exceptions, exact historical date computation, and calendar repetition cycles.',
    introduction: 'Calendar problems rely on modular arithmetic modulo 7 ("odd days") and Gregorian leap-year rules.',
    prerequisites: ['Modulo arithmetic (mod 7)', 'Divisibility by 4 and 400'],
    conceptExplanation: 'An ordinary year has 365 days = 52 weeks + 1 odd day; a leap year has 366 days = 52 weeks + 2 odd days. Centuries of 100, 200, 300, and 400 years yield 5, 3, 1, and 0 odd days respectively. A year is a leap year if divisible by 4, except century years which must be divisible by 400.',
    subtopics: [
      { title: 'Odd Days Modulo 7', summary: 'Reducing large day intervals using remainder mod 7.' },
      { title: 'Leap Year & Century Exceptions', summary: 'Distinguishing 1900 (non-leap) from 2000 (leap).' },
      { title: 'Multi-Year Date Transitions', summary: 'Counting Feb 29 crossings accurately.' },
      { title: 'Calendar Repetition Cycles', summary: '+6, +11, and +28 year repeat rules.' },
    ],
    formulas: [
      { title: 'Century Odd Days', expression: '100 yrs -> 5 | 200 -> 3 | 300 -> 1 | 400 -> 0', usageNotes: 'Weekday 0=Sun, 1=Mon, ..., 6=Sat.' },
      { title: 'Calendar Repeat Cycle', expression: 'Leap -> +28 yrs | Leap+1 -> +6 yrs | Leap+2/3 -> +11 yrs', usageNotes: 'Valid within centuries not crossing non-leap century boundaries.' },
    ],
    shortcuts: [
      'Sum month odd days modulo 7 as you go: Jan(3), Feb(0/1), Mar(3), Apr(2), May(3)...',
      '100 years cannot end on Tuesday, Thursday, or Saturday.',
    ],
    commonMistakes: [
      'Treating 1900 or 2100 as leap years because they are divisible by 4.',
      'Adding 2 odd days for a leap year even when Feb 29 lies outside the start-to-end date span.',
    ],
    revisionRecommendations: 'Practice exact date calculations and +6/+11/+28 calendar repetition rules.',
    examples: [
      {
        title: 'Multi-Year Date Jump',
        problemStatement: 'If June 10, 2023 is Saturday, find June 10, 2025.',
        solutionSteps: ['Crosses Feb 29, 2024 (+2) and 2024->2025 (+1) = +3 odd days -> Tuesday.'],
        finalAnswer: 'Tuesday',
        difficulty: 'MEDIUM',
      },
      {
        title: 'August 15, 1947',
        problemStatement: 'Determine the weekday of August 15, 1947.',
        solutionSteps: ['1600(0) + 300(1) + 46 yrs (11 leap+35 ord ≡ 1) + 1947 days up to Aug 15 (≡3) = 5 -> Friday.'],
        finalAnswer: 'Friday',
        difficulty: 'HARD',
      },
    ],
    questions: buildCalendarsQuestions(),
  },
  'Permutations and Combinations': {
    difficulty: 'HARD',
    estimatedMinutes: 40,
    summary: 'Master arrangements vs selections, block grouping, constrained committees, circular seating, Stars & Bars, and polygon diagonals.',
    introduction: 'Permutations count ordered arrangements while Combinations count unordered selections—essential for probability and discrete logic.',
    prerequisites: ['Factorials', 'Fundamental Principle of Counting'],
    conceptExplanation: 'Use nPr when arrangement order changes the outcome (words, digits, rankings) and nCr when order is irrelevant (committees, teams, handshakes). For "at least" problems, use Complement Counting (Total - Unfavorable). For identical objects into distinct bins, use Stars and Bars.',
    subtopics: [
      { title: 'Fundamental Counting & nPr/nCr', summary: 'Distinguishing ordered arrangements from subsets.' },
      { title: 'Word Permutations & Repeats', summary: 'Dividing by k! for duplicate letters.' },
      { title: 'Grouping & Gap Methods', summary: 'Keeping items together or never adjacent.' },
      { title: 'Circular Permutations & Polygons', summary: 'Fixing one reference element to remove rotation duplicates.' },
      { title: 'Stars and Bars Distribution', summary: 'Counting integer partitions via C(n+k-1, k-1).' },
    ],
    formulas: [
      { title: 'Permutation with Repeats', expression: 'n! / (p! × q! × ...)', usageNotes: 'Divide out factorial of each repeated identical item.' },
      { title: 'Stars and Bars', expression: 'Non-negative solutions to x1+...+xk = n is C(n + k - 1, k - 1)', usageNotes: 'For positive integers (>=1), use C(n - 1, k - 1).' },
    ],
    shortcuts: [
      'Handshake count / Complete graph edges = n(n - 1)/2.',
      'To ensure items NEVER sit together, arrange all others first and place items in the (m + 1) gaps.',
    ],
    commonMistakes: [
      'Using nPr when order does not matter (e.g., committees).',
      'Forgetting that circular seating of n people has (n - 1)! ways, not n!.',
    ],
    revisionRecommendations: 'Drill complement counting, circular seating, and Stars & Bars.',
    examples: [
      {
        title: 'Vowels Together',
        problemStatement: 'Arrangements of DETAIL with all vowels together?',
        solutionSteps: ['Treat (E,A,I) as 1 super-letter -> 4 items arranged in 4! = 24 ways.', '3 vowels permute in 3! = 6 ways -> 24 × 6 = 144.'],
        finalAnswer: '144',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Stars and Bars',
        problemStatement: 'Non-negative integer solutions to x + y + z = 7?',
        solutionSteps: ['C(7 + 3 - 1, 3 - 1) = C(9, 2) = 36.'],
        finalAnswer: '36',
        difficulty: 'HARD',
      },
    ],
    questions: buildPncQuestions(),
  },
  'Probability': {
    difficulty: 'HARD',
    estimatedMinutes: 40,
    summary: 'Compute classical sample spaces, hypergeometric draws, independent "at least one" complements, conditional odds, and Bayes theorem.',
    introduction: 'Probability quantifies uncertainty across finite sample spaces and multi-stage conditional events.',
    prerequisites: ['Permutations and Combinations', 'Fractions'],
    conceptExplanation: 'For equally likely outcomes, P(E) = n(E)/n(S). Always check whether draws happen WITH or WITHOUT replacement. Whenever asked for "at least one success" across independent trials, compute 1 - P(all fail). Apply Bayes theorem to update prior probabilities after observing evidence.',
    subtopics: [
      { title: 'Dice, Coins & Card Sample Spaces', summary: 'Enumerating classical equally-likely events.' },
      { title: 'Drawing Without Replacement', summary: 'Updating denominator sequentially across draws.' },
      { title: 'Independent Events & Complement Rule', summary: 'Evaluating 1 - P(none) cleanly.' },
      { title: 'Conditional Probability & Bayes Theorem', summary: 'Restricting sample space to observed evidence.' },
    ],
    formulas: [
      { title: 'Complement Rule', expression: 'P(at least one) = 1 - P(none)', usageNotes: 'Avoids summing multiple overlapping success cases.' },
      { title: 'Bayes Theorem', expression: 'P(A | B) = [P(A) · P(B | A)] / P(B)', usageNotes: 'Total probability P(B) sums over all mutually exclusive sources.' },
    ],
    shortcuts: [
      'Two fair dice sum counts peak at 7 (6 ways) and step down by 1 per step away.',
      'For two cards/balls of the same color, nCr combinations avoid order permutations cleanly.',
    ],
    commonMistakes: [
      'Adding probabilities of independent events (e.g., 1/2 + 1/3) instead of multiplying complements.',
      'Forgetting to decrement both numerator and denominator during without-replacement draws.',
    ],
    revisionRecommendations: 'Master Bayes theorem trees and independent complement problems.',
    examples: [
      {
        title: 'Independent Offers',
        problemStatement: 'Offer odds 1/3, 1/4, 1/5 independently. Probability of at least one offer?',
        solutionSteps: ['P(none) = (2/3)×(3/4)×(4/5) = 2/5.', 'P(at least 1) = 1 - 2/5 = 3/5.'],
        finalAnswer: '3/5',
        difficulty: 'HARD',
      },
      {
        title: 'Bayes Chip Defect',
        problemStatement: 'Machine A makes 60% (2% defect), B makes 40% (3% defect). Given defective, P(A)?',
        solutionSteps: ['(0.6×0.02) / (0.6×0.02 + 0.4×0.03) = 0.012 / 0.024 = 1/2.'],
        finalAnswer: '1/2',
        difficulty: 'HARD',
      },
    ],
    questions: buildProbabilityQuestions(),
  },
  'Series and Progressions': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 35,
    summary: 'Analyze Arithmetic, Geometric, and Harmonic Progressions, infinite GP sums, AM-GM inequalities, and telescoping series.',
    introduction: 'Series and Progressions links closed-form algebraic formulas to structured numerical sequences tested across coding and quant sections.',
    prerequisites: ['Algebraic identities', 'Exponents'],
    conceptExplanation: 'In an AP, consecutive terms have constant difference d; in a GP, constant ratio r; in an HP, reciprocals form an AP. Use symmetric term representations (a-d, a, a+d) or (a/r, a, ar) whenever the sum or product of 3 terms is given.',
    subtopics: [
      { title: 'Arithmetic Progressions (AP)', summary: 'nth term and partial sums.' },
      { title: 'Geometric & Infinite GP Series', summary: 'Convergent series a/(1-r) for |r| < 1.' },
      { title: 'Harmonic Progressions (HP)', summary: 'Converting HP terms via reciprocal AP.' },
      { title: 'AM-GM Inequality & Power Sums', summary: 'Optimizing x + c/x and evaluating Σk², Σk³.' },
      { title: 'Telescoping & Special Series', summary: 'Canceling adjacent terms in partial fractions.' },
    ],
    formulas: [
      { title: 'Infinite GP Sum', expression: 'S_∞ = a / (1 - r)  for |r| < 1', usageNotes: 'Diverges if |r| >= 1.' },
      { title: 'Sum of Squares', expression: 'Σk² (1..n) = n(n + 1)(2n + 1) / 6', usageNotes: 'Cube sum equals [n(n+1)/2]².' },
    ],
    shortcuts: [
      'Sum of any AP = Number of terms × Average of first and last term.',
      'For bouncing ball problems from height h with rebound factor r, total distance = h(1 + r)/(1 - r).',
    ],
    commonMistakes: [
      'Applying S_∞ = a/(1-r) when r >= 1.',
      'Forgetting the initial drop height when computing total bounce distance.',
    ],
    revisionRecommendations: 'Practice telescoping sums, AM-GM minima, and bouncing-ball GP problems.',
    examples: [
      {
        title: 'Bouncing Ball Total Distance',
        problemStatement: 'Ball dropped from 60 m bounces to 2/3 height each time. Total distance?',
        solutionSteps: ['60 × (1 + 2/3)/(1 - 2/3) = 60 × (5/3)/(1/3) = 300 m.'],
        finalAnswer: '300 m',
        difficulty: 'HARD',
      },
      {
        title: 'Telescoping Fraction Sum',
        problemStatement: 'Evaluate 1/(1×2) + 1/(2×3) + ... + 1/(19×20).',
        solutionSteps: ['(1 - 1/2) + (1/2 - 1/3) + ... + (1/19 - 1/20) = 1 - 1/20 = 19/20.'],
        finalAnswer: '19/20',
        difficulty: 'HARD',
      },
    ],
    questions: buildProgressionsQuestions(),
  },
};
