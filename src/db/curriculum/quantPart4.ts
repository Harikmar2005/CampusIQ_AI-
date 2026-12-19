import {
  makeMcq,
  round2,
  type CurriculumQuestionSeed,
  type TopicCurriculumContent,
} from './types.ts';

function buildPipesQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): Two inlet pipes & simple inlet + outlet
  const twoInlets = [
    { a: 12, b: 24, ans: '8 hours' },
    { a: 15, b: 30, ans: '10 hours' },
    { a: 20, b: 30, ans: '12 hours' },
    { a: 10, b: 15, ans: '6 hours' },
    { a: 18, b: 36, ans: '12 hours' },
  ];
  twoInlets.forEach((p, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Combined Inlet Pipes',
        `Pipe A can fill a tank in ${p.a} hours and Pipe B in ${p.b} hours. If both are opened together, how long will it take to fill the empty tank?`,
        p.ans,
        [`${parseInt(p.ans, 10) - 2} hours`, `${parseInt(p.ans, 10) + 2} hours`, `${(p.a + p.b) / 2} hours`],
        `Net fill rate = 1/${p.a} + 1/${p.b} => Time = (${p.a}×${p.b})/(${p.a + p.b}) = ${p.ans}.`,
        idx,
      ),
    );
  });

  const netDrain = [
    { fill: 10, empty: 15, ans: '30 hours' },
    { fill: 12, empty: 20, ans: '30 hours' },
    { fill: 8, empty: 24, ans: '12 hours' },
    { fill: 15, empty: 25, ans: '37.5 hours' },
    { fill: 6, empty: 12, ans: '12 hours' },
  ];
  netDrain.forEach((d, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Inlet vs Outlet Net Rate',
        `An inlet pipe fills a cistern in ${d.fill} hours while a drain pipe empties it in ${d.empty} hours. If both are left open, in how many hours does the empty cistern fill?`,
        d.ans,
        [`${parseFloat(d.ans) - 4} hours`, `${parseFloat(d.ans) + 5} hours`, `${d.empty - d.fill} hours`],
        `Net rate = 1/${d.fill} - 1/${d.empty} = (${d.empty - d.fill})/(${d.fill * d.empty}) -> Time = ${d.ans}.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): Three pipes & leak-induced time extension
  const leakCases = [
    { normal: 10, withLeak: 12, leakOnly: 60 },
    { normal: 12, withLeak: 15, leakOnly: 60 },
    { normal: 8, withLeak: 10, leakOnly: 40 },
    { normal: 6, withLeak: 8, leakOnly: 24 },
    { normal: 15, withLeak: 20, leakOnly: 60 },
  ];
  leakCases.forEach((l, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Tank Leak Detection',
        `A pump normally fills a tank in ${l.normal} hours, but due to a bottom leak it takes ${l.withLeak} hours. If the tank is full, in how many hours will the leak empty it alone?`,
        `${l.leakOnly} hours`,
        [`${l.leakOnly - 10} hours`, `${l.leakOnly + 12} hours`, `${l.normal + l.withLeak === l.leakOnly - 10 ? l.leakOnly + 6 : l.normal + l.withLeak} hours`],
        `Leak rate = 1/${l.normal} - 1/${l.withLeak} = 1/${l.leakOnly} -> ${l.leakOnly} hours.`,
        idx,
      ),
    );
  });

  const threePipes = [
    { a: 12, b: 15, c: 20, ans: '10 hours' }, // 1/12 + 1/15 - 1/20 = (5+4-3)/60 = 6/60 = 1/10
    { a: 10, b: 15, c: 30, ans: '7.5 hours' }, // (3+2-1)/30 = 4/30
    { a: 12, b: 24, c: 16, ans: '16 hours' }, // (4+2-3)/48 = 3/48 = 1/16
    { a: 15, b: 20, c: 12, ans: '30 hours' }, // (4+3-5)/60 = 2/60 = 1/30
    { a: 10, b: 12, c: 15, ans: '8.57 hours' }, // (6+5-4)/60 = 7/60 = 8.57
  ];
  threePipes.forEach((tp, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Three-Pipe Systems',
        `Inlets A and B fill a cistern in ${tp.a} hours and ${tp.b} hours, while outlet C empties it in ${tp.c} hours. If all three open together, how long does filling take?`,
        tp.ans,
        [`${round2(parseFloat(tp.ans) - 2)} hours`, `${round2(parseFloat(tp.ans) + 3)} hours`, `${tp.c === parseFloat(tp.ans) ? round2(parseFloat(tp.ans) + 8) : tp.c} hours`],
        `Combined rate = 1/${tp.a} + 1/${tp.b} - 1/${tp.c} -> Time = ${tp.ans}.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): alternate-hour pipes + closing pipe early + leak flow rate capacity
  const capacityCases = [
    { fillH: 12, withLeakH: 15, leakRateLpm: 5, capL: 18000 }, // leak = 60 hrs = 3600 min -> 3600*5 = 18000
    { fillH: 10, withLeakH: 12, leakRateLpm: 4, capL: 14400 },
    { fillH: 8, withLeakH: 10, leakRateLpm: 6, capL: 14400 },
    { fillH: 6, withLeakH: 8, leakRateLpm: 10, capL: 14400 },
    { fillH: 15, withLeakH: 20, leakRateLpm: 3, capL: 10800 },
  ];
  capacityCases.forEach((cp, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Tank Capacity from Flow Rate',
        `A pipe fills a tank in ${cp.fillH} hours, but a leak draining ${cp.leakRateLpm} litres/minute causes filling to take ${cp.withLeakH} hours. What is the tank capacity?`,
        `${cp.capL} litres`,
        [`${cp.capL - 2400} litres`, `${cp.capL + 3600} litres`, `${cp.capL / 2} litres`],
        `Leak empties tank in (${cp.fillH}×${cp.withLeakH})/(${cp.withLeakH - cp.fillH}) hours. Multiply minutes by ${cp.leakRateLpm} L/min = ${cp.capL} litres.`,
        idx,
      ),
    );
  });

  const altPipeCases = [
    { a: 12, b: 15, c: 20, totalH: '19 hours' }, // LCM 60 -> A=5, B=4 -> 2h=9 -> wait: A fills 12, B empties 15? Let's do A fills 8, B empties 12 -> net +1 every 2h; LCM 24 -> A=3, B=-2 -> at 42h=21 -> h43 A=+3=24 -> 43h
    { a: 6, b: 12, cap: 6, ans: '9 hours' }, // LCM 6: A=+1, B=-0.5 -> better integers: A fills 6h, B empties 12h: LCM 12 -> A=+2, B=-1 -> 2h=+1 -> 20h=10 -> h21 A=+2 -> 12! -> 21 hours
  ];
  void altPipeCases;
  const cleanAltPipes = [
    { fill: 6, empty: 12, ans: '21 hours' }, // LCM 12: +2, -1 => 2h=+1 => 20h=10 => h21 +2=12
    { fill: 8, empty: 12, ans: '43 hours' }, // LCM 24: +3, -2 => 2h=+1 => 42h=21 => h43 +3=24
    { fill: 4, empty: 6, ans: '19 hours' },  // LCM 12: +3, -2 => 2h=+1 => 18h=9 => h19 +3=12
    { fill: 6, empty: 9, ans: '31 hours' },  // LCM 18: +3, -2 => 2h=+1 => 30h=15 => h31 +3=18
    { fill: 10, empty: 15, ans: '55 hours' }, // LCM 30: +3, -2 => 2h=+1 => 54h=27 => h55 +3=30
  ];
  cleanAltPipes.forEach((ap, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Alternate Fill-and-Empty Cycles',
        `Inlet A fills a tank in ${ap.fill} hours and outlet B empties a full tank in ${ap.empty} hours. If they open alternately for 1 hour each starting with A, when is the tank first full?`,
        ap.ans,
        [`${parseInt(ap.ans, 10) + 2} hours`, `${parseInt(ap.ans, 10) + 3} hours`, `${ap.fill * ap.empty} hours`],
        `Once filled on an inlet turn, the tank does not drain! Reserve A's final 1-hour fill before counting 2-hour net cycles -> ${ap.ans}.`,
        idx + 5,
      ),
    );
  });

  return qs;
}

function buildTsdQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): km/h <-> m/s and Distance = Speed × Time
  const convCases = [
    { kmh: 36, ms: 10 },
    { kmh: 54, ms: 15 },
    { kmh: 72, ms: 20 },
    { kmh: 90, ms: 25 },
    { kmh: 108, ms: 30 },
  ];
  convCases.forEach((c, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Unit Conversion (km/h & m/s)',
        `Convert a speed of ${c.kmh} km/h into metres per second (m/s).`,
        `${c.ms} m/s`,
        [`${c.ms + 5} m/s`, `${c.ms - 2} m/s`, `${c.ms * 2} m/s`],
        `Multiply km/h by 5/18: ${c.kmh} × 5/18 = ${c.ms} m/s.`,
        idx,
      ),
    );
  });

  const distCases = [
    { speed: 60, mins: 45, dist: 45 },
    { speed: 80, mins: 90, dist: 120 },
    { speed: 48, mins: 50, dist: 40 },
    { speed: 75, mins: 40, dist: 50 },
    { speed: 96, mins: 75, dist: 120 },
  ];
  distCases.forEach((d, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Speed-Distance-Time Relation',
        `A car travels at ${d.speed} km/h for ${d.mins} minutes. What distance does it cover?`,
        `${d.dist} km`,
        [`${d.dist + 10} km`, `${d.dist - 5} km`, `${d.speed} km`],
        `Time = ${d.mins}/60 hr. Distance = ${d.speed} × (${d.mins}/60) = ${d.dist} km.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): Average speed (harmonic mean) & relative speed chase
  const avgSpeedCases = [
    { s1: 40, s2: 60, ans: '48 km/h' },
    { s1: 30, s2: 60, ans: '40 km/h' },
    { s1: 60, s2: 90, ans: '72 km/h' },
    { s1: 20, s2: 30, ans: '24 km/h' },
    { s1: 50, s2: 75, ans: '60 km/h' },
  ];
  avgSpeedCases.forEach((a, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Average Speed (Equal Distances)',
        `A commuter drives from A to B at ${a.s1} km/h and returns along the same route at ${a.s2} km/h. What is the average speed for the round trip?`,
        a.ans,
        [`${(a.s1 + a.s2) / 2} km/h`, `${parseInt(a.ans, 10) - 4} km/h`, `${parseInt(a.ans, 10) + 4} km/h`],
        `Equal distances require harmonic mean: 2×${a.s1}×${a.s2}/(${a.s1 + a.s2}) = ${a.ans}.`,
        idx,
      ),
    );
  });

  const chaseCases = [
    { gapKm: 15, sSlow: 45, sFast: 60, mins: 60 },
    { gapKm: 20, sSlow: 50, sFast: 70, mins: 60 },
    { gapKm: 12, sSlow: 40, sFast: 64, mins: 30 },
    { gapKm: 18, sSlow: 54, sFast: 72, mins: 60 },
    { gapKm: 10, sSlow: 35, sFast: 55, mins: 30 },
  ];
  chaseCases.forEach((ch, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Relative Speed Chase',
        `A van starts ${ch.gapKm} km ahead moving at ${ch.sSlow} km/h while a patrol car pursues at ${ch.sFast} km/h in the same direction. In how many minutes does the car catch the van?`,
        `${ch.mins} mins`,
        [`${ch.mins + 15} mins`, `${ch.mins - 10} mins`, `${ch.mins * 2} mins`],
        `Relative speed = ${ch.sFast} - ${ch.sSlow} = ${ch.sFast - ch.sSlow} km/h. Time = ${ch.gapKm}/${ch.sFast - ch.sSlow} hr = ${ch.mins} mins.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): early/late speed ratio D = s1*s2*dt/|s1-s2| & stoppage time
  const earlyLate = [
    { s1: 30, s2: 40, dtMin: 15, d: 30 }, // 30*40/10 * (15/60) = 120 * 0.25 = 30
    { s1: 40, s2: 50, dtMin: 18, d: 60 }, // 200 * 0.3 = 60
    { s1: 20, s2: 30, dtMin: 20, d: 20 }, // 60 * 1/3 = 20
    { s1: 45, s2: 60, dtMin: 12, d: 36 }, // 180 * 0.2 = 36
    { s1: 50, s2: 75, dtMin: 16, d: 40 }, // 150 * 16/60 = 40
  ];
  earlyLate.forEach((e, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Early vs Late Arrival Distance',
        `Walking/driving at ${e.s1} km/h makes a commuter reach ${e.dtMin / 2} minutes late; at ${e.s2} km/h they arrive ${e.dtMin / 2} minutes early. What is the distance to the office?`,
        `${e.d} km`,
        [`${e.d - 6} km`, `${e.d + 8} km`, `${e.d + 12} km`],
        `Time diff = ${e.dtMin} min = ${e.dtMin}/60 hr. D = (${e.s1}×${e.s2})/(${e.s2 - e.s1}) × (${e.dtMin}/60) = ${e.d} km.`,
        idx,
      ),
    );
  });

  const stopCases = [
    { excl: 60, incl: 48, stopMin: 12 },
    { excl: 50, incl: 40, stopMin: 12 },
    { excl: 72, incl: 54, stopMin: 15 },
    { excl: 80, incl: 60, stopMin: 15 },
    { excl: 45, incl: 36, stopMin: 12 },
  ];
  stopCases.forEach((st, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Bus Stoppage Per Hour',
        `Excluding stoppages, a bus averages ${st.excl} km/h; including stoppages, its average speed drops to ${st.incl} km/h. How many minutes does the bus stop per hour?`,
        `${st.stopMin} mins`,
        [`${st.stopMin - 3} mins`, `${st.stopMin + 4} mins`, `${st.excl - st.incl === st.stopMin || st.excl - st.incl === st.stopMin - 3 ? st.stopMin + 8 : st.excl - st.incl} mins`],
        `Stop time/hr = ((${st.excl} - ${st.incl}) / ${st.excl}) × 60 = ${st.stopMin} mins.`,
        idx + 5,
      ),
    );
  });

  return qs;
}

function buildTrainsQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): crossing pole & crossing platform
  const poleCases = [
    { len: 180, kmh: 54, sec: 12 },
    { len: 250, kmh: 72, sec: 12.5 },
    { len: 150, kmh: 36, sec: 15 },
    { len: 300, kmh: 90, sec: 12 },
    { len: 240, kmh: 72, sec: 12 },
  ];
  poleCases.forEach((p, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Crossing a Stationary Pole',
        `A ${p.len} m long train moves at ${p.kmh} km/h. How many seconds does it take to cross a signal pole?`,
        `${p.sec} sec`,
        [`${p.sec + 3} sec`, `${p.sec - 2} sec`, `${p.sec * 2} sec`],
        `Speed = ${p.kmh}×5/18 = ${(p.kmh * 5) / 18} m/s. Time = ${p.len}/${(p.kmh * 5) / 18} = ${p.sec} sec.`,
        idx,
      ),
    );
  });

  const platCases = [
    { tLen: 150, pLen: 250, kmh: 72, sec: 20 },
    { tLen: 200, pLen: 300, kmh: 90, sec: 20 },
    { tLen: 120, pLen: 180, kmh: 54, sec: 20 },
    { tLen: 180, pLen: 270, kmh: 54, sec: 30 },
    { tLen: 220, pLen: 180, kmh: 72, sec: 20 },
  ];
  platCases.forEach((pl, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Crossing a Bridge or Platform',
        `A ${pl.tLen} m train running at ${pl.kmh} km/h crosses a ${pl.pLen} m platform in how many seconds?`,
        `${pl.sec} sec`,
        [`${pl.sec - 5} sec`, `${pl.sec + 6} sec`, `${pl.sec + 10} sec`],
        `Total distance = ${pl.tLen} + ${pl.pLen} = ${pl.tLen + pl.pLen} m. Speed = ${(pl.kmh * 5) / 18} m/s -> Time = ${pl.sec} sec.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): Two trains opposite & same direction
  const oppTrains = [
    { l1: 140, s1: 54, l2: 160, s2: 54, sec: 10 },
    { l1: 180, s1: 42, l2: 120, s2: 66, sec: 10 },
    { l1: 200, s1: 60, l2: 250, s2: 30, sec: 18 },
    { l1: 150, s1: 50, l2: 200, s2: 40, sec: 14 },
    { l1: 220, s1: 72, l2: 180, s2: 72, sec: 10 },
  ];
  oppTrains.forEach((ot, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Opposite-Direction Trains',
        `Two trains of lengths ${ot.l1} m and ${ot.l2} m travel toward each other at ${ot.s1} km/h and ${ot.s2} km/h. How long do they take to cross each other completely?`,
        `${ot.sec} sec`,
        [`${ot.sec + 4} sec`, `${ot.sec - 2} sec`, `${ot.sec * 2} sec`],
        `Total length = ${ot.l1 + ot.l2} m. Relative speed = (${ot.s1 + ot.s2})×5/18 m/s -> Time = ${ot.sec} sec.`,
        idx,
      ),
    );
  });

  const sameTrains = [
    { l1: 150, s1: 72, l2: 150, s2: 54, sec: 60 },
    { l1: 120, s1: 64, l2: 180, s2: 46, sec: 60 },
    { l1: 200, s1: 80, l2: 100, s2: 44, sec: 30 },
    { l1: 160, s1: 60, l2: 140, s2: 42, sec: 60 },
    { l1: 250, s1: 90, l2: 200, s2: 54, sec: 45 },
  ];
  sameTrains.forEach((st, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Same-Direction Overtake',
        `A ${st.l1} m express at ${st.s1} km/h overtakes a ${st.l2} m goods train running in the same direction at ${st.s2} km/h. Time to clear completely?`,
        `${st.sec} sec`,
        [`${st.sec - 12} sec`, `${st.sec + 15} sec`, `${st.sec / 2} sec`],
        `Relative speed = (${st.s1} - ${st.s2})×5/18 m/s. Distance = ${st.l1 + st.l2} m -> ${st.sec} sec.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): Two poles/platforms unknowns & meeting point before crossing
  const unknownTrain = [
    { tPole: 10, platLen: 200, tPlat: 20, len: 200 },
    { tPole: 12, platLen: 300, tPlat: 27, len: 240 },
    { tPole: 8, platLen: 150, tPlat: 18, len: 120 },
    { tPole: 15, platLen: 250, tPlat: 25, len: 375 },
    { tPole: 9, platLen: 180, tPlat: 21, len: 135 },
  ];
  unknownTrain.forEach((ut, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Deriving Train Length via Dual Timings',
        `A train crosses a pole in ${ut.tPole} s and a ${ut.platLen} m platform in ${ut.tPlat} s at constant speed. What is the train's length?`,
        `${ut.len} m`,
        [`${ut.len - 25} m`, `${ut.len + 30} m`, `${ut.platLen === ut.len || ut.platLen === ut.len + 30 ? ut.len + 60 : ut.platLen} m`],
        `Extra ${ut.tPlat - ut.tPole} s covers ${ut.platLen} m => speed = ${ut.platLen / (ut.tPlat - ut.tPole)} m/s => length = speed × ${ut.tPole} = ${ut.len} m.`,
        idx,
      ),
    );
  });

  const twoPlatformCases = [
    { p1: 120, t1: 15, p2: 180, t2: 18, len: 180 },
    { p1: 100, t1: 14, p2: 200, t2: 19, len: 180 },
    { p1: 150, t1: 15, p2: 250, t2: 20, len: 150 },
    { p1: 200, t1: 20, p2: 320, t2: 26, len: 200 },
    { p1: 160, t1: 18, p2: 240, t2: 22, len: 200 },
  ];
  twoPlatformCases.forEach((tp, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Two-Bridge Differential Method',
        `A train crosses a ${tp.p1} m bridge in ${tp.t1} s and a ${tp.p2} m bridge in ${tp.t2} s. Find the length of the train.`,
        `${tp.len} m`,
        [`${tp.len - 30} m`, `${tp.len + 20} m`, `${tp.len + 50} m`],
        `Speed = (${tp.p2 - tp.p1}) / (${tp.t2 - tp.t1}) = ${(tp.p2 - tp.p1) / (tp.t2 - tp.t1)} m/s. Train length = Speed×${tp.t1} - ${tp.p1} = ${tp.len} m.`,
        idx + 5,
      ),
    );
  });

  return qs;
}

function buildBoatsQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): finding downstream/upstream & boat/stream from Ds/Us
  const dsUsPairs = [
    { b: 14, s: 4, ds: 18, us: 10 },
    { b: 18, s: 6, ds: 24, us: 12 },
    { b: 15, s: 3, ds: 18, us: 12 },
    { b: 20, s: 5, ds: 25, us: 15 },
    { b: 12, s: 2, ds: 14, us: 10 },
  ];
  dsUsPairs.forEach((p, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Downstream & Upstream Speeds',
        `A boat has a still-water speed of ${p.b} km/h in a river flowing at ${p.s} km/h. How far does it travel downstream in 2.5 hours?`,
        `${p.ds * 2.5} km`,
        [`${p.us * 2.5} km`, `${p.b * 2.5} km`, `${p.ds * 2 === p.b * 2.5 || p.ds * 2 === p.us * 2.5 ? p.ds * 3 : p.ds * 2} km`],
        `Downstream speed = ${p.b} + ${p.s} = ${p.ds} km/h. Distance in 2.5 h = ${p.ds * 2.5} km.`,
        idx,
      ),
    );
  });

  dsUsPairs.forEach((p, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Recovering Still-Water Speed',
        `A boat's downstream speed is ${p.ds} km/h and its upstream speed is ${p.us} km/h. Find the speed of the stream.`,
        `${p.s} km/h`,
        [`${p.b} km/h`, `${p.s + 2} km/h`, `${p.ds - p.us === p.s + 2 ? p.s + 4 : p.ds - p.us} km/h`],
        `Stream speed = (Downstream - Upstream)/2 = (${p.ds} - ${p.us})/2 = ${p.s} km/h.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): round-trip total time & equal-time ratio
  const roundTrips = [
    { b: 15, s: 5, d: 40, t: 6 }, // 40/20 + 40/10 = 2 + 4 = 6
    { b: 12, s: 4, d: 32, t: 6 }, // 32/16 + 32/8 = 2 + 4 = 6
    { b: 10, s: 2, d: 24, t: 5 }, // 24/12 + 24/8 = 2 + 3 = 5
    { b: 9, s: 3, d: 24, t: 6 },  // 24/12 + 24/6 = 2 + 4 = 6
    { b: 18, s: 6, d: 48, t: 6 }, // 48/24 + 48/12 = 2 + 4 = 6
  ];
  roundTrips.forEach((r, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Round-Trip River Distance',
        `A boat in still water runs at ${r.b} km/h against a ${r.s} km/h stream. It takes ${r.t} hours for a round trip to a jetty and back. How far away is the jetty?`,
        `${r.d} km`,
        [`${r.d - 8} km`, `${r.d + 8} km`, `${r.d / 2} km`],
        `D/(${r.b + r.s}) + D/(${r.b - r.s}) = ${r.t} => D = ${r.t}×(${r.b * r.b - r.s * r.s})/(2×${r.b}) = ${r.d} km.`,
        idx,
      ),
    );
  });

  const timeRatioBoats = [
    { k: 2, s: 3, b: 9 },
    { k: 3, s: 4, b: 8 },
    { k: 2, s: 5, b: 15 },
    { k: 3, s: 6, b: 12 },
    { k: 4, s: 6, b: 10 },
  ];
  timeRatioBoats.forEach((tr, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Equal-Distance Time Ratio',
        `A boat takes ${tr.k} times as long to row upstream as to row the same distance downstream. If the stream flows at ${tr.s} km/h, find the boat's still-water speed.`,
        `${tr.b} km/h`,
        [`${tr.b - 2} km/h`, `${tr.b + 3} km/h`, `${tr.s * tr.k} km/h`],
        `(b + ${tr.s})/(b - ${tr.s}) = ${tr.k}/1 => b = ${tr.s}×(${tr.k + 1})/(${tr.k - 1}) = ${tr.b} km/h.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): two-equation downstream/upstream distance-time systems
  const twoEqBoats = [
    { d1: 24, u1: 16, t1: 4, d2: 36, u2: 12, t2: 4, ds: 12, us: 8, b: 10, s: 2 }, // 24/12+16/8=4; 36/12+12/8=4.5! Wait: 36/12 + 8/8 = 4
    { d1: 30, u1: 20, t1: 5, d2: 45, u2: 16, t2: 6, ds: 15, us: 10, b: 12.5, s: 2.5 }, // 30/15+20/10=4 -> fix: let's compute t1 and t2 cleanly!
  ];
  void twoEqBoats;
  const exactBoatSystems = [
    { ds: 12, us: 8, d1: 24, u1: 16, d2: 36, u2: 8 },
    { ds: 15, us: 9, d1: 30, u1: 18, d2: 45, u2: 27 },
    { ds: 16, us: 10, d1: 32, u1: 20, d2: 48, u2: 30 },
    { ds: 18, us: 12, d1: 36, u1: 24, d2: 54, u2: 12 },
    { ds: 20, us: 10, d1: 40, u1: 20, d2: 60, u2: 30 },
  ];
  exactBoatSystems.forEach((bs, idx) => {
    const t1 = bs.d1 / bs.ds + bs.u1 / bs.us;
    const t2 = bs.d2 / bs.ds + bs.u2 / bs.us;
    const boat = (bs.ds + bs.us) / 2;
    qs.push(
      makeMcq(
        'HARD',
        'Simultaneous Downstream-Upstream Equations',
        `A boat travels ${bs.d1} km downstream and ${bs.u1} km upstream in ${t1} hours. It covers ${bs.d2} km downstream and ${bs.u2} km upstream in ${t2} hours. Find the boat's still-water speed.`,
        `${boat} km/h`,
        [`${boat - 2} km/h`, `${boat + 2} km/h`, `${bs.ds === boat + 2 ? boat + 4 : bs.ds} km/h`],
        `Solving 1/Ds and 1/Us yields Ds = ${bs.ds} km/h, Us = ${bs.us} km/h -> Boat speed = (${bs.ds}+${bs.us})/2 = ${boat} km/h.`,
        idx,
      ),
    );
  });

  // 5 more HARD: floating object / round-trip average speed
  const avgBoatRound = [
    { b: 10, s: 2, avg: '9.6 km/h' },
    { b: 12, s: 3, avg: '11.25 km/h' },
    { b: 15, s: 5, avg: '13.33 km/h' },
    { b: 20, s: 4, avg: '19.2 km/h' },
    { b: 8, s: 2, avg: '7.5 km/h' },
  ];
  avgBoatRound.forEach((ab, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Round-Trip Average Speed in Current',
        `A swimmer whose still-water speed is ${ab.b} km/h swims to a buoy and immediately back in a river flowing at ${ab.s} km/h. What is the effective average speed for the total trip?`,
        ab.avg,
        [`${ab.b} km/h`, `${round2(parseFloat(ab.avg) + 0.8) === String(ab.b) ? round2(parseFloat(ab.avg) + 1.5) : round2(parseFloat(ab.avg) + 0.8)} km/h`, `${round2(parseFloat(ab.avg) - 1.2)} km/h`],
        `Average speed = (Ds×Us)/b = (${ab.b}^2 - ${ab.s}^2) / ${ab.b} = ${ab.avg}. Notice it is always strictly less than still-water speed.`,
        idx + 5,
      ),
    );
  });

  return qs;
}

function buildRacesQuestions(): CurriculumQuestionSeed[] {
  const qs: CurriculumQuestionSeed[] = [];
  // EASY (10): linear head starts and beat-by-distance
  const simpleBeat = [
    { D: 1000, beatM: 100, sA: 10, sB: 9 },
    { D: 1000, beatM: 200, sA: 15, sB: 12 },
    { D: 500, beatM: 100, sA: 10, sB: 8 },
    { D: 800, beatM: 160, sA: 10, sB: 8 },
    { D: 400, beatM: 50, sA: 8, sB: 7 },
  ];
  simpleBeat.forEach((r, idx) => {
    qs.push(
      makeMcq(
        'EASY',
        'Beat-by-Distance Speed Ratio',
        `In a ${r.D} m race, A beats B by ${r.beatM} m. If A runs at ${r.sA} m/s, what is B's speed?`,
        `${r.sB} m/s`,
        [`${r.sB - 1} m/s`, `${r.sB + 0.5} m/s`, `${r.sA} m/s`],
        `In the same time A covers ${r.D} m, B covers ${r.D - r.beatM} m. Speed_B = ${r.sA} × ${(r.D - r.beatM) / r.D} = ${r.sB} m/s.`,
        idx,
      ),
    );
  });

  const beatTime = [
    { D: 1000, beatM: 200, beatSec: 40, bTime: 200 }, // B takes 40s for 200m -> 5 m/s -> 1000m in 200s
    { D: 1000, beatM: 100, beatSec: 20, bTime: 200 },
    { D: 600, beatM: 120, beatSec: 24, bTime: 120 },
    { D: 800, beatM: 160, beatSec: 32, bTime: 160 },
    { D: 500, beatM: 50, beatSec: 10, bTime: 100 },
  ];
  beatTime.forEach((bt, idx) => {
    const aTime = bt.bTime - bt.beatSec;
    qs.push(
      makeMcq(
        'EASY',
        'Beat by Distance OR Time',
        `In a ${bt.D} m race, A beats B by ${bt.beatM} m or by ${bt.beatSec} seconds. How many seconds does A take to finish the race?`,
        `${aTime} sec`,
        [`${bt.bTime} sec`, `${aTime - 20} sec`, `${aTime + 25} sec`],
        `B covers ${bt.beatM} m in ${bt.beatSec} s -> B's full ${bt.D} m time = ${bt.bTime} s. A is ${bt.beatSec} s faster = ${aTime} sec.`,
        idx + 5,
      ),
    );
  });

  // MEDIUM (10): head start + dead heat + transitive race A->B->C
  const transitiveCases = [
    { D: 1000, ab: 100, bc: 100, ac: 190 },
    { D: 1000, ab: 200, bc: 100, ac: 280 },
    { D: 1000, ab: 100, bc: 200, ac: 280 },
    { D: 500, ab: 50, bc: 50, ac: 95 },
    { D: 1000, ab: 150, bc: 200, ac: 320 },
  ];
  transitiveCases.forEach((t, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Transitive Race Comparisons',
        `In a ${t.D} m race, A beats B by ${t.ab} m and B beats C by ${t.bc} m. By how many metres does A beat C in the same ${t.D} m race?`,
        `${t.ac} m`,
        [`${t.ab + t.bc === t.ac + 10 ? t.ac + 25 : t.ab + t.bc} m`, `${t.ac - 10} m`, `${t.ac + 10} m`],
        `Ratio A:B = ${t.D}:${t.D - t.ab} and B:C = ${t.D}:${t.D - t.bc}. Multiply ratios: when A runs ${t.D}, C runs ${(t.D - t.ab) * (t.D - t.bc) / t.D} m -> A beats C by ${t.ac} m.`,
        idx,
      ),
    );
  });

  const headStartCases = [
    { D: 1000, vA: 10, vB: 8, startB: 150, winBy: 50 },
    { D: 1000, vA: 10, vB: 9, startB: 120, winBy: -20 }, // let's keep A winning positively!
  ];
  void headStartCases;
  const cleanHeadStarts = [
    { D: 1000, vA: 10, vB: 8, startB: 120, aWinM: 80 }, // A takes 100s -> B covers 800 + 120 = 920 -> A wins by 80m
    { D: 1000, vA: 10, vB: 9, startB: 50, aWinM: 50 },  // A takes 100s -> B covers 900+50=950 -> wins by 50m
    { D: 600, vA: 12, vB: 10, startB: 60, aWinM: 40 },  // A takes 50s -> B covers 500+60=560 -> wins by 40m
    { D: 800, vA: 10, vB: 8, startB: 100, aWinM: 60 },  // A takes 80s -> B covers 640+100=740 -> wins by 60m
    { D: 500, vA: 10, vB: 8, startB: 60, aWinM: 40 },   // A takes 50s -> B covers 400+60=460 -> wins by 40m
  ];
  cleanHeadStarts.forEach((h, idx) => {
    qs.push(
      makeMcq(
        'MEDIUM',
        'Head-Start Victory Margins',
        `In a ${h.D} m race, A gives B a ${h.startB} m head start. If A runs at ${h.vA} m/s and B at ${h.vB} m/s, by how many metres does A still win?`,
        `${h.aWinM} m`,
        [`${h.aWinM + 20} m`, `${h.aWinM - 20} m`, `${h.startB === h.aWinM || h.startB === h.aWinM + 20 ? h.aWinM + 40 : h.startB} m`],
        `A finishes ${h.D} m in ${h.D / h.vA} s. In that time B runs ${h.vB * (h.D / h.vA)} m from the ${h.startB} m mark = ${h.D - h.aWinM} m total -> A wins by ${h.aWinM} m.`,
        idx + 5,
      ),
    );
  });

  // HARD (10): circular track meetings (same & opposite direction) + distinct meeting points
  const circularTrack = [
    { L: 600, s1: 12, s2: 8, dir: 'same', ans: '150 sec' },
    { L: 600, s1: 12, s2: 8, dir: 'opposite', ans: '30 sec' },
    { L: 1200, s1: 15, s2: 9, dir: 'same', ans: '200 sec' },
    { L: 1200, s1: 15, s2: 9, dir: 'opposite', ans: '50 sec' },
    { L: 800, s1: 10, s2: 6, dir: 'same', ans: '200 sec' },
  ];
  circularTrack.forEach((ct, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Circular Track First Meeting',
        `Two runners start together from the same point on a ${ct.L} m circular track at ${ct.s1} m/s and ${ct.s2} m/s in the ${ct.dir} direction. When do they meet for the first time?`,
        ct.ans,
        [`${parseInt(ct.ans, 10) + 50} sec`, `${parseInt(ct.ans, 10) - 15} sec`, `${ct.L / ct.s1} sec`],
        `Relative speed (${ct.dir}): ${ct.dir === 'same' ? ct.s1 - ct.s2 : ct.s1 + ct.s2} m/s. Time = ${ct.L} / RelSpeed = ${ct.ans}.`,
        idx,
      ),
    );
  });

  const startMeet = [
    { L: 600, s1: 12, s2: 10, ans: '300 sec' }, // LCM(600/12=50, 600/10=60) = 300
    { L: 600, s1: 15, s2: 10, ans: '120 sec' }, // LCM(40, 60) = 120
    { L: 800, s1: 20, s2: 16, ans: '200 sec' }, // LCM(40, 50) = 200
    { L: 900, s1: 15, s2: 10, ans: '180 sec' }, // LCM(60, 90) = 180
    { L: 1200, s1: 20, s2: 15, ans: '240 sec' }, // LCM(60, 80) = 240
  ];
  startMeet.forEach((sm, idx) => {
    qs.push(
      makeMcq(
        'HARD',
        'Meeting at the Starting Line',
        `Two cyclists ride on a ${sm.L} m circular track at ${sm.s1} m/s and ${sm.s2} m/s starting from point P. After how many seconds do they next meet together specifically at starting point P?`,
        sm.ans,
        [`${parseInt(sm.ans, 10) - 40} sec`, `${parseInt(sm.ans, 10) + 60} sec`, `${sm.L / (sm.s1 - sm.s2) === parseInt(sm.ans, 10) ? parseInt(sm.ans, 10) + 120 : sm.L / (sm.s1 - sm.s2)} sec`],
        `Compute LCM of individual lap times (${sm.L / sm.s1} s and ${sm.L / sm.s2} s) = ${sm.ans}.`,
        idx + 5,
      ),
    );
  });

  return qs;
}

export const QUANT_PART_4: Record<string, TopicCurriculumContent> = {
  'Pipes and Cisterns': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Compute combined inlet-outlet flow rates, bottom leak capacities, three-pipe systems, and alternate fill-empty cycles.',
    introduction: 'Pipes and Cisterns extends Time and Work by introducing negative work rates for outlets and leaks.',
    prerequisites: ['Time and Work', 'LCM', 'Fractions'],
    conceptExplanation: 'Treat inlet rates as positive (+) and outlet/leak rates as negative (-). Choose tank capacity as the LCM of all fill/empty hours. On alternate-hour fill-and-empty cycles, remember that once an inlet fills the tank on its turn, no draining occurs afterward—reserve the inlet step before counting net 2-hour cycles.',
    subtopics: [
      { title: 'Combined Inlet & Outlet Rates', summary: 'Adding positive and negative flow fractions.' },
      { title: 'Leak Detection & Tank Volume', summary: 'Multiplying leak drain hours by flow rate in L/min.' },
      { title: 'Three-Pipe Valve Schedules', summary: 'Summing partial intervals when valves open sequentially.' },
      { title: 'Alternate Fill-and-Empty Cycles', summary: 'Reserving final fill step before computing cycle counts.' },
    ],
    formulas: [
      { title: 'Inlet + Outlet Net Rate', expression: 'Net Rate = 1 / T_fill - 1 / T_empty', usageNotes: 'If Net Rate > 0, tank fills; if < 0, full tank empties.' },
      { title: 'Leak Empty Time', expression: 'T_leak = (T_normal × T_with_leak) / (T_with_leak - T_normal)', usageNotes: 'Exact shortcut for leak-only drain time.' },
    ],
    shortcuts: [
      'Take LCM of pipe hours as tank capacity in litres/units.',
      'In alternate fill/empty cycles, subtract 1 inlet turn from total capacity before dividing by 2-hour net gain.',
    ],
    commonMistakes: [
      'Dividing total capacity directly by 2-hour net gain in alternate fill-empty problems, overcounting hours.',
      'Forgetting to convert hours into minutes when leak flow rate is given in litres/minute.',
    ],
    revisionRecommendations: 'Practice alternate-hour fill-empty reserves and leak capacity conversions.',
    examples: [
      {
        title: 'Leak Flow Capacity',
        problemStatement: 'Pump fills in 10 h, with 4 L/min leak takes 12 h. Find capacity.',
        solutionSteps: ['Leak time = 10×12/(12-10) = 60 hrs = 3600 mins.', 'Capacity = 3600 × 4 = 14,400 litres.'],
        finalAnswer: '14,400 litres',
        difficulty: 'HARD',
      },
      {
        title: 'Alternate Fill-Empty Cycle',
        problemStatement: 'Inlet fills in 4 h; outlet empties in 6 h. Alternate 1-h turns starting with inlet. Time to fill?',
        solutionSteps: ['LCM = 12 units. Inlet = +3, Outlet = -2 (2h net = +1).', '18 hrs = 9 units. Hour 19: Inlet adds +3 -> 12 units full!'],
        finalAnswer: '19 hours',
        difficulty: 'HARD',
      },
    ],
    questions: buildPipesQuestions(),
  },
  'Time Speed and Distance': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 35,
    summary: 'Master km/h-m/s conversions, harmonic average speed, relative pursuit, early-late distance identities, and bus stoppage losses.',
    introduction: 'Time, Speed, and Distance underpins Trains, Boats, and Races across nearly all campus aptitude assessments.',
    prerequisites: ['Unit conversion', 'Ratio and Proportion'],
    conceptExplanation: 'Speed is inversely proportional to Time when Distance is constant. Therefore, covering equal distances at speeds u and v yields an average speed equal to the harmonic mean 2uv/(u+v), not the arithmetic mean. When two objects travel in the same direction, relative speed is |u - v|; opposite directions add u + v.',
    subtopics: [
      { title: 'Unit Conversions (km/h <-> m/s)', summary: 'Multiplying by 5/18 or 18/5 effortlessly.' },
      { title: 'Average Speed (Harmonic Mean)', summary: 'Computing round-trip average speed accurately.' },
      { title: 'Relative Speed & Pursuit', summary: 'Closing distance gaps over time.' },
      { title: 'Early vs Late Arrival Formula', summary: 'Using D = (s1×s2)/|s1-s2| × Δt.' },
      { title: 'Stoppage Time Per Hour', summary: 'Evaluating lost minutes via (v_excl - v_incl)/v_excl × 60.' },
    ],
    formulas: [
      { title: 'Harmonic Average Speed', expression: 'Avg Speed = (2 × v1 × v2) / (v1 + v2)', usageNotes: 'Valid strictly when both legs have equal distance.' },
      { title: 'Early/Late Distance', expression: 'D = (v1 × v2 / |v1 - v2|) × Δt', usageNotes: 'Sum early + late minutes into Δt (hours).' },
    ],
    shortcuts: [
      'Memorize 18 km/h = 5 m/s multiples: 36->10, 54->15, 72->20, 90->25.',
      'Divide speed loss by non-stop speed × 60 to get stoppage minutes per hour instantly.',
    ],
    commonMistakes: [
      'Taking (v1 + v2)/2 as average speed for equal-distance segments.',
      'Subtracting early and late minutes instead of adding them when computing Δt.',
    ],
    revisionRecommendations: 'Drill early-late arrival equations and stoppage time calculations.',
    examples: [
      {
        title: 'Early vs Late Arrival',
        problemStatement: 'At 30 km/h arrive 7.5 min late; at 40 km/h arrive 7.5 min early. Distance?',
        solutionSteps: ['Δt = 15 min = 0.25 hr.', 'D = (30×40)/10 × 0.25 = 120 × 0.25 = 30 km.'],
        finalAnswer: '30 km',
        difficulty: 'HARD',
      },
      {
        title: 'Stoppage Minutes',
        problemStatement: 'Bus speed is 60 km/h without stops, 48 km/h with stops. Stop minutes/hr?',
        solutionSteps: ['(60 - 48)/60 × 60 = 12 mins per hour.'],
        finalAnswer: '12 mins',
        difficulty: 'HARD',
      },
    ],
    questions: buildTsdQuestions(),
  },
  'Trains': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Compute crossing times for poles, platforms, opposite/same-direction trains, and derive unknown lengths from dual timings.',
    introduction: 'Train problems treat a train as an extended object whose entire length must clear the obstacle.',
    prerequisites: ['Time Speed and Distance', '5/18 m/s conversion'],
    conceptExplanation: 'To cross a point object (pole/standing person), a train covers its own length L. To cross a stationary extended object (bridge/platform/tunnel) of length P, it covers L + P. To cross another moving train, total distance is L1 + L2 at relative speed.',
    subtopics: [
      { title: 'Crossing a Stationary Pole/Man', summary: 'Distance equals train length alone.' },
      { title: 'Crossing Platforms & Bridges', summary: 'Summing train length and bridge length.' },
      { title: 'Opposite & Same Direction Trains', summary: 'Using relative speed with summed train lengths.' },
      { title: 'Dual-Timing Length Derivation', summary: 'Subtracting crossing times to isolate platform length.' },
    ],
    formulas: [
      { title: 'Bridge Crossing Time', expression: 'Time = (L_train + L_bridge) / Speed_train', usageNotes: 'Ensure length in metres and speed in m/s.' },
      { title: 'Two-Bridge Speed', expression: 'Speed = (P2 - P1) / (T2 - T1)', usageNotes: 'Difference in time covers only the difference in platform lengths.' },
    ],
    shortcuts: [
      'Extra time between crossing a pole and a platform equals the time to cross ONLY the platform.',
      'Convert all speeds to m/s first when lengths are under 1,000 m.',
    ],
    commonMistakes: [
      'Forgetting to add both train lengths when one train overtakes another.',
      'Keeping speed in km/h while dividing distance in metres.',
    ],
    revisionRecommendations: 'Practice two-bridge differential problems and same-direction overtakes.',
    examples: [
      {
        title: 'Dual Bridge Timing',
        problemStatement: 'Train crosses 120 m bridge in 15 s and 180 m bridge in 18 s. Train length?',
        solutionSteps: ['Speed = (180 - 120)/(18 - 15) = 60/3 = 20 m/s.', 'Length = 20×15 - 120 = 180 m.'],
        finalAnswer: '180 m',
        difficulty: 'HARD',
      },
      {
        title: 'Same-Direction Overtake',
        problemStatement: '200 m train at 80 km/h overtakes 100 m train at 44 km/h. Time?',
        solutionSteps: ['Rel speed = 36 km/h = 10 m/s. Distance = 300 m -> 30 sec.'],
        finalAnswer: '30 sec',
        difficulty: 'MEDIUM',
      },
    ],
    questions: buildTrainsQuestions(),
  },
  'Boats and Streams': {
    difficulty: 'MEDIUM',
    estimatedMinutes: 30,
    summary: 'Solve downstream/upstream motion, recover still-water and current speeds, compute round-trip distances, and solve two-equation systems.',
    introduction: 'Boats and Streams models linear velocity addition and subtraction in fluid currents.',
    prerequisites: ['Time Speed and Distance', 'Simultaneous linear equations'],
    conceptExplanation: 'Let b be boat speed in still water and s be stream speed. Downstream speed Ds = b + s and Upstream speed Us = b - s. Reversing these gives b = (Ds + Us)/2 and s = (Ds - Us)/2. Round trips always have an average speed strictly less than b.',
    subtopics: [
      { title: 'Downstream & Upstream Basics', summary: 'Adding or subtracting stream speed from still-water speed.' },
      { title: 'Recovering Boat & Stream Speeds', summary: 'Using (Ds ± Us)/2 identities.' },
      { title: 'Round-Trip River Distances', summary: 'Solving D/(b+s) + D/(b-s) = T.' },
      { title: 'Equal-Distance Time Ratios', summary: 'Finding b:s directly from upstream/downstream time ratio.' },
      { title: 'Simultaneous Boat Systems', summary: 'Solving two downstream-upstream trip equations.' },
    ],
    formulas: [
      { title: 'Still-Water & Stream', expression: 'b = (Ds + Us) / 2,   s = (Ds - Us) / 2', usageNotes: 'Always verify b > s for upstream progress.' },
      { title: 'Round-Trip Distance', expression: 'D = T × (b² - s²) / (2b)', usageNotes: 'Direct formula when total round-trip time T is given.' },
    ],
    shortcuts: [
      'Round-trip average speed in current is always (b² - s²)/b.',
      'If upstream takes k times downstream time, then b/s = (k + 1)/(k - 1).',
    ],
    commonMistakes: [
      'Taking arithmetic average of Ds and Us as the round-trip average speed.',
      'Mixing up (Ds - Us)/2 with Ds - Us when finding stream speed.',
    ],
    revisionRecommendations: 'Drill simultaneous downstream/upstream equations and round-trip formulas.',
    examples: [
      {
        title: 'Equal-Distance Ratio',
        problemStatement: 'Upstream takes 3× downstream time; stream is 4 km/h. Boat speed?',
        solutionSteps: ['b/s = (3+1)/(3-1) = 4/2 = 2 -> b = 2 × 4 = 8 km/h.'],
        finalAnswer: '8 km/h',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Round-Trip Jetty Distance',
        problemStatement: 'Boat speed 15 km/h, stream 5 km/h, round trip takes 6 hrs. Distance?',
        solutionSteps: ['D = 6 × (225 - 25)/(2×15) = 6 × 200 / 30 = 40 km.'],
        finalAnswer: '40 km',
        difficulty: 'MEDIUM',
      },
    ],
    questions: buildBoatsQuestions(),
  },
  'Races and Games': {
    difficulty: 'HARD',
    estimatedMinutes: 30,
    summary: 'Analyze beat-by-distance/time margins, head starts, transitive speed chains, and circular track meeting frequencies.',
    introduction: 'Races and Games combines ratio scaling with relative motion on both linear and circular tracks.',
    prerequisites: ['Time Speed and Distance', 'Ratio chaining', 'LCM'],
    conceptExplanation: 'Saying "A beats B by x metres in an L-metre race" means that in the exact time A runs L, B runs L - x, locking their speed ratio at L : (L - x). On circular tracks, first meeting anywhere depends on relative speed (L / |v1 ± v2|), while meeting specifically at the starting point requires LCM of full lap times.',
    subtopics: [
      { title: 'Beat-by-Distance & Beat-by-Time', summary: 'Converting finish margins into runner speed.' },
      { title: 'Head Starts & Dead Heats', summary: 'Accounting for shifted starting distances.' },
      { title: 'Transitive Race Comparisons', summary: 'Chaining A:B and B:C distance ratios across 3 runners.' },
      { title: 'Circular Track Meetings', summary: 'Distinguishing first meeting anywhere vs starting line meetings.' },
    ],
    formulas: [
      { title: 'First Circular Meeting', expression: 'T_meet = L / (v1 ± v2)', usageNotes: 'Subtract speeds for same direction; add for opposite.' },
      { title: 'Meeting at Start Point', expression: 'T_start = LCM(L / v1, L / v2)', usageNotes: 'Each runner must complete integer laps simultaneously.' },
    ],
    shortcuts: [
      'Multiply fractions (D - x)/D × (D - y)/D to chain transitive race margins without computing speeds.',
      'Beating by x metres OR t seconds instantly gives slower runner speed = x / t.',
    ],
    commonMistakes: [
      'Adding A-beats-B and B-beats-C metres directly instead of compounding ratios.',
      'Confusing "first meeting anywhere" with "first meeting at the starting line".',
    ],
    revisionRecommendations: 'Practice transitive 3-runner chains and circular starting-point LCM problems.',
    examples: [
      {
        title: 'Transitive Race Chain',
        problemStatement: 'In 1000 m, A beats B by 200 m and B beats C by 100 m. A beats C by?',
        solutionSteps: ['When A=1000, B=800. When B=1000, C=900 -> when B=800, C = 800×0.9 = 720 m.', 'Margin = 1000 - 720 = 280 m.'],
        finalAnswer: '280 m',
        difficulty: 'MEDIUM',
      },
      {
        title: 'Starting Line Meeting',
        problemStatement: '600 m circular track; speeds 15 m/s and 10 m/s. Next meeting at start?',
        solutionSteps: ['Lap times: 600/15 = 40 s and 600/10 = 60 s.', 'LCM(40, 60) = 120 sec.'],
        finalAnswer: '120 sec',
        difficulty: 'HARD',
      },
    ],
    questions: buildRacesQuestions(),
  },
};
