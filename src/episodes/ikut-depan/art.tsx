/**
 * ikut-depan drawings: Fabre's garden at night in the analogy format's look (flat fills, one thin light outline that
 * keeps its width at any zoom). The only saturated colour in the fable is the silk thread (electric blue): the thing
 * every caterpillar follows. Red only marks a loss.
 *
 * Drawn from Fabre's account (The Life of the Caterpillar, ch. III): a big terracotta palm-vase whose rim is 1,35 m
 * round (here 1 cm ≈ 10 units), a ring of pine processionary caterpillars nose to tail on its rim, each walking on the
 * silk thread the one in front laid; a pine branch within a hand's breadth.
 */
import type {ReactNode} from 'react';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {add, C as GC, clamp01, lerpColor, LINE, mix, mixP, type P, rnd, Sky, SW} from '../genggam-rugi/art';

export {add, clamp01, lerpColor, LINE, mix, mixP, type P, rnd, Sky, SW};

export const D = {
  night0: GC.night0, night1: GC.night1, night2: GC.night2,
  ground: '#0E1829', groundD: '#0A1222', wall: '#121D31', wallD: '#0D1627', pineFar: '#0A1527', pineMid: '#0E1A2E',
  pot: '#6E4A3A', potD: '#4A3127', potL: '#8C6450', potIn: '#120A08', soil: '#1E140F',
  frond: '#3E4C3A', frondD: '#2A3529', frondL: '#56664F',
  body: '#7A6650', bodyD: '#54453A', patch: '#B08D5E', hair: '#DCD2BE', head: '#241B16',
  pine: '#4E5E45', pineD: '#36432F', bark: '#3A2E26', nest: '#DDE4EE',
  thread: colors.electric, threadHi: colors.light,
  coin: '#0F213F', coinD: '#0A1730', coinEdge: '#1B3866',
  person: '#0B1730', personLine: '#A8BDD8',
  card: '#EDE6D6', ink: '#101828',
  red: colors.negative,
} as const;

const f1 = (n: number) => n.toFixed(1);
const pt = (p: P) => `${f1(p[0])} ${f1(p[1])}`;
export const HORIZON_Y = 1150;

// ---------------------------------------------------------------------------------------------------------------
// The pot and its rim (the track)

export const RIM: P = [540, 1010];
export const RX = 300;
export const RY = 80;
export const LIP = 16;
export const BASE_Y = 1450;
/** Pot radius at height y (the profile of a classical palm-vase): neck, belly, foot. */
export const potR = (y: number) => {
  const k: Array<[number, number]> = [[RIM[1], RX + LIP], [RIM[1] + 22, RX + 6], [1080, 282], [1210, 302], [1330, 262], [BASE_Y, 196]];
  if (y <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) {
    if (y <= k[i + 1][0]) {
      const t = (y - k[i][0]) / (k[i + 1][0] - k[i][0]);
      const s = t * t * (3 - 2 * t);
      return mix(k[i][1], k[i + 1][1], s);
    }
  }
  return k[k.length - 1][1];
};
export const rimPt = (th: number, rx = RX, ry = RY, c: P = RIM): P => [c[0] + rx * Math.cos(th), c[1] + ry * Math.sin(th)];
/** A point on the pot's surface at azimuth th and height y. */
export const surfPt = (th: number, y: number): P => {
  const r = potR(y);
  return [RIM[0] + r * Math.cos(th), y + r * (RY / RX) * Math.sin(th)];
};

// arc length along the rim ellipse, from th = 0, increasing th (clockwise on screen)
const NS = 1440;
const ARC: number[] = (() => {
  const a = [0];
  let prev = rimPt(0);
  for (let i = 1; i <= NS; i++) {
    const p = rimPt((i / NS) * Math.PI * 2);
    a.push(a[i - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1]));
    prev = p;
  }
  return a;
})();
export const PER = ARC[NS];
const thAtArc = (s: number) => {
  const m = ((s % PER) + PER) % PER;
  let lo = 0;
  let hi = NS;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (ARC[mid] <= m) lo = mid;
    else hi = mid;
  }
  const t = (m - ARC[lo]) / Math.max(1e-6, ARC[hi] - ARC[lo]);
  return ((lo + t) / NS) * Math.PI * 2;
};
export const arcAtTh = (th: number) => {
  const m = ((th % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const x = (m / (Math.PI * 2)) * NS;
  const i = Math.floor(x);
  return mix(ARC[i], ARC[Math.min(NS, i + 1)], x - i);
};
export const rimAtArc = (s: number): P => rimPt(thAtArc(s));

/** A polyline with lengths, for the climb and the descent. */
export type Track = {pts: P[]; cum: number[]; len: number};
export const track = (pts: P[]): Track => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return {pts, cum, len: cum[cum.length - 1]};
};
export const onTrack = (t: Track, s: number): P => {
  if (s <= 0) {
    const a = t.pts[0];
    const b = t.pts[1];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [a[0] + ((b[0] - a[0]) / l) * s, a[1] + ((b[1] - a[1]) / l) * s];
  }
  if (s >= t.len) {
    const n = t.pts.length;
    const a = t.pts[n - 2];
    const b = t.pts[n - 1];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [b[0] + ((b[0] - a[0]) / l) * (s - t.len), b[1] + ((b[1] - a[1]) / l) * (s - t.len)];
  }
  let i = 1;
  while (t.cum[i] < s) i++;
  const k = (s - t.cum[i - 1]) / Math.max(1e-6, t.cum[i] - t.cum[i - 1]);
  return mixP(t.pts[i - 1], t.pts[i], k);
};

/** The way up (front right of the pot) and the way down (front left, toward the pine with the nest). */
export const TH_IN = 0.95;
export const TH_OUT = 2.35;
const climbPts = (): P[] => {
  const pts: P[] = [[1240, 1520], [1080, 1500], [940, 1478]];
  for (let y = BASE_Y; y >= RIM[1] + 4; y -= 18) pts.push(surfPt(TH_IN, y));
  pts.push(rimPt(TH_IN));
  return pts;
};
export const CLIMB = track(climbPts());
const descentPts = (): P[] => {
  const pts: P[] = [rimPt(TH_OUT)];
  for (let y = RIM[1] + 10; y <= BASE_Y; y += 18) pts.push(surfPt(TH_OUT + 0.08 * ((y - RIM[1]) / (BASE_Y - RIM[1])), y));
  pts.push([150, 1488], [-60, 1500], [-250, 1494], [-380, 1492], [-404, 1470], [-404, 1380]);
  return pts;
};
export const DESCENT = track(descentPts());

// ---------------------------------------------------------------------------------------------------------------
// Garden at night

export const Garden = ({dusk = 0, id, moon}: {dusk?: number; id: string; moon?: P}) => (
  <g>
    <Sky dawn={dusk} id={id} moon={moon} />
    {/* far pines */}
    {Array.from({length: 9}, (_, i) => {
      const x = -520 + i * 260 + rnd(i + 3) * 90;
      const h = 420 + rnd(i + 11) * 260;
      const w = 120 + rnd(i + 19) * 60;
      const y = HORIZON_Y - 60;
      return (
        <g key={i}>
          <path d={`M ${x} ${y - h} ${Array.from({length: 5}, (_, k) => {
            const yy = y - h + ((k + 1) * h) / 5.4;
            const ww = (w * (k + 1)) / 5;
            return `L ${x + ww} ${yy} L ${x + ww * 0.45} ${yy - 8}`;
          }).join(' ')} L ${x + w * 0.2} ${y} L ${x - w * 0.2} ${y} ${Array.from({length: 5}, (_, k) => {
            const kk = 4 - k;
            const yy = y - h + ((kk + 1) * h) / 5.4;
            const ww = (w * (kk + 1)) / 5;
            return `L ${x - ww * 0.45} ${yy - 8} L ${x - ww} ${yy}`;
          }).join(' ')} Z`} fill={lerpColor(D.pineFar, '#1A2942', dusk)} stroke={LINE} strokeWidth={SW} vectorEffect="non-scaling-stroke" strokeOpacity={0.14} strokeLinejoin="round" />
        </g>
      );
    })}
    {/* low garden wall */}
    <rect x={-1400} y={HORIZON_Y - 70} width={3880} height={80} fill={lerpColor(D.wall, '#1C2B45', dusk)} />
    {Array.from({length: 34}, (_, i) => (
      <path key={i} d={`M ${-1400 + i * 115 + (i % 2) * 40} ${HORIZON_Y - 70} l 0 80`} stroke={LINE} strokeOpacity={0.08} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
    ))}
    <path d={`M -1400 ${HORIZON_Y - 70} L 2480 ${HORIZON_Y - 70}`} stroke={LINE} strokeOpacity={0.2} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
    {/* ground */}
    <rect x={-1400} y={HORIZON_Y + 10} width={3880} height={1600} fill={lerpColor(D.ground, '#1A2236', dusk)} />
    <path d={`M -1400 ${HORIZON_Y + 10} L 2480 ${HORIZON_Y + 10}`} stroke={LINE} strokeOpacity={0.22} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
    {Array.from({length: 40}, (_, i) => {
      const x = -900 + rnd(i + 70) * 2700;
      const y = HORIZON_Y + 60 + rnd(i + 90) * 700;
      return <path key={i} d={`M ${x} ${y} l -7 -14 M ${x + 4} ${y} l 2 -18 M ${x + 8} ${y} l 8 -12`} stroke={LINE} strokeOpacity={0.2} strokeWidth={SW} vectorEffect="non-scaling-stroke" fill="none" />;
    })}
  </g>
);

/** The pine at the left with the silk nest (the way home): kept below y 800 so it never reaches the headline. */
export const NestPine = ({x = -420, y = 1500}: {x?: number; y?: number}) => {
  const tiers = [
    {ty: 800, w: 110},
    {ty: 880, w: 160},
    {ty: 970, w: 210},
    {ty: 1070, w: 250},
    {ty: 1170, w: 280},
  ];
  return (
    <g>
      <path d={`M ${x - 22} ${y} L ${x - 12} ${y - 640} L ${x + 12} ${y - 640} L ${x + 22} ${y} Z`} fill={D.bark} stroke={LINE} strokeWidth={SW} vectorEffect="non-scaling-stroke" strokeOpacity={0.5} />
      {tiers.map(({ty, w}, i) => (
        <path key={i} d={`M ${x} ${ty} L ${x + w} ${ty + 190} Q ${x} ${ty + 165} ${x - w} ${ty + 190} Z`} fill={i % 2 ? D.pine : D.pineD} stroke={LINE} strokeOpacity={0.3} strokeWidth={SW} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      ))}
      {/* the silk nest, hung at the edge of the foliage */}
      <path d={`M ${x + 150} ${1010} C ${x + 230} ${975} ${x + 310} ${1010} ${x + 300} ${1080} C ${x + 290} ${1140} ${x + 190} ${1150} ${x + 158} ${1095} Z`} fill={D.nest} fillOpacity={0.88} stroke={LINE} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
      {Array.from({length: 6}, (_, i) => (
        <path key={i} d={`M ${x + 170 + i * 22} ${1018 + (i % 2) * 8} q 10 40 -4 80`} stroke="#B9C6D8" strokeWidth={1.2} vectorEffect="non-scaling-stroke" fill="none" opacity={0.7} />
      ))}
    </g>
  );
};

/** The pine branch within a hand's breadth of the rim (the food). */
export const SPRIG_TIP: P = [985, 1040];
export const PineBranch = ({o = 1}: {o?: number}) => {
  const base: P = [1120, 1520];
  const ctrl: P = [1100, 1250];
  const q = (t: number): P => [(1 - t) ** 2 * base[0] + 2 * (1 - t) * t * ctrl[0] + t * t * SPRIG_TIP[0], (1 - t) ** 2 * base[1] + 2 * (1 - t) * t * ctrl[1] + t * t * SPRIG_TIP[1]];
  return (
    <g opacity={o}>
      <path d={`M ${pt(base)} Q ${pt(ctrl)} ${pt(SPRIG_TIP)}`} stroke={D.bark} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={`M ${pt(base)} Q ${pt(ctrl)} ${pt(SPRIG_TIP)}`} stroke={LINE} strokeOpacity={0.35} strokeWidth={SW} vectorEffect="non-scaling-stroke" fill="none" />
      {Array.from({length: 26}, (_, i) => {
        const t = 0.25 + (i / 26) * 0.78;
        const c = q(Math.min(1, t));
        const side = i % 2 ? 1 : -1;
        const len = 46 + rnd(i + 5) * 22;
        const a = -1.2 + side * (0.75 + rnd(i) * 0.3);
        return (
          <g key={i}>
            <path d={`M ${pt(c)} l ${f1(Math.cos(a) * len)} ${f1(Math.sin(a) * len)}`} stroke={i % 3 ? D.pine : D.pineD} strokeWidth={4} strokeLinecap="round" />
            <path d={`M ${pt(c)} l ${f1(Math.cos(a + side * 0.25) * len * 0.9)} ${f1(Math.sin(a + side * 0.25) * len * 0.9)}`} stroke={D.pine} strokeWidth={3} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

/** The pot (m = 0) or, in the mirror, the coin (m = 1): same rim, the body shrinks to the coin's edge. */
export const Pot = ({m = 0, part}: {m?: number; part: 'body' | 'rimBack' | 'rimFront'}) => {
  const base = mix(BASE_Y, RIM[1] + 46, m);
  const rAt = (y: number) => mix(potR(mix(RIM[1], BASE_Y, (y - RIM[1]) / (base - RIM[1]))), RX + LIP, m);
  const body = lerpColor(D.pot, D.coinD, m);
  const bodyD = lerpColor(D.potD, '#07101F', m);
  const lip = lerpColor(D.potL, D.coin, m);
  if (part === 'body') {
    const ys = Array.from({length: 26}, (_, i) => mix(RIM[1] + 8, base, i / 25));
    const right = ys.map((y) => [RIM[0] + rAt(y), y] as P);
    const left = ys.map((y) => [RIM[0] - rAt(y), y] as P).reverse();
    const rb = rAt(base);
    const bottom = Array.from({length: 21}, (_, i) => rimPt((i / 20) * Math.PI, rb, rb * (RY / RX), [RIM[0], base]));
    return (
      <g>
        <defs>
          <linearGradient id={`potShade${Math.round(m * 100)}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={bodyD} />
            <stop offset="0.38" stopColor={body} />
            <stop offset="0.7" stopColor={lerpColor(D.potL, D.coinEdge, m)} />
            <stop offset="1" stopColor={bodyD} />
          </linearGradient>
        </defs>
        <ellipse cx={RIM[0]} cy={base + 6} rx={rAt(base) * 1.15} ry={rAt(base) * 0.2} fill="#000000" opacity={0.35 * (1 - m)} />
        <path d={`M ${right.map(pt).join(' L ')} L ${bottom.map(pt).join(' L ')} L ${left.map(pt).join(' L ')} Z`} fill={`url(#potShade${Math.round(m * 100)})`} stroke={LINE} strokeWidth={SW} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        {/* two moulded bands on the belly */}
        {m < 0.95 &&
          [1150, 1290].map((y) => {
            const r = potR(y);
            const arc = Array.from({length: 21}, (_, i) => rimPt((i / 20) * Math.PI, r, r * (RY / RX), [RIM[0], y]));
            return <path key={y} d={`M ${arc.map(pt).join(' L ')}`} stroke={LINE} strokeOpacity={0.35 * (1 - m)} strokeWidth={SW} vectorEffect="non-scaling-stroke" fill="none" />;
          })}
        {/* the lip's front face */}
        <path d={`M ${Array.from({length: 33}, (_, i) => pt(rimPt((i / 32) * Math.PI, RX + LIP, RY + LIP * 0.27))).join(' L ')} L ${Array.from({length: 33}, (_, i) => pt(add(rimPt(Math.PI - (i / 32) * Math.PI, RX + LIP, RY + LIP * 0.27), [0, 22]))).join(' L ')} Z`} fill={lerpColor(D.potD, D.coinEdge, m)} stroke={LINE} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
      </g>
    );
  }
  const half = part === 'rimBack' ? [Math.PI, Math.PI * 2] : [0, Math.PI];
  if (part === 'rimBack')
    return (
      <g>
        {/* the lip (a ring) and the dark opening, or the coin's face */}
        <ellipse cx={RIM[0]} cy={RIM[1]} rx={RX + LIP} ry={RY + LIP * 0.27} fill={lip} stroke={LINE} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
        <ellipse cx={RIM[0]} cy={RIM[1]} rx={RX - LIP} ry={RY - LIP * 0.27} fill={lerpColor(D.potIn, D.coin, m)} stroke={LINE} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
        {m < 0.98 && <ellipse cx={RIM[0]} cy={RIM[1] + 10} rx={RX - LIP - 14} ry={RY - 14} fill={D.soil} opacity={1 - m} />}
        {m > 0.02 && (
          <g opacity={m}>
            <ellipse cx={RIM[0]} cy={RIM[1]} rx={RX - 70} ry={RY - 19} fill="none" stroke={colors.electric} strokeOpacity={0.5} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
            <ellipse cx={RIM[0]} cy={RIM[1]} rx={RX - 120} ry={RY - 32} fill="none" stroke={LINE} strokeOpacity={0.25} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
          </g>
        )}
        <path d={`M ${Array.from({length: 33}, (_, i) => pt(rimPt(half[0] + (i / 32) * Math.PI))).join(' L ')}`} fill="none" stroke={LINE} strokeOpacity={0} />
      </g>
    );
  return null;
};

/** The palm in the pot (Fabre: "Seven penetrated to the interior of the vase and climbed the palm"). */
export const Palm = ({o = 1, sway = 0}: {o?: number; sway?: number}) => {
  if (o <= 0.01) return null;
  const fronds = [
    {b: [520, 1000], t: [250, 860], c: [330, 760]},
    {b: [536, 1000], t: [400, 780], c: [420, 790]},
    {b: [552, 1000], t: [690, 770], c: [650, 780]},
    {b: [560, 1000], t: [830, 860], c: [770, 770]},
    {b: [540, 1000], t: [560, 740], c: [530, 820]},
  ] as Array<{b: P; t: P; c: P}>;
  return (
    <g opacity={o}>
      {fronds.map((fr, k) => {
        const tip: P = [fr.t[0] + sway * (k - 2) * 3, fr.t[1] + Math.abs(sway) * 2];
        const qq = (t: number): P => [(1 - t) ** 2 * fr.b[0] + 2 * (1 - t) * t * fr.c[0] + t * t * tip[0], (1 - t) ** 2 * fr.b[1] + 2 * (1 - t) * t * fr.c[1] + t * t * tip[1]];
        return (
          <g key={k}>
            {Array.from({length: 16}, (_, i) => {
              const t = 0.32 + (i / 16) * 0.66;
              const a = qq(t);
              const b2 = qq(Math.min(1, t + 0.02));
              const ang = Math.atan2(b2[1] - a[1], b2[0] - a[0]);
              const l = 70 * (1 - t * 0.6);
              return [1, -1].map((side) => {
                const aa = ang + side * 1.05 + 0.35;
                return <path key={`${i}${side}`} d={`M ${pt(a)} q ${f1(Math.cos(aa) * l * 0.5 - 6)} ${f1(Math.sin(aa) * l * 0.5 + 10)} ${f1(Math.cos(aa) * l)} ${f1(Math.sin(aa) * l + 24)}`} stroke={i % 2 ? D.frond : D.frondL} strokeWidth={7} strokeLinecap="round" fill="none" />;
              });
            })}
            <path d={`M ${pt(fr.b)} Q ${pt(fr.c)} ${pt(tip)}`} stroke={D.frondD} strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d={`M ${pt(fr.b)} Q ${pt(fr.c)} ${pt(tip)}`} stroke={LINE} strokeOpacity={0.3} strokeWidth={SW} vectorEffect="non-scaling-stroke" fill="none" />
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The caterpillar: K segments sampled backwards along its path from the head

export const SEGS = 9;
export const Caterpillar = ({segs, o = 1, glowHead = 0, check = 0, lost = 0, size = 1}: {segs: P[]; o?: number; glowHead?: number; check?: number; lost?: number; size?: number}) => {
  if (o <= 0.01) return null;
  const n = segs.length;
  const body = lost > 0 ? lerpColor(D.body, '#3A3F4C', lost) : D.body;
  return (
    <g opacity={o}>
      {segs
        .map((p, i) => ({p, i}))
        .reverse()
        .map(({p, i}) => {
          const prev = segs[Math.max(0, i - 1)];
          const next = segs[Math.min(n - 1, i + 1)];
          const ang = Math.atan2(prev[1] - next[1], prev[0] - next[0]);
          const r = size * (i === 0 ? 4.1 : mix(5.0, 3.6, i / (n - 1)));
          const nx = -Math.sin(ang);
          const ny = Math.cos(ang);
          return (
            <g key={i}>
              {i > 0 &&
                [1, -1].map((s) => (
                  <path key={s} d={`M ${f1(p[0] + nx * r * s * 0.6)} ${f1(p[1] + ny * r * s * 0.6)} l ${f1(size * (nx * s * 5.5 - Math.cos(ang) * 1.5))} ${f1(size * (ny * s * 5.5 - Math.sin(ang) * 1.5))}`} stroke={D.hair} strokeOpacity={0.75} strokeWidth={0.9} vectorEffect="non-scaling-stroke" />
                ))}
              <circle cx={p[0]} cy={p[1]} r={r} fill={i === 0 ? D.head : body} stroke={LINE} strokeOpacity={0.55} strokeWidth={1.1} vectorEffect="non-scaling-stroke" />
              {i > 0 && i < n - 1 && <ellipse cx={p[0] - nx * 1.2 * size} cy={p[1] - ny * 1.2 * size} rx={1.8 * size} ry={1.3 * size} fill={D.patch} opacity={0.9} />}
            </g>
          );
        })}
      {glowHead > 0 && <circle cx={segs[0][0]} cy={segs[0][1]} r={11 * size} fill="none" stroke={colors.light} strokeWidth={2.2} vectorEffect="non-scaling-stroke" opacity={glowHead} />}
      {check > 0 && (
        <g opacity={check} transform={`translate(${f1(segs[4][0])} ${f1(segs[4][1] - 26 * size)}) scale(${size * 1.45})`}>
          <circle r={7} fill={colors.positive} />
          <path d="M -3.4 0 l 2.4 2.4 l 4.4 -4.8" stroke="#FFFFFF" strokeWidth={1.6} fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </g>
      )}
    </g>
  );
};

/** The silk thread under the procession: a polyline drawn in blue with a soft glow. */
export const Thread = ({pts, o = 1, w = 1.6}: {pts: P[]; o?: number; w?: number}) => {
  if (pts.length < 2 || o <= 0.01) return null;
  const d = `M ${pts.map(pt).join(' L ')}`;
  return (
    <g opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={D.thread} strokeOpacity={0.28} strokeWidth={w * 4} vectorEffect="non-scaling-stroke" />
      <path d={d} stroke={D.threadHi} strokeWidth={w} vectorEffect="non-scaling-stroke" />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The mirror: an ISOTYPE person (outline, faceless)

export const Person = ({p, s = 1, o = 1, line = D.personLine, fill = D.person, dash, rise = 1}: {p: P; s?: number; o?: number; line?: string; fill?: string; dash?: string; rise?: number}) => {
  if (o <= 0.01) return null;
  return (
    <g transform={`translate(${f1(p[0])} ${f1(p[1])}) scale(${s} ${s * rise})`} opacity={o}>
      <circle cx={0} cy={-58} r={14} fill={fill} stroke={line} strokeDasharray={dash} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
      <path d="M -22 0 L -22 -26 Q -22 -40 -8 -40 L 8 -40 Q 22 -40 22 -26 L 22 0 Z" fill={fill} stroke={line} strokeDasharray={dash} strokeWidth={SW} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </g>
  );
};

export const Txt = ({x, y, size = 30, color = colors.text, weight = 600, anchor = 'middle', children, opacity = 1, family = fonts.heading}: {x: number; y: number; size?: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; children: ReactNode; opacity?: number; family?: string}) => (
  <text x={x} y={y} fontFamily={family} fontWeight={weight} fontSize={size} fill={color} textAnchor={anchor} opacity={opacity} style={{paintOrder: 'stroke'}} stroke="#050B18" strokeOpacity={0.8} strokeWidth={size * 0.12}>
    {children}
  </text>
);

export {clamp01 as c01};
