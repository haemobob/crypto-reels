/**
 * Style frames for the "marker on the chart" look (user, 29 Nov 2026): a bright grid-paper notebook, chunky inked
 * candles, Cryptonite-blue marker strokes that look hand drawn, yellow highlighter, one sticker metaphor (a mousetrap),
 * and stop losses as a little crowd standing on their price level. Real data: BTC/USDT 1h, 28–30 Jun 2026 (Binance).
 * Composition "wick-marker-style", prop `shot`: hook · trap · sweep · setup · check.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import {CornerLogo} from '../../components/CornerLogo';
import {fonts} from '../../theme/typography';
import candles from './candles.json';

export type Candle = {t: string; o: number; h: number; l: number; c: number};
export const K = candles as Candle[];

export const PAPER = '#F7F5EF';
export const INK = '#0F172A';
export const BLUE = '#1677FF';
export const GREEN = '#16C79A';
export const RED = '#FF5263';
export const YELLOW = '#FFD43B';

// Real levels from the data (indices into candles.json).
export const SWING_HIGH = 22; // 29 Jun 06:00, high 60,346
export const SWEEP = 28; // 29 Jun 12:00, wick to 60,781, closes back at 59,949
export const SWING_LOW = 24; // 29 Jun 08:00, low 59,745
export const MSS = 29; // 29 Jun 13:00, closes 59,580 (below the swing low)
export const RETEST = 33; // 29 Jun 17:00, trades back into the zone
export const TP = 40; // 30 Jun 00:00, low 59,700 reaches the swing low
export const STOP_LEVEL = 60420;
export const top = (c: Candle) => Math.max(c.o, c.c);
export const ZONE_LO = top(K[SWEEP]) + (K[SWEEP].h - top(K[SWEEP])) / 2; // middle of the wick
export const ZONE_HI = K[SWEEP].h;

// ---------------------------------------------------------------------------------------------------------------
// Chart space

export type View = {i0: number; i1: number; p0: number; p1: number};
export const PLOT = {x0: 100, x1: 930, y0: 640, y1: 1330};
export const sx = (v: View, i: number) => PLOT.x0 + ((i - v.i0 + 0.5) / (v.i1 - v.i0 + 1)) * (PLOT.x1 - PLOT.x0);
export const sy = (v: View, p: number) => PLOT.y1 - ((p - v.p0) / (v.p1 - v.p0)) * (PLOT.y1 - PLOT.y0);
export const cw = (v: View) => ((PLOT.x1 - PLOT.x0) / (v.i1 - v.i0 + 1)) * 0.7;

// ---------------------------------------------------------------------------------------------------------------
// Hand-drawn marks (deterministic jitter)

export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export type P = [number, number];
export const smooth = (pts: P[]) => {
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let k = 0; k < pts.length - 1; k++) {
    const p0 = pts[Math.max(0, k - 1)];
    const p1 = pts[k];
    const p2 = pts[k + 1];
    const p3 = pts[Math.min(pts.length - 1, k + 2)];
    d += ` C ${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
};
export const jitter = (pts: P[], seed: number, amp: number): P[] => pts.map(([x, y], k) => [x + (rnd(seed + k * 2) - 0.5) * 2 * amp, y + (rnd(seed + k * 2 + 1) - 0.5) * 2 * amp]);
export const roughLine = (a: P, b: P, seed: number, amp = 2.5, n = 5) => smooth(jitter(Array.from({length: n + 1}, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n] as P), seed, amp));
export const handCircle = (c: P, rx: number, ry: number, seed: number) => {
  const pts: P[] = [];
  const a0 = -2.2;
  const turn = Math.PI * 2 + 0.7; // overshoot, like a real hand-drawn loop
  for (let k = 0; k <= 26; k++) {
    const a = a0 + (turn * k) / 26;
    const grow = 1 + 0.07 * (k / 26);
    pts.push([c[0] + Math.cos(a) * rx * grow, c[1] + Math.sin(a) * ry * grow]);
  }
  return smooth(jitter(pts, seed, 3));
};

/** A marker stroke: a solid pass plus a lighter offset pass for the felt-tip texture. */
const Mk = ({d, color = BLUE, w = 9, dash}: {d: string; color?: string; w?: number; dash?: string}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={color} strokeWidth={w} opacity={0.9} strokeDasharray={dash} />
    <path d={d} stroke={color} strokeWidth={w * 0.55} opacity={0.35} transform="translate(1.6 1.2)" strokeDasharray={dash} />
  </g>
);
const Arrow = ({a, b, seed, color = BLUE}: {a: P; b: P; seed: number; color?: string}) => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = (s: number): P => [b[0] - Math.cos(ang + s) * 30, b[1] - Math.sin(ang + s) * 30];
  return (
    <>
      <Mk d={roughLine(a, b, seed, 3, 4)} color={color} />
      <Mk d={smooth([head(0.55), b, head(-0.55)])} color={color} />
    </>
  );
};
export const Highlight = ({x0, x1, y0, y1, seed, color = YELLOW, opacity = 0.55}: {x0: number; x1: number; y0: number; y1: number; seed: number; color?: string; opacity?: number}) => {
  const n = 8;
  const topE: P[] = Array.from({length: n + 1}, (_, k) => [x0 + ((x1 - x0) * k) / n, y0 + (rnd(seed + k) - 0.5) * 8]);
  const botE: P[] = Array.from({length: n + 1}, (_, k) => [x1 - ((x1 - x0) * k) / n, y1 + (rnd(seed + 40 + k) - 0.5) * 8]);
  const d = `M ${[...topE, ...botE].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')} Z`;
  return <path d={d} fill={color} opacity={opacity} style={{mixBlendMode: 'multiply'}} />;
};
/** Marker handwriting: brand heading type, slightly rotated, in marker colour. */
const Note = ({x, y, children, color = BLUE, size = 44, rot = -3, anchor = 'start'}: {x: number; y: number; children: ReactNode; color?: string; size?: number; rot?: number; anchor?: 'start' | 'middle' | 'end'}) => (
  <text x={x} y={y} transform={`rotate(${rot} ${x} ${y})`} textAnchor={anchor} fontFamily={fonts.heading} fontWeight={800} fontSize={size} fill={color} letterSpacing="-0.01em" stroke={PAPER} strokeWidth={size * 0.3} strokeLinejoin="round" paintOrder="stroke">
    {children}
  </text>
);

// ---------------------------------------------------------------------------------------------------------------
// Chart pieces

const Paper = () => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <rect width={1080} height={1920} fill={PAPER} />
    {Array.from({length: 31}, (_, k) => (
      <line key={`v${k}`} x1={k * 36} y1={0} x2={k * 36} y2={1920} stroke={BLUE} strokeOpacity={k % 5 === 0 ? 0.17 : 0.085} strokeWidth={k % 5 === 0 ? 2 : 1.5} />
    ))}
    {Array.from({length: 54}, (_, k) => (
      <line key={`h${k}`} x1={0} y1={k * 36} x2={1080} y2={k * 36} stroke={BLUE} strokeOpacity={k % 5 === 0 ? 0.17 : 0.085} strokeWidth={k % 5 === 0 ? 2 : 1.5} />
    ))}
  </svg>
);

const Candles = ({v, upto, dim = []}: {v: View; upto: number; dim?: number[]}) => {
  const w = cw(v);
  return (
    <>
      {K.slice(0, upto + 1).map((c, i) => {
        if (i < v.i0 || i > v.i1) return null;
        const x = sx(v, i);
        const up = c.c >= c.o;
        const y0 = sy(v, Math.max(c.o, c.c));
        const y1 = sy(v, Math.min(c.o, c.c));
        return (
          <g key={i} opacity={dim.includes(i) ? 0.35 : 1}>
            <line x1={x} y1={sy(v, c.h)} x2={x} y2={sy(v, c.l)} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
            <rect x={x - w / 2} y={y0} width={w} height={Math.max(6, y1 - y0)} rx={Math.min(7, w * 0.22)} fill={up ? GREEN : RED} stroke={INK} strokeWidth={3.5} />
          </g>
        );
      })}
    </>
  );
};

/** Price ticks on the right edge, like a chart app, so the numbers stay honest. */
export const Ticks = ({v, step = 500}: {v: View; step?: number}) => {
  const out = [];
  for (let p = Math.ceil(v.p0 / step) * step; p <= v.p1; p += step) {
    const y = sy(v, p);
    if (y < PLOT.y0 - 10 || y > PLOT.y1 + 10) continue;
    out.push(
      <g key={p}>
        <line x1={PLOT.x1 + 18} y1={y} x2={PLOT.x1 + 34} y2={y} stroke={INK} strokeOpacity={0.35} strokeWidth={2} />
        <text x={PLOT.x1 + 40} y={y + 8} fontFamily={fonts.mono} fontWeight={600} fontSize={22} fill={INK} fillOpacity={0.5}>
          {(p / 1000).toFixed(1).replace('.', ',')}rb
        </text>
      </g>,
    );
  }
  return <>{out}</>;
};

export const Source = () => (
  <text x={PLOT.x0} y={PLOT.y1 + 62} fontFamily={fonts.mono} fontWeight={600} fontSize={22} fill={INK} fillOpacity={0.55} letterSpacing="0.06em">
    BTC/USDT · 1 JAM · BINANCE · 28–30 JUN 2026
  </text>
);

/** A little stop-loss person standing on its price level; `eaten` turns it into a pop. */
export const Stopper = ({x, y, h = 48, eaten = 0, seed = 0}: {x: number; y: number; h?: number; eaten?: number; seed?: number}) => {
  if (eaten > 0) {
    const r = 12 + eaten * 8;
    return (
      <g transform={`translate(${x} ${y - h * 0.45})`}>
        <circle r={r} fill={PAPER} stroke={RED} strokeWidth={4} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
          const a = (k / 8) * Math.PI * 2 + rnd(seed + k) * 0.3;
          return <line key={k} x1={Math.cos(a) * (r + 7)} y1={Math.sin(a) * (r + 7)} x2={Math.cos(a) * (r + 17)} y2={Math.sin(a) * (r + 17)} stroke={RED} strokeWidth={4} strokeLinecap="round" />;
        })}
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cy={-h * 0.8} r={h * 0.16} fill="#475569" stroke={INK} strokeWidth={2.5} />
      <rect x={-h * 0.21} y={-h * 0.6} width={h * 0.42} height={h * 0.6} rx={h * 0.17} fill="#64748B" stroke={INK} strokeWidth={2.5} />
      <rect x={-h * 0.12} y={-h * 0.42} width={h * 0.24} height={h * 0.15} rx={3} fill={RED} />
    </g>
  );
};

/** The one sticker metaphor: a mousetrap with the cheese on the swing high. */
export const Mousetrap = ({x, y, s = 1, snapped = false}: {x: number; y: number; s?: number; snapped?: boolean}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-5)`} style={{filter: 'drop-shadow(0 6px 0 rgba(15,23,42,0.18))'}}>
    <g stroke="#FFFFFF" strokeWidth={14} strokeLinejoin="round" fill="#FFFFFF">
      <rect x={-86} y={-20} width={172} height={40} rx={10} />
      {snapped ? <rect x={-6} y={-36} width={92} height={18} rx={6} /> : <path d="M -10 -18 L -64 -92 L -40 -104 L 14 -30 Z" />}
      {!snapped && <path d="M 22 -16 L 76 -16 L 70 -62 Z" />}
    </g>
    <rect x={-86} y={-20} width={172} height={40} rx={10} fill="#E3A869" stroke={INK} strokeWidth={4} />
    <line x1={-70} y1={-4} x2={-20} y2={-4} stroke="#B97A3E" strokeWidth={3} strokeLinecap="round" />
    <line x1={10} y1={6} x2={70} y2={6} stroke="#B97A3E" strokeWidth={3} strokeLinecap="round" />
    {snapped ? (
      <>
        <rect x={-6} y={-36} width={92} height={18} rx={6} fill="#A7B1BF" stroke={INK} strokeWidth={4} />
        {[-0.6, -0.2, 0.2, 0.6].map((a, k) => (
          <line key={k} x1={40 + Math.sin(a) * 70} y1={-46 - Math.cos(a) * 40} x2={40 + Math.sin(a) * 100} y2={-46 - Math.cos(a) * 70} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        ))}
      </>
    ) : (
      <>
        <path d="M -10 -18 L -64 -92 L -40 -104 L 14 -30 Z" fill="#A7B1BF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 22 -16 L 76 -16 L 70 -62 Z" fill={YELLOW} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={52} cy={-26} r={5} fill="#E0A100" />
        <circle cx={66} cy={-40} r={4} fill="#E0A100" />
        <circle cx={40} cy={-21} r={3} fill="#E0A100" />
      </>
    )}
  </g>
);

// ---------------------------------------------------------------------------------------------------------------
// Frame chrome

/** Series title sticker, fixed at the top of every beat. */
export const SeriesTag = () => (
  <div style={{position: 'absolute', right: 90, top: 176, transform: 'rotate(2deg)', background: INK, color: '#FFFFFF', fontFamily: fonts.heading, fontWeight: 800, fontSize: 34, padding: '8px 18px 10px', borderRadius: 10, letterSpacing: '0.02em'}}>
    JEBAKAN <span style={{color: YELLOW}}>WICK</span>
  </div>
);

/** Bottom karaoke caption box (as in the last two Reels): the current word in yellow. */
export const Caption = ({words, hot}: {words: string; hot: number}) => (
  <div style={{position: 'absolute', left: 90, right: 90, top: 1480, display: 'flex', justifyContent: 'center'}}>
    <div style={{background: INK, borderRadius: 16, padding: '16px 28px 20px', fontFamily: fonts.heading, fontWeight: 700, fontSize: 44, lineHeight: 1.15, color: '#FFFFFF', textAlign: 'center'}}>
      {words.split(' ').map((w, i) => (
        <span key={i} style={{color: i === hot ? YELLOW : i < hot ? '#FFFFFF' : 'rgba(255,255,255,0.5)'}}>
          {w}{' '}
        </span>
      ))}
    </div>
  </div>
);

export const Headline = ({lines, mark}: {lines: [string, string]; mark: string}) => (
  <div style={{position: 'absolute', left: 90, right: 90, top: 300, fontFamily: fonts.heading, fontWeight: 800, fontSize: 92, lineHeight: 1.02, letterSpacing: '-0.025em', color: INK}}>
    <div>{lines[0]}</div>
    <div>
      {lines[1].split(mark)[0]}
      <span style={{position: 'relative', display: 'inline-block'}}>
        <span style={{position: 'absolute', left: -8, right: -8, top: '18%', bottom: '4%', background: YELLOW, opacity: 0.8, transform: 'rotate(-1.5deg)', borderRadius: 6, zIndex: 0}} />
        <span style={{position: 'relative'}}>{mark}</span>
      </span>
      {lines[1].split(mark)[1]}
    </div>
  </div>
);

// ---------------------------------------------------------------------------------------------------------------
// Shots

const Crowd = ({v, eaten = false}: {v: View; eaten?: boolean}) => {
  const y = sy(v, STOP_LEVEL);
  const xs = [24.3, 25.8, 27.3, 28.8, 30.3, 31.8].map((i) => sx(v, i));
  return (
    <>
      <Mk d={roughLine([sx(v, 23.4), y], [sx(v, 32.6), y], 77, 1.5, 8)} color={RED} w={5} dash="14 14" />
      {xs.map((x, k) => (
        <Stopper key={k} x={x} y={y - 4} h={74} seed={k * 7} eaten={eaten ? 0.4 + 0.6 * (1 - Math.min(1, Math.abs(k - 2.6) / 4)) : 0} />
      ))}
    </>
  );
};

const HookShot = () => {
  const v: View = {i0: 15, i1: 32, p0: 58750, p1: 60950};
  const w = K[SWEEP];
  const wx = sx(v, SWEEP);
  return (
    <>
      <Headline lines={['JANGAN JUAL', 'TIAP WICK PANJANG']} mark="WICK PANJANG" />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Candles v={v} upto={31} />
        <Ticks v={v} />
        <Mk d={handCircle([wx, (sy(v, w.h) + sy(v, top(w))) / 2], 52, (sy(v, top(w)) - sy(v, w.h)) / 2 + 36, 11)} />
        <Arrow a={[wx - 250, sy(v, w.h) - 40]} b={[wx - 72, sy(v, w.h) + 20]} seed={21} />
        <Note x={wx - 270} y={sy(v, w.h) - 60} rot={-4} anchor="end" size={46}>
          WICK
        </Note>
        <Note x={wx - 270} y={sy(v, w.h) - 10} rot={-4} anchor="end" size={46}>
          PANJANG
        </Note>
        <Source />
      </svg>
      <Caption words="Jangan jual tiap wick panjang." hot={3} />
    </>
  );
};

const TrapShot = () => {
  const v: View = {i0: 14, i1: 33, p0: 58850, p1: 61050};
  const hx = sx(v, SWING_HIGH);
  const hy = sy(v, K[SWING_HIGH].h);
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Candles v={v} upto={27} />
        <Ticks v={v} />
        <Mk d={roughLine([sx(v, 14.2), hy], [sx(v, 23.2), hy], 31, 1.5, 6)} w={6} dash="16 14" />
        <Note x={sx(v, 14.3)} y={hy - 66} size={38} rot={-2}>
          SWING
        </Note>
        <Note x={sx(v, 14.3)} y={hy - 24} size={38} rot={-2}>
          HIGH
        </Note>
        {/* the cheese sits on the swing high */}
        <Mousetrap x={hx - 48} y={hy - 18} s={0.8} />
        <Crowd v={v} />
        <Note x={sx(v, 32.8)} y={sy(v, STOP_LEVEL) - 150} size={42} rot={-3} anchor="end" color={RED}>
          STOP LOSS
        </Note>
        <Note x={sx(v, 32.8)} y={sy(v, STOP_LEVEL) - 102} size={42} rot={-3} anchor="end" color={RED}>
          NUNGGU DI SINI
        </Note>
        <Source />
      </svg>
      <SeriesTag />
      <Caption words="Di atas swing high, stop loss pada nunggu." hot={5} />
    </>
  );
};

const SweepShot = () => {
  const v: View = {i0: 16, i1: 34, p0: 58800, p1: 61050};
  const wx = sx(v, SWEEP);
  const w = K[SWEEP];
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Candles v={v} upto={30} />
        <Ticks v={v} />
        <Mk d={roughLine([sx(v, 16.2), sy(v, K[SWING_HIGH].h)], [sx(v, 23.2), sy(v, K[SWING_HIGH].h)], 31, 1.5, 6)} w={6} dash="16 14" />
        <Mousetrap x={sx(v, SWING_HIGH) - 48} y={sy(v, K[SWING_HIGH].h) - 18} s={0.8} snapped />
        <Crowd v={v} eaten />
        <Note x={wx - 96} y={sy(v, STOP_LEVEL) - 120} size={72} rot={-6} color={RED} anchor="end">
          SWEEP!
        </Note>
        <Arrow a={[wx + 50, sy(v, w.h) + 20]} b={[wx + 50, sy(v, w.c) + 30]} seed={55} color={RED} />
        <Note x={sx(v, 29.5)} y={sy(v, K[30].l) + 64} size={40} rot={-3} color={RED} anchor="middle">
          LALU DIBANTING
        </Note>
        <Source />
      </svg>
      <SeriesTag />
      <Caption words="Harga nyapu stop dulu, baru dibanting." hot={2} />
    </>
  );
};

/** A price tag in the empty "future" space right of the candles, like a trading app's level label. */
const Tag = ({v, p, label, color, dy = 0}: {v: View; p: number; label: string; color: string; dy?: number}) => (
  <Note x={sx(v, 42.4)} y={sy(v, p) + 12 + dy} size={36} rot={-2} color={color}>
    {label}
  </Note>
);

const SetupShot = () => {
  const v: View = {i0: 24, i1: 49, p0: 58700, p1: 61000};
  const L = K[SWING_LOW].l;
  const zx0 = sx(v, SWEEP) - cw(v);
  const zx1 = sx(v, 42);
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Highlight x0={zx0} x1={zx1} y0={sy(v, ZONE_HI)} y1={sy(v, ZONE_LO)} seed={5} />
        <Candles v={v} upto={TP + 1} />
        <Ticks v={v} />
        <Mk d={roughLine([zx0, sy(v, ZONE_HI) - 18], [zx1, sy(v, ZONE_HI) - 18], 91, 1.2, 8)} color={RED} w={6} />
        <Mk d={roughLine([sx(v, RETEST) - 24, sy(v, ZONE_LO)], [zx1, sy(v, ZONE_LO)], 81, 1.2, 6)} w={6} />
        <Mk d={roughLine([sx(v, SWING_LOW) - 14, sy(v, L)], [zx1, sy(v, L)], 61, 1.5, 10)} color="#0E9F7A" w={6} dash="16 14" />
        <Tag v={v} p={ZONE_HI} dy={-18} label="SL" color={RED} />
        <Tag v={v} p={(ZONE_HI + ZONE_LO) / 2} label="ZONA" color="#B08900" />
        <Tag v={v} p={ZONE_LO} dy={12} label="ENTRY" color={BLUE} />
        <Tag v={v} p={L} label="TP" color="#0E9F7A" />
        <circle cx={sx(v, RETEST)} cy={sy(v, ZONE_LO)} r={12} fill={BLUE} stroke={PAPER} strokeWidth={4} />
        {/* the shift: a close below the swing low */}
        <Mk d={handCircle([sx(v, MSS), sy(v, (K[MSS].o + K[MSS].c) / 2)], 30, 44, 71)} color={RED} w={6} />
        <Note x={sx(v, MSS) + 4} y={sy(v, K[30].l) + 64} size={34} rot={-3} color={RED} anchor="middle">
          TUTUP DI BAWAH
        </Note>
        <Mk d={roughLine([sx(v, TP) - 26, sy(v, L) + 46], [sx(v, TP) - 2, sy(v, L) + 70], 95, 0.5, 1)} color={GREEN} w={10} />
        <Mk d={roughLine([sx(v, TP) - 2, sy(v, L) + 70], [sx(v, TP) + 40, sy(v, L) + 14], 96, 0.5, 1)} color={GREEN} w={10} />
        <Source />
      </svg>
      <SeriesTag />
      <Caption words="Masuk pas balik ke zona, stop di atas wick." hot={4} />
    </>
  );
};

const CheckShot = () => {
  // Preliminary tally (BTC/USDT 1h, 15 Jun – 29 Nov 2026): 10 setups (sweep of a 5-bar swing high + close below the
  // last swing low); in 6 price never came back to the half-wick zone. Outcomes of the other 4 need 5m data.
  const dots = Array.from({length: 10}, (_, k) => ({x: 210 + (k % 5) * 165, y: 840 + Math.floor(k / 5) * 190, miss: k < 6}));
  return (
    <>
      <div style={{position: 'absolute', left: 90, right: 90, top: 300, fontFamily: fonts.heading, fontWeight: 800, fontSize: 88, lineHeight: 1.02, letterSpacing: '-0.025em', color: INK}}>
        <div>CEK JUJUR:</div>
        <div>
          <span style={{position: 'relative', display: 'inline-block'}}>
            <span style={{position: 'absolute', left: -8, right: -8, top: '18%', bottom: '4%', background: YELLOW, opacity: 0.8, transform: 'rotate(-1.5deg)', borderRadius: 6}} />
            <span style={{position: 'relative'}}>10 SETUP</span>
          </span>
        </div>
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {dots.map((d, k) => (
          <g key={k}>
            <Highlight x0={d.x - 58} x1={d.x + 58} y0={d.y - 58} y1={d.y + 58} seed={k * 13} color={d.miss ? '#CBD5E1' : '#9CC8FF'} opacity={0.7} />
            <Mk d={handCircle([d.x, d.y], 62, 62, k * 17 + 3)} color={d.miss ? '#64748B' : BLUE} w={6} />
            {d.miss ? (
              <>
                <Mk d={roughLine([d.x - 26, d.y - 26], [d.x + 26, d.y + 26], k * 5 + 1, 1, 2)} color="#64748B" w={8} />
                <Mk d={roughLine([d.x + 26, d.y - 26], [d.x - 26, d.y + 26], k * 5 + 2, 1, 2)} color="#64748B" w={8} />
              </>
            ) : (
              <Note x={d.x} y={d.y + 22} size={60} rot={0} anchor="middle">
                ✓
              </Note>
            )}
          </g>
        ))}
        <Note x={130} y={1270} size={46} rot={-2} color="#475569">
          6× HARGA NGGAK BALIK KE ZONA
        </Note>
        <Note x={130} y={1336} size={46} rot={-2}>
          4× DAPET ENTRY
        </Note>
        <text x={130} y={1420} fontFamily={fonts.mono} fontWeight={600} fontSize={22} fill={INK} fillOpacity={0.55} letterSpacing="0.06em">
          BTC/USDT · 1 JAM · BINANCE · JUN–NOV 2026
        </text>
      </svg>
      <SeriesTag />
      <Caption words="Enam dari sepuluh kali, harga nggak balik." hot={0} />
    </>
  );
};

const CoverShot = () => {
  const v: View = {i0: 15, i1: 32, p0: 58750, p1: 60950};
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform="translate(0 -120)">
        <Candles v={v} upto={31} />
      </g>
      <text x={PLOT.x0} y={PLOT.y1 - 58} fontFamily={fonts.mono} fontWeight={600} fontSize={22} fill={INK} fillOpacity={0.55} letterSpacing="0.06em">
        BTC/USDT · 1 JAM · BINANCE · 29 JUN 2026
      </text>
    </svg>
  );
};

const SHOTS: Record<string, () => ReactNode> = {cover: CoverShot, hook: HookShot, trap: TrapShot, sweep: SweepShot, setup: SetupShot, check: CheckShot};

export const MarkerStyle = ({shot = 'hook'}: {shot?: string}) => {
  const Shot = SHOTS[shot] ?? HookShot;
  return (
    <AbsoluteFill style={{background: PAPER}}>
      <Paper />
      <Shot />
      {shot !== 'cover' && <CornerLogo from={0} plate />}
    </AbsoluteFill>
  );
};
