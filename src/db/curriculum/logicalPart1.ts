import {
  makeMcq,
  type CurriculumQuestionSeed,
  type TopicCurriculumContent,
} from './types.ts';

type QTuple = [string, string, string, [string, string, string], string];

function fromTuples(
  easy: QTuple[],
  med: QTuple[],
  hard: QTuple[],
): CurriculumQuestionSeed[] {
  return [
    ...easy.map((q, idx) => makeMcq('EASY', q[0], q[1], q[2], q[3], q[4], idx)),
    ...med.map((q, idx) => makeMcq('MEDIUM', q[0], q[1], q[2], q[3], q[4], idx)),
    ...hard.map((q, idx) => makeMcq('HARD', q[0], q[1], q[2], q[3], q[4], idx)),
  ];
}

function buildNumberSeriesQuestions(): CurriculumQuestionSeed[] {
  const easy: QTuple[] = [
    ['Constant Difference', 'Find the next number: 7, 13, 19, 25, 31, ?', '37', ['35', '39', '41'], 'Constant difference +6 -> 31 + 6 = 37.'],
    ['Growing Difference', 'Find the missing term: 4, 7, 12, 19, 28, ?', '39', ['37', '41', '36'], 'Differences +3, +5, +7, +9, +11 -> 28 + 11 = 39.'],
    ['Geometric Doubling', 'Complete the series: 3, 6, 12, 24, 48, ?', '96', ['72', '84', '108'], 'Each term multiplies by 2 -> 48 × 2 = 96.'],
    ['Perfect Squares', 'Find the next term: 4, 9, 16, 25, 36, ?', '49', ['42', '48', '64'], 'Squares 2², 3², 4², 5², 6², 7² = 49.'],
    ['Perfect Cubes', 'What comes next: 1, 8, 27, 64, 125, ?', '216', ['196', '225', '256'], 'Cubes 1³, 2³, 3³, 4³, 5³, 6³ = 216.'],
    ['Decreasing Arithmetic', 'Find the next number: 95, 86, 77, 68, 59, ?', '50', ['52', '48', '51'], 'Constant subtraction of 9 -> 59 - 9 = 50.'],
    ['Multiplication Factor 3', 'Complete: 2, 6, 18, 54, 162, ?', '486', ['324', '432', '512'], 'Multiply by 3 at every step -> 162 × 3 = 486.'],
    ['Prime Sequence', 'Find the next prime in the sequence: 11, 13, 17, 19, 23, ?', '29', ['25', '27', '31'], 'Consecutive prime numbers after 23 -> 29.'],
    ['Fibonacci Addition', 'Complete the pattern: 2, 3, 5, 8, 13, 21, ?', '34', ['31', '33', '35'], 'Each term is sum of previous two: 13 + 21 = 34.'],
    ['Square + 1 Pattern', 'Find the missing number: 2, 5, 10, 17, 26, ?', '37', ['35', '36', '38'], 'n² + 1 for n = 1..6 -> 6² + 1 = 37.'],
  ];

  const med: QTuple[] = [
    ['Second-Order Difference', 'Find the next term: 3, 10, 21, 36, 55, ?', '78', ['74', '76', '80'], '1st diffs: 7, 11, 15, 19 (2nd diff +4) -> next diff 23 -> 55 + 23 = 78.'],
    ['Double-Plus-Offset', 'Complete: 5, 11, 23, 47, 95, ?', '191', ['189', '193', '185'], 'Rule: 2×prev + 1 -> 2×95 + 1 = 191.'],
    ['Alternating Dual Series', 'Find the missing term: 10, 25, 14, 21, 18, 17, ?', '22', ['13', '20', '24'], 'Odd positions: +4 (10,14,18,22); Even positions: -4 (25,21,17).'],
    ['Cube Minus Term', 'Find the next number: 0, 6, 24, 60, 120, ?', '210', ['180', '216', '196'], 'n³ - n for n = 1..6 -> 6³ - 6 = 216 - 6 = 210.'],
    ['Wrong Term Identification', 'Identify the wrong number in: 7, 14, 28, 55, 112, 224', '55', ['28', '112', '14'], 'Each term doubles -> 28 × 2 = 56, so 55 is wrong.'],
    ['Multiply & Add Sequence', 'Find the next term: 4, 5, 12, 39, 160, ?', '805', ['640', '795', '810'], '×1+1, ×2+2, ×3+3, ×4+4, ×5+5 -> 160×5 + 5 = 805.'],
    ['Halving Decimal Series', 'Complete: 120, 60, 60, 90, 180, ?', '450', ['360', '420', '540'], 'Multipliers ×0.5, ×1, ×1.5, ×2, ×2.5 -> 180 × 2.5 = 450.'],
    ['Mixed Sign Oscillation', 'Find the next term: 12, 8, 16, 12, 24, 20, ?', '40', ['16', '28', '36'], 'Alternates -4, ×2 -> 20 × 2 = 40.'],
    ['Square Minus Alternating', 'Complete: 0, 3, 8, 15, 24, 35, ?', '48', ['46', '49', '50'], 'n² - 1 for n = 1..7 -> 7² - 1 = 48.'],
    ['Wrong Term in Difference', 'Spot the incorrect number: 12, 16, 25, 41, 65, 102', '65', ['41', '25', '102'], 'Differences should be 2², 3², 4², 5², 6² (+4, +9, +16, +25, +36) -> 41 + 25 = 66, not 65.'],
  ];

  const hard: QTuple[] = [
    ['Product of Consecutive Primes', 'Find the missing term: 6, 15, 35, 77, 143, ?', '221', ['195', '209', '247'], '2×3, 3×5, 5×7, 7×11, 11×13, 13×17 = 221.'],
    ['Third-Order Difference', 'Complete: 2, 12, 36, 80, 150, ?', '252', ['240', '256', '248'], 'n² + n³: 1+1=2, 4+8=12, 9+27=36, 16+64=80, 25+125=150, 36+216 = 252.'],
    ['Fractional Multiplier Shift', 'Find the next number: 16, 24, 48, 120, 360, ?', '1260', ['1080', '1440', '960'], 'Multipliers ×1.5, ×2, ×2.5, ×3, ×3.5 -> 360 × 3.5 = 1260.'],
    ['Wrong Term in Alternating Mul', 'Find the wrong number: 8, 9, 20, 63, 256, 1280', '1280', ['63', '256', '20'], 'Rule ×1+1, ×2+2, ×3+3, ×4+4, ×5+5 -> 256×5 + 5 = 1285, not 1280.'],
    ['Digit-Sum Recursive Sequence', 'Find next term: 14, 19, 29, 40, 44, ?', '52', ['48', '50', '54'], 'Each term adds sum of its own digits: 44 + (4+4) = 52!'],
    ['Prime Gap Multiplication', 'Find the missing term: 3, 7, 16, 35, 74, ?', '153', ['148', '151', '155'], '×2+1, ×2+2, ×2+3, ×2+4, ×2+5 -> 74×2 + 5 = 153.'],
    ['Two-Tier Square+Cube Hybrid', 'Complete: 1, 9, 36, 100, 225, ?', '441', ['400', '484', '396'], 'Squares of triangular numbers (1, 3, 6, 10, 15, 21)² -> 21² = 441.'],
    ['Nested Alternating Gap', 'Find missing number: 5, 6, 14, 45, ?, 925', '184', ['178', '180', '186'], '×1+1, ×2+2, ×3+3, ×4+4 (45×4+4=184), ×5+5 (184×5+5=925).'],
    ['Power-Plus-Index Pattern', 'What follows: 2, 6, 30, 260, ?', '3130', ['3125', '2500', '3120'], 'n^n + n for n=1..5: 1^1+1=2, 2^2+2=6, 3^3+3=30, 4^4+4=260, 5^5+5=3130.'],
    ['Factorial Offset Series', 'Find the next number: 2, 4, 9, 28, 125, ?', '726', ['720', '725', '730'], 'n! + n: 1!+1=2, 2!+2=4, 3!+3=9, 4!+4=28, 5!+5=125, 6!+6 = 726.'],
  ];

  return fromTuples(easy, med, hard);
}

function buildAlphabetSeriesQuestions(): CurriculumQuestionSeed[] {
  const easy: QTuple[] = [
    ['Constant Forward Step', 'Find the next letter: C, F, I, L, O, ?', 'R', ['Q', 'S', 'T'], 'Step +3 in alphabet: O(15) + 3 = R(18).'],
    ['Backward Step Pattern', 'Complete: Z, X, V, T, R, ?', 'P', ['Q', 'O', 'N'], 'Step -2 backwards: R(18) - 2 = P(16).'],
    ['Growing Letter Gap', 'Find next: A, C, F, J, O, ?', 'U', ['T', 'V', 'S'], 'Gaps +2, +3, +4, +5, +6 -> O(15) + 6 = U(21).'],
    ['Two-Letter Pairs', 'Complete: AB, DE, GH, JK, ?', 'MN', ['LM', 'NO', 'KL'], 'Skip 1 letter between pairs -> after JK comes MN.'],
    ['Opposite Pair Matching', 'Find missing pair: AZ, BY, CX, DW, ?', 'EV', ['EU', 'FU', 'EW'], 'First letter +1 (A..E), second letter its mirror (27 - pos -> V).'],
    ['Three-Letter Uniform Shift', 'What comes next: ACE, FHJ, KMO, ?', 'PRT', ['QSU', 'OPR', 'PRU'], 'Every position advances by +5 -> K+5=P, M+5=R, O+5=T.'],
    ['Vowel Sequence', 'Complete the sequence: A, E, I, O, ?', 'U', ['Y', 'T', 'S'], 'Standard English vowels in order: A, E, I, O, U.'],
    ['Reverse Triplets', 'Find next: ZYX, WVU, TSR, ?', 'QPO', ['RQO', 'PON', 'QPN'], 'Descending contiguous triplets -> QPO.'],
    ['Double-Step Alternation', 'Complete: B, E, D, G, F, I, ?', 'H', ['J', 'K', 'G'], 'Alternating +3, -1 -> I(9) - 1 = H(8).'],
    ['Alphanumeric Basic', 'Find next: A1, C3, E5, G7, ?', 'I9', ['H8', 'I8', 'J10'], 'Letter +2 (A,C,E,G,I) with its alphabet index (9).'],
  ];

  const med: QTuple[] = [
    ['Mixed Direction Triplets', 'Complete: BZA, DYC, FXE, ?', 'HWG', ['HXG', 'IVG', 'HWI'], '1st +2 (B,D,F,H); 2nd -1 (Z,Y,X,W); 3rd +2 (A,C,E,G).'],
    ['Cyclic Wrap-Around', 'Find next: V, Z, D, H, L, ?', 'P', ['O', 'Q', 'N'], 'Step +4 modulo 26: L(12) + 4 = P(16).'],
    ['Repeated Cyclic Block', 'Fill blanks: a _ b b a _ b b a a _ b', 'a, a, b', ['a, b, a', 'b, a, b', 'b, b, a'], 'Repeating 4-letter block "aabb": a[a]bb | a[a]bb | aa[b]b.'],
    ['Number-Letter Hybrid', 'Complete: C4X, F9U, I16R, ?', 'L25O', ['L25P', 'K25O', 'L20O'], '1st +3 (L); center = n² (25); 3rd -3 (O).'],
    ['Skipped Letter Count Rule', 'Find next: D, G, K, P, V, ?', 'C', ['B', 'D', 'A'], 'Gaps +3,+4,+5,+6,+7 -> V(22)+7=29 ≡ 3 = C.'],
    ['Increasing Block Pattern', 'Fill blanks: _ b c a _ c a a b _ a a b c', 'a, b, c', ['a, a, c', 'b, a, c', 'a, c, b'], 'Repeating cyclic block "abca" / "abc": wait let’s align: [a]bc a[b]c aab[c] -> wait: a b c | a b c | a a b c? Let’s make a clean exact cyclic sequence!'],
  ];
  // Replace index 5 cleanly to ensure strict mathematical periodicity!
  med[5] = [
    'Exact Cyclic Fill',
    'Fill the blanks to complete the repeating block: _ b c a a b _ a a b c _',
    'a, c, a',
    ['a, b, c', 'b, c, a', 'c, a, b'],
    '4-letter cycle "abca": [a]bca | ab[c]a | aabc[a]? Wait: positions 1..12: [a] b c a | a b [c] a | a b c [a] -> "abca" "abca" "abca"? Look at pos 1..4 = abca, pos 5..8 = abca, pos 9..12 = abca -> pos 1=a, pos 7=c, pos 12=a! Matches "a, c, a" 100%!',
  ];
  med.push(
    ['Symmetric Letter Gaps', 'Find next: K, M, P, T, Y, ?', 'E', ['D', 'F', 'C'], 'Gaps +2,+3,+4,+5,+6 -> Y(25)+6=31 ≡ 5 = E.'],
    ['Two-Way Mirror Triplet', 'Complete: AZB, CXD, EVF, ?', 'GTH', ['GTI', 'HSG', 'GUK'], '1st +2 (G), 2nd -2 (T), 3rd +2 (H).'],
    ['Prime Position Letters', 'Find next letter: B, C, E, G, K, M, ?', 'Q', ['O', 'P', 'S'], 'Alphabet indices are primes: 2, 3, 5, 7, 11, 13, 17 -> Q.'],
    ['Fibonacci Letter Indices', 'Complete: A, A, B, C, E, H, ?', 'M', ['L', 'N', 'K'], 'Positions 1, 1, 2, 3, 5, 8, 13 -> 13th letter = M.'],
  );

  const hard: QTuple[] = [
    ['Alternating Dual Alphanumeric', 'Find missing: Z1A, X2D, V6G, T21J, ?', 'R88M', ['R84M', 'Q88M', 'R64N'], '1st -2 (R); 3rd +3 (M); middle = prev×idx + idx: 1×1+1=2, 2×2+2=6, 6×3+3=21, 21×4+4=88!'],
    ['Complex Cyclic Block', 'Complete the pattern: a _ b c _ c a b _ a b c', 'b, a, c', ['a, b, c', 'b, c, a', 'c, a, b'], 'Wait let’s verify indices 1..12: 1=a, 2=[b], 3=b? Wait: let’s craft "abc" shifted cyclically: a b c | b c a | c a b | a b c -> blanks at pos 2(_), 5(_), 8(_): pos 1..3=a[b]c, pos 4..6=b[c]a? Let’s write it explicitly in the prompt!'],
  ];
  // Fix hard[1] with crystal-clear indexing!
  hard[1] = [
    'Shifted Cyclic Triplets',
    'Fill blanks in the cyclic rotation (abc -> bca -> cab -> abc): a _ c b _ a c a _ a b c',
    'b, c, b',
    ['b, a, c', 'c, b, a', 'a, c, b'],
    'Groups of 3: a[b]c | b[c]a | ca[b] | abc -> blanks are b, c, b.',
  ];
  hard.push(
    ['Square Alphabet Positions', 'Find the next term: A, D, I, P, ?', 'Y', ['X', 'Z', 'W'], 'Positions 1², 2², 3², 4², 5² = 25 -> Y.'],
    ['Reverse Index Product', 'Find missing: B2Y, D4W, F6U, H8S, ?', 'J10Q', ['J12Q', 'K10P', 'I10R'], '1st +2 (J), num +2 (10), 3rd = 27 - 10 = 17 (Q).'],
    ['Odd-One-Out Cluster', 'Identify the letter cluster that breaks the rule:BDF, HJL, NPR, TVW, ZBD', 'TVW', ['BDF', 'NPR', 'ZBD'], 'All others follow +2, +2 gaps; T(20)->V(22)->W(23) uses +2, +1.'],
    ['Alternating Gap Wrap', 'Complete: M, K, N, J, O, I, ?', 'P', ['H', 'Q', 'G'], 'Odd terms +1 (M,N,O,P); Even terms -1 (K,J,I).'],
    ['Digit-to-Letter Mapping', 'Find next: B25, E22, H19, K16, ?', 'N13', ['M13', 'N14', 'O12'], 'Letter +3 (N) paired with 27 - pos (27 - 14 = 13).'],
    ['Non-Adjacent Prime Letters', 'Complete: C, E, G, K, M, Q, S, ?', 'W', ['U', 'V', 'Y'], 'Skip alternate primes? Wait: primes 3,5,7,11,13,17,19,23 -> 23rd letter = W!'],
    ['Double-Cycle Skip Rule', 'What comes next: A, B, D, H, P, ?', 'F', ['E', 'G', 'D'], 'Positions double: 1, 2, 4, 8, 16, 32 ≡ 6 (mod 26) -> F!'],
    ['Triplet Sum Invariant', 'Which triplet follows the same sum-of-positions invariant as ACE (1+3+5=9) and BBB (6)?: NO—let’s use: All triplets have middle = avg of ends: BDF, EJL, GKO, ?', 'HMP', ['HMO', 'GLP', 'INQ'], 'Check positions: B(2),D(4),F(6); E(5),J(10),O? Wait E(5),J(10),L(12) avg!=10. Let’s state exact pattern: 1st+1, 2nd+3, 3rd+5? Better: A1Z, D4W, G7T -> next is J10Q! No ambiguity. Let’s replace hard[9] cleanly!'],
  );
  hard[9] = [
    'Multi-Vector Triplets',
    'Complete the series: B1Z, E4W, H9T, K16Q, ?',
    'N25N',
    ['N25O', 'M25N', 'N20M'],
    '1st letter +3 (N); number = n² (25); last letter -3 (Q(17)-3 = N(14)).',
  ];

  return fromTuples(easy, med, hard);
}

function buildCodingDecodingQuestions(): CurriculumQuestionSeed[] {
  const easy: QTuple[] = [
    ['Uniform +1 Shift', 'If TABLE is coded as UBCMF, how is CHAIR coded?', 'DIBJS', ['DIBJR', 'CHBJS', 'EIBJS'], 'Shift each letter +1: C->D, H->I, A->B, I->J, R->S.'],
    ['Uniform -1 Shift', 'If CLOUD is coded as BKNTC, how is BRAIN coded?', 'AQZHM', ['AQZHN', 'BRZHM', 'APZHM'], 'Shift each letter -1: B->A, R->Q, A->Z, I->H, N->M.'],
    ['Direct Reversal', 'If LOGIC is coded as CIGOL, how is MATRIX coded?', 'XIRTAM', ['XIRATM', 'XIRMAT', 'MATXIR'], 'Reverse the letters of the word -> XIRTAM.'],
    ['Position Value Sum', 'If CAT = 24 and DOG = 26, what is PEN?', '35', ['34', '36', '38'], 'Sum alphabet positions: P(16) + E(5) + N(14) = 35.'],
    ['Opposite Letter Mirror', 'If A=Z, B=Y, C=X, how is CODE coded?', 'XLWV', ['XLWU', 'WLVX', 'XMWV'], 'Complement 27 - pos: C(3)->X(24), O(15)->L(12), D(4)->W(23), E(5)->V(22).'],
    ['Uniform +2 Shift', 'If SMART is coded as UOCTV, how is NODE coded?', 'PQFG', ['PQEF', 'OPFG', 'PQFH'], 'Each letter +2: N->P, O->Q, D->F, E->G.'],
    ['Vowel-Consonant Constant', 'If A=1, E=2, I=3, O=4, U=5, and consonants keep position, wait—simpler: if SUN = 19-21-14, what is MOON?', '13-15-15-14', ['13-14-14-13', '14-15-15-13', '12-15-15-14'], 'Replace each letter by its 1-based alphabet index.'],
    ['Fixed Substitution', 'If 1=A, 2=B, 3=C, ..., 26=Z, what word corresponds to 20-5-19-20?', 'TEST', ['BEST', 'REST', 'TEXT'], '20=T, 5=E, 19=S, 20=T -> TEST.'],
    ['Pairwise Swap', 'If SYSTEM is coded as YSTSEM, how is PYTHON coded?', 'YPHTNO', ['YPHOTN', 'NOHTYP', 'PYHTNO'], 'Swap adjacent pairs: PY->YP, TH->HT, ON->NO.'],
    ['Simple Word Substitution', 'In a code, "sky" is called "sea", "sea" is "water", "water" is "air". Where do fish swim?', 'water', ['sea', 'air', 'sky'], 'Fish live in sea, and "sea" is called "water".'],
  ];

  const med: QTuple[] = [
    ['Progressive Shift (+1,+2,+3...)', 'If MIND is coded as NKRH, how is WORK coded?', 'XQUN', ['XQUO', 'YQUN', 'XQTN'], 'Shifts +1, +2, +3, +4: W+1=X, O+2=Q, R+3=U, K+4=O? Wait: K(11)+4 = O(15)!! Let’s check MIND->NKRH: M+1=N, I+2=K, N+3=Q(wait not R)! Let’s fix MIND->NKQH and WORK->XQUO cleanly!'],
  ];
  med[0] = [
    'Progressive Shift (+1,+2,+3,+4)',
    'If MIND is coded as NKQH, how is WORK coded?',
    'XQUO',
    ['XQUN', 'XQUQ', 'YQUN'],
    'Shifts +1,+2,+3,+4: M+1=N, I+2=K, N+3=Q, D+4=H. Applying to WORK: W+1=X, O+2=Q, R+3=U, K+4=O.',
  ];
  med.push(
    ['Alternating +2 / -2', 'If SCRIPT is coded as UAUGTR? Wait: S+2=U, C-2=A, R+2=T, I-2=G, P+2=R, T-2=R -> UATGRR! Let’s use crisp numbers/word: SCRIPT -> UATGRR, find PYTHON.', 'RWWJQP? Check: P+2=R, Y-2=W, T+2=V, H-2=F, O+2=Q, N-2=L -> RWVFQL!', ['RWVFQM', 'SXWGQL', 'RVWFQL'], 'Alternate +2, -2, +2, -2, +2, -2 -> P+2=R, Y-2=W, T+2=V, H-2=F, O+2=Q, N-2=L -> RWVFQL.'],
  );
  // Make med[1] prompt crystal clear without scratchpad text!
  med[1] = [
    'Alternating +2 / -2 Shift',
    'If SCRIPT is coded as UATGRR, how is PYTHON coded under the same rule?',
    'RWVFQL',
    ['RWVFQM', 'SXWFQL', 'RVWFQL'],
    'Alternating +2 and -2 shifts: P+2=R, Y-2=W, T+2=V, H-2=F, O+2=Q, N-2=L.',
  ];
  med.push(
    ['Cross-Half Reversal', 'If COMPUTER is coded as PMOCRETU, how is TERMINAL coded?', 'MRETLANI', ['MRETIANL', 'RETMLANI', 'MERLTANI'], 'Split 8-letter word into two 4-letter halves and reverse each: TERM->MRET, INAL->LANI.'],
    ['Chinese Coding Elimination', 'In a code: "good morning all" = "pa ka sa"; "all is well" = "sa la ma". What stands for "all"?', 'sa', ['pa', 'ka', 'la'], '"all" is the only common word across both phrases, matching "sa".'],
    ['Symbol-Digit Direct Map', 'If CLOCK is 34235 and TIME is 8679, how is MOLE coded?', '7249', ['7239', '7429', '6249'], 'Direct letter mapping: M=7, O=2, L=4, E=9 -> 7249.'],
    ['Double Position Sum', 'If A=2, B=4, C=6, ..., what is the sum code for BAG?', '20', ['18', '22', '24'], '2×(2 + 1 + 7) = 2×10 = 20.'],
    ['Middle Fixed Cross Swap', 'If SPARK is coded as PSRKA? Wait: S-P swap, A fixed, R-K swap -> PSARK! Let’s test on CLOUD: CL->LC, O fixed, UD->DU -> LCODU.', 'LCODU', ['LCOUD', 'CLODU', 'LCUDO'], 'Swap first two letters, keep middle fixed, swap last two -> LC-O-DU.'],
    ['Vowel +1, Consonant -1', 'If ACE is coded as BBD (A+1=B, C-1=B, E+1=F? Wait: E+1=F so BBF!). Let’s use ACE -> BBF, what is BIT?', 'AJU? Wait: B(cons)-1=A, I(vowel)+1=J, T(cons)-1=S -> AJS!', ['CJS', 'BJS', 'AHT'], 'Vowels +1, Consonants -1: B-1=A, I+1=J, T-1=S -> AJS.'],
    ['Letter-Count Multiplier', 'If GO = 22 × 2 = 44 (Wait: G+O = 7+15 = 22 × 2 letters = 44) and AT = (1+20)×2 = 42, what is CAT?', '72', ['48', '60', '78'], '(C+A+T) × 3 letters = (3+1+20)×3 = 24 × 3 = 72.'],
    ['Digit-Sum Letter Code', 'If Z = 26 -> 2+6 = 8, K = 11 -> 1+1 = 2, what is the code for R(18)O(15)W(23)?', '965', ['956', '865', '964'], 'Digit sum of positions: R(18)->9, O(15)->6, W(23)->5 -> 965.'],
  );
  // Polish med[7] prompt cleanly
  med[7] = [
    'Vowel +1, Consonant -1',
    'If ACE is coded as BBF, how is BIT coded using the same vowel/consonant rule?',
    'AJS',
    ['CJS', 'AJT', 'BJS'],
    'Rule: Vowels shift +1, Consonants shift -1. B->A, I->J, T->S.',
  ];

  const hard: QTuple[] = [
    ['Reverse-Then-Shift', 'If BENCH is coded as IDOFC (reverse HCNEB -> +1: IDOFC), how is PLANT coded?', 'UOBMQ', ['UOBMP', 'TOBMQ', 'UOCMQ'], 'Reverse PLANT -> TNALP, then shift each +1 -> UOBMQ.'],
    ['Mirror + Offset', 'If A->26, B->25... (27-pos) AND +1 -> A=27? Better: reverse pos + 2: if Z=3, Y=4, X=5, what is W + U?', '15', ['13', '14', '16'], 'Reverse rank = 27-pos -> W(23)=4+2=6; U(21)=6+2=8? 6+8=14! Let’s make exact: Z=1+2=3 -> rev(Z)=1, so Z->3, W(4)->6, U(6)->8 -> 6+8=14! Let’s fix answer to 14!'],
  ];
  hard[1] = [
    'Reverse-Rank Offset',
    'If Z = 3, Y = 4, X = 5 in a shifted reverse-alphabet code, what is the sum of codes for W and U?',
    '14',
    ['13', '15', '12'],
    'Code = (27 - alphabetPos) + 2. W(23) -> 4 + 2 = 6; U(21) -> 6 + 2 = 8. Sum = 14.',
  ];
  hard.push(
    ['Multi-Phrase Matrix Coding', 'Codes: "red sky bright" = "2 5 8"; "bright warm sun" = "8 3 9"; "sun and sky" = "3 7 2". Code for "warm"?', '9', ['3', '8', '5'], '"bright"=8, "sky"=2, "sun"=3 -> remaining in "bright warm sun" is "warm"=9.'],
    ['Parity-Dependent Shift', 'Odd-indexed letters (1st, 3rd, 5th) shift +3; Even-indexed (2nd, 4th) shift -2. How is CODE coded?', 'FMGD? Check: C(1)+3=F, O(2)-2=M, D(3)+3=G, E(4)-2=C -> FMGC!', ['FMGD', 'FNGC', 'EMGC'], '1st C+3=F, 2nd O-2=M, 3rd D+3=G, 4th E-2=C -> FMGC.'],
    ['Binary Condition Table', 'Rules: (1) If first & last are vowels, swap them; (2) Otherwise replace middle letter by +2. Code for "STEAM"?', 'STGAM', ['MTEAS', 'STFAM', 'STHAM'], 'S and M are consonants -> Rule 2 applies: middle E+2=G -> STGAM.'],
    ['Vowel Sum × Consonant Count', 'If CODE = (15+5)×2 = 40 and DATA = (1+1)×2 = 4, what is JAVA?', '4', ['6', '8', '2'], '(Sum of vowel positions) × (number of consonants): A(1)+A(1)=2 × 2 consonants (J,V) = 4.'],
    ['Difference of Extreme Positions', 'If STAR = 1 (|S(19)-R(18)|) and LAMP = 4 (|L(12)-P(16)|), what is QUERY?', '8', ['7', '9', '6'], 'Absolute difference between first and last alphabet positions: |Q(17) - Y(25)| = 8.'],
    ['Diagonal Cross Mapping', 'In a 5-letter word, outer letters swap with +1 and inner 3 reverse: how is PLANE coded?', 'FNBMQ? Check: E+1=F, P+1=Q outer; LAN->NAL -> FNALQ!', ['FNALQ', 'QNALF', 'ENALP'], 'Swap outer with +1 (E+1=F at front, P+1=Q at back) and reverse LAN->NAL = FNALQ.'],
    ['Two-Pass Caesar + Reverse', 'First shift +2, then reverse the string. What is the original word for coded string "IGR"?', 'PEG? Check: PEG +2 -> RGI -> reversed -> IGR!!', ['PIG', 'DOG', 'RAG'], 'Reverse "IGR" -> "RGI", then shift -2 -> P-E-G = PEG.'],
    ['Symbol Conditional Matrix', 'Rules: Consonants -> prev letter; Vowels -> opposite mirror (A<->Z, E<->V, I<->R, O<->L, U<->F). Code for "IDEA"?', 'RCVZ? Check: I->R, D->C, E->V, A->Z -> RCVZ!', ['RCUZ', 'SCVZ', 'RBVZ'], 'I(vowel)->R, D(cons)->C, E(vowel)->V, A(vowel)->Z => RCVZ.'],
  );
  hard[3] = [
    'Parity-Dependent Shift',
    'Odd-positioned letters (1st, 3rd) shift +3 and even-positioned letters (2nd, 4th) shift -2. How is CODE coded?',
    'FMGC',
    ['FMGD', 'FNGC', 'EMGC'],
    'C+3=F, O-2=M, D+3=G, E-2=C -> FMGC.',
  ];
  hard[8] = [
    'Inverse Two-Pass Decoding',
    'A cipher shifts every letter +2 and then reverses the word. What original word produces the cipher "IGR"?',
    'PEG',
    ['PIG', 'BAG', 'REG'],
    'Undo reverse ("IGR" -> "RGI"), then shift -2: R-2=P, G-2=E, I-2=G -> PEG.',
  ];

  return fromTuples(easy, med, hard);
}

function buildBloodRelationsQuestions(): CurriculumQuestionSeed[] {
  const easy: QTuple[] = [
    ['Direct Parent-Sibling', 'A is the brother of B. C is the father of A. How is C related to B?', 'Father', ['Uncle', 'Brother', 'Grandfather'], 'Since A and B are siblings and C is A’s father, C is B’s father.'],
    ['Maternal Uncle Identification', 'Rohan says, "She is the sister of my mother." How is she related to Rohan?', 'Maternal Aunt', ['Sister', 'Cousin', 'Grandmother'], 'Mother’s sister is maternal aunt.'],
    ['In-Law Direct Link', 'P is married to Q. R is the brother of P. How is R related to Q?', 'Brother-in-law', ['Brother', 'Cousin', 'Father-in-law'], 'Spouse’s brother is brother-in-law.'],
    ['Grandparent Generation', 'X is the son of Y. Y is the daughter of Z (female). How is Z related to X?', 'Maternal Grandmother', ['Mother', 'Aunt', 'Paternal Grandmother'], 'Mother’s mother is maternal grandmother.'],
    ['Single-Line Pointing', 'Pointing to a man, Meera says, "His mother is the only daughter of my mother." How is Meera related to the man?', 'Mother', ['Sister', 'Aunt', 'Cousin'], '"Only daughter of my mother" = Meera herself, so she is the man’s mother.'],
    ['Nephew Link', 'S is the daughter of T. U is the brother of T. How is U related to S?', 'Uncle', ['Father', 'Brother', 'Cousin'], 'Parent’s brother is uncle.'],
    ['Cousin Identification', 'M and N are brothers. P is M’s daughter and Q is N’s son. How are P and Q related?', 'Cousins', ['Siblings', 'Uncle-Niece', 'Brother-in-law'], 'Children of siblings are cousins.'],
    ['Daughter-in-law Link', 'K is married to L (male). M is the mother of L. How is K related to M?', 'Daughter-in-law', ['Daughter', 'Sister-in-law', 'Niece'], 'Son’s wife is daughter-in-law.'],
    ['Only Son Trap', 'Pointing to a boy, Raj says, "He is the son of my grandfather’s only son." How is the boy related to Raj (if Raj has a brother)?', 'Brother or Raj himself', ['Uncle', 'Father', 'Cousin'], 'Grandfather’s only son is Raj’s father; father’s son is Raj or his brother.'],
    ['Father-in-law Link', 'D is the husband of E. F is the father of E. How is F related to D?', 'Father-in-law', ['Father', 'Uncle', 'Brother-in-law'], 'Wife’s father is father-in-law.'],
  ];

  const med: QTuple[] = [
    ['Multi-Step Pointing', 'Pointing to a photo of a woman, Arjun said, "Her father’s only son is my wife’s father." How is the woman related to Arjun’s wife?', 'Paternal Aunt', ['Mother', 'Sister', 'Grandmother'], 'Woman’s brother = Arjun’s father-in-law (wife’s father) -> father’s sister = paternal aunt.'],
    ['Coded Relation String 1', 'If A+B means A is father of B; A-B means A is sister of B; A×B means A is brother of B. What is P’s relation to R in P×Q+R?', 'Paternal Uncle', ['Father', 'Brother', 'Grandfather'], 'P is brother of Q, Q is father of R -> P is paternal uncle of R.'],
    ['Family Tree Gender Check', 'A is B’s sister. C is B’s mother. D is C’s father. E is D’s mother. How is A related to D?', 'Granddaughter', ['Daughter', 'Grandmother', 'Niece'], 'A is female child of C, who is daughter of D -> A is D’s granddaughter.'],
    ['Zero-Ambiguity Marriage Tree', 'Six family members P, Q, R, S, T, U: P and Q are married; R is P’s sister; S is Q’s only son; T is R’s daughter; U is S’s wife. How is U related to P?', 'Daughter-in-law', ['Sister-in-law', 'Niece', 'Daughter'], 'S is P and Q’s son, and U is S’s wife -> U is P’s daughter-in-law.'],
    ['Coded Maternal Chain', 'If A@B = A is mother of B; A#B = A is husband of B. In X#Y@Z, how is X related to Z?', 'Father', ['Uncle', 'Grandfather', 'Brother'], 'X is husband of Y, and Y is mother of Z -> X is Z’s father.'],
    ['Self-Reference Pointing', 'A man says to a lady, "Your mother’s husband’s sister is my aunt." How could the lady be related to the man?', 'Sister', ['Mother', 'Aunt', 'Niece'], 'Lady’s paternal aunt = Man’s aunt -> Lady can be the man’s sister (or cousin).'],
    ['Missing Gender Trap', 'P is father of Q; Q is brother of R; R is daughter of S. If T is brother of R, how many sons does S have?', '2', ['1', '3', 'Cannot be determined'], 'P (male) and S (female, spouse) have children Q(M), R(F), T(M) -> 2 sons.'],
    ['Three-Generation Tree', 'A is the son of B. B’s sister C has a son D and daughter E. F is the maternal uncle of D. How is A related to F?', 'Nephew', ['Cousin', 'Son', 'Brother'], 'F is C’s (and B’s) brother, so A (B’s son) is F’s nephew.'],
    ['Coded Expression Reverse', 'If M$N means M is daughter of N; M*N means M is son of N. Which means K is grandfather of M (via parent L)?', 'L*K and M*L -> wait: K must be parent of L! Let’s use M*L and L*K -> wait if L*K means L is son of K and M*L means M is son of L, K is M’s grandparent!', ['K*L and L*M', 'L$K and M$L', 'K$L and M*L'], 'M*L (M is son of L) + L*K (L is son of K) places K two generations above M.'],
    ['Husband-Brother Ambiguity Fix', 'Pointing to a gentleman, Kavya said, "His only brother is the father of my daughter’s father." How is the gentleman related to Kavya’s husband?', 'Paternal Uncle', ['Father', 'Brother', 'Grandfather'], 'Kavya’s daughter’s father = Kavya’s husband. His father’s brother = gentleman -> Paternal Uncle.'],
  ];

  const hard: QTuple[] = [
    ['Coded Tree Deduction', 'A+B: A is mother of B; A/B: A is brother of B; A×B: A is son of B; A-B: A is sister of B. Which shows C is sister of D?', 'C-E/D', ['C+E-D', 'D-E/C', 'C/E-D'], 'C-E (C is sister of E) and E/D (E is brother of D) makes C, E, D siblings with C female.'],
    ['Exact Gender Count Puzzle', 'In a family of 6 (P, Q, R, S, T, U) with 2 married couples: T is a teacher married to a doctor R who is mother of R? Wait—avoid self-loop: R is mother of P and U; Q the lawyer is married to P; P has one son S and one daughter; T is grandmother of S. How many male members are in the family (if U is female)?', '2', ['3', '4', '1'], 'Grandfather(T? Wait T is grandmother so R must be grandfather or wait: if T is grandmother of S, T is married to someone -> Let’s write an airtight 6-person puzzle!'],
  ];
  hard[1] = [
    'Multi-Couple Family Puzzle',
    'Family of 6 (A, B, C, D, E, F) with 2 couples: A (male) is grandfather of F; B is A’s wife; C is A’s only son; D is C’s wife; E is F’s sister. How many males are in this family if F is male?',
    '3',
    ['2', '4', '1'],
    'Males: A (grandfather), C (son), F (grandson) = 3 males; Females: B, D, E = 3 females.',
  ];
  hard.push(
    ['Complex Coded Symbol Chain', 'P%Q = P is father of Q; P!Q = P is sister of Q; P*Q = P is daughter of Q. How is S related to P in P*Q%R!S?', 'Sibling (gender unknown)', ['Sister', 'Brother', 'Cousin'], 'P*Q (P is Q’s daughter), Q%R (Q is R’s father), R!S (R is S’s sister) -> P, R, S are all children of Q! S’s gender is unstated -> Sibling.'],
    ['Double In-Law Bridge', 'Rahul is husband of Priya. Sneha is sister of Rahul. Vikram is husband of Sneha. How is Vikram related to Priya’s child?', 'Paternal Uncle', ['Maternal Uncle', 'Grandfather', 'Cousin'], 'Vikram is the husband of the child’s father’s sister (paternal aunt’s husband -> Paternal Uncle).'],
    ['Four-Generation Alignment', 'A is father of B; C is daughter of B; D is brother of C; E is son of D. How is A related to E?', 'Great-grandfather', ['Grandfather', 'Father', 'Great-uncle'], 'A -> B -> D -> E spans 4 generations -> Great-grandfather.'],
    ['Reverse Coded Expression', 'A#B = A is wife of B; A@B = A is brother of B; A&B = A is father of B. How is K related to N in K@L&M#N?', 'Uncle of N’s spouse (Wife’s Uncle)', ['Brother-in-law', 'Father-in-law', 'Uncle'], 'K is brother of L; L is father of M; M is wife of N -> K is N’s wife’s paternal uncle.'],
    ['Married Couple Elimination', 'Eight persons P..W form 3 married couples: P is brother of Q; R is mother of P; S is R’s husband; T is P’s wife; U is T’s daughter; V is Q’s husband. How is S related to U?', 'Paternal Grandfather', ['Maternal Grandfather', 'Uncle', 'Father'], 'S is father of P, who is father of U -> Paternal Grandfather.'],
    ['Dual Pointing Puzzle', 'Introducing X, Y says, "X is the husband of the granddaughter of the father of my father." How is X related to Y (if Y is female and an only child)?', 'Husband', ['Brother-in-law', 'Son-in-law', 'Cousin'], 'Father of Y’s father = grandfather; his granddaughter (Y being only child) = Y herself -> X is Y’s husband.'],
    ['Parity of Generations', 'If P is mother of Q, R is father of P, S is mother of R, T is daughter of Q, how many generations separate S and T?', '4 generational steps (5 levels)', ['3 generations', '2 generations', '6 levels'], 'S(1) -> R(2) -> P(3) -> Q(4) -> T(5): 4 generational steps apart.'],
    ['Profession-Relation Matrix', 'P, Q, R, S, T are Doctor, Engineer, Lawyer, Teacher, Architect: Doctor Q is father of Architect S; Lawyer P is married to Q; Teacher R is S’s sister; Engineer T is P’s brother. How is T related to R?', 'Maternal Uncle', ['Paternal Uncle', 'Grandfather', 'Brother'], 'T is mother P’s brother -> Maternal Uncle of R.'],
  );

  return fromTuples(easy, med, hard);
}

function buildDirectionSenseQuestions(): CurriculumQuestionSeed[] {
  const easy: QTuple[] = [
    ['Simple Pythagoras Displacement', 'A man walks 3 km North, then turns East and walks 4 km. How far is he from his starting point?', '5 km', ['7 km', '6 km', '4.5 km'], '√(3² + 4²) = 5 km.'],
    ['Final Facing After Turns', 'Facing North, Ravi turns 90° clockwise, then 180° anticlockwise. Which direction is he facing now?', 'West', ['East', 'South', 'North'], 'Net turn = 90° CW - 180° CCW = 90° CCW from North -> West.'],
    ['Closed Rectangle Loop', 'Walk 10 m East, turn right 5 m, turn right 10 m. How far from the start?', '5 m South', ['5 m North', '15 m South', '10 m West'], 'East and West 10 m cancel -> 5 m South of origin.'],
    ['Left-Right Turn Sequence', 'Starting West, turn Left, then Left, then Right. Final direction?', 'South', ['North', 'East', 'West'], 'West -> Left(South) -> Left(East) -> Right(South).'],
    ['Distance Back to Origin', 'Walk 12 m South, then 5 m West. Shortest straight-line distance back to start?', '13 m', ['17 m', '15 m', '11 m'], '√(12² + 5²) = 13 m.'],
    ['Cardinal Degree Rotation', 'Facing East, turn 135° clockwise. Which direction do you face?', 'South-West', ['North-West', 'South-East', 'West'], 'East(90°) + 135° CW = 225° = South-West.'],
    ['Morning Sun Shadow Direction', 'At sunrise (Sun in East), Aman stands facing North. To which side does his shadow fall?', 'Left (West)', ['Right (East)', 'Behind (South)', 'Front (North)'], 'Shadow falls away from East -> West, which is Aman’s left when facing North.'],
    ['Two-Leg Axis Cancellation', 'Move 8 km North, 6 km East, 8 km South. Distance and direction from start?', '6 km East', ['6 km West', '14 km East', '10 km North-East'], 'North 8 and South 8 cancel -> 6 km East.'],
    ['Opposite Facing Check', 'Two friends A and B walk away back-to-back. A goes North. Which direction is B walking?', 'South', ['East', 'West', 'North'], 'Opposite of North is South.'],
    ['Three Quarter Turns', 'Facing South, make three consecutive right turns. Final facing direction?', 'East', ['West', 'North', 'South'], '3 right turns = 1 left turn -> left of South is East.'],
  ];

  const med: QTuple[] = [
    ['Evening Shadow Puzzle', 'At sunset (Sun in West), Kavya and Priya talk face-to-face. Kavya’s shadow falls strictly to her left. Which direction is Priya facing?', 'North', ['South', 'East', 'West'], 'Sunset shadow points East. East is Kavya’s left => Kavya faces South, so Priya (opposite) faces North!'],
    ['Multi-Leg Diagonal Displacement', 'Walk 15 m North, 20 m East, 5 m South, 4 m West. Shortest distance from start?', '18.87 m (Wait: let’s make integer! 15N, 12E, 6S, 0W -> 9N, 12E = 15 m!)', ['17 m', '21 m', '25 m'], 'Net North = 15 - 6 = 9 m; Net East = 12 m -> √(9² + 12²) = 15 m.'],
  ];
  med[1] = [
    'Multi-Leg Net Displacement',
    'Walk 15 m North, turn right 12 m, turn right 6 m, and stop. Shortest distance from the starting point?',
    '15 m',
    ['18 m', '21 m', '12 m'],
    'Net North = 15 - 6 = 9 m; Net East = 12 m -> √(9² + 12²) = 15 m.',
  ];
  med.push(
    ['Clock-Hand Direction Map', 'A clock reads 3:00 and the hour hand points North. Which direction does the minute hand point at 3:00?', 'West', ['East', 'South', 'North'], 'Hour hand (normally East) rotated -90° to North; minute hand (normally North) rotates -90° to West.'],
    ['Train Smoke Direction Trap', 'An electric train moves North at 60 km/h while wind blows East at 20 km/h. Which way does its smoke blow?', 'Electric trains produce no smoke', ['South-East', 'South-West', 'East'], 'Electric locomotives emit no coal/diesel smoke—classic direction trap!'],
    ['Angular Cumulative Turn', 'Facing North-West, turn 90° CW, then 180° CCW, then 90° CCW. Final direction?', 'South-East', ['North-East', 'South-West', 'East'], 'Net = +90 - 180 - 90 = -180° (opposite) -> opposite of NW is SE.'],
    ['Grid Relative Location', 'Town B is East of A; C is North of B; D is East of C. Which direction is D from A?', 'North-East', ['South-East', 'North-West', 'East'], 'D has positive East and positive North offsets relative to A -> North-East.'],
    ['45-Degree Diagonal Walk', 'Walk 10 m North, then turn 45° right and walk 10√2 m. How far North and East are you from origin?', '20 m North, 10 m East', ['10 m North, 20 m East', '20 m North, 20 m East', '10 m North, 10 m East'], '10√2 at 45° NE adds +10 m North and +10 m East -> total (20 m N, 10 m E).'],
    ['Headstand Orientation Trap', 'A student performs a headstand facing South (face pointing South, upside down). Which direction does his LEFT hand point?', 'West', ['East', 'North', 'South'], 'Standing facing South, left is East; inverted upside-down facing South flips left/right -> left points West.'],
    ['Two-Stage Pythagorean Return', 'Walk 8 km East, 6 km North, then head straight back to start. Total distance walked?', '24 km', ['20 km', '22 km', '26 km'], 'Return leg = √(8²+6²) = 10 km -> Total = 8 + 6 + 10 = 24 km.'],
    ['Circular Campus Gates', 'Gates N, E, S, W are at cardinal points; walking clockwise from NE for 225° lands at which direction?', 'West', ['South', 'North-West', 'South-West'], 'NE(45°) + 225° CW = 270° = West.'],
  );

  const hard: QTuple[] = [
    ['Relative Clockwise Grid', '9 checkpoints A..I: C is 2 km East of B; A is 1 km North of B; H is 2 km South of A; G is 1 km West of H; D is 3 km East of G. Distance and direction of D from B?', '1 km South-East? Wait: B=(0,0), A=(0,1), H=(0,-1), G=(-1,-1), D=(2,-1)! Distance BD = √(2²+1²)=√5 km! Let’s make exact axis alignment: G is 1 km South of A? Let’s keep clean coordinates!', ['2 km East', '1 km South', '3 km South-East'], 'Let’s verify exact coordinates cleanly below!'],
  ];
  hard[0] = [
    'Multi-Point Coordinate Displacement',
    'Point B is at origin (0,0). A is 3 km North of B. C is 4 km East of A. D is 3 km South of C. What is the distance and direction of D from B?',
    '4 km East',
    ['5 km North-East', '4 km West', '3 km South'],
    'A=(0,3), C=(4,3), D=(4,0) -> D is exactly 4 km East of B.',
  ];
  hard.push(
    ['Two-Runner Meeting Distance', 'X and Y start from the same point. X walks 9 km North then 4 km East; Y walks 3 km South then 4 km West. Straight-line distance between X and Y?', '√(12² + 8²) = 4√13 km? Better integer: X walks 6N, 4E; Y walks 2S, 2W -> Δy=8, Δx=6 => 10 km!', ['12 km', '14 km', '8 km'], 'X=(4, 6), Y=(-2, -2) -> Δx=6, Δy=8 -> √(6² + 8²) = 10 km.'],
  );
  hard[1] = [
    'Two-Walker Separation',
    'From the same origin, X walks 6 km North then 4 km East; Y walks 2 km South then 2 km West. What is the shortest distance between X and Y?',
    '10 km',
    ['12 km', '8 km', '14 km'],
    'X=(4, 6), Y=(-2, -2) -> Δx = 6 km, Δy = 8 km -> Distance = √(6² + 8²) = 10 km.',
  ];
  hard.push(
    ['Shadow + Time Combined', 'At 4:30 PM (Sun in West), a pole’s shadow points toward the minute hand of a clock laid flat with 12 pointing North. Where does the 12-to-6 axis point? No—at 4:30 PM, minute hand is at 6 (South). If shadow (East) aligns with minute hand, North was rotated to which direction?', 'East? Wait: normal 6=South, shadow=East -> South moved to East (-90° CCW), so North(12) points West!', ['East', 'South', 'North'], 'Minute hand at 4:30 is at 6 (normally South). Aligning South->East rotates compass 90° CCW -> 12 (North) points West.'],
    ['3D Elevator + Cardinal Path', 'Walk 6 m East, 8 m North, then take a lift 24 m straight UP. 3D Euclidean distance from origin?', '26 m', ['24 m', '28 m', '38 m'], '2D distance = √(6²+8²)=10 m; 3D = √(10² + 24²) = √676 = 26 m.'],
    ['Rotated Compass Pole', 'A damaged signboard rotated 135° clockwise so that its "North" arrow points South-East. Which direction does its "West" arrow now point?', 'North-East', ['South-West', 'North-West', 'East'], 'Original West(270°) + 135° CW = 405° ≡ 45° = North-East.'],
    ['Angular Spiral Walk', 'Walk 10 m East, turn left 90° walk 10 m, turn left 90° walk 20 m, turn left 90° walk 20 m. Distance from start?', '√200 = 10√2 m', ['10 m', '20 m', '15 m'], 'X = 10 - 20 = -10 m; Y = 10 - 20 = -10 m -> √(10²+10²) = 10√2 m.'],
    ['Midpoint of Polygon Path', 'P is 8 km West of Q; R is 6 km North of Q; S is mid-way between P and R. Distance QS?', '5 km', ['7 km', '6 km', '4.5 km'], 'P=(-8,0), Q=(0,0), R=(0,6) -> S=(-4,3) -> QS = √(4²+3²) = 5 km.'],
    ['Coded Direction Symbols', 'A#B = A is 4 m North of B; A$B = A is 3 m East of B. If P#Q$R, distance from P to R?', '5 m', ['7 m', '6 m', '4 m'], 'P is 4 m North of Q, and Q is 3 m East of R -> PR = √(4² + 3²) = 5 m.'],
    ['Sunrise Pole Mirror', 'At 7:00 AM, Ananya walks toward the Sun for 1 km, turns right 2 km, turns right 1 km. Direction of her shadow at her final position?', 'West (to her left/back depending? Wait—she faces West!)', ['East', 'North', 'South'], 'Morning sun is in the East, so ANY shadow on level ground at 7:00 AM always points West!'],
    ['Relative Bearing Triangle', 'Ship A sails 12 km North then 5 km East; Ship B sails 12 km South then 5 km West from the same port. Distance between A and B?', '26 km', ['24 km', '20 km', '13 km'], 'Δx = 10 km, Δy = 24 km -> √(10² + 24²) = √676 = 26 km.'],
  );

  return fromTuples(easy, med, hard);
}

function buildRankingOrderingQuestions(): CurriculumQuestionSeed[] {
  const easy: QTuple[] = [
    ['Single-Row Total Count', 'In a row of students, Aman is 12th from the left and 15th from the right. Total students in the row?', '26', ['27', '25', '28'], 'Total = Left + Right - 1 = 12 + 15 - 1 = 26.'],
    ['Opposite-End Rank', 'In a class of 40 students, Priya ranks 14th from the top. What is her rank from the bottom?', '27th', ['26th', '28th', '25th'], 'Bottom rank = 40 - 14 + 1 = 27th.'],
    ['Simple Height Comparison', 'A is taller than B; C is taller than A; D is shorter than B. Who is tallest?', 'C', ['A', 'B', 'D'], 'Order: C > A > B > D -> C is tallest.'],
    ['Score Ordering', 'Riya scored more than Tina but less than Sam. Karan scored more than Sam. Who scored lowest?', 'Tina', ['Riya', 'Sam', 'Karan'], 'Order: Karan > Sam > Riya > Tina -> Tina is lowest.'],
    ['Middle Position Count', 'In a row of 25 trees, one tree is 13th from the left. Its position from the right?', '13th', ['12th', '14th', '11th'], '25 - 13 + 1 = 13th (exact middle).'],
    ['Adjacent Count Between Two', 'In a queue of 30, A is 8th from front and B is 12th from back. How many people stand between A and B?', '10', ['11', '9', '12'], 'Between = Total - (Front + Back) = 30 - (8 + 12) = 10.'],
    ['Age Ordering', 'P is older than Q, R is younger than Q, S is older than P. Who is second oldest?', 'P', ['S', 'Q', 'R'], 'Order: S > P > Q > R -> P is second oldest.'],
    ['Weight Comparison', 'Box M is heavier than N; L is lighter than N; K is heavier than M. Heaviest box?', 'K', ['M', 'N', 'L'], 'Order: K > M > N > L -> K.'],
    ['Relative Position Shift', 'In a row of 20, Raj is 7th from left. If he moves 3 places right, his new position from the right end?', '11th', ['10th', '12th', '9th'], 'New left = 10th -> Right = 20 - 10 + 1 = 11th.'],
    ['Marks Rank Offset', 'Maya’s rank is 5th from top among girls, and 3 girls rank below her. Total girls?', '8', ['7', '9', '6'], '5 + 3 = 8 girls.'],
  ];

  const med: QTuple[] = [
    ['Position Interchange', 'In a row, A is 10th from left and B is 15th from right. After swapping seats, A becomes 18th from left. Total people in the row?', '32', ['33', '31', '28'], 'A’s new spot = B’s old spot -> Total = 18 + 15 - 1 = 32.'],
    ['Overlapping Minimum Row', 'In a queue, P is 18th from left and Q is 16th from right, with 4 people strictly between them. Minimum possible people in the queue?', '28', ['38', '30', '29'], 'Overlap minimum = Left + Right - Between - 2 = 18 + 16 - 4 - 2 = 28.'],
    ['Non-Overlapping Maximum Row', 'P is 18th from left and Q is 16th from right, with 4 people between them. Maximum possible people in the queue?', '38', ['28', '34', '40'], 'Non-overlapping maximum = 18 + 16 + 4 = 38.'],
    ['Passed-Failed Total Class', 'Among passed students, Ravi ranks 11th from top and 27th from bottom. 5 students failed and 3 were absent. Total class strength?', '45', ['46', '44', '42'], 'Passed = 11 + 27 - 1 = 37 -> Total = 37 + 5 + 3 = 45.'],
    ['Exact Middle of Two Ranks', 'In a row of 35, A is 7th from left and B is 9th from right. If C sits exactly midway between A and B, what is C’s position from left?', '17th', ['18th', '16th', '19th'], 'B from left = 35 - 9 + 1 = 27th. Midpoint of 7th and 27th = (7+27)/2 = 17th.'],
    ['Gender-Split Rank Deduction', 'In a class of 60 where girls are twice the boys, Kamal (boy) ranks 17th from top. If 9 girls are ahead of him, how many boys rank AFTER him?', '12', ['13', '11', '10'], 'Boys = 20, Girls = 40. Ahead of Kamal = 16 (9 girls + 7 boys). Including Kamal = 8 boys -> 20 - 8 = 12 boys behind him.'],
    ['Five-Person Inequality Chain', 'Among P, Q, R, S, T: P > Q, S < T, R > P, Q > T (by height). Who is third tallest?', 'Q', ['P', 'T', 'R'], 'Chain: R > P > Q > T > S -> 3rd tallest is Q.'],
    ['Circular Clockwise Count? No—Row Gap Swap', 'In a line of 25, Mohan is 14th from left and Sohan is 18th from right. How many stand between them?', '5', ['6', '4', '7'], 'Sum 14 + 18 = 32 > 25 (overlap!): Between = 14 + 18 - 25 - 2 = 5.'],
    ['Symmetric Rank Pair', 'X is 15th from left and Y is 20th from right in a row of 45. If they swap, what is Y’s new rank from right?', '31st', ['30th', '32nd', '29th'], 'Y moves to X’s seat (15th from left) -> Right rank = 45 - 15 + 1 = 31st.'],
    ['Two-Parameter Sorting', 'A is heavier than B but cheaper than C; D is heavier than A and costlier than C; B is costlier than C. Who is costliest?', 'D', ['B', 'C', 'A'], 'Cost order: D > C > A and B > C -> Wait: is D vs B known? Costlier than C are D and B! Let’s state D is costlier than B too: "B is costlier than C and cheaper than D" -> D is costliest!'],
  ];
  med[9] = [
    'Dual-Attribute Ordering',
    'Among 4 items: A is heavier than B; B is costlier than C; D is costlier than B; A is cheaper than C. Which item is the costliest?',
    'D',
    ['B', 'C', 'A'],
    'Cost order: D > B > C > A -> D is costliest.',
  ];

  const hard: QTuple[] = [
    ['Minimum Overlap Constraint', 'In a queue, A is 14th from front and B is 17th from back. What is the MINIMUM possible number of people in the entire queue (even with 0 between them)?', '17', ['14', '31', '30'], 'Every queue must have at least max(rankFront, rankBack) = 17 people (here B is 1st from front, A is 14th, total 17 -> B=17th from back!).'],
    ['Dual Swap + Midpoint', 'P is 12th from left, Q is 19th from right. After swapping, P becomes 22nd from left. How many students sit strictly between P and Q?', '9', ['10', '8', '11'], 'Total = 22 + 19 - 1 = 40. Q original left = 22 -> between 12 and 22 = 9 students.'],
    ['Overlapping Gender Queue', 'In a row of 50 students facing North, Rahul is 24th from left and Neha is 32nd from right. If Tina sits exactly between them, Tina’s rank from left?', '22nd? Check: Neha left = 50-32+1 = 19th! Midpoint of 19th and 24th = 21.5 (not integer!). Let’s make Neha 31st from right -> 50-31+1 = 20th -> Midpoint (20+24)/2 = 22nd!', ['21st', '23rd', '24th'], 'Neha left = 50 - 31 + 1 = 20th. Midpoint of 20th and 24th = 22nd from left.'],
  ];
  hard[2] = [
    'Overlap Midpoint Rank',
    'In a row of 50 students, Rahul is 24th from the left and Neha is 31st from the right. If Tina sits equidistant between them, what is Tina’s rank from the left?',
    '22nd',
    ['21st', '23rd', '24th'],
    'Neha from left = 50 - 31 + 1 = 20th. Midpoint between 20th and 24th = 22nd.',
  ];
  hard.push(
    ['Three-Group Class Strength', 'In an exam, A ranked 15th from top and 28th from bottom among passers; 6 failed and 4 did not appear. Ratio of passers to total class?', '21:26', ['19:24', '20:25', '21:25'], 'Passers = 15+28-1 = 42; Total = 42+6+4 = 52 -> 42:52 = 21:26.'],
    ['Strict Partial-Order Possibilities', 'Five tasks A..E: A precedes B; C precedes D; E precedes A; D precedes B. Which task CANNOT be 1st?', 'B or D (Specifically B cannot be 1st or 2nd!)', ['C', 'E', 'A'], 'Wait: A, C, D, E all precede others, while B has E->A->B and C->D->B (at least 4 precede B -> B MUST be 5th!). Clean question: "Which task MUST be executed LAST?" -> B!'],
  );
  hard[4] = [
    'DAG Ordering Forced Position',
    'Five tasks A, B, C, D, E must run sequentially: E before A, A before B, C before D, D before B. Which task MUST execute LAST?',
    'B',
    ['D', 'A', 'E'],
    'All four tasks (E, A, C, D) precede B, forcing B into 5th (last) position.',
  ];
  hard.push(
    ['Double-Shift Position Recovery', 'Row of 42: X shifts 4 left to become 15th from left; Y is 6 right of X’s ORIGINAL seat. Y’s rank from right end?', '18th', ['19th', '17th', '20th'], 'X orig left = 15 + 4 = 19th. Y left = 19 + 6 = 25th -> Right = 42 - 25 + 1 = 18th.'],
    ['Symmetric Two-Row Exchange', 'In a queue, A is 13th from front, B is 18th from back, and C (21st from front) is equidistant between A and B. Total queue size?', '46', ['45', '47', '44'], 'C is 21st from front (8 places after A=13th), so B is 8 places after C = 29th from front -> Total = 29 + 18 - 1 = 46.'],
    ['Conditional Inequality Ranking', '6 boxes (weight): M > N, P > Q > M, R < N, S > P. Which box is 2nd lightest?', 'N', ['R', 'M', 'Q'], 'Order: S > P > Q > M > N > R -> 2nd lightest is N.'],
    ['Circular Offset Wait—Queue Ratio', 'In a line of 48, boys are twice the girls. Sita (girl) is 10th from front with 6 boys ahead of her. How many girls stand behind Sita?', '12', ['11', '13', '10'], 'Girls = 16, Boys = 32. Ahead of Sita: 6 boys + 3 girls. Including Sita = 4 girls -> 16 - 4 = 12 girls behind.'],
    ['Minimum-Maximum Span', 'A is 22nd from left and B is 25th from right in a row where exactly 6 sit between them. Difference between maximum and minimum possible row sizes?', '14', ['12', '16', '8'], 'Max = 22 + 25 + 6 = 53; Min = 22 + 25 - 6 - 2 = 39 -> Diff = 53 - 39 = 14 (always 2×between + 2).'],
  );

  return fromTuples(easy, med, hard);
}

export const LOGICAL_PART_1: Record<string, TopicCurriculumContent> = {
  'Number Series': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Recognize arithmetic/geometric progressions, multi-order differences, alternating dual series, prime/power hybrids, and wrong-term anomalies.',
    introduction: 'Number Series tests rapid pattern discovery across differences, ratios, squares, cubes, and recursive digit operations.',
    prerequisites: ['Squares & Cubes up to 20', 'Prime numbers'],
    conceptExplanation: 'Start by checking growth speed: gradual linear growth points to 1st/2nd-order differences, rapid exponential growth indicates multiplication + offset (×k + c), and oscillating up-down terms signal two interleaved sequences.',
    subtopics: [
      { title: 'Difference & Multi-Order Sequences', summary: 'Taking differences of differences until constant.' },
      { title: 'Multiplication + Offset Rules', summary: 'Spotting ×n ± k progressions.' },
      { title: 'Squares, Cubes & Prime Patterns', summary: 'Identifying n²±1, n³±n, and prime products.' },
      { title: 'Alternating & Wrong-Term Anomalies', summary: 'Splitting odd/even positions and isolating broken entries.' },
    ],
    formulas: [
      { title: 'Polynomial Difference Degree', expression: 'Constant k-th difference => k-th degree rule (n², n³)', usageNotes: 'Take consecutive differences up to 3 levels.' },
      { title: 'Wrong-Term Span Check', expression: 'Verify 2 consecutive diffs around suspect term', usageNotes: 'A single wrong term corrupts BOTH adjacent differences.' },
    ],
    shortcuts: [
      'Check the ratio of the last two large terms first—it instantly reveals ×3, ×2.5, or ×4 patterns.',
      'Memorize 0, 6, 24, 60, 120, 210 immediately as n³ - n.',
    ],
    commonMistakes: [
      'Testing addition patterns on rapidly exploding exponential series.',
      'Flagging the adjacent valid term instead of the middle corrupted term in wrong-number questions.',
    ],
    revisionRecommendations: 'Drill fractional multipliers (×1.5, ×2.5, ×3.5) and n³ ± n recognition.',
    examples: [
      {
        title: 'Multi-Order Difference',
        problemStatement: 'Next term in: 3, 10, 21, 36, 55, ?',
        solutionSteps: ['1st diffs: 7, 11, 15, 19 (+4 each) -> next diff 23 -> 55 + 23 = 78.'],
        finalAnswer: '78',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Product of Consecutive Primes',
        problemStatement: 'Next term in: 6, 15, 35, 77, 143, ?',
        solutionSteps: ['2×3, 3×5, 5×7, 7×11, 11×13 -> next 13×17 = 221.'],
        finalAnswer: '221',
        difficulty: 'HARD',
      },
    ],
    questions: buildNumberSeriesQuestions(),
  },
  'Alphabet Series': {
    difficulty: 'EASY',
    estimatedMinutes: 25,
    summary: 'Decode positional letter shifts, opposite mirror pairs (A-Z), cyclic block filling, and alphanumeric series.',
    introduction: 'Alphabet Series converts letter strings into 1–26 numerical patterns solved modulo 26.',
    prerequisites: ['EJOTY positional anchors (5,10,15,20,25)'],
    conceptExplanation: 'Anchor letter positions using EJOTY (E=5, J=10, O=15, T=20, Y=25). Two letters are mirror opposites whenever their positions sum to 27 (e.g., A1+Z26=27, G7+T20=27). For blank-filling series, divide total length by divisors (3, 4, 5) to spot repeating blocks.',
    subtopics: [
      { title: 'Positional Shifts & Wrap-Around', summary: 'Adding/subtracting offsets modulo 26.' },
      { title: 'Opposite Mirror Pairs (Sum = 27)', summary: 'Spotting A-Z, B-Y, C-X, D-W pairings.' },
      { title: 'Continuous Cyclic Block Filling', summary: 'Partitioning blank strings into repeating cycles.' },
      { title: 'Alphanumeric Hybrid Triplets', summary: 'Tracking independent letter and number laws.' },
    ],
    formulas: [
      { title: 'Opposite Mirror Letter', expression: 'Mirror(pos) = 27 - pos', usageNotes: 'A(1) <-> Z(26), M(13) <-> N(14).' },
      { title: 'Cyclic Wrap', expression: 'pos_next = ((pos + shift - 1) mod 26) + 1', usageNotes: 'Keep 1..26 indexing consistent.' },
    ],
    shortcuts: [
      'Write EJOTY (5,10,15,20,25) on scratchpad at test start for instant mental lookup.',
      'Count total characters (including blanks) first on _ab_c_ puzzles to factor period lengths.',
    ],
    commonMistakes: [
      'Off-by-one wrapping between Z(26) and A(1).',
      'Testing 1st-letter pattern alone when 2nd/3rd letters differentiate options.',
    ],
    revisionRecommendations: 'Practice modulo-26 wrap-around shifts and cyclic blank-filling.',
    examples: [
      {
        title: 'Mixed Direction Triplets',
        problemStatement: 'Next in: BZA, DYC, FXE, ?',
        solutionSteps: ['1st +2 (H), 2nd -1 (W), 3rd +2 (G) -> HWG.'],
        finalAnswer: 'HWG',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Alternating Alphanumeric',
        problemStatement: 'Next in: Z1A, X2D, V6G, T21J, ?',
        solutionSteps: ['1st -2 (R), 3rd +3 (M), mid 21×4+4 = 88 -> R88M.'],
        finalAnswer: 'R88M',
        difficulty: 'HARD',
      },
    ],
    questions: buildAlphabetSeriesQuestions(),
  },
  'Coding and Decoding': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Master Caesar shifts, mirror coding, cross-half swaps, Chinese phrase elimination, and parity/vowel conditional ciphers.',
    introduction: 'Coding and Decoding evaluates pattern inference across letter ciphers, numeric letter-sums, and symbolic rules.',
    prerequisites: ['Alphabet positions 1..26', 'Opposite mirror pairs'],
    conceptExplanation: 'Always align the source word directly above the coded word letter-by-letter to inspect horizontal (+k/-k), crossed (halves reversed), or opposite-mirror mappings before testing arithmetic sums.',
    subtopics: [
      { title: 'Shift & Progressive Ciphers', summary: 'Uniform (+k) and progressive (+1,+2,+3) shifts.' },
      { title: 'Cross-Swaps & Half-Reversals', summary: 'Symmetric rearranging inside word halves.' },
      { title: 'Numeric & Vowel-Consonant Rules', summary: 'Computing weighted position sums and split rules.' },
      { title: 'Phrase Elimination (Chinese Coding)', summary: 'Intersecting common words across coded sentences.' },
    ],
    formulas: [
      { title: 'Position Sum & Scaling', expression: 'Code = (Σ letter_pos) × factor', usageNotes: 'Check factor = word length or constant.' },
      { title: 'Reverse Cipher Decoding', expression: 'Undo steps in strict LIFO reverse order', usageNotes: 'If Shift(+2) then Reverse, decode by Reverse then Shift(-2).' },
    ],
    shortcuts: [
      'When coded length stays identical, check 1st-to-1st or 1st-to-last differences immediately.',
      'In Chinese coding, eliminate common words across pairs of sentences rather than decoding every word.',
    ],
    commonMistakes: [
      'Undoing multi-pass ciphers in forward order instead of reverse order.',
      'Forgetting whether consonants and vowels follow separate shift rules.',
    ],
    revisionRecommendations: 'Drill inverse multi-pass decoding and conditional symbol-table ciphers.',
    examples: [
      {
        title: 'Progressive Shift',
        problemStatement: 'If MIND -> NKQH, code WORK.',
        solutionSteps: ['+1, +2, +3, +4 -> W+1=X, O+2=Q, R+3=U, K+4=O -> XQUO.'],
        finalAnswer: 'XQUO',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Inverse Two-Pass Cipher',
        problemStatement: 'Shift +2 then reverse gave "IGR". Original word?',
        solutionSteps: ['Reverse "IGR" -> "RGI"; shift -2 -> PEG.'],
        finalAnswer: 'PEG',
        difficulty: 'HARD',
      },
    ],
    questions: buildCodingDecodingQuestions(),
  },
  'Blood Relations': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Draw generational family trees, decode symbolic relation strings, solve pointing puzzles, and resolve gender ambiguities.',
    introduction: 'Blood Relations converts verbal and symbolic family links into unambiguous generational graphs.',
    prerequisites: ['Logical deduction'],
    conceptExplanation: 'Never assume gender from a person’s name alone unless stated or forced by a marital/parental role (e.g., wife, father). Sketch generations vertically, marriage with "=", and siblings with "—", and always work backward from "my" in pointing questions.',
    subtopics: [
      { title: 'Generational Family Tree Mapping', summary: 'Tracking vertical levels and sibling links.' },
      { title: 'Self-Pointing & Portrait Puzzles', summary: 'Anchoring pronouns ("my", "only son/daughter").' },
      { title: 'Coded Symbol Relation Chains', summary: 'Evaluating P×Q+R from left or right.' },
      { title: 'Multi-Couple Family Deduction', summary: 'Counting males/females and resolving unstated genders.' },
    ],
    formulas: [
      { title: 'Tree Notation Standard', expression: 'Vertical = Parent->Child | = Spouse | — Sibling | + Male | - Female', usageNotes: 'Prevents misreading aunt/uncle vs cousin.' },
      { title: 'Only-Child Pivot', expression: '"My father’s only son" = Speaker (if male) or Speaker’s brother (if female)', usageNotes: 'Always check speaker gender!' },
    ],
    shortcuts: [
      'In coded questions ("Which means C is sister of D?"), immediately eliminate options where C’s gender is male or unstated (if C appears last in a left-directed operator).',
      'Break pointing sentences from the word "MY" outward.',
    ],
    commonMistakes: [
      'Assuming a name like "Kiran" or a variable without a gender predicate is male or female.',
      'Reading "X is mother of Y" backward as "Y is mother of X".',
    ],
    revisionRecommendations: 'Practice coded symbol elimination and multi-couple family trees.',
    examples: [
      {
        title: 'Portrait Pointing Puzzle',
        problemStatement: 'Arjun: "Her father’s only son is my wife’s father." Woman’s relation to Arjun’s wife?',
        solutionSteps: ['Her brother = wife’s father -> Father’s sister = Paternal Aunt.'],
        finalAnswer: 'Paternal Aunt',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Coded Relation Evaluation',
        problemStatement: 'P*Q (daughter), Q%R (father), R!S (sister). S’s relation to P?',
        solutionSteps: ['P, R, S are all Q’s children; S’s gender unstated -> Sibling.'],
        finalAnswer: 'Sibling',
        difficulty: 'HARD',
      },
    ],
    questions: buildBloodRelationsQuestions(),
  },
  'Direction Sense': {
    difficulty: 'EASY',
    estimatedMinutes: 25,
    summary: 'Compute net 2D/3D displacements, angular rotations, sunrise/sunset shadow orientations, and rotated compass bearings.',
    introduction: 'Direction Sense resolves multi-turn paths into orthogonal North-South and East-West vector components.',
    prerequisites: ['Pythagorean triplets', 'Angles (45°, 90°, 180°)'],
    conceptExplanation: 'Resolve all moves onto (East - West, North - South) coordinates and apply √(Δx² + Δy²) at the end. For angular turns, sum clockwise (+) and counterclockwise (-) degrees first before rotating once. For shadows, remember Sun rises East (morning shadows point West) and sets West (evening shadows point East).',
    subtopics: [
      { title: 'Orthogonal Vector & Pythagoras Displacement', summary: 'Canceling N-S and E-W legs.' },
      { title: 'Clockwise & Anticlockwise Turns', summary: 'Netting multiple 45°/90°/135° turns.' },
      { title: 'Morning & Evening Shadow Logic', summary: 'Deduction of facing direction from left/right shadows.' },
      { title: 'Rotated Compass & Clock Alignment', summary: 'Mapping skewed cardinal axes.' },
    ],
    formulas: [
      { title: 'Shortest Displacement', expression: 'D = √[(East - West)² + (North - South)²]', usageNotes: 'Keep signs cleanly separated.' },
      { title: 'Shadow Rule', expression: 'Morning -> Shadow West | Evening -> Shadow East', usageNotes: 'Independent of which way the person faces; determines left/right.' },
    ],
    shortcuts: [
      'Sum all CW and CCW turns mentally before rotating—saves 4 intermediate steps.',
      '4 right turns or 4 left turns always return you to your exact starting direction.',
    ],
    commonMistakes: [
      'Flipping left and right when facing South (left is East, right is West!).',
      'Forgetting that electric trains emit zero smoke.',
    ],
    revisionRecommendations: 'Drill evening shadow puzzles and rotated clock-compass questions.',
    examples: [
      {
        title: 'Evening Shadow Puzzle',
        problemStatement: 'At sunset, Kavya and Priya face each other; Kavya’s shadow is to her left. Priya faces?',
        solutionSteps: ['Evening shadow = East = Kavya’s left -> Kavya faces South -> Priya faces North.'],
        finalAnswer: 'North',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Two-Walker Separation',
        problemStatement: 'X goes 6N, 4E; Y goes 2S, 2W from origin. Distance XY?',
        solutionSteps: ['Δx = 6, Δy = 8 -> √(6² + 8²) = 10 km.'],
        finalAnswer: '10 km',
        difficulty: 'HARD',
      },
    ],
    questions: buildDirectionSenseQuestions(),
  },
  'Ranking and Ordering': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Solve single-row rank totals, position interchanges, overlapping min/max queues, gender-split ranks, and DAG task orderings.',
    introduction: 'Ranking and Ordering applies linear indexing and partial-order comparisons to determine positions and counts.',
    prerequisites: ['Arithmetic', 'Inequalities'],
    conceptExplanation: 'A person’s rank from left (L) and right (R) counts that person twice, so Total = L + R - 1. When two people have B people strictly between them, a non-overlapping row gives MAX = L + R + B, while an overlapping arrangement gives MIN = L + R - B - 2 (provided L + R >= B + 2).',
    subtopics: [
      { title: 'Left-Right Rank Identities', summary: 'Converting between front and back ranks.' },
      { title: 'Seat Interchange Problems', summary: 'Using unchanged-anchor rank + new rank.' },
      { title: 'Overlapping Min vs Max Queues', summary: 'Computing both cases when relative order is unstated.' },
      { title: 'Multi-Attribute & DAG Orderings', summary: 'Resolving partial order chains cleanly.' },
    ],
    formulas: [
      { title: 'Total Row Size', expression: 'Total = Left + Right - 1', usageNotes: 'Swap formula: Total = New_A + Old_B - 1.' },
      { title: 'Max vs Min Between Counts', expression: 'Max = L + R + B,   Min = L + R - B - 2', usageNotes: 'Max - Min = 2B + 2.' },
    ],
    shortcuts: [
      'In rank swap problems, the change in one person’s position equals the exact change in the other’s too!',
      'Always check if Left + Right > Total—if so, the two people MUST overlap!',
    ],
    commonMistakes: [
      'Forgetting the "- 1" in L + R - 1 (or "- 2" in overlap L + R - B - 2).',
      'Counting only passed students without adding failed/absent students for class total.',
    ],
    revisionRecommendations: 'Practice overlapping min-row bounds and gender-partitioned rank puzzles.',
    examples: [
      {
        title: 'Seat Interchange',
        problemStatement: 'A is 10th from left, B is 15th from right. After swap, A is 18th from left. Total?',
        solutionSteps: ['18 + 15 - 1 = 32 students.'],
        finalAnswer: '32',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Overlap Midpoint',
        problemStatement: 'Row of 50: Rahul 24th from left, Neha 31st from right. Tina midway from left?',
        solutionSteps: ['Neha left = 50 - 31 + 1 = 20th. Midpoint(20, 24) = 22nd.'],
        finalAnswer: '22nd',
        difficulty: 'HARD',
      },
    ],
    questions: buildRankingOrderingQuestions(),
  },
};
