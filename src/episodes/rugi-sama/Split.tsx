/**
 * rugi-sama: two traders, the same first loss (−Rp5 jt, ILUSTRASI). Top: revenge (add capital, 10× leverage,
 * liquidated). Bottom: closes the laptop, walks out, is back the next morning with the account still alive.
 * Wordless; every action lands on a beat (schedule.ts), the top acts and the bottom answers.
 * Flat ISOTYPE-style figures on Cryptonite navy; red and green carry meaning only.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {B, EV, PL, SCENE_FRAMES} from './schedule';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.out) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clamp, easing: e}));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** A quick push-in that settles back (0 → 1 → 0 over ~0.6 s). */
const punchAt = (f: number, at: number) => ramp(f, at - 1, at + 3) * (1 - ramp(f, at + 5, at + 20, ease.inOut));
const pop = (f: number, at: number) => {
  const a = ramp(f, at, at + 8);
  return {a, s: a < 1 ? 0.55 + 0.45 * a + Math.sin(a * Math.PI) * 0.16 : 1};
};

const WHITE = '#F4F6FA';
const FAR = '#AEB8C8';
const RED = colors.negative;
const GREEN = colors.positive;
const PANEL = '#0B1730';
const W = 900;
const H = 500;
const FLOOR = 420;

// ---------------------------------------------------------------------------------------------------------------
// The figure rig. Angles in degrees from straight down; positive swings toward +x (the desk).

type Pose = {x: number; hip: number; lean: number; head: number; uN: number; fN: number; uF: number; fF: number; thN: number; shN: number; thF: number; shF: number};
const L = {torso: 118, upper: 66, fore: 62, thigh: 70, shin: 74, head: 30};
const SEAT = FLOOR - L.shin;
const STAND = FLOOR - L.shin - L.thigh;
const rad = (d: number) => (d * Math.PI) / 180;
const vec = (deg: number, len: number) => [Math.sin(rad(deg)) * len, Math.cos(rad(deg)) * len] as const;

const P: Record<string, Omit<Pose, 'x'>> = {
  sit: {hip: SEAT, lean: 14, head: 6, uN: 62, fN: 98, uF: 58, fF: 94, thN: 90, shN: 0, thF: 88, shF: 4},
  rage: {hip: SEAT, lean: -6, head: -10, uN: 168, fN: 182, uF: 160, fF: 176, thN: 90, shN: 0, thF: 88, shF: 4},
  slam: {hip: SEAT, lean: 30, head: 18, uN: 80, fN: 92, uF: 76, fF: 90, thN: 90, shN: 0, thF: 88, shF: 4},
  leanIn: {hip: SEAT, lean: 32, head: 14, uN: 74, fN: 104, uF: 70, fF: 100, thN: 90, shN: 0, thF: 88, shF: 4},
  hands: {hip: SEAT, lean: 10, head: -4, uN: 128, fN: 226, uF: 122, fF: 222, thN: 90, shN: 0, thF: 88, shF: 4},
  desk: {hip: SEAT, lean: 66, head: 40, uN: 96, fN: 120, uF: 92, fF: 116, thN: 90, shN: 0, thF: 88, shF: 4},
  calm: {hip: SEAT, lean: 2, head: -2, uN: 22, fN: 64, uF: 18, fF: 60, thN: 90, shN: 0, thF: 88, shF: 4},
  close: {hip: SEAT, lean: 26, head: 8, uN: 92, fN: 70, uF: 34, fF: 70, thN: 90, shN: 0, thF: 88, shF: 4},
  stand: {hip: STAND, lean: 0, head: 0, uN: 4, fN: 6, uF: -4, fF: -2, thN: 4, shN: 0, thF: -4, shF: 0},
  coffee: {hip: SEAT, lean: 2, head: -6, uN: 34, fN: 160, uF: 40, fF: 92, thN: 90, shN: 0, thF: 88, shF: 4},
  sip: {hip: SEAT, lean: -4, head: -16, uN: 52, fN: 176, uF: 40, fF: 92, thN: 90, shN: 0, thF: 88, shF: 4},
};
type Key = {f: number; p: keyof typeof P; x: number; e?: (t: number) => number};
const poseAt = (f: number, keys: Key[]): Pose => {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].f <= f) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const pa = {...P[a.p], x: a.x};
  if (!b) return pa;
  const t = interpolate(f, [a.f, b.f], [0, 1], {...clamp, easing: b.e ?? ease.inOut});
  const pb = {...P[b.p], x: b.x};
  const out = {} as Pose;
  (Object.keys(pa) as Array<keyof Pose>).forEach((k) => (out[k] = mix(pa[k], pb[k], t)));
  return out;
};

const Figure = ({p, walk = 0, children}: {p: Pose; walk?: number; children?: ReactNode}) => {
  const hip = [p.x, p.hip] as const;
  const t = vec(180 - p.lean, L.torso);
  const sh = [hip[0] + t[0], hip[1] + t[1]] as const;
  const hv = vec(180 - p.lean - p.head, L.head + 10);
  const head = [sh[0] + hv[0], sh[1] + hv[1]] as const;
  // walking swings the legs and arms in opposition
  const sw = Math.sin(walk) * 26 * (walk ? 1 : 0);
  const limb = (from: readonly [number, number], a1: number, l1: number, a2: number, l2: number, color: string, w: number) => {
    const j = [from[0] + vec(a1, l1)[0], from[1] + vec(a1, l1)[1]];
    const e = [j[0] + vec(a2, l2)[0], j[1] + vec(a2, l2)[1]];
    return <path d={`M ${from[0]} ${from[1]} L ${j[0]} ${j[1]} L ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  };
  return (
    <g>
      {/* far side (behind) */}
      {limb(sh, p.uF - sw, L.upper, p.fF - sw, L.fore, FAR, 22)}
      {limb(hip, p.thF + sw, L.thigh, p.shF + (walk ? Math.max(0, -Math.sin(walk)) * 30 : 0), L.shin, FAR, 26)}
      {/* body */}
      <path d={`M ${hip[0]} ${hip[1]} L ${sh[0]} ${sh[1]}`} stroke={WHITE} strokeWidth={50} strokeLinecap="round" />
      <circle cx={head[0]} cy={head[1]} r={L.head} fill={WHITE} />
      {limb(hip, p.thN - sw, L.thigh, p.shN + (walk ? Math.max(0, Math.sin(walk)) * 30 : 0), L.shin, WHITE, 26)}
      {limb(sh, p.uN + sw, L.upper, p.fN + sw, L.fore, WHITE, 22)}
      {children}
    </g>
  );
};
const headOf = (p: Pose) => {
  const t = vec(180 - p.lean, L.torso);
  const hv = vec(180 - p.lean - p.head, L.head + 10);
  return [p.x + t[0] + hv[0], p.hip + t[1] + hv[1]] as const;
};
const handOf = (p: Pose) => {
  const t = vec(180 - p.lean, L.torso);
  const u = vec(p.uN, L.upper);
  const fo = vec(p.fN, L.fore);
  return [p.x + t[0] + u[0] + fo[0], p.hip + t[1] + u[1] + fo[1]] as const;
};

// ---------------------------------------------------------------------------------------------------------------
// Props

const Chair = ({x}: {x: number}) => (
  <g stroke="#3A4A66" strokeWidth={12} strokeLinecap="round" fill="none">
    <path d={`M ${x - 46} ${SEAT + 14} L ${x + 50} ${SEAT + 14}`} />
    <path d={`M ${x - 40} ${SEAT + 14} L ${x - 40} ${FLOOR}`} />
    <path d={`M ${x + 42} ${SEAT + 14} L ${x + 42} ${FLOOR}`} />
    <path d={`M ${x - 46} ${SEAT + 14} L ${x - 58} ${SEAT - 110}`} />
  </g>
);
const DESK_X = 500;
const DESK_Y = 300;
const Desk = () => (
  <g>
    <rect x={DESK_X} y={DESK_Y} width={300} height={16} rx={6} fill="#3A4A66" />
    <rect x={DESK_X + 24} y={DESK_Y + 16} width={12} height={FLOOR - DESK_Y - 16} fill="#2C3A54" />
    <rect x={DESK_X + 264} y={DESK_Y + 16} width={12} height={FLOOR - DESK_Y - 16} fill="#2C3A54" />
  </g>
);

/** A laptop seen from the side-front; `lid` 1 = open, 0 = closed. The screen shows `screen`. */
const Laptop = ({lid = 1, jump = 0, screen}: {lid?: number; jump?: number; screen?: ReactNode}) => {
  const x = DESK_X + 60;
  const y = DESK_Y - jump;
  return (
    <g>
      <rect x={x} y={y - 10} width={180} height={10} rx={3} fill="#5A6B88" />
      {lid > 0.04 ? (
        <g transform={`translate(${x + 22} ${y - 10}) skewX(-10) scale(1 ${lid})`}>
          <rect x={0} y={-118} width={156} height={118} rx={8} fill="#0A1222" stroke="#5A6B88" strokeWidth={6} />
          <g transform="translate(15 -104)">{screen}</g>
        </g>
      ) : (
        <rect x={x + 10} y={y - 18} width={164} height={8} rx={3} fill="#4A5A76" />
      )}
    </g>
  );
};
/** A tiny chart in screen space (126 × 84): a line falling, rising, flat or crossed out. */
const Screen = ({kind, t = 1, f}: {kind: 'fall' | 'crash' | 'dead' | 'calm'; t?: number; f: number}) => {
  const pts: Record<string, number[]> = {
    fall: [20, 26, 18, 34, 30, 44, 40, 52],
    crash: [20, 26, 30, 46, 52, 64, 70, 80],
    calm: [44, 40, 46, 38, 42, 36, 40, 34],
  };
  if (kind === 'dead') {
    return (
      <g>
        <rect x={0} y={0} width={126} height={84} fill="#1A0A10" />
        <path d="M 38 18 L 88 66 M 88 18 L 38 66" stroke={RED} strokeWidth={10} strokeLinecap="round" />
      </g>
    );
  }
  const ys = pts[kind];
  const n = Math.max(2, Math.round(ys.length * t));
  const d = ys.slice(0, n).map((y, i) => `${i ? 'L' : 'M'} ${(i * 126) / (ys.length - 1)} ${y}`).join(' ');
  return <path d={d} fill="none" stroke={kind === 'calm' ? colors.light : RED} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={kind === 'calm' ? 0.9 : 1} transform={`translate(0 ${kind === 'crash' ? Math.sin(f * 0.9) * 0.6 : 0})`} />;
};

/** A large faint price line on the back wall that keeps scrolling: the market doesn't stop. */
const WallChart = ({f, color, trend, opacity = 0.22, speed = 4}: {f: number; color: string; trend: (x: number) => number; opacity?: number; speed?: number}) => {
  const off = (f * speed) % 60;
  const pts = Array.from({length: 22}, (_, i) => {
    const x = i * 60 - off;
    const k = Math.floor((f * speed) / 60) + i;
    const wob = Math.sin(k * 1.7) * 18 + Math.sin(k * 0.6) * 12;
    return `${i ? 'L' : 'M'} ${x.toFixed(1)} ${(trend(x) + wob).toFixed(1)}`;
  });
  return <path d={pts.join(' ')} fill="none" stroke={color} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" opacity={opacity} />;
};

const Tag = ({x, y, text, color, f, at, out = 1e9, size = 30, rot = -4}: {x: number; y: number; text: string; color: string; f: number; at: number; out?: number; size?: number; rot?: number}) => {
  const {a, s} = pop(f, at);
  const o = a * (1 - ramp(f, out, out + 6));
  if (o <= 0.01) return null;
  const w = text.length * size * 0.62 + 30;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <rect x={-w / 2} y={-size * 0.85} width={w} height={size * 1.6} rx={10} fill={color} />
      <text y={size * 0.32} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={size} fill="#06101F">
        {text}
      </text>
    </g>
  );
};

const fmt = (n: number) => (n === 0 ? 'Rp0' : `${n < 0 ? '−' : '+'}Rp${Math.round(Math.abs(n) / 1e6)} jt`);
const Counter = ({value, flash = 0, label = 'P/L', color}: {value: string; flash?: number; label?: string; color: string}) => (
  <g transform={`translate(${W - 28} ${H - 22})`}>
    <text textAnchor="end" y={-46} fontFamily={fonts.body} fontWeight={600} fontSize={20} fill={colors.muted}>
      {label}
    </text>
    <text textAnchor="end" y={0} fontFamily={fonts.heading} fontWeight={800} fontSize={46} fill={color} style={{filter: flash > 0 ? `drop-shadow(0 0 ${12 * flash}px ${color})` : undefined}}>
      {value}
    </text>
  </g>
);
const Choice = ({text, color}: {text: string; color: string}) => (
  <g transform={`translate(28 ${H - 64})`}>
    <rect width={text.length * 19 + 36} height={46} rx={23} fill={color} />
    <text x={18} y={32} fontFamily={fonts.heading} fontWeight={800} fontSize={28} fill="#06101F">
      {text}
    </text>
  </g>
);

const Frame = ({y, color, children, shake = 0}: {y: number; color: string; children: ReactNode; shake?: number}) => (
  <div style={{position: 'absolute', left: 90, top: y, width: W, height: H, borderRadius: 26, overflow: 'hidden', background: PANEL, boxShadow: `inset 0 0 0 4px ${color}`, transform: `translate(${shake}px, ${shake * -0.6}px)`}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {children}
    </svg>
  </div>
);

// ---------------------------------------------------------------------------------------------------------------
// Top panel: revenge

const TOP_KEYS: Key[] = [
  {f: 0, p: 'sit', x: 330},
  {f: EV.rage - 2, p: 'sit', x: 330},
  {f: EV.rage + 6, p: 'rage', x: 330, e: ease.out},
  {f: EV.slam, p: 'slam', x: 330, e: ease.in},
  {f: EV.slam + 8, p: 'sit', x: 330},
  {f: EV.lever, p: 'leanIn', x: 336, e: ease.out},
  {f: EV.hands - 3, p: 'leanIn', x: 336},
  {f: EV.hands + 5, p: 'hands', x: 330, e: ease.out},
  {f: EV.headDown - 4, p: 'hands', x: 330},
  {f: EV.headDown + 6, p: 'desk', x: 352, e: ease.in},
];

const Top = ({f}: {f: number}) => {
  const p = poseAt(f, TOP_KEYS);
  const hit = ramp(f, EV.slam - 1, EV.slam + 1) * (1 - ramp(f, EV.slam + 2, EV.slam + 10));
  const shake = Math.sin(f * 2.7) * 9 * hit + Math.sin(f * 3.1) * 7 * ramp(f, EV.liq, EV.liq + 1) * (1 - ramp(f, EV.liq + 2, EV.liq + 10));
  const v1 = ramp(f, EV.drop1, EV.drop1 + 12, ease.inOut);
  const v2 = ramp(f, EV.drop2, EV.drop2 + 12, ease.inOut);
  const pl = f < EV.drop2 ? mix(PL.start, PL.after1, v1) : mix(PL.after1, PL.after2, v2);
  const dead = f >= EV.liq;
  const flash = Math.max(ramp(f, EV.drop1, EV.drop1 + 3) * (1 - ramp(f, EV.drop1 + 6, EV.drop1 + 16)), ramp(f, EV.drop2, EV.drop2 + 3) * (1 - ramp(f, EV.drop2 + 6, EV.drop2 + 16)), dead ? 1 - ramp(f, EV.liq + 4, EV.liq + 20) : 0);
  const [hx, hy] = headOf(p);
  const anger = f >= EV.rage && f < EV.hands + 20;
  const stamp = pop(f, EV.liq);
  return (
    <Frame y={520} color={RED} shake={shake}>
      <WallChart f={f} color={RED} speed={f < EV.lever ? 4 : 7} opacity={f >= EV.liq ? 0.12 : 0.24} trend={(x) => 90 + x * (f < EV.lever ? 0.12 : 0.22) + (f >= EV.lever ? (f - EV.lever) * 0.6 : 0)} />
      <rect x={0} y={FLOOR} width={W} height={H - FLOOR} fill="#091226" />
      <Choice text="BALAS DENDAM" color={RED} />
      <Counter value={dead ? 'Rp0' : fmt(pl)} flash={flash} color={RED} label={dead ? 'SALDO' : 'P/L'} />
      <g transform={`translate(520 420) scale(${1.06 + 0.14 * (f / SCENE_FRAMES) + 0.06 * punchAt(f, EV.slam) + 0.08 * punchAt(f, EV.liq)}) translate(${-520 - (f / SCENE_FRAMES) * 30} -420)`}>
      <Chair x={330} />
      <Desk />
      <Laptop jump={hit * 14} screen={<Screen kind={dead ? 'dead' : f >= EV.drop1 ? 'crash' : 'fall'} f={f} />} />
      <Figure p={p} />
      {anger && (
        <g stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={0.9}>
          <path d={`M ${hx - 52} ${hy - 30} l -16 -14 M ${hx - 40} ${hy - 44} l -8 -18 M ${hx - 22} ${hy - 50} l 0 -18`} />
        </g>
      )}
      </g>
      <Tag x={700} y={170} text="+ TAMBAH MODAL" color={RED} f={f} at={EV.modal} out={EV.lever + 6} size={28} />
      <Tag x={720} y={170} text="LEVERAGE 10×" color={RED} f={f} at={EV.lever + 2} out={EV.liq - 2} size={30} rot={3} />
      {stamp.a > 0.01 && (
        <g transform={`translate(640 150) rotate(-9) scale(${stamp.s * (1 + (1 - stamp.a) * 0.8)})`} opacity={stamp.a}>
          <rect x={-170} y={-44} width={340} height={88} rx={10} fill="none" stroke={RED} strokeWidth={8} />
          <text textAnchor="middle" y={20} fontFamily={fonts.heading} fontWeight={800} fontSize={60} fill={RED} letterSpacing="0.02em">
            LIKUIDASI
          </text>
        </g>
      )}
    </Frame>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Bottom panel: walk away (room → outside at night → the next morning)

const BOT_ROOM: Key[] = [
  {f: 0, p: 'sit', x: 330},
  {f: EV.exhale - 2, p: 'sit', x: 330},
  {f: EV.exhale + 6, p: 'calm', x: 326, e: ease.out},
  {f: EV.close - 4, p: 'close', x: 330},
  {f: EV.close + 4, p: 'calm', x: 326},
  {f: EV.stand, p: 'calm', x: 326},
  {f: EV.stand + 10, p: 'stand', x: 300, e: ease.out},
  {f: EV.walk, p: 'stand', x: 300},
  {f: EV.outside, p: 'stand', x: 980, e: (t) => t},
];
const BOT_OUT: Key[] = [
  {f: EV.outside, p: 'stand', x: 60},
  {f: EV.morning, p: 'stand', x: 520, e: (t) => t},
];
const BOT_MORNING: Key[] = [
  {f: EV.morning, p: 'coffee', x: 330},
  {f: EV.sip - 4, p: 'coffee', x: 330},
  {f: EV.sip + 6, p: 'sip', x: 330, e: ease.out},
  {f: EV.sip + 22, p: 'sip', x: 330},
  {f: EV.sip + 32, p: 'coffee', x: 330},
];

const Night = ({f}: {f: number}) => (
  <g>
    <rect width={W} height={H} fill="#071026" />
    {Array.from({length: 18}, (_, i) => (
      <circle key={i} cx={(i * 211) % W} cy={30 + ((i * 97) % 200)} r={i % 3 === 0 ? 3 : 2} fill="#FFFFFF" opacity={0.35 + 0.3 * ((i * 7) % 3) / 2} />
    ))}
    <circle cx={560} cy={110} r={40} fill="#E8EEF8" />
    <circle cx={578} cy={98} r={36} fill="#071026" />
    {[[40, 250, 120], [180, 210, 90], [300, 270, 130], [620, 230, 110], [760, 260, 140], [940, 220, 120], [1100, 250, 100]].map(([x, y, w], i) => (
      <rect key={i} x={x - (f - EV.outside) * 3} y={y} width={w} height={FLOOR - y} fill="#0E1A35" />
    ))}
    <rect x={0} y={FLOOR} width={W} height={H - FLOOR} fill="#0B1730" />
    <g transform={`translate(${470 - (f - EV.outside) * 0.6} 0)`}>
      <rect x={-4} y={190} width={8} height={FLOOR - 190} fill="#3A4A66" />
      <circle cx={0} cy={186} r={14} fill="#FFE8A3" />
      <circle cx={0} cy={186} r={40} fill="#FFE8A3" opacity={0.12} />
    </g>
  </g>
);
const Morning = ({f}: {f: number}) => (
  <g>
    <rect x={120} y={70} width={230} height={180} rx={10} fill="#16305A" stroke="#3A4A66" strokeWidth={8} />
    <circle cx={280} cy={200 - Math.min(90, (f - EV.morning) * 0.5)} r={34} fill="#FFD166" />
    <path d="M 235 70 L 235 250 M 120 160 L 350 160" stroke="#3A4A66" strokeWidth={8} />
  </g>
);

const Bottom = ({f}: {f: number}) => {
  const scene = f < EV.outside ? 'room' : f < EV.morning ? 'night' : 'morning';
  const p = scene === 'room' ? poseAt(f, BOT_ROOM) : scene === 'night' ? poseAt(f, BOT_OUT) : poseAt(f, BOT_MORNING);
  const walking = (scene === 'room' && f >= EV.walk) || scene === 'night';
  const lid = scene === 'room' ? 1 - ramp(f, EV.close - 2, EV.close + 3, ease.in) : 1;
  const [hx, hy] = headOf(p);
  const [mx, my] = handOf(p);
  const sighA = ramp(f, EV.exhale, EV.exhale + 4) * (1 - ramp(f, EV.exhale + 14, EV.exhale + 22));
  const alive = pop(f, EV.alive);
  const chartT = ramp(f, EV.chart, EV.chart + 30, ease.inOut);
  return (
    <Frame y={1060} color={GREEN}>
      {scene === 'night' ? <Night f={f} /> : <rect x={0} y={FLOOR} width={W} height={H - FLOOR} fill="#091226" />}
      {scene === 'room' && <WallChart f={f} color="#8193B2" speed={3} opacity={0.2 * (1 - ramp(f, EV.close, EV.close + 20))} trend={(x) => 100 + x * 0.12} />}
      {scene === 'morning' && <WallChart f={f} color={colors.light} speed={3} opacity={0.2} trend={(x) => 230 - x * 0.04} />}
      {scene === 'morning' && <Morning f={f} />}
      <Choice text="TUTUP LAPTOP" color={GREEN} />
      <Counter value={fmt(PL.start)} color={RED} label="P/L" />
      <g transform={`translate(430 420) scale(${1.06 + 0.14 * (f / SCENE_FRAMES) + 0.05 * punchAt(f, EV.alive)}) translate(${-430 + (f / SCENE_FRAMES) * 30} -420)`}>
      {scene !== 'night' && (
        <>
          <Chair x={330} />
          <Desk />
          <Laptop lid={lid} screen={<Screen kind={scene === 'morning' ? 'calm' : 'fall'} t={scene === 'morning' ? chartT : 1} f={f} />} />
        </>
      )}
      <Figure p={p} walk={walking ? (f - EV.walk) * 0.42 : 0} />
      {sighA > 0.01 && <path d={`M ${hx + 40} ${hy + 6} q 16 -10 30 0 q 14 10 28 0`} fill="none" stroke={GREEN} strokeWidth={6} strokeLinecap="round" opacity={sighA} transform={`translate(${(f - EV.exhale) * 1.2} 0)`} />}
      {scene === 'morning' && (
        <g>
          <rect x={mx - 18} y={my - 30} width={36} height={40} rx={8} fill={colors.light} />
          <path d={`M ${mx + 18} ${my - 20} q 16 0 16 12 q 0 12 -16 12`} fill="none" stroke={colors.light} strokeWidth={6} />
          {[0, 1].map((k) => (
            <path key={k} d={`M ${mx - 6 + k * 14} ${my - 40} q -8 -12 0 -24 q 8 -12 0 -24`} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.45} transform={`translate(0 ${-((f + k * 9) % 18) * 0.6})`} />
          ))}
        </g>
      )}
      </g>
      {scene === 'night' && <Tag x={700} y={170} text="JALAN DULU" color={GREEN} f={f} at={EV.outside + 4} size={28} rot={3} />}
      {scene === 'morning' && <Tag x={700} y={150} text="BESOK PAGI" color={colors.light} f={f} at={EV.morning} out={EV.alive - 2} size={28} rot={3} />}
      {alive.a > 0.01 && (
        <g transform={`translate(700 160) rotate(3) scale(${alive.s})`} opacity={alive.a}>
          <rect x={-170} y={-30} width={340} height={60} rx={12} fill={GREEN} />
          <text textAnchor="middle" y={12} fontFamily={fonts.heading} fontWeight={800} fontSize={32} fill="#06101F">
            MODAL MASIH ADA
          </text>
        </g>
      )}
    </Frame>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Headline zone: the same first loss → the punchline

const Headline = ({f}: {f: number}) => {
  const out = ramp(f, EV.punch1 - 4, EV.punch1 + 4, ease.in);
  const p1 = ramp(f, EV.punch1, EV.punch1 + 8);
  const p2 = ramp(f, EV.punch2, EV.punch2 + 8);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 262, height: 230}}>
      {out < 1 && (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - out, transform: `translateY(${-out * 40}px)`, textAlign: 'center'}}>
          <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 52, color: colors.text, letterSpacing: '-0.01em'}}>RUGI PERTAMANYA SAMA</div>
          <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 132, color: RED, lineHeight: 1.05, letterSpacing: '-0.03em'}}>−Rp5 JUTA</div>
        </div>
      )}
      {p1 > 0.01 && (
        <div style={{position: 'absolute', inset: 0, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, letterSpacing: '-0.02em'}}>
          <div style={{fontSize: 60, color: colors.text, opacity: p1, transform: `translateY(${(1 - p1) * 30}px)`}}>Yang ngabisin akun</div>
          <div style={{fontSize: 92, color: RED, lineHeight: 1.1, opacity: p2, transform: `translateY(${(1 - p2) * 30}px) scale(${0.9 + 0.1 * p2})`}}>balas dendamnya.</div>
        </div>
      )}
      <div style={{position: 'absolute', right: 0, bottom: -26, fontFamily: fonts.body, fontWeight: 600, fontSize: 22, color: colors.muted}}>Ilustrasi</div>
    </div>
  );
};

export const Split = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: colors.bg}}>
      <Headline f={f} />
      <Top f={f} />
      <Bottom f={f} />
    </AbsoluteFill>
  );
};

export const LOOP_FRAMES = B(22);
