/**
 * lampu-umpan: the anglerfish fable, then the mirror into a Ponzi scheme (Project Analogy Storytelling #2).
 *
 * One deep-sea world from the first frame to the last: the same fish, the same light. The fable (snap, reveal, the
 * prey's mistake, the inward teeth in x-ray, the twist), a dive into the light for the name card, then the mirror:
 * the bulb becomes a phone and the small fish become people. The scheme's money is drawn as dots that travel from
 * new members into the mouth, the stomach, up the rod and out of the phone to old members. The crowd it needs grows
 * into a grid (SIMULASI), the light dies, the jaw shuts, and the OJK figure fills the stomach. The last shot returns
 * to the fable: a small fish stops at the light and turns away.
 *
 * Seams (5 kinds): hard cut (x-ray, the ending), reframe (pull-backs), zoom through the light (name card),
 * morph (bulb to phone, fish to people), push/carry (people into the grid and back).
 * Timing keys off captions.json via timeline.ts.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {add, Anglerfish, clamp01, D, Deep, escaLocal, LINE, mix, mixP, mouthPoints, type P, Prey, rnd, ROD_BASE, rodPoints, Seabed, Shrimp, STOMACH, SW, sway as swayAt, Txt} from './art';
import {camAt, type CK, World} from './cam';
import {T} from './timeline';

const clampX = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.out) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clampX, easing: e}));
const win = (f: number, a: number, b: number) => f >= a && f < b;
/** 1 at the hit, back to 0 after `dur` frames. */
const hit = (f: number, at: number, dur = 8) => (f >= at && f < at + dur ? 1 - (f - at) / dur : 0);
/** A lunge: up fast (4 frames), back slowly. */
const lunge = (f: number, at: number, back = 20) => (f < at ? 0 : f < at + 4 ? (f - at) / 4 : Math.max(0, 1 - (f - at - 4) / back));
const comma = (n: number, d = 1) => n.toFixed(d).replace('.', ',');
const BLUE = colors.electric;
const RED = colors.negative;
const GREEN = colors.positive;

/** Position along a polyline at t (0..1) by length. */
const along = (pts: P[], t: number): P => {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let d = clamp01(t) * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) return mixP(pts[i], pts[i + 1], seg[i] ? Math.min(1, d / seg[i]) : 1);
    d -= seg[i];
  }
  return pts[pts.length - 1];
};

// ---------------------------------------------------------------------------------------------------------------
// The world: where things are

const FISH: P = [430, 1000];
export const SNAP1 = 18;
const E0: P = add(FISH, escaLocal(0));
const PHONE: P = [E0[0] + 2, E0[1] + 38];
const PW = 84;
const PH = 150;
const OLD: P[] = [[922, 925], [960, 1050], [922, 1175]];
const NEW: P[] = [[1030, 935], [1092, 1005], [1030, 1080], [1092, 1145], [1035, 1220]];
const STOM: P = add(FISH, STOMACH.c);
const MOUTH: P = add(FISH, mouthPoints(0.95).centre);
const ROD_W: P[] = rodPoints(12).map((p) => add(FISH, p));
const USAHA: P = [420, 1470];

// the grid (SIMULASI): 18 columns, filled bottom-up from the bottom-left corner
const GCOLS = 18;
const GP = 52;
const G0: P = [1240, 1446];
const gridAt = (k: number): P => [G0[0] + (k % GCOLS) * GP + GP / 2, G0[1] - Math.floor(k / GCOLS) * GP - GP / 2];

/** Months of the SIMULASI (0 -> 12 -> 36) and the deposit base it needs (10 people at the start, x1,1 a month). */
const monthAt = (f: number) => (win(f, T.math, T.proof) ? (f < T.nambah ? 0 : f < T.tahun0 ? 12 * ramp(f, T.nambah, T.tiga0, (t) => t) : 12 + 24 * ramp(f, T.tahun0, T.lipat, ease.in)) : 0);
/** The grid holds until here, then the camera whips back to the fish (12 frames before "lampunya"). */
export const GRID_OUT = Math.min(T.berkurang + 12, T.lampunya4 - 12);
const needAt = (f: number) => Math.round(10 * Math.pow(1.1, monthAt(f)));

// ---------------------------------------------------------------------------------------------------------------
// Timing of the fish

const gapeAt = (f: number) => {
  if (f < SNAP1) return 1;
  if (f < T.lure) return 1 - ramp(f, SNAP1, SNAP1 + 4, ease.in) + ramp(f, SNAP1 + 26, SNAP1 + 64, ease.inOut);
  if (f < T.teeth) return 1 - ramp(f, T.hap, T.hap + 4, ease.in);
  if (f < T.twist) return 0.32;
  if (f < T.proof) return 0.95 - 0.95 * ramp(f, T.masuk1, T.masuk1 + 9, ease.in);
  if (f < T.question) return 0;
  return 1;
};
const xrayAt = (f: number) => {
  if (win(f, T.teeth, T.twist)) return 1;
  if (win(f, T.source, T.proof)) return 0.78 * ramp(f, T.source + 2, T.source + 14);
  if (win(f, T.proof, T.question)) return 1;
  return 0;
};
const mirrorAt = (f: number) => (win(f, T.mirror, T.question) ? ramp(f, T.ikanQ - 2, T.ikanQ + 8, ease.inOut) : 0);
const fishPos = (f: number): P => {
  const bob = Math.sin(f * 0.045) * 6;
  const push = lunge(f, SNAP1) * 46 + lunge(f, T.hap) * 46 + lunge(f, T.masuk1, 26) * 20;
  return [FISH[0] + push + Math.sin(f * 0.021) * 4, FISH[1] + bob];
};
/** Where the bulb is in the world this frame. */
const escaAt = (f: number): P => add(fishPos(f), escaLocal(swayAt(f)));

// ---------------------------------------------------------------------------------------------------------------
// Camera

const KEYS: CK[] = [
  {f: 0, x: 700, y: 905, z: 1.72},
  {f: SNAP1, x: 706, y: 903, z: 1.75},
  {f: SNAP1 + 6, x: 700, y: 902, z: 1.9, e: 'out', mb: 0.2},
  {f: T.lure, x: 684, y: 906, z: 1.8},
  {f: T.lure + 46, x: 440, y: 1010, z: 1.06},
  {f: T.lampu - 3, x: 442, y: 1009, z: 1.07},
  {f: T.lampu + 6, x: 476, y: 998, z: 1.14, e: 'out'},
  {f: T.bait, x: 482, y: 996, z: 1.16},
  {f: T.bait + 20, x: E0[0] + 56, y: E0[1] - 40, z: 3.1, e: 'out'},
  {f: T.begitu0, x: E0[0] + 44, y: E0[1] - 42, z: 3.25},
  {f: T.disentuh + 6, x: 650, y: 930, z: 1.5, e: 'out'},
  {f: T.hap, x: 646, y: 930, z: 1.52},
  {f: T.hap + 6, x: 660, y: 930, z: 1.66, e: 'out', mb: 0.2},
  // x-ray close-up of the mouth
  {f: T.teeth, x: 600, y: 985, z: 2.35, cut: true},
  {f: T.twist - 1, x: 612, y: 982, z: 2.55},
  // the twist: medium, solid again
  {f: T.twist, x: 640, y: 930, z: 1.42, cut: true},
  {f: T.bagian - 3, x: 652, y: 926, z: 1.47},
  {f: T.bagian + 6, x: 700, y: 880, z: 1.7, e: 'out'},
  {f: T.pemangsa + 2, x: 704, y: 878, z: 1.74},
  {f: T.pemangsa + 14, x: 580, y: 935, z: 1.2, e: 'out'},
  {f: T.name - 2, x: 588, y: 932, z: 1.23},
  // into the light (name card)
  {f: T.name + 12, x: E0[0], y: E0[1] + 2, z: 14, e: 'in', mb: 0.25},
  {f: T.mirror, x: E0[0], y: E0[1] + 2, z: 14, cut: true},
  {f: T.mirror + 18, x: 700, y: 962, z: 1.02, e: 'out', mb: 0.25},
  {f: T.light, x: 716, y: 958, z: 1.06},
  // the promise on the phone
  {f: T.light + 22, x: 846, y: 980, z: 2.15, e: 'out'},
  {f: T.awalnya - 1, x: 852, y: 979, z: 2.2},
  {f: T.awalnya + 9, x: 872, y: 962, z: 1.8, e: 'out'},
  {f: T.source, x: 878, y: 960, z: 1.86},
  // the machine: fish, phone, members
  {f: T.source + 22, x: 714, y: 1050, z: 1.08, e: 'out'},
  {f: T.feed - 1, x: 716, y: 1049, z: 1.085},
  {f: T.feed + 10, x: 760, y: 1018, z: 1.2, e: 'out'},
  {f: T.lampunya3 - 2, x: 764, y: 1016, z: 1.22},
  {f: T.lampunya3 + 10, x: 690, y: 1028, z: 1.17, e: 'out'},
  {f: T.math, x: 694, y: 1026, z: 1.19},
  // carry the members into the grid, then the grid outgrows the frame
  {f: T.math + 26, x: G0[0] + 260, y: G0[1] - 130, z: 1.35, mb: 0.4},
  {f: T.sepuluh0 - 2, x: G0[0] + 262, y: G0[1] - 128, z: 1.38},
  {f: T.sepuluh0 + 8, x: G0[0] + 256, y: G0[1] - 100, z: 1.62, e: 'out'},
  {f: T.nambah - 2, x: G0[0] + 250, y: G0[1] - 108, z: 1.8},
  {f: T.nambah + 22, x: G0[0] + 468, y: G0[1] - 300, z: 0.92, e: 'out'},
  {f: T.tiga0, x: G0[0] + 468, y: G0[1] - 512, z: 0.86},
  {f: T.lipat, x: G0[0] + 468, y: G0[1] - 562, z: 0.8, e: 'in'},
  {f: GRID_OUT, x: G0[0] + 472, y: G0[1] - 566, z: 0.8},
  // back to the fish: the light dies, the jaw shuts
  {f: T.lampunya4, x: 620, y: 990, z: 1.2, e: 'out', mb: 0.4},
  {f: T.masuk1, x: 600, y: 985, z: 1.3},
  {f: T.proof - 2, x: 592, y: 985, z: 1.34},
  // the stomach: the OJK figure
  {f: T.proof + 14, x: STOM[0] + 10, y: STOM[1] - 93, z: 1.5, e: 'out'},
  {f: T.kerugian - 3, x: STOM[0] + 12, y: STOM[1] - 94, z: 1.52},
  {f: T.kerugian + 7, x: STOM[0] + 14, y: STOM[1] - 122, z: 1.78, e: 'out'},
  {f: T.question - 1, x: STOM[0] + 20, y: STOM[1] - 126, z: 1.86},
  // the ending: the fable again
  {f: T.question, x: 680, y: 925, z: 1.38, cut: true},
  {f: T.end, x: 700, y: 922, z: 1.48},
];

// ---------------------------------------------------------------------------------------------------------------
// Small pieces

/** ISOTYPE person: the prey in the mirror. Ground point at the feet. */
const Person = ({p, s = 1, paid = 0, o = 1, lost = 0}: {p: P; s?: number; paid?: number; o?: number; lost?: number}) => {
  // lost: the member who never comes. The figure empties to a dashed red outline.
  const fill = lerp(D.prey, BLUE, paid);
  const st = lost > 0 ? lerp(LINE, RED, lost) : LINE;
  const fo = 1 - 0.92 * clamp01(lost);
  const dash = lost > 0.4 ? '5 4' : undefined;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
      <circle cx={0} cy={-58} r={14} fill={fill} fillOpacity={fo} stroke={st} strokeDasharray={dash} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
      <path d="M -22 0 L -22 -26 Q -22 -40 -8 -40 L 8 -40 Q 22 -40 22 -26 L 22 0 Z" fill={fill} fillOpacity={fo} stroke={st} strokeDasharray={dash} strokeWidth={SW} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </g>
  );
};
const lerp = (a: string, b: string, t: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const x = h(a);
  const y = h(b);
  const k = clamp01(t);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`;
};

/** The phone that hangs where the bulb was. */
const Phone = ({p, s = 1, glow = 1, f}: {p: P; s?: number; glow?: number; f: number}) => {
  const dead = 1 - clamp01(glow);
  const paidT = ramp(f, T.dibayar0, T.dibayar0 + 8);
  const frozen = ramp(f, T.nggak2 - 4, T.nggak2 + 4);
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <circle cx={0} cy={0} r={230} fill={`url(#phone-halo)`} opacity={clamp01(glow) * 0.9} />
      <rect x={-PW / 2} y={-PH / 2} width={PW} height={PH} rx={14} fill="#0E1522" stroke={LINE} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
      <rect x={-PW / 2 + 6} y={-PH / 2 + 10} width={PW - 12} height={PH - 20} rx={8} fill={lerp(BLUE, '#141B28', dead)} />
      {dead < 0.95 && (
        <g opacity={1 - dead}>
          <text x={0} y={-36} textAnchor="middle" fontFamily={fonts.body} fontWeight={600} fontSize={11} fill="#EAF4FF">Profit tetap</text>
          <text x={0} y={-6} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={30} fill="#FFFFFF">10%</text>
          <text x={0} y={12} textAnchor="middle" fontFamily={fonts.body} fontWeight={600} fontSize={11} fill="#EAF4FF">tiap bulan</text>
          <g opacity={paidT} transform={`translate(0 ${(1 - paidT) * 10})`}>
            <rect x={-34} y={26} width={68} height={30} rx={7} fill="#FFFFFF" />
            <circle cx={-21} cy={41} r={7} fill={GREEN} />
            <path d="M -24.5 41 l 2.5 2.5 l 4.5 -5" stroke="#FFFFFF" strokeWidth={1.8} fill="none" strokeLinecap="round" />
            <text x={6} y={45.5} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={12} fill={D.ink}>+10%</text>
          </g>
        </g>
      )}
      {frozen > 0 && (
        <g opacity={frozen}>
          <text x={0} y={-8} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={12.5} fill={RED}>Penarikan</text>
          <text x={0} y={10} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={12.5} fill={RED}>ditunda</text>
        </g>
      )}
    </g>
  );
};

/** Money: a blue dot. */
const Dot = ({p, r = 9, o = 1, c = BLUE}: {p: P; r?: number; o?: number; c?: string}) => <circle cx={p[0]} cy={p[1]} r={r} fill={c} stroke="#EAF6FF" strokeWidth={1.4} vectorEffect="non-scaling-stroke" opacity={o} />;

/** A label with a short leader line to a point. */
const Tag = ({at, to, z, children, color = colors.text, size = 34, anchor = 'middle', o = 1}: {at: P; to?: P; z: number; children: ReactNode; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; o?: number}) => (
  <g opacity={o}>
    {to && <path d={`M ${at[0]} ${at[1] + 10 / z} L ${to[0]} ${to[1]}`} stroke={LINE} strokeOpacity={0.7} strokeWidth={2} vectorEffect="non-scaling-stroke" />}
    <Txt x={at[0]} y={at[1]} size={size / z} color={color} anchor={anchor}>
      {children}
    </Txt>
  </g>
);

const Arrow = ({a, b, color, z, o = 1, bar = 0}: {a: P; b: P; color: string; z: number; o?: number; bar?: number}) => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = 16 / z;
  const p1: P = [b[0] - Math.cos(ang - 0.5) * h, b[1] - Math.sin(ang - 0.5) * h];
  const p2: P = [b[0] - Math.cos(ang + 0.5) * h, b[1] - Math.sin(ang + 0.5) * h];
  const m = mixP(a, b, 0.5);
  return (
    <g opacity={o} stroke={color} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinecap="round" fill="none">
      <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} M ${p1[0]} ${p1[1]} L ${b[0]} ${b[1]} L ${p2[0]} ${p2[1]}`} />
      {bar > 0 && <path d={`M ${m[0] - Math.sin(ang) * 20 / z} ${m[1] + Math.cos(ang) * 20 / z} L ${m[0] + Math.sin(ang) * 20 / z} ${m[1] - Math.cos(ang) * 20 / z}`} strokeWidth={7} opacity={bar} />}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The money flows in the mirror (S9-S10)

type Dep = {at: number; from: number};
type Pay = {at: number; to: P};
export const DEPOSITS: Dep[] = [
  {at: T.setoran, from: 0},
  {at: T.datang1 - 4, from: 1},
  {at: T.datang1 + 10, from: 2},
  {at: T.lampunya3 + 2, from: 3},
  {at: T.nyala + 6, from: 4},
];
export const PAYOUTS: Pay[] = [
  {at: T.baru0 + 4, to: OLD[1]},
  {at: T.pamer + 18, to: OLD[2]},
  {at: T.lampunya3 + 14, to: OLD[0]},
  {at: T.duit0 + 6, to: NEW[0]},
  {at: T.mangsanya1 + 14, to: OLD[1]},
];
export const DEP_DUR = 26;
export const PAY_DUR = 34;
export const arrive = (i: number) => (i === 0 ? T.untung1 : [T.member2 - 8, T.member2 + 2, T.member2 + 12, T.datang1 + 8][i - 1]);
// runs between the "member lama" and "setoran" labels, never across them
const depPath = (from: P): P[] => [add(from, [0, -40]), [1012, 1281], [800, 1281], [730, 1066], MOUTH, STOM];
const payPath = (to: P): P[] => [STOM, ROD_W[0], ...ROD_W.slice(1), PHONE, add(to, [0, -40])];
const landed = (f: number) => PAYOUTS.filter((p) => f >= p.at + PAY_DUR).length;
const paidAt = (pos: P, f: number) => {
  let best = 0;
  for (const p of PAYOUTS) if (p.to === pos) best = Math.max(best, ramp(f, p.at + PAY_DUR - 2, p.at + PAY_DUR + 6));
  if (pos === OLD[0]) best = Math.max(best, ramp(f, T.dibayar0 + 12, T.dibayar0 + 20));
  return best;
};

// ---------------------------------------------------------------------------------------------------------------
// The world

export const FableWorld = ({f, z}: {f: number; z: number}) => {
  const pos = fishPos(f);
  const e = escaAt(f);
  const m = mirrorAt(f);
  const xr = xrayAt(f);
  const inMirror = win(f, T.mirror, T.question);
  const lightDead = win(f, T.lampunya4, T.question) ? ramp(f, T.mati - 2, T.mati + 6, ease.in) : 0;
  const glow =
    (win(f, T.proof, T.question) ? 0 : 1 - lightDead) *
    (1 + hit(f, SNAP1, 12) * 0.8 + hit(f, T.lampu - 2, 22) * 1.1 + hit(f, T.hap, 12) * 0.6 + (inMirror ? 0.25 * hit(f, T.pemangsa, 20) : 0));
  const slant = win(f, T.teeth, T.twist) ? 0.15 + 0.85 * ramp(f, T.miring, T.miring + 14, ease.inOut) : 1;
  const rodLight = win(f, T.twist, T.name) ? ramp(f, T.bagian - 6, T.bagian + 16, ease.inOut) : win(f, T.source, T.dark) ? 0 : 0;
  const edge = win(f, T.twist, T.name) ? hit(f, T.pemangsa, 26) : 0;

  // S1 prey: darts in, sucked in on the snap
  const prey1 = f < SNAP1 + 3;
  const p1: P = f < 16 ? add(e, [mix(160, 30, ramp(f, 0, 16, ease.in)), mix(14, 4, ramp(f, 0, 16))]) : mixP(add(e, [30, 4]), add(pos, mouthPoints(0.4).centre), ramp(f, 16, SNAP1 + 3, ease.in));
  // S1-S3 prey #2: drifts in, hovers, touches, sucked in on "hap"
  const prey2 = win(f, 62, T.hap + 3);
  let p2: P = add(e, [640, 30]);
  if (f >= 62) p2 = mixP(add(e, [640, 30]), add(e, [190, 12]), ramp(f, 62, T.lure + 30, ease.inOut));
  if (f >= T.lure + 30) p2 = mixP(add(e, [190, 12]), add(e, [120, 8]), ramp(f, T.lure + 30, T.bait, ease.inOut));
  if (f >= T.bait) p2 = mixP(add(e, [120, 8]), add(e, [74, 2]), ramp(f, T.bait, T.bait + 18));
  if (f >= T.begitu0) p2 = mixP(add(e, [74, 2]), add(e, [27, 0]), ramp(f, T.begitu0, T.disentuh + 2, ease.in));
  if (f >= T.hap - 1) p2 = mixP(add(e, [27, 0]), add(pos, mouthPoints(0.4).centre), ramp(f, T.hap - 1, T.hap + 3, ease.in));
  const shrimpO = win(f, T.bait, T.teeth) ? ramp(f, T.makanan0 - 10, T.makanan0 + 2) * (1 - ramp(f, T.begitu0 + 6, T.disentuh)) : win(f, T.twist, T.name) ? ramp(f, T.lampunya0, T.lampunya0 + 8) * (1 - ramp(f, T.makanan1 + 4, T.makanan1 + 16)) : 0;
  const shrimpBreak = win(f, T.twist, T.name) ? ramp(f, T.makanan1 + 2, T.makanan1 + 16) : 0;

  // S4: the prey inside, pushing against the teeth
  const bumps = [T.nggak1 - 2, T.nggak1 + 12, T.keluar0 + 2];
  const bump = bumps.reduce((a, b) => a + lunge(f, b, 10), 0);
  const inside: P = [108 + bump * 44, 6 - bump * 4];
  const jam = bumps.reduce((a, b) => a + hit(f, b + 4, 10), 0);

  // S7: three small fish swim up to the light, then become people
  const trio = win(f, T.mirror, T.question);
  const trioPos = (i: number): P => mixP(add(OLD[i], [420 + i * 60, -40 - i * 10]), add(OLD[i], [0, -44]), ramp(f, T.mirror + 4 + i * 5, T.ikanQ - 2, ease.inOut));

  // S9-S10: the machine
  const machine = win(f, T.source, T.math + 30);
  const pool = clamp01(0.3 + 0.12 * DEPOSITS.filter((d) => f >= d.at + DEP_DUR).length - 0.08 * landed(f)) * (win(f, T.source, T.question) ? 1 : 0);
  const proofFill = win(f, T.proof, T.question) ? ramp(f, T.kerugian - 6, T.rupiah, ease.inOut) : 0;
  const poolLevel = win(f, T.proof, T.question) ? mix(0.45, 0.95, proofFill) : win(f, T.math, T.proof) ? 0.5 : pool;
  const stomachDots = win(f, T.source, T.question);
  const nDots = win(f, T.proof, T.question) ? Math.round(mix(14, 70, proofFill)) : Math.round(6 + 10 * poolLevel);
  const poolNode = (
    <g>
      {win(f, T.teeth, T.twist) && <Prey x={inside[0]} y={inside[1]} s={0.82} flip tail={f * 0.9} />}
      {stomachDots && (
        <g>
          <defs>
            <clipPath id="stom">
              <ellipse cx={STOMACH.c[0]} cy={STOMACH.c[1]} rx={STOMACH.rx - 4} ry={STOMACH.ry - 4} />
            </clipPath>
          </defs>
          <g clipPath="url(#stom)">
            <rect x={STOMACH.c[0] - STOMACH.rx} y={STOMACH.c[1] + STOMACH.ry - 2 * STOMACH.ry * poolLevel} width={STOMACH.rx * 2} height={2 * STOMACH.ry * poolLevel} fill={BLUE} opacity={0.28} />
            {Array.from({length: nDots}, (_, i) => {
              const yTop = STOMACH.c[1] + STOMACH.ry - 2 * STOMACH.ry * poolLevel;
              const x = STOMACH.c[0] - STOMACH.rx + 14 + rnd(i * 3.3) * (STOMACH.rx * 2 - 28);
              const y = mix(yTop + 10, STOMACH.c[1] + STOMACH.ry - 10, rnd(i * 7.1)) + Math.sin(f * 0.08 + i) * 2;
              const k = win(f, T.keluar1 - 6, T.proof) ? lunge(f, T.keluar1 - 2 + (i % 3) * 5, 12) : 0;
              return <circle key={i} cx={x + k * 120 * (i % 4 === 0 ? 1 : 0)} cy={y - k * 30 * (i % 4 === 0 ? 1 : 0)} r={8} fill={BLUE} stroke="#EAF6FF" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />;
            })}
          </g>
        </g>
      )}
    </g>
  );

  const fishLook = {
    gape: gapeAt(f),
    sway: swayAt(f),
    glow: inMirror ? (f < T.ikanQ + 3 ? 1 - ramp(f, T.ikanQ - 1, T.ikanQ + 3) : 0) : glow,
    xray: xr,
    slant,
    tail: f * 0.12,
    rodLight: inMirror ? 0 : rodLight,
    dim: inMirror ? 0.55 * m : 0,
    noBulb: inMirror && f >= T.ikanQ + 3,
    edge,
  };
  const phoneScale = inMirror ? ramp(f, T.ikanQ - 1, T.ikanQ + 8, ease.out) : 0;
  const phoneGlow = inMirror ? (1 + 0.1 * landed(f) + 0.5 * PAYOUTS.reduce((a, p) => a + hit(f, p.at + PAY_DUR, 12), 0)) * (1 - lightDead) : 0;
  // the grid of people (SIMULASI)
  const month = monthAt(f);
  const need = needAt(f);
  const shrink = win(f, T.dark, T.proof) ? ramp(f, T.dark + 6, GRID_OUT - 4) : 0;
  const gridOn = win(f, T.math, T.lampunya4 + 10);

  return (
    <g>
      <Seabed y={1500} />
      {/* the business that isn't there */}
      {win(f, T.source, T.math + 20) && (
        <g opacity={ramp(f, T.usaha - 8, T.usaha + 4)}>
          <path d={`M ${USAHA[0] - 70} ${USAHA[1]} L ${USAHA[0] - 70} ${USAHA[1] - 60} L ${USAHA[0] - 40} ${USAHA[1] - 80} L ${USAHA[0] - 40} ${USAHA[1] - 60} L ${USAHA[0] - 10} ${USAHA[1] - 80} L ${USAHA[0] - 10} ${USAHA[1] - 60} L ${USAHA[0] + 20} ${USAHA[1] - 80} L ${USAHA[0] + 20} ${USAHA[1] - 112} L ${USAHA[0] + 44} ${USAHA[1] - 112} L ${USAHA[0] + 44} ${USAHA[1] - 60} L ${USAHA[0] + 70} ${USAHA[1] - 60} L ${USAHA[0] + 70} ${USAHA[1]} Z`} fill="#0D1626" stroke={LINE} strokeOpacity={0.7} strokeWidth={SW} vectorEffect="non-scaling-stroke" strokeDasharray="8 7" strokeLinejoin="round" />
          <path d={`M ${USAHA[0] + 10} ${USAHA[1] - 112} C ${USAHA[0] + 10} ${USAHA[1] - 200} ${STOM[0] - 40} ${STOM[1] + 160} ${STOM[0] - 30} ${STOM[1] + STOMACH.ry - 6}`} fill="none" stroke={LINE} strokeOpacity={0.5} strokeWidth={SW} vectorEffect="non-scaling-stroke" strokeDasharray="6 10" />
          <Txt x={USAHA[0]} y={USAHA[1] + 50} size={34 / z} color={colors.muted}>hasil usaha</Txt>
          <g opacity={ramp(f, T.usaha + 2, T.usaha + 8)} transform={`translate(${USAHA[0] + 150} ${USAHA[1] - 60}) scale(${1 + hit(f, T.usaha + 2, 10) * 0.25})`}>
            <Txt x={0} y={0} size={52 / z} color={RED} weight={800}>Rp0</Txt>
          </g>
        </g>
      )}
      {/* the fish */}
      <g transform={`translate(${pos[0]} ${pos[1]})`}>
        <Anglerfish {...fishLook} pool={poolNode} id="angler" />
      </g>
      {/* x-ray arrows: in yes, out no */}
      {win(f, T.teeth, T.twist) && (
        <g>
          <Arrow a={add(pos, [340, -34])} b={add(pos, [205, -14])} color={BLUE} z={z} o={ramp(f, T.masuk0 - 4, T.masuk0 + 6)} />
          <Txt x={pos[0] + 290} y={pos[1] - 62} size={42 / z} color={BLUE} opacity={ramp(f, T.masuk0 - 4, T.masuk0 + 6)}>masuk</Txt>
          <Arrow a={add(pos, [210, 40])} b={add(pos, [345, 54])} color={RED} z={z} o={ramp(f, T.keluar0 - 4, T.keluar0 + 6)} bar={ramp(f, T.keluar0 + 4, T.keluar0 + 10)} />
          <Txt x={pos[0] + 290} y={pos[1] + 104} size={42 / z} color={RED} opacity={ramp(f, T.keluar0 - 4, T.keluar0 + 6)}>keluar</Txt>
          {jam > 0 && <circle cx={pos[0] + 168} cy={pos[1] + 2} r={34} fill="none" stroke={RED} strokeWidth={4} vectorEffect="non-scaling-stroke" opacity={jam} />}
        </g>
      )}
      {/* what the prey thinks it sees */}
      {shrimpO > 0.01 && <Shrimp x={e[0] + 10} y={e[1] - 4} s={0.95} o={shrimpO * (1 - 0.6 * shrimpBreak)} wiggle={Math.sin(f * 0.4) * (1 - shrimpBreak)} broken={shrimpBreak} />}
      {win(f, T.bait, T.teeth) && <Tag at={add(e, [-40, 96])} z={z} size={40} o={ramp(f, T.makanan0 - 6, T.makanan0 + 4) * (1 - ramp(f, T.begitu0, T.begitu0 + 8))}>makanan?</Tag>}
      {/* S2 labels */}
      {win(f, T.lure, T.bait) && (
        <g>
          <Tag at={add(e, [-6, 118])} to={add(e, [0, 26])} z={z} size={40} o={ramp(f, T.lampu - 4, T.lampu + 6)}>lampu</Tag>
          <Tag at={add(pos, [210, 260])} to={add(pos, [215, 135])} z={z} size={40} o={ramp(f, T.mulutnya - 6, T.mulutnya + 4)}>mulut</Tag>
        </g>
      )}
      {/* prey */}
      {prey1 && <Prey x={p1[0]} y={p1[1]} s={0.95} tail={f * 0.9} />}
      {prey2 && <Prey x={p2[0]} y={p2[1]} s={0.95} tail={f * (f >= T.begitu0 ? 0.9 : 0.45)} eyeLit={win(f, T.bait, T.hap) ? 1 : 0} />}
      {/* S14: a small fish stops at the light and turns away */}
      {f >= T.question && (() => {
        let p3 = mixP(add(e, [470, 14]), add(e, [150, 6]), ramp(f, T.question, T.tanya, ease.out));
        if (f >= T.duitnya + 6) p3 = mixP(add(e, [150, 6]), add(e, [600, -40]), ramp(f, T.duitnya + 6, T.end + 50, ease.in));
        const turn = ramp(f, T.duitnya - 4, T.duitnya + 8, ease.inOut);
        return (
          <g transform={`translate(${p3[0]} ${p3[1]}) scale(${mix(1, -1, turn)} 1) translate(${-p3[0]} ${-p3[1]})`}>
            <Prey x={p3[0]} y={p3[1]} s={0.95} tail={f * (win(f, T.tanya, T.duitnya) ? 0.25 : 0.6)} eyeLit={1} />
          </g>
        );
      })()}
      {/* S7: the small fish become people; the bulb becomes a phone */}
      {trio &&
        [0, 1, 2].map((i) => {
          const tp = trioPos(i);
          const swap = m;
          return (
            <g key={i}>
              {swap < 1 && <Prey x={tp[0]} y={tp[1]} s={0.95} tail={f * 0.5 + i} o={1 - swap} />}
              {swap > 0 && win(f, T.mirror, T.math + 30) && <Person p={mixP(add(tp, [0, 44]), OLD[i], swap)} s={mix(0.6, 1, swap)} o={swap} paid={paidAt(OLD[i], f)} />}
            </g>
          );
        })}
      {inMirror && phoneScale > 0 && (
        <g>
          <path d={`M ${e[0]} ${e[1] - 44} L ${PHONE[0]} ${PHONE[1] - PH / 2}`} stroke={D.rodL} strokeWidth={2.4} vectorEffect="non-scaling-stroke" />
          <Phone p={PHONE} s={phoneScale} glow={phoneGlow} f={f} />
          <Txt x={PHONE[0]} y={PHONE[1] + PH / 2 + 30} size={24 / z} color={colors.muted} opacity={win(f, T.light, T.math) || win(f, T.dark, T.proof) ? 1 : 0}>ilustrasi</Txt>
          {win(f, T.dark, T.proof) && (
            <Txt x={PHONE[0]} y={PHONE[1] + PH / 2 + 30 + 46 / z} size={38 / z} color={RED} weight={700} opacity={ramp(f, T.nggak2 - 4, T.nggak2 + 4)}>
              Penarikan ditunda
            </Txt>
          )}
        </g>
      )}
      {/* S8: the first payout from the phone */}
      {win(f, T.dibayar0, T.dibayar0 + 16) && <Dot p={mixP(PHONE, add(OLD[0], [0, -40]), ramp(f, T.dibayar0 + 2, T.dibayar0 + 14, ease.inOut))} />}
      {/* S9-S10: new members, deposits, payouts */}
      {machine &&
        NEW.map((n, i) => {
          const a = arrive(i);
          if (f < a - 24) return null;
          const p = mixP(add(n, [380, 0]), n, ramp(f, a - 24, a, ease.out));
          const carry = win(f, T.math, T.math + 30) ? 0 : 0;
          return <Person key={i} p={p} paid={paidAt(n, f)} o={1 - carry} />;
        })}
      {machine &&
        DEPOSITS.map((d, i) => (f >= d.at && f < d.at + DEP_DUR ? <Dot key={`d${i}`} p={along(depPath(NEW[d.from]), ramp(f, d.at, d.at + DEP_DUR, ease.inOut))} /> : null))}
      {machine &&
        PAYOUTS.map((p, i) => (f >= p.at && f < p.at + PAY_DUR ? <Dot key={`p${i}`} p={along(payPath(p.to), ramp(f, p.at, p.at + PAY_DUR, ease.inOut))} /> : null))}
      {win(f, T.source, T.math) && (
        <g>
          <Tag at={[905, 1250]} z={z} size={32} o={ramp(f, T.lama - 6, T.lama + 4)}>member lama</Tag>
          <Tag at={[1040, 845]} z={z} size={32} o={ramp(f, T.baru0 - 6, T.baru0 + 4) * (1 - ramp(f, T.pamer - 12, T.pamer - 5))}>member baru</Tag>
          <Tag at={[900, 1332]} z={z} size={34} color={colors.light} o={ramp(f, T.setoran + 4, T.setoran + 12)}>setoran</Tag>
        </g>
      )}
      {win(f, T.dibayar0, T.math) &&
        [{at: T.dibayar0 + 14, to: OLD[0]}, ...PAYOUTS.map((p) => ({at: p.at + PAY_DUR, to: p.to}))].map((p, i) =>
          f >= p.at && f < p.at + 26 ? (
            <Txt key={`pop${i}`} x={p.to[0]} y={p.to[1] - 92 - (f - p.at) * 1.1} size={32 / z} color={colors.light} weight={800} opacity={1 - ramp(f, p.at + 16, p.at + 26)}>
              +10%
            </Txt>
          ) : null,
        )}
      {/* S10: showing off */}
      {win(f, T.pamer - 4, T.math) && (
        <g opacity={ramp(f, T.pamer - 4, T.pamer + 4) * (1 - ramp(f, T.lampunya3 + 10, T.lampunya3 + 20))}>
          <rect x={OLD[0][0] - 70} y={OLD[0][1] - 150} width={140} height={54} rx={16} fill="#FFFFFF" />
          <path d={`M ${OLD[0][0] - 10} ${OLD[0][1] - 97} l 10 14 l 10 -14 Z`} fill="#FFFFFF" />
          <Txt x={OLD[0][0]} y={OLD[0][1] - 111} size={34} color={D.ink} weight={800}>+10%!</Txt>
        </g>
      )}
      {/* S11-S12: the grid of people the scheme needs (SIMULASI) */}
      {gridOn &&
        Array.from({length: 309}, (_, k) => {
          const isFirst = k < 8;
          const shown = k < need || isFirst || (k < 10 && f >= T.math + 20);
          if (!shown) return null;
          const born = k < 10 || k < needAt(f - 5) ? 1 : 0.72;
          const target = gridAt(k);
          let p = target;
          if (isFirst) {
            const src = k < 3 ? OLD[k] : NEW[k - 3];
            p = mixP(src, target, ramp(f, T.math + 2, T.math + 26, ease.inOut));
          }
          const s = isFirst ? mix(1, 0.62, ramp(f, T.math + 2, T.math + 26)) : 0.62;
          // berkurang: the newest rows (the members still needed) stop coming, top row first
          const rowsDown = Math.floor((need - 1) / GCOLS) - Math.floor(k / GCOLS);
          const gone = k >= 10 && rowsDown < 5 ? clamp01(shrink * 1.6 - rowsDown * 0.15) : 0;
          return <Person key={k} p={[p[0], p[1] + 22]} s={s * born} lost={gone} paid={0} />;
        })}
      {gridOn && (
        <g opacity={ramp(f, T.nambah - 6, T.nambah + 4) * (1 - ramp(f, GRID_OUT - 8, GRID_OUT))}>
          <Txt x={G0[0] + (GCOLS * GP) / 2} y={G0[1] + 64} size={34 / z} color={colors.muted}>
            {`bulan ke-${Math.round(month)}`}
          </Txt>
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The name card: Charles Ponzi (Library of Congress, 1915)

const NameCard = ({f}: {f: number}) => {
  const tin = ramp(f, T.name + 6, T.name + 20);
  const tout = ramp(f, T.mirror, T.mirror + 12, ease.in);
  const s = mix(0.86, 1, tin) * mix(1, 0.06, tout);
  const o = tin * (1 - ramp(f, T.mirror + 6, T.mirror + 12));
  const kb = 1 + 0.16 * ramp(f, T.name, T.mirror, (t) => t);
  const drift = ramp(f, T.name + 6, T.mirror, (t) => t);
  const flash = f >= T.namanya ? 0.9 * (1 - ramp(f, T.namanya, T.namanya + 9, ease.out)) : 0;
  const expo = mix(0.72, 1, ramp(f, T.namanya, T.namanya + 2));
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div style={{position: 'absolute', left: 540 - 230, top: 760, width: 460, transform: `translateY(${mix(16, -6, drift)}px) scale(${s}) rotate(${mix(-3, -0.8, drift)}deg)`, transformOrigin: '50% 40%', background: '#F2EEE6', padding: 18, paddingBottom: 66, boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
        <div style={{position: 'relative', width: 424, height: 589, overflow: 'hidden'}}>
          <Img src={staticFile('episodes/lampu-umpan/ponzi-1915.jpg')} style={{width: 424, height: 589, objectFit: 'cover', transform: `scale(${kb})`, transformOrigin: '50% 30%', filter: `brightness(${expo})`}} />
          {flash > 0.01 && <div style={{position: 'absolute', inset: 0, background: '#FFFFFF', opacity: flash}} />}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 18, textAlign: 'center', fontFamily: fonts.body, fontWeight: 600, fontSize: 26, color: D.ink}}>Charles Ponzi, 1915</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Words: headline zone under the micro caption

const shadow = '0 4px 18px rgba(0,0,0,0.75)';
const Head = ({f, a, b, top = 470, cutOut = false, children}: {f: number; a: number; b: number; top?: number; cutOut?: boolean; children: ReactNode}) => {
  const t = ramp(f, a, a + 10);
  // cutOut: the line leaves on the picture's hard cut instead of fading just before it
  const o = t * (cutOut ? (f < b ? 1 : 0) : 1 - ramp(f, b - 6, b, ease.in));
  if (o <= 0.01) return null;
  return <div style={{position: 'absolute', left: 90, right: 90, top, textAlign: 'center', opacity: o, transform: `translateY(${(1 - t) * 34}px)`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined}}>{children}</div>;
};
const Later = ({f, at, children}: {f: number; at: number; children: ReactNode}) => {
  const t = ramp(f, at, at + 10);
  return <div style={{opacity: t, transform: `translateY(${(1 - t) * 20}px)`, filter: t < 1 ? `blur(${(1 - t) * 6}px)` : undefined}}>{children}</div>;
};
const hookType = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 800, fontSize: 84, color, lineHeight: 1.04, letterSpacing: '-0.01em', textShadow: shadow}) as const;
const lineType = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 700, fontSize: 62, color, lineHeight: 1.1, letterSpacing: '-0.01em', textShadow: shadow}) as const;
const subType = {fontFamily: fonts.body, fontWeight: 500, fontSize: 34, color: colors.muted, marginTop: 10, textShadow: shadow} as const;
const Pill = ({children, color = colors.light}: {children: ReactNode; color?: string}) => (
  <div style={{display: 'inline-block', border: `2px solid ${color}`, color, borderRadius: 999, padding: '4px 16px', fontFamily: fonts.body, fontWeight: 700, fontSize: 24, letterSpacing: '0.08em', marginBottom: 12}}>{children}</div>
);

// ---------------------------------------------------------------------------------------------------------------

export const Film = () => {
  const f = useCurrentFrame();
  const cam = camAt(KEYS, f);
  const cardOn = win(f, T.name + 4, T.mirror + 14);
  const shake = (hit(f, SNAP1, 12) + hit(f, T.hap, 12)) * 7 + hit(f, T.masuk1 + 6, 14) * 5 + hit(f, T.usaha + 2, 8) * 2 + [T.nggak1 + 2, T.nggak1 + 16, T.keluar0 + 6].reduce((a, b) => a + hit(f, b, 8), 0) * 4;
  // into the light: a flood of blue-white as the camera dives through the bulb, then out again
  const flood = 0.88 * Math.max(ramp(f, T.name + 3, T.name + 11, ease.in) * (1 - ramp(f, T.name + 11, T.name + 19)), win(f, T.mirror - 2, T.mirror + 12) ? hit(f, T.mirror, 10) : 0);
  const month = monthAt(f);
  const mult = Math.pow(1.1, month);
  const ambient = win(f, T.lampunya4, T.question) ? 1 - 0.7 * ramp(f, T.mati - 2, T.mati + 8) : 1;
  const rupiah = 120.79 * ramp(f, T.seratus - 2, T.rupiah + 4, ease.out);

  return (
    <AbsoluteFill style={{backgroundColor: D.sea0}}>
      <Deep cam={cam} f={f} light={ambient} id="deep" />
      {!win(f, T.name + 14, T.mirror) && (
        <World keys={KEYS} f={f} shake={shake} id="fable">
          <defs>
            <radialGradient id="phone-halo">
              <stop offset="0" stopColor={colors.light} stopOpacity={0.45} />
              <stop offset="0.4" stopColor={BLUE} stopOpacity={0.18} />
              <stop offset="1" stopColor={BLUE} stopOpacity={0} />
            </radialGradient>
          </defs>
          <FableWorld f={f} z={cam.z} />
        </World>
      )}
      {cardOn && (
        <AbsoluteFill>
          <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 55%, rgba(41,151,255,0.55) 0%, rgba(11,23,48,0.9) 55%, ${D.sea0} 100%)`, opacity: ramp(f, T.name + 8, T.name + 20) * (1 - ramp(f, T.mirror, T.mirror + 10))}} />
          <NameCard f={f} />
        </AbsoluteFill>
      )}
      {flood > 0.01 && <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 50%, #F2FAFF 0%, ${colors.light} 40%, ${BLUE} 100%)`, opacity: flood}} />}

      {/* 1 hook */}
      <Head f={f} a={-7} b={T.lure + 4} top={462}>
        <div style={hookType()}>
          UNTUNG <span style={{color: BLUE}}>10%</span>
        </div>
        <div style={hookType()}>TIAP BULAN?</div>
      </Head>
      {/* 5 twist */}
      <Head f={f} a={T.twist + 2} b={T.name + 6} top={474}>
        <div style={lineType()}>Bukan makanan.</div>
        <Later f={f} at={T.bagian - 2}>
          <div style={lineType(BLUE)}>Bagian dari pemangsa.</div>
        </Later>
      </Head>
      {/* 6 the name */}
      <Head f={f} a={T.skema0 - 2} b={T.mirror + 2} top={500}>
        <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 96, color: colors.text, letterSpacing: '0.03em', lineHeight: 1, textShadow: shadow}}>SKEMA PONZI</div>
        <Later f={f} at={T.ponzi + 4}>
          <div style={{...subType, color: '#DCE8F7'}}>1920: janji untung 50% dalam 45 hari</div>
        </Later>
      </Head>
      {/* 9-10 the machine */}
      <Head f={f} a={T.dibayar1 - 2} b={T.math + 4} top={470}>
        <div style={lineType()}>
          Untung = <span style={{color: BLUE}}>setoran</span>
        </div>
        <div style={lineType(BLUE)}>member baru</div>
      </Head>
      {/* 11 the maths (SIMULASI) */}
      <Head f={f} a={T.sepuluh0 - 2} b={T.dark + 6} top={452}>
        <Pill>SIMULASI</Pill>
        <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 104, color: colors.text, lineHeight: 1, textShadow: shadow}}>
          <span style={{color: BLUE}}>×{comma(mult)}</span>
        </div>
        <div style={{...subType, fontSize: 32}}>{f < T.nambah ? 'bayar 10% tiap bulan, tanpa usaha' : 'setoran yang dibutuhkan'}</div>
      </Head>
      {/* 13 the proof (OJK) */}
      <Head f={f} a={T.tahun1 - 2} b={T.question} top={452} cutOut>
        <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 96, color: colors.text, lineHeight: 1, textShadow: shadow}}>
          {f < T.seratus - 2 ? <span>2022</span> : <span style={{color: RED}}>Rp{comma(rupiah, 2)}<span style={{fontSize: 60}}> triliun</span></span>}
        </div>
        <Later f={f} at={T.kerugian - 2}>
          <div style={{...subType, fontSize: 32}}>kerugian investasi ilegal 2022, data OJK</div>
        </Later>
        <Later f={f} at={T.skema1 - 2}>
          <div style={{...subType, fontSize: 30, marginTop: 4, color: '#DCE8F7'}}>skema Ponzi salah satunya</div>
        </Later>
      </Head>
      {/* 14 the question */}
      <Head f={f} a={T.question + 2} b={T.end + 200} top={474}>
        <div style={lineType()}>Untung tetap tiap bulan?</div>
        <Later f={f} at={T.duitnya - 2}>
          <div style={{...hookType(BLUE), fontSize: 80, marginTop: 10}}>Duitnya dari mana?</div>
        </Later>
      </Head>
    </AbsoluteFill>
  );
};
