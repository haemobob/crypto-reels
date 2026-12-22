/**
 * rekap-2026: a wordless chart race through 2026 (user direction 22 Dec 2026: "simple, non-narrative, fast-paced,
 * the price movement of each asset"). Bitcoin, then S&P 500, then IHSG, then gold: each line races from 1 Jan to its
 * last close with the camera riding the head, pauses on its dated incidents, zooms out to the whole year and slams
 * its grade on the bar. A set of four chips at the top fills with the grades; the last chart shrinks into the
 * scoreboard, which answers the opening: only one of the four rose.
 *
 * Seams (4 kinds): push (Bitcoin → S&P, IHSG → gold), whip (S&P → IHSG), shrink into the board row, and the
 * hook's headline carried up into the kicker. Inside each chart the viewport moves every frame.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {
  BAR_F,
  BOARD,
  BOARD_ORDER,
  END_LABEL,
  FINAL,
  FULL_AT,
  NAME,
  ORDER,
  PINS,
  RACE_FROM,
  RACE_TO,
  S,
  SCENE_FRAMES,
  SEAM,
  SLAM,
  boardLand,
  dayAt,
  segStart,
  valAt,
  type Asset,
} from './race';

const clampX = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.out) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clampX, easing: e}));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const hit = (f: number, at: number, d: number) => (f >= at && f < at + d ? 1 - (f - at) / d : 0);
const shadow = '0 2px 14px rgba(5,11,24,0.6)';
const pct = (v: number, dp = 1) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(dp).replace('.', ',')}%`;
const toneOf = (v: number) => (v >= 0 ? colors.positive : colors.negative);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
/** Day 0 = 31 Dec 2025. */
const dateOf = (d: number) => {
  const t = new Date(Date.UTC(2025, 11, 31) + Math.floor(d) * 86400000);
  return `${t.getUTCDate()} ${MONTHS[t.getUTCMonth()]} ${t.getUTCFullYear()}`;
};
const price = (k: Asset, v: number) => {
  const x = Math.round(S[k].base * (1 + v / 100)).toLocaleString('de-DE');
  return k === 'SPX' || k === 'IHSG' ? `${x} poin` : `$${x}`;
};

// ---------------------------------------------------------------------------------------------------------------
// Viewports: a window riding the head during the race, the whole year after it

type R = {x0: number; y0: number; x1: number; y1: number};
type V = {d0: number; d1: number; vt: number; vb: number};
const BIG: R = {x0: 60, y0: 690, x1: 1020, y1: 1420};
const WIN = 130;
const HEAD_AT = 0.6;
const lerpV = (a: V, b: V, t: number): V => ({d0: mix(a.d0, b.d0, t), d1: mix(a.d1, b.d1, t), vt: mix(a.vt, b.vt, t), vb: mix(a.vb, b.vb, t)});
const lerpR = (a: R, b: R, t: number): R => ({x0: mix(a.x0, b.x0, t), y0: mix(a.y0, b.y0, t), x1: mix(a.x1, b.x1, t), y1: mix(a.y1, b.y1, t)});
const rangeOf = (k: Asset, d0: number, d1: number) => {
  let lo = Infinity;
  let hi = -Infinity;
  for (const q of S[k].pts) {
    if (q[0] < d0) continue;
    if (q[0] > d1) break;
    lo = Math.min(lo, q[1]);
    hi = Math.max(hi, q[1]);
  }
  const hv = valAt(k, d1);
  return [Math.min(lo, hv), Math.max(hi, hv)];
};
const raceRaw = (k: Asset, t: number) => {
  const head = dayAt(k, t);
  const d0 = Math.max(0, head - HEAD_AT * WIN);
  const [lo, hi] = rangeOf(k, d0, head);
  return {d0, head, lo, hi};
};
const raceVp = (k: Asset, t: number): V => {
  const now = raceRaw(k, t);
  // the vertical range follows the visible data, averaged over the last 10 frames so it glides
  let lo = 0;
  let hi = 0;
  for (let i = 0; i < 10; i++) {
    const s = raceRaw(k, t - i);
    lo += s.lo / 10;
    hi += s.hi / 10;
  }
  lo = Math.min(lo, now.lo);
  hi = Math.max(hi, now.hi);
  const span = Math.max(hi - lo, 10);
  return {d0: now.d0, d1: now.d0 + WIN, vt: hi + span * 0.5, vb: lo - span * 0.45};
};
const FULL: Record<Asset, V> = Object.fromEntries(
  ORDER.map((k) => {
    const [lo, hi] = rangeOf(k, 0, 366);
    const span = hi - lo;
    return [k, {d0: 0, d1: 372, vt: hi + span * 0.22, vb: lo - span * 0.16}];
  }),
) as Record<Asset, V>;
const viewAt = (k: Asset, t: number): V => {
  if (t <= RACE_TO) return raceVp(k, t);
  return lerpV(raceVp(k, RACE_TO), FULL[k], ramp(t, RACE_TO, FULL_AT, ease.inOut));
};

// ---------------------------------------------------------------------------------------------------------------
// The board (screen space): rows best first

const ROW_TOP = 700;
const ROW_H = 180;
const LANE = {x0: 330, x1: 752};
const rowTop = (k: Asset) => ROW_TOP + BOARD_ORDER.indexOf(k) * ROW_H;
const laneRect = (k: Asset): R => ({x0: LANE.x0, y0: rowTop(k) + 24, x1: LANE.x1, y1: rowTop(k) + 146});
const LANE_V: Record<Asset, V> = Object.fromEntries(
  ORDER.map((k) => {
    const [lo, hi] = rangeOf(k, 0, 366);
    const top = Math.max(hi, 0);
    const bot = Math.min(lo, 0);
    const pad = (top - bot) * 0.08;
    return [k, {d0: 0, d1: 365, vt: top + pad, vb: bot - pad}];
  }),
) as Record<Asset, V>;
const UNIT: Record<Asset, string> = {BTC: 'dalam dolar AS', SPX: 'indeks saham AS', IHSG: 'rupiah, sampai 18 Des', GOLD: 'dolar AS per ons'};

// ---------------------------------------------------------------------------------------------------------------
// Seams

type Kind = 'push' | 'whip';
const ENTRY: Record<Asset, Kind | null> = {BTC: null, SPX: 'push', IHSG: 'whip', GOLD: 'push'};
const seamOffset = (kind: Kind, p: number, incoming: boolean) => {
  const s = incoming ? 1 - p : -p;
  return kind === 'push' ? {dx: 0, dy: s * 900, blur: Math.sin(Math.PI * p) * 4} : {dx: s * 1120, dy: 0, blur: Math.sin(Math.PI * p) * 14};
};

const pathOf = (k: Asset, upTo: number, X: (d: number) => number, Y: (v: number) => number) => {
  const out: string[] = [];
  for (const q of S[k].pts) {
    if (q[0] > upTo) break;
    out.push(`${out.length ? 'L' : 'M'} ${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`);
  }
  if (upTo > 0) out.push(`L ${X(upTo).toFixed(1)} ${Y(valAt(k, upTo)).toFixed(1)}`);
  return out.join(' ');
};

/** One asset's chart: the line, fills, grid, month axis, pins and the head's live readout. */
const Chart = ({k, f}: {k: Asset; f: number}) => {
  const i = ORDER.indexOf(k);
  const start = segStart(i);
  const end = i + 1 < ORDER.length ? segStart(i + 1) : BOARD;
  const last = i + 1 === ORDER.length;
  if (f < start - (ENTRY[k] ? SEAM : 0) || f >= end + (last ? 14 : SEAM)) return null;
  const t = f - start;
  let r = BIG;
  let v = viewAt(k, t);
  let dx = 0;
  let dy = 0;
  let blur = 0;
  let det = 1;
  if (ENTRY[k] && f < start + SEAM) {
    const o = seamOffset(ENTRY[k]!, ramp(f, start - SEAM, start + SEAM, ease.inOut), true);
    ({dx, dy, blur} = o);
  }
  if (!last && f >= end - SEAM) {
    const nxt = ORDER[i + 1];
    const o = seamOffset(ENTRY[nxt]!, ramp(f, end - SEAM, end + SEAM, ease.inOut), false);
    ({dx, dy, blur} = o);
  }
  if (last && f >= end) {
    // shrink into its row on the board
    const u = ramp(f, end, end + 12, ease.inOut);
    r = lerpR(BIG, laneRect(k), u);
    v = lerpV(v, LANE_V[k], u);
    det = 1 - ramp(f, end, end + 6);
  }
  const W = r.x1 - r.x0;
  const H = r.y1 - r.y0;
  const X = (d: number) => r.x0 + ((d - v.d0) / (v.d1 - v.d0)) * W;
  const Y = (val: number) => r.y0 + ((v.vt - val) / (v.vt - v.vb)) * H;
  const head = dayAt(k, t);
  const hv = valAt(k, head);
  const path = pathOf(k, head, X, Y);
  const zero = Y(0);
  const span = v.vt - v.vb;
  const step = span > 90 ? 20 : span > 45 ? 10 : span > 18 ? 5 : 2;
  const grid: number[] = [];
  for (let g = Math.ceil(v.vb / step) * step; g <= v.vt; g += step) grid.push(g);
  const id = `rc-${k}`;
  const done = t >= RACE_TO;
  const hx = X(head);
  const hy = Y(hv);
  // pins: where each label sits
  const pins = PINS[k].map((p) => {
    const x = X(p.d);
    const y = Y(valAt(k, p.d));
    const w = Math.max(p.t1.length * 20, (p.t2 ?? '').length * 13, (p.t3 ?? '').length * 15);
    const right = x > (r.x0 + r.x1) / 2 + 40;
    const tx = right ? Math.max(r.x0 + 14 + w, Math.min(r.x1 - 14, x + 12)) : Math.min(r.x1 - 14 - w, Math.max(r.x0 + 14, x - 12));
    const ly = Math.max(r.y0 + 50, Math.min(r.y1 - (p.t3 ? 128 : 96), y + (p.up ? -100 : 76)));
    const at = head >= p.d - 0.01 ? f - (start + Math.round(PIN_REACH[k][PINS[k].indexOf(p)])) : -1;
    const on = x > r.x0 - 20;
    return {p, x, y, right, tx, ly, at: on ? at : -1, x0: right ? tx - w : tx, x1: right ? tx : tx + w, y0: ly - 40, y1: ly + (p.t3 ? 76 : 40)};
  });
  const labelFree = (gy: number) =>
    gy > r.y0 + 34 && gy < r.y1 - 56 && !pins.some((b) => b.at >= 0 && b.x0 < r.x0 + 110 && gy - 26 < b.y1 && gy > b.y0);
  // the readout beside the head; flips to the left when it would leave the chart
  const pillW = 230;
  const pillH = 70;
  const boxes = pins.filter((b) => b.at >= 0);
  const fits = (x: number, y: number) =>
    x >= r.x0 + 8 && x + pillW <= r.x1 - 8 && y >= r.y0 + 8 && y + pillH <= r.y1 - 50 && !boxes.some((b) => x < b.x1 && x + pillW > b.x0 && y < b.y1 && y + pillH > b.y0);
  const spots: Array<[number, number]> = [
    [hx + 24, hy - 35],
    [hx + 24, hy - 100],
    [hx + 24, hy + 30],
    [hx - 24 - pillW, hy - 100],
    [hx - 24 - pillW, hy + 30],
    [hx - 24 - pillW, hy - 35],
  ];
  const [px, py] = spots.find(([x, y]) => fits(x, y)) ?? [Math.min(hx + 24, r.x1 - 8 - pillW), Math.max(r.y0 + 8, Math.min(r.y1 - 50 - pillH, hy - 35))];
  const pillA = det * (1 - ramp(t, RACE_TO, RACE_TO + 8));
  const slam = hit(f, start + SLAM, 16);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined}}>
      <defs>
        <clipPath id={id}>
          <rect x={r.x0} y={r.y0} width={W} height={H} rx={mix(12, 26, det)} />
        </clipPath>
        <clipPath id={`${id}-up`}>
          <rect x={r.x0} y={r.y0} width={W} height={Math.max(0, zero - r.y0)} />
        </clipPath>
        <clipPath id={`${id}-dn`}>
          <rect x={r.x0} y={zero} width={W} height={Math.max(0, r.y1 - zero)} />
        </clipPath>
        <linearGradient id={`${id}-gu`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={zero} y2={Math.min(zero - 1, Y(v.vt))}>
          <stop offset={0} stopColor={colors.positive} stopOpacity={0.05} />
          <stop offset={1} stopColor={colors.positive} stopOpacity={0.34} />
        </linearGradient>
        <linearGradient id={`${id}-gd`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={zero} y2={Math.max(zero + 1, Y(v.vb))}>
          <stop offset={0} stopColor={colors.negative} stopOpacity={0.05} />
          <stop offset={1} stopColor={colors.negative} stopOpacity={0.32} />
        </linearGradient>
      </defs>
      <clipPath id={`${id}-band`}>
        <rect x={0} y={BIG.y0 - 4} width={1080} height={BIG.y1 - BIG.y0 + 8} />
      </clipPath>
      <g clipPath={`url(#${id}-band)`}>
      <g transform={`translate(${dx} ${dy})`}>
        <rect x={r.x0} y={r.y0} width={W} height={H} rx={mix(12, 26, det)} fill={colors.bg2} stroke={colors.light} strokeOpacity={0.22} strokeWidth={2} />
        <g clipPath={`url(#${id})`}>
          {MONTHS.map((m, mi) => {
            const x = X((mi * 365) / 12);
            const endLab = mi === 11 && done;
            const xm = endLab ? Math.min(X(S[k].endDay) + 6, r.x1 - 14) : X((mi * 365) / 12 + 15);
            if (mi === 10 && done && Math.min(X(S[k].endDay) + 6, r.x1 - 14) - 92 < xm + 30) return null;
            return (
              <g key={m} opacity={det}>
                <line x1={x} x2={x} y1={r.y0} y2={r.y1} stroke={colors.light} strokeOpacity={0.07} strokeWidth={1.5} />
                <text x={xm} y={r.y1 - 20} textAnchor={endLab ? 'end' : 'middle'} fontFamily={fonts.heading} fontWeight={endLab ? 700 : 600} fontSize={25} fill={endLab ? colors.text : colors.muted}>
                  {endLab ? END_LABEL[k] : m}
                </text>
              </g>
            );
          })}
          {grid.map((g) => (
            <g key={g} opacity={det}>
              {g !== 0 && <line x1={r.x0} x2={r.x1} y1={Y(g)} y2={Y(g)} stroke={colors.light} strokeOpacity={0.07} strokeWidth={1.5} />}
              {labelFree(Y(g)) && (
                <text x={r.x0 + 16} y={Y(g) - 8} fontFamily={fonts.mono} fontWeight={600} fontSize={23} fill={colors.muted} opacity={0.85}>
                  {g > 0 ? `+${g}%` : g < 0 ? `−${-g}%` : '0%'}
                </text>
              )}
            </g>
          ))}
          <line x1={r.x0} x2={r.x1} y1={zero} y2={zero} stroke={colors.muted} strokeOpacity={0.6} strokeWidth={2} strokeDasharray="10 8" />
          {head > 0.2 && (
            <>
              <path d={`${path} L ${hx} ${zero} L ${X(0)} ${zero} Z`} fill={`url(#${id}-gu)`} clipPath={`url(#${id}-up)`} />
              <path d={`${path} L ${hx} ${zero} L ${X(0)} ${zero} Z`} fill={`url(#${id}-gd)`} clipPath={`url(#${id}-dn)`} />
            </>
          )}
          <path d={path || `M ${X(0)} ${Y(0)}`} fill="none" stroke={colors.light} strokeWidth={mix(3, 5, det)} strokeLinejoin="round" strokeLinecap="round" />
          {pins.map(({p, x, y, right, tx, ly, at}, pi) => {
            if (at < 0) return null;
            const a = ramp(at, 0, 6) * det * interpolate(x, [r.x0 - 20, r.x0 + 50], [0, 1], clampX);
            const c = p.tone === 'neg' ? colors.negative : p.tone === 'pos' ? colors.positive : colors.text;
            const anchor = right ? 'end' : 'start';
            const above = ly < y;
            const pop = 1 + 0.5 * hit(at, 0, 10);
            return (
              <g key={pi} opacity={a}>
                <circle cx={x} cy={y} r={11 * pop} fill={c} />
                <line x1={x} y1={y} x2={x} y2={above ? ly + (p.t2 && t < RACE_TO ? 46 : 14) : ly - 36} stroke={c} strokeWidth={2.5} opacity={0.85} />
                <g transform={`translate(${tx} ${ly}) scale(${mix(1.25, 1, ramp(at, 0, 8))})`}>
                  <text textAnchor={anchor} fontFamily={fonts.heading} fontWeight={800} fontSize={36} fill={c} stroke={colors.bg2} strokeWidth={8} paintOrder="stroke">
                    {p.t1}
                  </text>
                  {p.t2 && (
                    <text opacity={1 - ramp(t, RACE_TO, FULL_AT)} y={33} textAnchor={anchor} fontFamily={fonts.body} fontWeight={500} fontSize={26} fill={colors.muted} stroke={colors.bg2} strokeWidth={6} paintOrder="stroke">
                      {p.t2}
                    </text>
                  )}
                  {p.t3 && (
                    <text opacity={1 - ramp(t, RACE_TO, FULL_AT)} y={70} textAnchor={anchor} fontFamily={fonts.heading} fontWeight={700} fontSize={29} fill={colors.text} stroke={colors.bg2} strokeWidth={7} paintOrder="stroke">
                      {p.t3}
                    </text>
                  )}
                </g>
              </g>
            );
          })}
          {head > 0.2 && (
            <g>
              {slam > 0 && <circle cx={hx} cy={hy} r={12 + 60 * (1 - slam)} fill="none" stroke={toneOf(hv)} strokeWidth={5} opacity={slam} />}
              <circle cx={hx} cy={hy} r={11 * (1 + 0.4 * slam)} fill={colors.text} />
            </g>
          )}
          {/* live readout */}
          <g opacity={pillA} transform={`translate(${px} ${py})`}>
            <rect width={pillW} height={pillH} rx={14} fill={colors.bg} fillOpacity={0.88} stroke={toneOf(hv)} strokeOpacity={0.7} strokeWidth={2.5} />
            <text x={pillW / 2} y={36} textAnchor="middle" fontFamily={fonts.mono} fontWeight={800} fontSize={36} fill={toneOf(hv)}>
              {pct(hv)}
            </text>
            <text x={pillW / 2} y={61} textAnchor="middle" fontFamily={fonts.mono} fontWeight={600} fontSize={21} fill={colors.muted}>
              {price(k, hv)}
            </text>
          </g>
        </g>
      </g>
      </g>
    </svg>
  );
};
/** Local frame at which the head reaches each pin. */
const PIN_REACH: Record<Asset, number[]> = Object.fromEntries(
  ORDER.map((k) => [
    k,
    PINS[k].map((p) => {
      for (let t = RACE_FROM - 12; t <= RACE_TO; t++) if (dayAt(k, t) >= p.d - 0.01) return t;
      return RACE_TO;
    }),
  ]),
) as Record<Asset, number[]>;

// ---------------------------------------------------------------------------------------------------------------
// The scoreboard

const lanePath = (k: Asset, upTo: number) => {
  const r = laneRect(k);
  const v = LANE_V[k];
  const X = (d: number) => r.x0 + (d / 365) * (r.x1 - r.x0);
  const Y = (val: number) => r.y0 + ((v.vt - val) / (v.vt - v.vb)) * (r.y1 - r.y0);
  return {path: pathOf(k, upTo, X, Y), X, Y, r};
};
const Board = ({f}: {f: number}) => {
  if (f < BOARD) return null;
  const best = BOARD_ORDER[0];
  const bestAt = boardLand(best);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {BOARD_ORDER.map((k) => {
        const top = rowTop(k);
        const land = boardLand(k);
        const isGold = k === ORDER[ORDER.length - 1];
        const shell = isGold ? ramp(f, BOARD + 5, BOARD + 13) : ramp(f, land - 2, land + 9);
        if (shell <= 0) return null;
        const slide = isGold ? 0 : (1 - ramp(f, land - 2, land + 9)) * 700;
        const draw = isGold ? (f >= BOARD + 14 ? 1 : 0) : ramp(f, land, land + 16, ease.inOut);
        const upTo = draw * S[k].endDay;
        const {path, X, Y, r} = lanePath(k, upTo);
        const g = FINAL[k] * ramp(f, land, land + 14);
        const gIn = ramp(f, land, land + 6);
        const isBest = k === best;
        const glow = isBest ? ramp(f, bestAt + 6, bestAt + 16) : 0;
        const zero = Y(0);
        return (
          <g key={k} opacity={shell} transform={`translate(${slide} 0)`}>
            <rect x={60} y={top + 8} width={960} height={ROW_H - 16} rx={22} fill={colors.bg2} stroke={isBest ? colors.positive : colors.light} strokeOpacity={isBest ? 0.3 + 0.7 * glow : 0.2} strokeWidth={isBest ? 2 + 3 * glow : 2} />
            <text x={96} y={top + 84} fontFamily={fonts.heading} fontWeight={700} fontSize={46} fill={colors.text}>
              {NAME[k]}
            </text>
            <text x={96} y={top + 124} fontFamily={fonts.body} fontWeight={500} fontSize={25} fill={colors.muted}>
              {UNIT[k]}
            </text>
            <line x1={r.x0} x2={r.x1} y1={zero} y2={zero} stroke={colors.muted} strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="6 6" />
            {(draw > 0 || isGold) && <path d={path} fill="none" stroke={colors.light} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" opacity={isGold ? ramp(f, BOARD + 10, BOARD + 14) : 1} />}
            {upTo > 1 && <circle cx={X(upTo)} cy={Y(valAt(k, upTo))} r={6} fill={colors.text} />}
            {gIn > 0 && (
              <text x={882} y={top + 106} textAnchor="middle" fontFamily={fonts.mono} fontWeight={800} fontSize={58 * (1 + 0.1 * hit(f, land + 4, 12))} fill={toneOf(FINAL[k])} opacity={gIn}>
                {pct(g)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Words: the kicker and the set of four at the top, the headline below them

const Head = ({f, a, b, top = 450, children}: {f: number; a: number; b: number; top?: number; children: ReactNode}) => {
  const t = ramp(f, a, a + 9);
  const o = t * (1 - ramp(f, b - 5, b, ease.in));
  if (o <= 0.01) return null;
  return <div style={{position: 'absolute', left: 70, right: 70, top, textAlign: 'center', opacity: o, transform: `translateY(${(1 - t) * 30}px)`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined}}>{children}</div>;
};
const outline = (w: number) => ({WebkitTextStroke: `${w}px rgba(5,11,24,0.85)`, paintOrder: 'stroke fill'}) as const;
const big = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 800, fontSize: 84, color, lineHeight: 1.04, letterSpacing: '-0.01em', textShadow: shadow, ...outline(12)}) as const;
const name = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 700, fontSize: 70, color, lineHeight: 1.05, letterSpacing: '-0.01em', textShadow: shadow, ...outline(10)}) as const;
const sub = (color: string = colors.muted) => ({fontFamily: fonts.mono, fontWeight: 600, fontSize: 38, color, marginTop: 10, textShadow: shadow}) as const;

const Kicker = ({f}: {f: number}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 268, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 700, fontSize: 34, letterSpacing: '0.06em', color: colors.light, textShadow: shadow, opacity: ramp(f, -6, 4)}}>
    RAPOR INVESTASI 2026
  </div>
);
const Chips = ({f}: {f: number}) => {
  const out = ramp(f, BOARD, BOARD + 10);
  if (out >= 1) return null;
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 322, display: 'flex', gap: 14, justifyContent: 'center', opacity: 1 - out}}>
      {ORDER.map((k, i) => {
        const s = segStart(i);
        const graded = f >= s + SLAM;
        const current = f >= s - SEAM && f < (i + 1 < ORDER.length ? segStart(i + 1) - SEAM : BOARD) && !graded;
        const pop = hit(f, s + SLAM, 12);
        return (
          <div
            key={k}
            style={{
              width: 206,
              height: 74,
              borderRadius: 16,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: current ? colors.blue : graded ? colors.bg2 : 'rgba(11,23,48,0.6)',
              border: `2px solid ${graded ? toneOf(FINAL[k]) : current ? colors.blue : 'rgba(117,199,255,0.3)'}`,
              transform: `scale(${1 + 0.12 * pop})`,
            }}
          >
            <div style={{fontFamily: fonts.heading, fontWeight: 700, fontSize: graded ? 23 : 28, color: current || graded ? colors.text : colors.muted}}>{NAME[k]}</div>
            {graded && <div style={{fontFamily: fonts.mono, fontWeight: 800, fontSize: 28, color: toneOf(FINAL[k])}}>{pct(FINAL[k])}</div>}
          </div>
        );
      })}
    </div>
  );
};

export const Race = () => {
  const f = useCurrentFrame();
  const best = BOARD_ORDER[0];
  return (
    <AbsoluteFill style={{backgroundColor: colors.bg}}>
      {/* a faint ruled ground that drifts left, so the frame never parks */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 24}, (_, i) => {
          const x = ((i * 90 - f * 1.2) % 2160 + 2160) % 2160 - 540;
          return <line key={i} x1={x} x2={x} y1={0} y2={1920} stroke={colors.light} strokeOpacity={0.03} strokeWidth={2} />;
        })}
      </svg>
      <Board f={f} />
      {ORDER.map((k) => (
        <Chart key={k} k={k} f={f} />
      ))}
      <Kicker f={f} />
      <Chips f={f} />
      {/* hook (bar 1) */}
      <Head f={f} a={-10} b={Math.round(BAR_F)} top={438}>
        <div style={big()}>Cuma 1 dari 4</div>
        <div style={big(colors.positive)}>yang naik</div>
      </Head>
      {ORDER.map((k, i) => {
        const s = segStart(i);
        const a = i === 0 ? Math.round(BAR_F) : s + 2;
        const b = i + 1 < ORDER.length ? segStart(i + 1) : BOARD;
        const t = f - s;
        const head = dayAt(k, t);
        const graded = t >= SLAM;
        return (
          <Head key={k} f={f} a={a} b={b}>
            <div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26}}>
              <span style={name()}>{NAME[k]}</span>
              {graded && <span style={{...name(toneOf(FINAL[k])), fontFamily: fonts.mono, fontWeight: 800, fontSize: 80, display: 'inline-block', transform: `scale(${1 + 0.3 * hit(f, s + SLAM, 14)})`}}>{pct(FINAL[k])}</span>}
            </div>
            <div style={sub(graded ? colors.muted : colors.light)}>{graded ? `1 Jan – ${END_LABEL[k]} 2026` : dateOf(head < 1 ? 1 : head)}</div>
          </Head>
        );
      })}
      <Head f={f} a={BOARD + 4} b={boardLand(best)}>
        <div style={name()}>Nilai akhir 2026</div>
        <div style={sub()}>1 Jan sampai {END_LABEL.BTC}</div>
      </Head>
      <Head f={f} a={boardLand(best)} b={SCENE_FRAMES + 30}>
        <div style={big()}>Cuma 1 yang naik</div>
        <div style={{...sub(colors.positive), fontFamily: fonts.heading, fontWeight: 700, fontSize: 46}}>{NAME[best]}</div>
      </Head>
    </AbsoluteFill>
  );
};

