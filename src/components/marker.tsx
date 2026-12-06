/**
 * The "marker on the chart" whiteboard kit (user's favourite look, 29 Nov 2026; first used in wick-trap):
 * grid-paper ground, Cryptonite-blue felt-tip strokes that draw themselves on, yellow highlighter, hand-written notes
 * that pop in, and the bottom karaoke caption box. Frame-driven and deterministic (jitter is seeded).
 */
import {useId, useMemo, type ReactNode} from 'react';
import {interpolate} from 'remotion';
import {numeralize} from '../lib/numerals';
import type {Captions} from '../lib/types';
import {ease} from '../theme/motion';
import {fonts} from '../theme/typography';

export const MK = {paper: '#F7F5EF', ink: '#0F172A', blue: '#1677FF', green: '#16C79A', greenInk: '#0E9F7A', red: '#FF5263', yellow: '#FFD43B', gold: '#B08900', grey: '#64748B'};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ramp = (f: number, a: number, b: number, e = ease.out) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clamp, easing: e}));
export const draw = (f: number, at: number, len = 12) => ramp(f, at, at + len, ease.inOut);
export const fadeOut = (f: number, at: number, len = 8) => 1 - ramp(f, at, at + len, ease.inOut);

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
  for (let k = 0; k <= 26; k++) {
    const a = -2.2 + ((Math.PI * 2 + 0.7) * k) / 26;
    const g = 1 + 0.07 * (k / 26);
    pts.push([c[0] + Math.cos(a) * rx * g, c[1] + Math.sin(a) * ry * g]);
  }
  return smooth(jitter(pts, seed, 3));
};

/** A felt-tip stroke that draws itself on (t 0–1). Dashed strokes reveal left to right inside `span`. */
export const Mk = ({d, t, color = MK.blue, w = 9, dash, span, o = 1}: {d: string; t: number; color?: string; w?: number; dash?: string; span?: [number, number]; o?: number}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  if (t <= 0.001 || o <= 0.001) return null;
  if (dash && span) {
    return (
      <g opacity={o}>
        <clipPath id={`c${id}`}>
          <rect x={span[0] - 20} y={-2000} width={(span[1] - span[0] + 40) * t} height={6000} />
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

/** Marker handwriting that pops in (scale settle) and fades out. */
export const Note = ({x, y, f, at, out = 1e9, children, color = MK.blue, size = 42, rot = -3, anchor = 'start', weight = 800}: {x: number; y: number; f: number; at: number; out?: number; children: ReactNode; color?: string; size?: number; rot?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number}) => {
  const a = ramp(f, at, at + 9);
  const o = Math.min(1, a * 1.5) * fadeOut(f, out);
  if (o <= 0.01) return null;
  const s = a < 1 ? 0.55 + 0.45 * a + Math.sin(a * Math.PI) * 0.14 : 1;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <text textAnchor={anchor} fontFamily={fonts.heading} fontWeight={weight} fontSize={size} fill={color} letterSpacing="-0.01em" stroke={MK.paper} strokeWidth={size * 0.3} strokeLinejoin="round" paintOrder="stroke">
        {children}
      </text>
    </g>
  );
};

/** Highlighter swipe from x0 to x1 (t 0–1), multiply-blended. */
export const Highlighter = ({x0, x1, y0, y1, t, seed, color = MK.yellow, o = 1}: {x0: number; x1: number; y0: number; y1: number; t: number; seed: number; color?: string; o?: number}) => {
  if (t <= 0.001 || o <= 0.001) return null;
  const xe = x0 + (x1 - x0) * t;
  const n = 8;
  const top: P[] = Array.from({length: n + 1}, (_, k) => [x0 + ((xe - x0) * k) / n, y0 + (rnd(seed + k) - 0.5) * 8]);
  const bot: P[] = Array.from({length: n + 1}, (_, k) => [xe - ((xe - x0) * k) / n, y1 + (rnd(seed + 40 + k) - 0.5) * 8]);
  const d = `M ${[...top, ...bot].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')} Z`;
  return <path d={d} fill={color} opacity={0.55 * o} style={{mixBlendMode: 'multiply'}} />;
};

/** Grid paper; ox/oy slide the grid with the camera (it is the same sheet). */
export const Paper = ({ox = 0, oy = 0}: {ox?: number; oy?: number}) => {
  const m = (v: number, s: number) => ((v % s) + s) % s;
  const mx = m(ox, 36);
  const my = m(oy, 36);
  const bx = m(ox, 180);
  const by = m(oy, 180);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect width={1080} height={1920} fill={MK.paper} />
      {Array.from({length: 33}, (_, k) => {
        const x = mx + (k - 1) * 36;
        const major = Math.abs(m(x - bx, 180)) < 1;
        return <line key={`v${k}`} x1={x} y1={0} x2={x} y2={1920} stroke={MK.blue} strokeOpacity={major ? 0.17 : 0.085} strokeWidth={major ? 2 : 1.5} />;
      })}
      {Array.from({length: 56}, (_, k) => {
        const y = my + (k - 1) * 36;
        const major = Math.abs(m(y - by, 180)) < 1;
        return <line key={`h${k}`} x1={0} y1={y} x2={1080} y2={y} stroke={MK.blue} strokeOpacity={major ? 0.17 : 0.085} strokeWidth={major ? 2 : 1.5} />;
      })}
    </svg>
  );
};

/** Series sticker, top right. */
export const SeriesTag = ({f, at = 0, children}: {f: number; at?: number; children: ReactNode}) => {
  const a = ramp(f, at, at + 10);
  if (a <= 0.01) return null;
  return (
    <div style={{position: 'absolute', right: 90, top: 176, transform: `rotate(2deg) scale(${0.7 + 0.3 * a})`, transformOrigin: 'right center', opacity: a, background: MK.ink, color: '#FFFFFF', fontFamily: fonts.heading, fontWeight: 800, fontSize: 34, padding: '8px 18px 10px', borderRadius: 10, letterSpacing: '0.02em'}}>
      {children}
    </div>
  );
};

/** Bottom karaoke caption box. A sentence always ends its box; commas and colons end it once it is long enough. */
export const CaptionBox = ({f, captions, fps = 30, top = 1450, scaleWords = false}: {f: number; captions: Captions; fps?: number; top?: number; scaleWords?: boolean}) => {
  const t = f / fps;
  // numbers show as digits ("410", "1.437"; with scaleWords "1 miliar"): one caption word per spoken number
  const words = useMemo(() => numeralize(captions.words, {scaleWords}), [captions.words, scaleWords]);
  const chunks = useMemo(() => {
    const out: Array<[number, number]> = [];
    let s = 0;
    let len = 0;
    words.forEach((w, i) => {
      len += w.text.length + 1;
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
  if (k < 0 || t > captions.durationSec + 0.3) return null;
  const [a, b] = chunks[k];
  let cur = -1;
  for (let i = a; i <= b; i++) if (t >= words[i].start - 0.03) cur = i;
  return (
    <div style={{position: 'absolute', left: 100, right: 100, top, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: MK.ink, borderRadius: 16, padding: '14px 26px 18px', fontFamily: fonts.heading, fontWeight: 700, fontSize: 46, lineHeight: 1.16, textAlign: 'center', maxWidth: 880}}>
        {words.slice(a, b + 1).map((w, j) => {
          const i = a + j;
          return (
            <span key={i} style={{color: i === cur ? MK.yellow : i < cur ? '#FFFFFF' : 'rgba(255,255,255,0.45)'}}>
              {/* a word never breaks at its own hyphen ("gila-gilaan") */}
              <span style={{whiteSpace: 'nowrap'}}>{w.text.replace(/\*/g, '')}</span>
              {j < b - a ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** A sticky checklist card in the headline zone; `items` tick on their frames. */
export const Card = ({f, at, out = 1e9, children, top = 290, left = 90}: {f: number; at: number; out?: number; children: ReactNode; top?: number; left?: number}) => {
  const a = ramp(f, at, at + 10);
  const o = ramp(f, out, out + 8, ease.in);
  if (a <= 0.01 || o >= 1) return null;
  const s = a < 1 ? 0.6 + 0.4 * a + Math.sin(a * Math.PI) * 0.08 : 1;
  return (
    <div style={{position: 'absolute', left, top, transform: `translateY(${-o * 80}px) rotate(-1.5deg) scale(${s})`, transformOrigin: 'left top', opacity: 1 - o, background: '#FFF4C2', border: `4px solid ${MK.ink}`, borderRadius: 18, padding: '18px 28px 20px', boxShadow: '0 8px 0 rgba(15,23,42,0.16)', fontFamily: fonts.heading, fontWeight: 800, color: MK.ink}}>
      {children}
    </div>
  );
};
export const Item = ({f, at, tick, text, mark = 'check', color, size = 44}: {f: number; at: number; tick: number; text: ReactNode; mark?: 'check' | 'cross'; color?: string; size?: number}) => {
  const a = ramp(f, at, at + 8);
  const t = draw(f, tick, 7);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 18, fontSize: size, lineHeight: 1.2, marginTop: 10, opacity: a, transform: `translateX(${(1 - a) * -20}px)`}}>
      <svg width={52} height={52} style={{overflow: 'visible', flex: 'none'}}>
        <rect x={4} y={4} width={44} height={44} rx={8} fill="#FFFFFF" stroke={MK.ink} strokeWidth={4} />
        {mark === 'cross' ? (
          <>
            <Mk d={roughLine([12, 12], [42, 42], 3, 1, 2)} t={t} color={color ?? MK.red} w={8} />
            <Mk d={roughLine([42, 12], [12, 42], 4, 1, 2)} t={draw(f, tick + 3, 5)} color={color ?? MK.red} w={8} />
          </>
        ) : (
          <Mk d={smooth([[10, 26], [22, 40], [50, 4]])} t={t} color={color ?? MK.blue} w={9} />
        )}
      </svg>
      <span>{text}</span>
    </div>
  );
};
