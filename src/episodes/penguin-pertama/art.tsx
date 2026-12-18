/**
 * penguin-pertama drawings: an Antarctic ice shelf in the analogy format's look (flat cool fills, one thin light
 * outline that keeps its width at any zoom). The world is cut through at the waterline so the viewer sees both what the
 * penguins see (the edge, the flat sea) and what they can't (the seal under the ice).
 *
 * Drawn from Oceana's account of Adélie penguins (S1): they crowd at the edge, none wants to go first, sometimes one
 * falls or is pushed in, and the others follow once it is seen swimming away safely. The leopard seal is the reason
 * given for the waiting ("thought to be"). The only saturated colour in the fable is the safe swimmer's wake (blue).
 */
import {type ReactNode, useId} from 'react';
import {colors} from '../../theme/colors';
import {clamp01, lerpColor, LINE, mix, mixP, outline, type P, rnd, SW} from '../genggam-rugi/art';

export {clamp01, lerpColor, LINE, mix, mixP, type P, rnd, SW};
export {Person, Txt} from '../alarm-palsu/art';

/** A new meme token: a plain coin with a four-point spark, no real coin's symbol (it is no particular token). */
export const Coin = ({p, s = 1, o = 1, rot = 0}: {p: P; s?: number; o?: number; rot?: number}) =>
  o <= 0.01 ? null : (
    <g transform={`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s})`} opacity={o}>
      <circle cx={0} cy={0} r={24} fill="#0F2A52" stroke={colors.electric} strokeWidth={3.5} />
      <circle cx={0} cy={0} r={16} fill="none" stroke={colors.light} strokeWidth={2} opacity={0.6} />
      <path d="M 0 -11 Q 2 -2 11 0 Q 2 2 0 11 Q -2 2 -11 0 Q -2 -2 0 -11 Z" fill={colors.light} />
    </g>
  );

export const K = {
  sky0: '#0E2346', sky1: '#2A4F80', sky2: '#7E9FC6', sky3: '#DCE7F1',
  sun: '#F4F1E6',
  ice: '#EEF4FA', iceL: '#FFFFFF', iceD: '#B9CBDD', iceFace: '#9FB8D0', iceDeep: '#5F85AA', berg: '#C9D8E8',
  sea: '#2C5C86', seaHi: '#5C8DB8', water0: '#1E4C74', water1: '#0F2C4B', water2: '#071629',
  peng: '#14171D', pengHi: '#39414E', belly: '#F4F2EC', bellyD: '#D5D2C9', beak: '#1D1F24', foot: '#E59A8C', eye: '#FFFFFF',
  seal: '#7A848F', sealD: '#4E5762', sealL: '#B8BFC6', spot: '#3D454F',
  wake: colors.electric, wakeHi: colors.light,
  night0: '#050B18', night1: '#0B1730', night2: '#16294C',
  red: colors.negative,
} as const;

const f1 = (n: number) => n.toFixed(1);
const ol = (o = 1) => ({...outline, strokeOpacity: o});

// ---------------------------------------------------------------------------------------------------------------
// The set: sky, distant bergs, the ice shelf with its edge, the sea cut through at the waterline

export const ICE_Y = 1150; // the ice surface the penguins stand on
export const WATER_Y = 1240; // the sea surface
export const EDGE_X = 640; // the shelf's front edge
export const SHELF_BOTTOM = 1560; // where the ice ends under water

export const Sky = ({id, line = 0, dusk = 0}: {id: string; line?: number; dusk?: number}) => {
  const c = (a: string, d: string) => lerpColor(lerpColor(a, d, dusk), K.night1, line);
  return (
    <g>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lerpColor(K.sky0, K.night0, line)} />
          <stop offset="0.45" stopColor={c(K.sky1, '#23345E')} />
          <stop offset="0.8" stopColor={c(K.sky2, '#7C6F96')} />
          <stop offset="1" stopColor={lerpColor(lerpColor(K.sky3, '#E8B9A0', dusk), K.night2, line)} />
        </linearGradient>
      </defs>
      <rect x={-3000} y={-800} width={9000} height={WATER_Y + 800} fill={`url(#sky${id})`} />
      <circle cx={1520} cy={1020} r={46} fill={K.sun} opacity={(1 - line) * 0.9} />
      <circle cx={1520} cy={1020} r={160} fill={K.sun} opacity={(1 - line) * 0.12} />
      {/* distant icebergs on the horizon */}
      {[
        [880, 70, 46],
        [1180, 120, 70],
        [1460, 60, 34],
        [1900, 160, 84],
        [-300, 140, 60],
      ].map(([x, w, h], i) => (
        <path key={i} d={`M ${x - w} ${WATER_Y} L ${x - w * 0.6} ${WATER_Y - h * 0.8} L ${x - w * 0.1} ${WATER_Y - h} L ${x + w * 0.5} ${WATER_Y - h * 0.7} L ${x + w} ${WATER_Y} Z`} fill={lerpColor(K.berg, K.night1, line)} {...ol(0.35 + line * 0.5)} />
      ))}
    </g>
  );
};

/** The sea, above and below the waterline. `murk` darkens the water (the question beat: you can't see under it). */
export const Sea = ({id, line = 0, murk = 0, f = 0}: {id: string; line?: number; murk?: number; f?: number}) => {
  const w = (c: string) => lerpColor(lerpColor(c, K.water2, murk * 0.7), K.night0, line * 0.85);
  const waves = Array.from({length: 22}, (_, i) => {
    const x = -1400 + i * 190 + Math.sin(f * 0.05 + i) * 18;
    return <path key={i} d={`M ${f1(x)} ${WATER_Y + 4} q 30 -8 60 0`} fill="none" stroke={lerpColor(K.seaHi, LINE, line)} strokeWidth={3} strokeLinecap="round" opacity={0.6} />;
  });
  return (
    <g>
      <defs>
        <linearGradient id={`water${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={w(K.water0)} />
          <stop offset="0.35" stopColor={w(K.water1)} />
          <stop offset="1" stopColor={w(K.water2)} />
        </linearGradient>
      </defs>
      <rect x={-3000} y={WATER_Y} width={9000} height={1900} fill={`url(#water${id})`} />
      {/* light shafts under the surface */}
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M ${700 + i * 260} ${WATER_Y} l 120 0 l -60 700 l -160 0 Z`} fill={K.seaHi} opacity={(1 - line) * (1 - murk) * 0.07} />
      ))}
      <path d={`M -3000 ${WATER_Y} L 6000 ${WATER_Y}`} stroke={lerpColor(K.seaHi, LINE, line)} strokeWidth={SW} vectorEffect="non-scaling-stroke" opacity={0.9} />
      {waves}
    </g>
  );
};

/** The ice shelf: flat top, the cliff face down to the water, and its blue underwater foot. */
export const Shelf = ({line = 0}: {line?: number}) => {
  const c = (x: string) => lerpColor(x, K.night1, line);
  const top = `M -3000 ${ICE_Y} L ${EDGE_X - 40} ${ICE_Y} Q ${EDGE_X - 10} ${ICE_Y - 2} ${EDGE_X} ${ICE_Y + 8} L ${EDGE_X + 6} ${WATER_Y} L -3000 ${WATER_Y} Z`;
  const under = `M -3000 ${WATER_Y} L ${EDGE_X + 6} ${WATER_Y} L ${EDGE_X + 30} ${WATER_Y + 120} L ${EDGE_X - 20} ${WATER_Y + 220} L ${EDGE_X - 60} ${SHELF_BOTTOM} L -3000 ${SHELF_BOTTOM} Z`;
  return (
    <g>
      <path d={under} fill={c(K.iceDeep)} opacity={0.75} {...ol(0.4 + line * 0.5)} />
      <path d={top} fill={c(K.ice)} {...ol(0.9)} />
      {/* the cliff face, shaded */}
      <path d={`M ${EDGE_X - 70} ${ICE_Y + 18} L ${EDGE_X} ${ICE_Y + 8} L ${EDGE_X + 6} ${WATER_Y} L ${EDGE_X - 80} ${WATER_Y} Z`} fill={c(K.iceFace)} opacity={0.9} />
      {/* snow texture on top */}
      {Array.from({length: 14}, (_, i) => (
        <path key={i} d={`M ${-1200 + i * 130 + rnd(i) * 60} ${ICE_Y + 26 + rnd(i + 9) * 40} q 30 -6 60 0`} fill="none" stroke={c(K.iceD)} strokeWidth={3} strokeLinecap="round" opacity={0.7 * (1 - line)} />
      ))}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The Adélie penguin: feet at (0, 0), facing +x, ~150 units tall. Black back and head, white belly, the white eye ring.
// `tilt` rotates the whole bird about its middle (a lean, a hop, a tumble). With `swim` ≥ 0.5 it is drawn as a
// swimmer instead (SwimPenguin): `p` is then the body's centre and `tilt` its heading.

export const Penguin = ({p, s = 1, flip = 1, tilt = 0, flap = 0, o = 1, line = 0, swim = 0, look = 0, tag}: {p: P; s?: number; flip?: number; tilt?: number; flap?: number; o?: number; line?: number; swim?: number; look?: number; tag?: ReactNode}) => {
  if (o <= 0.01) return null;
  if (swim >= 0.5) return <SwimPenguin p={p} s={s} flip={flip} heading={tilt} stroke={flap} o={o} line={line} tag={tag} />;
  const c = (x: string) => lerpColor(x, K.night1, line);
  const back = c(K.peng);
  const belly = lerpColor(K.belly, K.night2, line);
  const rot = tilt;
  const fa = mix(-8 + flap * 34, 60, swim); // flipper angle
  return (
    <g transform={`translate(${f1(p[0])} ${f1(p[1])}) scale(${s * flip} ${s}) rotate(${f1(rot)} 0 -62)`} opacity={o}>
      {/* feet */}
      {swim < 0.5 && (
        <g>
          <ellipse cx={-6} cy={-2} rx={14} ry={5} fill={c(K.foot)} {...ol(0.6)} />
          <ellipse cx={14} cy={-2} rx={14} ry={5} fill={c(K.foot)} {...ol(0.6)} />
        </g>
      )}
      {/* tail */}
      <path d="M -26 -20 L -40 -2 L -18 -12 Z" fill={back} {...ol(0.7)} />
      {/* body */}
      <path d="M 0 -122 C 34 -122 40 -70 34 -36 C 28 -6 14 0 0 0 C -18 0 -34 -10 -36 -40 C -40 -80 -30 -122 0 -122 Z" fill={back} {...ol()} />
      <path d="M 14 -104 C 36 -96 38 -60 30 -32 C 24 -10 12 -4 2 -4 C 10 -30 12 -70 14 -104 Z" fill={belly} />
      {/* head */}
      <circle cx={6 + look * 2} cy={-128 - look * 4} r={21} fill={back} {...ol()} />
      <circle cx={16 + look * 3} cy={-132 - look * 4} r={6.4} fill={lerpColor(K.eye, LINE, line)} />
      <circle cx={17.5 + look * 3} cy={-132 - look * 4} r={2.6} fill={K.peng} />
      <path d={`M ${24 + look * 3} ${-126 - look * 5} L ${42 + look * 3} ${-122 - look * 9} L ${25 + look * 3} ${-118 - look * 4} Z`} fill={c(K.beak)} {...ol(0.6)} />
      {/* flipper */}
      <path d="M -2 -98 C -14 -86 -22 -62 -20 -42 C -16 -46 -8 -66 4 -90 Z" transform={`rotate(${f1(-fa)} -2 -96)`} fill={c(K.pengHi)} {...ol(0.85)} />
      {tag}
    </g>
  );
};

/**
 * A swimming Adélie: streamlined and level, head forward (+x), black back over a white belly, the flipper sweeping
 * back on each stroke, feet trailed behind the tail. Centre at (0, 0), ~180 units nose to feet; `heading` in degrees
 * (positive = nose down), `stroke` −1…1 moves the flipper.
 */
export const SwimPenguin = ({p, s = 1, flip = 1, heading = 0, stroke = 0, o = 1, line = 0, tag}: {p: P; s?: number; flip?: number; heading?: number; stroke?: number; o?: number; line?: number; tag?: ReactNode}) => {
  if (o <= 0.01) return null;
  const c = (x: string) => lerpColor(x, K.night1, line);
  const back = c(K.peng);
  const belly = lerpColor(K.belly, K.night2, line);
  const fa = 26 * stroke;
  return (
    <g transform={`translate(${f1(p[0])} ${f1(p[1])}) scale(${s * flip} ${s}) rotate(${f1(heading)})`} opacity={o}>
      {/* feet, trailed */}
      <path d="M -80 4 L -104 -2 L -100 6 Z" fill={c(K.foot)} {...ol(0.6)} />
      <path d="M -80 8 L -102 10 L -96 16 Z" fill={c(K.foot)} {...ol(0.6)} />
      {/* tail */}
      <path d="M -78 -4 L -98 -10 L -84 2 Z" fill={back} {...ol(0.7)} />
      {/* body: a torpedo, head end forward */}
      <path d="M 62 -8 C 44 -28 -6 -30 -48 -20 C -66 -15 -80 -7 -86 0 C -80 8 -66 15 -48 20 C -6 30 44 26 62 8 Z" fill={back} {...ol()} />
      <path d="M 56 4 C 40 22 -6 26 -48 18 C -64 14 -76 8 -84 2 C -64 6 -30 8 6 8 C 30 8 46 6 56 4 Z" fill={belly} />
      {/* head */}
      <ellipse cx={58} cy={-6} rx={22} ry={18} fill={back} {...ol()} />
      <circle cx={66} cy={-12} r={5.6} fill={lerpColor(K.eye, LINE, line)} />
      <circle cx={67.4} cy={-12} r={2.3} fill={K.peng} />
      <path d="M 76 -10 L 98 -6 L 76 0 Z" fill={c(K.beak)} {...ol(0.6)} />
      {/* flipper, sweeping back */}
      <path d="M 22 -6 C 2 -2 -24 8 -44 18 C -22 16 4 8 24 2 Z" transform={`rotate(${f1(fa)} 22 -2)`} fill={c(K.pengHi)} {...ol(0.85)} />
      {tag}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The leopard seal: a big reptile-like head with a long gape, a thick chest, long fore flippers, two fanned hind
// flippers; grey back, pale spotted throat and belly. Nose at (0, 0) facing +x; ~580 units long.

export const Seal = ({p, s = 1, flip = 1, o = 1, line = 0, bend = 0, jaw = 0, dashed = false}: {p: P; s?: number; flip?: number; o?: number; line?: number; bend?: number; jaw?: number; dashed?: boolean}) => {
  const clip = `seal-${useId().replace(/:/g, '')}`;
  if (o <= 0.01) return null;
  const c = (x: string) => lerpColor(x, K.night1, line);
  const b = bend * 26;
  // the outline: long snout, a domed forehead, a thick neck and chest, then a long taper to the hind flippers
  const body = `M 0 0 C 0 -12 -14 -22 -38 -27 C -62 -32 -86 -40 -108 -38 C -128 -36 -142 -42 -168 -52 C -226 -70 -300 -64 -378 ${-44 + b * 0.5} C -428 ${-30 + b} -462 ${-16 + b * 1.4} -486 ${-8 + b * 1.8} L -486 ${12 + b * 1.8} C -452 ${28 + b * 1.4} -400 ${48 + b} -320 ${60 + b * 0.5} C -236 70 -176 62 -136 42 C -116 32 -96 26 -70 22 C -44 18 -18 12 0 0 Z`;
  const hind = (up: number) => `M -484 ${2 + b * 1.8} C -506 ${2 + up * 18 + b * 2} -532 ${up * 40 + b * 2.1} -570 ${up * 52 + b * 2.2} L -560 ${up * 40 + b * 2.2} L -578 ${up * 34 + b * 2.2} L -562 ${up * 26 + b * 2.2} L -578 ${up * 18 + b * 2.2} C -540 ${up * 10 + b * 2.1} -508 ${up * 6 + b * 2} -486 ${4 + b * 1.8} Z`;
  return (
    <g transform={`translate(${f1(p[0])} ${f1(p[1])}) scale(${s * flip} ${s})`} opacity={o}>
      {dashed ? (
        <g fill="none" stroke={LINE} strokeWidth={3.5} strokeDasharray="12 9" strokeLinejoin="round">
          <path d={body} vectorEffect="non-scaling-stroke" />
          <path d={hind(-1)} vectorEffect="non-scaling-stroke" />
          <path d={hind(1)} vectorEffect="non-scaling-stroke" />
          <path d="M -150 46 C -170 84 -204 108 -256 116 C -230 96 -208 74 -196 50" vectorEffect="non-scaling-stroke" />
        </g>
      ) : (
        <>
          <path d={hind(-1)} fill={c(K.sealD)} {...ol(0.8)} />
          <path d={body} fill={c(K.seal)} {...ol()} />
          {/* pale throat and belly (countershading) */}
          <path d={`M -6 6 C -40 18 -90 24 -136 34 C -200 44 -300 42 -380 ${34 + b * 0.8} C -430 ${26 + b * 1.2} -466 ${16 + b * 1.6} -486 ${10 + b * 1.8} C -452 ${28 + b * 1.4} -400 ${48 + b} -320 ${60 + b * 0.5} C -236 70 -176 62 -136 42 C -116 32 -96 26 -70 22 C -44 18 -18 12 0 0 Z`} fill={c(K.sealL)} opacity={1 - line * 0.7} />
          {/* spots: dark on the pale throat and belly, pale flecks on the back (kept inside the body) */}
          <clipPath id={clip}>
            <path d={body} />
          </clipPath>
          <g clipPath={`url(#${clip})`}>
          {Array.from({length: 14}, (_, i) => (
            <ellipse key={`d${i}`} cx={-60 - i * 26 + rnd(i) * 14} cy={26 + rnd(i + 5) * 16 + (i > 9 ? b * 0.8 : 0)} rx={3 + rnd(i + 2) * 4} ry={2 + rnd(i + 3) * 2.5} fill={c(K.spot)} opacity={0.8 * (1 - line)} />
          ))}
          {Array.from({length: 10}, (_, i) => (
            <ellipse key={`l${i}`} cx={-180 - i * 28 + rnd(i + 7) * 14} cy={-40 + rnd(i + 11) * 26 + (i > 6 ? b * 0.6 : 0)} rx={3 + rnd(i + 1) * 3} ry={2 + rnd(i + 6) * 2} fill={c(K.sealL)} opacity={0.55 * (1 - line)} />
          ))}
          </g>
          <path d={hind(1)} fill={c(K.sealD)} {...ol(0.8)} />
          {/* fore flipper: long, from the chest */}
          <path d="M -150 46 C -170 84 -204 108 -256 116 C -230 96 -208 74 -196 50 Z" fill={c(K.sealD)} {...ol(0.85)} />
          {/* the long gape (the leopard seal's "smile"), opening on `jaw` */}
          {jaw > 0.02 && <path d={`M -2 2 L -84 2 L -4 ${4 + jaw * 30} Z`} fill={c('#2A1F22')} />}
          <path d={`M -2 2 C -30 6 -60 6 -84 0 C -88 -2 -90 -6 -88 -10`} fill="none" stroke={c(K.sealD)} strokeWidth={4} strokeLinecap="round" />
          {/* nostril, eye, whiskers */}
          <ellipse cx={-14} cy={-14} rx={4} ry={2.4} fill={c(K.spot)} />
          <circle cx={-74} cy={-20} r={7.5} fill={c('#101318')} />
          <circle cx={-72} cy={-22} r={2.2} fill={LINE} opacity={0.85} />
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M -26 ${2 + k * 3} q 14 ${4 + k * 5} 28 ${8 + k * 8}`} fill="none" stroke={c(K.sealL)} strokeWidth={1.6} opacity={0.7 * (1 - line)} />
          ))}
        </>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Water events: a splash on the surface, a swimmer's wake underwater

/** A splash where something enters the water. `age` in frames since entry. */
export const Splash = ({x, age, s = 1, line = 0}: {x: number; age: number; s?: number; line?: number}) => {
  if (age < 0 || age > 22) return null;
  const t = age / 22;
  const col = lerpColor(K.iceL, LINE, line);
  return (
    <g opacity={1 - t}>
      <ellipse cx={x} cy={WATER_Y + 2} rx={(16 + 70 * t) * s} ry={(5 + 14 * t) * s} fill="none" stroke={col} strokeWidth={3} />
      {[-1, -0.45, 0.2, 0.7, 1.1].map((a, i) => {
        const vx = a * 42 * s;
        const up = Math.sin(Math.min(1, t * 1.6) * Math.PI) * (60 + i * 10) * s;
        return <circle key={i} cx={f1(x + vx * t * 1.6)} cy={f1(WATER_Y - up)} r={(5 - 3 * t) * s} fill={col} />;
      })}
    </g>
  );
};

/** Bubbles and a blue line behind a swimmer: the safe swim the others watch for. */
export const Wake = ({from, to, o = 1, f}: {from: P; to: P; o?: number; f: number}) => {
  if (o <= 0.01) return null;
  return (
    <g opacity={o}>
      <path d={`M ${f1(from[0])} ${f1(from[1])} Q ${f1((from[0] + to[0]) / 2)} ${f1(Math.max(from[1], to[1]) + 40)} ${f1(to[0])} ${f1(to[1])}`} fill="none" stroke={K.wake} strokeWidth={5} strokeDasharray="2 14" strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => {
        const t = ((f * 0.04 + i * 0.2) % 1 + 1) % 1;
        const q = mixP(from, to, t);
        return <circle key={i} cx={f1(q[0])} cy={f1(q[1] - 20 * t)} r={4 + 3 * t} fill="none" stroke={K.wakeHi} strokeWidth={2} opacity={1 - t} />;
      })}
    </g>
  );
};
