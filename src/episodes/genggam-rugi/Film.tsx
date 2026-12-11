/**
 * genggam-rugi: the monkey trap fable, then the mirror into investors and crypto (Project Analogy Storytelling pilot).
 *
 * One night world for the fable (the same coconut, stake and moon from the first frame to the last), an x-ray
 * cross-section of the coconut for the hand inside, a name card, then the mirror: the monkey becomes a person and
 * the coconut becomes a phone, in the same spot under the same moon. The study card hangs in that sky; the phone
 * opens into the 100-coin well; the callback undoes the mirror and the hand opens.
 *
 * Seams (5 kinds): hard cut, reframe (camera pulls back), zoom through the hole or the phone, dip, morph.
 * Timing keys off captions.json via timeline.ts (aligned to the voice take).
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {
  add, C, clamp01, COCO, Coconut, ellipsePath, Forest, Foreground, Grain, Ground, GROUND_Y, Hand, HOLE, holeRim, HORIZON_Y, HS, Hunter, HunterHand, KNIFE_TIP, KnifeItem, lerpColor, lerpJ, SACK_MOUTH, SackItem,
  LINE, mix, mixP, Monkey, MONKEY, MS, outline, type P, Person, PERSON, placeJ, rnd, Rope, Sky, Stake, sub, taper as taperPath, unit,
} from './art';
import data from './data.json';
import {T} from './timeline';

const clampX = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.out) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clampX, easing: e}));
const win = (f: number, a: number, b: number) => f >= a && f < b;
const len = (p: P) => Math.hypot(p[0], p[1]);
const norm = (p: P): P => {
  const l = Math.max(0.0001, len(p));
  return [p[0] / l, p[1] / l];
};
const scl = (p: P, k: number): P => [p[0] * k, p[1] * k];
const rotP = (p: P, deg: number): P => {
  const a = (deg * Math.PI) / 180;
  return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
};
/** A short impulse after `at`: 1 at the hit, back to 0 after `dur` frames. */
const hit = (f: number, at: number, dur = 8) => (f >= at && f < at + dur ? 1 - (f - at) / dur : 0);
const RED = colors.negative;
const BLUE = colors.electric;

// ---------------------------------------------------------------------------------------------------------------
// Camera: world point (x, y) at the frame centre, zoom z, roll r. A key with `cut` jumps instead of easing.

/** `e: 'out'` makes the move into this key start fast and settle (a move that lands on a word). */
// mb scales the motion blur of the move that ends on this key (1 = full).
export type CK = {f: number; x: number; y: number; z: number; r?: number; cut?: boolean; e?: 'out'; mb?: number};
const camAt = (keys: CK[], f: number) => {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].f <= f) i++;
  const a = keys[i];
  const b = keys[i + 1];
  if (!b || f <= a.f || b.cut) return {x: a.x, y: a.y, z: a.z, r: a.r ?? 0, i};
  const t = interpolate(f, [a.f, b.f], [0, 1], {...clampX, easing: b.e === 'out' ? ease.out : ease.inOut});
  // Zoom eases in log space so a dive into a hole doesn't rush the last frames.
  const z = Math.exp(mix(Math.log(a.z), Math.log(b.z), t));
  return {x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), z, r: mix(a.r ?? 0, b.r ?? 0, t), i};
};
export const World = ({keys, f, shake = 0, opacity = 1, id, children}: {keys: CK[]; f: number; shake?: number; opacity?: number; id: string; children: ReactNode}) => {
  const c = camAt(keys, f);
  const p = camAt(keys, f - 1);
  const jumped = c.i !== p.i && keys[c.i].cut;
  const v = jumped ? 0 : Math.hypot((c.x - p.x) * c.z, (c.y - p.y) * c.z) + (Math.abs(c.z - p.z) / c.z) * 400;
  const blur = Math.min(14, v * 0.16 * (keys[c.i + 1]?.mb ?? 1));
  const sx = Math.sin(f * 2.9) * shake;
  const sy = Math.cos(f * 3.3) * shake * 0.7;
  const fid = `mb-${id}-${Math.round(blur * 10)}`;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity}}>
      <defs>
        <filter id={fid} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={blur.toFixed(1)} />
        </filter>
      </defs>
      <g filter={blur > 0.8 ? `url(#${fid})` : undefined} transform={`translate(${540 + sx} ${960 + sy}) rotate(${c.r}) scale(${c.z}) translate(${-c.x} ${-c.y})`}>
        {children}
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Words: headline zone under the micro caption

const shadow = '0 4px 18px rgba(0,0,0,0.65)';
const Head = ({f, a, b, top = 470, children}: {f: number; a: number; b: number; top?: number; children: ReactNode}) => {
  const t = ramp(f, a, a + 10);
  const o = t * (1 - ramp(f, b - 6, b, ease.in));
  if (o <= 0.01) return null;
  return <div style={{position: 'absolute', left: 90, right: 90, top, textAlign: 'center', opacity: o, transform: `translateY(${(1 - t) * 34}px)`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined}}>{children}</div>;
};
const Later = ({f, at, children}: {f: number; at: number; children: ReactNode}) => {
  const t = ramp(f, at, at + 10);
  return <div style={{opacity: t, transform: `translateY(${(1 - t) * 20}px)`, filter: t < 1 ? `blur(${(1 - t) * 6}px)` : undefined}}>{children}</div>;
};
const hookType = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 800, fontSize: 80, color, lineHeight: 1.04, letterSpacing: '-0.01em', textShadow: shadow}) as const;
const lineType = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 700, fontSize: 62, color, lineHeight: 1.1, letterSpacing: '-0.01em', textShadow: shadow}) as const;
const subType = {fontFamily: fonts.body, fontWeight: 500, fontSize: 34, color: colors.muted, marginTop: 10, textShadow: shadow} as const;

// ---------------------------------------------------------------------------------------------------------------
// Shot windows

const XR1 = [T.menggenggam + 3, T.hunter] as const; // the hand inside, first time
const XR2 = [T.digenggam0 + 2, T.mirror] as const; // still gripping, the twist, the fist becomes the name
const XR3 = [T.cukup + 4, T.tangannya + 14] as const; // the hand opens
const MIRROR_M = (f: number) => (f < T.callback ? ramp(f, T.monyetQ, T.monyetQ + 26, ease.inOut) : 1 - ramp(f, T.callback + 10, T.callback + 36, ease.inOut));
const LEAP0 = T.tangannya + 14;

const fableVisible = (f: number) =>
  f < T.menggenggam + 9 || win(f, T.hunter, T.digenggam0 + 6) || win(f, T.mirror, T.deeper + 9) || win(f, T.callback, T.cukup + 9) || f >= LEAP0;

// ---------------------------------------------------------------------------------------------------------------
// The fable world camera (exteriors), cut by cut

const FABLE_CAM: CK[] = [
  // 1 hook: wide, push to the monkey, pan along the rope, close on the arm in the hole
  {f: 0, x: 562, y: 1086, z: 1.24},
  {f: T.nggak0 - 2, x: 555, y: 1096, z: 1.36},
  {f: T.nggak0 + 12, x: 450, y: 1150, z: 1.7},
  {f: T.ngiket0 - 2, x: 455, y: 1155, z: 1.72},
  {f: T.ngiket0 + 12, x: 690, y: 1210, z: 1.75},
  {f: T.dia1 - 2, x: 700, y: 1212, z: 1.78},
  {f: T.dia1 + 12, x: 575, y: 1250, z: 2.5},
  {f: T.trap - 1, x: 585, y: 1255, z: 2.62},
  // 2 trap: before the monkey came, close on the coconut
  {f: T.trap, x: 640, y: 1250, z: 2.5, cut: true},
  {f: T.kelapa + 4, x: 642, y: 1240, z: 2.54},
  {f: T.berlubang, x: 628, y: 1234, z: 2.64},
  {f: T.segenggam, x: 585, y: 1224, z: 2.66},
  // "di dalamnya": a quick push into the hole, onto the rice
  {f: T.beras + 8, x: 584, y: 1226, z: 2.68},
  // little blur: the pour must stay readable through the push (Gate 3)
  {f: T.beras + 28, x: 592, y: 1276, z: 3.5, e: 'out', mb: 0.15},
  {f: T.grab - 1, x: 593, y: 1277, z: 3.56},
  // 3 grab: pull back (reframe) as the monkey walks in, then dive into the hole
  {f: T.grab + 1, x: 593, y: 1277, z: 3.56},
  {f: T.grab + 17, x: 540, y: 1130, z: 1.36},
  {f: T.menggenggam - 3, x: 555, y: 1150, z: 1.46},
  {f: T.menggenggam + 8, x: HOLE[0] + 4, y: HOLE[1], z: 9},
  // 4 dawn: the hunter comes; push in, then dive again
  {f: T.hunter, x: 650, y: 1110, z: 1.12, cut: true},
  {f: T.tapi0 + 6, x: 640, y: 1120, z: 1.18},
  {f: T.digenggam0 - 7, x: 600, y: 1240, z: 1.7},
  {f: T.digenggam0 + 6, x: HOLE[0] + 4, y: HOLE[1], z: 9},
  // 7 mirror: back to the first frame's framing
  {f: T.mirror, x: 560, y: 1090, z: 1.3, cut: true},
  {f: T.monyetQ, x: 560, y: 1100, z: 1.34},
  {f: T.study - 1, x: 565, y: 1110, z: 1.37},
  // 8 study: tilt up to the card in the sky, back down to the phone, dive into it
  {f: T.study + 18, x: 540, y: 400, z: 1.0},
  {f: T.rugi2 - 5, x: 540, y: 410, z: 1.04},
  {f: T.rugi2 + 18, x: 610, y: 1212, z: 2.1},
  {f: T.bitcoin - 2, x: 615, y: 1208, z: 2.16},
  {f: T.bitcoin + 10, x: 612, y: 1170, z: 1.8},
  {f: T.deeper - 7, x: 640, y: 1215, z: 1.9},
  {f: T.deeper + 7, x: 652, y: 1262, z: 9},
  // 10 callback: out of the phone, the mirror undone at dawn, then into the hole one last time
  {f: T.callback, x: 652, y: 1262, z: 9, cut: true},
  {f: T.callback + 16, x: 560, y: 1100, z: 1.3},
  {f: T.cukup - 9, x: 570, y: 1160, z: 1.5},
  {f: T.cukup + 5, x: HOLE[0] + 4, y: HOLE[1], z: 9},
  // the leap, then 11: home to the first frame's framing
  {f: LEAP0, x: 480, y: 1090, z: 1.24, cut: true},
  {f: T.question, x: 520, y: 1092, z: 1.27},
  {f: T.question + 54, x: 560, y: 1090, z: 1.3},
  // the empty trap: closer on "Tiap koin lo merah", closer on "kalau", into the hole as the bait lights on "lo mau beli"
  {f: T.tiap - 2, x: 560, y: 1090, z: 1.3},
  {f: T.tiap + 34, x: 600, y: 1180, z: 1.55, e: 'out'},
  {f: T.kalau - 2, x: 604, y: 1186, z: 1.58},
  {f: T.kalau + 34, x: 630, y: 1230, z: 1.95, e: 'out'},
  {f: T.lo3 - 2, x: 632, y: 1234, z: 1.98},
  {f: T.lo3 + 40, x: 645, y: 1258, z: 2.4, e: 'out'},
  {f: T.end + 60, x: 646, y: 1260, z: 2.44},
];

// ---------------------------------------------------------------------------------------------------------------
// The city that rises in the mirror (line pictograms, the same palette)

const BUILDINGS = Array.from({length: 15}, (_, i) => {
  const w = 110 + rnd(i + 200) * 90;
  const x = -330 + i * 120 + rnd(i + 210) * 30;
  const h = 220 + rnd(i + 220) * 420;
  return {x, w, h};
});
const City = ({m}: {m: number}) => {
  if (m <= 0.01) return null;
  return (
    <g transform={`translate(0 ${(1 - m) * 640})`} opacity={clamp01(m * 1.4)}>
      {[44, 120, 230].map((dy, i) => (
        <path key={`pv${i}`} d={`M -1200 ${GROUND_Y + dy} L 2400 ${GROUND_Y + dy}`} stroke={colors.muted} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeOpacity={0.28 - i * 0.06} />
      ))}
      {Array.from({length: 14}, (_, i) => (
        <path key={`pd${i}`} d={`M ${-260 + i * 120} ${GROUND_Y + 44} L ${-330 + i * 132} ${GROUND_Y + 120}`} stroke={colors.muted} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeOpacity={0.16} />
      ))}
      {BUILDINGS.map((b, i) => {
        const top = HORIZON_Y + 16 - b.h;
        const cols = Math.floor((b.w - 24) / 26);
        const rows = Math.floor((b.h - 40) / 38);
        return (
          <g key={i}>
            <rect x={b.x} y={top} width={b.w} height={b.h + 10} fill="#0B1730" stroke={colors.muted} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeOpacity={0.55} />
            {Array.from({length: cols * rows}, (_, k) => {
              const cx = k % cols;
              const ry = Math.floor(k / cols);
              const lit = rnd(i * 97 + k) > 0.72;
              return <rect key={k} x={b.x + 14 + cx * 26} y={top + 22 + ry * 38} width={12} height={18} fill={lit ? colors.light : '#13213C'} opacity={lit ? 0.55 : 0.8} />;
            })}
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The phone (the coconut, morphed): standing in the same spot, screen facing us

const PH = {c: [652, 1270] as P, w: 230, h: 300};
const SCR = {c: [652, 1262] as P, w: 194, h: 246};
const GRIP: P = [PH.c[0] - PH.w / 2 + 4, PH.c[1] - 6];

const PhoneScreen = ({f}: {f: number}) => {
  const x0 = SCR.c[0] - SCR.w / 2;
  const y0 = SCR.c[1] - SCR.h / 2;
  const buy = y0 + 70;
  const draw = ramp(f, T.rugi2 - 2, T.balik0 + 4, ease.inOut);
  const pts: P[] = Array.from({length: 13}, (_, i) => {
    const t = i / 12;
    return [x0 + 14 + t * (SCR.w - 30), buy + 6 + t * 120 + Math.sin(i * 1.9) * 9 * (i > 0 ? 1 : 0)];
  });
  const n = Math.max(1, Math.round(draw * 12));
  const shown = pts.slice(0, n + 1);
  const end = shown[shown.length - 1];
  const wait = ramp(f, T.balik0, T.balik0 + 10);
  return (
    <g>
      <rect x={x0} y={y0} width={SCR.w} height={SCR.h} rx={14} fill="#0A1222" />
      <path d={`M ${x0 + 10} ${buy} L ${x0 + SCR.w - 10} ${buy}`} stroke={LINE} strokeWidth={1.6} strokeDasharray="6 5" vectorEffect="non-scaling-stroke" opacity={0.8} />
      <text x={x0 + 12} y={buy - 9} fontFamily={fonts.body} fontWeight={600} fontSize={15} fill={LINE} opacity={0.85}>harga beli</text>
      {draw > 0 && <polyline points={shown.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')} fill="none" stroke={RED} strokeWidth={3.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />}
      {draw > 0 && <circle cx={end[0]} cy={end[1]} r={5} fill={RED} />}
      {wait > 0 && (
        <g opacity={wait}>
          <path d={`M ${end[0] - 4} ${end[1] - 12} L ${end[0] - 4} ${buy + 10}`} stroke={LINE} strokeWidth={2} strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
          <path d={`M ${end[0] - 12} ${buy + 20} L ${end[0] - 4} ${buy + 9} L ${end[0] + 4} ${buy + 20}`} fill="none" stroke={LINE} strokeWidth={2} vectorEffect="non-scaling-stroke" />
          <text x={end[0] - 20} y={(end[1] + buy) / 2 + 8} fontFamily={fonts.heading} fontWeight={800} fontSize={30} fill={LINE} textAnchor="end">?</text>
        </g>
      )}
      <text x={x0 + SCR.w - 12} y={y0 + SCR.h - 12} fontFamily={fonts.body} fontWeight={500} fontSize={13} fill={colors.muted} textAnchor="end">ilustrasi</text>
    </g>
  );
};

const PhoneMorph = ({m, f}: {m: number; f: number}) => {
  const w = mix(COCO.rx * 2, PH.w, m);
  const h = mix(COCO.ry * 2, PH.h, m);
  const cx = mix(COCO.c[0], PH.c[0], m);
  const cy = mix(COCO.c[1], PH.c[1], m);
  const r = mix(COCO.rx, 34, m);
  const ry = mix(COCO.ry, 34, m);
  const so = ramp(m, 0.55, 1, ease.out);
  return (
    <g>
      <ellipse cx={cx} cy={PH.c[1] + PH.h / 2 + 4} rx={w * 0.5} ry={14} fill="#000" opacity={0.35} />
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={r} ry={ry} fill={lerpColor(C.husk, '#0E1626', m)} {...outline} />
      {m < 0.4 && <Coconut id="coco-m" hole={1} glow={1} arm detail={1 - ramp(m, 0.02, 0.4)} />}
      {so > 0 && <g opacity={so}><PhoneScreen f={f} /></g>}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Hunter's hands in the close-up (S2)

// The cut: the knife's tip runs once round the hole (berlubang → kecil), levers, and the piece pops out.
const carveAt = (f: number) => ramp(f, T.berlubang, T.kecil + 6, ease.inOut);
const POP = T.kecil + 9;
const TH0 = -Math.PI / 2;
// The sack's fist stays put while it tips from upright (60°) to pouring (108°); its mouth then sits over the hole.
const SACK_UP = 66;
const SACK_POUR = 108;
const SACK_W: P = sub(add(HOLE, [-26, -70]), rotP(scl(SACK_MOUTH, HS), SACK_POUR));
const POUR = Array.from({length: 76}, (_, i) => ({s: T.segenggam + 6 + i * 0.58, j: [(rnd(i + 400) - 0.5) * 22, (rnd(i + 410) - 0.5) * 8] as P, to: [(rnd(i + 420) - 0.5) * 30, (rnd(i + 430) - 0.2) * 16] as P, a: rnd(i + 440) * 180}));

const TrapHands = ({f, drop}: {f: number; drop: number}) => {
  // A: an open hand lowers the coconut, fingers over its shoulder, lets go on landing and lifts away up right
  const away = ramp(f, T.kelapa + 4, T.kelapa + 14, ease.in);
  const shoulder: P = [COCO.c[0] + COCO.rx * 0.57, COCO.c[1] - COCO.ry * 0.82 - drop];
  const pressW = add(sub(shoulder, rotP([78 * HS, 0], 135)), [170 * away, -240 * away]);

  // B: the knife comes in from the right, cuts the circle, levers the piece out, leaves
  const kIn = ramp(f, T.berlubang - 10, T.berlubang - 1);
  const kOut = ramp(f, POP + 2, POP + 9, ease.in);
  const th = TH0 + carveAt(f) * Math.PI * 2;
  const dip = ramp(f, T.kecil + 5, T.kecil + 8) * (1 - ramp(f, POP - 1, POP + 2));
  const lift = ramp(f, POP - 1, POP + 4, ease.out);
  const tip = mixP(holeRim(th), HOLE, 0.45 * dip);
  const kAng = 180 + 9 * Math.sin(th) - 22 * lift;
  const knifeW = add(sub(tip, rotP(scl(KNIFE_TIP, HS), kAng)), [320 * (1 - kIn) + 360 * kOut, -40 * (1 - kIn) - 12 * lift - 50 * kOut]);

  // the piece that pops out, tumbling off to the left
  const pt = (f - POP) / 20;
  const spin = pt * 9;
  const piece = pt > 0 && pt < 1 ? (
    <g transform={`translate(${(HOLE[0] - 270 * pt).toFixed(1)} ${(HOLE[1] - 120 * pt + 340 * pt * pt).toFixed(1)}) rotate(${-28 + pt * 420})`}>
      <ellipse rx={COCO.rx * 0.27 * 1.3} ry={COCO.rx * 0.27 * 1.3 * 0.86 * Math.max(0.18, Math.abs(Math.cos(spin)))} fill={Math.cos(spin) > 0 ? C.husk : C.flesh} {...outline} />
    </g>
  ) : null;

  // C: the sack comes in from the upper left, tips, and pours its handful into the hole
  const sIn = ramp(f, T.segenggam - 9, T.segenggam + 1);
  const sOut = ramp(f, T.grab - 14, T.grab - 2, ease.in);
  const tilt = ramp(f, T.segenggam, T.segenggam + 10, ease.inOut);
  const pouring = ramp(f, T.segenggam + 4, T.segenggam + 8) * (1 - ramp(f, T.segenggam + 44, T.segenggam + 52));
  const sAng = mix(SACK_UP, SACK_POUR, tilt) - 26 * sOut + 2.5 * Math.sin(f * 0.9) * pouring;
  const sackW = add(SACK_W, [-300 * (1 - sIn) - 260 * sOut, -50 * (1 - sIn) - 90 * sOut]);
  const mouth = add(sackW, rotP(scl(SACK_MOUTH, HS), sAng));
  const rice = 1 - ramp(f, T.segenggam + 6, T.segenggam + 50);
  const grains = POUR.map((g, i) => {
    const t = (f - g.s) / 12;
    if (t < 0 || t > 1) return null;
    const from = add(mouth, g.j);
    const to = add(HOLE, g.to);
    return <Grain key={i} p={[mix(from[0], to[0], t), from[1] + (to[1] - from[1]) * t * t - Math.sin(t * Math.PI) * 6]} a={g.a + t * 160} s={1.05} />;
  });

  return (
    <g>
      {piece}
      {f < T.kelapa + 14 && <HunterHand from={add(pressW, [190, -190])} w={pressW} ang={135} pose="open" />}
      {f >= T.berlubang - 10 && f < POP + 10 && <HunterHand from={add(knifeW, [270, -60])} w={knifeW} ang={kAng} pose="fist" item={KnifeItem} />}
      {grains}
      {sIn > 0.01 && sOut < 0.99 && <HunterHand from={add(sackW, [10, -250])} w={sackW} ang={sAng} pose="fist" item={<SackItem rice={rice} />} />}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The fable world: everything that lives on the ground, driven by the frame

const SPILL: P[] = Array.from({length: 16}, (_, i) => [536 + rnd(i + 600) * 70, GROUND_Y - 3 - rnd(i + 610) * 10]);

export const FableWorld = ({f}: {f: number}) => {
  const m = MIRROR_M(f);
  const inTrap = win(f, T.trap, T.grab);
  // dawn: night through the grab, dawn while the hunter comes, night again for the mirror, dawn for the callback,
  // and back to night at the end so the last frame meets the first
  const dawn =
    f < T.hunter ? 0 : f < T.mirror ? mix(0.12, 0.62, ramp(f, T.hunter, T.twist)) : f < T.callback ? 0 : f < T.question ? 0.62 * ramp(f, T.callback + 8, T.callback + 40) : 0.62 * (1 - ramp(f, T.question + 20, T.tanya + 30, ease.inOut));

  // coconut state
  const drop = inTrap ? 160 * (1 - ramp(f, T.trap + 4, T.kelapa + 2, ease.inOut)) : 0;
  const hole = inTrap ? (f >= POP ? 1 : 0) : 1;
  const cut = inTrap ? carveAt(f) : 0;
  const glow = inTrap ? ramp(f, T.segenggam + 15, T.segenggam + 50, ease.inOut) : 1;

  // monkey state
  let monkey: ReactNode = null;
  let armIn = false;
  let coconutRot = 0;
  let coconutDx = 0;
  if (f < T.trap || win(f, T.mirror, T.study + 20) || win(f, T.callback, LEAP0) || win(f, T.hunter, T.digenggam0 + 6)) {
    // caught: pulling, with tugs on the words
    const tugs = f < T.trap ? [T.ketangkep - 1, T.lepas - 2] : [];
    let tg = tugs.reduce((acc, t) => acc + (f >= t && f < t + 20 ? Math.sin(((f - t) / 20) * Math.PI) : 0), 0);
    let face: 'strain' | 'panic' | 'calm' = 'strain';
    if (win(f, T.hunter, T.digenggam0 + 6)) {
      const frantic = ramp(f, T.monyetnya, T.monyetnya + 6) * (1 - ramp(f, T.tapi0 - 6, T.tapi0));
      tg = frantic * (0.5 + 0.5 * Math.sin((f - T.monyetnya) / 2.4));
      face = f >= T.panik ? 'panic' : 'strain';
    }
    coconutDx = -tg * 9;
    coconutRot = -tg * 5;
    const j = placeJ(lerpJ(MONKEY.pull, MONKEY.brace, tg), [360 - tg * 6, GROUND_Y], MS);
    armIn = true;
    monkey = <Monkey j={j} face={face} armInto={add(HOLE, [coconutDx + 14, 10])} />;
  } else if (win(f, T.grab, T.menggenggam + 9)) {
    // walks in, reaches into the hole
    const walk = ramp(f, T.grab, T.grab + 22, ease.out);
    const x = mix(-150, 360, walk);
    const bob = walk < 1 ? Math.abs(Math.sin(f * 0.62)) * 10 : 0;
    const j = placeJ(MONKEY.reach, [x, GROUND_Y - bob], MS);
    const reach = ramp(f, T.grab + 18, T.menggenggam, ease.inOut);
    const free = j.wN;
    const target = mixP(free, add(HOLE, [14, 10]), reach);
    armIn = reach >= 0.98;
    monkey = <Monkey j={j} face="look" armInto={target} handOut={!armIn} />;
  } else if (f >= LEAP0 && f < LEAP0 + 40) {
    // free: one hop up and away to the left
    const t = (f - LEAP0) / 36;
    const x = mix(340, -180, ease.in(Math.min(1, t)));
    const y = GROUND_Y - Math.sin(Math.min(1, t) * Math.PI) * 170;
    monkey = <Monkey j={placeJ(MONKEY.leap, [x, y], MS, -1)} flip={-1} face="relief" />;
  }
  const leftRock = f >= LEAP0 ? Math.sin((f - LEAP0) / 3) * 6 * Math.max(0, 1 - (f - LEAP0) / 24) : 0;

  // hunter at dawn
  const hunterOn = win(f, T.hunter, T.digenggam0 + 6);
  const hw = ramp(f, T.hunter, T.monyetnya + 30, ease.out);
  const hx = mix(1220, 930, hw);
  const hs = mix(0.78, 0.94, hw);

  const person = m > 0.01 && (
    <g opacity={ramp(m, 0.3, 0.62)}>
      <Person j={placeJ(PERSON.crouch, [356, GROUND_Y], 1.3)} s={1.3} draw={ramp(m, 0.3, 0.92)} armTo={GRIP} fist={1 + 0.2 * hit(f, T.digenggam1, 10)} />
    </g>
  );

  return (
    <g>
      <Sky dawn={dawn} id="f" />
      <City m={m} />
      <Forest sink={m} dawn={dawn} />
      <Ground />
      {hunterOn && (
        <g>
          <ellipse cx={hx - 140 * hs} cy={GROUND_Y - 78} rx={180 * hs} ry={12} fill="#000" opacity={0.35 * dawn} />
          <Hunter x={hx} y={GROUND_Y - 78} s={hs} ph={f * 0.32} walk={1 - ramp(f, T.monyetnya + 24, T.monyetnya + 34)} />
        </g>
      )}
      <Stake sink={m} />
      <Rope sink={m} />
      {m <= 0.01 ? (
        <g transform={`translate(${coconutDx} ${-drop}) rotate(${leftRock} ${COCO.c[0]} ${COCO.c[1] + COCO.ry})`}>
          <Coconut hole={hole} cut={cut} glow={glow * (1 + 4 * ramp(f, T.lo3, T.lo3 + 16))} arm={armIn} rot={coconutRot} />
        </g>
      ) : (
        <PhoneMorph m={m} f={f} />
      )}
      {/* the arm shows outside the coconut and inside the hole, never over the shell */}
      <defs>
        <clipPath id="armclip">
          <path clipRule="evenodd" d={`M -3000 -3000 H 5000 V 5000 H -3000 Z ${ellipsePath(COCO.c[0], COCO.c[1], COCO.rx + 1, COCO.ry + 1)} ${ellipsePath(HOLE[0], HOLE[1], COCO.rx * 0.27, COCO.rx * 0.27 * 0.86, -28)}`} transform={`translate(${coconutDx} 0) rotate(${coconutRot} ${COCO.c[0]} ${COCO.c[1]})`} />
        </clipPath>
      </defs>
      {m < 0.99 && <g opacity={1 - ramp(m, 0.02, 0.4)} clipPath={armIn && m <= 0.01 ? 'url(#armclip)' : undefined}>{monkey}</g>}
      {person}
      {inTrap && <TrapHands f={f} drop={drop} />}
      {f >= LEAP0 && SPILL.map((p, i) => <Grain key={i} p={p} a={rnd(i + 620) * 180} s={0.5} o={ramp(f, LEAP0, LEAP0 + 6)} />)}
      <Foreground sink={m} />
      {/* the study card hangs in the mirror's sky */}
      {win(f, T.study - 4, T.rugi2 + 20) && (
        <g
          opacity={ramp(f, T.study + 14, T.study + 22) * (1 - ramp(f, T.rugi2 - 6, T.rugi2 + 2))}
          transform={`translate(${CARD.c[0]} ${CARD.c[1]}) scale(${0.96 + 0.04 * ramp(f, T.study + 14, T.study + 24)}) translate(${-CARD.c[0]} ${-CARD.c[1]})`}
        >
          <StudyCard f={f} />
        </g>
      )}
      {win(f, T.bitcoin - 2, T.deeper + 9) && <BitcoinNote f={f} />}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// 8 the study card (in the sky above the city) and the Bitcoin note (above the phone)

const CARD = {c: [540, 380] as P, w: 860, h: 720};
const StudyCard = ({f}: {f: number}) => {
  const x0 = CARD.c[0] - CARD.w / 2;
  const y0 = CARD.c[1] - CARD.h / 2;
  const n = ramp(f, T.sepuluh0 - 2, T.sepuluh0 + 22, ease.out);
  const b1 = ramp(f, T.untung1, T.untung1 + 14);
  const b2 = ramp(f, T.satu0 - 4, T.satu0 + 10);
  const st = ramp(f, T.satu0 + 12, T.satu0 + 20, ease.out);
  const stS = st < 1 ? 1.5 - 0.5 * st : 1;
  const pulse = hit(f, T.rugi1, 12);
  const BW = 560;
  const ink = C.ink;
  return (
    <g>
      <rect x={x0} y={y0} width={CARD.w} height={CARD.h} rx={26} fill={C.card} stroke={LINE} strokeWidth={2.4} vectorEffect="non-scaling-stroke" />
      <text x={x0 + 50} y={y0 + 76} fontFamily={fonts.heading} fontWeight={700} fontSize={38} fill={ink}>Studi Odean (1998)</text>
      <text x={x0 + 50} y={y0 + 118} fontFamily={fonts.body} fontWeight={500} fontSize={28} fill="#5A6478">investor saham AS, 1987–1993</text>
      <g opacity={ramp(f, T.sepuluh0 - 2, T.sepuluh0 + 6)}>
        <text x={x0 + 46} y={y0 + 252} fontFamily={fonts.heading} fontWeight={800} fontSize={118} fill={ink} letterSpacing="-2">{Math.round(10000 * n).toLocaleString('id-ID')}</text>
        <text x={x0 + 52} y={y0 + 300} fontFamily={fonts.body} fontWeight={600} fontSize={34} fill={ink}>akun investor</text>
      </g>
      <path d={`M ${x0 + 50} ${y0 + 342} L ${x0 + CARD.w - 50} ${y0 + 342}`} stroke="#C9C0AE" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      <g opacity={ramp(f, T.untung1 - 4, T.untung1 + 4)}>
        <text x={x0 + 50} y={y0 + 404} fontFamily={fonts.body} fontWeight={600} fontSize={32} fill={ink}>saham untung yang dijual</text>
        <rect x={x0 + 50} y={y0 + 424} width={BW * b1} height={54} rx={8} fill={colors.blue} />
        <text x={x0 + 50 + BW * b1 + 16} y={y0 + 464} fontFamily={fonts.mono} fontWeight={700} fontSize={34} fill={ink} opacity={b1}>14,8%</text>
      </g>
      <g opacity={ramp(f, T.satu0 - 8, T.satu0)}>
        <text x={x0 + 50} y={y0 + 540} fontFamily={fonts.body} fontWeight={600} fontSize={32} fill={ink}>saham rugi yang dijual</text>
        <rect x={x0 + 50} y={y0 + 560} width={BW * (9.8 / 14.8) * b2} height={54} rx={8} fill={RED} stroke={ink} strokeWidth={pulse * 4} vectorEffect="non-scaling-stroke" />
        <text x={x0 + 50 + BW * (9.8 / 14.8) * b2 + 16} y={y0 + 600} fontFamily={fonts.mono} fontWeight={700} fontSize={34} fill={ink} opacity={b2}>9,8%</text>
      </g>
      {st > 0 && (
        <g transform={`translate(${x0 + 730} ${y0 + 600}) rotate(-8) scale(${stS})`} opacity={st}>
          <circle r={74} fill={colors.blue} stroke={LINE} strokeWidth={2.4} vectorEffect="non-scaling-stroke" />
          <text y={6} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={52} fill="#fff">1,5×</text>
          <text y={40} textAnchor="middle" fontFamily={fonts.body} fontWeight={600} fontSize={20} fill="#fff">lebih sering</text>
        </g>
      )}
    </g>
  );
};

const BitcoinNote = ({f}: {f: number}) => {
  const t = ramp(f, T.bitcoin, T.bitcoin + 10);
  const s = t < 1 ? 0.9 + 0.1 * t : 1;
  const c: P = [PH.c[0] + 10, 1052];
  return (
    <g transform={`translate(${c[0]} ${c[1]}) scale(${s})`} opacity={t}>
      <rect x={-170} y={-54} width={340} height={108} rx={18} fill={C.card} stroke={LINE} strokeWidth={2.4} vectorEffect="non-scaling-stroke" />
      <image href={staticFile('episodes/genggam-rugi/bitcoin-symbol.svg')} x={-152} y={-34} width={68} height={68} />
      <text x={-68} y={-10} fontFamily={fonts.body} fontWeight={600} fontSize={20} fill="#5A6478">Riset Bitcoin, 2023</text>
      <text x={-68} y={26} fontFamily={fonts.heading} fontWeight={800} fontSize={32} fill={C.ink}>polanya sama</text>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// X-RAY: the coconut cut open, the hand inside

const O: P = [540, 1010];
const R_OUT = 380;
const R_MID = 342;
const R_IN = 306;
const GAP_A = (-135 * Math.PI) / 180;
const HAND_S = 5.2;
const GAP_HALF = 52; // half the opening at the inner wall: an open palm (r 47) passes, a fist (r 60) can't
const GAP_H = Math.asin(GAP_HALF / R_IN);
const FIST_R = 11.5 * HAND_S;
const DIR = unit(GAP_A); // centre -> hole
const HX: P = add(O, scl(DIR, 344));
const JAM: P = add(O, scl(DIR, R_IN * Math.cos(GAP_H) - Math.sqrt(FIST_R * FIST_R - GAP_HALF * GAP_HALF)));
const IN0: P = add(O, scl(DIR, 250));
const REACH: P = [520, 1176];
const f1 = (n: number) => n.toFixed(1);
const ringPath = (r1: number, r2: number) => {
  const a0 = GAP_A + GAP_H;
  const a1 = GAP_A - GAP_H + 2 * Math.PI;
  const p = (a: number, r: number) => `${f1(O[0] + Math.cos(a) * r)} ${f1(O[1] + Math.sin(a) * r)}`;
  return `M ${p(a0, r1)} A ${r1} ${r1} 0 1 1 ${p(a1, r1)} L ${p(a1, r2)} A ${r2} ${r2} 0 1 0 ${p(a0, r2)} Z`;
};
const PILE = Array.from({length: 90}, (_, i) => {
  const u = rnd(i + 700) * 2 - 1;
  const x = 556 + u * 178;
  const base = O[1] + Math.sqrt(Math.max(0, R_IN * R_IN - (x - O[0]) ** 2)) - 10;
  const h = (1 - u * u) * 62 * Math.sqrt(rnd(i + 710));
  return {p: [x, base - h] as P, a: rnd(i + 720) * 180};
});

// the husk's fibres in the cut face, and the hairs on its outer edge (none across the hole)
const offGap = (a: number, k: number) => Math.abs(Math.atan2(Math.sin(a - GAP_A), Math.cos(a - GAP_A))) > GAP_H * k;
const HUSK = Array.from({length: 190}, (_, i) => ({a: rnd(i + 900) * Math.PI * 2, r: R_MID + 9 + rnd(i + 910) * (R_OUT - R_MID - 15), l: 9 + rnd(i + 920) * 15, t: (rnd(i + 930) - 0.5) * 0.9, dark: rnd(i + 940) > 0.5})).filter((b) => offGap(b.a, 1.25));
const HUSK_HAIR = Array.from({length: 84}, (_, i) => ({a: (i / 84) * Math.PI * 2 + (rnd(i + 950) - 0.5) * 0.05, l: 7 + rnd(i + 960) * 13, t: (rnd(i + 970) - 0.5) * 0.06})).filter((b) => offGap(b.a, 1.6));
const polar = (a: number, r: number): string => `${f1(O[0] + Math.cos(a) * r)} ${f1(O[1] + Math.sin(a) * r)}`;
const XHusk = () => (
  <g>
    <defs>
      <clipPath id="xhusk">
        <path d={ringPath(R_OUT, R_MID)} />
      </clipPath>
    </defs>
    <path d={ringPath(R_OUT, R_MID)} fill={C.husk} />
    <g clipPath="url(#xhusk)">
      {HUSK.map((b, i) => {
        const tan = b.a + Math.PI / 2 + b.t;
        const p0: P = [O[0] + Math.cos(b.a) * b.r, O[1] + Math.sin(b.a) * b.r];
        const p1: P = [p0[0] + Math.cos(tan) * b.l, p0[1] + Math.sin(tan) * b.l];
        return <path key={i} d={`M ${f1(p0[0])} ${f1(p0[1])} L ${f1(p1[0])} ${f1(p1[1])}`} stroke={b.dark ? C.fibreD : C.fibreL} strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeLinecap="round" opacity={0.75} />;
      })}
    </g>
    {HUSK_HAIR.map((b, i) => (
      <path key={i} d={`M ${polar(b.a, R_OUT - 3)} L ${polar(b.a + b.t, R_OUT + b.l)}`} stroke={C.huskL} strokeWidth={2.2} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    ))}
    <path d={ringPath(R_OUT, R_MID)} fill="none" {...outline} />
    <path d={ringPath(R_MID + 2, R_MID - 7)} fill={C.shell} {...outline} />
    <path d={ringPath(R_MID - 7, R_IN)} fill={C.flesh} {...outline} />
    <path d={ringPath(R_IN + 12, R_IN + 9)} fill="#DCCFB5" />
  </g>
);

type XState = {palm: P; fist: number; shellO: number; pileO: number; upperO: number; flash: number; ring: number; squeeze: number; spill: number; armO: number; dy: number};
const xState = (f: number): XState => {
  const s: XState = {palm: JAM, fist: 1, shellO: 1, pileO: 1, upperO: 1, flash: 0, ring: 0, squeeze: 0, spill: 0, armO: 1, dy: 0};
  const back = norm(sub(O, HX)); // inward
  if (f < XR1[1]) {
    const reach = ramp(f, T.menggenggam, T.berasnya0 - 2, ease.out);
    let p = mixP(IN0, REACH, reach);
    p = add(p, [0, -22 * ramp(f, T.berasnya0 + 4, T.berasnya0 + 14)]);
    const pull = ramp(f, T.kepalannya, T.muat, ease.inOut);
    p = mixP(p, JAM, pull);
    const hits = [T.muat, T.keluar + 7, T.keluar + 17, T.keluar + 26];
    const recoil = hits.reduce((a, t) => a + hit(f, t, 6) * 14, 0);
    s.palm = add(p, scl(back, recoil));
    s.fist = ramp(f, T.berasnya0, T.berasnya0 + 8);
    s.flash = hits.reduce((a, t) => Math.max(a, hit(f, t, 9)), 0);
  } else if (f < XR2[1]) {
    const hits = [T.digenggam0 + 4, T.digenggam0 + 15];
    s.palm = add(JAM, scl(back, hits.reduce((a, t) => a + hit(f, t, 6) * 12, 0)));
    s.flash = hits.reduce((a, t) => Math.max(a, hit(f, t, 9)), 0);
    s.squeeze = hit(f, T.digenggam0 - 1, 14) + 0.9 * hit(f, T.loss + 10, 16); // the grip tightens as its name lands
    s.shellO = 1 - 0.65 * ramp(f, T.kelapanya0, T.kelapanya0 + 8) - 0.35 * ramp(f, T.name, T.name + 20);
    s.pileO = 1 - ramp(f, T.name, T.name + 20);
    s.upperO = 1 - ramp(f, T.name, T.name + 20);
    s.ring = ramp(f, T.genggamannya, T.genggamannya + 10) * (1 - ramp(f, T.name + 10, T.name + 24));
    s.armO = 1 - ramp(f, T.rugi0 - 12, T.rugi0 - 1, ease.in);
    s.dy = 80 * ramp(f, T.rugi0 - 12, T.rugi0, ease.in);
  } else {
    const open = ramp(f, T.buka, T.buka + 8);
    s.fist = 1 - open;
    s.spill = ramp(f, T.buka + 2, T.buka + 20);
    const out = ramp(f, T.tangannya - 2, T.tangannya + 14, ease.in);
    s.palm = mixP(JAM, add(HX, scl(norm(sub(HX, O)), 300)), out);
  }
  return s;
};

const XRayWorld = ({f}: {f: number}) => {
  const s = xState(f);
  const ang = GAP_A + Math.PI; // fingers point inward
  const w = sub(s.palm, scl(unit(ang), 9 * HAND_S));
  // Inside, the forearm pivots on the hole; once the hand is out, the arm simply trails outward.
  const inside = len(sub(w, O)) < 344;
  const out = inside ? norm(sub(HX, w)) : DIR;
  const e = inside ? add(HX, scl(out, 230)) : add(w, scl(DIR, 230));
  const sh = add(e, scl(rotP(out, 18), 420));
  const fistScale = 1 + 0.07 * s.squeeze;
  const spillGrains = s.spill > 0 ? Array.from({length: 14}, (_, i) => {
    const t = clamp01(s.spill * 1.4 - i * 0.03);
    const from = add(s.palm, [(rnd(i + 800) - 0.5) * 50, (rnd(i + 810) - 0.5) * 40]);
    const to: P = [480 + rnd(i + 820) * 160, 1262 - rnd(i + 830) * 30];
    return <Grain key={i} p={[mix(from[0], to[0], t), mix(from[1], to[1], t * t)]} a={rnd(i) * 180} s={HAND_S * 0.5} />;
  }) : null;
  const inFist = s.fist > 0.6 ? [0, 1, 2, 3].map((i) => {
    const a = ang + (i - 1.5) * 0.55;
    return <Grain key={i} p={add(s.palm, scl(unit(a), 44 * HAND_S * 0.24 + 14))} a={(a * 180) / Math.PI} s={HAND_S * 0.42} />;
  }) : null;
  return (
    <g>
      <rect x={-2000} y={-2000} width={5000} height={6000} fill={C.night0} />
      <defs>
        <radialGradient id="xglow">
          <stop offset="0" stopColor={C.rice} stopOpacity={0.32} />
          <stop offset="1" stopColor={C.rice} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={O[0]} cy={O[1]} r={R_IN} fill={C.cavity} opacity={s.shellO > 0.05 ? 1 : 0} />
      <g opacity={s.pileO}>
        <ellipse cx={560} cy={1240} rx={260} ry={130} fill="url(#xglow)" />
        {PILE.map((g, i) => <Grain key={i} p={g.p} a={g.a} s={HAND_S * 0.5} />)}
      </g>
      <g opacity={s.shellO}>
        <XHusk />
      </g>
      {spillGrains}
      <g opacity={s.armO} transform={`translate(0 ${s.dy})`}>
        <g opacity={s.upperO}>
          <path d={taperPath(sh, 40, e, 32)} fill={C.fur} {...outline} />
        </g>
        <path d={taperPath(e, 32, w, 26)} fill={C.fur} {...outline} />
        <g transform={`translate(${s.palm[0]} ${s.palm[1]}) scale(${fistScale}) translate(${-s.palm[0]} ${-s.palm[1]})`}>
          <Hand w={w} ang={ang} fist={s.fist} s={HAND_S} />
          {inFist}
        </g>
        {s.ring > 0 && <circle cx={s.palm[0]} cy={s.palm[1]} r={100 + (1 - s.ring) * 30} fill="none" stroke={BLUE} strokeWidth={5} vectorEffect="non-scaling-stroke" opacity={s.ring} />}
      </g>
      {s.flash > 0 &&
        [GAP_A + GAP_H * 1.1, GAP_A - GAP_H * 1.1].map((a, i) => (
          <circle key={i} cx={O[0] + Math.cos(a) * R_IN} cy={O[1] + Math.sin(a) * R_IN} r={18 + (1 - s.flash) * 26} fill="none" stroke={RED} strokeWidth={6} vectorEffect="non-scaling-stroke" opacity={s.flash} />
        ))}
    </g>
  );
};

const XR_CAM: CK[] = [
  {f: XR1[0], x: 410, y: 890, z: 1.9},
  {f: T.menggenggam + 15, x: 470, y: 990, z: 1.3},
  {f: T.kepalannya, x: 480, y: 994, z: 1.28},
  {f: T.muat - 2, x: 420, y: 930, z: 1.46},
  {f: XR1[1] - 1, x: 410, y: 905, z: 1.56},
  {f: XR2[0], x: 390, y: 870, z: 2.1, cut: true},
  {f: T.digenggam0 + 14, x: 430, y: 920, z: 1.55},
  {f: T.kelapanya0 - 6, x: 440, y: 905, z: 1.4},
  {f: T.kelapanya0 + 8, x: 480, y: 845, z: 1.0},
  {f: T.genggamannya - 4, x: 475, y: 850, z: 1.04},
  {f: T.genggamannya + 12, x: 390, y: 720, z: 1.7},
  {f: T.name, x: 386, y: 716, z: 1.76},
  {f: T.name + 28, x: JAM[0], y: JAM[1] - 127, z: 1.5},
  {f: T.rugi0, x: JAM[0], y: JAM[1] - 122, z: 1.64},
  {f: T.mirror, x: JAM[0], y: JAM[1] - 120, z: 1.66},
  {f: XR3[0], x: 400, y: 880, z: 1.9, cut: true},
  {f: T.buka, x: 440, y: 935, z: 1.45},
  {f: XR3[1], x: 370, y: 850, z: 1.62},
];

// ---------------------------------------------------------------------------------------------------------------
// 6 the name: a tag line from the fist, LOSS AVERSION, then the two bars

const NameCard = ({f}: {f: number}) => {
  const tag = ramp(f, T.name + 30, T.loss - 2, ease.inOut);
  const tagO = 1 - ramp(f, T.rugi0 - 4, T.rugi0 + 6);
  const bars = ramp(f, T.rugi0, T.rugi0 + 10);
  const red = ramp(f, T.rugi0 + 2, T.rugi0 + 14) * 0.5 + ramp(f, T.dua, T.dua + 14, ease.inOut) * 0.5;
  const blue = ramp(f, T.untung0, T.untung0 + 26);
  const U = 330;
  const x0 = 130;
  const two = ramp(f, T.dua + 8, T.dua + 18);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {tag > 0 && tagO > 0 && (
        <g opacity={tagO}>
          <path d={`M 540 1052 L 540 ${mix(1052, 770, tag)}`} stroke={LINE} strokeWidth={2.4} strokeDasharray="8 8" />
          <circle cx={540} cy={1052} r={7} fill={LINE} />
        </g>
      )}
      {bars > 0 && (
        <g opacity={bars} transform={`translate(0 ${(1 - bars) * 30})`}>
          <text x={x0} y={960} fontFamily={fonts.body} fontWeight={600} fontSize={32} fill={colors.muted}>Riset Tversky &amp; Kahneman (1992)</text>
          <text x={x0} y={1060} fontFamily={fonts.heading} fontWeight={700} fontSize={44} fill={colors.text}>sakitnya rugi</text>
          <rect x={x0} y={1086} width={Math.max(4, U * 2 * red)} height={96} rx={12} fill={RED} />
          <text x={x0 + U * 2 * red + 24} y={1154} fontFamily={fonts.heading} fontWeight={800} fontSize={62} fill={colors.text} opacity={two}>≈2×</text>
          <g opacity={ramp(f, T.untung0 - 4, T.untung0 + 4)}>
            <text x={x0} y={1276} fontFamily={fonts.heading} fontWeight={700} fontSize={44} fill={colors.text}>senangnya untung</text>
            <text x={x0} y={1318} fontFamily={fonts.body} fontWeight={500} fontSize={30} fill={colors.muted}>dengan jumlah yang sama</text>
            <rect x={x0} y={1342} width={Math.max(4, U * blue)} height={96} rx={12} fill={colors.blue} />
            <text x={x0 + U * blue + 24} y={1410} fontFamily={fonts.heading} fontWeight={800} fontSize={62} fill={colors.text} opacity={blue}>1×</text>
          </g>
        </g>
      )}
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// 9 the well: 100 coins hanging from their peak, the −90% line, then one coin climbing ×10

const TOP = 664;
const DEPTH = 800;
const BX0 = 300;
const BX1 = 990;
const coins = [...data.coins].sort((a, b) => b.dd - a.dd);
const yOf = (dd: number) => TOP + (-dd / 100) * DEPTH;
const COL = {x: 560, w: 200};

const WellWorld = ({f}: {f: number}) => {
  const frame = ramp(f, T.deeper + 2, T.deeper + 16);
  const dig = mix(0.28, 1, ramp(f, T.kelapanya1, T.dalam + 10, ease.inOut));
  const wellH = DEPTH * dig;
  const line90 = ramp(f, T.minus0, T.minus0 + 10, ease.out);
  const red = ramp(f, T.sembilan0, T.sembilan0 + 2);
  const peak = hit(f, T.puncak, 18);
  const dim = ramp(f, T.minus1 - 2, T.minus1 + 10);
  const col = ramp(f, T.minus1, T.minus1 + 10);
  const steps = f < T.butuh ? 1 : Math.min(10, 1 + Math.floor(((f - T.butuh) / Math.max(1, T.lipat - T.butuh)) * 9.999));
  const top = ramp(f, T.balik1, T.balik1 + 10);
  const bw = (BX1 - BX0) / coins.length;
  const blockH = DEPTH / 10;
  return (
    <g>
      <rect x={-2000} y={-2000} width={5000} height={6000} fill={C.night0} />
      <g opacity={frame}>
        <rect x={BX0 - 16} y={TOP - 10} width={BX1 - BX0 + 32} height={wellH + 26} rx={30} fill="#0A1426" stroke={LINE} strokeWidth={2} strokeOpacity={0.45} vectorEffect="non-scaling-stroke" />
        <path d={`M ${BX0 - 16} ${TOP} L ${BX1 + 16} ${TOP}`} stroke={LINE} strokeWidth={2.6 + peak * 3} vectorEffect="non-scaling-stroke" />
        <text x={BX0 - 30} y={TOP + 12} textAnchor="end" fontFamily={fonts.heading} fontWeight={700} fontSize={30} fill={colors.text} opacity={1 - ramp(f, T.balik1, T.balik1 + 8)}>puncak</text>
        <text x={BX0 - 30} y={TOP + 12} textAnchor="end" fontFamily={fonts.heading} fontWeight={800} fontSize={30} fill={BLUE} opacity={ramp(f, T.balik1, T.balik1 + 8)}>balik modal</text>
        <g opacity={ramp(dig, 0.5, 0.6)}>
          <path d={`M ${BX0 - 16} ${yOf(-50)} L ${BX1 + 16} ${yOf(-50)}`} stroke={LINE} strokeWidth={1.4} strokeDasharray="6 8" strokeOpacity={0.4} vectorEffect="non-scaling-stroke" />
          <text x={BX0 - 30} y={yOf(-50) + 11} textAnchor="end" fontFamily={fonts.mono} fontWeight={600} fontSize={28} fill={colors.muted}>−50%</text>
        </g>
        <text x={540} y={TOP + wellH + 66} textAnchor="middle" fontFamily={fonts.body} fontWeight={500} fontSize={26} fill={colors.muted}>jarak dari harga puncak, data CoinGecko 11 Des 2026</text>
      </g>
      <g opacity={1 - dim * 0.88}>
        {coins.map((c, i) => {
          const deepHalf = i >= 53;
          const s = deepHalf ? T.separuh + (i - 53) * 0.15 : T.dalam + 10 + i * 0.35;
          const g = ramp(f, s, s + (deepHalf ? 7 : 10), ease.out);
          if (g <= 0) return null;
          const deep = c.dd < -90;
          const fill = deep ? lerpColor('#A8BDD8', RED, red) : '#A8BDD8';
          return <rect key={i} x={BX0 + i * bw + 0.6} y={TOP} width={bw - 1.4} height={Math.max(1, (yOf(c.dd) - TOP) * g)} fill={fill} opacity={deep ? mix(0.75, 1, red) : 0.7} />;
        })}
      </g>
      {line90 > 0 && (
        <g>
          <path d={`M ${BX0 - 16} ${yOf(-90)} L ${mix(BX0 - 16, BX1 + 16, line90)} ${yOf(-90)}`} stroke={RED} strokeWidth={3} vectorEffect="non-scaling-stroke" />
          <text x={BX0 - 30} y={yOf(-90) + 11} textAnchor="end" fontFamily={fonts.mono} fontWeight={700} fontSize={28} fill={RED} opacity={line90}>−90%</text>
        </g>
      )}
      {col > 0 && (
        <g opacity={col}>
          <rect x={COL.x} y={TOP} width={COL.w} height={DEPTH} rx={6} fill="#0A1426" stroke={LINE} strokeWidth={2.4} strokeDasharray="10 8" vectorEffect="non-scaling-stroke" />
          <text x={COL.x + COL.w / 2} y={TOP + 44} textAnchor="middle" fontFamily={fonts.body} fontWeight={600} fontSize={26} fill={colors.muted} opacity={1 - top}>harga puncak</text>
          {Array.from({length: steps}, (_, k) => {
            const y = TOP + DEPTH - (k + 1) * blockH;
            const arrive = k === 0 ? 1 : ramp(f, T.butuh + ((k - 1) / 9) * (T.lipat - T.butuh), T.butuh + ((k - 1) / 9) * (T.lipat - T.butuh) + 5);
            return <rect key={k} x={COL.x + 4} y={y + 2 - (1 - arrive) * 30} width={COL.w - 8} height={blockH - 4} rx={6} fill={k === 0 ? colors.blue : BLUE} opacity={k === 0 ? 1 : 0.55 + 0.45 * arrive} stroke={LINE} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />;
          })}
          <text x={COL.x + COL.w / 2} y={TOP + DEPTH - blockH / 2 + 10} textAnchor="middle" fontFamily={fonts.body} fontWeight={700} fontSize={28} fill="#fff">sisa 10%</text>
        </g>
      )}
    </g>
  );
};
const WELL_CAM: CK[] = [
  // the well's rim stays below the headline zone (screen y ≥ ~630) whenever a headline is up
  {f: T.deeper, x: 560, y: 985, z: 1.16},
  {f: T.separuh, x: 552, y: 965, z: 1.07},
  {f: T.minus1, x: 548, y: 990, z: 1.0},
  {f: T.butuh, x: 600, y: 975, z: 1.06},
  {f: T.callback, x: 590, y: 980, z: 1.04},
];

// ---------------------------------------------------------------------------------------------------------------

export const Film = () => {
  const f = useCurrentFrame();
  const xr = win(f, XR1[0], XR1[1]) || win(f, XR2[0], XR2[1]) || win(f, XR3[0], XR3[1]);
  const xrIn = win(f, XR1[0], XR1[0] + 6) ? ramp(f, XR1[0], XR1[0] + 5) : win(f, XR2[0], XR2[0] + 6) ? ramp(f, XR2[0], XR2[0] + 5) : win(f, XR3[0], XR3[0] + 6) ? ramp(f, XR3[0], XR3[0] + 5) : 1;
  const wellOn = win(f, T.deeper + 1, T.callback + 10);
  const wellO = f < T.callback ? ramp(f, T.deeper + 1, T.deeper + 7) : 1 - ramp(f, T.callback, T.callback + 8, ease.out);
  // the tugs in the hook, and the thud of the coconut landing on "kelapa"
  const shakeF = f < T.trap ? (hit(f, T.ketangkep - 1, 10) + hit(f, T.lepas - 2, 10)) * 3 : win(f, T.trap, T.grab) ? hit(f, T.kelapa + 2, 10) * 6 : 0;
  const shakeX = xr ? [T.muat, T.keluar + 7, T.keluar + 17, T.keluar + 26, T.digenggam0 + 4, T.digenggam0 + 15].reduce((a, t) => a + hit(f, t, 8) * 5, 0) : 0;
  const wellScale = f < T.callback ? 1.12 - 0.12 * ramp(f, T.deeper + 1, T.deeper + 12) : 1 - 0.5 * ramp(f, T.callback, T.callback + 8, ease.out);

  return (
    <AbsoluteFill style={{backgroundColor: C.night0}}>
      {fableVisible(f) && (
        <World keys={FABLE_CAM} f={f} shake={shakeF} id="fable">
          <FableWorld f={f} />
        </World>
      )}
      {xr && (
        <World keys={XR_CAM} f={f} shake={shakeX} opacity={xrIn} id="xray">
          <XRayWorld f={f} />
        </World>
      )}
      {win(f, T.name, T.mirror) && <NameCard f={f} />}
      {wellOn && (
        <div style={{position: 'absolute', inset: 0, opacity: wellO, transform: `scale(${wellScale})`, transformOrigin: '50% 50%'}}>
          <World keys={WELL_CAM} f={f} id="well">
            <WellWorld f={f} />
          </World>
        </div>
      )}

      {/* 1 hook */}
      <Head f={f} a={-7} b={T.ngiket0 + 6} top={474}>
        <div style={hookType()}>MONYET INI</div>
        <div style={hookType()}>
          KETANGKEP <span style={{color: BLUE}}>SENDIRI</span>
        </div>
      </Head>
      {/* 5 twist */}
      <Head f={f} a={T.kelapanya0 - 2} b={T.name + 8} top={474}>
        <div style={lineType()}>Bukan kelapanya.</div>
        <Later f={f} at={T.genggamannya - 2}>
          <div style={lineType(BLUE)}>Tapi genggamannya.</div>
        </Later>
      </Head>
      {/* 6 the name */}
      <Head f={f} a={T.loss - 2} b={T.mirror} top={560}>
        <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 92, color: colors.text, letterSpacing: '0.04em', textShadow: shadow}}>LOSS AVERSION</div>
        <div style={subType}>rugi terasa lebih berat dari untung</div>
      </Head>
      {/* 9 the well: the count, then the climb */}
      <Head f={f} a={T.sembilan0 + 4} b={T.minus1 + 2} top={452}>
        <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 92, color: colors.text, lineHeight: 1, textShadow: shadow}}>
          <span style={{color: RED}}>{Math.round(47 * ramp(f, T.sembilan0 + 4, T.sembilan0 + 26))}</span>
          <span style={{fontSize: 52}}> dari 100 koin top</span>
        </div>
        <div style={{...subType, marginTop: 6, fontSize: 32}}>masih minus lebih dari 90%</div>
      </Head>
      <Head f={f} a={T.minus1 + 2} b={T.callback} top={452}>
        <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 92, color: colors.text, lineHeight: 1, textShadow: shadow}}>
          <span style={{color: BLUE}}>×{f < T.butuh ? 1 : Math.min(10, 1 + Math.floor(((f - T.butuh) / Math.max(1, T.lipat - T.butuh)) * 9.999))}</span>
          <span style={{fontSize: 52}}> buat balik modal</span>
        </div>
        <div style={{...subType, marginTop: 6, fontSize: 32}}>contoh: koin yang minus 90%</div>
      </Head>
      {/* 11 the question */}
      <Head f={f} a={T.question + 2} b={T.tanya - 2} top={500}>
        <div style={lineType()}>Ini bukan soal</div>
        <div style={lineType()}>jual atau tahan.</div>
      </Head>
      <Head f={f} a={T.kalau - 2} b={T.end + 200} top={486}>
        <div style={{...lineType(), fontSize: 60}}>Kalau hari ini belum punya,</div>
        <Later f={f} at={T.lo3 - 2}>
          <div style={{...lineType(), fontSize: 60, marginTop: 8}}>
            mau <span style={{color: BLUE}}>beli</span> di harga ini?
          </div>
        </Later>
      </Head>
    </AbsoluteFill>
  );
};
