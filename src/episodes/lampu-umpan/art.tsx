/**
 * lampu-umpan drawings: a flat deep-sea fable in the pilot's look (flat fills, one thin light outline that keeps its
 * width at any zoom). The only saturated colour in the fable is the lure's light (electric blue): the bait, as the
 * rice was in genggam-rugi. Red only marks a loss or a jam.
 *
 * The anglerfish is drawn from the real animal (Wikipedia "Anglerfish"; UTMSI "Bright Lure"): a round dark body,
 * a huge underslung mouth with long needle teeth that slant inward, a small eye, and a rod (a modified fin ray)
 * that grows from the head and hangs a glowing bulb (the esca) in front of the mouth.
 */
import type {ReactNode} from 'react';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {add, clamp01, LINE, mix, type P, ribbon, rnd, SW, sub} from '../genggam-rugi/art';

export {add, clamp01, LINE, mix, mixP, type P, rnd, sub, SW, taper, outline, lerpColor, Label, PERSON, Person, type Joints} from '../genggam-rugi/art';

export const D = {
  sea0: '#010309', sea1: '#030A18', sea2: '#071630',
  rockFar: '#06101F', rockMid: '#081325', rockNear: '#0A1629',
  skin: '#1E1713', skinD: '#120D0A', skinL: '#3A2C22', fin: '#2B211A', finD: '#1A130F',
  mouth: '#24070F', mouthD: '#0D0306', tooth: '#EEF2F7', toothD: '#B9C4D2',
  eye: '#C9D6E6', pupil: '#05070C',
  rod: '#4A392C', rodL: '#6B5443',
  glow: colors.electric, glowHi: colors.light, core: '#EAF6FF',
  prey: '#B7C6D9', preyD: '#6F819B', preyBelly: '#E1E9F2',
  red: colors.negative, blue: colors.electric,
  card: '#EDE6D6', ink: '#101828',
} as const;

const f1 = (n: number) => n.toFixed(1);
const pt = (p: P) => `${f1(p[0])} ${f1(p[1])}`;
const rot = (p: P, about: P, deg: number): P => {
  const a = (deg * Math.PI) / 180;
  const x = p[0] - about[0];
  const y = p[1] - about[1];
  return [about[0] + x * Math.cos(a) - y * Math.sin(a), about[1] + x * Math.sin(a) + y * Math.cos(a)];
};
const nrm = (v: P): P => {
  const l = Math.max(0.0001, Math.hypot(v[0], v[1]));
  return [v[0] / l, v[1] / l];
};
const q = (a: P, c: P, b: P, t: number): P => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
const qd = (a: P, c: P, b: P, t: number): P => [2 * (1 - t) * (c[0] - a[0]) + 2 * t * (b[0] - c[0]), 2 * (1 - t) * (c[1] - a[1]) + 2 * t * (b[1] - c[1])];

/** Catmull-Rom through pts as cubic segments ("C ..."), starting from pts[0] (no M). */
const spline = (pts: P[]) => {
  let d = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return d;
};

// ---------------------------------------------------------------------------------------------------------------
// THE ANGLERFISH (local units, facing right; the jaw hinge H is the pivot of the lower jaw)

export const HINGE: P = [-12, 30];
const SNOUT: P = [232, -78]; // upper jaw tip
const UP_C: P = [116, -14]; // upper lip control
const CHIN: P = [268, -58]; // lower jaw tip (closed): the underbite reaches past the snout
const LO_C: P = [118, 10]; // lower lip control (closed)
const JAW_UNDER: P[] = [[278, -20], [240, 66], [130, 150]]; // chin to the back of the jaw (closed)
const BACK: P[] = [[226, -136], [176, -186], [96, -212], [-24, -218], [-140, -196], [-236, -140], [-310, -64]]; // snout up over the back to the tail
const BELLY: P[] = [[-312, 34], [-250, 118], [-150, 182], [-30, 204]]; // tail to the throat
export const ROD_BASE: P = [204, -164];
export const EYE: P = [150, -122];
export const STOMACH = {c: [-60, 52] as P, rx: 118, ry: 86};
export const GAPE_DEG = 40;

export const ROD_TIP: P = [374, -86];
export const ROD_C: P = [330, -318];
/** Where the bulb hangs (local units) for a sway angle in degrees. */
export const escaLocal = (sway = 0): P => rot([ROD_TIP[0], ROD_TIP[1] + 44], ROD_TIP, sway);
/** Points along the rod from its base to its tip (local units). */
export const rodPoints = (n = 12): P[] => Array.from({length: n + 1}, (_, i) => q(ROD_BASE, ROD_C, ROD_TIP, i / n));
const rodPath = (sway: number) => ({tip: ROD_TIP, c: ROD_C, bulb: escaLocal(sway)});

export type FishLook = {
  /** 0 closed, 1 wide open. */
  gape?: number;
  /** Bulb sway in degrees. */
  sway?: number;
  /** Lure brightness: 0 dark, 1 normal, up to ~2 for a flare. */
  glow?: number;
  /** 0 solid, 1 x-ray (see-through body, bright teeth, the stomach outline). */
  xray?: number;
  /** Teeth slant: 0 upright, 1 slanted inward (the real fish). */
  slant?: number;
  /** Tail swing phase (radians). */
  tail?: number;
  /** 0..1: a light travelling from the bulb down the rod into the head (the twist). */
  rodLight?: number;
  /** 0..1 dims the body (the mirror world keeps the fish as a dark presence). */
  dim?: number;
  /** Hide the bulb (the mirror draws a phone there instead). */
  noBulb?: boolean;
  /** Draw the stomach pool (the mirror's scheme money). */
  pool?: ReactNode;
  /** 0..1 lights the outline in blue (the twist: the light is part of the predator). */
  edge?: number;
  id: string;
};

/** The anglerfish at local origin; wrap it in a transform to place it. */
export const Anglerfish = ({gape = 0, sway = 0, glow = 1, xray = 0, slant = 1, tail = 0, rodLight = 0, dim = 0, noBulb = false, pool, edge = 0, id}: FishLook) => {
  const a = GAPE_DEG * clamp01(gape);
  const R = (p: P) => rot(p, HINGE, a);
  const chin = R(CHIN);
  const loC = R(LO_C);
  const under = JAW_UNDER.map(R);
  // silhouette: snout -> over the back -> tail -> belly -> jaw underside -> chin -> lower lip -> hinge -> upper lip -> snout
  const outer = [SNOUT, ...BACK, ...BELLY, ...under.slice().reverse(), chin];
  const body = `M ${pt(SNOUT)}${spline(outer)} Q ${pt(loC)} ${pt(HINGE)} Q ${pt(UP_C)} ${pt(SNOUT)} Z`;
  const mouth = `M ${pt(HINGE)} Q ${pt(UP_C)} ${pt(SNOUT)} L ${pt(chin)} Q ${pt(loC)} ${pt(HINGE)} Z`;
  const rod = rodPath(sway);
  const bulb = rod.bulb;
  const g = Math.max(0, glow);
  const solid = 1 - clamp01(xray);
  const fillO = mix(1, 0.1, clamp01(xray)) * mix(1, 0.75, clamp01(dim));
  const st = {stroke: LINE, strokeWidth: SW, vectorEffect: 'non-scaling-stroke' as const, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  const lineO = mix(0.85, 0.5, clamp01(dim)) + 0.15 * clamp01(xray);

  // teeth: along the lips, longest at the front; they slant back toward the throat (inward)
  const tooth = (base: P, dir: P, l: number, w: number, k: string) => {
    const side: P = [-dir[1], dir[0]];
    const tip = add(base, [dir[0] * l, dir[1] * l]);
    const bend = add(base, [dir[0] * l * 0.55 + side[0] * l * 0.08, dir[1] * l * 0.55 + side[1] * l * 0.08]);
    const b1 = add(base, [side[0] * w, side[1] * w]);
    const b2 = add(base, [-side[0] * w, -side[1] * w]);
    return <path key={k} d={`M ${pt(b1)} Q ${pt(add(bend, [side[0] * w * 0.5, side[1] * w * 0.5]))} ${pt(tip)} Q ${pt(add(bend, [-side[0] * w * 0.5, -side[1] * w * 0.5]))} ${pt(b2)} Z`} fill={D.tooth} stroke={D.toothD} strokeWidth={1} vectorEffect="non-scaling-stroke" />;
  };
  // back teeth slant hard toward the throat; the front fangs stand straighter and cross outside the lips when closed
  const tiltAt = (t: number, k: number) => (clamp01(slant) * mix(42, k, t) * Math.PI) / 180;
  const upperTeeth = [0.3, 0.42, 0.53, 0.63, 0.72, 0.8, 0.87, 0.93, 0.98].map((t, i) => {
    const base = q(HINGE, UP_C, SNOUT, t);
    const d = nrm(qd(HINGE, UP_C, SNOUT, t));
    const n: P = [-d[1], d[0]]; // points down into the mouth
    const tilt = tiltAt(t, 16);
    const dir = nrm([n[0] * Math.cos(tilt) - d[0] * Math.sin(tilt), n[1] * Math.cos(tilt) - d[1] * Math.sin(tilt)]);
    const l = [22, 30, 38, 34, 50, 42, 66, 52, 78][i];
    return tooth(base, dir, l, mix(3.4, 6.5, t), `u${i}`);
  });
  const lowerTeeth = [0.32, 0.44, 0.55, 0.65, 0.74, 0.82, 0.89, 0.95, 0.995].map((t, i) => {
    const base = q(HINGE, loC, chin, t);
    const d = nrm(qd(HINGE, loC, chin, t));
    const n: P = [d[1], -d[0]]; // points up into the mouth
    const tilt = tiltAt(t, 6);
    const dir = nrm([n[0] * Math.cos(tilt) - d[0] * Math.sin(tilt), n[1] * Math.cos(tilt) - d[1] * Math.sin(tilt)]);
    const l = [24, 34, 30, 46, 40, 60, 50, 92, 74][i];
    return tooth(base, dir, l, mix(3.6, 7, t), `l${i}`);
  });

  // tail fin swings around the peduncle
  const tailDeg = Math.sin(tail) * 9;
  const tailRoot: P = [-318, -14];
  const T = (p: P) => rot(p, tailRoot, tailDeg);
  const tailFin = `M ${pt(T([-306, -58]))}${spline([T([-306, -58]), T([-380, -118]), T([-452, -132]), T([-478, -60]), T([-482, 8]), T([-462, 82]), T([-392, 96]), T([-306, 30])])} Z`;
  const tailRays = [-0.9, -0.5, -0.1, 0.3, 0.7].map((k, i) => <path key={i} d={`M ${pt(T([-316, -14 + k * 30]))} L ${pt(T([-470, -24 + k * 110]))}`} stroke={D.finD} strokeWidth={2} vectorEffect="non-scaling-stroke" fill="none" />);

  const lightId = `${id}-light`;
  const haloId = `${id}-halo`;
  const bodyGrad = `${id}-body`;
  const mouthGrad = `${id}-mouth`;
  const rodLit = clamp01(rodLight);
  // the travelling light on the rod: from the bulb (t = 1) back to the base (t = 0)
  const rodT = 1 - rodLit;
  const rodPos = q(ROD_BASE, rod.c, rod.tip, rodT);

  return (
    <g>
      <defs>
        <radialGradient id={lightId} gradientUnits="userSpaceOnUse" cx={bulb[0]} cy={bulb[1]} r={520}>
          <stop offset="0" stopColor={D.glowHi} stopOpacity={0.75 * Math.min(1.4, g)} />
          <stop offset="0.35" stopColor={D.glow} stopOpacity={0.32 * Math.min(1.4, g)} />
          <stop offset="1" stopColor={D.glow} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={haloId} gradientUnits="userSpaceOnUse" cx={bulb[0]} cy={bulb[1]} r={210}>
          <stop offset="0" stopColor={D.glowHi} stopOpacity={0.5 * Math.min(1.5, g)} />
          <stop offset="0.3" stopColor={D.glow} stopOpacity={0.22 * Math.min(1.5, g)} />
          <stop offset="1" stopColor={D.glow} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={bodyGrad} x1="0" y1="-220" x2="0" y2="210" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={D.skinD} />
          <stop offset="0.7" stopColor={D.skin} />
          <stop offset="1" stopColor={D.skinL} />
        </linearGradient>
        <radialGradient id={mouthGrad} gradientUnits="userSpaceOnUse" cx={HINGE[0]} cy={HINGE[1]} r={260}>
          <stop offset="0" stopColor={D.mouthD} />
          <stop offset="1" stopColor={D.mouth} />
        </radialGradient>
      </defs>
      {/* the light in the water around the bulb */}
      {!noBulb && g > 0.01 && <circle cx={bulb[0]} cy={bulb[1]} r={210} fill={`url(#${haloId})`} />}
      {/* fins behind the body */}
      <path d={`M -196 -176${spline([[-196, -176], [-226, -224], [-272, -218], [-294, -142], [-270, -112]])} Z`} fill={D.fin} fillOpacity={fillO} {...st} strokeOpacity={lineO} />
      <path d={`M -170 172${spline([[-170, 172], [-226, 222], [-290, 196], [-300, 96], [-262, 104]])} Z`} fill={D.fin} fillOpacity={fillO} {...st} strokeOpacity={lineO} />
      <g opacity={mix(1, 0.6, clamp01(xray))}>
        <path d={tailFin} fill={D.fin} fillOpacity={fillO} {...st} strokeOpacity={lineO} />
        {solid > 0.3 && tailRays}
      </g>
      {/* the open mouth (behind the body silhouette) */}
      <path d={mouth} fill={`url(#${mouthGrad})`} />
      {pool}
      {/* the body */}
      <path d={body} fill={`url(#${bodyGrad})`} fillOpacity={fillO} {...st} strokeOpacity={lineO} />
      {xray > 0.01 && <path d={mouth} fill={D.mouth} fillOpacity={0.25 * xray} stroke={LINE} strokeOpacity={0.35 * xray} strokeWidth={SW * 0.6} vectorEffect="non-scaling-stroke" strokeDasharray="6 6" />}
      {/* skin specks */}
      {solid > 0.2 &&
        Array.from({length: 26}, (_, i) => {
          const x = -280 + rnd(i * 3.1) * 470;
          const y = -190 + rnd(i * 7.7) * 360;
          const inBody = ((x + 60) / 300) ** 2 + (y / 200) ** 2 < 1 && x < 170;
          return inBody ? <circle key={i} cx={x} cy={y} r={2 + rnd(i) * 2.5} fill={D.skinL} opacity={0.55 * solid} /> : null;
        })}
      {/* pectoral fin, gill slit */}
      <path d={`M -50 84${spline([[-50, 84], [-100, 74], [-146, 104], [-148, 150], [-100, 148], [-50, 112]])} Z`} fill={D.fin} fillOpacity={fillO} {...st} strokeOpacity={lineO} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M -52 ${96 + i * 4} L ${-140 + i * 10} ${108 + i * 14}`} stroke={D.finD} strokeWidth={1.6} vectorEffect="non-scaling-stroke" opacity={solid} />
      ))}
      <path d="M -40 -26 Q -64 34 -36 96" fill="none" stroke={D.skinD} strokeWidth={3} vectorEffect="non-scaling-stroke" opacity={0.8 * solid} />
      {/* the lure's light on the body */}
      {!noBulb && g > 0.01 && <path d={body} fill={`url(#${lightId})`} opacity={1 - 0.75 * clamp01(xray)} />}
      {edge > 0.01 && <path d={body} fill="none" stroke={D.glow} strokeOpacity={edge} strokeWidth={SW * 2.2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />}
      {/* stomach outline (x-ray) */}
      {xray > 0.01 && <ellipse cx={STOMACH.c[0]} cy={STOMACH.c[1]} rx={STOMACH.rx} ry={STOMACH.ry} fill="none" stroke={LINE} strokeOpacity={0.45 * xray} strokeWidth={SW * 0.7} strokeDasharray="7 7" vectorEffect="non-scaling-stroke" />}
      {/* teeth */}
      <g opacity={mix(1, 1, xray)} filter={xray > 0.5 ? undefined : undefined}>
        {upperTeeth}
        {lowerTeeth}
      </g>
      {/* the eye: small, high on the head */}
      <circle cx={EYE[0]} cy={EYE[1]} r={15} fill={D.eye} opacity={mix(1, 0.7, dim)} {...st} strokeOpacity={lineO} />
      <circle cx={EYE[0] + 3} cy={EYE[1] + 1} r={8} fill={D.pupil} />
      <circle cx={EYE[0] + 6} cy={EYE[1] - 3} r={2.6} fill="#FFFFFF" opacity={0.9} />
      {/* the rod: a fin ray growing from the head */}
      <path d={ribbon(ROD_BASE, rod.c, rod.tip, 7, 2.6)} fill={D.rod} fillOpacity={mix(1, 0.6, xray)} {...st} strokeOpacity={lineO} />
      {rodLit > 0.001 && rodLit < 0.999 && <circle cx={rodPos[0]} cy={rodPos[1]} r={9} fill={D.core} />}
      {rodLit > 0.001 && <path d={ribbon(q(ROD_BASE, rod.c, rod.tip, rodT), rod.c, rod.tip, 4, 2.2)} fill={D.glow} opacity={0.9} />}
      {/* the bulb on a short line */}
      {!noBulb && (
        <g>
          <path d={`M ${pt(rod.tip)} L ${pt(bulb)}`} stroke={D.rodL} strokeWidth={2.4} vectorEffect="non-scaling-stroke" />
          {[-1, 0, 1].map((k) => (
            <path key={k} d={`M ${pt(add(bulb, [k * 6, 14]))} q ${k * 10} 16 ${k * 4} 30`} stroke={D.glow} strokeOpacity={0.8} strokeWidth={2} fill="none" vectorEffect="non-scaling-stroke" />
          ))}
          <circle cx={bulb[0]} cy={bulb[1]} r={18} fill={g > 0.05 ? D.glow : D.rod} {...st} strokeOpacity={0.9} />
          <circle cx={bulb[0] - 2} cy={bulb[1] - 2} r={mix(4, 10, clamp01(g))} fill={D.core} opacity={clamp01(g)} />
        </g>
      )}
    </g>
  );
};

/** Lower jaw tip and mouth centre in local units for a gape (to place prey and dots). */
export const mouthPoints = (gape: number) => {
  const a = GAPE_DEG * clamp01(gape);
  const chin = rot(CHIN, HINGE, a);
  const centre: P = [(HINGE[0] + SNOUT[0] + chin[0]) / 3 + 30, (HINGE[1] + SNOUT[1] + chin[1]) / 3];
  return {chin, snout: SNOUT, centre, throat: [HINGE[0] - 10, HINGE[1] + 8] as P};
};

// ---------------------------------------------------------------------------------------------------------------
// PREY: a small silver fish, facing left by default (it comes from the right, toward the light)

export const Prey = ({x, y, s = 1, tail = 0, flip = false, o = 1, look = 0, eyeLit = 0}: {x: number; y: number; s?: number; tail?: number; flip?: boolean; o?: number; look?: number; eyeLit?: number}) => {
  const tw = Math.sin(tail) * 14;
  const T = (p: P) => rot(p, [30, 0], tw);
  const st = {stroke: LINE, strokeWidth: SW, vectorEffect: 'non-scaling-stroke' as const, strokeLinejoin: 'round' as const};
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={o}>
      <path d={`M ${pt(T([28, 0]))} L ${pt(T([62, -22]))} Q ${pt(T([54, 0]))} ${pt(T([62, 22]))} Z`} fill={D.preyD} {...st} />
      <path d="M -44 2 C -40 -18 -10 -26 16 -18 C 30 -12 36 -4 36 0 C 36 6 28 12 16 17 C -8 26 -40 20 -44 2 Z" fill={D.prey} {...st} />
      <path d="M -36 8 C -16 18 10 16 28 6" fill="none" stroke={D.preyBelly} strokeWidth={3} vectorEffect="non-scaling-stroke" opacity={0.8} />
      <path d="M -6 -20 Q 6 -32 20 -18" fill={D.preyD} {...st} />
      <circle cx={-28 + look * 2} cy={-3} r={7.5} fill="#F4F7FB" {...st} strokeWidth={1.4} />
      <circle cx={-30 + look * 2} cy={-3} r={4} fill={D.pupil} />
      {eyeLit > 0 && <circle cx={-32} cy={-5} r={2} fill={D.glowHi} opacity={eyeLit} />}
    </g>
  );
};

/** What the prey thinks it sees: a tiny glowing shrimp, drawn around the bulb. */
export const Shrimp = ({x, y, s = 1, o = 1, wiggle = 0, broken = 0}: {x: number; y: number; s?: number; o?: number; wiggle?: number; broken?: number}) => {
  const st = {stroke: D.glowHi, strokeWidth: 2.4, vectorEffect: 'non-scaling-stroke' as const, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const segs = [0, 1, 2, 3, 4];
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${wiggle * 6})`} opacity={o}>
      {/* antennae */}
      <path d="M -40 -14 C -62 -40 -84 -44 -100 -36" fill="none" {...st} />
      <path d="M -40 -10 C -66 -18 -84 -8 -96 4" fill="none" {...st} />
      {/* curled body: five segments from head to tail */}
      {segs.map((k) => {
        const a0 = -160 + k * 34 + wiggle * 4;
        const r0 = 34 - k * 3;
        const cx = Math.cos((a0 * Math.PI) / 180) * 12;
        const cy = Math.sin((a0 * Math.PI) / 180) * 12;
        const off = broken * (k - 2) * 14;
        return <ellipse key={k} cx={-24 + k * 15 + off} cy={-6 + Math.pow(k, 1.6) * 3.2 + cx * 0.1 + cy * 0.05} rx={r0 * 0.5} ry={r0 * 0.42} fill={D.glow} fillOpacity={0.35} {...st} />;
      })}
      {/* tail fan */}
      <path d={`M ${46 + broken * 30} 30 l 18 -4 l -6 18 Z`} fill={D.glow} fillOpacity={0.35} {...st} />
      {/* legs */}
      {[-18, -4, 10, 24].map((lx) => (
        <path key={lx} d={`M ${lx} 6 l -3 14`} {...st} fill="none" />
      ))}
      <circle cx={-34} cy={-14} r={3.4} fill={D.core} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// THE DEEP: water, far rock ridges and drifting specks (screen space, moving with the camera at their own depth)

export type Cam = {x: number; y: number; z: number; r: number};

/** Water gradient plus far ridges and a few drifting specks, parallaxed against the camera. */
export const Deep = ({cam, f, light = 1, id}: {cam: Cam; f: number; light?: number; id: string}) => {
  const ridge = (depth: number, baseY: number, amp: number, seed: number, fill: string, key: string) => {
    const z = mix(1, cam.z, depth);
    const ox = (cam.x - 540) * depth * z;
    const oy = (cam.y - 960) * depth * z;
    const pts: P[] = [];
    for (let i = -6; i <= 18; i++) {
      const x = i * 90;
      const y = baseY - amp * (0.5 + 0.5 * Math.sin(i * 0.9 + seed)) - amp * 0.6 * rnd(i + seed * 13);
      pts.push([x, y]);
    }
    const d = `M ${pt(pts[0])}${spline(pts)} L ${pts[pts.length - 1][0]} 4000 L ${pts[0][0]} 4000 Z`;
    return <path key={key} d={d} fill={fill} transform={`translate(${540 - ox} ${960 - oy}) scale(${z}) translate(-540 -960)`} />;
  };
  const specks = Array.from({length: 34}, (_, i) => {
    const depth = 0.35 + rnd(i * 5.3) * 0.5;
    const z = mix(1, cam.z, depth);
    const wx = rnd(i * 1.7) * 2400 - 600;
    const wy = rnd(i * 2.9) * 2600 - 400 + f * (0.25 + rnd(i) * 0.35);
    const sx = 540 + (wx - cam.x * depth - 540 * (1 - depth)) * z * 0.6;
    const syRaw = 960 + (wy - cam.y * depth - 960 * (1 - depth)) * z * 0.6;
    const sy = ((((syRaw + 400) % 2700) + 2700) % 2700) - 400;
    return <circle key={i} cx={sx} cy={sy} r={(1.2 + rnd(i * 9.1) * 1.8) * Math.min(2.2, z)} fill="#9FB6D6" opacity={0.18 + rnd(i * 4.4) * 0.2} />;
  });
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={D.sea2} stopOpacity={0.9 * light} />
          <stop offset="0.45" stopColor={D.sea1} />
          <stop offset="1" stopColor={D.sea0} />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill={D.sea0} />
      <rect width={1080} height={1920} fill={`url(#${id}-water)`} />
      {ridge(0.25, 1640, 160, 1.3, D.rockFar, 'r1')}
      {ridge(0.5, 1760, 130, 4.1, D.rockMid, 'r2')}
      {specks}
    </svg>
  );
};

/** The near seabed (inside the world, moves 1:1 with the camera). */
export const Seabed = ({y = 1500}: {y?: number}) => {
  const pts: P[] = [];
  for (let i = -10; i <= 30; i++) pts.push([i * 80, y + 30 * Math.sin(i * 0.7) + 24 * rnd(i * 3.3)]);
  return (
    <g>
      <path d={`M ${pt(pts[0])}${spline(pts)} L 2400 3200 L -800 3200 Z`} fill={D.rockNear} stroke={LINE} strokeOpacity={0.25} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
      {[[-160, 1], [140, 0.7], [980, 1.1], [2400, 1]].map(([x, k], i) => (
        <path key={i} d={`M ${x - 90 * k} ${y + 30} C ${x - 86 * k} ${y - 60 * k} ${x - 20 * k} ${y - 80 * k} ${x + 30 * k} ${y - 66 * k} C ${x + 80 * k} ${y - 52 * k} ${x + 96 * k} ${y - 10 * k} ${x + 100 * k} ${y + 30} Z`} fill={D.rockMid} stroke={LINE} strokeOpacity={0.22} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
      ))}
    </g>
  );
};

export const Txt = ({x, y, size = 30, color = colors.text, weight = 600, anchor = 'middle', children, opacity = 1, family = fonts.heading}: {x: number; y: number; size?: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; children: ReactNode; opacity?: number; family?: string}) => (
  <text x={x} y={y} fontFamily={family} fontWeight={weight} fontSize={size} fill={color} textAnchor={anchor} opacity={opacity} style={{paintOrder: 'stroke'}} stroke="#02050C" strokeWidth={size * 0.16} strokeLinejoin="round">
    {children}
  </text>
);

export const sway = (f: number, amp = 7) => Math.sin(f * 0.09) * amp + Math.sin(f * 0.037 + 1) * amp * 0.4;
export const dist = (a: P, b: P) => Math.hypot(...(sub(a, b) as [number, number]));
