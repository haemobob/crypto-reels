/**
 * genggam-rugi drawings: a flat night fable (Project Analogy Storytelling look, in Cryptonite colours).
 * Every shape is a flat fill with one thin light outline that stays the same width on screen at any zoom.
 * The only saturated colour in the fable is the rice (electric blue); red only marks a loss or a jam.
 */
import type {ReactNode} from 'react';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';

export type P = [number, number];
export const LINE = '#E6EDF7';
export const SW = 2.6; // outline width in screen pixels
export const C = {
  night0: '#050B18', night1: '#0B1730', night2: '#16294C',
  dawn1: '#33496E', dawn2: '#8C7F78',
  moon: '#E6EDF7',
  treeFar: '#0A1527', treeMid: '#0F1B30', treeTrunk: '#141F33',
  ground: '#0E1829', groundFar: '#101D33',
  bark: '#3A2E26', barkD: '#2A211B', rope: '#8C7A5E',
  coco: '#5B4331', cocoD: '#45321F', cocoIn: '#D9CDB4', cavity: '#070C16',
  husk: '#6E4A2C', huskD: '#4A2F1A', huskL: '#8C6342', fibreL: '#A47750', fibreD: '#36220F', shell: '#2B1A0D', flesh: '#F2EADA',
  skin: '#C68B5B', cuff: '#1B2539', sack: '#B48C5C', sackD: '#8E6C44', sackRim: '#CDA672', sackIn: '#3A2A18',
  fur: '#7E6A57', furD: '#5F4F41', face: '#CFC3A8', eye: '#0B0F18',
  hunter: '#0D1424', glove: '#1E2738', blade: '#C9D3E0',
  rice: colors.electric, riceHi: colors.light,
  person: '#0B1730',
  red: colors.negative,
  card: '#EDE6D6', ink: '#101828',
} as const;

export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixP = (a: P, b: P, t: number): P => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
export const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
export const len = (a: P) => Math.hypot(a[0], a[1]);
export const unit = (ang: number): P => [Math.cos(ang), Math.sin(ang)];
const f2 = (n: number) => n.toFixed(1);
const pt = (p: P) => `${f2(p[0])} ${f2(p[1])}`;

/** Deterministic pseudo-random in [0, 1). */
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const outline = {stroke: LINE, strokeWidth: SW, vectorEffect: 'non-scaling-stroke' as const, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** A capsule that is ra wide at a and rb wide at b (limbs, torsos). */
export const taper = (a: P, ra: number, b: P, rb: number) => {
  const d = Math.max(0.001, len(sub(b, a)));
  const th = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const ph = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / d)));
  const p1a = add(a, unit(th + ph).map((v) => v * ra) as P);
  const p1b = add(b, unit(th + ph).map((v) => v * rb) as P);
  const p2a = add(a, unit(th - ph).map((v) => v * ra) as P);
  const p2b = add(b, unit(th - ph).map((v) => v * rb) as P);
  return `M ${pt(p1a)} L ${pt(p1b)} A ${f2(rb)} ${f2(rb)} 0 ${2 * ph > Math.PI ? 1 : 0} 0 ${pt(p2b)} L ${pt(p2a)} A ${f2(ra)} ${f2(ra)} 0 ${2 * Math.PI - 2 * ph > Math.PI ? 1 : 0} 0 ${pt(p1a)} Z`;
};

/** A tapered ribbon along a quadratic curve (tails, ropes). */
export const ribbon = (a: P, c: P, b: P, w0: number, w1: number, n = 18) => {
  const L: P[] = [];
  const R: P[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p: P = [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
    const d: P = [2 * (1 - t) * (c[0] - a[0]) + 2 * t * (b[0] - c[0]), 2 * (1 - t) * (c[1] - a[1]) + 2 * t * (b[1] - c[1])];
    const l = Math.max(0.001, len(d));
    const nrm: P = [-d[1] / l, d[0] / l];
    const w = mix(w0, w1, t);
    L.push([p[0] + nrm[0] * w, p[1] + nrm[1] * w]);
    R.push([p[0] - nrm[0] * w, p[1] - nrm[1] * w]);
  }
  return `M ${L.map(pt).join(' L ')} L ${R.reverse().map(pt).join(' L ')} Z`;
};

/** A closed polygon approximating an ellipse (for clip paths that need a transform baked in). */
export const ellipsePath = (cx: number, cy: number, rx: number, ry: number, rotDeg = 0, n = 40) => {
  const r = (rotDeg * Math.PI) / 180;
  const pts = Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    return `${(cx + x * Math.cos(r) - y * Math.sin(r)).toFixed(1)} ${(cy + x * Math.sin(r) + y * Math.cos(r)).toFixed(1)}`;
  });
  return `M ${pts.join(' L ')} Z`;
};

/** Two-bone IK: elbow position for shoulder s, target w, bone lengths l1, l2; bend picks the side. */
export const ik = (s: P, w: P, l1: number, l2: number, bend = 1): {e: P; w: P} => {
  const v = sub(w, s);
  let d = len(v);
  const max = l1 + l2 - 0.5;
  const wt: P = d > max ? add(s, [(v[0] / d) * max, (v[1] / d) * max]) : w;
  d = Math.min(d, max);
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const th = Math.atan2(v[1], v[0]) - bend * a;
  return {e: add(s, [Math.cos(th) * l1, Math.sin(th) * l1]), w: wt};
};

// ---------------------------------------------------------------------------------------------------------------
// FABLE SET

export const GROUND_Y = 1420;
export const HORIZON_Y = 1150;
export const MOON: P = [826, 540];

export const Sky = ({dawn = 0, id, moon = MOON}: {dawn?: number; id: string; moon?: P}) => {
  const top = dawn > 0 ? lerpColor(C.night0, '#13213C', dawn) : C.night0;
  const midc = dawn > 0 ? lerpColor(C.night1, C.dawn1, dawn) : C.night1;
  const low = dawn > 0 ? lerpColor(C.night2, C.dawn2, dawn) : C.night2;
  return (
    <g>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.62" stopColor={midc} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
        <radialGradient id={`moon${id}`}>
          <stop offset="0.35" stopColor={C.moon} stopOpacity={0.28} />
          <stop offset="1" stopColor={C.moon} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-1200} y={-400} width={3480} height={HORIZON_Y + 420} fill={`url(#sky${id})`} />
      {Array.from({length: 26}, (_, i) => (
        <circle key={i} cx={-200 + rnd(i) * 1480} cy={120 + rnd(i + 50) * 860} r={1.2 + rnd(i + 9) * 1.4} fill={C.moon} opacity={(0.25 + rnd(i + 3) * 0.4) * (1 - dawn)} />
      ))}
      <circle cx={moon[0]} cy={moon[1]} r={150} fill={`url(#moon${id})`} opacity={1 - dawn * 0.7} />
      <circle cx={moon[0]} cy={moon[1]} r={46} fill={C.moon} opacity={1 - dawn * 0.55} />
    </g>
  );
};

export const lerpColor = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(mix(v, pb[i], clamp01(t))).toString(16).padStart(2, '0')).join('')}`;
};

/** Far tree line, mid trunks, ground. `sink` drops the forest out of frame (the mirror). */
export const Forest = ({sink = 0, dawn = 0}: {sink?: number; dawn?: number}) => {
  const far = dawn > 0 ? lerpColor(C.treeFar, '#1B2A44', dawn) : C.treeFar;
  const blobs = Array.from({length: 14}, (_, i) => ({x: -300 + i * 130 + rnd(i) * 40, r: 70 + rnd(i + 4) * 60}));
  return (
    <g transform={`translate(0 ${sink * 900})`} opacity={1 - sink}>
      <path d={`M -1200 ${HORIZON_Y + 10} ${blobs.map((b) => `Q ${b.x} ${HORIZON_Y - b.r * 1.6} ${b.x + 65} ${HORIZON_Y - b.r * 0.6}`).join(' ')} L 2400 ${HORIZON_Y + 10} Z`} fill={far} />
      {[
        {x: 96, base: GROUND_Y - 40, top: 560, w: 34, k: 0},
        {x: 1170, base: GROUND_Y - 50, top: 560, w: 30, k: 1},
        {x: -140, base: GROUND_Y - 20, top: 480, w: 40, k: 2},
      ].map((t) => (
        <g key={t.k}>
          <path d={`M ${t.x - t.w} ${t.base} C ${t.x - t.w * 0.6} ${t.base - 200} ${t.x - t.w * 0.5} ${t.top + 160} ${t.x - t.w * 0.35} ${t.top} L ${t.x + t.w * 0.35} ${t.top} C ${t.x + t.w * 0.5} ${t.top + 160} ${t.x + t.w * 0.6} ${t.base - 200} ${t.x + t.w} ${t.base} Z`} fill={C.treeTrunk} {...outline} strokeOpacity={0.3} />
          {Array.from({length: 7}, (_, i) => {
            const a = (i / 7) * Math.PI * 2 + t.k;
            return <circle key={i} cx={t.x + Math.cos(a) * 120 + (rnd(i + t.k * 9) - 0.5) * 40} cy={t.top - 40 + Math.sin(a) * 70} r={90 + rnd(i + 30 + t.k) * 40} fill={C.treeMid} stroke={LINE} strokeWidth={SW} vectorEffect="non-scaling-stroke" strokeOpacity={0.18} />;
          })}
        </g>
      ))}
      {Array.from({length: 22}, (_, i) => {
        const x = -150 + rnd(i + 70) * 1400;
        const y = HORIZON_Y + 60 + rnd(i + 90) * 560;
        return <path key={i} d={`M ${x} ${y} l -8 -16 M ${x + 4} ${y} l 2 -20 M ${x + 8} ${y} l 9 -14`} {...outline} strokeOpacity={0.28} fill="none" />;
      })}
    </g>
  );
};

/** Dark grass in front of everything, along the bottom of the frame (depth; sinks with the forest). */
export const Foreground = ({sink = 0}: {sink?: number}) => (
  <g transform={`translate(0 ${sink * 500})`} opacity={1 - sink}>
    {Array.from({length: 26}, (_, i) => {
      const x = -260 + i * 62 + rnd(i + 300) * 30;
      const y = GROUND_Y + 150 + rnd(i + 310) * 70;
      const h = 70 + rnd(i + 320) * 90;
      const lean = (rnd(i + 330) - 0.5) * 50;
      return <path key={i} d={`M ${x - 16} ${y} Q ${x + lean * 0.4} ${y - h * 0.6} ${x + lean} ${y - h} Q ${x + 6} ${y - h * 0.4} ${x + 16} ${y} Z`} fill="#070D1A" stroke={LINE} strokeWidth={SW} vectorEffect="non-scaling-stroke" strokeOpacity={0.22} />;
    })}
    <rect x={-1200} y={GROUND_Y + 200} width={3480} height={800} fill="#070D1A" />
  </g>
);

/** The ground plane: stays when the forest sinks (the mirror keeps the floor). */
export const Ground = ({tint = 0}: {tint?: number}) => (
  <g>
    <rect x={-1200} y={HORIZON_Y} width={3480} height={1600} fill={lerpColor(C.ground, '#0B1426', tint)} />
    <path d={`M -1200 ${HORIZON_Y} L 2400 ${HORIZON_Y}`} {...outline} strokeOpacity={0.25} />
  </g>
);

export const STAKE_X = 760;
export const COCO: {c: P; rx: number; ry: number} = {c: [652, GROUND_Y - 92], rx: 108, ry: 96};
export const HOLE: P = [COCO.c[0] - COCO.rx * 0.62, COCO.c[1] - COCO.ry * 0.5];

export const Stake = ({sink = 0}: {sink?: number}) => (
  <g transform={`translate(0 ${sink * 700})`} opacity={1 - clamp01(sink * 2)}>
    <path d={`M ${STAKE_X - 15} ${GROUND_Y + 30} L ${STAKE_X - 13} ${GROUND_Y - 220} L ${STAKE_X} ${GROUND_Y - 242} L ${STAKE_X + 13} ${GROUND_Y - 220} L ${STAKE_X + 15} ${GROUND_Y + 30} Z`} fill={C.bark} {...outline} />
    <path d={`M ${STAKE_X - 6} ${GROUND_Y - 190} L ${STAKE_X - 4} ${GROUND_Y - 130}`} {...outline} strokeOpacity={0.4} fill="none" />
  </g>
);

export const Rope = ({sink = 0}: {sink?: number}) => (
  <path
    d={ribbon([STAKE_X - 8, GROUND_Y - 110], [STAKE_X - 50, GROUND_Y - 200], [COCO.c[0] + 30, COCO.c[1] - COCO.ry + 6], 4, 3.4)}
    fill={C.rope}
    {...outline}
    opacity={1 - sink}
  />
);

/**
 * The coconut seen from outside: a brown husk of fibres that run out from its three "eyes" (upper right), a hairy
 * edge, and, once it's cut, a hole rimmed by the dark shell and the white flesh. `cut` 0..1 draws the knife's cut
 * around the hole before the piece pops out (`hole` 1 = open); `glow` lights the rice inside.
 */
const FIBRES = Array.from({length: 120}, (_, i) => {
  const r = Math.sqrt(rnd(i + 1000)) * 0.93;
  const a = rnd(i + 1100) * Math.PI * 2;
  return {u: Math.cos(a) * r, v: Math.sin(a) * r, l: 0.08 + rnd(i + 1200) * 0.12, dark: rnd(i + 1300) > 0.45, bend: (rnd(i + 1400) - 0.5) * 0.05};
});
const HAIRS = Array.from({length: 46}, (_, i) => ({a: (i / 46) * Math.PI * 2 + (rnd(i + 1500) - 0.5) * 0.1, l: 0.035 + rnd(i + 1600) * 0.055, t: (rnd(i + 1700) - 0.5) * 0.22}));
const EYES: P = [0.47, -0.58];
const RICE_IN = Array.from({length: 13}, (_, i) => ({x: (rnd(i + 1800) - 0.5) * 1.5, y: 0.15 + rnd(i + 1810) * 0.62, a: rnd(i + 1820) * 180}));
const HOLE_R = 0.27; // hole radius as a share of rx
/** A point on the hole's rim (k = 1 the cavity edge, 1.25 the cut), angle th in the hole's own frame. */
export const holeRim = (th: number, k = 1.25): P => {
  const r = COCO.rx * HOLE_R * k;
  const a = (-28 * Math.PI) / 180;
  const x = Math.cos(th) * r;
  const y = Math.sin(th) * r * 0.86;
  return [HOLE[0] + x * Math.cos(a) - y * Math.sin(a), HOLE[1] + x * Math.sin(a) + y * Math.cos(a)];
};
const thin = (w: number) => ({strokeWidth: w, vectorEffect: 'non-scaling-stroke' as const, strokeLinecap: 'round' as const, fill: 'none'});

export const Coconut = ({c = COCO.c, rx = COCO.rx, ry = COCO.ry, hole = 1, cut = 0, glow = 0, holeAt = [-0.62, -0.5] as P, rot = 0, arm = false, detail = 1, id = 'coco'}: {c?: P; rx?: number; ry?: number; hole?: number; cut?: number; glow?: number; holeAt?: P; rot?: number; arm?: boolean; detail?: number; id?: string}) => {
  const W = (u: number, v: number): P => [c[0] + u * rx, c[1] + v * ry];
  const h = W(holeAt[0], holeAt[1]);
  const hr = rx * HOLE_R;
  const hrot = `rotate(-28 ${h[0]} ${h[1]})`;
  const holeA = Math.atan2(holeAt[1], holeAt[0]);
  const open = hole > 0.5;
  const nCut = Math.max(2, Math.round(48 * cut));
  const cutPts: P[] = cut > 0 && !open ? Array.from({length: nCut}, (_, i): P => {
    const th = -Math.PI / 2 + (i / (nCut - 1)) * cut * Math.PI * 2;
    return [h[0] + Math.cos(th) * hr * 1.25, h[1] + Math.sin(th) * hr * 1.25 * 0.86];
  }) : [];
  return (
    <g transform={`rotate(${rot} ${c[0]} ${c[1]})`} opacity={detail}>
      <defs>
        <clipPath id={`${id}-shell`}>
          <ellipse cx={c[0]} cy={c[1]} rx={rx} ry={ry} />
        </clipPath>
        <clipPath id={`${id}-cav`}>
          <ellipse cx={h[0]} cy={h[1]} rx={hr} ry={hr * 0.86} transform={hrot} />
        </clipPath>
      </defs>
      <ellipse cx={c[0]} cy={c[1] + ry * 0.92} rx={rx * 0.95} ry={ry * 0.16} fill="#000" opacity={0.35} />
      <ellipse cx={c[0]} cy={c[1]} rx={rx} ry={ry} fill={C.huskD} />
      <g clipPath={`url(#${id}-shell)`}>
        <ellipse cx={c[0] - rx * 0.1} cy={c[1] - ry * 0.12} rx={rx * 0.9} ry={ry * 0.86} fill={C.husk} />
        <ellipse cx={c[0] - rx * 0.38} cy={c[1] - ry * 0.42} rx={rx * 0.3} ry={ry * 0.2} fill={C.huskL} opacity={0.55} />
        {FIBRES.map((b, i) => {
          const du = b.u - EYES[0];
          const dv = b.v - EYES[1];
          const dl = Math.max(0.001, Math.hypot(du, dv));
          const e: P = [b.u + (du / dl) * b.l, b.v + (dv / dl) * b.l];
          const m: P = [(b.u + e[0]) / 2 - (dv / dl) * b.bend, (b.v + e[1]) / 2 + (du / dl) * b.bend];
          const p0 = W(b.u, b.v);
          const pm = W(m[0], m[1]);
          const p1 = W(e[0], e[1]);
          return <path key={i} d={`M ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} Q ${pm[0].toFixed(1)} ${pm[1].toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`} stroke={b.dark ? C.fibreD : C.fibreL} {...thin(2)} opacity={b.dark ? 0.75 : 0.7} />;
        })}
        {[[-0.25, 0.15, -0.55, 0.8], [0.6, 0.15, 0.22, 0.95], [-0.1, -0.55, -0.8, -0.2]].map(([qx, qy, ex, ey], i) => {
          const p0 = W(EYES[0], EYES[1]);
          const q = W(qx, qy);
          const e = W(ex, ey);
          return <path key={i} d={`M ${p0[0]} ${p0[1]} Q ${q[0]} ${q[1]} ${e[0]} ${e[1]}`} stroke={C.shell} {...thin(2.4)} opacity={0.5} />;
        })}
      </g>
      {[[-0.075, 0.0], [0.065, -0.055], [0.045, 0.085]].map(([du, dv], i) => {
        const p = W(EYES[0] + du, EYES[1] + dv);
        return <ellipse key={i} cx={p[0]} cy={p[1]} rx={rx * 0.052} ry={ry * 0.046} fill="#1A0F07" stroke={C.huskL} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />;
      })}
      <ellipse cx={c[0]} cy={c[1]} rx={rx} ry={ry} fill="none" {...outline} />
      {HAIRS.map((hh, i) => {
        if (hh.a > Math.PI * 0.22 && hh.a < Math.PI * 0.78) return null; // resting on the ground
        if (open || cut > 0) {
          const d = Math.abs(Math.atan2(Math.sin(hh.a - holeA), Math.cos(hh.a - holeA)));
          if (d < 0.32) return null;
        }
        const p0 = W(Math.cos(hh.a) * 0.95, Math.sin(hh.a) * 0.95);
        const p1 = W(Math.cos(hh.a + hh.t) * (1 + hh.l), Math.sin(hh.a + hh.t) * (1 + hh.l));
        return <path key={i} d={`M ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} L ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`} stroke={C.huskL} {...thin(2.2)} />;
      })}
      {cutPts.length > 1 && (
        <path d={`M ${cutPts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L ')}`} transform={hrot} stroke={C.flesh} {...thin(4.6)} />
      )}
      {open && (
        <g>
          {glow > 0 && !arm && <ellipse cx={h[0]} cy={h[1]} rx={hr * 1.7} ry={hr * 1.45} fill={C.rice} opacity={Math.min(0.14, 0.07 * glow)} />}
          <ellipse cx={h[0]} cy={h[1]} rx={hr * 1.34} ry={hr * 1.34 * 0.86} transform={hrot} fill={C.shell} {...outline} />
          <ellipse cx={h[0]} cy={h[1]} rx={hr * 1.2} ry={hr * 1.2 * 0.86} transform={hrot} fill={C.flesh} />
          <ellipse cx={h[0]} cy={h[1]} rx={hr} ry={hr * 0.86} transform={hrot} fill={C.cavity} {...outline} />
          {glow > 0 && !arm && (
            <g clipPath={`url(#${id}-cav)`}>
              <ellipse cx={h[0] + hr * 0.1} cy={h[1] + hr * 0.55} rx={hr * 0.8} ry={hr * 0.45} fill={C.rice} opacity={Math.min(1, glow) * 0.35} />
              {RICE_IN.map((g, i) => (
                <Grain key={i} p={[h[0] + g.x * hr, h[1] + g.y * hr]} a={g.a} s={rx / 140} o={clamp01(glow * 1.6 - i * 0.06)} />
              ))}
            </g>
          )}
          {arm && glow > 0 && <ellipse cx={h[0] + hr * 0.35} cy={h[1] + hr * 0.42} rx={hr * 0.42} ry={hr * 0.2} transform={hrot} fill={C.rice} opacity={0.75 * Math.min(1, glow)} />}
        </g>
      )}
    </g>
  );
};

/** Rice grains: small blue capsules. */
export const Grain = ({p, a = 0, s = 1, o = 1}: {p: P; a?: number; s?: number; o?: number}) => (
  <ellipse cx={p[0]} cy={p[1]} rx={5.2 * s} ry={2.6 * s} transform={`rotate(${a} ${p[0]} ${p[1]})`} fill={C.rice} stroke={C.riceHi} strokeWidth={1} vectorEffect="non-scaling-stroke" opacity={o} />
);

// ---------------------------------------------------------------------------------------------------------------
// FIGURES: one joint rig for the monkey and the outline person

export type Joints = {
  hip: P; chest: P; head: P;
  eN: P; wN: P; eF: P; wF: P;
  kN: P; aN: P; tN: P; kF: P; aF: P; tF: P;
};
export const lerpJ = (a: Joints, b: Joints, t: number): Joints =>
  Object.fromEntries((Object.keys(a) as (keyof Joints)[]).map((k) => [k, mixP(a[k], b[k], t)])) as Joints;
export const placeJ = (j: Joints, at: P, s: number, flip = 1): Joints =>
  Object.fromEntries((Object.keys(j) as (keyof Joints)[]).map((k) => [k, [at[0] + j[k][0] * s * flip, at[1] + j[k][1] * s] as P])) as Joints;

/** Monkey poses, ground point (0, 0), facing +x, units before scale. */
export const MONKEY: Record<'reach' | 'pull' | 'brace' | 'sit' | 'leap', Joints> = {
  reach: {hip: [-12, -46], chest: [24, -112], head: [58, -146], eN: [56, -82], wN: [96, -60], eF: [34, -66], wF: [40, -28], kN: [26, -30], aN: [16, -4], tN: [44, -2], kF: [14, -34], aF: [2, -4], tF: [28, -2]},
  pull: {hip: [-30, -44], chest: [-2, -112], head: [24, -150], eN: [40, -86], wN: [80, -70], eF: [20, -80], wF: [44, -94], kN: [18, -36], aN: [36, -4], tN: [60, -2], kF: [4, -36], aF: [18, -4], tF: [42, -2]},
  brace: {hip: [-36, -42], chest: [-10, -108], head: [12, -146], eN: [36, -84], wN: [76, -70], eF: [16, -78], wF: [40, -92], kN: [16, -34], aN: [40, -4], tN: [64, -2], kF: [0, -34], aF: [22, -4], tF: [46, -2]},
  sit: {hip: [-10, -42], chest: [8, -116], head: [30, -154], eN: [30, -76], wN: [44, -44], eF: [22, -74], wF: [34, -40], kN: [30, -36], aN: [26, -4], tN: [52, -2], kF: [18, -38], aF: [12, -4], tF: [38, -2]},
  leap: {hip: [-6, -70], chest: [44, -112], head: [84, -132], eN: [70, -88], wN: [96, -66], eF: [56, -96], wF: [86, -84], kN: [-30, -56], aN: [-60, -40], tN: [-78, -30], kF: [-22, -40], aF: [-48, -16], tF: [-70, -10]},
};
export const MS = 1.72; // monkey scale in the fable world
export const ARM = {u: 72, f: 68};

export type Face = 'calm' | 'look' | 'strain' | 'panic' | 'relief';

/** Hand: open (0) to fist (1), at wrist w pointing along ang. A fist shows its four curled fingers and the thumb. */
export const Hand = ({w, ang, fist, s, dark = false}: {w: P; ang: number; fist: number; s: number; dark?: boolean}) => {
  const fill = dark ? C.furD : C.fur;
  const dir = unit(ang);
  const perp: P = [-dir[1], dir[0]];
  const at = (a: number, b: number): P => [w[0] + dir[0] * a * s + perp[0] * b * s, w[1] + dir[1] * a * s + perp[1] * b * s];
  const palm = at(9, 0);
  const fingers = [-0.5, -0.17, 0.17, 0.5].map((k, i) => {
    const a = ang + k * mix(0.9, 0.2, fist);
    const l = mix(17, 6, fist) * s;
    const base = add(palm, [unit(a)[0] * 8 * s, unit(a)[1] * 8 * s]);
    return <path key={i} d={taper(base, 3.4 * s, add(base, [unit(a)[0] * l, unit(a)[1] * l]), 2.8 * s)} fill={C.face} {...outline} />;
  });
  if (fist <= 0.5) {
    return (
      <g>
        {fingers}
        <circle cx={palm[0]} cy={palm[1]} r={mix(9, 11.5, fist) * s} fill={C.face} {...outline} />
      </g>
    );
  }
  // the back of the fist, the four curled fingers across its front, the thumb folded over
  return (
    <g>
      <ellipse cx={palm[0]} cy={palm[1]} rx={12.5 * s} ry={11.5 * s} transform={`rotate(${(ang * 180) / Math.PI} ${palm[0]} ${palm[1]})`} fill={fill} {...outline} />
      {[-1.5, -0.5, 0.5, 1.5].map((k, i) => {
        const b = at(17.5, k * 5.3);
        return <ellipse key={i} cx={b[0]} cy={b[1]} rx={4.4 * s} ry={2.9 * s} transform={`rotate(${(ang * 180) / Math.PI} ${b[0]} ${b[1]})`} fill={C.face} {...outline} />;
      })}
      <path d={taper(at(5, -10), 3.6 * s, at(14, -3.5), 3.1 * s)} fill={C.face} {...outline} />
    </g>
  );
};

export const Monkey = ({j, s = MS, face = 'calm', flip = 1, armInto, handOut = false, fistN = 0, hideNearHand = false}: {j: Joints; s?: number; face?: Face; flip?: number; armInto?: P; handOut?: boolean; fistN?: number; hideNearHand?: boolean}) => {
  // Near arm: IK to a world point (the hole) when given.
  let eN = j.eN;
  let wN = j.wN;
  if (armInto) {
    const r = ik(j.chest, armInto, ARM.u * s, ARM.f * s, -flip);
    eN = r.e;
    wN = r.w;
  }
  const r = (v: number) => v * s;
  const limb = (a: P, b: P, ra: number, rb: number, dark = false) => <path d={taper(a, r(ra), b, r(rb))} fill={dark ? C.furD : C.fur} {...outline} />;
  const hd = j.head;
  const fx = (v: number) => hd[0] + r(v) * flip;
  const tailBase: P = [j.hip[0] - r(26) * flip, j.hip[1] + r(6)];
  return (
    <g>
      <path d={ribbon(tailBase, [tailBase[0] - r(80) * flip, tailBase[1] + r(40)], [tailBase[0] - r(70) * flip, tailBase[1] - r(70)], r(6), r(3))} fill={C.furD} {...outline} />
      {limb(j.hip, j.kF, 12, 9, true)}
      {limb(j.kF, j.aF, 9, 7, true)}
      {limb(j.aF, j.tF, 6, 5, true)}
      {limb(j.chest, j.eF, 9, 7.5, true)}
      {limb(j.eF, j.wF, 7.5, 6.5, true)}
      <Hand w={j.wF} ang={Math.atan2(j.wF[1] - j.eF[1], j.wF[0] - j.eF[0])} fist={0.6} s={s * 0.9} dark />
      <path d={taper(j.hip, r(30), j.chest, r(24))} fill={C.fur} {...outline} />
      <path d={taper(add(j.hip, [r(8) * flip, r(-4)]), r(18), add(j.chest, [r(10) * flip, r(4)]), r(12))} fill={C.face} opacity={0.5} />
      {limb(j.hip, j.kN, 13, 10)}
      {limb(j.kN, j.aN, 10, 7.5)}
      {limb(j.aN, j.tN, 6.5, 5.5)}
      {/* head */}
      <circle cx={fx(-24)} cy={hd[1] - r(6)} r={r(11)} fill={C.face} {...outline} />
      <circle cx={hd[0]} cy={hd[1]} r={r(30)} fill={C.fur} {...outline} />
      <ellipse cx={fx(13)} cy={hd[1] + r(6)} rx={r(20)} ry={r(17)} fill={C.face} {...outline} />
      <ellipse cx={fx(4)} cy={hd[1] - r(12)} rx={r(17)} ry={r(10)} fill={C.face} opacity={0.9} />
      {/* eye */}
      {face === 'panic' ? (
        <g>
          <circle cx={fx(10)} cy={hd[1] - r(11)} r={r(7)} fill="#F4F1EA" {...outline} />
          <circle cx={fx(12)} cy={hd[1] - r(11)} r={r(2.6)} fill={C.eye} />
        </g>
      ) : face === 'relief' ? (
        <path d={`M ${fx(5)} ${hd[1] - r(10)} q ${r(5) * flip} ${r(-5)} ${r(10) * flip} 0`} {...outline} fill="none" stroke={C.eye} />
      ) : (
        <g>
          <ellipse cx={fx(10)} cy={hd[1] - r(10)} rx={r(3.6)} ry={r(4.4)} fill={C.eye} />
          <circle cx={fx(11.2)} cy={hd[1] - r(11.6)} r={r(1.2)} fill="#fff" />
        </g>
      )}
      {/* brow */}
      <path
        d={`M ${fx(3)} ${hd[1] - r(face === 'panic' || face === 'strain' ? 22 : 19)} L ${fx(17)} ${hd[1] - r(face === 'strain' ? 17 : face === 'panic' ? 24 : 20)}`}
        stroke={C.eye}
        strokeWidth={r(2.4)}
        strokeLinecap="round"
        fill="none"
      />
      {/* mouth */}
      {face === 'panic' ? (
        <ellipse cx={fx(19)} cy={hd[1] + r(13)} rx={r(5)} ry={r(6.5)} fill={C.eye} />
      ) : face === 'strain' ? (
        <path d={`M ${fx(12)} ${hd[1] + r(13)} l ${r(4) * flip} ${r(-2)} l ${r(4) * flip} ${r(2)} l ${r(4) * flip} ${r(-2)}`} stroke={C.eye} strokeWidth={r(2)} fill="none" strokeLinecap="round" />
      ) : (
        <path d={`M ${fx(13)} ${hd[1] + r(13)} q ${r(6) * flip} ${r(face === 'relief' ? 4 : 1)} ${r(11) * flip} ${r(-1)}`} stroke={C.eye} strokeWidth={r(2)} fill="none" strokeLinecap="round" />
      )}
      <circle cx={fx(27)} cy={hd[1] + r(2)} r={r(1.8)} fill={C.eye} />
      {/* near arm */}
      {limb(j.chest, eN, 10, 8.5)}
      {limb(eN, wN, 8.5, 7)}
      {!hideNearHand && (!armInto || handOut) && <Hand w={wN} ang={Math.atan2(wN[1] - eN[1], wN[0] - eN[0])} fist={fistN} s={s} />}
    </g>
  );
};

/** Outline person (the mirror world): dark fill, light outline, no face. Same joints, human proportions. */
export const PERSON: Record<'crouch' | 'stand' | 'grip', Joints> = {
  crouch: {hip: [-14, -70], chest: [16, -176], head: [40, -222], eN: [64, -128], wN: [108, -96], eF: [36, -120], wF: [52, -78], kN: [40, -40], aN: [22, -4], tN: [50, -2], kF: [26, -44], aF: [6, -4], tF: [34, -2]},
  stand: {hip: [0, -150], chest: [6, -270], head: [12, -318], eN: [30, -214], wN: [58, -190], eF: [20, -214], wF: [50, -194], kN: [6, -78], aN: [2, -4], tN: [30, -2], kF: [-6, -78], aF: [-12, -4], tF: [16, -2]},
  grip: {hip: [0, -150], chest: [8, -270], head: [16, -316], eN: [36, -218], wN: [66, -200], eF: [24, -220], wF: [58, -206], kN: [6, -78], aN: [2, -4], tN: [30, -2], kF: [-6, -78], aF: [-12, -4], tF: [16, -2]},
};
export const Person = ({j, s = 1, draw = 1, armTo, fist = 1}: {j: Joints; s?: number; draw?: number; armTo?: P; fist?: number}) => {
  const r = (v: number) => v * s;
  let eN = j.eN;
  let wN = j.wN;
  if (armTo) {
    const k = ik(j.chest, armTo, 70 * s, 66 * s, -1);
    eN = k.e;
    wN = k.w;
  }
  const st = {...outline, strokeDasharray: draw < 1 ? '2000' : undefined, strokeDashoffset: draw < 1 ? 2000 * (1 - draw) : undefined};
  const limb = (a: P, b: P, ra: number, rb: number) => <path d={taper(a, r(ra), b, r(rb))} fill={C.person} fillOpacity={draw} {...st} />;
  return (
    <g>
      {limb(j.hip, j.kF, 13, 11)}
      {limb(j.kF, j.aF, 11, 9)}
      {limb(j.aF, j.tF, 7, 6)}
      {limb(j.chest, j.eF, 11, 9)}
      {limb(j.eF, j.wF, 9, 8)}
      <path d={taper(j.hip, r(26), j.chest, r(32))} fill={C.person} fillOpacity={draw} {...st} />
      {limb(j.hip, j.kN, 14, 12)}
      {limb(j.kN, j.aN, 12, 9)}
      {limb(j.aN, j.tN, 7, 6)}
      <circle cx={j.head[0]} cy={j.head[1]} r={r(30)} fill={C.person} fillOpacity={draw} {...st} />
      {limb(j.chest, eN, 11, 9)}
      {limb(eN, wN, 9, 8)}
      <circle cx={wN[0]} cy={wN[1]} r={r(mix(10, 13, fist))} fill={C.person} fillOpacity={draw} {...st} />
    </g>
  );
};

/** The hunter: faceless, hat and long coat. Ground point at (x, y), walking phase ph. */
export const Hunter = ({x, y, s = 1, ph = 0, walk = 0}: {x: number; y: number; s?: number; ph?: number; walk?: number}) => {
  const r = (v: number) => v * s;
  const sw = Math.sin(ph) * 0.42 * walk;
  const leg = (a: number, dark: boolean) => {
    const hip: P = [x, y - r(150)];
    const foot: P = [x + Math.sin(a) * r(150), y - r(8)];
    return <path d={taper(hip, r(16), foot, r(12))} fill={dark ? '#080D18' : C.hunter} {...outline} />;
  };
  // He walks to the left: the staff is in his front hand, the sack hangs on his back (+x).
  const front: P = [x - r(62) - sw * r(26), y - r(206)];
  const staffTop: P = [front[0] - r(4), front[1] - r(150)];
  const staffFoot: P = [front[0] - r(26) - sw * r(40), y - r(2)];
  return (
    <g>
      {/* the sack on his back, behind the coat */}
      <path d={`M ${x + r(26)} ${y - r(318)} C ${x + r(120)} ${y - r(316)} ${x + r(132)} ${y - r(226)} ${x + r(96)} ${y - r(196)} C ${x + r(70)} ${y - r(176)} ${x + r(40)} ${y - r(200)} ${x + r(34)} ${y - r(236)} Z`} fill="#3A3226" {...outline} />
      {leg(-sw, true)}
      {leg(sw, false)}
      {/* a long coat, flared at the hem, belted */}
      <path d={`M ${x - r(40)} ${y - r(332)} L ${x + r(42)} ${y - r(332)} Q ${x + r(58)} ${y - r(230)} ${x + r(78)} ${y - r(112)} L ${x - r(74)} ${y - r(112)} Q ${x - r(56)} ${y - r(230)} ${x - r(40)} ${y - r(332)} Z`} fill={C.hunter} {...outline} />
      <path d={`M ${x - r(52)} ${y - r(236)} L ${x + r(54)} ${y - r(236)}`} {...outline} strokeOpacity={0.5} fill="none" />
      <path d={`M ${x + r(26)} ${y - r(330)} L ${x - r(30)} ${y - r(238)}`} {...outline} strokeOpacity={0.45} fill="none" />
      {/* the staff, then the front arm holding it */}
      <path d={`M ${staffTop[0]} ${staffTop[1]} L ${staffFoot[0]} ${staffFoot[1]}`} stroke="#5B4A36" strokeWidth={r(9)} strokeLinecap="round" />
      <path d={`M ${staffTop[0]} ${staffTop[1]} L ${staffFoot[0]} ${staffFoot[1]}`} {...outline} strokeOpacity={0.6} fill="none" />
      <path d={taper([x - r(28), y - r(318)], r(14), front, r(11))} fill={C.hunter} {...outline} />
      <circle cx={front[0]} cy={front[1]} r={r(11)} fill={C.skin} {...outline} />
      <circle cx={x - r(2)} cy={y - r(364)} r={r(30)} fill="#060A14" {...outline} />
      <path d={`M ${x - r(32)} ${y - r(384)} Q ${x - r(2)} ${y - r(452)} ${x + r(28)} ${y - r(384)} Z`} fill={C.hunter} {...outline} />
      <ellipse cx={x - r(2)} cy={y - r(384)} rx={r(74)} ry={r(12)} fill={C.hunter} {...outline} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The hunter's hands in the close-ups. Drawn in the hand's own frame: wrist at (0, 0), the hand pointing along +x,
// the thumb on the +y side; things held in the fist (a knife, a sack) cross it at x = 56 and are drawn underneath.

export const HS = 1.35; // hand scale in the fable world
const FIST = (
  <g>
    <path d="M -2 -25 C 16 -31 38 -31 52 -26 C 62 -20 64 18 54 25 C 40 31 16 31 -2 25 Z" fill={C.skin} {...outline} />
    {[-25, -12.5, 0, 12.5].map((y, i) => (
      <rect key={i} x={45} y={y} width={22} height={12.5} rx={6} fill={C.skin} {...outline} />
    ))}
    <path d={taper([14, 21], 8, [50, 16], 7)} fill={C.skin} {...outline} />
  </g>
);
const OPEN = (
  <g>
    {[[-19, -10, 34], [-6.5, -3, 42], [6.5, 3, 46], [19, 10, 41]].map(([y, a, l], i) => {
      const r = (a * Math.PI) / 180;
      return <path key={i} d={taper([50, y], 7.2, [50 + Math.cos(r) * l, y + Math.sin(r) * l], 6.2)} fill={C.skin} {...outline} />;
    })}
    <path d="M -2 -25 C 18 -30 44 -30 56 -24 L 58 24 C 44 30 18 30 -2 25 Z" fill={C.skin} {...outline} />
    <path d={taper([16, 20], 8.4, [40, 44], 7)} fill={C.skin} {...outline} />
  </g>
);

/** The hunter's sleeve (from the elbow `from`) and hand (wrist `w`, pointing along `ang` degrees). */
export const HunterHand = ({from, w, ang, pose, item}: {from: P; w: P; ang: number; pose: 'open' | 'fist'; item?: ReactNode}) => (
  <g>
    <path d={taper(from, 34 * HS, w, 23 * HS)} fill={C.hunter} {...outline} />
    <g transform={`translate(${w[0].toFixed(1)} ${w[1].toFixed(1)}) rotate(${ang.toFixed(2)}) scale(${HS})`}>
      {item}
      {pose === 'open' ? OPEN : FIST}
      <rect x={-17} y={-28} width={19} height={56} rx={7} fill={C.cuff} {...outline} />
    </g>
  </g>
);

/** A knife held point-down (in the hand's frame); its tip is at KNIFE_TIP. */
export const KNIFE_TIP: P = [56, -104];
export const KnifeItem = (
  <g>
    <rect x={49} y={-30} width={14} height={72} rx={5} fill="#6B4A2E" {...outline} />
    <rect x={43} y={-39} width={26} height={9} rx={3} fill="#5D6878" {...outline} />
    <path d="M 48 -39 L 64 -39 L 63 -78 Q 61 -94 56 -104 Q 50 -92 48 -80 Z" fill={C.blade} {...outline} />
    <path d="M 53 -44 L 53 -86" stroke="#8C97A8" {...thin(1.6)} />
  </g>
);

/** A small rice sack held by its lower half (in the hand's frame), its open mouth at SACK_MOUTH. `rice` 1..0. */
export const SACK_MOUTH: P = [56, -100];
export const SackItem = ({rice = 1}: {rice?: number}) => (
  <g>
    {/* a bulging burlap body, cinched at the neck */}
    <path d="M 34 24 Q 30 47 56 48 Q 82 47 78 24 C 106 2 110 -52 88 -76 Q 82 -82 84 -88 L 28 -88 Q 30 -82 24 -76 C 2 -52 6 2 34 24 Z" fill={C.sack} {...outline} />
    <path d="M 14 -50 Q 56 -42 98 -50 M 12 -20 Q 56 -12 100 -20 M 22 8 Q 56 15 90 8" stroke={C.sackD} {...thin(1.6)} />
    <path d="M 40 -84 Q 34 -40 42 20 M 72 -84 Q 78 -40 70 20" stroke={C.sackD} {...thin(1.4)} opacity={0.6} />
    {/* the tie round the neck, its end hanging */}
    <path d="M 26 -82 Q 56 -74 86 -82" stroke={C.rope} strokeWidth={4} vectorEffect="non-scaling-stroke" fill="none" />
    <path d="M 84 -80 Q 98 -70 94 -54" stroke={C.rope} strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinecap="round" fill="none" />
    {/* the open mouth, rolled over, with the rice heaped in it */}
    <ellipse cx={56} cy={-100} rx={40} ry={10} fill={C.sackIn} {...outline} />
    {rice > 0.02 && (
      <g>
        <path d={`M 20 -100 Q 56 ${(-100 - 34 * rice).toFixed(1)} 92 -100 Z`} fill={C.rice} stroke={C.riceHi} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
        {[[38, -104], [50, -111], [63, -110], [75, -104], [57, -104]].map(([x, y], i) => (
          <Grain key={i} p={[x, -100 + (y + 100) * rice]} a={i * 47} s={0.62} />
        ))}
      </g>
    )}
    <path d="M 15 -101 Q 56 -84 97 -101 L 95 -90 Q 56 -76 19 -90 Z" fill={C.sackRim} {...outline} />
  </g>
);

export const Label = ({x, y, size = 30, color = colors.text, weight = 600, anchor = 'middle', children, opacity = 1, family = fonts.heading, spacing = 0}: {x: number; y: number; size?: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; children: ReactNode; opacity?: number; family?: string; spacing?: number}) => (
  <text x={x} y={y} fontFamily={family} fontWeight={weight} fontSize={size} fill={color} textAnchor={anchor} opacity={opacity} letterSpacing={spacing}>
    {children}
  </text>
);
