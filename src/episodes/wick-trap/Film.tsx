/**
 * wick-trap: "marker on the chart" (user, 29 Nov 2026). A grid-paper notebook, inked candles from the real BTC/USDT 1h
 * chart (28–30 Jun 2026, Binance), Cryptonite-blue marker strokes that draw themselves on the spoken word, a stop-loss
 * crowd standing on its level (the bait), a hook drawn on the wick tip (the "pancingan"), checklist cards, and an honest
 * tally page. Every beat is keyed to the narration (captions.json).
 */
import {useId, useMemo, type ReactNode} from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import captionsJson from '../../../episodes/wick-trap/captions.json';
import {Sfx, type SfxName} from '../../components/Sfx';
import type {Captions} from '../../lib/types';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {
  BLUE, cw, GREEN, handCircle, INK, K, MSS, PAPER, PLOT, RED, rnd, roughLine, smooth, STOP_LEVEL, SWEEP, SWING_HIGH, SWING_LOW, sx, sy, Ticks, top, TP, YELLOW, ZONE_HI, ZONE_LO,
  type Candle, type P, type View,
} from './MarkerStyle';
import {numeralize} from '../../lib/numerals';

const FPS = 30;
const cap = captionsJson as Captions;
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const W = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`wick-trap: word "${t}" #${n} not in captions`);
  return Math.round(hits[n].start * FPS);
};

export const T = {
  wick0: W('wick'), padahal: W('padahal'), pancingan: W('pancingan'),
  contoh: W('contoh'), nyata: W('nyata'), swing0: W('swing'), high0: W('high'), atasnya: W('atasnya'), numpuk: W('numpuk'), short: W('short'), umpannya: W('umpannya'),
  harga: W('harga'), itu2: W('itu', 2), terus: W('terus'), dibanting: W('dibanting'), itulah: W('itulah'),
  jadi: W('jadi'), jangan: W('jangan'), tunggu: W('tunggu'), dua: W('dua', 1), kesapu: W('kesapu'), candle: W('candle'), tutup: W('tutup'), bawah: W('bawah'), terakhir: W('terakhir'),
  baru: W('baru'), setengah: W('setengah'), zonanya: W('zonanya'), masuk: W('masuk'), stop3: W('stop', 3), target0: W('target'), di3: W('contoh', 1), harga2: W('harga', 2), zona0: W('zona'), lalu1: W('lalu', 1), target1: W('target', 1),
  tapi: W('tapi'), cek: W('cek'), bitcoin1: W('bitcoin', 1), november: W('november'), pola: W('pola'), sepuluh: W('sepuluh'), enam: W('enam'), balik3: W('balik', 3), zona1: W('zona', 1),
  jadi2: W('jadi', 1), wick5: W('wick', 5), sapuannya: W('sapuannya'), patah: W('patah'), nggak2: W('nggak', 1), dikejar: W('dikejar'),
  end: Math.round(cap.durationSec * FPS),
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.out) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clamp, easing: e}));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------------------------------------------------------------------------------------------------------------
// Camera over chart space: quick moves on the word, linear drift in between, a punch on the slam.

type VK = {f: number; v: View; e?: 'out' | 'inOut' | 'linear'};
const curves = {out: ease.out, inOut: ease.inOut, linear: (t: number) => t};
const viewAt = (f: number, keys: VK[]): View => {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].f <= f) i++;
  const a = keys[i];
  const b = keys[i + 1];
  if (!b) return a.v;
  const t = interpolate(f, [a.f, b.f], [0, 1], {...clamp, easing: curves[b.e ?? 'inOut']});
  return {i0: mix(a.v.i0, b.v.i0, t), i1: mix(a.v.i1, b.v.i1, t), p0: mix(a.v.p0, b.v.p0, t), p1: mix(a.v.p1, b.v.p1, t)};
};
const nudge = (v: View, di: number, dz: number): View => ({i0: v.i0 + di + dz, i1: v.i1 + di - dz, p0: v.p0 + dz * 60, p1: v.p1 - dz * 60});
const V = {
  hook: {i0: 15, i1: 32, p0: 58750, p1: 60950},
  bait: {i0: 14, i1: 33, p0: 58850, p1: 61050},
  sweep: {i0: 16, i1: 34, p0: 58800, p1: 61050},
  rule: {i0: 17, i1: 36, p0: 58750, p1: 61000},
  setup: {i0: 24, i1: 49, p0: 58700, p1: 61000},
  pay: {i0: 18, i1: 46, p0: 58700, p1: 61100},
};
const KEYS: VK[] = [
  {f: 0, v: V.hook},
  {f: T.contoh - 2, v: nudge(V.hook, 0.3, 0.5), e: 'linear'},
  {f: T.contoh + 14, v: V.bait, e: 'out'},
  {f: T.harga - 4, v: nudge(V.bait, 0.4, 0.6), e: 'linear'},
  {f: T.harga + 10, v: V.sweep, e: 'out'},
  {f: T.jadi - 2, v: nudge(V.sweep, 0.2, 0.6), e: 'linear'},
  {f: T.jadi + 12, v: V.rule, e: 'out'},
  {f: T.baru - 2, v: nudge(V.rule, 0.4, 0.5), e: 'linear'},
  {f: T.baru + 14, v: V.setup, e: 'out'},
  {f: T.tapi + 12, v: nudge(V.setup, 0.3, 0.5), e: 'linear'},
  {f: T.jadi2, v: V.pay, e: 'out'},
  {f: T.end + 70, v: nudge(V.pay, 0.6, 1.2), e: 'linear'},
];
const punch = (v: View, f: number, at: number, fi: number, fp: number, amt = 0.08): View => {
  const z = amt * (ramp(f, at, at + 4) - ramp(f, at + 6, at + 18, ease.inOut));
  const s = 1 - z;
  return {i0: fi + (v.i0 - fi) * s, i1: fi + (v.i1 - fi) * s, p0: fp + (v.p0 - fp) * s, p1: fp + (v.p1 - fp) * s};
};

// ---------------------------------------------------------------------------------------------------------------
// Candles: each forms on its word (the sweep candle rises, then is slammed back).

const formed = (o: number, x: number, g: number) => o + (x - o) * g;
const generic = (c: Candle, g: number): Candle => ({...c, h: formed(c.o, c.h, g), l: formed(c.o, c.l, g), c: formed(c.o, c.c, g)});
const sweepShape = (f: number): Candle => {
  const c = K[SWEEP];
  const u1 = ramp(f, T.harga, T.itu2, ease.out);
  const u2 = ramp(f, T.terus, T.dibanting + 5, ease.in);
  const peak = c.o + (c.h - c.o) * 0.8 * u1;
  return {...c, h: formed(c.o, c.h, u1), c: peak + (c.c - peak) * u2, l: formed(c.o, c.l, u2)};
};
const rewind = (i: number) => T.contoh + (31 - i) * 3;
const playStart = (i: number) => (i <= 32 ? T.di3 + (i - 31) * 8 : i === 33 ? T.harga2 : T.lalu1 + (i - 34) * Math.max(3, Math.round((T.target1 - T.lalu1) / 7)));
const candleAt = (i: number, f: number): Candle | null => {
  const c = K[i];
  if (i <= 27) return c;
  if (i <= 31 && f < T.contoh + 20) {
    const g = 1 - ramp(f, rewind(i), rewind(i) + 6, ease.inOut);
    return g <= 0.01 ? null : generic(c, g);
  }
  if (i === SWEEP) return f < T.harga ? null : sweepShape(f);
  if (i === MSS) return f < T.candle ? null : generic(c, ramp(f, T.candle, T.bawah + 4, ease.inOut));
  if (i === 30) return f < T.terakhir ? null : generic(c, ramp(f, T.terakhir, T.terakhir + 8));
  const s = i === 33 ? T.harga2 : playStart(i);
  const e = i === 33 ? T.zona0 : i === TP ? T.target1 : s + (i <= 32 ? 8 : 4);
  return f < s ? null : generic(c, ramp(f, s, e, ease.inOut));
};
const sweepCross = (() => {
  for (let f = T.harga; f < T.itu2 + 30; f++) if (sweepShape(f).h >= STOP_LEVEL) return f;
  return T.itu2;
})();

const Candles = ({v, f}: {v: View; f: number}) => {
  const w = cw(v);
  return (
    <>
      {K.map((_, i) => {
        if (i < Math.floor(v.i0) - 1 || i > Math.ceil(v.i1) + 1) return null;
        const c = candleAt(i, f);
        if (!c) return null;
        const x = sx(v, i);
        const y0 = sy(v, Math.max(c.o, c.c));
        const y1 = sy(v, Math.min(c.o, c.c));
        return (
          <g key={i}>
            <line x1={x} y1={sy(v, c.h)} x2={x} y2={sy(v, c.l)} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
            <rect x={x - w / 2} y={y0} width={w} height={Math.max(6, y1 - y0)} rx={Math.min(7, w * 0.22)} fill={c.c >= c.o ? GREEN : RED} stroke={INK} strokeWidth={3.5} />
          </g>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Animated marks

/** A marker stroke that draws itself on (t 0–1). Dashed strokes reveal left to right inside `span`. */
const Mk = ({d, t, color = BLUE, w = 9, dash, span, o = 1}: {d: string; t: number; color?: string; w?: number; dash?: string; span?: [number, number]; o?: number}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  if (t <= 0.001 || o <= 0.001) return null;
  if (dash && span) {
    return (
      <g opacity={o}>
        <clipPath id={`c${id}`}>
          <rect x={span[0] - 20} y={0} width={(span[1] - span[0] + 40) * t} height={1920} />
        </clipPath>
        <g clipPath={`url(#c${id})`} fill="none" strokeLinecap="round">
          <path d={d} stroke={color} strokeWidth={w} opacity={0.9} strokeDasharray={dash} />
          <path d={d} stroke={color} strokeWidth={w * 0.55} opacity={0.35} transform="translate(1.6 1.2)" strokeDasharray={dash} />
        </g>
      </g>
    );
  }
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o}>
      <path d={d} pathLength={1} stroke={color} strokeWidth={w} opacity={0.9} strokeDasharray={`${t} 2`} />
      <path d={d} pathLength={1} stroke={color} strokeWidth={w * 0.55} opacity={0.35} transform="translate(1.6 1.2)" strokeDasharray={`${t} 2`} />
    </g>
  );
};
const draw = (f: number, at: number, len = 12) => ramp(f, at, at + len, ease.inOut);
const fadeOut = (f: number, at: number, len = 8) => 1 - ramp(f, at, at + len, ease.inOut);

/** Marker handwriting that pops in (scale settle) and fades out. */
const Note = ({x, y, f, at, out = 1e9, children, color = BLUE, size = 42, rot = -3, anchor = 'start'}: {x: number; y: number; f: number; at: number; out?: number; children: ReactNode; color?: string; size?: number; rot?: number; anchor?: 'start' | 'middle' | 'end'}) => {
  const a = ramp(f, at, at + 9);
  const o = Math.min(1, a * 1.5) * fadeOut(f, out);
  if (o <= 0.01) return null;
  const s = a < 1 ? 0.55 + 0.45 * a + Math.sin(a * Math.PI) * 0.14 : 1;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <text textAnchor={anchor} fontFamily={fonts.heading} fontWeight={800} fontSize={size} fill={color} letterSpacing="-0.01em" stroke={PAPER} strokeWidth={size * 0.3} strokeLinejoin="round" paintOrder="stroke">
        {children}
      </text>
    </g>
  );
};

const Highlighter = ({x0, x1, y0, y1, t, seed, color = YELLOW, o = 1}: {x0: number; x1: number; y0: number; y1: number; t: number; seed: number; color?: string; o?: number}) => {
  if (t <= 0.001 || o <= 0.001) return null;
  const xe = x0 + (x1 - x0) * t;
  const n = 8;
  const topE: P[] = Array.from({length: n + 1}, (_, k) => [x0 + ((xe - x0) * k) / n, y0 + (rnd(seed + k) - 0.5) * 8]);
  const botE: P[] = Array.from({length: n + 1}, (_, k) => [xe - ((xe - x0) * k) / n, y1 + (rnd(seed + 40 + k) - 0.5) * 8]);
  const d = `M ${[...topE, ...botE].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')} Z`;
  return <path d={d} fill={color} opacity={0.55 * o} style={{mixBlendMode: 'multiply'}} />;
};

/** The "pancingan": a hook drawn in marker on the wick tip (tip at x, y). */
/** A fishing hook drawn like an icon (🪝): eye on top, shank, J bend, barbed point. */
const FishHook = ({size = 80}: {size?: number}) => (
  <svg width={size * 0.62} height={size} viewBox="0 0 62 100" style={{display: 'inline-block', verticalAlign: 'middle', marginLeft: 6, overflow: 'visible'}}>
    <g fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={38} cy={12} r={8} />
      <path d="M 38 20 L 38 70 Q 38 92 20 92 Q 6 92 6 76 L 6 64 L 16 72" />
    </g>
    <g fill="none" stroke="#9AA6B8" strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={38} cy={12} r={8} />
      <path d="M 38 20 L 38 70 Q 38 92 20 92 Q 6 92 6 76 L 6 64 L 16 72" />
    </g>
  </svg>
);

/** A stop-loss person: pops in at `at`, is swept at `pop` (burst ring, flies off). */
const Stopper = ({x, y, f, at, pop, h = 74, seed}: {x: number; y: number; f: number; at: number; pop: number; h?: number; seed: number}) => {
  const a = ramp(f, at, at + 9);
  if (a <= 0.01) return null;
  if (f >= pop) {
    const u = ramp(f, pop, pop + 14, ease.out);
    if (u >= 1) return null;
    const r = 12 + u * 26;
    return (
      <g transform={`translate(${x} ${y - h * 0.45})`} opacity={1 - u}>
        <circle r={r} fill="none" stroke={RED} strokeWidth={4} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
          const ang = (k / 8) * Math.PI * 2 + rnd(seed + k) * 0.3;
          return <line key={k} x1={Math.cos(ang) * (r + 6)} y1={Math.sin(ang) * (r + 6)} x2={Math.cos(ang) * (r + 18)} y2={Math.sin(ang) * (r + 18)} stroke={RED} strokeWidth={4} strokeLinecap="round" />;
        })}
        <g transform={`translate(${(rnd(seed) - 0.5) * 60 * u} ${-70 * u}) rotate(${(rnd(seed + 9) - 0.5) * 120 * u})`}>
          <circle cy={-h * 0.35} r={h * 0.16} fill="#475569" stroke={INK} strokeWidth={2.5} />
          <rect x={-h * 0.21} y={-h * 0.15} width={h * 0.42} height={h * 0.6} rx={h * 0.17} fill="#64748B" stroke={INK} strokeWidth={2.5} />
        </g>
      </g>
    );
  }
  const s = a < 1 ? 0.5 + 0.5 * a + Math.sin(a * Math.PI) * 0.15 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cy={-h * 0.8} r={h * 0.16} fill="#475569" stroke={INK} strokeWidth={2.5} />
      <rect x={-h * 0.21} y={-h * 0.6} width={h * 0.42} height={h * 0.6} rx={h * 0.17} fill="#64748B" stroke={INK} strokeWidth={2.5} />
      <rect x={-h * 0.12} y={-h * 0.42} width={h * 0.24} height={h * 0.15} rx={3} fill={RED} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The chart page

const CROWD = [24.3, 25.8, 27.3, 28.8, 30.3, 31.8];
const popAt = (k: number) => sweepCross + Math.round(Math.abs(CROWD[k] - SWEEP) * 2.5);

const ChartPage = ({f, v}: {f: number; v: View}) => {
  const hi = K[SWING_HIGH].h;
  const L = K[SWING_LOW].l;
  const wk = K[SWEEP];
  const wx = sx(v, SWEEP);
  const wTop = sy(v, (candleAt(SWEEP, f) ?? wk).h);
  const stopY = sy(v, STOP_LEVEL);
  const zx0 = sx(v, SWEEP) - cw(v);
  const zx1 = sx(v, 42);
  const setupO = 1;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {/* setup zone (under the candles) */}
      <Highlighter x0={zx0} x1={zx1} y0={sy(v, ZONE_HI)} y1={sy(v, ZONE_LO)} t={draw(f, T.zonanya - 6, 16)} seed={5} />
      {/* bait: the stop crowd's level, highlighted as the bait */}
      <Highlighter x0={sx(v, 23.5)} x1={sx(v, 32.6)} y0={stopY - 92} y1={stopY + 6} t={draw(f, T.umpannya - 4, 12)} seed={9} o={fadeOut(f, T.harga, 6)} />
      <Candles v={v} f={f} />
      <Ticks v={v} />
      {/* hook beat */}
      <Mk d={handCircle([wx, (sy(v, wk.h) + sy(v, top(wk))) / 2], 52, (sy(v, top(wk)) - sy(v, wk.h)) / 2 + 36, 11)} t={draw(f, T.wick0 - 2, 14)} o={fadeOut(f, T.contoh)} />
      {/* bait beat: swing high, the crowd on its stop level */}
      <Mk d={roughLine([sx(v, 14.2), sy(v, hi)], [sx(v, 23.2), sy(v, hi)], 31, 1.5, 6)} t={draw(f, T.swing0, 10)} w={6} dash="16 14" span={[sx(v, 14.2), sx(v, 23.2)]} o={fadeOut(f, T.baru)} />
      <Note x={sx(v, 14.3)} y={sy(v, hi) - 66} f={f} at={T.high0} out={T.harga} size={38} rot={-2}>
        SWING
      </Note>
      <Note x={sx(v, 14.3)} y={sy(v, hi) - 24} f={f} at={T.high0 + 2} out={T.harga} size={38} rot={-2}>
        HIGH
      </Note>
      <Mk d={roughLine([sx(v, 23.4), stopY], [sx(v, 32.6), stopY], 77, 1.5, 8)} t={draw(f, T.atasnya - 2, 10)} color={RED} w={5} dash="14 14" span={[sx(v, 23.4), sx(v, 32.6)]} o={fadeOut(f, T.baru) * (f > T.kesapu && f < T.kesapu + 14 ? 0.6 + 0.4 * Math.cos((f - T.kesapu) * 0.9) : 1)} />
      {CROWD.map((i, k) => (
        <Stopper key={k} x={sx(v, i)} y={stopY - 4} f={f} at={T.numpuk + k * 5} pop={popAt(k)} seed={k * 7} />
      ))}
      <Note x={sx(v, 32.8)} y={stopY - 150} f={f} at={T.short - 6} out={T.harga} size={42} rot={-3} anchor="end" color={RED}>
        STOP LOSS
      </Note>
      <Note x={sx(v, 32.8)} y={stopY - 102} f={f} at={T.short} out={T.harga} size={42} rot={-3} anchor="end" color={RED}>
        PARA SHORT
      </Note>
      <Note x={sx(v, 23.1)} y={stopY - 34} f={f} at={T.umpannya} out={T.harga} size={52} rot={-5} color="#B08900" anchor="end">
        = UMPAN
      </Note>
      {/* sweep beat */}
      <Note x={wx - 96} y={stopY - 120} f={f} at={sweepCross + 4} out={T.jadi} size={72} rot={-6} color={RED} anchor="end">
        SWEEP!
      </Note>
      <Mk d={roughLine([wx + 50, wTop + 20], [wx + 50, sy(v, wk.c) + 30], 55, 3, 4)} t={draw(f, T.dibanting, 8)} color={RED} o={fadeOut(f, T.jadi)} />
      <Mk d={smooth([[wx + 32, sy(v, wk.c) + 4], [wx + 50, sy(v, wk.c) + 30], [wx + 68, sy(v, wk.c) + 4]])} t={draw(f, T.dibanting + 6, 4)} color={RED} o={fadeOut(f, T.jadi)} />
      <Note x={wx + 80} y={sy(v, wk.c) + 80} f={f} at={T.dibanting + 4} out={T.jadi} size={44} rot={-3} color={RED}>
        DIBANTING
      </Note>
      <Mk d={handCircle([wx, (sy(v, wk.h) + sy(v, top(wk))) / 2], 46, (sy(v, top(wk)) - sy(v, wk.h)) / 2 + 30, 13)} t={draw(f, T.itulah, 12)} o={fadeOut(f, T.baru)} />
      {/* rule beat: don't sell the first wick; the shift below the swing low */}
      <Note x={wx - 70} y={sy(v, wk.h) + 10} f={f} at={T.jangan} out={T.tunggu + 6} size={44} rot={-4} color={RED} anchor="end">
        JANGAN JUAL DI SINI
      </Note>
      <Mk d={roughLine([sx(v, SWING_LOW) - 16, sy(v, L)], [zx1, sy(v, L)], 61, 1.5, 10)} t={draw(f, T.candle - 4, 14)} color={f < T.target0 ? BLUE : '#0E9F7A'} w={6} dash="16 14" span={[sx(v, SWING_LOW) - 16, zx1]} />
      <Note x={sx(v, 35.6)} y={sy(v, L) + 52} f={f} at={T.candle + 4} out={T.baru} size={36} rot={-2} anchor="end">
        SWING LOW
      </Note>
      <Mk d={handCircle([sx(v, MSS), sy(v, (K[MSS].o + K[MSS].c) / 2) + 6], 32, 50, 71)} t={draw(f, T.bawah, 12)} color={RED} w={6} />
      <Note x={sx(v, MSS) + 4} y={sy(v, K[30].l) + 66} f={f} at={T.bawah + 4} size={36} rot={-3} color={RED} anchor="middle">
        TUTUP DI BAWAH
      </Note>
      {/* setup beat: half the wick, the zone, entry, stop, target */}
      <Mk d={roughLine([wx - 34, sy(v, ZONE_LO)], [wx + 34, sy(v, ZONE_LO)], 88, 1, 2)} t={draw(f, T.setengah, 8)} w={8} />
      <Note x={wx + 46} y={sy(v, ZONE_LO) + 56} f={f} at={T.setengah + 2} out={T.masuk} size={34} rot={-2}>
        SETENGAH WICK
      </Note>
      <Note x={sx(v, 42.4)} y={sy(v, (ZONE_HI + ZONE_LO) / 2) + 12} f={f} at={T.zonanya} size={36} rot={-2} color="#B08900">
        ZONA
      </Note>
      <Mk d={roughLine([sx(v, SWEEP) + 20, sy(v, ZONE_LO)], [zx1, sy(v, ZONE_LO)], 81, 1.2, 6)} t={draw(f, T.masuk, 10)} w={6} o={setupO} />
      <Note x={sx(v, 42.4)} y={sy(v, ZONE_LO) + 24} f={f} at={T.masuk + 2} size={36} rot={-2}>
        ENTRY
      </Note>
      <Mk d={roughLine([zx0, sy(v, ZONE_HI) - 18], [zx1, sy(v, ZONE_HI) - 18], 91, 1.2, 8)} t={draw(f, T.stop3, 10)} color={RED} w={6} />
      <Note x={sx(v, 42.4)} y={sy(v, ZONE_HI) - 6} f={f} at={T.stop3 + 2} size={36} rot={-2} color={RED}>
        SL
      </Note>
      <Note x={sx(v, 42.4)} y={sy(v, L) + 12} f={f} at={T.target0} size={36} rot={-2} color="#0E9F7A">
        TP
      </Note>
      {(() => {
        const c33 = candleAt(33, f);
        return c33 && c33.h >= ZONE_LO ? <circle cx={sx(v, 33)} cy={sy(v, ZONE_LO)} r={12 * ramp(f, T.zona0 - 2, T.zona0 + 4)} fill={BLUE} stroke={PAPER} strokeWidth={4} /> : null;
      })()}
      <Mk d={smooth([[sx(v, TP) - 26, sy(v, L) + 46], [sx(v, TP) - 2, sy(v, L) + 70], [sx(v, TP) + 40, sy(v, L) + 14]])} t={draw(f, T.target1, 10)} color={GREEN} w={10} />
      <Note x={sx(v, TP) + 6} y={sy(v, L) + 118} f={f} at={T.target1 + 4} out={T.tapi} size={36} rot={-3} color="#0E9F7A" anchor="middle">
        TP KENA
      </Note>
      {/* payoff: the wick alone is not the signal */}
      <Mk d={handCircle([wx, (sy(v, wk.h) + sy(v, top(wk))) / 2], 46, (sy(v, top(wk)) - sy(v, wk.h)) / 2 + 30, 17)} t={draw(f, T.wick5 - 4, 10)} color={RED} />
      <Mk d={roughLine([wx - 46, sy(v, wk.h) - 10], [wx + 46, sy(v, top(wk)) + 20], 19, 2, 3)} t={draw(f, T.wick5 + 4, 6)} color={RED} />
      <text x={PLOT.x0} y={PLOT.y1 + 62} fontFamily={fonts.body} fontWeight={500} fontSize={26} fill={INK} fillOpacity={0.6}>
        Data: Binance, BTC/USDT 1 jam, 28–30 Juni 2026
      </text>
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The tally page (honest check)

const TallyPage = ({f}: {f: number}) => {
  const dots = Array.from({length: 10}, (_, k) => ({x: 210 + (k % 5) * 165, y: 860 + Math.floor(k / 5) * 190, miss: k < 6}));
  const src = 'Bitcoin, grafik 1 jam, 15 Juni – 29 November 2026 (Binance)';
  const typed = Math.round(src.length * ramp(f, T.bitcoin1, T.november + 6, (x) => x));
  const head = ramp(f, T.cek - 2, T.cek + 8);
  const ten = ramp(f, T.sepuluh - 2, T.sepuluh + 8);
  return (
    <>
      <div style={{position: 'absolute', left: 90, right: 90, top: 300, fontFamily: fonts.heading, fontWeight: 800, fontSize: 92, lineHeight: 1.02, letterSpacing: '-0.025em', color: INK}}>
        <div style={{opacity: head, transform: `translateY(${(1 - head) * 30}px)`}}>CEK JUJUR:</div>
        <div style={{opacity: ten, transform: `translateY(${(1 - ten) * 30}px)`}}>
          <span style={{position: 'relative', display: 'inline-block'}}>
            <span style={{position: 'absolute', left: -8, top: '18%', bottom: '4%', width: `calc(${ten * 100}% + 16px)`, background: YELLOW, opacity: 0.8, transform: 'rotate(-1.5deg)', borderRadius: 6}} />
            <span style={{position: 'relative'}}>10 SETUP</span>
          </span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 92, top: 560, fontFamily: fonts.body, fontWeight: 500, fontSize: 30, color: INK, opacity: 0.7}}>
        {src.slice(0, typed)}
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {dots.map((d, k) => {
          const at = T.pola + k * 3;
          const a = ramp(f, at, at + 9);
          if (a <= 0.01) return null;
          const s = a < 1 ? 0.5 + 0.5 * a + Math.sin(a * Math.PI) * 0.15 : 1;
          const crossAt = T.enam + k * 4;
          const backAt = T.balik3 + (k - 6) * 3;
          return (
            <g key={k} transform={`translate(${d.x} ${d.y}) scale(${s}) translate(${-d.x} ${-d.y})`}>
              <Highlighter x0={d.x - 58} x1={d.x + 58} y0={d.y - 58} y1={d.y + 58} t={1} seed={k * 13} color={f >= (d.miss ? crossAt : backAt) ? (d.miss ? '#CBD5E1' : '#9CC8FF') : '#E2E8F0'} o={1.2} />
              <Mk d={handCircle([d.x, d.y], 62, 62, k * 17 + 3)} t={a} color={f >= crossAt && d.miss ? '#64748B' : BLUE} w={6} />
              {d.miss ? (
                <>
                  <Mk d={roughLine([d.x - 26, d.y - 26], [d.x + 26, d.y + 26], k * 5 + 1, 1, 2)} t={draw(f, crossAt, 4)} color="#64748B" w={8} />
                  <Mk d={roughLine([d.x + 26, d.y - 26], [d.x - 26, d.y + 26], k * 5 + 2, 1, 2)} t={draw(f, crossAt + 3, 4)} color="#64748B" w={8} />
                </>
              ) : (
                <Mk d={smooth([[d.x - 24, d.y], [d.x - 6, d.y + 20], [d.x + 28, d.y - 22]])} t={draw(f, backAt, 6)} color={BLUE} w={9} />
              )}
            </g>
          );
        })}
        <Note x={130} y={1290} f={f} at={T.balik3} size={46} rot={-2} color="#475569">
          6× NGGAK BALIK DALAM 24 JAM
        </Note>
        <Note x={130} y={1352} f={f} at={T.zona1} size={46} rot={-2}>
          4× BALIK KE ZONA
        </Note>
        <text x={130} y={1410} fontFamily={fonts.body} fontWeight={500} fontSize={26} fill={INK} fillOpacity={0.6 * ramp(f, T.pola, T.pola + 10)}>
          Setup: stop di atas swing high kesapu, lalu tutup di bawah swing low.
        </text>
      </svg>
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Headline zone: hook headline, example sticker, checklist cards

const HookHeadline = ({f}: {f: number}) => {
  const out = ramp(f, T.contoh - 2, T.contoh + 8, ease.in);
  if (out >= 1) return null;
  const rise = ramp(f, 0, 8);
  const strike = draw(f, T.padahal, 8);
  const pan = ramp(f, T.pancingan - 2, T.pancingan + 8);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 290, opacity: 1 - out, transform: `translateY(${(1 - rise) * 24 - out * 60}px)`}}>
      <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 96, lineHeight: 1.02, letterSpacing: '-0.025em', color: INK}}>
        <div>
          <span style={{position: 'relative', display: 'inline-block'}}>
            <span style={{position: 'absolute', left: -8, right: -8, top: '18%', bottom: '4%', background: YELLOW, opacity: 0.8, transform: 'rotate(-1.5deg)', borderRadius: 6}} />
            <span style={{position: 'relative'}}>WICK PANJANG</span>
          </span>
        </div>
        <div style={{position: 'relative', display: 'inline-block'}}>
          = JUAL?
          <svg width={420} height={120} style={{position: 'absolute', left: -10, top: 0, overflow: 'visible'}}>
            <Mk d={roughLine([0, 62], [400, 48], 7, 3, 4)} t={strike} color={RED} w={11} />
          </svg>
        </div>
      </div>
      {pan > 0.01 && (
        <div style={{position: 'absolute', left: 446, top: 120, transform: `rotate(-7deg) scale(${0.55 + 0.45 * pan + Math.sin(pan * Math.PI) * 0.14})`, transformOrigin: 'left center', opacity: Math.min(1, pan * 1.5), fontFamily: fonts.heading, fontWeight: 800, fontSize: 64, color: BLUE, letterSpacing: '-0.02em', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center'}}>
          PANCINGAN! <FishHook size={80} />
        </div>
      )}
    </div>
  );
};

const Card = ({f, at, out, children, top = 290}: {f: number; at: number; out: number; children: ReactNode; top?: number}) => {
  const a = ramp(f, at, at + 10);
  const o = ramp(f, out, out + 8, ease.in);
  if (a <= 0.01 || o >= 1) return null;
  const s = a < 1 ? 0.6 + 0.4 * a + Math.sin(a * Math.PI) * 0.08 : 1;
  return (
    <div style={{position: 'absolute', left: 90, top, transform: `translateY(${-o * 80}px) rotate(-1.5deg) scale(${s})`, transformOrigin: 'left top', opacity: 1 - o, background: '#FFF4C2', border: `4px solid ${INK}`, borderRadius: 18, padding: '18px 28px 20px', boxShadow: '0 8px 0 rgba(15,23,42,0.16)', fontFamily: fonts.heading, fontWeight: 800, color: INK}}>
      {children}
    </div>
  );
};

const Item = ({f, at, tick, text, cross = false}: {f: number; at: number; tick: number; text: string; cross?: boolean}) => {
  const a = ramp(f, at, at + 8);
  const t = draw(f, tick, 7);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 18, fontSize: 44, lineHeight: 1.2, marginTop: 10, opacity: a, transform: `translateX(${(1 - a) * -20}px)`}}>
      <svg width={52} height={52} style={{overflow: 'visible', flex: 'none'}}>
        <rect x={4} y={4} width={44} height={44} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
        {cross ? (
          <>
            <Mk d={roughLine([12, 12], [42, 42], 3, 1, 2)} t={t} color={RED} w={8} />
            <Mk d={roughLine([42, 12], [12, 42], 4, 1, 2)} t={draw(f, tick + 3, 5)} color={RED} w={8} />
          </>
        ) : (
          <Mk d={smooth([[10, 26], [22, 40], [50, 4]])} t={t} color={BLUE} w={9} />
        )}
      </svg>
      <span>{text}</span>
    </div>
  );
};

const Example = ({f}: {f: number}) => {
  const a = ramp(f, T.nyata - 2, T.nyata + 8);
  const o = ramp(f, T.harga - 6, T.harga + 2, ease.in);
  if (a <= 0.01 || o >= 1) return null;
  const s = a < 1 ? 0.6 + 0.4 * a + Math.sin(a * Math.PI) * 0.1 : 1;
  return (
    <div style={{position: 'absolute', left: 90, top: 300, transform: `translateY(${-o * 70}px) rotate(-2deg) scale(${s})`, transformOrigin: 'left top', opacity: 1 - o}}>
      <div style={{display: 'inline-block', background: INK, color: '#FFFFFF', fontFamily: fonts.heading, fontWeight: 800, fontSize: 72, padding: '6px 22px 12px', borderRadius: 12, letterSpacing: '-0.02em'}}>
        CONTOH <span style={{color: YELLOW}}>NYATA</span>
      </div>
      <div style={{marginTop: 14, fontFamily: fonts.body, fontWeight: 600, fontSize: 34, color: INK, opacity: 0.75}}>Bitcoin, grafik 1 jam, 29 Juni 2026</div>
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Captions (bottom karaoke box) and paper

const CaptionBox = ({f}: {f: number}) => {
  const t = f / FPS;
  // numbers show as digits in the caption box (user decision, 30 Nov 2026)
  const words = useMemo(() => numeralize(cap.words), []);
  const chunks = useMemo(() => {
    const out: Array<[number, number]> = [];
    let s = 0;
    let len = 0;
    words.forEach((w, i) => {
      len += w.text.length + 1;
      // A sentence always ends its box (the next one starts fresh); commas and colons end it once it is long enough.
      const end = /[.?!]$/.test(w.text) || (/[:,]$/.test(w.text) && len > 14);
      if (end || len > 32 || i - s >= 6 || i === words.length - 1) {
        out.push([s, i]);
        s = i + 1;
        len = 0;
      }
    });
    return out;
  }, [words]);
  const k = chunks.findIndex(([a], i) => t >= words[a].start - 0.08 && (i === chunks.length - 1 || t < words[chunks[i + 1][0]].start - 0.08));
  if (k < 0 || t > cap.durationSec + 0.3) return null;
  const [a, b] = chunks[k];
  let cur = -1;
  for (let i = a; i <= b; i++) if (t >= words[i].start - 0.03) cur = i;
  return (
    <div style={{position: 'absolute', left: 100, right: 100, top: 1450, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: INK, borderRadius: 16, padding: '14px 26px 18px', fontFamily: fonts.heading, fontWeight: 700, fontSize: 46, lineHeight: 1.16, textAlign: 'center', maxWidth: 880}}>
        {words.slice(a, b + 1).map((w, j) => {
          const i = a + j;
          return (
            <span key={i} style={{color: i === cur ? YELLOW : i < cur ? '#FFFFFF' : 'rgba(255,255,255,0.45)'}}>
              {w.text}
              {j < b - a ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Paper = ({ox, oy}: {ox: number; oy: number}) => {
  const mx = ((ox % 36) + 36) % 36;
  const my = ((oy % 36) + 36) % 36;
  const bx = ((ox % 180) + 180) % 180;
  const by = ((oy % 180) + 180) % 180;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect width={1080} height={1920} fill={PAPER} />
      {Array.from({length: 33}, (_, k) => {
        const x = mx + (k - 1) * 36;
        const major = Math.abs(((x - bx) % 180 + 180) % 180) < 1;
        return <line key={`v${k}`} x1={x} y1={0} x2={x} y2={1920} stroke={BLUE} strokeOpacity={major ? 0.17 : 0.085} strokeWidth={major ? 2 : 1.5} />;
      })}
      {Array.from({length: 56}, (_, k) => {
        const y = my + (k - 1) * 36;
        const major = Math.abs(((y - by) % 180 + 180) % 180) < 1;
        return <line key={`h${k}`} x1={0} y1={y} x2={1080} y2={y} stroke={BLUE} strokeOpacity={major ? 0.17 : 0.085} strokeWidth={major ? 2 : 1.5} />;
      })}
    </svg>
  );
};

const SeriesTag = ({f}: {f: number}) => {
  const a = ramp(f, T.contoh, T.contoh + 10);
  if (a <= 0.01) return null;
  return (
    <div style={{position: 'absolute', right: 90, top: 176, transform: `rotate(2deg) scale(${0.7 + 0.3 * a})`, transformOrigin: 'right center', opacity: a, background: INK, color: '#FFFFFF', fontFamily: fonts.heading, fontWeight: 800, fontSize: 34, padding: '8px 18px 10px', borderRadius: 10, letterSpacing: '0.02em'}}>
      JEBAKAN <span style={{color: YELLOW}}>WICK</span>
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Sound: marker squeaks on draws, pops on the crowd, a slam on "dibanting", a register on the target.

const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    ['chalk-slide-medium', T.wick0 - 2, 0.3, 14],
    ['chalk-slide-medium', T.padahal, 0.3, 10],
    ['ui-clicks-notification-pop', T.pancingan, 0.45],
    ['transition-swoosh', T.contoh, 0.4],
    ['paper-movement-2', T.nyata - 2, 0.45],
    ['chalk-slide-medium', T.swing0, 0.25, 10],
    ['chalk-slide-medium', T.atasnya - 2, 0.25, 10],
    ['island-game-simple-button-clicking', T.umpannya, 0.4],
    ['metalic-riser', T.harga, 0.25, Math.max(10, sweepCross - T.harga + 4)],
    ['whoosh-and-hit-2', T.dibanting - 3, 0.5],
    ['chalk-slide-medium', T.itulah, 0.25, 12],
    ['chalk-slide-medium', T.jangan, 0.25, 10],
    ['paper-movement-2', T.tunggu, 0.45],
    ['switch-click', T.kesapu, 0.5],
    ['chalk-slide-medium', T.candle - 4, 0.25, 12],
    ['whoosh-deep-short', T.tutup, 0.35],
    ['switch-click', T.terakhir + 2, 0.5],
    ['transition-swoosh', T.baru, 0.35],
    ['chalk-slide-medium', T.setengah, 0.25, 8],
    ['chalk-slide-medium', T.zonanya - 6, 0.3, 16],
    ['click-3', T.masuk, 0.4],
    ['click-3', T.stop3, 0.4],
    ['click-3', T.target0, 0.4],
    ['ping', T.zona0, 0.35],
    ['cash-register-1', T.target1, 0.45],
    ['paper-movement-2', T.tapi, 0.5],
    ['typewriter-2', T.bitcoin1, 0.25, T.november + 6 - T.bitcoin1],
    ['ui-reveal', T.balik3, 0.4],
    ['paper-movement-2', T.jadi2, 0.5],
    ['paper-movement-2', T.jadi2 + 14, 0.35],
    ['switch-click', T.sapuannya + 4, 0.5],
    ['switch-click', T.patah + 4, 0.5],
    ['button-click', T.dikejar, 0.5],
  ];
  return (
    <>
      <Audio src={staticFile('episodes/wick-trap/score.mp3')} volume={1} />
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
      {CROWD.map((_, k) => (
        <Sfx key={`n${k}`} name="bright-ui-retro-click" at={T.numpuk + k * 5} volume={0.22} />
      ))}
      {CROWD.map((_, k) => (
        <Sfx key={`p${k}`} name="ui-clicks-notification-pop" at={popAt(k)} volume={0.32} />
      ))}
      {Array.from({length: 10}, (_, k) => (
        <Sfx key={`d${k}`} name="bright-ui-retro-click" at={T.pola + k * 3} volume={0.2} />
      ))}
      {Array.from({length: 6}, (_, k) => (
        <Sfx key={`x${k}`} name="switch-click" at={T.enam + k * 4} volume={0.25} />
      ))}
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------

export const Film = () => {
  const f = useCurrentFrame();
  const base = viewAt(f, KEYS);
  const v = punch(base, f, T.dibanting + 2, SWEEP, 60200, 0.07);
  const page = ramp(f, T.tapi, T.tapi + 12, ease.inOut) - ramp(f, T.jadi2, T.jadi2 + 12, ease.inOut);
  const px = -1080 * page;
  // The paper's grid moves with the chart (it is the same sheet), and with the page slide.
  const ox = sx(v, 0) + px;
  const oy = sy(v, 60000);
  return (
    <AbsoluteFill style={{background: PAPER}}>
      <Paper ox={ox} oy={oy} />
      <AbsoluteFill style={{transform: `translateX(${px}px)`}}>
        <ChartPage f={f} v={v} />
        <HookHeadline f={f} />
        <Example f={f} />
        <Card f={f} at={T.dua - 4} out={T.baru}>
          <div style={{fontSize: 40, letterSpacing: '0.02em', color: BLUE}}>TUNGGU 2 HAL:</div>
          <Item f={f} at={T.dua} tick={T.kesapu} text="STOP DI ATAS KESAPU" />
          <Item f={f} at={T.dua + 6} tick={T.terakhir} text="TUTUP DI BAWAH SWING LOW" />
        </Card>
        <Card f={f} at={T.sapuannya - 12} out={T.end + 200}>
          <div style={{fontSize: 40, letterSpacing: '0.02em', color: BLUE}}>KUNCINYA:</div>
          <Item f={f} at={T.sapuannya - 6} tick={T.sapuannya + 4} text="TUNGGU SAPUANNYA" />
          <Item f={f} at={T.patah - 8} tick={T.patah + 4} text="TUNGGU STRUKTUR PATAH" />
          <Item f={f} at={T.nggak2} tick={T.dikejar} text="NGGAK BALIK? JANGAN KEJAR" cross />
        </Card>
      </AbsoluteFill>
      {page > 0.001 && (
        <AbsoluteFill style={{transform: `translateX(${px + 1080}px)`}}>
          <TallyPage f={f} />
        </AbsoluteFill>
      )}
      <SeriesTag f={f} />
      <CaptionBox f={f} />
      <Sound />
    </AbsoluteFill>
  );
};
