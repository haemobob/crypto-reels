/**
 * seratus-juta-pertama — "the money machine". One factory world (World.tsx) under a camera that never parks:
 * pushes on the fill, whips along the row of tanks, follows the first juta from the wage to the tank, pulls back over
 * all ten tanks. Dots carry the maths (1 dot = 1 juta, blue = setoran, green = cuan), computed in sim.ts.
 * Words land in a fixed headline zone (y 470–660) and hold; graphics stay in the band below it.
 */
import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Worker, workerPoseAt} from './Worker';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {CROSS_MONTH, I, TANKS, balAt, firstHundredAt, grownBy, tankAt} from './sim';
import {T} from './timeline';
import {C, FLOOR, FUNNEL_X, Floor, Hall, PIPE_Y, Pipe, TANK_Y, TX, Tank, WageBar, WageCard, slot, type DotOverride} from './World';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lin = (t: number) => t;
const ramp = (f: number, a: number, b: number, e: (t: number) => number = ease.inOut) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clamp, easing: e}));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------------------------------------------------------------------------------------------------------------
// Time-lapse: which month the simulation shows at frame f.
const PAY_FROM = T.pay;
/** The 74/26 split holds through "…dua puluh enam" (the take runs straight on into "Soalnya"), then flies back. */
const SPLIT_END = T.engine + 20;
const END_FROM = T.end;
const DROP_LAND = T.tumbuh + 22;
const x10Month = (f: number) => mix(CROSS_MONTH - 1, TANKS[9].m1 + 0.6, ramp(f, T.x10 + 3, T.miliar + 18, ease.inOut));

export const monthAt = (f: number): number => {
  if (f < T.snap) return 1 + 73 * ramp(f, 2, T.lebih0 - 2, lin);
  if (f < T.setup) {
    if (f < T.cuma0 - 4) return mix(74, TANKS[9].m0, ramp(f, T.snap + 6, T.kesepuluh, lin));
    return mix(TANKS[9].m0, TANKS[9].m1 + 0.6, ramp(f, T.cuma0 - 4, T.setahun0 + 8, lin));
  }
  if (f < T.why) return f < DROP_LAND ? 0 : 1;
  if (f < SPLIT_END) return 1 + 73 * ramp(f, T.why - 4, T.tujuh0 - 6, lin);
  if (f < T.cross) {
    if (f < T.tapi1) return mix(74, 10, ramp(f, SPLIT_END, SPLIT_END + 14, ease.inOut)) + 2 * ramp(f, SPLIT_END + 14, T.tapi1, lin);
    return mix(12, 74, ramp(f, T.tapi1 + 6, T.nambah1 + 2, ease.inOut));
  }
  if (f < T.x10) return mix(74, CROSS_MONTH - 1, ramp(f, T.cross + 4, T.sejuta, ease.inOut));
  if (f < T.trap) return x10Month(f);
  if (f < PAY_FROM) return 18 + (Math.min(f, T.likuidasi) - T.trap) / 70;
  return 74;
};

// ---------------------------------------------------------------------------------------------------------------
// Camera: sequential moves (each from where the last one left the camera). a === b is a hard cut.
type Cam = {x: number; y: number; s: number};
type Move = {a: number; b: number; x?: number; y?: number; s?: number; e?: (t: number) => number};
const GX = 4000;
const START: Cam = {x: 1470, y: 935, s: 1.38};
const MOVES: Move[] = [
  // Hook: a steady push while the first tank fills.
  {a: 0, b: T.snap, x: 1470, y: 935, s: 1.46, e: lin},
  // "Tapi seratus juta kesepuluh?": whip along the row to tank 10.
  {a: T.snap + 6, b: T.kesepuluh, x: TX(10), y: 935, s: 1.38},
  {a: T.kesepuluh, b: T.setorannya, x: TX(10) + 30, s: 1.45, e: lin},
  // "Setorannya sama persis": pull back to the pipe and its nozzle.
  {a: T.setorannya, b: T.setorannya + 26, y: 880, s: 1.0, e: ease.out},
  {a: T.setorannya + 26, b: T.setup, x: TX(10) + 70, s: 0.96, e: lin},
  // Setup: hard cut to the worker and the BPS card; then follow the first juta into the pipe and the tank.
  {a: T.setup, b: T.setup, x: 520, y: 930, s: 1.0},
  {a: T.setup, b: T.sisihin, x: 560, s: 1.06, e: lin},
  {a: T.sisihin, b: T.sisihin + 34, x: 1000, y: 900, s: 1.1},
  {a: T.sisihin + 34, b: DROP_LAND - 2, x: 1450, y: 960, s: 1.35},
  {a: DROP_LAND - 2, b: T.why, x: 1460, s: 1.42, e: lin},
  // Why: push while it fills, then pull back for the split.
  {a: T.why, b: T.tujuh0 - 8, s: 1.5, e: lin},
  {a: T.tujuh0 - 8, b: T.tujuh0 + 12, x: 1440, y: 960, s: 0.86, e: ease.out},
  {a: T.tujuh0 + 12, b: T.cuannya0, x: 1425, s: 0.9, e: lin},
  {a: T.cuannya0, b: T.cuannya0 + 20, x: 1470, s: 0.92},
  {a: T.cuannya0 + 20, b: T.engine, x: 1455, s: 0.96, e: lin},
  // Engine: in on the machine; ease back as it speeds up.
  // (framed so the funnel stays off the left edge and the pipe below the headline zone)
  {a: T.engine + 6, b: T.engine + 26, x: 1530, y: 950, s: 1.3, e: ease.out},
  {a: T.engine + 26, b: T.tapi1, s: 1.34, e: lin},
  {a: T.tapi1, b: T.nambah1 + 8, y: 950, s: 1.24},
  {a: T.nambah1 + 8, b: T.cross, x: 1560, e: lin},
  // Cross: slide to see tanks 1 and 2 together.
  {a: T.cross, b: T.cross + 10, x: 1750, y: 960, s: 0.86, e: ease.out},
  {a: T.cross + 10, b: T.x10, x: 1765, s: 0.9, e: lin},
  // ×10: the hero pull-back over all ten tanks as they regroup.
  {a: T.x10, b: T.miliar + 26, x: GX, y: 1185, s: 0.42},
  {a: T.miliar + 26, b: T.trap, x: GX + 20, s: 0.44, e: lin},
  // Trap: hard cut back to the worker; drift toward the shortcut.
  {a: T.trap, b: T.trap, x: 860, y: 960, s: 0.7},
  {a: T.trap, b: T.jalan, x: 820, s: 0.74, e: lin},
  {a: T.jalan, b: T.jalan + 22, x: 780, y: 920, s: 0.78, e: ease.out},
  {a: T.jalan + 22, b: T.reset, x: 760, s: 0.8, e: lin},
  // Reset: back to the tank; it breaks.
  {a: T.reset, b: T.likuidasi - 6, x: 1510, y: 975, s: 1.25},
  {a: T.likuidasi - 6, b: PAY_FROM, s: 1.12, e: lin},
  // End: back in the world, pushing in to the opening frame (the loop).
  {a: END_FROM, b: END_FROM, x: 1500, y: 960, s: 1.2},
  {a: END_FROM, b: T.narrationEnd + 20, x: 1470, y: 935, s: 1.38, e: lin},
];
const PUNCH: Array<[number, number]> = [
  [T.enam0, 0.04], [T.setahun0, 0.05], [T.tumbuh + 4, 0.025], [T.tumbuh + 22, 0.035], [T.why + 3, 0.03], [T.tujuh0 + 14, 0.03], [T.dua0, 0.03],
  [T.modalnya, 0.03], [T.sejuta, 0.04], [T.sama1, 0.04], [T.miliar, 0.03], [T.tahun1 + 2, 0.025], [T.lebih1, 0.03], [T.cuan0 - 4, 0.03],
  [T.likuidasi, 0.07], [T.nol, 0.04], [T.ngerakit, 0.04],
];
const camBase = (f: number): Cam => {
  let c = {...START};
  for (const m of MOVES) {
    if (f < m.a) break;
    const t = m.b <= m.a ? 1 : ramp(f, m.a, m.b, m.e ?? ease.inOut);
    c = {x: m.x === undefined ? c.x : mix(c.x, m.x, t), y: m.y === undefined ? c.y : mix(c.y, m.y, t), s: m.s === undefined ? c.s : mix(c.s, m.s, t)};
  }
  return c;
};
const imp = (d: number) => (d < 0 ? 0 : d < 3 ? d / 3 : Math.exp(-(d - 3) / 5));
export const camAt = (f: number): Cam & {dx: number; dy: number} => {
  const c = camBase(f);
  const k = PUNCH.reduce((acc, [at, amp]) => acc + amp * imp(f - at), 0);
  const d = f - T.likuidasi;
  const shake = d >= 0 && d < 18 ? Math.exp(-d / 5) : 0;
  return {...c, s: c.s * (1 + k), dx: shake * 18 * Math.sin(d * 2.1), dy: shake * 12 * Math.sin(d * 2.7 + 1)};
};
const LOOK_Y = 1070; // screen y that the camera's look point maps to (centre of the visual band)
const camTransform = (c: Cam & {dx: number; dy: number}) => `translate(${540 + c.dx - c.x * c.s} ${LOOK_Y + c.dy - c.y * c.s}) scale(${c.s})`;

// ---------------------------------------------------------------------------------------------------------------
// Headline zone (screen space): one idea at a time, lands and holds.
type Line = {text: ReactNode; size?: number; color?: string; mono?: boolean; weight?: number; /** Tabular digits, only for lines whose number counts. */ tnum?: boolean};

/** A changing number held in a fixed-width box, so the line doesn't jitter while it counts (proportional digits). */
const Num = ({children, w, color}: {children: ReactNode; w: string; color: string}) => (
  <span style={{display: 'inline-block', minWidth: w, textAlign: 'left', color}}>{children}</span>
);
type HL = {from: number; to: number; l1?: Line; l2?: Line; l2at?: number; kind?: 'rise' | 'blur' | 'scale' | 'wipe' | 'cut'; kind2?: 'rise' | 'blur' | 'scale' | 'wipe' | 'cut'};

const enterCss = (kind: HL['kind'], t: number): CSSProperties => {
  switch (kind) {
    case 'scale': {
      const s = t < 1 ? 0.86 + 0.16 * Math.sin((t * Math.PI) / 1.7) : 1;
      return {opacity: Math.min(1, t * 2.5), transform: `scale(${s})`};
    }
    case 'wipe':
      return {clipPath: `inset(-20% ${(1 - t) * 100}% -20% 0)`};
    case 'rise':
      return {opacity: t, transform: `translateY(${(1 - t) * 34}px)`};
    case 'cut':
      return {};
    case 'blur':
    default:
      return {opacity: t, filter: t < 1 ? `blur(${(1 - t) * 12}px)` : undefined};
  }
};

const LineView = ({line, ink}: {line: Line; ink: string}) => (
  <div style={{fontFamily: fonts.heading, fontWeight: line.weight ?? (line.mono ? 800 : 600), fontSize: line.size ?? 60, color: line.color ?? ink, letterSpacing: line.mono ? '-0.02em' : '-0.01em', lineHeight: 1.12, whiteSpace: 'nowrap', fontVariantNumeric: line.tnum ? 'tabular-nums' : 'normal'}}>{line.text}</div>
);

const Headline = ({f, items, ink}: {f: number; items: HL[]; ink: string}) => {
  const it = items.find((h) => f >= h.from && f < h.to + 6);
  if (!it) return null;
  const out = ramp(f, it.to, it.to + 6, ease.in);
  const t1 = it.kind === 'cut' ? 1 : ramp(f, it.from, it.from + 11, ease.out);
  const a2 = it.l2at ?? it.from;
  const t2 = f < a2 ? 0 : (it.kind2 ?? it.kind) === 'cut' ? 1 : ramp(f, a2, a2 + 11, ease.out);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 470, height: 190, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: 1 - out, filter: out > 0 ? `blur(${out * 10}px)` : undefined}}>
      {it.l1 && (
        <div style={enterCss(it.kind, t1)}>
          <LineView line={it.l1} ink={ink} />
        </div>
      )}
      {it.l2 && f >= a2 && (
        <div style={enterCss(it.kind2 ?? it.kind, t2)}>
          <LineView line={it.l2} ink={ink} />
        </div>
      )}
    </div>
  );
};

const jt = (n: number) => `${Math.round(n).toLocaleString('id-ID')}`;
const rb = (juta: number) => (juta >= 0.995 ? `Rp${(Math.round(juta * 10) / 10).toLocaleString('id-ID', {maximumFractionDigits: 1})} jt` : `Rp${Math.round(juta * 1000)} rb`);

const headlines = (f: number): HL[] => {
  const m = monthAt(f);
  const big = (text: ReactNode, color = C.blue, size = 100): Line => ({text, size, color, mono: true, weight: 800});
  return [
    {from: -5, to: T.snap - 4, l1: {text: '100 JUTA PERTAMA', size: 66}, kind: 'rise', l2: f < T.enam0 ? {...big(`BULAN ${Math.floor(m)}`, C.white, 84), tnum: true} : big('6 TAHUN+'), l2at: f < T.enam0 ? -5 : T.enam0, kind2: f < T.enam0 ? 'cut' : 'scale'},
    {from: T.kesepuluh - 2, to: T.setorannya - 4, l1: {text: '100 JUTA KE-10', size: 66}, kind: 'blur', l2: big('12 BULAN'), l2at: T.cuma0 + 6, kind2: 'scale'},
    {from: T.setorannya + 2, to: T.setup - 3, l1: {text: 'SETORANNYA SAMA', size: 60}, kind: 'wipe', l2: big('Rp1 JUTA SEBULAN', C.white, 80), l2at: T.sama0, kind2: 'wipe'},
    {from: T.sisihin, to: T.why - 4, l1: {text: 'SISIHIN Rp1 JUTA SEBULAN', size: 60}, kind: 'rise', l2: big('+10% SETAHUN', C.green, 84), l2at: T.tumbuh + 4, kind2: 'scale'},
    {from: T.why + 3, to: T.engine - 4, l1: {text: '100 JUTA PERTAMA', size: 60}, kind: 'cut', l2: {text: 'KEBANYAKAN SETORAN LO', size: 60, color: C.blue, weight: 700}, l2at: T.setoran0, kind2: 'wipe'},
    {from: SPLIT_END + 8, to: T.x10 - 4, l1: {text: <>Modal <Num w="4.6em" color={C.blue}>{rb(balAt(m))}</Num></>, size: 66, weight: 700}, kind: 'scale', l2: f < T.sama1 ? {text: <>Cuan sebulan <Num w="4.4em" color={C.green}>+{rb(balAt(m) * I)}</Num></>, size: 66, weight: 700} : {text: <><span style={{color: C.green}}>Cuan</span> = <span style={{color: C.blue}}>setoran</span></>, size: 76, weight: 800}, l2at: f < T.sama1 ? T.kecil0 : T.sama1, kind2: f < T.sama1 ? 'rise' : 'scale'},
    {from: T.x10 + 4, to: T.trap - 4, l1: big('1 MILIAR', C.white, 96), kind: 'scale', l2: {text: 'TAHUN KE-23', size: 60}, l2at: T.tahun1, kind2: 'wipe'},
    {from: T.ngebosenin - 2, to: T.jalan - 2, l1: {text: 'FASE 1:', size: 60}, l2: {text: 'NGEBOSENIN', size: 84, weight: 800, color: C.muted}, kind: 'blur', l2at: T.ngebosenin + 4, kind2: 'scale'},
    {from: T.jalan, to: T.likuidasi - 3, l1: {text: 'JALAN PINTAS?', size: 76, color: C.red, weight: 800}, kind: 'cut'},
    {from: T.likuidasi, to: PAY_FROM - 4, l1: {text: 'LIKUIDASI', size: 84, color: C.red, weight: 800}, kind: 'scale', l2: {...big(`BULAN ${Math.round(mix(Math.floor(monthAt(T.likuidasi)), 0, ramp(f, T.jam, T.nol, ease.inOut)))}`, C.white, 84), tnum: true}, l2at: T.jam, kind2: 'cut'},
    {from: PAY_FROM + 6, to: T.naikin - 4, l1: {text: '100 JUTA PERTAMA:', size: 60}, l2: {text: 'SETORAN > CUAN', size: 84, weight: 800, color: C.deep}, l2at: T.setoran3, kind: 'blur', kind2: 'scale'},
    {from: T.naikin, to: END_FROM - 4, l1: {text: 'NAIKIN SETORAN', size: 72, weight: 800, color: C.deep}, kind: 'cut', l2: {text: 'JAGA MODAL', size: 72, weight: 800}, l2at: T.jaga, kind2: 'scale'},
    {from: END_FROM + 4, to: T.narrationEnd + 40, l1: {text: '6 TAHUN', size: 84, weight: 800, mono: true}, kind: 'blur', l2: f < T.ngerakit ? {text: 'BUKAN LAMBAT', size: 64} : {text: 'NGERAKIT MESIN', size: 72, weight: 800, color: C.blue}, l2at: f < T.ngerakit ? T.lambat : T.ngerakit, kind2: f < T.ngerakit ? 'wipe' : 'scale'},
  ];
};

/** A warning sign on the shortcut: sentence case, red outline, pops on its word. */
const Tag = ({x, y, text, at, f}: {x: number; y: number; text: string; at: number; f: number}) => {
  const t = ramp(f, at, at + 9, ease.out);
  if (t <= 0) return null;
  const w = text.length * 23 + 48;
  const s = 0.8 + 0.2 * t + Math.sin(Math.PI * t) * 0.06;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, t * 2)}>
      <rect x={-w / 2} y={-34} width={w} height={68} rx={16} fill="#2A0E16" stroke={C.red} strokeWidth={4} />
      <text x={0} y={14} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={40} fill={C.white}>
        {text}
      </text>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The world at frame f.

const activeTank = (m: number) => Math.min(10, Math.floor(balAt(m) / 100) + 1);

const WorldView = ({f}: {f: number}) => {
  const cam = camAt(f);
  const m = monthAt(f);
  const dm = Math.abs(monthAt(f + 1) - monthAt(f - 1)) / 2;
  const prev = camBase(f - 1);
  const next = camBase(f + 1);
  const jump = Math.abs(next.x - prev.x) > 1500 && Math.abs(f - T.snap - 15) > 15 && Math.abs(f - T.x10 - 20) > 25;
  const vx = jump ? 0 : ((next.x - prev.x) / 2) * cam.s;
  const vy = jump ? 0 : ((next.y - prev.y) / 2) * cam.s;
  const vs = jump ? 0 : (Math.abs(next.s - prev.s) / 2 / cam.s) * 500;
  const bx = Math.min(40, Math.abs(vx) * 0.32 + vs * 0.25);
  const by = Math.min(40, Math.abs(vy) * 0.32 + vs * 0.25);
  const blur = bx > 0.6 || by > 0.6;

  // Visible world x range (cull tanks off screen).
  const halfW = 600 / cam.s;
  const x0 = cam.x - halfW;
  const x1 = cam.x + halfW;

  const inX10 = f >= T.x10 && f < T.trap;
  const pipeO = inX10 ? 1 - ramp(f, T.x10, T.x10 + 16) : 1;
  const act = activeTank(m);
  const stream = dm > 0.0005 ? Math.min(1, 0.45 + dm * 2.5) : 0;

  // The split (why): blue dots to a block on the left, green to the right, back before the engine beat.
  const splitOut = (i: number, color: 'blue' | 'green') => {
    if (f < T.why || f >= SPLIT_END) return 0;
    const back = ramp(f, T.engine + 2 + (i % 10) * 0.6, T.engine + 14 + (i % 10) * 0.6, ease.inOut);
    const go = color === 'blue' ? ramp(f, T.tujuh0 + i * 0.22, T.tujuh0 + i * 0.22 + 12, ease.out) : ramp(f, T.cuannya0 + (i - 74) * 0.3, T.cuannya0 + (i - 74) * 0.3 + 12, ease.out);
    return go * (1 - back);
  };
  const split: DotOverride = (i, color) => {
    const t = splitOut(i, color);
    if (t <= 0) return null;
    const [sx, sy] = slot(i);
    const j = color === 'blue' ? i : i - 74;
    const tx = (color === 'blue' ? -442 : 260) + (j % 8) * 26;
    const ty = 163 - Math.floor(j / 8) * 26;
    return {x: mix(sx, tx, t), y: mix(sy, ty, t) - Math.sin(Math.PI * t) * 70};
  };
  // The shatter (reset): dots fall out of the broken tank.
  const fallD = f - T.likuidasi;
  const shatter: DotOverride = (i) => {
    if (fallD < 0) return null;
    const [sx, sy] = slot(i);
    const d = Math.max(0, fallD - rnd(i) * 3);
    return {x: sx + (rnd(i + 7) - 0.5) * 16 * d, y: sy - rnd(i + 3) * 9 * d + 0.95 * d * d, o: 1 - ramp(d, 16, 30, lin)};
  };

  const tanks: ReactNode[] = [];
  for (let k = 1; k <= 10; k++) {
    let x = TX(k);
    let y = TANK_Y;
    let s = 1;
    if (inX10) {
      const c = (k - 1) % 5;
      const r = Math.floor((k - 1) / 5);
      const p = ramp(f, T.x10 + 2 + k * 2.2, T.x10 + 30 + k * 2.2, ease.inOut);
      x = mix(x, GX + (c - 2) * 440, p);
      y = mix(y, r === 0 ? 660 : 1290, p);
      s = mix(1, 0.95, p);
    }
    if (!inX10 && (x + 260 < x0 || x - 260 > x1)) continue;
    if (k > 1 && f >= T.tujuh0 - 10 && f < SPLIT_END) continue;
    const st = tankAt(k, m);
    const isReset = f >= T.reset && f < PAY_FROM && k === 1;
    const glassO = isReset && fallD >= 0 ? (fallD < 1 ? 0 : 0) : 1;
    const ghost = isReset ? ramp(f, T.nol - 14, T.nol) : 0;
    const gearAngle = grownBy(m) * 28 + (f >= END_FROM ? (f - END_FROM) * (2 + 6 * ramp(f, T.ngerakit, T.ngerakit + 20)) : 0);
    tanks.push(
      <g key={k}>
        <Tank
          k={k}
          f={f}
          x={x}
          y={y}
          s={s}
          lit={st.lit}
          blue={st.blue}
          override={k === 1 ? (f >= T.why && f < SPLIT_END ? split : isReset ? shatter : undefined) : undefined}
          glassO={glassO}
          nozzle={pipeO}
          stream={k === act && !(f >= T.setup && f < DROP_LAND - 6) ? stream : 0}
          gear={k === 1}
          gearAngle={gearAngle}
          extraGears={f >= END_FROM ? ramp(f, T.ngerakit - 4, T.ngerakit + 14, ease.out) : 0}
          label={inX10 ? `${TANKS[k - 1].months} bulan` : undefined}
          labelO={inX10 ? ramp(f, T.tahun1 - 6 + (k - 1) * 2.5, T.tahun1 + 2 + (k - 1) * 2.5, ease.out) : 0}
        />
        {isReset && ghost > 0 && (
          <rect x={x - 190} y={y - 190} width={380} height={380} rx={22} fill="none" stroke={C.red} strokeOpacity={0.7 * ghost} strokeWidth={5} strokeDasharray="18 14" />
        )}
      </g>,
    );
  }

  // Glass shards on the break.
  const shards: ReactNode[] = [];
  if (fallD >= 0 && f < PAY_FROM) {
    for (let i = 0; i < 14; i++) {
      const a = rnd(i + 40) * Math.PI * 2;
      const r = 190;
      const sx0 = TX(1) + Math.cos(a) * r * 0.9;
      const sy0 = TANK_Y + Math.sin(a) * r * 0.9;
      const v = 14 + rnd(i + 60) * 14;
      const px = sx0 + Math.cos(a) * v * fallD;
      const py = sy0 + Math.sin(a) * v * fallD + 0.8 * fallD * fallD;
      const o = 1 - ramp(fallD, 10, 24, lin);
      if (o <= 0) continue;
      shards.push(<polygon key={i} points={`${px},${py} ${px + 26},${py + 8} ${px + 6},${py + 30}`} fill={C.glass} opacity={0.6 * o} transform={`rotate(${fallD * 14 * (rnd(i) - 0.5)} ${px} ${py})`} />);
    }
  }

  // Setup: the worker, the BPS card, the wage bar, the first juta flying to the tank.
  const setupOn = f >= T.setup && f < T.why + 10;
  const trapOn = f >= T.trap && f < PAY_FROM;
  const workerOn = setupOn || trapOn;
  const cardIn = ramp(f, T.setup + 3, T.setup + 13, ease.out);
  const cardO = f >= T.setup && f < T.why ? cardIn * (1 - ramp(f, T.sisihin + 26, T.sisihin + 36)) : 0;
  const barGrow = ramp(f, T.tiga0 - 2, T.tiga0 + 18, ease.out);
  const fly = ramp(f, T.sisihin, T.sisihin + 30, ease.inOut);
  const ride = ramp(f, T.sisihin + 30, DROP_LAND - 10, ease.inOut);
  const fall = ramp(f, DROP_LAND - 10, DROP_LAND, ease.in);
  let slice: ReactNode = null;
  if (f >= T.sisihin && f < DROP_LAND && setupOn) {
    // From the bar's last juta (783..933, y 1000) to the funnel, along the pipe, down into tank 1.
    const bx = mix(858, FUNNEL_X, fly);
    const byy = mix(1032, PIPE_Y - 70, fly) - Math.sin(Math.PI * fly) * 160;
    const x = ride > 0 ? mix(FUNNEL_X, TX(1), ride) : bx;
    const y = fall > 0 ? mix(PIPE_Y, TANK_Y + 163, fall) : ride > 0 ? PIPE_Y : byy;
    const w = mix(150, 26, ramp(fly, 0.55, 1, lin));
    const h = mix(64, 26, ramp(fly, 0.55, 1, lin));
    slice = (
      <g>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={Math.min(w, h) / 2} fill={C.blue} />
        <text x={x} y={y - h / 2 - 18} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={44} fill={C.white} opacity={1 - ramp(fly, 0.6, 0.9)}>
          Rp1 juta
        </text>
      </g>
    );
  }
  const expr = trapOn
    ? f >= T.jalan - 2
      ? ({brow: 1, eye: 'wide', mouth: 'o'} as const)
      : f >= T.ngebosenin - 2
        ? ({brow: -0.4, eye: 'down', mouth: 'sigh'} as const)
        : ({brow: 0, eye: 'open', mouth: 'flat'} as const)
    : f >= T.sisihin - 4
      ? ({brow: 0.3, eye: 'happy', mouth: 'smile'} as const)
      : ({brow: 0, eye: 'open', mouth: 'flat'} as const);

  // Trap: the shortcut arrow and its two signs.
  const arrow = trapOn ? ramp(f, T.jalan - 2, T.jalan + 14, ease.out) : 0;
  const arrowO = trapOn ? 1 - ramp(f, T.likuidasi - 4, T.likuidasi + 4) : 0;

  // ×10: the 1 miliar bar under the grid (27.5% deposits, 72.5% growth).
  const barT = inX10 ? ramp(f, T.lebih1 - 2, T.lebih1 + 18, ease.out) : 0;
  const barW = 2120;
  const blueShare = 277 / balAt(277);

  // Why: the two blocks' numbers.
  const blueNum = ramp(f, T.tujuh0 + 4, T.tujuh0 + 26, ease.out);
  const greenNum = ramp(f, T.dua0 - 6, T.dua0 + 10, ease.out);
  const blocksO = f >= T.why && f < SPLIT_END ? 1 - ramp(f, T.engine + 2, T.engine + 10) : 0;

  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="reflg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id="refl" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x={-20000} y={-20000} width={60000} height={60000}>
          <rect x={-20000} y={FLOOR} width={60000} height={300} fill="url(#reflg)" />
        </mask>
        <filter id="mb" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} />
        </filter>
      </defs>
      <g filter={blur ? 'url(#mb)' : undefined}>
        {/* far layer: the hall, at 60% parallax */}
        <g transform={`translate(${540 + cam.dx - cam.x * cam.s * 0.6} ${LOOK_Y + cam.dy - cam.y * cam.s}) scale(${cam.s})`} opacity={0.9}>
          <Hall x0={x0 * 0.6 - 2000} x1={x1 * 0.6 + 2000} />
        </g>
        <g transform={camTransform(cam)}>
          <Floor x0={x0 - 400} x1={x1 + 400} />
          <Pipe o={pipeO} flow={f >= T.sisihin + 30 && f < DROP_LAND ? 0 : stream * 0.8} f={f} until={TX(10) + 120} />
          <g mask="url(#refl)" opacity={0.16}>
            <g transform={`translate(0 ${2 * FLOOR}) scale(1 -1)`}>{tanks}</g>
          </g>
          {tanks}
          {shards}
          {inX10 && barT > 0 && (
            <g>
              <rect x={GX - barW / 2} y={1760} width={barW} height={64} rx={14} fill={C.dim} />
              <rect x={GX - barW / 2} y={1760} width={barW * Math.min(blueShare, barT)} height={64} rx={14} fill={C.blue} />
              {barT > blueShare && <rect x={GX - barW / 2 + barW * blueShare} y={1760} width={barW * (barT - blueShare)} height={64} fill={C.green} />}
              <g opacity={ramp(f, T.cuan0 - 6, T.cuan0 - 2)}>
                <text x={GX - barW / 2} y={1910} fontFamily={fonts.heading} fontWeight={800} fontSize={84} fill={C.blue}>
                  Setoran 27,5%
                </text>
                <text x={GX + barW / 2} y={1910} textAnchor="end" fontFamily={fonts.heading} fontWeight={800} fontSize={84} fill={C.green}>
                  Cuan 72,5%
                </text>
              </g>
            </g>
          )}
          {blocksO > 0 && (
            <g opacity={blocksO}>
              {blueNum > 0 && (
                <g>
                  <text x={TX(1) - 351} y={TANK_Y - 110} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={66} fill={C.blue}>
                    {jt(74 * blueNum)} juta
                  </text>
                  <text x={TX(1) - 351} y={FLOOR + 70} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={42} fill={C.white}>
                    Setoran lo
                  </text>
                </g>
              )}
              {greenNum > 0 && (
                <g>
                  <text x={TX(1) + 351} y={TANK_Y + 50} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={66} fill={C.green}>
                    {jt(26 * greenNum)} juta
                  </text>
                  <text x={TX(1) + 351} y={FLOOR + 70} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={42} fill={C.white}>
                    Cuan
                  </text>
                </g>
              )}
            </g>
          )}
          {workerOn && (
            <Worker x={300} floor={FLOOR} k={1.05} p={workerPoseAt(f, trapOn ? [{f: T.trap, p: 'stand'}, {f: T.ngebosenin - 2, p: 'bored'}, {f: T.jalan - 2, p: 'point'}] : [{f: T.setup, p: 'stand'}, {f: T.sisihin - 4, p: 'give'}, {f: T.sisihin + 26, p: 'stand'}])} e={expr} f={f} />
          )}
          <WageCard x={100} y={545} o={cardO} s={mix(1.06, 1, cardIn)} />
          <WageBar x={420} y={1000} o={setupOn ? 1 - ramp(f, T.why - 6, T.why + 4) : 0} grow={barGrow} sliceAt={f >= T.sisihin ? 1 : 0} />
          {slice}
          {arrow > 0 && arrowO > 0 && (
            <g opacity={arrowO}>
              <path d="M 400 860 Q 560 640 960 470" fill="none" stroke={C.red} strokeWidth={10} strokeDasharray="28 18" strokeLinecap="round" pathLength={1} style={{strokeDasharray: `${arrow} 1`}} />
              <path d="M 960 470 l -64 2 M 960 470 l -30 56" stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={ramp(f, T.jalan + 10, T.jalan + 14)} />
              <Tag x={600} y={800} text="Leverage 10×" at={T.leverage} f={f} />
              <Tag x={790} y={640} text="Koin yang lagi rame" at={T.koin} f={f} />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Payoff (off-white): the 74/26 callback, then the deposit lever, then "jaga modal".

const Block = ({n, cols, pitch, r, color, x, y, at, o = 1}: {n: number; cols: number; pitch: number; r: number; color: string; x: number; y: number; at: number; o?: number}) => {
  const f = useCurrentFrame();
  const dots: ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const t = ramp(f, at + i * 0.25, at + i * 0.25 + 10, ease.out);
    if (t <= 0) continue;
    const cx = x + (i % cols) * pitch;
    const cy = y - Math.floor(i / cols) * pitch;
    dots.push(<circle key={i} cx={cx} cy={cy + (1 - t) * 120} r={r} fill={color} opacity={t * o} />);
  }
  return <>{dots}</>;
};

const Payoff = ({f}: {f: number}) => {
  const lever = f >= T.naikin;
  const blocksOut = ramp(f, T.naikin - 2, T.naikin + 8, ease.in);
  const punch = 1 + 0.05 * imp(f - T.ngaruh) + 0.06 * imp(f - T.setoran3);
  const dimGreen = 1 - 0.65 * ramp(f, T.bukan1, T.bukan1 + 8);
  const rows: Array<[string, number, number]> = [
    ['Rp1 jt', firstHundredAt(1), T.naikin + 2],
    ['Rp1,5 jt', firstHundredAt(1.5), T.naikin + 9],
    ['Rp2 jt', firstHundredAt(2), T.naikin + 16],
  ];
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {blocksOut < 1 && (
        <g transform={`translate(0 ${-blocksOut * 500})`} opacity={1 - blocksOut}>
          <g transform={`translate(330 1180) scale(${punch}) translate(-330 -1180)`}>
            <Block n={74} cols={8} pitch={38} r={16} color={C.deep} x={200} y={1300} at={PAY_FROM + 8} />
            <text x={333} y={880} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={64} fill={C.deep} opacity={ramp(f, PAY_FROM + 20, PAY_FROM + 24)}>
              74 juta
            </text>
            <text x={333} y={1380} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={40} fill={C.ink} opacity={ramp(f, PAY_FROM + 20, PAY_FROM + 24)}>
              Setoran lo
            </text>
          </g>
          <g opacity={dimGreen}>
            <Block n={26} cols={8} pitch={38} r={16} color="#0E9F7A" x={620} y={1300} at={PAY_FROM + 16} />
            <text x={753} y={1130} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={64} fill="#0E9F7A" opacity={ramp(f, PAY_FROM + 30, PAY_FROM + 34)}>
              26 juta
            </text>
            <text x={753} y={1380} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={40} fill={C.ink} opacity={ramp(f, PAY_FROM + 30, PAY_FROM + 34)}>
              Cuan
            </text>
          </g>
        </g>
      )}
      {lever && (
        <g>
          <text x={120} y={790} fontFamily={fonts.body} fontWeight={600} fontSize={32} fill="#4A5568" opacity={ramp(f, T.naikin, T.naikin + 8)}>
            Setoran per bulan, dan lama ke 100 juta pertama
          </text>
          {rows.map(([label, months, at], i) => {
            const t = ramp(f, at, at + 14, ease.out);
            const y = 900 + i * 150;
            const w = (months / 74) * 380 * t;
            return (
              <g key={label} opacity={Math.min(1, t * 2)}>
                <text x={120} y={y + 22} fontFamily={fonts.heading} fontWeight={800} fontSize={46} fill={C.ink}>
                  {label}
                </text>
                <rect x={370} y={y - 18} width={w} height={52} rx={12} fill={i === 0 ? '#8FA3BF' : C.deep} />
                <text x={380 + w + 14} y={y + 22} fontFamily={fonts.heading} fontWeight={800} fontSize={46} fill={i === 0 ? '#4A5568' : C.deep}>
                  {Math.round(months * t)} bulan
                </text>
              </g>
            );
          })}
          {f >= T.jaga && (
            <g transform={`translate(540 1330) scale(${0.8 + 0.2 * ramp(f, T.jaga, T.jaga + 10, ease.out) + 0.05 * Math.sin(Math.PI * ramp(f, T.jaga, T.jaga + 10))})`} opacity={ramp(f, T.jaga, T.jaga + 6)}>
              <path d="M 0 -70 L 58 -48 L 58 6 Q 58 52 0 78 Q -58 52 -58 6 L -58 -48 Z" fill={C.deep} />
              <path d="M -24 4 L -6 22 L 28 -14" fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------------------

export const Film = () => {
  const f = useCurrentFrame();
  const offWhite = f >= PAY_FROM && f < END_FROM + 16;
  const floodIn = ramp(f, PAY_FROM, PAY_FROM + 14, ease.inOut);
  const floodBack = ramp(f, END_FROM, END_FROM + 16, ease.inOut);
  const ink = f >= PAY_FROM + 6 && f < END_FROM + 4 ? C.ink : C.white;
  const dip = (cut: number) => (f >= cut - 3 && f < cut ? 0.45 : 0);
  const dark = dip(T.setup) + dip(T.trap);
  const flash = f >= T.likuidasi && f < T.likuidasi + 5 ? 0.28 * (1 - (f - T.likuidasi) / 5) : 0;
  const simOn = !(f >= T.setup && f < T.tumbuh);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {(f < PAY_FROM + 14 || f >= END_FROM) && <WorldView f={f} />}
      {offWhite && (
        <AbsoluteFill
          style={{
            background: '#EDEDED',
            clipPath: f < PAY_FROM + 14 ? `circle(${floodIn * 150}% at 540px 1060px)` : f >= END_FROM ? `circle(${(1 - floodBack) * 150}% at 540px 1330px)` : undefined,
          }}
        >
          <Payoff f={f} />
        </AbsoluteFill>
      )}
      {flash > 0 && <AbsoluteFill style={{background: C.red, opacity: flash}} />}
      {dark > 0 && <AbsoluteFill style={{background: '#000', opacity: dark}} />}
      <Headline f={f} items={headlines(f)} ink={ink} />
      {simOn && (
        // The required simulation label, kept to one quiet word (user, 4 Dec 2026: drop the sentence; the
        // assumptions are already spoken and on screen in the setup headlines).
        <div style={{position: 'absolute', left: 90, right: 90, top: 1520, textAlign: 'center', fontFamily: fonts.body, fontWeight: 500, fontSize: 24, color: ink === C.ink ? '#7A8496' : '#6F84A8'}}>Simulasi</div>
      )}
    </AbsoluteFill>
  );
};

export const OFF_WHITE: [number, number] = [PAY_FROM + 6, END_FROM + 4];
