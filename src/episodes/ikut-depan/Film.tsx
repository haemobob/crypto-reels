/**
 * ikut-depan: Fabre's processionary caterpillars, then the mirror into the information cascade (Project Analogy
 * Storytelling #3).
 *
 * One ring from the first frame to the last. A real photo of a procession, then Fabre's garden at night: a ring of
 * caterpillars nose to tail on the rim of a palm-vase, each walking on the blue silk thread the one in front laid,
 * a pine branch a hand's breadth away. A close-up on the thread; the flashback of the line climbing the pot until the
 * head meets the tail (Fabre's portrait); no leader; the time-lapse of 335 laps; the twist; a dive into the dark pot
 * for the name card. The mirror: the rim becomes a coin, the caterpillars become people walking the same ring. The
 * ring opens into a queue of a million (ILUSTRASI); only the front few carry information, the rest copy; a little
 * news and it scatters. A whip to Bappebti's board (×13, then −64%). Back in the garden at dusk, three or four leave
 * the track on a new thread and the rest follow them home. The last frame: one person where the queue was.
 *
 * Seams (5 kinds): hard cut on a beat (photo → garden, thread close-up, flashback, back to the garden, the ending),
 * zoom through the pot's dark opening (name card), match morph on the same rim (pot → coin, caterpillars → people),
 * pull-back reveals (the queue), whip (to the board).
 * Timing keys off captions.json via timeline.ts.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, getStaticFiles, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {add, arcAtTh, BASE_Y, Caterpillar, CLIMB, clamp01, D, DESCENT, Garden, LIP, LINE, mix, mixP, NestPine, onTrack, type P, PER, Person, PineBranch, Pot, RIM, rimAtArc, rimPt, rnd, RX, RY, SEGS, SPRIG_TIP, SW, TH_IN, TH_OUT, Thread, track, Txt} from './art';
import {camAt, type CK, World} from './cam';
import {T} from './timeline';

const clampX = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.out) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clampX, easing: e}));
const win = (f: number, a: number, b: number) => f >= a && f < b;
const hit = (f: number, at: number, dur = 8) => (f >= at && f < at + dur ? 1 - (f - at) / dur : 0);
const BLUE = colors.electric;
const RED = colors.negative;
const comma = (n: number, d = 1) => n.toFixed(d).replace('.', ',');
const dots = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// ---------------------------------------------------------------------------------------------------------------
// The procession: a chain of caterpillars on one path (the climb, then the rim; in the callback, the way down)

const NC = 18; // the ring (Fabre gives no count for the vase group: illustrative)
const NX = 6; // the extra climbers that never closed the ring
const GAP = PER / NC;
const DSEG = GAP / (SEGS + 1.6);
const CSIZE = 1.75;
const L = CLIMB.len;
const A_IN = arcAtTh(TH_IN);
const A_OUT = arcAtTh(TH_OUT);
const pathPt = (s: number): P => (s < L ? onTrack(CLIMB, s) : rimAtArc(A_IN + (s - L)));

/** Head speed in units per frame (the time-lapse of the laps, the callback). */
const speed = (f: number) => {
  if (win(f, T.laps, T.twist)) return mix(0.7, 46, ramp(f, T.tiga0 - 6, T.ratus + 6, ease.in)) * (1 - ramp(f, T.putaran + 4, T.makanannya1 - 2, ease.out)) + 0.7;
  if (win(f, T.callback, T.question)) return 3 + 6 * ramp(f, T.keluar - 10, T.keluar + 6);
  return 0.7;
};
const CUM: number[] = (() => {
  const a: number[] = [];
  let c = 0;
  for (let f = 0; f <= T.end + 120; f++) {
    a.push(c);
    if (f >= T.lingkaran) c += speed(f);
  }
  return a;
})();
/** The head's path coordinate. */
const sHead = (f: number) => {
  if (f < T.rim) return L + PER + 30 + 0.7 * f + HOOK_RUN * ease.out(ramp(f, 0, T.hari + 10, (t) => t));
  if (f < T.lingkaran) return L + mix(0.4, 1, ramp(f, T.rim + 4, T.lingkaran, ease.inOut)) * PER;
  return L + PER + CUM[Math.max(0, Math.min(CUM.length - 1, f))];
};
/** The hook's time-lapse: the ring runs fast while the days count up, then settles to walking pace. */
const HOOK_RUN = 380;
const flashback = (f: number) => win(f, T.rim, T.lingkaran + 2);
/** In the callback, caterpillar i leaves the rim at its first pass of the exit after t_i. */
const leaveAt = (i: number) => (i < 4 ? T.keluar - 8 : T.sisanya);
const exitArc = (i: number) => {
  const t = leaveAt(i);
  const aH = A_IN + (sHead(t) - i * GAP - L);
  return aH + ((((A_OUT - aH) % PER) + PER) % PER);
};
const callbackPt = (i: number, s: number, f: number): P => {
  const a = A_IN + (s - L);
  if (f >= leaveAt(i)) {
    const ax = exitArc(i);
    if (a >= ax) return onTrack(DESCENT, a - ax);
  }
  return rimAtArc(a);
};
const segsOf = (i: number, f: number): P[] => {
  const s0 = sHead(f) - i * GAP;
  const cb = win(f, T.callback, T.question);
  return Array.from({length: SEGS}, (_, j) => (cb ? callbackPt(i, s0 - j * DSEG, f) : pathPt(s0 - j * DSEG)));
};
const headAt = (f: number) => pathPt(sHead(f));

const ellipsePts = (n = 160, rx = RX, ry = RY): P[] => Array.from({length: n + 1}, (_, k) => rimPt((k / n) * Math.PI * 2, rx, ry));
const RING_PTS = ellipsePts();

// ---------------------------------------------------------------------------------------------------------------
// The mirror: people on the coin's rim, then the queue

const NP = 18;
const PS = 0.62;
const QPATH = track(
  (() => {
    const pts: P[] = [[540, RIM[1] + RY + 46], [540, 1230]];
    let y = 1230;
    for (let r = 0; r < 12; r++) {
      const left = r % 2 === 0;
      pts.push([left ? -260 : 1340, y], [left ? -300 : 1380, y + 85], [left ? -260 : 1340, y + 170]);
      y += 170;
    }
    return pts;
  })(),
);
const NQ = 320;
const LONE: P = [540, 1330];
const QSP = 44;
const qSlot = (k: number) => onTrack(QPATH, 26 + k * QSP);
/** Negative frames are the cover's buyers panel (the ring of buyers with the green arrow). */
export const COVER_BUYERS_F = -60;
const mirrorM = (f: number) =>
  f < 0 ? 1 : win(f, T.mirror, T.callback) ? ramp(f, T.ulatQ - 3, T.ulatQ + 10, ease.inOut) : win(f, T.question, T.end + 999) ? 1 : 0;
const ringPerson = (k: number, f: number): P => rimAtArc(A_IN + (k * PER) / NP + 0.7 * f);
const queueT = (f: number) => ramp(f, T.queue + 2, T.queue + 34, ease.inOut);

// ---------------------------------------------------------------------------------------------------------------
// The board (Bappebti), to the right of the plane

const BOARD: P = [2400, 1150];

/** The cover's rush: a green arrow shooting up behind the buyers (a symbol of "naik terus", not data). */
const RUSH: P[] = [[200, 1000], [320, 955], [390, 975], [510, 900], [580, 918], [700, 840], [800, 812]];
const RushArrow = ({f, o}: {f: number; o: number}) => {
  const t = ramp(f, -8, T.tujuh, (x) => x);
  const n = RUSH.length - 1;
  const upto = t * n;
  const pts: P[] = [];
  for (let i = 0; i <= Math.floor(upto); i++) pts.push(RUSH[i]);
  if (upto < n) pts.push(mixP(RUSH[Math.floor(upto)], RUSH[Math.floor(upto) + 1], upto - Math.floor(upto)));
  const tip = pts[pts.length - 1];
  const prev = pts[pts.length - 2] ?? RUSH[0];
  const ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const flash = 0.55 + 0.45 * Math.max(...[2, 9, 16, 24].map((a) => hit(f, a, 8)));
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={colors.positive} strokeOpacity={0.25 * flash} strokeWidth={26} strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} fill="none" stroke={colors.positive} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
      <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${(ang * 180) / Math.PI})`}>
        <path d="M 8 0 L -30 -24 L -30 24 Z" fill={colors.positive} />
      </g>
    </g>
  );
};
const BARS = [
  {y: '2020', v: 64.9, x: -250},
  {y: '2021', v: 859.4, x: 0},
  {y: '2022', v: 306.4, x: 250},
];
const BAR_H = 400 / 859.4;
const BASE_B = BOARD[1] + 280;
/** Camera y that puts the board's centre at screen y 1100 (its top stays clear of the headline). */
const boardY = (z: number) => BOARD[1] - 140 / z;

// ---------------------------------------------------------------------------------------------------------------
// Camera

const HK = headAt(T.kepala);
const TK = pathPt(sHead(T.ekor0 + 7) - (NC - 1) * GAP - DSEG * 6);
const KEYS: CK[] = [
  // the opening: the ring running as a time-lapse while the days count up; a push in that settles on "hari"
  {f: 0, x: 540, y: 1046, z: 1.3},
  {f: T.hari + 6, x: 566, y: 1052, z: 1.42, e: 'out'},
  {f: T.padahal0 - 5, x: 652, y: 1062, z: 1.13},
  // the drawn garden: close on the rim and the branch, then the span between them
  {f: T.padahal0 - 4, x: 880, y: 1036, z: 2.4, cut: true},
  {f: T.makanannya0 + 4, x: 860, y: 1040, z: 2.2},
  {f: T.sejengkal - 4, x: 790, y: 1060, z: 1.55, e: 'out'},
  {f: T.thread - 1, x: 780, y: 1062, z: 1.6},
  // the thread, close: a few caterpillars walking on it
  {f: T.ngikutin0 - 2, x: 640, y: RIM[1] + RY - 50, z: 3.5, cut: true},
  {f: T.benang - 2, x: 612, y: RIM[1] + RY - 50, z: 3.7},
  {f: T.benang + 8, x: 594, y: RIM[1] + RY - 50, z: 4.1, e: 'out'},
  {f: T.rim - 1, x: 576, y: RIM[1] + RY - 50, z: 4.2},
  // the flashback: the line climbs, the head comes round to the tail
  {f: T.rim, x: 760, y: 1130, z: 0.86, cut: true},
  {f: T.fabre0 + 10, x: 730, y: 1110, z: 0.9},
  {f: T.lingkaran - 2, x: 660, y: 1080, z: 0.98},
  {f: T.lingkaran + 8, x: 640, y: 1072, z: 1.1, e: 'out'},
  // no leader: the head, then the tail it follows
  {f: T.ring + 18, x: HK[0] - 10, y: HK[1] - 40, z: 2.6, e: 'out'},
  // "Kepala" punches in on the head; "ekor" carries along the thread to the tail it follows
  {f: T.kepala - 2, x: HK[0] - 12, y: HK[1] - 40, z: 2.64},
  {f: T.kepala + 6, x: HK[0] - 8, y: HK[1] - 36, z: 2.92, e: 'out', mb: 0.25},
  {f: T.ekor0 - 3, x: HK[0] - 10, y: HK[1] - 37, z: 2.95},
  {f: T.ekor0 + 7, x: (HK[0] + TK[0]) / 2, y: (HK[1] + TK[1]) / 2 - 30, z: 2.8, e: 'out', mb: 0.25},
  {f: T.laps - 1, x: (HK[0] + TK[0]) / 2 - 4, y: (HK[1] + TK[1]) / 2 - 30, z: 2.84},
  // the laps: wide, the days pass; then the food
  {f: T.laps, x: 600, y: 1060, z: 0.86, cut: true},
  {f: T.putaran, x: 620, y: 1060, z: 0.92},
  {f: T.makanannya1 + 12, x: 880, y: 1080, z: 1.8, e: 'out'},
  {f: T.twist - 1, x: 885, y: 1082, z: 1.85},
  // the twist: everyone right, everyone circling
  {f: T.twist, x: 560, y: 1060, z: 1.18, cut: true},
  {f: T.justru, x: 556, y: 1056, z: 1.22},
  {f: T.muter1 + 8, x: 548, y: 1050, z: 1.32, e: 'out'},
  // into the dark of the pot: the name card
  {f: T.name + 2, x: 546, y: 1046, z: 1.34},
  {f: T.name + 18, x: 540, y: 1012, z: 14, e: 'in', mb: 0.3},
  // the mirror: out of the dark, the ring; then pot → coin, caterpillars → people
  {f: T.mirror, x: 540, y: 1012, z: 14, cut: true},
  {f: T.mirror + 18, x: 540, y: 1040, z: 1.1, e: 'out', mb: 0.3},
  {f: T.queue, x: 540, y: 1044, z: 1.08},
  // the queue: pull back until it's a crowd (the coin stays under the headline)
  {f: T.koin + 6, x: 540, y: 1180, z: 0.8, e: 'out'},
  {f: T.kelihatannya, x: 540, y: 1250, z: 0.62},
  {f: T.alasan0 + 12, x: 540, y: 1320, z: 0.5, e: 'out'},
  {f: T.info - 1, x: 540, y: 1322, z: 0.49},
  // the front: where the information is
  {f: T.padahal1 + 14, x: 540, y: 1210, z: 0.95, e: 'out', mb: 0.4},
  {f: T.isinya, x: 540, y: 1205, z: 0.9},
  {f: T.beberapa + 8, x: 540, y: 1140, z: 1.2, e: 'out'},
  {f: T.fragile - 1, x: 540, y: 1142, z: 1.18},
  // fragile: it scatters
  {f: T.fragile + 8, x: 540, y: 1200, z: 0.92, e: 'out'},
  {f: T.proof - 7, x: 540, y: 1330, z: 0.62},
  // the whip to the board
  {f: T.proof + 3, x: BOARD[0], y: boardY(1), z: 1.0, e: 'out', mb: 1},
  {f: T.belas - 2, x: BOARD[0], y: boardY(1.01), z: 1.01},
  {f: T.belas + 8, x: BOARD[0] - 20, y: boardY(1.04), z: 1.04, e: 'out'},
  {f: T.anjlok - 2, x: BOARD[0] - 10, y: boardY(1.05), z: 1.05},
  {f: T.anjlok + 8, x: BOARD[0] + 80, y: boardY(1.1), z: 1.1, e: 'out'},
  {f: T.callback - 1, x: BOARD[0] + 86, y: boardY(1.11), z: 1.11},
  // the callback: the garden at dusk, the way down, home
  {f: T.callback, x: 600, y: 1080, z: 1.0, cut: true},
  {f: T.tigaempat - 4, x: 400, y: 1110, z: 1.5, e: 'out'},
  {f: T.sisanya, x: 320, y: 1200, z: 1.15},
  {f: T.pulang + 4, x: -120, y: 1180, z: 0.78, e: 'out'},
  {f: T.question - 1, x: -140, y: 1176, z: 0.76},
  // the question: one person where the queue was
  {f: T.question, x: 540, y: 1150, z: 1.2, cut: true},
  {f: T.alasan1 + 10, x: 540, y: 1122, z: 1.5, e: 'out'},
  {f: T.end, x: 540, y: 1120, z: 1.54},
];

// ---------------------------------------------------------------------------------------------------------------
// Small pieces

const Tag = ({at, z, children, color = colors.text, size = 34, o = 1, anchor = 'middle'}: {at: P; z: number; children: ReactNode; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'}) =>
  o > 0.01 ? (
    <Txt x={at[0]} y={at[1]} size={size / z} color={color} anchor={anchor} opacity={o}>
      {children}
    </Txt>
  ) : null;

/** The "sejengkal" span: rim edge to the branch tip. */
const Span = ({z, o}: {z: number; o: number}) => {
  if (o <= 0.01) return null;
  const a: P = rimPt(-0.06, RX + LIP + 6, RY + 6);
  const b: P = add(SPRIG_TIP, [-8, -6]);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const nx = -Math.sin(ang) * (10 / z);
  const ny = Math.cos(ang) * (10 / z);
  const m = mixP(a, b, 0.5);
  return (
    <g opacity={o} stroke={colors.light} strokeWidth={3.4} vectorEffect="non-scaling-stroke" strokeLinecap="round">
      <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} M ${a[0] - nx} ${a[1] - ny} L ${a[0] + nx} ${a[1] + ny} M ${b[0] - nx} ${b[1] - ny} L ${b[0] + nx} ${b[1] + ny}`} />
      <Txt x={m[0]} y={m[1] - 24 / z} size={34 / z} color={colors.light}>
        sejengkal
      </Txt>
    </g>
  );
};

/** The loop arrow around the ring (the twist). */
const LoopArrow = ({t, z}: {t: number; z: number}) => {
  if (t <= 0.01) return null;
  const n = 90;
  const end = t * 0.92;
  const pts = Array.from({length: n + 1}, (_, k) => rimPt(-Math.PI / 2 + (k / n) * end * Math.PI * 2, RX + 70, RY + 40));
  const a = pts[n - 1];
  const b = pts[n];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = 22 / z;
  return (
    <g stroke={BLUE} strokeWidth={5} vectorEffect="non-scaling-stroke" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M ${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ')}`} />
      <path d={`M ${b[0] - Math.cos(ang - 0.5) * h} ${b[1] - Math.sin(ang - 0.5) * h} L ${b[0]} ${b[1]} L ${b[0] - Math.cos(ang + 0.5) * h} ${b[1] - Math.sin(ang + 0.5) * h}`} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The world

export const FableWorld = ({f, z}: {f: number; z: number}) => {
  const m = mirrorM(f);
  const cb = win(f, T.callback, T.question);
  const lapsCycle = win(f, T.laps, T.twist) ? 7 * ramp(f, T.tiga0 - 4, T.putaran + 8, (t) => t) : 0;
  const dusk = cb ? 0.75 * ramp(f, T.callback, T.callback + 30) : win(f, T.laps, T.twist) ? 0.7 * (0.5 - 0.5 * Math.cos(lapsCycle * Math.PI * 2)) : 0;
  const fb = flashback(f);
  const brush = fb ? ramp(f, T.nyambung - 6, T.lingkaran - 2, ease.inOut) : 0;
  const plane = m;

  // caterpillars
  const count = fb ? NC + NX : NC;
  const cats = Array.from({length: count}, (_, i) => {
    const segs = segsOf(i, f);
    const sI = sHead(f) - i * GAP;
    let o = 1 - m;
    if (fb && sI < -30) o = 0;
    if (fb && i >= NC) o *= 1 - brush;
    const back = segs[0][1] < RIM[1] - 2 && sI >= L;
    const checkT = win(f, T.twist, T.name) ? ramp(f, T.salah - 6 + i * 1.2, T.salah + 2 + i * 1.2) * (1 - ramp(f, T.muter1 - 8, T.muter1 + 2)) : 0;
    const glowHead =
      i === 0 && win(f, T.ring, T.laps)
        ? ramp(f, T.pemimpin - 4, T.pemimpin + 4) * (1 - ramp(f, T.ekor0 + 10, T.laps - 6))
        : cb && i < 4
          ? ramp(f, T.keluar - 4, T.keluar + 6) * (1 - ramp(f, T.pulang, T.pulang + 12))
          : 0;
    return {i, segs, o, back, checkT, glowHead};
  });

  // thread
  let threadPts: P[] = RING_PTS;
  let climbThread: P[] = [];
  if (fb) {
    const s1 = sHead(f);
    const s0 = Math.max(0, s1 - (count - 1) * GAP - GAP);
    const pts: P[] = [];
    const rimPts: P[] = [];
    for (let s = s0; s <= s1; s += 8) (s < L ? pts : rimPts).push(pathPt(s));
    climbThread = pts.length ? [...pts, pathPt(L)] : [];
    threadPts = rimPts.length ? [pathPt(L), ...rimPts, pathPt(s1)] : [];
    if (f >= T.lingkaran - 1) threadPts = RING_PTS;
  }
  let descentThread: P[] = [];
  if (cb && f >= leaveAt(0)) {
    const s0 = sHead(f);
    const d = A_IN + (s0 - L) - exitArc(0);
    if (d > 0) descentThread = Array.from({length: Math.ceil(d / 10) + 1}, (_, k) => onTrack(DESCENT, Math.min(d, k * 10)));
  }

  // people (the mirror)
  const peopleOn = m > 0.01 && !cb;
  const qt = queueT(f);
  const scatter = win(f, T.fragile, T.question) ? 1 : 0;
  const people = peopleOn
    ? Array.from({length: f >= T.queue ? NQ : NP}, (_, k) => {
        let p = k < NP ? ringPerson(k, f) : qSlot(k);
        let o = m;
        let rise = mix(0.15, 1, m);
        if (f >= T.queue) {
          if (k < NP) p = mixP(ringPerson(k, T.queue), qSlot(k), qt);
          else {
            const born = ramp(f, T.queue + 8 + (k - NP) * 0.35, T.queue + 20 + (k - NP) * 0.35);
            o = born;
            rise = mix(0.3, 1, born);
          }
        }
        if (scatter) {
          const st = ramp(f, T.bubar0 - 6 + k * 0.45, T.bubar0 + 14 + k * 0.45, ease.out);
          p = add(p, [(rnd(k + 7) - 0.5) * 260 * st, (rnd(k + 19) - 0.5) * 120 * st]);
          o *= 1 - 0.55 * st;
        }
        if (f >= T.question) {
          if (k === 0) p = LONE;
          o = k === 0 ? 1 : p[1] > 1380 ? 0.22 : 0;
        }
        return {k, p, o, rise};
      })
    : [];

  // the reasons above heads; from "niru", the copies (hollow, linked to the one in front)
  const reasonsOn = win(f, T.alasan0 - 8, T.proof);
  const reasonO = ramp(f, T.alasan0 - 8, T.alasan0 + 4);
  const copyAt = (k: number) => (k < 3 ? 0 : ramp(f, T.niru - 4 + (k - 3) * 0.5, T.niru + 6 + (k - 3) * 0.5));
  const frontGlow = ramp(f, T.beberapa - 4, T.beberapa + 6);

  return (
    <g>
      {/* ground: the garden, or the plane of the mirror */}
      {plane < 0.99 && (
        <g opacity={1 - plane}>
          {/* in the hook and the time-lapse the moon sits low and left, clear of the lap counter and out of frame on the push to the food */}
          <Garden dusk={dusk} id="g" moon={f < T.thread || win(f, T.laps, T.twist) ? [190, 820] : undefined} />
        </g>
      )}
      {plane > 0.01 && (
        <g opacity={plane}>
          <rect x={-2000} y={-1000} width={6000} height={6000} fill={D.night1} />
          {Array.from({length: 40}, (_, r) =>
            Array.from({length: 30}, (_, c) => <circle key={`${r}-${c}`} cx={-1400 + c * 160} cy={-400 + r * 160} r={2.2} fill={LINE} opacity={0.1} />),
          )}
        </g>
      )}
      {cb && <NestPine />}
      {f < 0 && <RushArrow f={T.tujuh + 30} o={1} />}
      {/* the pot (or the coin) */}
      <Pot m={m} part="body" />
      <PineBranch o={1 - m} />
      <Pot m={m} part="rimBack" />
      <Thread pts={threadPts} o={peopleOn && f >= T.queue ? 1 - qt : 1} w={win(f, T.thread, T.rim) ? 3.4 : win(f, T.twist, T.name) ? 1.6 + 1.4 * ramp(f, T.ngikutin2 - 4, T.ngikutin2 + 6) : 1.6} />
      {climbThread.length > 1 && <Thread pts={climbThread} o={1 - brush} />}
      {descentThread.length > 1 && <Thread pts={descentThread} />}
      {cats.filter((c) => c.back).map((c) => <Caterpillar key={c.i} segs={c.segs} o={c.o} check={c.checkT} glowHead={c.glowHead} size={CSIZE} />)}
      {cats.filter((c) => !c.back).map((c) => <Caterpillar key={c.i} segs={c.segs} o={c.o} check={c.checkT} glowHead={c.glowHead} size={CSIZE} />)}
      {/* labels in the fable */}
      <Span z={z} o={win(f, T.padahal0, T.thread) ? ramp(f, T.sejengkal - 4, T.sejengkal + 6) : 0} />
      {win(f, T.thread, T.rim) && (
        <g opacity={ramp(f, T.benang - 2, T.benang + 8)}>
          <path d={`M ${rimPt(Math.PI / 2 - 0.12)[0]} ${rimPt(Math.PI / 2 - 0.12)[1] + 30 / z} l 0 ${46 / z}`} stroke={colors.light} strokeWidth={2.4} vectorEffect="non-scaling-stroke" />
          <Tag at={add(rimPt(Math.PI / 2 - 0.12), [0, 112 / z])} z={z} color={colors.light}>
            benang sutra
          </Tag>
        </g>
      )}
      {win(f, T.ring, T.laps) && (
        <g>
          <Tag at={add(headAt(f), [0, -44])} z={z} o={ramp(f, T.pemimpin - 4, T.pemimpin + 6) * (1 - ramp(f, T.kepala - 6, T.kepala))}>
            pemimpin?
          </Tag>
          <Tag at={add(headAt(f), [0, -44])} z={z} color={colors.light} o={ramp(f, T.kepala, T.kepala + 8)}>
            kepala
          </Tag>
          <Tag at={add(pathPt(sHead(f) - (NC - 1) * GAP - DSEG * 6), [0, 62])} z={z} color={colors.light} o={ramp(f, T.ekor0 - 2, T.ekor0 + 8)}>
            ekor
          </Tag>
        </g>
      )}
      {win(f, T.laps, T.twist) && (
        <Tag at={add(SPRIG_TIP, [0, -40])} z={z} color={colors.text} o={ramp(f, T.makanannya1 - 4, T.makanannya1 + 8)}>
          makanan
        </Tag>
      )}
      {win(f, T.twist, T.name + 4) && <LoopArrow t={ramp(f, T.semua - 4, T.muter1 + 4, ease.inOut)} z={z} />}

      {/* the mirror: people */}
      {people
        .slice()
        .sort((a, b) => a.p[1] - b.p[1])
        .map(({k, p, o, rise}) => (
          <Person key={k} p={p} s={PS} o={o} rise={rise} line={f >= T.question && k === 0 ? colors.light : D.personLine} dash={f >= T.question && k > 0 ? '5 5' : undefined} fill={f >= T.question && k > 0 ? 'none' : D.person} />
        ))}
      {reasonsOn &&
        people.map(({k, p, o}) => {
          const c = copyAt(k);
          const top = add(p, [0, -98 * PS]);
          const prev = k > 0 ? add(people[k - 1].p, [0, -98 * PS]) : top;
          const glow = k < 3 ? frontGlow : 0;
          return (
            <g key={`r${k}`} opacity={reasonO * o}>
              {c > 0.05 && k > 0 && <path d={`M ${top[0]} ${top[1]} L ${mix(top[0], prev[0], c)} ${mix(top[1], prev[1], c)}`} stroke={colors.muted} strokeOpacity={0.6} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />}
              {glow > 0 && <circle cx={top[0]} cy={top[1]} r={26} fill={BLUE} opacity={0.35 * glow} />}
              <circle cx={top[0]} cy={top[1]} r={10} fill={BLUE} fillOpacity={1 - c} stroke={c > 0.5 ? colors.muted : '#EAF6FF'} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
            </g>
          );
        })}
      {win(f, T.info, T.fragile + 10) && (
        <g opacity={ramp(f, T.beberapa - 2, T.beberapa + 8) * (1 - ramp(f, T.fragile, T.fragile + 10))}>
          <circle cx={680} cy={1168} r={10} fill={BLUE} stroke="#EAF6FF" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
          <Tag at={[706, 1180]} z={z} color={colors.text} anchor="start">
            info sendiri
          </Tag>
          <circle cx={680} cy={1222} r={10} fill="none" stroke={colors.muted} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
          <Tag at={[706, 1234]} z={z} color={colors.muted} anchor="start">
            niru
          </Tag>
          <Tag at={[680, 1284]} z={z} size={26} color={colors.muted} anchor="start">
            ilustrasi, model 1992
          </Tag>
        </g>
      )}
      {/* the news that breaks it */}
      {win(f, T.fragile, T.proof) && (
        <g opacity={ramp(f, T.antrian - 6, T.antrian + 2)} transform={`translate(840 ${1250 + (1 - ramp(f, T.antrian - 6, T.antrian + 4, ease.out)) * -120})`}>
          <rect x={-70} y={-46} width={140} height={92} rx={10} fill={D.card} stroke={LINE} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
          <rect x={-52} y={-30} width={104} height={12} rx={3} fill={D.ink} />
          <rect x={-52} y={-8} width={80} height={8} rx={3} fill="#7A8699" />
          <rect x={-52} y={8} width={92} height={8} rx={3} fill="#7A8699" />
          <Txt x={0} y={-62} size={32} color={colors.text}>
            kabar baru
          </Txt>
        </g>
      )}

      {/* the board (Bappebti) */}
      {win(f, T.proof - 8, T.callback) && (
        <g>
          <rect x={BOARD[0] - 430} y={BOARD[1] - 360} width={860} height={720} rx={18} fill={D.card} stroke={LINE} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
          <Txt x={BOARD[0]} y={BOARD[1] - 296} size={40} color={D.ink} weight={800}>
            Nilai transaksi kripto Indonesia
          </Txt>
          <Txt x={BOARD[0]} y={BOARD[1] - 254} size={28} color="#4A5568" weight={600}>
            data Bappebti
          </Txt>
          <path d={`M ${BOARD[0] - 380} ${BASE_B} L ${BOARD[0] + 380} ${BASE_B}`} stroke={D.ink} strokeWidth={3} />
          {BARS.map((b, i) => {
            const grow = i === 0 ? ramp(f, T.proof + 4, T.proof + 16) : i === 1 ? ramp(f, T.transaksi, T.lipat, ease.inOut) : ramp(f, T.setahun - 2, T.setahun + 10);
            const fall = i === 2 ? ramp(f, T.anjlok - 2, T.anjlok + 12, ease.in) : 0;
            const v = i === 2 ? mix(859.4, 306.4, fall) : b.v;
            const h = v * BAR_H * grow;
            const x = BOARD[0] + b.x;
            const col = i === 2 && fall > 0 ? RED : i === 1 ? BLUE : '#5B6B82';
            return (
              <g key={b.y} opacity={grow > 0 ? 1 : 0}>
                <rect x={x - 80} y={BASE_B - h} width={160} height={h} fill={col} />
                <Txt x={x} y={BASE_B + 46} size={34} color={D.ink} weight={700}>
                  {b.y}
                </Txt>
                <Txt x={x} y={BASE_B - h - 16} size={32} color={D.ink} weight={800}>
                  {`Rp${comma(i === 2 ? v : b.v * grow)} T`}
                </Txt>
              </g>
            );
          })}
          <g opacity={ramp(f, T.rekor - 4, T.rekor + 6)}>
            <rect x={BOARD[0] + BARS[1].x - 150} y={BOARD[1] - 230} width={300} height={46} rx={23} fill={D.ink} />
            <Txt x={BOARD[0] + BARS[1].x} y={BOARD[1] - 198} size={25} color="#FFFFFF" weight={700}>
              Bitcoin cetak rekor
            </Txt>
          </g>
        </g>
      )}
      {/* the last question: one person, one reason of their own? */}
      {f >= T.question && (
        <g opacity={ramp(f, T.alasan1 - 4, T.alasan1 + 8)} transform={`translate(${LONE[0]} ${LONE[1] - 98 * PS - 34})`}>
          <circle r={24} fill="none" stroke={BLUE} strokeWidth={3} vectorEffect="non-scaling-stroke" />
          <Txt x={0} y={11} size={32} color={colors.light} weight={800}>
            ?
          </Txt>
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Overlays: the real photo, Fabre's card, the name card, the headlines

const PHOTO = staticFile('episodes/ikut-depan/procession.jpg');
const FABRE = staticFile('episodes/ikut-depan/fabre-nadar.jpg');
/** Until the real photos are in public/, previews show a marked placeholder (never shipped: the render needs both). */
const has = (name: string) => getStaticFiles().some((s) => s.name === `episodes/ikut-depan/${name}`);
const Missing = ({w, h, label}: {w: number; h: number; label: string}) => (
  <div style={{width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', background: '#22303F', border: '3px dashed #75C7FF', color: '#75C7FF', fontFamily: fonts.body, fontWeight: 600, fontSize: 26, padding: 20, boxSizing: 'border-box'}}>
    {label}
  </div>
);

const PhotoWindow = ({f}: {f: number}) => {
  const a = T.thread;
  const out = T.ngikutin0 - 2;
  if (f < a || f >= out) return null;
  const kb = 1.04 + 0.1 * ramp(f, a, out, (t) => t);
  const t = 1;
  return (
    <AbsoluteFill style={{backgroundColor: D.night0}}>
      <div style={{position: 'absolute', left: 60, top: 700, width: 960, height: 720, overflow: 'hidden', borderRadius: 18, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', opacity: t}}>
        {has('procession.jpg') ? (
          <Img src={PHOTO} style={{width: 960, height: 720, objectFit: 'cover', transform: `scale(${kb}) translateX(${-30 * ramp(f, a, out, (x) => x)}px)`, transformOrigin: '60% 55%'}} />
        ) : (
          <Missing w={960} h={720} label="FOTO ASLI (belum ada): Chenilles processionnaires (14), Père Igor, CC BY-SA 3.0" />
        )}
      </div>
    </AbsoluteFill>
  );
};

/** Fabre's portrait, held in the world beside the pot (projected through the camera). */
const FabreCard = ({f, cam}: {f: number; cam: {x: number; y: number; z: number}}) => {
  if (!win(f, T.ilmuwan - 6, T.ring + 6)) return null;
  const at: P = [960, 720];
  const sx = 540 + (at[0] - cam.x) * cam.z;
  const sy = 960 + (at[1] - cam.y) * cam.z;
  const t = ramp(f, T.ilmuwan - 4, T.ilmuwan + 8);
  const o = t * (1 - ramp(f, T.lingkaran + 6, T.ring + 4));
  const s = cam.z * mix(0.9, 1, t);
  return (
    <div style={{position: 'absolute', left: sx, top: sy, transform: `translate(-50%, -50%) scale(${s}) rotate(${mix(4, 2, t)}deg)`, opacity: o, background: '#F2EEE6', padding: 12, paddingBottom: 70, width: 280, boxShadow: '0 24px 60px rgba(0,0,0,0.6)'}}>
      {has('fabre-nadar.jpg') ? (
        <Img src={FABRE} style={{width: 256, height: 340, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} />
      ) : (
        <Missing w={256} h={340} label="potret Fabre (Nadar, domain publik)" />
      )}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', fontFamily: fonts.body, fontWeight: 700, fontSize: 22, color: D.ink}}>Jean-Henri Fabre</div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 10, textAlign: 'center', fontFamily: fonts.body, fontWeight: 500, fontSize: 19, color: '#4A5568'}}>percobaan 30 Januari 1896</div>
    </div>
  );
};

const NameCard = ({f}: {f: number}) => {
  const tin = ramp(f, T.information - 6, T.information + 8);
  const o = tin * (1 - ramp(f, T.mirror - 2, T.mirror + 6));
  if (o <= 0.01) return null;
  const def = ramp(f, T.ikut0 - 4, T.ikut0 + 8, ease.out);
  const src = ramp(f, T.sendiri + 2, T.sendiri + 14);
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div style={{position: 'absolute', left: 90, right: 90, top: 780, textAlign: 'center', transform: `translateY(${-90 * def}px)`}}>
        <div style={{fontFamily: fonts.heading, fontWeight: 700, fontSize: 104, color: colors.text, letterSpacing: '0.1em', lineHeight: 1.02, transform: `scale(${mix(1.06, 1, tin) * mix(1, 0.86, def)})`, filter: tin < 1 ? `blur(${(1 - tin) * 10}px)` : undefined}}>
          INFORMATION
          <br />
          CASCADE
        </div>
        <div style={{marginTop: 34, fontFamily: fonts.body, fontWeight: 500, fontSize: 40, color: colors.muted, opacity: def, transform: `translateY(${(1 - def) * 14}px)`}}>
          ikut yang di depan,
          <br />
          nggak pakai info sendiri
        </div>
        <div style={{marginTop: 30, fontFamily: fonts.body, fontWeight: 600, fontSize: 28, color: '#DCE8F7', opacity: src}}>Bikhchandani, Hirshleifer &amp; Welch, 1992</div>
      </div>
      <CascadeRow f={f} />
    </AbsoluteFill>
  );
};

/**
 * The definition, demonstrated: a row of buyers. On "Ikut yang di depan" the front one's blue info dot is copied down
 * the line, one buyer after another; on "nggak pakai info sendiri" each follower's own grey dot shrinks away.
 */
const CASC_N = 6;
const CascadeRow = ({f}: {f: number}) => {
  const rowIn = ramp(f, T.ikut0 - 4, T.ikut0 + 6, ease.out);
  if (rowIn <= 0.01) return null;
  const xs = Array.from({length: CASC_N}, (_, i) => 190 + i * 140);
  const y = 1420;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {xs.map((x, i) => {
        const copy = i === 0 ? rowIn : ramp(f, T.ikut0 + 2 + i * 4, T.ikut0 + 8 + i * 4, ease.out);
        const own = i === 0 ? 0 : rowIn * (1 - ramp(f, T.info0 - 2 + i * 2, T.info0 + 6 + i * 2, ease.in));
        const arrow = i > 0 ? ramp(f, T.ikut0 + i * 4, T.ikut0 + 6 + i * 4) : 0;
        return (
          <g key={i} opacity={rowIn} transform={`translate(0 ${(1 - rowIn) * 16})`}>
            <Person p={[x, y]} s={1.35} line={i === 0 ? colors.light : D.personLine} />
            {own > 0.01 && <circle cx={x + 26} cy={y - 128} r={12 * own} fill="#5B6B82" />}
            <circle cx={x} cy={y - 128} r={15 * copy} fill={BLUE} />
            {arrow > 0.01 && <path d={`M ${x - 118} ${y - 128} L ${x - 118 + 86 * arrow} ${y - 128}`} stroke={colors.light} strokeWidth={3} strokeLinecap="round" strokeDasharray="2 9" opacity={0.8 * (1 - copy * 0.6)} />}
          </g>
        );
      })}
    </svg>
  );
};

/** The hook's day counter: HARI 1 → 7 while the ring runs, landing on "tujuh". */
const DAY_TICKS = Array.from({length: 6}, (_, d) => Math.round(((d + 1) / 6) * T.tujuh));
const DayCounter = ({f}: {f: number}) => {
  if (f >= T.padahal0 - 4) return null;
  const day = 1 + DAY_TICKS.filter((t) => f >= t).length;
  const last = [0, ...DAY_TICKS].filter((t) => f >= t).pop() ?? 0;
  const pop = 1 + 0.12 * hit(f, last + 1, 6) + (day === 7 ? 0.1 * hit(f, T.tujuh + 1, 10) : 0);
  const o = ramp(f, -6, 2);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 660, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 18, opacity: o}}>
      <span style={{fontFamily: fonts.heading, fontWeight: 700, fontSize: 40, letterSpacing: '0.12em', color: colors.muted, textShadow: shadow}}>HARI</span>
      <span style={{display: 'inline-block', fontFamily: fonts.mono, fontWeight: 700, fontSize: 84, lineHeight: 1, color: day === 7 ? BLUE : colors.text, transform: `scale(${pop})`, textShadow: shadow}}>{day}</span>
    </div>
  );
};

/**
 * The mirror's hype: as the queue fills on "Sejuta orang beli koin yang sama", chat bubbles pop above a few buyers
 * (the group chats a viewer knows); on "sejuta alasan" each shrinks into the reason dot over its buyer's head.
 * A dramatisation: generic chats, no real names, prices or figures.
 */
const BUBBLES: Array<{k: number; from: string; msg: string; hot?: boolean}> = [
  {k: 24, from: 'G', msg: 'Bitcoin rekor lagi!!'},
  {k: 50, from: 'T', msg: 'Semua udah beli'},
  {k: 80, from: 'K', msg: 'Om juga udah masuk'},
  {k: 112, from: 'T', msg: 'Lo kapan?'},
  {k: 150, from: 'G', msg: 'BURUAN, sebelum telat!!', hot: true},
];
const bornAt = (k: number) => T.queue + 8 + (k - NP) * 0.35;
export const BUBBLE_POPS = BUBBLES.map((b) => Math.round(bornAt(b.k) + 6));
const Bubbles = ({f}: {f: number}) => {
  if (!win(f, T.queue, T.alasan0 + 4)) return null;
  const cam = camAt(KEYS, f);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {BUBBLES.map((b, i) => {
        const at = BUBBLE_POPS[i];
        const land = ramp(f, at, at + 7, ease.out);
        const shrink = ramp(f, T.alasan0 - 10, T.alasan0 + 2, ease.in);
        if (land <= 0.01 || shrink >= 0.999) return null;
        const p = qSlot(b.k);
        const half = (70 + b.msg.length * 16) / 2;
        const sx = Math.max(90 + half, Math.min(990 - half, 540 + (p[0] - cam.x) * cam.z));
        const sy = 960 + (p[1] - 72 * PS - cam.y) * cam.z;
        const sc = mix(0.7, 1, land) * (1 - shrink) + 0.05 * hit(f, at + 5, 6);
        return (
          <div key={b.k} style={{position: 'absolute', left: sx, top: sy - 12, transform: `translate(-50%, -100%) scale(${sc})`, transformOrigin: '50% 100%', opacity: land * (1 - shrink * 0.6)}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px 10px 10px', borderRadius: 20, background: b.hot ? 'rgba(58,16,24,0.97)' : 'rgba(22,34,56,0.97)', border: `2px solid ${b.hot ? RED : 'rgba(168,189,216,0.4)'}`, boxShadow: '0 12px 30px rgba(0,0,0,0.5)', whiteSpace: 'nowrap'}}>
              <div style={{width: 38, height: 38, borderRadius: 10, background: b.hot ? RED : colors.blue, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: fonts.heading, fontWeight: 800, fontSize: 22, color: '#fff'}}>{b.from}</div>
              <div style={{fontFamily: fonts.heading, fontWeight: 700, fontSize: 30, color: b.hot ? '#FFD5DA' : colors.text}}>{b.msg}</div>
            </div>
            <div style={{width: 0, height: 0, margin: '0 auto', borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderTop: `12px solid ${b.hot ? RED : 'rgba(168,189,216,0.6)'}`}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const shadow = '0 4px 18px rgba(0,0,0,0.75)';
const Head = ({f, a, b, top = 470, cutOut = false, children}: {f: number; a: number; b: number; top?: number; cutOut?: boolean; children: ReactNode}) => {
  const t = ramp(f, a, a + 10);
  const o = t * (cutOut ? (f < b ? 1 : 0) : 1 - ramp(f, b - 6, b, ease.in));
  if (o <= 0.01) return null;
  return <div style={{position: 'absolute', left: 90, right: 90, top, textAlign: 'center', opacity: o, transform: `translateY(${(1 - t) * 34}px)`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined}}>{children}</div>;
};
const Later = ({f, at, children}: {f: number; at: number; children: ReactNode}) => {
  const t = ramp(f, at, at + 10);
  return <div style={{opacity: t, transform: `translateY(${(1 - t) * 20}px)`, filter: t < 1 ? `blur(${(1 - t) * 6}px)` : undefined}}>{children}</div>;
};
const hookType = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 800, fontSize: 86, color, lineHeight: 1.04, letterSpacing: '-0.01em', textShadow: shadow}) as const;
const lineType = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 700, fontSize: 62, color, lineHeight: 1.1, letterSpacing: '-0.01em', textShadow: shadow}) as const;
const subType = {fontFamily: fonts.body, fontWeight: 500, fontSize: 34, color: colors.muted, marginTop: 10, textShadow: shadow} as const;
const numType = (color: string = colors.text) => ({fontFamily: fonts.mono, fontWeight: 700, fontSize: 112, color, lineHeight: 1, textShadow: shadow}) as const;
const Pill = ({children, color = colors.light}: {children: ReactNode; color?: string}) => (
  <div style={{display: 'inline-block', border: `2px solid ${color}`, color, borderRadius: 999, padding: '4px 16px', fontFamily: fonts.body, fontWeight: 700, fontSize: 24, letterSpacing: '0.08em', marginBottom: 12}}>{children}</div>
);

// ---------------------------------------------------------------------------------------------------------------

export const Film = () => {
  const f = useCurrentFrame();
  const cam = camAt(KEYS, f);
  const darkIn = ramp(f, T.name + 8, T.name + 18, ease.in) * (1 - ramp(f, T.mirror, T.mirror + 12));
  const worldOn = !win(f, T.name + 18, T.mirror);
  const laps = Math.round(335 * ramp(f, T.tiga0 - 4, T.putaran + 6, ease.out));
  const count = Math.round(1000000 * ramp(f, T.sejuta0 - 2, T.koin + 10, (t) => t * t));
  const shake = hit(f, T.tujuh + 1, 10) * 4 + hit(f, T.lingkaran, 10) * 3 + hit(f, T.bubar0, 12) * 5 + hit(f, T.anjlok + 10, 10) * 4;

  return (
    <AbsoluteFill style={{backgroundColor: D.night0}}>
      {worldOn && (
        <World keys={KEYS} f={f} shake={shake} id="fable">
          <FableWorld f={f} z={cam.z} />
        </World>
      )}
      <FabreCard f={f} cam={cam} />
      {darkIn > 0.01 && <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 55%, ${D.night1} 0%, ${D.night0} 70%)`, opacity: darkIn}} />}
      <NameCard f={f} />
      <PhotoWindow f={f} />

      <DayCounter f={f} />
      <Bubbles f={f} />
      {/* 1 hook */}
      <Head f={f} a={-7} b={T.thread} top={462} cutOut>
        <div style={hookType()}>BELI KARENA</div>
        <div style={hookType(BLUE)}>SEMUA BELI?</div>
      </Head>
      {/* 5 laps */}
      <Head f={f} a={Math.max(T.tiga0 - 6, T.laps)} b={T.makanannya1 + 8} top={456}>
        <div style={numType()}>{laps}</div>
        <div style={subType}>putaran dalam 7 hari</div>
      </Head>
      {/* 6 twist */}
      <Head f={f} a={T.salah - 2} b={T.name + 4} top={470}>
        <div style={lineType()}>Nggak ada yang salah.</div>
        <Later f={f} at={T.semua - 2}>
          <div style={lineType(BLUE)}>Semua ngikutin, semua muter.</div>
        </Later>
      </Head>
      {/* 9 queue (ILUSTRASI) */}
      <Head f={f} a={T.sejuta0 - 2} b={T.info + 4} top={446}>
        <Pill>ILUSTRASI</Pill>
        <div style={{...numType(), fontSize: 84}}>
          {dots(count)} <span style={{fontFamily: fonts.heading, fontSize: 40, fontWeight: 600, color: colors.muted}}>pembeli</span>
        </div>
        <Later f={f} at={T.sejuta1 - 2}>
          <div style={{...lineType(BLUE), fontSize: 50, marginTop: 8}}>= sejuta alasan?</div>
        </Later>
      </Head>
      {/* 10 info at the front */}
      <Head f={f} a={T.niru - 2} b={T.fragile + 4} top={470}>
        <div style={lineType()}>Info asli: beberapa orang.</div>
        <Later f={f} at={T.paling - 4}>
          <div style={lineType(BLUE)}>Sisanya niru.</div>
        </Later>
      </Head>
      {/* 11 fragile */}
      <Head f={f} a={T.gampang - 2} b={T.proof - 2} top={490}>
        <div style={{...hookType(), fontSize: 92}}>Gampang bubar.</div>
      </Head>
      {/* 12 proof */}
      <Head f={f} a={T.belas - 2} b={T.callback} top={452} cutOut>
        <div style={{...numType(f < T.anjlok ? BLUE : RED), fontSize: 120}}>{f < T.anjlok ? '×13' : '−64%'}</div>
        <div style={subType}>{f < T.anjlok ? '2020 → 2021' : '2021 → 2022'}</div>
      </Head>
      {/* 13 callback */}
      <Head f={f} a={T.tigaempat - 2} b={T.question} top={470} cutOut>
        <div style={lineType()}>3–4 ekor keluar jalur.</div>
        <Later f={f} at={T.sisanya - 2}>
          <div style={lineType(BLUE)}>Sisanya ikut pulang.</div>
        </Later>
      </Head>
      {/* 14 question */}
      <Head f={f} a={T.question + 2} b={T.end + 200} top={470}>
        <div style={lineType()}>Kalau antriannya bubar,</div>
        <Later f={f} at={T.alasan1 - 2}>
          <div style={{...hookType(BLUE), fontSize: 78, marginTop: 10}}>alasan lo masih ada?</div>
        </Later>
      </Head>
    </AbsoluteFill>
  );
};
