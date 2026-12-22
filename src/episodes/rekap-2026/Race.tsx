/**
 * rekap-2026: a wordless chart race through 2026, all four at once (user direction 22 Dec 2026: "simple,
 * non-narrative, fast-paced", then "show the movement of all at once"). Bitcoin, the S&P 500, IHSG and gold race on
 * one chart from 1 Jan to 21 Des, each line in its own colour with a live name and % at its head. The time axis grows
 * with the race, so the past compresses as the year runs; the % axis widens as the lines spread. Each dated incident
 * slows the race for a beat and a half, rings its point and writes itself under the date ticker. At the end the
 * ranking lands worst first, and the one line above 0% answers the opening: only one of the four rose.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {
  END,
  END_LABEL,
  EVENTS,
  FINAL,
  HOOK_END,
  LAST_DAY,
  LINE,
  NAME,
  ORDER,
  RANKED,
  S,
  SCENE_FRAMES,
  WIN_AT,
  dayAt,
  dwellEnd,
  TEXT_F,
  evFrame,
  headOf,
  landAt,
  valAt,
  type Asset,
  type Ev,
} from './race';

const clampX = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.out) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clampX, easing: e}));
const hit = (f: number, at: number, d: number) => (f >= at && f < at + d ? 1 - (f - at) / d : 0);
const shadow = '0 2px 14px rgba(5,11,24,0.6)';
const pct = (v: number) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(1).replace('.', ',')}%`;
const toneOf = (v: number) => (v >= 0 ? colors.positive : colors.negative);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
/** First day of each month (day 0 = 31 Dec 2025), plus 1 Jan 2027. */
const MSTART = [1, 32, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335, 366];
const dateOf = (d: number) => {
  const t = new Date(Date.UTC(2025, 11, 31) + Math.max(1, Math.floor(d)) * 86400000);
  return `${t.getUTCDate()} ${MONTHS[t.getUTCMonth()]} ${t.getUTCFullYear()}`;
};

// ---------------------------------------------------------------------------------------------------------------
// The view: the time axis runs 0 → head (at least 16 days), the % axis covers everything drawn so far

const P = {x0: 160, x1: 790, y0: 572, y1: 1392};
const LX = 814; // head labels
const CUM: Record<Asset, {lo: number[]; hi: number[]}> = Object.fromEntries(
  ORDER.map((k) => {
    const lo: number[] = [];
    const hi: number[] = [];
    let i = 0;
    let a = 0;
    let b = 0;
    const p = S[k].pts;
    for (let d = 0; d <= LAST_DAY; d++) {
      while (i < p.length && p[i][0] <= d) {
        a = Math.min(a, p[i][1]);
        b = Math.max(b, p[i][1]);
        i++;
      }
      lo.push(a);
      hi.push(b);
    }
    return [k, {lo, hi}];
  }),
) as Record<Asset, {lo: number[]; hi: number[]}>;
const rawRange = (f: number) => {
  let lo = 0;
  let hi = 0;
  for (const k of ORDER) {
    const h = headOf(k, f);
    const v = valAt(k, h);
    lo = Math.min(lo, CUM[k].lo[Math.floor(h)], v);
    hi = Math.max(hi, CUM[k].hi[Math.floor(h)], v);
  }
  return {lo, hi};
};
type View = {D: number; vt: number; vb: number};
const viewAt = (f: number): View => {
  // averaged a little ahead, so the axis widens as a line heads for the edge, never after it has crossed it
  let lo = 0;
  let hi = 0;
  for (let i = -4; i <= 8; i++) {
    const r = rawRange(f + i);
    lo += r.lo / 13;
    hi += r.hi / 13;
  }
  const span = Math.max(hi - lo, 12);
  return {D: Math.max(dayAt(f), 12), vt: hi + span * 0.1, vb: lo - span * 0.08};
};
const mapper = (v: View) => ({
  X: (d: number) => P.x0 + (d / v.D) * (P.x1 - P.x0),
  Y: (x: number) => P.y1 - ((x - v.vb) / (v.vt - v.vb)) * (P.y1 - P.y0),
});

/** Label slots at the heads: as close to each line as they can be without touching, eased over six frames. */
const GAP = (f: number) => 64 + 26 * ramp(f, END, END + 14);
/** Top-to-bottom order of the labels, with a little hysteresis so two lines running together don't flicker. */
const ORDER_AT: Asset[][] = (() => {
  const out: Asset[][] = [];
  let cur: Asset[] | null = null;
  for (let f = -12; f <= SCENE_FRAMES + 12; f++) {
    const v = viewAt(f);
    const val = Object.fromEntries(ORDER.map((k) => [k, valAt(k, headOf(k, f))])) as Record<Asset, number>;
    if (!cur) cur = [...ORDER].sort((a, b) => val[b] - val[a]);
    // no hysteresis around the named overtake (13 Mei): it must show on the labels as it is named
    const h = EVENTS.some((e) => e.t.includes('salip') && f >= evFrame(e) - 10 && f <= dwellEnd(e)) ? 0 : 0.012 * (v.vt - v.vb);
    for (let pass = 0; pass < 3; pass++)
      for (let i = 0; i + 1 < cur.length; i++) if (val[cur[i + 1]] > val[cur[i]] + h) [cur[i], cur[i + 1]] = [cur[i + 1], cur[i]];
    out.push([...cur]);
  }
  return out;
})();
const labelRaw = (f: number) => {
  const {Y} = mapper(viewAt(f));
  const g = GAP(f);
  const order = ORDER_AT[Math.max(0, Math.min(ORDER_AT.length - 1, Math.round(f) + 12))];
  const items = order.map((k) => ({k, y: Math.max(P.y0 + 30, Math.min(P.y1 - 30, Y(valAt(k, headOf(k, f)))))}));
  for (let i = 1; i < items.length; i++) items[i].y = Math.max(items[i].y, items[i - 1].y + g);
  const over = items[items.length - 1].y - (P.y1 - 30);
  if (over > 0) {
    items[items.length - 1].y -= over;
    for (let i = items.length - 2; i >= 0; i--) items[i].y = Math.min(items[i].y, items[i + 1].y - g);
  }
  return Object.fromEntries(items.map((it) => [it.k, it.y])) as Record<Asset, number>;
};
const labelY = (f: number) => {
  const out = {BTC: 0, SPX: 0, IHSG: 0, GOLD: 0} as Record<Asset, number>;
  for (let i = 0; i < 6; i++) {
    const r = labelRaw(f - i);
    for (const k of ORDER) out[k] += r[k] / 6;
  }
  return out;
};

const pathOf = (k: Asset, h: number, X: (d: number) => number, Y: (v: number) => number) => {
  let d = '';
  for (const q of S[k].pts) {
    if (q[0] > h) break;
    d += `${d ? 'L' : 'M'}${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`;
  }
  return `${d}L${X(h).toFixed(1)} ${Y(valAt(k, h)).toFixed(1)}`;
};

/** The incident in focus (its dwell), for the spotlight on its line. */
const focusOf = (f: number) => {
  for (const e of EVENTS) {
    const a = evFrame(e);
    const b = dwellEnd(e);
    if (f >= a - 3 && f < b + 8) return {k: e.k, amt: ramp(f, a - 3, a + 3) * (1 - ramp(f, b, b + 8))};
  }
  return null;
};

const Chart = ({f}: {f: number}) => {
  const v = viewAt(f);
  const {X, Y} = mapper(v);
  const ly = labelY(f);
  const zero = Y(0);
  const span = v.vt - v.vb;
  const step = [2, 5, 10, 20].find((s) => span / s <= 7) ?? 20;
  const grid: number[] = [];
  for (let g = Math.ceil(v.vb / step) * step; g <= v.vt; g += step) grid.push(g);
  const monthW = (30 * (P.x1 - P.x0)) / v.D;
  const focus = focusOf(f);
  const won = ramp(f, WIN_AT, WIN_AT + 10);
  const winner = RANKED[0];
  const tracer = ramp(f, WIN_AT + 2, WIN_AT + 44, ease.inOut);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <clipPath id="plot">
          <rect x={P.x0 - 12} y={P.y0 - 14} width={P.x1 - P.x0 + 24} height={P.y1 - P.y0 + 28} />
        </clipPath>
      </defs>
      <rect x={70} y={540} width={940} height={928} rx={26} fill={colors.bg2} fillOpacity={0.92} stroke={colors.light} strokeOpacity={0.12} strokeWidth={2} />
      {/* above the 0% line is gain, below is loss */}
      <rect x={P.x0} y={P.y0} width={P.x1 - P.x0} height={Math.max(0, zero - P.y0)} fill={colors.positive} fillOpacity={0.05} />
      <rect x={P.x0} y={zero} width={P.x1 - P.x0} height={Math.max(0, P.y1 - zero)} fill={colors.negative} fillOpacity={0.05} />
      {MSTART.slice(0, 12).map((d, i) => {
        const x = X(d);
        if (x > P.x1 - 4) return null;
        const show = monthW >= 46 || i % 2 === 0;
        return (
          <g key={d}>
            <line x1={x} x2={x} y1={P.y0} y2={P.y1} stroke={colors.light} strokeOpacity={0.08} strokeWidth={1.5} />
            {show && x < P.x1 - 30 && (
              <text x={x + 6} y={P.y1 + 40} fontFamily={fonts.heading} fontWeight={600} fontSize={24} fill={colors.muted}>
                {MONTHS[i]}
              </text>
            )}
          </g>
        );
      })}
      {grid.map((g) => (
        <g key={g}>
          {g !== 0 && <line x1={P.x0} x2={P.x1} y1={Y(g)} y2={Y(g)} stroke={colors.light} strokeOpacity={0.08} strokeWidth={1.5} />}
          {Y(g) > P.y0 + 8 && Y(g) < P.y1 - 8 && (
            <text x={P.x0 - 14} y={Y(g) + 8} textAnchor="end" fontFamily={fonts.mono} fontWeight={g === 0 ? 800 : 600} fontSize={g === 0 ? 25 : 22} fill={g === 0 ? colors.text : colors.muted}>
              {g > 0 ? `+${g}%` : g < 0 ? `−${-g}%` : '0%'}
            </text>
          )}
        </g>
      ))}
      <line x1={P.x0} x2={P.x1} y1={zero} y2={zero} stroke={colors.text} strokeOpacity={0.55} strokeWidth={2.5} strokeDasharray="12 9" />
      <g clipPath="url(#plot)">
        {/* the line in focus is drawn last, on top */}
        {[...ORDER].sort((a, b) => (focus?.k === a ? 1 : 0) - (focus?.k === b ? 1 : 0) || (a === winner ? 1 : 0) - (b === winner ? 1 : 0)).map((k) => {
          const h = headOf(k, f);
          const dim = focus && focus.k !== k ? 1 - 0.5 * focus.amt : 1;
          const lose = k === winner ? 1 : 1 - 0.6 * ramp(f, landAt(k), landAt(k) + 10);
          const flash = EVENTS.reduce((a, e) => a + (e.k === k ? hit(f, evFrame(e), 12) : 0), 0);
          return (
            <g key={k} opacity={dim * lose}>
              <path d={pathOf(k, h, X, Y)} fill="none" stroke={LINE[k]} strokeWidth={(k === winner ? 5 + 2 * won : 5) + 4 * flash} strokeLinejoin="round" strokeLinecap="round" />
            </g>
          );
        })}
        {tracer > 0 && tracer < 1 && (
          <path d={pathOf(winner, LAST_DAY, X, Y)} pathLength={1000} fill="none" stroke={colors.text} strokeWidth={9} strokeLinecap="round" strokeDasharray="80 1100" strokeDashoffset={80 - 1080 * tracer} />
        )}
        {EVENTS.map((e, i) => {
          const at = evFrame(e);
          if (f < at) return null;
          const x = X(e.d);
          const y = Y(valAt(e.k, e.d));
          const ring = ramp(f, at, at + 18);
          const lose = e.k === winner ? 1 : 1 - 0.6 * ramp(f, landAt(e.k), landAt(e.k) + 10);
          return (
            <g key={i} opacity={lose}>
              {ring < 1 && <circle cx={x} cy={y} r={10 + 38 * ring} fill="none" stroke={LINE[e.k]} strokeWidth={4} opacity={1 - ring} />}
              <circle cx={x} cy={y} r={8 + 4 * hit(f, at, 10)} fill={LINE[e.k]} stroke={colors.bg} strokeWidth={3} />
            </g>
          );
        })}
      </g>
      {/* heads, leaders and labels */}
      {ORDER.map((k) => {
        const h = headOf(k, f);
        const val = valAt(k, h);
        const hx = X(h);
        const hy = Y(val);
        const y = ly[k];
        const lx = Math.min(LX, hx + 28);
        const land = landAt(k);
        const s = 1 + 0.3 * ramp(f, land - 2, land + 8) + 0.18 * hit(f, land, 12) + 0.16 * EVENTS.reduce((a, e) => a + (e.k === k ? hit(f, evFrame(e), 12) : 0), 0);
        const dim = focus && focus.k !== k ? 1 - 0.35 * focus.amt : 1;
        const lose = k === winner ? 1 : 1 - 0.35 * ramp(f, land + 4, land + 14);
        return (
          <g key={k} opacity={dim * lose}>
            {Math.abs(y - hy) > 4 && <path d={`M${hx + 10} ${hy} C ${hx + 22} ${hy}, ${lx - 18} ${y}, ${lx - 6} ${y}`} fill="none" stroke={LINE[k]} strokeOpacity={0.6} strokeWidth={2} />}
            <circle cx={hx} cy={hy} r={9} fill={LINE[k]} stroke={colors.bg} strokeWidth={3} />
            {k === winner && won > 0 && <circle cx={hx} cy={hy} r={9 + 30 * ramp(f, WIN_AT, WIN_AT + 16)} fill="none" stroke={colors.positive} strokeWidth={4} opacity={1 - ramp(f, WIN_AT + 4, WIN_AT + 20)} />}
            <g transform={`translate(${lx} ${y}) scale(${s})`}>
              <text y={-7} fontFamily={fonts.heading} fontWeight={700} fontSize={24} fill={LINE[k]}>
                {NAME[k]}
                {END_LABEL[k] !== END_LABEL.BTC && f >= END && (
                  <tspan fontSize={17} fontWeight={600} fill={colors.muted}>
                    {' '}
                    {END_LABEL[k]}
                  </tspan>
                )}
              </text>
              <text y={26} fontFamily={fonts.mono} fontWeight={800} fontSize={31} fill={toneOf(val)}>
                {pct(val)}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Words: the kicker, then the hook, the date ticker with the incident under it, the ranking

const Head = ({f, a, b, top, children}: {f: number; a: number; b: number; top: number; children: ReactNode}) => {
  const t = ramp(f, a, a + 9);
  const o = ramp(f, b - 6, b, ease.in); // gone before the next line arrives in the same place
  if (t <= 0.01 || o >= 0.99) return null;
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top, textAlign: 'center', opacity: t * (1 - o), transform: `translateY(${(1 - t) * 28 - o * 22}px)`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined}}>
      {children}
    </div>
  );
};
const outline = (w: number) => ({WebkitTextStroke: `${w}px rgba(5,11,24,0.85)`, paintOrder: 'stroke fill'}) as const;
const big = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 800, fontSize: 82, color, lineHeight: 1.04, letterSpacing: '-0.01em', textShadow: shadow, ...outline(12)}) as const;

/** "{n}" becomes the asset's name in its colour; a signed % turns red or green. */
const EvLine = ({e}: {e: Ev}) => {
  const parts = e.t.split('{n}');
  const paint = (s: string) =>
    s.split(/([−+]\d[\d,]*%)/).map((p, i) =>
      /^[−+]\d/.test(p) ? (
        <span key={i} style={{color: p.startsWith('+') ? colors.positive : colors.negative, fontWeight: 800}}>
          {p}
        </span>
      ) : (
        <span key={i}>{p}</span>
      ),
    );
  return (
    <>
      <div style={{fontFamily: fonts.heading, fontWeight: 650, fontSize: 44, color: colors.text, lineHeight: 1.1, textShadow: shadow}}>
        {paint(parts[0])}
        {parts.length > 1 && <span style={{color: LINE[e.k], fontWeight: 800}}>{NAME[e.k]}</span>}
        {parts.length > 1 && paint(parts[1])}
      </div>
      <div style={{fontFamily: fonts.heading, fontWeight: 500, fontSize: 30, color: colors.muted, marginTop: 6, textShadow: shadow}}>
        {/* its own date, since the ticker above keeps running */}
        <span style={{color: colors.light, fontWeight: 700}}>{e.date ?? dateOf(e.d).replace(/ 2026$/, '')}</span>
        {e.sub ? `, ${e.sub}` : ''}
      </div>
    </>
  );
};

export const Race = () => {
  const f = useCurrentFrame();
  const winner = RANKED[0];
  return (
    <AbsoluteFill style={{backgroundColor: colors.bg}}>
      {/* a faint ruled ground that drifts left, so the frame never parks */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 24}, (_, i) => {
          const x = ((i * 90 - f * 1.2) % 2160 + 2160) % 2160 - 540;
          return <line key={i} x1={x} x2={x} y1={0} y2={1920} stroke={colors.light} strokeOpacity={0.03} strokeWidth={2} />;
        })}
      </svg>
      <Chart f={f} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 262, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 700, fontSize: 32, letterSpacing: '0.06em', color: colors.light, textShadow: shadow}}>
        RAPOR INVESTASI 2026
      </div>
      {/* hook */}
      <Head f={f} a={-10} b={HOOK_END} top={318}>
        <div style={big()}>Cuma 1 dari 4</div>
        <div style={big(colors.positive)}>yang naik</div>
      </Head>
      {/* the date ticker */}
      <Head f={f} a={HOOK_END} b={END} top={316}>
        <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 62, color: colors.text, fontVariantNumeric: 'tabular-nums', textShadow: shadow, ...outline(8)}}>{dateOf(dayAt(f))}</div>
      </Head>
      {/* the incident under it, until the next one lands */}
      {EVENTS.map((e, i) => {
        const a = evFrame(e);
        // until the next incident, or a moment after its slow motion ends (the date moves on)
        const next = Math.min(i + 1 < EVENTS.length ? evFrame(EVENTS[i + 1]) : END, a + TEXT_F);
        return (
          <Head key={i} f={f} a={a} b={next} top={402}>
            <EvLine e={e} />
          </Head>
        );
      })}
      <Head f={f} a={END} b={WIN_AT} top={318}>
        <div style={big()}>Nilai akhir 2026</div>
        <div style={{fontFamily: fonts.heading, fontWeight: 600, fontSize: 34, color: colors.muted, marginTop: 8, textShadow: shadow}}>1 Jan – {END_LABEL.BTC} 2026</div>
      </Head>
      <Head f={f} a={WIN_AT} b={SCENE_FRAMES + 30} top={318}>
        <div style={big()}>Cuma 1 yang naik</div>
        <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 54, marginTop: 6, textShadow: shadow, ...outline(8)}}>
          <span style={{color: LINE[winner]}}>{NAME[winner]}</span> <span style={{color: colors.positive, fontFamily: fonts.mono}}>{pct(FINAL[winner])}</span>
        </div>
      </Head>
    </AbsoluteFill>
  );
};
