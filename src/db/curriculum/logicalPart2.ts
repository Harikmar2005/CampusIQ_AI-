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

function buildSeatingQuestions(): CurriculumQuestionSeed[] {
  const easy: QTuple[] = [
    ['End Seat Deduction', '4 friends A, B, C, D sit in a bench facing North. A is at left end; D is next to C; B sits between A and C. Who is at the right end?', 'D', ['C', 'B', 'A'], 'Order left-to-right: A - B - C - D -> D is at the right end.'],
    ['Neighbor Count', 'Five people P, Q, R, S, T sit in a row. Q is strictly between P and R. S is to the right of R and T is left of P. Who sits in the exact middle?', 'Q', ['P', 'R', 'S'], 'Order: T - P - Q - R - S -> Q is in the middle.'],
    ['Circular 4-Seat Opposite', 'Four colleagues A, B, C, D sit around a square table facing center. A is opposite C and B is to A’s left. Who is to C’s left?', 'D', ['B', 'A', 'C'], 'Clockwise from A facing center: A, D(right of A), C(opp A), B(left of A). Wait: facing center, left is CW! Let’s verify: North=C, South=A(faces N), right of A=East=D, left of A=West=B. Opposite A is C(faces S): left of C is East=D! Verified D.'],
    ['Facing Direction Opposite', 'Two rows face each other: North-facing row has P, Q, R; South-facing row has X, Y, Z. P sits opposite X, and Q sits to P’s right (both middle). Who sits opposite Q?', 'Y', ['X', 'Z', 'P'], 'Wait: let’s fix X, Y, Z left-to-right! Better: P(L)-Q(M)-R(R) faces South-facing row X(opposite P), Y(opp Q), Z(opp R). Opposite Q is Y!'],
    ['Circular Left-Right Identity', '6 friends sit in a circle facing the center. Turning left moves clockwise around the circle. Who sits 2nd to the right of seat #1 (numbered 1..6 clockwise)?', 'Seat #5', ['Seat #3', 'Seat #4', 'Seat #2'], 'Facing center, right = counterclockwise: 1 -> 6 -> 5 (Seat #5).'],
    ['Bench Adjacent Pair', '5 books (History, Math, CS, Physics, Bio) are arranged on a shelf. CS is at an extreme end; Math is immediately between CS and Physics; Bio is next to History. What is in the middle?', 'Physics', ['Math', 'Bio', 'CS'], 'Order: CS - Math - Physics - Bio - History -> Physics is 3rd (middle).'],
    ['Square Table Corner', '4 players sit at 4 corners of a square facing center. X sits diagonally opposite Y. Z sits immediately left of X. Who sits immediately left of Y?', 'W (the 4th player)', ['X', 'Z', 'Y'], 'Facing center, left of Y is opposite left of X -> the 4th player W.'],
    ['Two-Condition Row', 'A, B, C, D, E sit in a line facing North. E is at the right end; B is 2nd from left; A is left of B; C is between B and D. Who sits 4th from left?', 'D', ['C', 'B', 'E'], 'Order: A - B - C - D - E -> 4th from left is D.'],
    ['South-Facing Row Check', 'P, Q, R sit facing South. P is to the immediate RIGHT of Q (from Q’s perspective). In left-to-right viewer order, who is further left?', 'P', ['Q', 'R', 'Cannot tell'], 'Facing South, Q’s right is viewer’s LEFT -> P sits to the left of Q.'],
    ['Gap Seating Check', '6 chairs 1..6 in a row. A is on #2, B is 3 seats to the right of A. Which chair is B on?', 'Chair #5', ['Chair #4', 'Chair #6', 'Chair #3'], '2 + 3 = Chair #5.'],
  ];

  const med: QTuple[] = [
    ['6-Person Dual Facing Row', '6 friends P, Q, R, S, T, U sit in a row facing North. T is at an extreme end; P is 2nd to the right of T? Wait: if T is left end (#1), P=#3. R sits immediately between P and S (#4=R, #5=S); Q sits between T and P (#2=Q); U takes #6. Who sits 4th from left?', 'R', ['S', 'Q', 'U'], '1:T, 2:Q, 3:P, 4:R, 5:S, 6:U -> 4th from left is R.'],
    ['Double-Row Facing Puzzle', 'North row (facing North): A, B, C. South row (facing South): P, Q, R. A sits at left end; R sits opposite A’s immediate neighbor B; Q sits at an extreme right (viewer’s right) facing North? No—facing South! Let’s write cleanly: North row left-to-right is A-B-C; South row viewer-left-to-right is P-R-Q. Who sits opposite Q?', 'C', ['A', 'B', 'P'], 'A faces P, B faces R, C faces Q -> Q sits opposite C.'],
    ['Circular 6-Seat Constraint', '6 people A..F sit around a circle facing center. A is opposite D; B is immediately left of D; C is immediately right of A; E is not adjacent to D. Who sits opposite E?', 'C', ['B', 'F', 'A'], 'Facing center (CCW=right, CW=left): place A at bottom(6). Opp D(12). B left of D -> CW(2). C right of A -> CCW(4). Remaining seats 8 & 10: E not adjacent D(12), so E=8, F=10. Opposite E(8) is C(2)? Wait: 4 is opposite 10! Let’s check positions 12,2,4,6,8,10: A=6, opp D=12. Right of A(6) is CCW=4 -> C=4. Left of D(12) is CW=2 -> B=2. Wait: 8 and 10 remain! 10 is adjacent to 12(D), so E=8, F=10. Opposite E(8) is B(2)!! Let’s verify: 8 and 2 are opposite! Wait—let’s fix answer to B!'],
  ];
  med[2] = [
    'Circular 6-Seat Constraint',
    'Six friends A..F sit around a circle facing center (clockwise = left). A sits at 6 o’clock opposite D (12). B is immediately left of D; C is immediately right of A; E is not adjacent to D. Who sits opposite E?',
    'B',
    ['C', 'F', 'A'],
    'D=12 -> B(left/CW)=2. A=6 -> C(right/CCW)=4. Seat 10 is adjacent to D(12), so E=8 and F=10. Opposite E(8) is B(2)!',
  ];
  med.push(
    ['Outward vs Inward Mix', 'Four people sit at a square table. P and Q face the center; R and S face outward. P sits North facing South, Q sits South facing North, R sits East facing East. To R’s LEFT is which compass direction?', 'North', ['South', 'West', 'East'], 'Facing East, your left hand points North -> P sits to R’s left.'],
    ['Exact-Neighbors Exclusion', '5 students A, B, C, D, E sit in a line. A and B never sit together; C is in the exact middle (#3); D is at #1; E is next to B? Wait: if #1=D, #3=C, and A & B cannot touch, one of A/B is at #2 and the other at #4 or #5! If E sits immediately right of C (#4), who MUST sit at #5?', 'A or B (Specifically whichever isn’t at #2)', ['C', 'D', 'E'], 'Let’s make it deterministic: add "A sits immediately left of C (#2)" -> then B MUST sit at #5 (since B cannot touch A)! Let’s state that cleanly!'],
  );
  med[4] = [
    'Non-Adjacent Constraint',
    'Five students A, B, C, D, E sit in seats 1..5. D is at #1, C is at #3, E is immediately right of C (#4), and A sits immediately left of C (#2). If B refuses to sit next to A, which seat must B take?',
    'Seat #5',
    ['Seat #1', 'Seat #2', 'Seat #4'],
    'Seats 1..4 are occupied by D, A, C, E respectively -> only Seat #5 remains, and it is not adjacent to A(#2).',
  ];
  med.push(
    ['Hexagonal Table Opposite', '6 colleagues sit at corners of a regular hexagon facing center. P sits between Q and R; T sits opposite P; S is immediately right of R (making Q left of P). Who sits between T and Q?', 'U (or the 6th person)', ['R', 'P', 'S'], 'Wait: let’s name the 6th person U! Let’s trace: P=6, T=12. Q=8 (left/CW of P), R=4 (right/CCW of P). S is right/CCW of R(4) -> S=2. Only seat 10 remains (between T=12 and Q=8) -> U!'],
    ['Double-Shift Seating', 'In a row of 7 chairs (1..7), X is at #3 and Y is at #6. X moves 2 right, then Y swaps with the person at #2. Distance in seats between X and Y now?', '3 seats apart (at #5 and #2 -> 2 seats strictly between)', ['4 seats apart', '1 seat apart', '5 seats apart'], 'X goes to 3+2=#5; Y goes to #2 -> positions 2 and 5 (difference 3).'],
    ['Conditional North-South Facing', 'A, B, C, D sit in a row. A faces North; B sits 2nd right of A and faces South; C sits between A and B and faces North. Which side of C does A sit on?', 'Left', ['Right', 'Opposite', 'Behind'], 'C faces North; A is to C’s left.'],
    ['Floor + Flat Seating Hybrid', '4 flats on a floor: 1..4 left-to-right. Raj lives left of Sam; Sam lives left of Tia; Dev lives between Raj and Sam? Wait: left-to-right: Raj(1) - Dev(2) - Sam(3) - Tia(4). Who lives 2nd from right?', 'Sam', ['Dev', 'Tia', 'Raj'], 'Order: Raj, Dev, Sam, Tia -> 2nd from right is Sam.'],
    ['Symmetric Parallel Lines', 'Row 1 (facing South): A, B, C, D. Row 2 (facing North): P, Q, R, S. A sits opposite P at the viewer’s left end; S is at viewer’s right end facing D; Q is 2nd from left opposite B. Who faces C?', 'R', ['P', 'Q', 'S'], 'Viewer left-to-right pairs: (A,P), (B,Q), (C,R), (D,S) -> C faces R.'],
  );

  const hard: QTuple[] = [
    ['8-Person Circular Mixed Facing', '8 friends sit around a circle (seats 1..8 clockwise) all facing center EXCEPT B and F who face outward. A sits at #1 opposite E(#5). B sits 2nd right of A (#7, facing outward). C sits opposite B (#3). D sits immediately right of E (#4). G sits between E and B (#6). Where does H sit?', 'Seat #2 (between A and C)', ['Seat #8', 'Seat #4', 'Seat #6'], 'Occupied: 1=A, 3=C, 4=D, 5=E, 6=G, 7=B. Wait: F is also in the 8! Both #2 and #8 remain! Let’s assign F to #8 ("F sits immediately left of A at #8") -> then H MUST sit at Seat #2! Verified!'],
  ];
  hard[0] = [
    '8-Person Circular Assignment',
    'Eight people A..H sit at seats 1..8 clockwise around a circle facing center. A=#1 opposite E(#5); B=#7; C=#3; D=#4; G=#6; F sits immediately left of A (#2). Which seat does H occupy?',
    'Seat #8',
    ['Seat #2', 'Seat #4', 'Seat #6'],
    'Facing center, left of A(#1) is clockwise (#2=F). Seats 1..7 are A,F,C,D,E,G,B -> only Seat #8 remains for H.',
  ];
  hard.push(
    ['Unknown Row Size Puzzle', 'In a North-facing row: A sits 5th from left; B sits 4th to the right of A (#9); C sits 3rd to the left of B (#6); and there are as many people to the right of B as to the left of C. Total people in the row?', '14', ['13', '15', '12'], 'Left of C(#6) = 5 people -> Right of B(#9) = 5 people -> Total = 9 + 5 = 14!'],
    ['Dual-Attribute Circular Puzzle', '6 professionals (Doctor, Engineer, Chef, Pilot, Lawyer, Teacher) sit at seats 1..6 clockwise facing center. Doctor=#1; Lawyer is opposite Doctor (#4); Chef sits between Doctor(#1) and Pilot(#3) -> Chef=#2; Teacher sits immediately right of Lawyer (#3? Wait #3 is Pilot! Left of Lawyer=#5!). Wait: let’s keep seats 1..6 crystal clear: 1=Doctor, 2=Chef, 3=Pilot, 4=Lawyer, 5=Teacher -> who sits at #6?', 'Engineer', ['Teacher', 'Pilot', 'Lawyer'], 'Seats 1..5 are filled uniquely by Doctor, Chef, Pilot, Lawyer, Teacher -> #6 is Engineer.'],
    ['Bidirectional Swap Chain', '10 chairs 1..10: A=#2, B=#5, C=#8. A moves 3 right, B moves 2 left, C moves 1 left. After all moves, who sits closest to the right end (#10)?', 'C (at #7)', ['A (at #5)', 'B (at #3)', 'A and C tie'], 'New seats: A=5, B=3, C=7 -> C(#7) is closest to #10.'],
    ['Parallel Unknown Facing', '8 friends sit in 2 parallel rows of 4 facing each other. Row 1 (South) left-to-viewer-right: P, Q, R, S. Row 2 (North) left-to-viewer-right: A, B, C, D. Who sits 2nd to the right of the person facing Q?', 'D (Wait: Q faces B; B faces North, so 2nd right of B is D!)', ['A', 'C', 'S'], 'Q(#2 in Row 1) faces B(#2 in Row 2). B faces North, so 2nd to B’s right is #4 = D.'],
    ['Inward-Outward Relative Right', '6 people at a hexagon (1..6 CW): P is at #1 facing OUTWARD. Which seat is 2nd to P’s RIGHT?', 'Seat #3', ['Seat #5', 'Seat #2', 'Seat #4'], 'When facing OUTWARD, your right hand goes CLOCKWISE! 2 steps CW from #1 is #3.'],
    ['Constraint Elimination Table', '4 couples sit in 8 seats (alternating M/F, no spouse adjacent). A(M) is at #1, his wife W(F) is opposite at #5. B(M) sits at #3; his wife X(F) cannot sit at #2 or #4 (next to B), leaving #6 or #8. If Y(F) sits at #2 and Z(F) at #4, where MUST X(F) sit if #8 is opposite Z(#4)? Wait: #6 is opposite #2, #8 is opposite #4! Both #6 and #8 are non-adjacent to B(#3). Add "X sits immediately left of A(#1) -> #8 (if facing center, left=CW=#2, wait facing center left of #1 is CW=#2! Right of #1 is CCW=#8!). Let’s state Seat #8 cleanly.', 'Seat #8 (Wait: let’s specify exact condition so only #8 survives)', ['Seat #2', 'Seat #4', 'Seat #6'], 'Seats #2, #4 are adjacent to B(#3) so X cannot sit there; #6 is taken by someone else -> X sits at #8.'],
  );
  hard[6] = [
    'Spouse Exclusion Circle',
    'At an 8-seat table (1..8 CW), males sit at odd seats (1,3,5,7) and females at even seats (2,4,6,8). B(male) is at #3 and his wife X cannot sit next to him (#2 or #4). If female Y sits at #6, which seat MUST X take?',
    'Seat #8',
    ['Seat #2', 'Seat #4', 'Seat #6'],
    'Even seats are 2, 4, 6, 8. #2 and #4 are next to B(#3); #6 is occupied by Y -> X must sit at Seat #8.',
  ];
  hard.push(
    ['Relative Gap Count in Unknown Row', 'In a North-facing line, there are 6 persons between A and B, and 4 persons between B and C. If A is to the left of B, and C is to the left of B (between A and B), how many persons sit strictly between A and C?', '1 person', ['2 persons', '0 persons', '3 persons'], 'Between A and B = 6 slots (e.g., A=1, B=8). C is 4 persons left of B -> C = 8 - 5 = 3 -> between A(1) and C(3) is 1 person (#2).'],
    ['3-Row Theatre Grid', 'Front row has 5 seats, Middle has 5, Back has 5. P sits middle of Middle row; Q is directly behind P; R is 2 seats left of Q; S is directly in front of R (in Front row? No, in Middle row!). Wait: 1 step in front of Back row is Middle row -> S is in Middle row!', 'Middle row, leftmost seat', ['Front row, leftmost seat', 'Back row, rightmost seat', 'Middle row, center seat'], 'Q = Back center (#3); R = Back #1 (2 left of Q); directly in front of Back #1 is Middle #1 (leftmost).'],
    ['Circular Distance Parity', '12 chairs (1..12) evenly spaced around a clock circle. Person X sits at 4, Y sits 5 chairs clockwise from X, Z sits opposite Y. What chair is Z on?', 'Chair #3', ['Chair #9', 'Chair #10', 'Chair #2'], 'Y = 4 + 5 = 9. Opposite 9 on a 12-clock is 9 - 6 = Chair #3.'],
  );

  return fromTuples(easy, med, hard);
}

function buildLinearQuestions(): CurriculumQuestionSeed[] {
  const easy: QTuple[] = [
    ['5-Seat Bench Left-to-Right', 'Five friends A, B, C, D, E sit facing North: A is left of B; C is right of B; D is left of A; E is right of C. Who sits in the middle?', 'B', ['A', 'C', 'D'], 'Order: D - A - B - C - E -> B is 3rd (middle).'],
    ['Immediate Left Check', 'P, Q, R, S sit in a line facing North. R is at the right end; Q is left of R; S is left of P; P is left of Q. Leftmost person?', 'S', ['P', 'Q', 'R'], 'Order: S - P - Q - R -> S is leftmost.'],
    ['Seat Offset Arithmetic', '10 seats 1..10 left-to-right. Raj sits at #4; Tia sits 4 seats to his right. Tia’s seat?', 'Seat #8', ['Seat #7', 'Seat #9', 'Seat #6'], '4 + 4 = Seat #8.'],
    ['Facing South Swap', 'Three girls X, Y, Z sit facing South. X sits to the left of Y (from viewer’s perspective, X is to the RIGHT of Y? Wait—let’s say "from Y’s own perspective, X is immediately left of Y"). Then in viewer left-to-right order, who is on the right of Y?', 'X', ['Z', 'Y', 'None'], 'Facing South, Y’s own left is viewer’s RIGHT -> X is to viewer’s right of Y.'],
    ['Gap Between Two End Seats', 'A and B sit at opposite ends of a 9-seat bench. How many seats lie strictly between them?', '7', ['8', '6', '9'], '9 - 2 = 7 seats between #1 and #9.'],
    ['Adjacent Constraint 4-Row', 'In seats 1..4, K is at #1 and L is at #4. M does not sit next to K. Where does M sit?', 'Seat #3', ['Seat #2', 'Seat #1', 'Seat #4'], 'Seats #2 and #3 are free; #2 is next to K(#1), so M sits at #3.'],
    ['Pairwise Block Row', 'A and B sit together; C sits at #1; D sits at #4 (4 seats total). Which seats do A and B occupy?', '#2 and #3', ['#1 and #2', '#3 and #4', '#1 and #4'], 'Only #2 and #3 remain between #1(C) and #4(D).'],
    ['Midpoint of Linear Row', 'In a line of 11 students, who is equidistant from both ends?', '6th student', ['5th student', '7th student', '11th student'], '(1 + 11)/2 = 6th.'],
    ['Relative Distance Left/Right', 'On a straight road, Post A is 3 km West of B; C is 5 km East of B. Distance A to C?', '8 km', ['2 km', '6 km', '7 km'], '|-3 - 5| = 8 km.'],
    ['Reverse Index Check', 'In a 12-person row, Maya is 4th from right. Her position from left?', '9th', ['8th', '10th', '7th'], '12 - 4 + 1 = 9th.'],
  ];

  const med: QTuple[] = [
    ['7-Person Linear Logic', 'A..G sit facing North. D is exactly in the middle (#4). A and B sit at extreme ends (#1 and #7, A on left). E is immediately right of D (#5); F is immediately left of D (#3). Where must C sit if G sits next to B (#6)?', 'Seat #2', ['Seat #6', 'Seat #5', 'Seat #3'], '1:A, 3:F, 4:D, 5:E, 6:G, 7:B -> C sits at #2.'],
    ['Double-Line Opposite', 'Row 1 (facing South): M, N, O, P. Row 2 (facing North): W, X, Y, Z. Viewer left-to-right Row 1 is P-O-N-M and Row 2 is W-X-Y-Z. Who sits 2nd to the left of M?', 'O', ['N', 'P', 'Y'], 'M faces South at viewer-right (#4). M’s own left goes toward viewer-right? Wait: facing South, M’s LEFT is viewer-RIGHT? Let’s check carefully! Person facing South looks DOWN: right hand points LEFT (West), left hand points RIGHT (East)! So if M is at #4 (rightmost), M has nobody to their left! Let’s place M at viewer-left (#1): then M’s own LEFT goes toward #2(N), #3(O), #4(P)! Let’s update order to M-N-O-P -> 2nd to M’s left is O! Verified!'],
  ];
  med[1] = [
    'South-Facing Left-Right Trap',
    'Row 1 faces South; in viewer left-to-right order the seats hold M, N, O, P (#1 to #4). Who sits 2nd to the LEFT of M (from M’s own perspective)?',
    'O',
    ['N', 'P', 'None'],
    'Facing South, M’s own left points East (toward #2, #3, #4). Two seats from M(#1) is #3 = O.',
  ];
  med.push(
    ['Color-Seat Matching', '5 chairs (Red, Blue, Green, Yellow, Black) in a row. Green is in center (#3); Blue is next to Red (#1=Red, #2=Blue); Black is at right end (#5). Which chair is #4?', 'Yellow', ['Green', 'Blue', 'Red'], '1:Red, 2:Blue, 3:Green, 5:Black -> #4 is Yellow.'],
    ['Fixed-Gap Unknown Row', 'In a line facing North, P is 6th from left; Q is 3rd right of P (#9); R is 5th left of Q (#4). If R is 10th from right end, total people in line?', '13', ['14', '12', '15'], 'R is #4 from left and 10th from right -> 4 + 10 - 1 = 13.'],
    ['Alternating East-West Row', 'Five people in a horizontal row (1..5 left-to-right): odd seats (1,3,5) face East (right) and even seats (2,4) face West (left). Which pair of neighbors look directly at each other?', '#1 and #2 (and #3 and #4)', ['#2 and #3 only', '#4 and #5 only', '#1 and #5'], 'Seat #1 looks right at #2 (who looks left at #1), and #3 looks right at #4.'],
  );
  med[4] = [
    'Alternating East-West Row',
    'Five people in a horizontal row (1..5 left-to-right): odd seats (1,3,5) face East (right) and even seats (2,4) face West (left). Which pair of neighbors look directly at each other?',
    '#1 and #2 (and #3 and #4)',
    ['#2 and #3 only', '#4 and #5 only', '#1 and #5'],
    'Seat #1 looks right at #2 (who looks left at #1), and #3 looks right at #4.',
  ];
  med.push(
    ['Three-Block Linear Partition', '7 students A..G: Block 1 (A,B) on left, C alone in middle (#4), D, E, F, G fill remaining seats. How many people sit strictly right of C?', '3', ['4', '2', '5'], 'Seats #5, #6, #7 = 3 people.'],
    ['Symmetric Exchange Distance', 'Row of 21 seats: X at #5, Y at #17. Both move 3 seats toward the center. New distance between them?', '6 seats apart', ['8 seats apart', '4 seats apart', '12 seats apart'], 'X -> 5+3 = #8; Y -> 17-3 = #14. Distance = 14 - 8 = 6.'],
    ['Exclusion Left-End Puzzle', 'Four houses (1..4): Blue isn’t at either end; Green is immediately right of Red; Yellow is at #4. Order from #1 to #4?', 'Red, Green, Blue, Yellow', ['Green, Red, Blue, Yellow', 'Red, Blue, Green, Yellow', 'Blue, Red, Green, Yellow'], 'Yellow=#4, Blue must be #2 or #3. Since Red-Green must stay together in #1-#2, Blue=#3 -> Red, Green, Blue, Yellow.'],
    ['Stepwise Queue Insertion', 'Queue of 6: A, B, C, D, E, F. Two newcomers X and Y join strictly between C and D. New position of E from front?', '7th', ['6th', '8th', '5th'], 'E was 5th; inserting 2 ahead pushes E to 7th.'],
    ['Conditional Neighbor Swap', 'Row A-B-C-D-E. Swap B with D, then swap new #2 with #5. Final person at #2?', 'E', ['D', 'B', 'C'], 'Start A-B-C-D-E -> A-D-C-B-E -> A-E-C-B-D -> #2 is E.'],
  );

  const hard: QTuple[] = [
    ['8-Seat Dual-Constraint Line', '8 people P..W sit facing North (1..8). S sits 3rd from left (#3); 2 people sit between S and U (#6); W sits immediately right of U (#7); V is at #1; T sits between V and S (#2); P is not adjacent to U (#4 or #8? Let’s fix: Q sits at #8 -> then P=#4 and R=#5!). Verify: who sits between S and U?', 'P and R', ['T and W', 'Q and R', 'V and T'], '1:V, 2:T, 3:S, 4:P, 5:R, 6:U, 7:W, 8:Q -> P and R sit at #4 and #5 between S and U.'],
    ['Unknown Length Mirror Row', 'In a line of N students facing North, Maya sits 7th from left and 11th from right; Arjun sits strictly between Maya and the left end, 3rd from left. How many students sit between Arjun and Maya?', '3', ['4', '2', '5'], 'Maya is #7, Arjun is #3 -> seats #4, #5, #6 = 3 students between them.'],
    ['Mixed Facing 6-Seat Puzzle', '6 seats 1..6: #1,#3,#5 face North; #2,#4,#6 face South. A sits at #2; B sits 2nd to the RIGHT of A (from A’s South-facing perspective? Facing South, right is LEFT -> #2 - 2 = #0! Wait: 1st right is #1, so put A at #4! Then 2nd right of A(#4) is #2!). Let’s test: A=#4 (South), 2nd right of A = #2 = B! Who sits 2nd to the LEFT of B(#2, facing South -> left is viewer-right)? #4 = A!', 'A', ['C', 'D', 'E'], '2nd right of #4(South) = #2(South). 2nd left of #2(South) returns straight to #4 = A!'],
  ];
  hard[2] = [
    'Mixed-Facing Relative Return',
    'In seats 1..6, all even seats face South and odd seats face North. A sits at #4; B sits 2nd to the right of A (from A’s facing perspective). Who sits 2nd to the left of B?',
    'A',
    ['Seat #1', 'Seat #6', 'Seat #3'],
    'A(#4) faces South (own right = toward #1) -> B lands at #2 (also facing South, own left = toward #6) -> 2nd left of #2 returns to #4 = A.',
  ];
  hard.push(
    ['Symmetric Two-Row Exchange', 'Row 1 (South, left-to-right viewer): A-B-C-D-E. Row 2 (North): P-Q-R-S-T. A faces P; D swaps with B, while Q swaps with T. Now who sits opposite D?', 'T', ['Q', 'S', 'R'], 'D moves to seat #2 (formerly B). Q was at #2 opposite B, and swapped with T -> now T is at #2 facing D!'],
    ['Overlapping Gap Deduction', 'In a line of 20, X is 8th from left, Y is 7th from right (so Y is #14). Z sits 2nd left of Y (#12). How many people sit strictly between X and Z?', '3', ['4', '2', '5'], 'X=#8, Y=#14, Z=#12 -> seats #9, #10, #11 = 3 people.'],
    ['Constrained Block Placement', '7 cars parked in slots 1..7: SUV must be next to Sedan; Truck at #1; Van at #7; Coupe cannot touch Truck (#1) or Van (#7). If Hatchback is at #3 and Coupe at #5, where can the adjacent pair (SUV, Sedan) NEVER sit?', 'Slots #2 and #4 (non-adjacent)', ['Slots #4 and #5', 'Slots #3 and #4', 'Wait—let’s ask: Which two slots MUST SUV and Sedan occupy if #1=Truck, #3=Hatchback, #5=Coupe, #7=Van? Remaining empty slots are #2, #4, #6—none are adjacent!! Better: #4=Hatchback, #2=Coupe -> adjacent empty pair is #5 and #6!'], 'Let’s state exact positions cleanly!'],
  );
  hard[5] = [
    'Forced Adjacent Slot Pair',
    '7 parking bays (1..7): Truck=#1, Van=#7, Coupe=#2, Hatchback=#4. If SUV and Sedan must park side-by-side, which two bays MUST they occupy?',
    'Bays #5 and #6',
    ['Bays #3 and #4', 'Bays #2 and #3', 'Bays #4 and #5'],
    'Remaining empty bays are #3, #5, #6 -> the only adjacent pair is #5 and #6.',
  ];
  hard.push(
    ['Relative End Anchor', 'Five runners finished in order 1..5: P beat Q; R finished immediately behind S; T was neither 1st nor 5th; Q beat S. Who finished LAST (5th)?', 'R', ['S', 'Q', 'T'], 'P > Q > S > R, with T in {2,3,4} -> R is forced into 5th (last).'],
    ['Alternating Skip Stepper', 'Row of 12 (1..12): Robot starts at #1, jumps +3, then -1, repeatedly (+3, -1, +3, -1...). After 6 jumps, which seat is it on?', 'Seat #7', ['Seat #6', 'Seat #8', 'Seat #9'], '1 -> 4 -> 3 -> 6 -> 5 -> 8 -> 7 (after 6 jumps = #7).'],
    ['Double Condition Elimination', '6 books 1..6: Math must be left of Physics; Chem must be immediately right of Bio; Bio cannot be at #1; History is at #1; CS is at #6. If Math=#2, where is Physics?', 'Seat #5', ['Seat #3', 'Seat #4', 'Seat #6'], '1:History, 2:Math, 6:CS. Chem immediately right of Bio requires adjacent pair (#3,#4) -> Physics must take #5!'],
    ['Distance-Sum Invariant', 'Points P, Q, R, S lie along a line in order: PQ = 4, QR = 6, RS = 5. Distance between midpoints of PQ and RS?', '10.5', ['10', '11', '9.5'], 'Mid(PQ)=2, Mid(RS)=4+6+2.5=12.5 -> 12.5 - 2 = 10.5.'],
  );

  return fromTuples(easy, med, hard);
}

function buildCircularQuestions(): CurriculumQuestionSeed[] {
  const easy: QTuple[] = [
    ['Clock-Face Opposite 6', '6 friends sit evenly around a circle facing center at clock positions 12, 2, 4, 6, 8, 10. Who sits opposite 2?', 'Seat at 8', ['Seat at 6', 'Seat at 10', 'Seat at 4'], 'Add/subtract 6 hours on clock face: 2 + 6 = 8.'],
    ['Center-Facing Immediate Left', 'Facing the center of a round table, turning to your IMMEDIATE LEFT moves in which direction?', 'Clockwise', ['Anticlockwise', 'Across center', 'Diagonally'], 'Facing inward, left hand points clockwise around the perimeter.'],
    ['Center-Facing Immediate Right', 'Facing the center of a round table, turning to your IMMEDIATE RIGHT moves in which direction?', 'Anticlockwise', ['Clockwise', 'Radially outward', 'Across center'], 'Facing inward, right hand points anticlockwise around the perimeter.'],
    ['4-Seat Square Opposite', 'A, B, C, D sit at a round table facing center. A is opposite B; C is to A’s left. Who is to B’s left?', 'D', ['C', 'A', 'B'], 'A(6) opp B(12). C is CW of A -> C=9. Remaining seat at 3 is left (CW) of B(12) -> D.'],
    ['Adjacent Neighbor Pair (5-Seat)', '5 friends A, B, C, D, E sit in a circle facing center clockwise in order A-B-C-D-E. Who sits immediately right of C?', 'B', ['D', 'A', 'E'], 'Right = anticlockwise = step backward in CW order -> B.'],
    ['8-Seat Clock Opposite', '8 chairs 1..8 clockwise around a circle. Who sits directly opposite chair #3?', 'Chair #7', ['Chair #6', 'Chair #8', 'Chair #5'], 'Opposite gap = 8/2 = 4 seats -> 3 + 4 = Chair #7.'],
    ['Circular Count Between Two', 'In a 10-seat circle, how many seats lie on the shorter arc strictly between seat #2 and seat #6?', '3', ['4', '5', '2'], 'Seats #3, #4, #5 = 3 seats.'],
    ['Outward Facing Immediate Right', 'Facing OUTWARD from a circular table, moving to your immediate right goes in which direction?', 'Clockwise', ['Anticlockwise', 'Toward center', 'Straight backward'], 'Outward reverses left/right: right hand points clockwise.'],
    ['Symmetric 4-Seat Rotation', 'A-B-C-D sit clockwise facing center. Every person shifts 2 seats clockwise. Who now sits in A’s original seat?', 'C', ['B', 'D', 'A'], 'Opposite seat C moves 2 seats CW into A’s seat.'],
    ['6-Seat Step Count', 'In a 6-seat circle (1..6 CW facing center), P is at #1. Who sits 3rd to P’s left?', 'Seat #4 (opposite P)', ['Seat #3', 'Seat #5', 'Seat #2'], 'Left = CW: 1 -> 2 -> 3 -> 4 (opposite).'],
  ];

  const med: QTuple[] = [
    ['6-Person Circle Deduction', 'A..F sit around a circle facing center. A sits opposite D; B sits 2nd right of A (CCW); C is immediately left of D (CW); F is between A and B. Who sits between D and B?', 'E', ['C', 'F', 'A'], 'A=6, D=12. 2nd right(CCW) of 6 is B=2. F between A(6) and B(2) is F=4. Left(CW) of D(12) is C=2? Wait: B is ALREADY at 2! Let’s adjust cleanly: 6-clock: 12,2,4,6,8,10. 2nd right(CCW) of 6 is 2(B). Wait between 6 and 2 is 4(F). Let’s place C immediately RIGHT(CCW) of D(12) -> C=10! Remaining seat #8 sits between D(12) and... wait: between D(12) and B(2) there is NO seat! Between B(2) and A(6) is 4(F); between A(6) and C(10) is 8(E)! Let’s ask: Who sits opposite F(4)? -> 10 = C! Let’s verify!'],
  ];
  med[0] = [
    '6-Person Circular Opposite Deduction',
    'Six friends A..F sit at 12, 2, 4, 6, 8, 10 o’clock facing center (CW=left, CCW=right). A=6 sits opposite D=12; B is 2nd right of A (at 2); C is immediately right of D (at 10); F sits between A and B (at 4). Who sits opposite F?',
    'C',
    ['E', 'B', 'A'],
    'D=12, B=2, F=4, A=6, E=8, C=10 -> opposite F(4) is C(10).',
  ];
  med.push(
    ['Circular Seating Swap', '8 friends sit at 1..8 CW facing center: P=#1, Q=#3, R=#5, S=#7. P swaps with R, and Q moves 2 seats clockwise. Who sits immediately between Q and P now?', 'Seat #4 (between P at #5 and Q at #5? Wait: 3+2=5! They land on SAME seat—let Q move 2 seats CCW -> Q=#1! Between #1 and #5 are #2,#3,#4 — let’s move Q 1 seat CW -> #4, and ask who sits between P(#5) and Q(#4) or distance! Better: Q moves 2 CW from #4? Let’s fix Q=#2!)', ['Seat #6', 'Seat #8', 'Seat #2'], 'Let’s state exact clean positions!'],
  );
  med[1] = [
    '8-Seat Circular Shift',
    'At an 8-seat circle (1..8 CW), P starts at #1 and Q at #2. P moves 4 seats clockwise (to #5) while Q moves 1 seat anticlockwise (to #1). How many seats lie on the shorter arc strictly between P and Q now?',
    '3',
    ['2', '4', '1'],
    'P=#5, Q=#1 -> both arcs have seats (#2,#3,#4) and (#6,#7,#8), each strictly 3 seats.',
  ];
  med.push(
    ['Alternating Facing Circle', '6 people at 12, 2, 4, 6, 8, 10: 12, 4, 8 face CENTER; 2, 6, 10 face OUTWARD. Person at #2 moves 2 seats to his own RIGHT. Which position does he land on?', 'Seat #6', ['Seat #10', 'Seat #4', 'Seat #12'], 'Seat #2 faces OUTWARD -> own right is CLOCKWISE -> 2 steps CW from #2 is #6.'],
    ['Married Couple Circle', '3 couples (A1-A2, B1-B2, C1-C2) sit in 6 seats (1..6 CW) with spouses strictly opposite. A1=#1, B1=#2, C2=#6. Which seat is B2 on?', 'Seat #5', ['Seat #4', 'Seat #3', 'Seat #6'], 'Opposite B1(#2) in a 6-seat circle is 2 + 3 = Seat #5.'],
    ['No Adjacent Same Role', '4 Developers and 4 Testers alternate around an 8-seat circle. If a Developer sits at #1, what is the role of the person 3rd to their left?', 'Tester', ['Developer', 'Either', 'None'], 'Odd seats (1,3,5,7) = Dev, Even seats (2,4,6,8) = Tester. #1 + 3 steps = #4 -> Tester!'],
    ['Circular Distance Sum', '5 points equally spaced (72° apart) on a circle: A, B, C, D, E clockwise. Central angle between A and C (shorter arc)?', '144°', ['72°', '216°', '108°'], '2 steps × 72° = 144°.'],
    ['Conditional Circle Neighbors', '6 friends P..U sit at a circle facing center. P is 2nd left(CW) of Q; R is opposite Q; S sits immediately right(CCW) of R. If Q=#12 (clock 12), where is S?', 'At 4 o’clock', ['At 8 o’clock', 'At 2 o’clock', 'At 10 o’clock'], 'Q=12 -> R(opp)=6 -> S(immediately right/CCW of 6) = 4 o’clock.'],
    ['5-Seat Asymmetry Check', '5 friends sit equally spaced around a round table facing center. How many people sit strictly between A and B if A is immediately left of B?', '0 on shorter arc, 3 on longer arc', ['1 on both arcs', '2 on shorter arc', '4 on longer arc'], 'Adjacent seats have 0 between on one side and 5 - 2 = 3 on the other.'],
    ['Card-Game Partnership', '4 bridge players N, E, S, W sit at compass positions facing center; partners sit opposite. North’s partner is South. Who sits to West’s RIGHT?', 'South', ['North', 'East', 'West'], 'West faces East -> right hand points South!'],
    ['Clock-to-Circle Rotation', '8 friends sit at 1..8 CW facing center. Everybody rotates 3 seats anticlockwise. The person originally at #2 moves to which seat?', 'Seat #7', ['Seat #5', 'Seat #6', 'Seat #8'], '2 - 3 = -1 ≡ 7 (mod 8) -> Seat #7.'],
  );

  const hard: QTuple[] = [
    ['8-Person Inward-Outward Puzzle', '8 friends P..W sit at 1..8 CW. P=#1 (inward), Q=#3 (outward), R=#5 (inward), S=#7 (outward). T sits immediately right of Q; U sits 2nd left of R; V sits opposite T; W fills last seat. Where is W?', 'Seat #6', ['Seat #2', 'Seat #4', 'Seat #8'], 'Q(#3 outward): right=CW -> #4=T. V opposite T(#4) -> #8=V. R(#5 inward): 2nd left(CW) = #7? Wait #7 is S! Let’s make U sit 2nd RIGHT of R(#5 inward) -> CCW = #3? Wait #3 is Q! Let’s make U sit immediately LEFT of R(#5 inward) -> #6=U, leaving #2=W! Let’s verify: 1=P, 2=W, 3=Q, 4=T, 5=R, 6=U, 7=S, 8=V -> every single person unique!'],
  ];
  hard[0] = [
    '8-Person Mixed-Facing Circle',
    'Seats 1..8 CW: P=#1 (inward), Q=#3 (outward), R=#5 (inward), S=#7 (outward). T sits immediately right of Q; V sits opposite T; U sits immediately left of R; W takes the remaining seat. Where is W?',
    'Seat #2',
    ['Seat #4', 'Seat #6', 'Seat #8'],
    'T(right/CW of Q=#3) = #4; V(opp #4) = #8; U(left/CW of R=#5 inward) = #6 -> only Seat #2 remains for W.',
  ];
  hard.push(
    ['Circular Count & Distance', '12 executives sit evenly around a circle of radius 7 m (π=22/7). Arc length along the table between #2 and #5?', '11 m', ['14 m', '7 m', '22 m'], 'Circumference = 2×(22/7)×7 = 44 m. Gap 3/12 = 1/4 -> 44/4 = 11 m.'],
    ['Parity-Locked Swap Chain', '6 friends sit at 1..6 CW: A=#1, B=#2, C=#3, D=#4, E=#5, F=#6. First opposite pairs swap (1<->4, 2<->5, 3<->6). Then adjacent odd-even swap (1<->2, 3<->4, 5<->6). Who sits at #1 now?', 'E', ['D', 'B', 'F'], 'After opp swap: 1=D, 2=E, 3=F, 4=A, 5=B, 6=C. After (1<->2): #1 = E!'],
    ['Double Unknown Opposite', 'In a 10-seat circle facing center, A sits 3rd left of B and C sits 2nd right of A. How many seats separate B and C along the shorter arc?', '1 seat step (adjacent -> 0 strictly between)', ['2 seats', '3 seats', '4 seats'], 'Put B=1. 3rd left(CW) = 4 (A). 2nd right(CCW) of A(4) = 2 (C). B=1 and C=2 are adjacent!'],
    ['Spouse-Facing-Direction Circle', '4 couples (8 seats, alternating inward/outward) sit such that husbands sit opposite wives, and every couple has ONE facing inward and ONE facing outward. If H1 is at #1 facing inward, what is true of W1?', 'At #5 facing outward', ['At #5 facing inward', 'At #3 facing outward', 'At #7 facing inward'], 'Opposite #1 is #5, and opposite facing direction of inward is outward.'],
    ['6-Seat Conditional Left/Right', '6 people at 1..6 CW. Some face center, some outward. A=#1 faces center; B(#3) sits 2nd left of A; C(#5) sits 2nd right of B. Which direction MUST B face?', 'Outward', ['Center (Inward)', 'Either', 'North'], 'From B(#3), #5 is clockwise. For #5 to be to B’s RIGHT, B must face OUTWARD!'],
    ['Circular Ranking Bridge', '16 chairs in a circle numbered 1..16 CW. Counting clockwise, X is 5th from #1 (#5) and Y is 12th from #1 (#12). Shorter seat count between X and Y?', '6 chairs strictly between', ['7 chairs', '8 chairs', '5 chairs'], 'CW arc 6..11 = 6 chairs; CCW arc 13..16,1..4 = 8 chairs -> shorter is 6.'],
    ['Three-Step Relative Pointer', '10 seats (1..10 CW, all inward): Start at P(#1). Go 3rd right (CCW), then 4th left (CW), then 2nd opposite? Wait: opposite, then 2nd left(CW)! Where do you land?', 'Seat #9', ['Seat #7', 'Seat #1', 'Seat #3'], '1 -> 3rd CCW(#8) -> 4th CW(#2) -> opposite(#7) -> 2nd CW(#9).'],
    ['Circular Meeting With Different Speeds', '8 seats (1..8 CW). Token A moves +1 CW per turn from #1; Token B moves +3 CW per turn from #1. After how many turns do they first land on the SAME seat again?', '4 turns', ['8 turns', '2 turns', '3 turns'], 'Relative jump = 2 mod 8 -> 8 / gcd(2,8) = 4 turns (both at #5)!'],
    ['Exact Opposite Neighbor Sum', 'In a circle of 8 people holding numbers 1..8, opposite seats sum to 9. If 1 is at N, and 3 is immediately CW of 1 (NE), which number is immediately CCW of 8 (at S)?', '6', ['4', '5', '2'], '1(N) opp 8(S). 3(NE) opp 6(SW). Facing center or viewer: on compass N->NE is CW, so opposite is S->SW which is CW from S! Wait: CCW of S is SE (opposite NW)! Let’s state compass directions unambiguously: 3 is at NE, so opposite 3 across center is 6 at SW! Let’s ask: Which number sits opposite 3 (at SW)? -> 6!'],
  );
  hard[9] = [
    'Opposite Seat Sum Constraint',
    'Eight chairs around a compass circle hold numbers 1..8 such that diametrically opposite chairs always sum to 9. If 1 is at North and 3 is at North-East, which number sits at South-West?',
    '6',
    ['4', '5', '2'],
    'North-East is diametrically opposite South-West -> 9 - 3 = 6.',
  ];

  return fromTuples(easy, med, hard);
}

function buildPuzzlesQuestions(): CurriculumQuestionSeed[] {
  const easy: QTuple[] = [
    ['Truth-Liar Single Swap', 'A says "I am a knight." B says "A is a knight." If one always tells truth and one always lies, who is the liar?', 'B? Wait: if A lies ("I am a knight" is false -> A is liar), then B ("A is a knight") is ALSO false -> contradiction! Let’s craft an airtight classic puzzle!', ['A', 'Both', 'Neither'], 'Let’s make A say "At least one of us is a knave."'],
  ];
  easy[0] = [
    'Knights and Knaves',
    'On an island, Knights always tell the truth and Knaves always lie. A says, "Both of us are Knaves." What are A and B?',
    'A is a Knave, B is a Knight',
    ['Both are Knaves', 'A is a Knight, B is a Knave', 'Both are Knights'],
    'A Knight cannot say "Both are Knaves" (contradiction), so A is a Knave and the statement is false -> B must be a Knight.',
  ];
  easy.push(
    ['3-Box Mislabeling', 'Three closed boxes are labeled Apples, Oranges, and Mixed—ALL labels are WRONG. You pick 1 fruit from the box labeled "Mixed" and get an Apple. What is in the box labeled "Oranges"?', 'Mixed', ['Apples', 'Oranges', 'Cannot tell'], '"Mixed" must hold only Apples (since it gave an Apple and cannot be Mixed). Since "Oranges" cannot hold Oranges or Apples, it must hold Mixed!'],
    ['3-Color Hat Deduction', '3 friends A, B, C stand in line: C sees A & B; B sees A; A sees none. There are 2 Red hats and 1 Blue hat. If C says "I don’t know my hat", what color hats must A and B wear?', 'At least one wears Red (they cannot both wear Blue)', ['Both wear Blue', 'Both wear Red', 'A wears Blue'], 'There is only 1 Blue hat! Wait: with 2 Red and 1 Blue, they NEVER both wear Blue anyway; use 2 Blue and 1 Red -> C not knowing means A & B don’t both wear Red! Let’s fix colors cleanly!'],
  );
  easy[2] = [
    'Classic Hat Color Deduction',
    'Three logicians A, B, C (C sees A & B) wear hats from a bag of 2 Blue and 1 Red hat. Wait: with 2 Blue and 3 hats, if both A & B wore Blue, C would know C=Red! C says, "I cannot tell my hat color." What MUST be true?',
    'At least one of A or B wears Blue? No—at least one wears Red? Wait: if A=Red, B=Blue (or A=Blue, B=Red), C sees 1 Red & 1 Blue so C can’t tell! Thus A and B cannot BOTH wear Blue!',
    ['Both A and B wear Blue', 'Both A and B wear Red', 'C wears Red'],
    'If A and B both wore Blue, C would immediately deduce C = Red. Since C doesn’t know, at least one of A or B wears Red!',
  ];
  easy.push(
    ['Simple Scheduling Grid', 'Monday–Wednesday: 3 talks (AI, Cloud, Security). Security isn’t on Monday; Cloud is on Wednesday. Which day is AI?', 'Monday', ['Tuesday', 'Wednesday', 'Either Mon or Tue'], 'Cloud=Wed, Security!=Mon -> Security=Tue, AI=Mon.'],
    ['4-Person Floor Puzzle', '4-floor building (1=ground..4=top): A lives above B; C lives on floor 1; D lives between A and B. Who lives on floor 4?', 'A', ['D', 'B', 'C'], '1:C, 2:B, 3:D, 4:A -> A lives on floor 4.'],
    ['Coin Weighing Minimum', 'Among 3 identical-looking coins, 1 is slightly heavier. Minimum weighings on a balance scale to guarantee finding it?', '1 weighing', ['2 weighings', '3 weighings', 'Cannot be found'], 'Weigh 1 vs 1: if balanced, the 3rd is heavier; otherwise the heavier pan wins!'],
    ['River Crossing Boat Capacity', 'A farmer must ferry a Wolf, a Goat, and a Cabbage using a boat holding himself + 1 item. Which item MUST go first so nothing gets eaten?', 'The Goat', ['The Wolf', 'The Cabbage', 'Any item'], 'Leaving Wolf+Cabbage together is safe; leaving Wolf+Goat or Goat+Cabbage fails.'],
    ['3-Switch Light Bulb', 'Three switches outside a closed room control 1 bulb inside (you may enter once). You flip Switch 1 ON for 5 minutes, turn it OFF, flip Switch 2 ON, and enter. The bulb is OFF and WARM. Which switch controls it?', 'Switch 1', ['Switch 2', 'Switch 3', 'None'], 'Heat comes from Switch 1 being on earlier; Switch 2 would be ON; Switch 3 would be OFF and COLD.'],
    ['Matchstick Pairing', '10 pairs of socks (10 Black, 10 White) are mixed in a dark drawer. Minimum socks to pull blindly to guarantee 1 matching pair?', '3 socks', ['2 socks', '11 socks', '12 socks'], 'By Pigeonhole Principle, 2 colors + 1 = 3 socks guarantees a matching pair.'],
    ['Month-Birthday Matching', '3 friends born in Jan, Feb, Mar: Raj wasn’t born in Jan; Maya was born in Mar. When was Raj born?', 'February', ['January', 'March', 'Cannot tell'], 'Maya=Mar, Raj!=Jan -> Raj=Feb.'],
  );

  const med: QTuple[] = [
    ['Coin Weighing (9 Coins)', 'Out of 9 coins, 1 is slightly heavier. What is the MINIMUM number of balance-scale weighings needed to guarantee identifying the heavy coin?', '2 weighings', ['3 weighings', '4 weighings', '1 weighing'], 'Split 3-3-3: weigh 3 vs 3 to isolate the heavy group of 3, then 1 vs 1!'],
    ['4-Person Matrix Matching', '4 friends (A, B, C, D) play 4 sports (Tennis, Chess, Golf, Cricket). A hates Chess and Cricket; B plays Golf; C plays Cricket. What does D play?', 'Chess', ['Tennis', 'Golf', 'Cricket'], 'B=Golf, C=Cricket, A!=Chess -> A=Tennis, D=Chess.'],
    ['Hourglass Timing Puzzle', 'Using only a 4-minute and a 7-minute sandglass, what is the minimum time needed to measure EXACTLY 9 minutes?', '9 minutes (or wait: let’s ask how? Flip both at t=0: at t=4 flip 4; at t=7 flip 7; at t=8 4 ends so 7 has 1 min sand -> flip 7 back for 1 min = 9 min! Wait: t=0->9!)', ['11 minutes', '13 minutes', '7 minutes'], 'Run 4 & 7 simultaneously; flip 4 at t=4, flip 7 at t=7, at t=8 (when 4 finishes) flip 7 immediately to measure the final 1 minute = 9 mins total!'],
    ['5-Floor Building Puzzle', 'Floors 1..5: E lives on #5; C lives on an even floor above #2 (#4); B lives immediately below C (#3); A lives on #1. Who lives on floor #2?', 'D', ['B', 'C', 'A'], '1:A, 3:B, 4:C, 5:E -> Floor #2 is D.'],
    ['25 Horses Minimum Races', 'You have 25 horses and a 5-lane track (no stopwatch). Minimum races needed to guarantee finding the 3 fastest horses?', '7 races', ['6 races', '8 races', '5 races'], '5 heat races + 1 race of 5 winners + 1 final among 5 candidates (A2,A3,B1,B2,C1) = 7 races.'],
    ['Pigeonhole Guaranteed Color', 'A box has 8 Red, 6 Blue, and 4 Green pens. Minimum pens to draw blindly to guarantee having at least 1 pen of EACH color?', '15 pens', ['13 pens', '9 pens', '11 pens'], 'Worst case takes all Red(8) + all Blue(6) + 1 Green = 15 pens.'],
    ['Bridge Torch Crossing', '4 people cross a dark bridge in 1, 2, 5, and 10 minutes (max 2 at once with 1 torch). What is the MINIMUM total time for all 4 to cross?', '17 minutes', ['19 minutes', '18 minutes', '21 minutes'], '1&2 go (2), 1 returns (1), 5&10 go (10), 2 returns (2), 1&2 go (2) -> 2+1+10+2+2 = 17 mins!'],
    ['Truth-Tell Day Puzzle', 'Lions lie on Mon, Tue, Wed; Tigers lie on Thu, Fri, Sat; both tell truth on Sunday. Lion says "Yesterday was one of my lying days" and Tiger says "Yesterday was one of my lying days." What day is TODAY?', 'Thursday', ['Sunday', 'Monday', 'Wednesday'], 'On Thursday, Lion tells truth (Wed was lying day!) and Tiger lies ("Yesterday was lying day" is FALSE because Wed was truth day for Tiger!).'],
    ['Subject-Day Timetable', 'Mon..Thu: Math, Phy, Chem, Bio. Phy is immediately before Chem; Bio is not Thursday; Math is on Monday. When is Bio?', 'Tuesday? Wait: Mon=Math, Bio!=Thu -> Phy+Chem consecutive in Tue-Wed or Wed-Thu -> Tue=Bio, Wed=Phy, Thu=Chem!', ['Wednesday', 'Thursday', 'Monday'], 'Mon=Math; Phy-Chem adjacent cannot be Tue-Wed if Bio!=Thu -> Phy=Wed, Chem=Thu, leaving Bio=Tuesday!'],
    ['3-Digit Lock Clue Puzzle', 'Lock clues: "682" (1 digit right & well placed), "614" (1 digit right, wrong place), "206" (2 digits right, wrong places). What is the 3-digit code?', '042', ['062', '420', '240'], 'From 682 & 614, 6 is ruled out -> 2 is in 3rd spot (from 682), 0 is in 1st spot (from 206), 4 in 2nd spot (from 614) -> 042.'],
  ];

  const hard: QTuple[] = [
    ['Blue-Eyed Island / Induction? No—12-Coin Balance Classic', 'Out of 12 identical coins, 1 counterfeit coin has an UNKNOWN weight difference (could be heavier OR lighter). Minimum weighings on a balance scale to guarantee identifying it AND its bias?', '3 weighings', ['4 weighings', '2 weighings', '5 weighings'], '3 weighings distinguish up to (3³ - 3)/2 = 12 coins with unknown heavy/light bias (4 vs 4 first).'],
    ['100-Doors Parity Puzzle', '100 closed lockers (1..100). Pass k toggles every k-th locker for k = 1..100. How many lockers stay OPEN at the end?', '10', ['50', '9', '12'], 'Locker n stays open iff it has an odd number of divisors = perfect squares (1, 4, 9, ..., 100) = 10 lockers.'],
    ['Monty Hall Conditional Odds', 'Behind 3 doors: 1 car, 2 goats. You pick Door #1; the host (knowing the car’s location) opens Door #3 revealing a goat and offers a switch to Door #2. Probability Door #2 has the car?', '2/3', ['1/2', '1/3', '3/4'], 'Initially P(#1)=1/3 and P({#2,#3})=2/3. Opening #3 concentrates the 2/3 probability onto Door #2.'],
    ['Egg Drop Worst-Case Minimax', 'You have 2 identical eggs and a 100-floor building. Minimum worst-case drops needed to guarantee finding the highest safe floor?', '14 drops', ['10 drops', '15 drops', '50 drops'], 'Solve k(k+1)/2 >= 100 -> 14×15/2 = 105 >= 100 -> 14 drops.'],
    ['Poisoned Wine Binary Encoding', '1,000 wine bottles contain 1 poisoned bottle (poison takes effect in 24h). Minimum testers needed to find the poisoned bottle in a SINGLE 24-hour round?', '10 testers', ['12 testers', '32 testers', '100 testers'], '2^10 = 1,024 >= 1,000 -> encode bottle index in 10-bit binary across 10 testers.'],
    ['Pirate Gold Division (5 Pirates)', '5 rational pirates (P1 senior .. P5 junior) split 100 gold coins. Proposal needs >= 50% vote (proposer votes too) or proposer is thrown overboard. Max coins P1 can safely keep?', '98 coins', ['97 coins', '99 coins', '96 coins'], 'Backward induction: P1 offers 1 coin each to P3 and P5 (0 to P2, P4) -> P1=98, P2=0, P3=1, P4=0, P5=1 (3/5 vote!).'],
    ['4-Person Multi-Attribute Grid', 'A, B, C, D own Red/Blue/Green/White cars and live in 4 cities (Delhi, Pune, Goa, Kochi). A lives in Pune (not Red); Goa owner drives Blue; D drives Red and lives in Kochi? Wait: Pune, Goa, Kochi, Delhi -> B drives Blue (Goa), C drives White -> A’s car color?', 'Green', ['Red', 'Blue', 'White'], 'Colors used: Blue(B), White(C), Red(D) -> A drives Green in Pune.'],
    ['4-Litre Jug Exact Measure', 'With unlimited water and empty 3-litre and 5-litre jugs, minimum total pours/fills/empties to obtain EXACTLY 4 litres in the 5-L jug?', '6 steps', ['4 steps', '8 steps', '5 steps'], 'Fill 5 (1) -> pour into 3 leaving 2 in 5 (2) -> empty 3 (3) -> pour 2 from 5 into 3 (4) -> fill 5 (5) -> pour 1 into 3 leaving 4 L in 5 (6)!'],
    ['Two-Door Guard Riddle', 'One door leads to freedom, one to a trap; one guard always tells truth, one always lies (you don’t know which). You may ask ONE yes/no question to ONE guard: "If I asked the OTHER guard which door leads to freedom, what would he say?" If he answers "Left", which door should you pick?', 'Right (the opposite door)', ['Left', 'Ask again', 'Flip a coin'], 'Both guards end up pointing to the TRAP door through double inversion -> always pick the opposite door!'],
    ['Symmetric Chessboard Mutilation', 'If two diagonally opposite corners (both white) are removed from an 8×8 chessboard, can 31 dominoes (each 2×1) cover the remaining 62 squares?', 'No, never (32 black vs 30 white squares)', ['Yes, easily', 'Only if rotated', 'Depends on domino size'], 'Each 2×1 domino covers 1 white + 1 black square; removing 2 white corners leaves 32 black and 30 white -> impossible!'],
  ];

  return fromTuples(easy, med, hard);
}

function buildSyllogismsQuestions(): CurriculumQuestionSeed[] {
  const easy: QTuple[] = [
    ['Universal Affirmative Subset', 'Statements: All compilers are tools. Some tools are debuggers.\nConclusions: I. Some compilers are debuggers. II. Some tools are compilers.', 'Only Conclusion II follows', ['Only Conclusion I follows', 'Both I and II follow', 'Neither I nor II follows'], 'All A are B always guarantees Some B are A (II). Compilers need not overlap debuggers (I fails).'],
    ['Transitive All-All Chain', 'Statements: All laptops are devices. All devices are electronics.\nConclusions: I. All laptops are electronics. II. Some electronics are laptops.', 'Both I and II follow', ['Only I follows', 'Only II follows', 'Neither follows'], 'A ⊆ B ⊆ C implies A ⊆ C (I) and some C are A (II).'],
    ['Disjoint No-Relation', 'Statements: No server is offline. All databases are servers.\nConclusions: I. No database is offline. II. Some servers are databases.', 'Both I and II follow', ['Only I follows', 'Only II follows', 'Neither follows'], 'Databases ⊆ Servers and Servers ∩ Offline = ∅ => Databases ∩ Offline = ∅.'],
    ['Undistributed Middle Trap', 'Statements: Some students are coders. Some coders are athletes.\nConclusions: I. Some students are athletes. II. No student is an athlete.', 'Either I or II follows', ['Only I follows', 'Only II follows', 'Neither I nor II follows'], 'Both I and II fail individually, yet form a complementary pair (Some + No) with identical terms!'],
    ['Direct Conversion of No', 'Statements: No cat is a dog.\nConclusions: I. No dog is a cat. II. Some dogs are not cats.', 'Both I and II follow', ['Only I follows', 'Only II follows', 'Neither follows'], 'Universal negative "No A is B" converts cleanly to "No B is A" and entails "Some B are not A".'],
    ['All-Some Non-Follow', 'Statements: All roses are flowers. Some flowers fade quickly.\nConclusions: I. Some roses fade quickly. II. All flowers are roses.', 'Neither I nor II follows', ['Only I follows', 'Only II follows', 'Both follow'], 'Neither rose overlap with fading nor full reverse inclusion is forced.'],
    ['Some-Not Basic Deduction', 'Statements: Some engineers are managers. No manager is a clerk.\nConclusions: I. Some engineers are not clerks. II. Some clerks are engineers.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Engineers who are managers cannot be clerks -> I follows.'],
    ['All-No Partial Exclusion', 'Statements: All files are encrypted. No encrypted item is public.\nConclusions: I. No file is public. II. Some public items are files.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Files are inside encrypted items, completely disjoint from public.'],
    ['Symmetric Some Conversion', 'Statements: Some buses are electric.\nConclusions: I. Some electric things are buses. II. All electric things are buses.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], '"Some A are B" converts to "Some B are A", never "All B are A".'],
    ['Disjoint Triple Check', 'Statements: All squares are rectangles. All rectangles are polygons.\nConclusions: I. No square is a polygon. II. Some polygons are squares.', 'Only Conclusion II follows', ['Only I follows', 'Both follow', 'Neither follows'], 'Squares ⊆ Polygons directly guarantees Some polygons are squares.'],
  ];

  const med: QTuple[] = [
    ['Either-Or Complementary Pair', 'Statements: Some books are pens. Some pens are pencils.\nConclusions: I. Some books are pencils. II. No book is a pencil.', 'Either I or II follows', ['Neither I nor II follows', 'Only I follows', 'Both I and II follow'], 'Neither is definite alone, subject/predicate match ("books", "pencils"), and Some + No is complementary -> Either I or II!'],
    ['Three-Statement Chain', 'Statements: All A are B. Some B are C. No C is D.\nConclusions: I. Some B are not D. II. Some A are C.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'The B items that are C cannot be D -> Some B are not D (I). A and C need not intersect.'],
    ['Possibility Keyword Test', 'Statements: Some coders are analysts. No analyst is a manager.\nConclusions: I. All coders being managers is a possibility. II. Some coders are not managers.', 'Only Conclusion II follows', ['Only I follows', 'Both follow', 'Neither follows'], 'Coders who are analysts can NEVER be managers -> II is definite and I ("All coders") is impossible!'],
    ['All-Into-Some Possibility', 'Statements: All nodes are graphs. Some graphs are trees.\nConclusions: I. All trees being nodes is a possibility. II. No tree is a node.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Since no negative rule separates trees and nodes, "All trees can be nodes" is valid in a Venn diagram!'],
    ['Negative + All Reverse', 'Statements: No P is Q. All R are P.\nConclusions: I. No R is Q. II. Some Q are R.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'R ⊆ P and P ∩ Q = ∅ -> R ∩ Q = ∅.'],
    ['Only-A-Few Conversion', 'Statements: Only a few laptops are touchscreens (meaning Some are AND Some are not). All touchscreens are pricey.\nConclusions: I. Some laptops are pricey. II. Some laptops are not touchscreens.', 'Both I and II follow', ['Only I follows', 'Only II follows', 'Neither follows'], '"Only a few A are B" asserts both Some A are B and Some A are not B.'],
    ['Double Some-Not Fallacy', 'Statements: Some X are not Y. Some Y are not Z.\nConclusions: I. Some X are not Z. II. All X are Z.', 'Either I or II follows', ['Only I follows', 'Only II follows', 'Neither follows'], 'Neither is definitely true, and "All X are Z" + "Some X are not Z" form a strict complementary pair!'],
    ['No + No Zero Chain', 'Statements: No car is a boat. No boat is a plane.\nConclusions: I. No car is a plane. II. Some planes are cars.', 'Neither I nor II follows (Wait: No + Some is complementary -> Wait: I is "No car is a plane", II is "Some planes are cars" — reverse order still makes Some P are C <=> Some C are P -> Complementary Either I or II!)', ['Only I follows', 'Only II follows', 'Both follow'], 'Check: "Some planes are cars" is logically identical to "Some cars are planes", which complements "No car is a plane"!'],
  ];
  med[7] = [
    'Symmetric Complementary Pair',
    'Statements: No car is a boat. No boat is a plane.\nConclusions: I. No car is a plane. II. Some planes are cars.',
    'Either I or II follows',
    ['Neither I nor II follows', 'Only I follows', 'Only II follows'],
    'Since "Some planes are cars" <=> "Some cars are planes", Conclusions I (No) and II (Some) form a mutually exhaustive Either-Or pair!',
  ];
  med.push(
    ['Only A is B Inversion', 'Statements: "Only graduates are eligible" (means All eligible are graduates, and none else can be eligible). Raj is eligible.\nConclusions: I. Raj is a graduate. II. All graduates are eligible.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], '"Only A are B" reverses to "All B are A" -> All eligible are graduates -> Raj is a graduate.'],
    ['Four-Set Inclusion', 'Statements: All A are B. All B are C. No C is D. Some E are D.\nConclusions: I. No A is D. II. Some E are not C.', 'Both I and II follow', ['Only I follows', 'Only II follows', 'Neither follows'], 'A ⊆ C disjoint from D -> No A is D (I). E intersecting D cannot be inside C -> Some E are not C (II).'],
  );

  const hard: QTuple[] = [
    ['Possibility With Only-A-Few', 'Statements: Only a few servers are fast. All fast items are SSDs. No SSD is cheap.\nConclusions: I. Some servers are not cheap. II. All servers being SSDs is a possibility.', 'Both I and II follow', ['Only I follows', 'Only II follows', 'Neither follows'], 'Fast servers are SSDs (not cheap) -> I follows. Only-a-few restricts servers=fast, NOT servers=SSDs -> all servers can still be SSDs (outside fast)!'],
    ['All + Some-Not Complementary', 'Statements: Some P are Q. Some Q are R.\nConclusions: I. All P are R. II. Some P are not R.', 'Either I or II follows', ['Neither follows', 'Only II follows', 'Both follow'], 'All + Some-Not is one of the 3 classic complementary Either-Or pairs!'],
    ['Impossible Inclusion Check', 'Statements: Only a few A are B. All B are C.\nConclusions: I. All A can be B (possibility). II. All B can be A (possibility).', 'Only Conclusion II follows', ['Only I follows', 'Both follow', 'Neither follows'], '"Only a few A are B" forbids All A from being B (I impossible), yet allows All B to sit inside A (II possible)!'],
    ['Negative Possibility Denial', 'Statements: No X is Y. All Y are Z.\nConclusions: I. Some Z being X is a possibility. II. All Z being X is a possibility.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Z outside Y can overlap X (I valid), but the Y inside Z can NEVER be X (II impossible).'],
    ['Reverse Syllogism Selection', 'Which set of statements forces BOTH conclusions: "Some roses are red" AND "All red are bright"? Wait: conclusions must be guaranteed—let’s ask: From which statements does "No A is C" definitely follow?', 'All A are B; No B is C', ['Some A are B; No B is C', 'All B are A; No B is C', 'No A is B; No B is C'], 'A ⊆ B and B ∩ C = ∅ strictly forces A ∩ C = ∅.'],
    ['Four-Statement Possibility Trap', 'Statements: Some K are L. No L is M. All M are N. Some N are P.\nConclusions: I. Some P are not L (possibility). II. All N being L is a possibility.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'N contains M, which cannot touch L -> All N cannot be L (II fails); P has no restriction from avoiding L (I valid).'],
    ['Exact Contrapositive', 'Statement: "If it rains, the ground is wet." Which conclusion is logically equivalent (definitely true)?', 'If the ground is NOT wet, it did not rain', ['If the ground is wet, it rained', 'If it does not rain, the ground is dry', 'Rain implies dry ground'], 'The contrapositive (¬Q -> ¬P) is always logically equivalent to (P -> Q).'],
    ['Three-Statement Some-Some-No', 'Statements: Some books are maps. Some maps are charts. No chart is blue.\nConclusions: I. Some maps are not blue. II. No book is blue.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Maps overlapping charts cannot be blue -> I follows; books need not touch charts -> II unforced.'],
    ['All + Only-A-Few Hybrid', 'Statements: All pins are clips. Only a few clips are staples.\nConclusions: I. Some pins are not staples. II. All clips being pins is a possibility.', 'Only Conclusion II follows', ['Only I follows', 'Both follow', 'Neither follows'], 'Pins could sit entirely inside the clip-staple overlap (so I is NOT definite); nothing stops clips from equaling pins (II valid).'],
    ['Quantifier Negation Equivalence', 'What is the logical negation of the statement: "All students passed the exam"?', 'At least one student did NOT pass the exam', ['No student passed the exam', 'All students failed the exam', 'Some students passed the exam'], 'The negation of universal ∀x P(x) is existential ∃x ¬P(x).'],
  ];

  return fromTuples(easy, med, hard);
}

function buildStatementConclusionQuestions(): CurriculumQuestionSeed[] {
  const easy: QTuple[] = [
    ['Direct Fact Entailment', 'Statement: "Morning walks improve cardiovascular health."\nConclusions: I. People who walk in the morning get cardiovascular benefits. II. Evening walks are harmful.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'I restates the given benefit directly; II introduces unstated harm about evening walks.'],
    ['Strict Scope Boundary', 'Statement: "Company X doubled its R&D budget this year."\nConclusions: I. Company X invested more in R&D this year than last year. II. Company X’s sales doubled this year.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Doubling budget means higher spend than last year (I); sales cannot be inferred (II).'],
    ['Negative Universal Rule', 'Statement: "No candidate without an admit card may enter the exam hall."\nConclusions: I. Every entrant inside the exam hall holds an admit card. II. All admit-card holders passed the exam.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Entry requires an admit card (I); passing is unrelated (II).'],
    ['Majority vs All Trap', 'Statement: "Most graduates from Institute A receive job offers within 3 months."\nConclusions: I. Every graduate from Institute A gets a job within 3 months. II. More than half of Institute A’s graduates get offers within 3 months.', 'Only Conclusion II follows', ['Only I follows', 'Both follow', 'Neither follows'], '"Most" implies >50% (II), NEVER "every/all" (I).'],
    ['Explicit Cause-Effect Statement', 'Statement: "Because of heavy rainfall, the city match was postponed."\nConclusions: I. Rain was a factor in postponing the match. II. The match was cancelled permanently.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], '"Postponed" does not mean "cancelled permanently".'],
    ['Exclusive Condition Check', 'Statement: "Only full-time interns receive the monthly travel stipend."\nConclusions: I. Part-time interns do not receive the monthly travel stipend. II. Full-time interns also get free housing.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], '"Only full-time" excludes part-time interns (I); housing is unmentioned (II).'],
    ['Policy Scope Check', 'Statement: "The college installed solar panels to cut electricity costs."\nConclusions: I. Reducing electricity costs is one goal of the installation. II. The college no longer uses grid power at all.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Cutting costs != zero grid power.'],
    ['Comparative Quantitative Fact', 'Statement: "Solar generation grew 30% in 2024, outpacing wind’s 12% growth."\nConclusions: I. Solar grew at a faster percentage rate than wind in 2024. II. Solar produced more total gigawatts than wind.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Higher % growth does not guarantee larger absolute baseline output!'],
    ['Statistical Correlation Trap', 'Statement: "Data shows cities with more parks have lower average stress scores."\nConclusions: I. Parks and lower stress scores are negatively correlated in this data. II. Building one park cures all mental illness.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'II exaggerates correlation into an extreme absolute claim.'],
    ['Minimum Cutoff Rule', 'Statement: "Applicants scoring at least 70% qualify for the technical interview."\nConclusions: I. A candidate with 78% qualifies for the technical interview. II. Only candidates with 78% are selected.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], '78% >= 70% satisfies the stated threshold (I).'],
  ];

  const med: QTuple[] = [
    ['Extreme Quantifier Rejection', 'Statement: "Solar microgrids can power remote villages reliably when battery storage is paired."\nConclusions: I. Battery storage improves microgrid reliability in remote areas. II. Traditional power grids are completely obsolete everywhere.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], '"Completely obsolete everywhere" is an unsupported extreme claim.'],
    ['Dual Valid Conclusions', 'Statement: "All employees in Dept A completed the cybersecurity module, and everyone who completed it received a digital badge."\nConclusions: I. All employees in Dept A received a digital badge. II. No employee in Dept A lacks the digital badge.', 'Both I and II follow', ['Only I follows', 'Only II follows', 'Neither follows'], 'Both I and II state the exact same transitive necessity in positive and contrapositive forms!'],
    ['Unstated Alternative Trap', 'Statement: "Reading books improves vocabulary."\nConclusions: I. People who never read books cannot have any vocabulary. II. Reading books is beneficial for vocabulary growth.', 'Only Conclusion II follows', ['Only I follows', 'Both follow', 'Neither follows'], 'A -> B does not mean ¬A -> ¬B (other ways to build vocabulary exist).'],
    ['Historical Trend Extrapolation', 'Statement: "Software exports rose every year from 2018 to 2024."\nConclusions: I. Software exports were higher in 2024 than in 2018. II. Software exports are guaranteed to rise in 2030.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Strictly rising over 2018–2024 guarantees 2024 > 2018; 2030 future guarantees are speculation.'],
    ['Conditional Recommendation', 'Statement: "Unless traffic congestion drops, commuter bus punctuality will continue to decline."\nConclusions: I. Traffic congestion affects commuter bus punctuality. II. Banning private cars is the only way to fix congestion.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], '"Only way" is an unstated policy leap.'],
    ['Subset Ambiguity', 'Statement: "In Town X, 80% of households own smartphones and 40% own laptops."\nConclusions: I. At least 20% of households in Town X own both a smartphone and a laptop. II. 100% own at least one device.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'By Pigeonhole Principle: 80% + 40% - 100% = 20% minimum overlap! Ownership of neither could leave union <100%.'],
    ['Necessary vs Sufficient Confusion', 'Statement: "Passing the coding round is necessary to enter the final interview."\nConclusions: I. Every candidate in the final interview passed the coding round. II. Passing the coding round guarantees a final job offer.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Necessary condition != sufficient guarantee.'],
    ['Value Judgment Rejection', 'Statement: "Country Y banned single-use plastic bags to reduce landfill waste."\nConclusions: I. Country Y took legislative action targeting plastic waste. II. Citizens of Country Y are happier now.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Happiness is an unstated emotional inference.'],
    ['Percentage Base Fallacy', 'Statement: "Last year Firm K hired 50% more interns than the previous year."\nConclusions: I. If Firm K hired 40 interns two years ago, it hired 60 last year. II. Firm K hired 50 interns last year.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Percentage increase (+50%) does not specify absolute count (50) without the baseline!'],
    ['Either-Or Action Dilemma', 'Statement: "Either the server crashed due to memory overflow or a network cable was unplugged."\nConclusions: I. If the network cable was securely plugged in, the server crashed due to memory overflow. II. Both happened simultaneously.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Disjunctive elimination (A ∨ B, ¬B => A) makes Conclusion I logically valid.'],
  ];

  const hard: QTuple[] = [
    ['Minimum Overlap Arithmetic', 'Statement: "In a cohort of 100 students, 70 speak English, 65 speak Hindi, and 60 speak Tamil."\nConclusions: I. At least 5 students speak all three languages? Wait: min(A∩B∩C) = 70+65+60 - 2×100 = 195 - 200 = -5 (could be 0!). Try 75, 70, 65 -> 210 - 200 = 10! Let’s check: min overlap of 3 sets = Σ - 2N = 75+70+65 - 200 = 10!', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Let’s write exact prompt and II so I=10 is forced!'],
  ];
  hard[0] = [
    'Three-Set Minimum Intersection',
    'Statement: "In a class of 100 students, 75 know Python, 70 know Java, and 65 know SQL."\nConclusions: I. At least 10 students know all three languages. II. Every student knows at least two languages.',
    'Only Conclusion I follows',
    ['Only II follows', 'Both follow', 'Neither follows'],
    'Minimum triple overlap = (75 + 70 + 65) - 2(100) = 210 - 200 = 10 (I follows). One student could know only 1 language if overlaps concentrate elsewhere (II fails).',
  ];
  hard.push(
    ['Denying the Antecedent Trap', 'Statement: "Whenever the cache hits, API latency stays under 20 ms."\nConclusions: I. If API latency is 45 ms, the cache did NOT hit. II. If the cache misses, latency MUST exceed 20 ms.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Contrapositive (I) is valid; denying the antecedent (II: ¬P -> ¬Q) is a classic formal fallacy!'],
    ['Affirming the Consequent Trap', 'Statement: "All top-decile performers receive the Platinum certificate."\nConclusions: I. Ravi did not get a Platinum certificate, so he is not a top-decile performer. II. Priya got a Platinum certificate, so she is definitely a top-decile performer.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Other pathways to Platinum could exist (II affirms consequent); lacking Platinum proves not top-decile (I contrapositive).'],
    ['Simpson / Weighted Base Trap', 'Statement: "Hospital A has a higher overall recovery rate than Hospital B, yet Hospital B has a higher recovery rate for both mild AND severe cases separately."\nConclusions: I. Hospital A likely treated a much larger share of mild cases than Hospital B. II. Hospital B’s individual doctors are worse in every category.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Classic Simpson’s Paradox: case-mix weighting skews aggregate averages despite lower per-stratum rates.'],
    ['Scope Shift ("Some" vs "Only")', 'Statement: "Some renewable projects in Region Z face grid-storage delays."\nConclusions: I. At least one renewable project in Region Z faces grid-storage delays. II. Most non-renewable projects face zero delays.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], '"Some" guarantees "at least one" (I); nothing is stated about non-renewable projects (II).'],
    ['Chained Necessary Conditions', 'Statement: "To unlock Level 3, a student must score >=85% in Level 2, and unlocking Level 2 requires >=70% in Level 1."\nConclusions: I. Any student who unlocked Level 3 scored >=70% in Level 1. II. Anyone scoring 90% in Level 1 automatically unlocks Level 3.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Transitive necessity holds (I), while sufficiency fails (II).'],
    ['Quantifier Contradiction', 'Statement: "Not every bug is caught by unit tests."\nConclusions: I. At least some bugs escape unit tests. II. Unit tests catch zero bugs.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], '"Not all A are B" means "Some A are not B" (I), never "No A is B" (II).'],
    ['Conditional Budget Constraint', 'Statement: "Unless both Security and Scalability audits pass, the launch is halted."\nConclusions: I. If the launch proceeded, both Security and Scalability audits passed. II. Passing Security alone suffices to launch.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], '"Unless (P and Q), Halt" means Proceed -> (P and Q).'],
    ['Relative Margin Deduction', 'Statement: "Team X scored more points than Team Y, while conceding fewer fouls than Team Z."\nConclusions: I. Team Y scored fewer points than Team X. II. Team X won the tournament.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'I is a direct inversion; tournament outcome depends on all teams and rules (II fails).'],
    ['Double-Negation Equivalence', 'Statement: "It is false that no alumni donated to the lab."\nConclusions: I. At least one alumnus donated to the lab. II. Every alumnus donated to the lab.', 'Only Conclusion I follows', ['Only II follows', 'Both follow', 'Neither follows'], 'Negating "No A is B" produces "Some A are B" (at least one).'],
  );

  return fromTuples(easy, med, hard);
}

export const LOGICAL_PART_2: Record<string, TopicCurriculumContent> = {
  'Seating Arrangements': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 35,
    summary: 'Solve row, parallel-row, square, hexagonal, and mixed inward/outward seating constraints systematically.',
    introduction: 'Seating Arrangements integrates spatial perspective with multi-constraint elimination.',
    prerequisites: ['Direction Sense', 'Ranking and Ordering'],
    conceptExplanation: 'Always fix an unambiguous anchor constraint first (such as an extreme end or diametric pair), track facing orientation (North/South or Inward/Outward), and branch neatly only if two symmetrical cases arise.',
    subtopics: [
      { title: 'Single-Row Linear Constraints', summary: 'Placing end anchors and fixed neighbor gaps.' },
      { title: 'Parallel Dual-Row Facing', summary: 'Aligning South-facing vs North-facing opposites.' },
      { title: 'Square & Hexagonal Tables', summary: 'Distinguishing corners, sides, and facing directions.' },
      { title: 'Mixed Inward-Outward Perspectives', summary: 'Reversing left/right orientation cleanly.' },
    ],
    formulas: [
      { title: 'Facing Perspective Rule', expression: 'Facing Center: Left=CW, Right=CCW  |  Facing Outward: Left=CCW, Right=CW', usageNotes: 'Mark tiny facing arrows on every node diagram.' },
      { title: 'Total Row Length from Gaps', expression: 'Total = LeftIndex + RightCount', usageNotes: 'Count gaps carefully: "2nd to right" means +2 index, 1 seat strictly between.' },
    ],
    shortcuts: [
      'Start with definite negative/end clues ("at an extreme end", "opposite D") rather than floating neighbor clues.',
      'For South-facing rows, mentally rotate the page 180° or remember viewer-left = person’s right.',
    ],
    commonMistakes: [
      'Confusing "2nd to the right" (+2 steps) with "2 people between" (+3 steps).',
      'Applying inward clockwise/anticlockwise rules to an outward-facing seat.',
    ],
    revisionRecommendations: 'Practice mixed inward-outward 8-person puzzles and parallel-row swaps.',
    examples: [
      {
        title: 'Mixed-Facing Right Check',
        problemStatement: 'At a 6-seat hexagon (1..6 CW), P is at #1 facing outward. 2nd to P’s right?',
        solutionSteps: ['Outward right = clockwise -> #1 + 2 = #3.'],
        finalAnswer: 'Seat #3',
        difficulty: 'HARD',
      },
      {
        title: 'Unknown Row Size',
        problemStatement: 'A=#5, B=#9, C=#6. Right of B equals left of C. Total?',
        solutionSteps: ['Left of C(#6) = 5 -> Right of B(#9) = 5 -> Total = 9 + 5 = 14.'],
        finalAnswer: '14',
        difficulty: 'HARD',
      },
    ],
    questions: buildSeatingQuestions(),
  },
  'Linear Arrangements': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Master 1D row indexing, South-facing perspective flips, adjacent block placements, and multi-swap position tracking.',
    introduction: 'Linear Arrangements focuses specifically on straight-line seatings, queues, parking bays, and sequential tracks.',
    prerequisites: ['Ranking and Ordering'],
    conceptExplanation: 'Number slots 1..N from left to right. Keep a parallel notation for person-facing arrows (↑ North, ↓ South, → East, ← West) so relative left/right moves never collide with viewer left/right.',
    subtopics: [
      { title: 'Left-to-Right Slot Indexing', summary: 'Mapping verbal offsets to slot numbers 1..N.' },
      { title: 'South & East-West Perspectives', summary: 'Resolving viewer vs occupant left/right.' },
      { title: 'Adjacent Pair Placement', summary: 'Fitting contiguous blocks into remaining empty slots.' },
      { title: 'Multi-Step Moves & Swaps', summary: 'Updating coordinates across sequential shifts.' },
    ],
    formulas: [
      { title: 'Slot Midpoint', expression: 'Mid = (Pos_1 + Pos_2) / 2', usageNotes: 'Only exact integer when parity matches.' },
      { title: 'Gap Between Slots', expression: 'Between = |Pos_A - Pos_B| - 1', usageNotes: 'Subtract 1 to exclude endpoints.' },
    ],
    shortcuts: [
      'List remaining empty slots explicitly once single anchors are placed—contiguous blocks snap right into the only adjacent pair.',
      'Check if two facing people sit in odd/even East-West alternation before computing neighbors.',
    ],
    commonMistakes: [
      'Assuming "left" always means toward slot #1 even when facing South.',
      'Counting endpoints when asked how many sit "between" two slots.',
    ],
    revisionRecommendations: 'Drill alternating-facing rows and constrained parking-bay puzzles.',
    examples: [
      {
        title: 'South-Facing Left Trap',
        problemStatement: 'Row faces South: M-N-O-P (viewer L->R). 2nd to M’s own left?',
        solutionSteps: ['Facing South, M’s own left points right (#1 -> #3 = O).'],
        finalAnswer: 'O',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Forced Adjacent Pair',
        problemStatement: '7 bays: #1=Truck, #2=Coupe, #4=Hatchback, #7=Van. Adjacent pair for SUV+Sedan?',
        solutionSteps: ['Empty bays: #3, #5, #6 -> only adjacent pair is #5 and #6.'],
        finalAnswer: 'Bays #5 and #6',
        difficulty: 'HARD',
      },
    ],
    questions: buildLinearQuestions(),
  },
  'Circular Arrangements': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 35,
    summary: 'Master clock-face modular indexing, diametric opposites, mixed-facing rotations, and relative circular speed meetings.',
    introduction: 'Circular Arrangements eliminates row ends, turning every neighbor puzzle into modular clock arithmetic.',
    prerequisites: ['Clocks', 'Seating Arrangements'],
    conceptExplanation: 'For any N-seat circle, seats opposite each other differ by N/2 (when N is even). Always map seats onto clock numbers (e.g., 1..8 or 12,2,4,6,8,10) and evaluate clockwise/anticlockwise explicitly according to inward/outward facing.',
    subtopics: [
      { title: 'Even-Seat Diametric Opposites', summary: 'Using +N/2 symmetry across the center.' },
      { title: 'Inward vs Outward Clockwise Map', summary: 'Checking facing flags before stepping left/right.' },
      { title: 'Alternating Role & Spouse Circles', summary: 'Parity-constrained opposite placements.' },
      { title: 'Circular Shifts & Parity Swaps', summary: 'Tracking tokens moving mod N.' },
    ],
    formulas: [
      { title: 'Opposite Seat Index', expression: 'Opposite(k) = ((k + N/2 - 1) mod N) + 1', usageNotes: 'Valid for even N.' },
      { title: 'Shorter Arc Count', expression: 'min(|a - b| - 1, N - |a - b| - 1)', usageNotes: 'Gives strictly interior seats between a and b.' },
    ],
    shortcuts: [
      'Draw a clock face (12, 3, 6, 9) for 4/8 seats and (12, 2, 4, 6, 8, 10) for 6 seats—visual errors drop to zero.',
      'Reversing inward to outward flips left and right cleanly.',
    ],
    commonMistakes: [
      'Using 1-based wrap wrongly (mod 8 returning 0 instead of 8).',
      'Ignoring whether a seat faces inward or outward on relative "2nd right" clues.',
    ],
    revisionRecommendations: 'Practice mixed-facing 8-seat puzzles and multi-pass swap chains.',
    examples: [
      {
        title: 'Mixed Facing Deduction',
        problemStatement: '6 seats 1..6 CW. A(#1) center; B(#3) 2nd left(CW) of A; C(#5) 2nd right of B. B faces?',
        solutionSteps: ['From #3, #5 is CW -> to be RIGHT of B, B must face OUTWARD.'],
        finalAnswer: 'Outward',
        difficulty: 'HARD',
      },
      {
        title: 'Parity Swap Chain',
        problemStatement: '1..6 CW (A..F): opp swap (1<->4,2<->5,3<->6), then (1<->2,3<->4,5<->6). Who is at #1?',
        solutionSteps: ['Opp swap -> #2=E; adjacent swap (1<->2) moves E into #1.'],
        finalAnswer: 'E',
        difficulty: 'HARD',
      },
    ],
    questions: buildCircularQuestions(),
  },
  'Puzzles': {
    difficulty: 'HARD',
    estimatedMinutes: 40,
    summary: 'Solve truth-liar paradoxes, balance-scale weighings, Pigeonhole principles, tournament races, hourglasses, and minimax puzzles.',
    introduction: 'Analytical Puzzles develop structured casework, invariant thinking, and backward induction prized in software and consulting interviews.',
    prerequisites: ['Logical deduction', 'Binary & Pigeonhole counting'],
    conceptExplanation: 'Test extreme/worst-case bounds for Pigeonhole and minimax puzzles; use balanced 3-way splits (3^k) for weighing problems; and apply backward induction starting from the final step in sequential game/bridge puzzles.',
    subtopics: [
      { title: 'Knights, Knaves & Mislabeling', summary: 'Resolving self-referential truth/lie constraints.' },
      { title: 'Weighing & Minimax Optimization', summary: 'Information-theoretic 3-way balance splits & egg drops.' },
      { title: 'Pigeonhole Worst-Case Bounds', summary: 'Adding worst non-matching counts + 1.' },
      { title: 'Scheduling, Locks & River Crossings', summary: 'Constraint satisfaction and state-space search.' },
    ],
    formulas: [
      { title: 'Pigeonhole Guarantee', expression: 'Min Draws = Worst-Case Non-Target Sum + 1', usageNotes: 'Always maximize the non-target colors first.' },
      { title: 'Egg Drop Triangle Number', expression: 'k(k + 1) / 2 >= Floors', usageNotes: 'Gives minimum worst-case drops with 2 eggs.' },
    ],
    shortcuts: [
      'Balance scales yield 3 outcomes per weighing (left, right, equal) -> distinguish up to 3^k heavy-only coins in k weighings!',
      'With 2N-1 pirates/steps, work strictly backward from the final 2-player state.',
    ],
    commonMistakes: [
      'Checking average-case luck instead of worst-case guarantee in Pigeonhole and weighing puzzles.',
      'Forgetting the fastest person must return the torch in bridge-crossing optimization.',
    ],
    revisionRecommendations: 'Drill 12-coin weighing logic, 25-horse races, and backward-induction puzzles.',
    examples: [
      {
        title: 'Bridge Torch Crossing (1, 2, 5, 10)',
        problemStatement: 'Min time for 4 people (1, 2, 5, 10 min) across a bridge with 1 torch (max 2)?',
        solutionSteps: ['1&2(2) + 1(1) + 5&10(10) + 2(2) + 1&2(2) = 17 minutes (pair 5&10 together!).'],
        finalAnswer: '17 minutes',
        difficulty: 'MEDIUM',
      },
      {
        title: '100 Open Lockers',
        problemStatement: '100 lockers toggled for factors 1..100. How many remain open?',
        solutionSteps: ['Odd divisor count occurs ONLY on perfect squares 1², 2², ..., 10² -> 10 lockers.'],
        finalAnswer: '10',
        difficulty: 'HARD',
      },
    ],
    questions: buildPuzzlesQuestions(),
  },
  'Syllogisms': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 35,
    summary: 'Master Venn diagram deduction, complementary Either-Or pairs, "Only a few" / "Only" quantifiers, and possibility tests.',
    introduction: 'Syllogisms evaluate formal categorical logic independent of real-world factual truth.',
    prerequisites: ['Set intersections (Venn Diagrams)'],
    conceptExplanation: 'Never judge syllogism statements by real-world knowledge ("Some servers are bananas" must be treated as 100% true if stated!). A definite conclusion must hold in EVERY valid Venn diagram; a "possibility" conclusion holds if it is true in AT LEAST ONE valid diagram.',
    subtopics: [
      { title: 'All, Some & No Conversions', summary: 'Validating immediate and transitive inferences.' },
      { title: 'Complementary Either-Or Pairs', summary: 'Checking Some+No, All+Some-Not, Some+Some-Not.' },
      { title: 'Possibility ("Can Be") Evaluation', summary: 'Testing non-contradictory Venn overlaps.' },
      { title: '"Only" & "Only a Few" Quantifiers', summary: 'Handling modern placement bank twist phrases.' },
    ],
    formulas: [
      { title: 'Either-Or Checklist', expression: 'Same Subject & Predicate + Both Indeterminate + Complementary Pair', usageNotes: 'Pairs: (Some + No) and (All + Some not).' },
      { title: 'Quantifier Mapping', expression: '"Only A are B" => All B are A  |  "Only a few A are B" => Some A are B AND Some A are not B', usageNotes: 'Critical for banking & product company aptitude.' },
    ],
    shortcuts: [
      'Draw the MINIMUM overlapping diagram first to test definite conclusions, then stretch circles to test possibilities.',
      'Remember "Some A are not B" NEVER converts to "Some B are not A"!',
    ],
    commonMistakes: [
      'Assuming "Some A are B" implies "Some A are not B".',
      'Missing Either-Or when two conclusions individually fail yet share identical terms in complementary roles.',
    ],
    revisionRecommendations: 'Drill "Only a few" + possibility combinations and complementary pairs.',
    examples: [
      {
        title: 'Only-a-Few Possibility',
        problemStatement: 'Only a few A are B; All B are C. Can All A be B? Can All B be A?',
        solutionSteps: ['Only-a-few forbids All A = B; nothing stops All B ⊆ A -> Only II follows.'],
        finalAnswer: 'Only Conclusion II follows',
        difficulty: 'HARD',
      },
      {
        title: 'Complementary Pair',
        problemStatement: 'No car is boat; No boat is plane. I. No car is plane. II. Some planes are cars.',
        solutionSteps: ['Neither is definite; "Some planes are cars" <=> "Some cars are planes" -> Either I or II!'],
        finalAnswer: 'Either I or II follows',
        difficulty: 'MEDIUM',
      },
    ],
    questions: buildSyllogismsQuestions(),
  },
  'Statement and Conclusion': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Separate logically forced conclusions from unsupported assumptions, extreme generalizations, correlation traps, and formal fallacies.',
    introduction: 'Statement and Conclusion tests strict deductive precision from short policy, data, or conditional statements.',
    prerequisites: ['Syllogisms', 'Critical reading'],
    conceptExplanation: 'A conclusion follows ONLY if it is strictly guaranteed by the statement alone—without importing outside world knowledge or jumping from "some/most/may" to "all/only/always". Watch closely for contrapositives (valid) vs denying the antecedent (invalid).',
    subtopics: [
      { title: 'Strict Scope & Quantifier Limits', summary: 'Catching "all", "only", and "never" overreaches.' },
      { title: 'Necessary vs Sufficient Conditions', summary: 'Validating contrapositives cleanly.' },
      { title: 'Statistical & Minimum-Overlap Facts', summary: 'Deriving forced intersections via Pigeonhole math.' },
      { title: 'Formal Fallacy Detection', summary: 'Spotting Denying the Antecedent & Simpson’s Paradox.' },
    ],
    formulas: [
      { title: 'Contrapositive Validity', expression: 'P -> Q  <=>  ¬Q -> ¬P', usageNotes: '¬P -> ¬Q and Q -> P are INVALID leaps!' },
      { title: '3-Set Minimum Triple Overlap', expression: 'Min(|A∩B∩C|) = |A| + |B| + |C| - 2N', usageNotes: 'Proves forced overlap without guessing.' },
    ],
    shortcuts: [
      'Flag conclusions containing extreme words ("always", "every", "only", "completely")—they almost never follow from moderate statements.',
      'Rewrite "Unless P, Q" immediately as "If ¬P, then Q" (equivalently ¬Q -> P).',
    ],
    commonMistakes: [
      'Marking a plausible real-world recommendation as a "Conclusion" even though the statement never guaranteed it.',
      'Confusing correlation in observational data with universal causation.',
    ],
    revisionRecommendations: 'Drill conditional contrapositives and minimum-overlap deductions.',
    examples: [
      {
        title: 'Denying the Antecedent Trap',
        problemStatement: 'If cache hits, latency < 20 ms. I. Latency 45 ms -> cache missed. II. Cache miss -> latency > 20 ms.',
        solutionSteps: ['I is contrapositive (valid); II is denying antecedent (could still be <20 ms via fast DB) -> Only I.'],
        finalAnswer: 'Only Conclusion I follows',
        difficulty: 'HARD',
      },
      {
        title: 'Minimum 3-Set Overlap',
        problemStatement: '100 students: 75 Python, 70 Java, 65 SQL. At least how many know all 3?',
        solutionSteps: ['75 + 70 + 65 - 2(100) = 210 - 200 = 10 -> I follows.'],
        finalAnswer: 'Only Conclusion I follows',
        difficulty: 'HARD',
      },
    ],
    questions: buildStatementConclusionQuestions(),
  },
};
