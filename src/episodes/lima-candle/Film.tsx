/**
 * lima-candle: "Lima candle yang katanya wajib lo hafal. Sendirian, semuanya lempar koin." Then what changes it: the place.
 * Whiteboard kit on one big sheet of grid paper under a moving camera (the candle-pertama look, at the user's request,
 * a notch faster: a new candle every 3–4 s). Areas on the sheet:
 *   - the row of five specimens (marker sketches of the shapes, not data), each with its promise arrow and its result
 *     bar from a year of real BTC/USDT 1h candles (evidence/analyze.py);
 *   - to the left: the real year of hourly closes (Binance), with the candle counter; below it, the coin;
 *   - under the row: the real 1h chart of 1–3 Nov 2026 with its 2-day high and low, two real hammers (one in the middle
 *     of the range, one at the 2-day low), and the tally 59/93 ≈ 6/10.
 * Titles hold still in screen space; the bottom caption box shows numbers as digits.
 * Facts and sources: episodes/lima-candle/sources.md.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CaptionBox, draw, handCircle, Highlighter, Mk, MK, Note, ramp, roughLine, smooth, type P} from '../../components/marker';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import data from './data.json';
import {cap, T} from './timeline';

const lin = (t: number) => t;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const idr = (n: number) => Math.round(n).toLocaleString('id-ID');

// ---------------------------------------------------------------------------------------------------------------
// World geometry

// The row of specimens: specimen k sits at x = SX(k); its tile spans local x -235..365, y -330..310.
const SP = 720;
const SX = (k: number) => k * SP;
const TILE_C = 65; // tile centre (local x)
const SBASE = 60; // sketch y = SBASE - p
export type SK = {x: number; o: number; c: number; h: number; l: number; hot?: boolean};
export const HAMMER: SK[] = [
  {x: -180, o: 300, c: 240, h: 315, l: 230},
  {x: -60, o: 240, c: 170, h: 250, l: 160},
  {x: 60, o: 170, c: 110, h: 180, l: 95},
  {x: 180, o: 100, c: 122, h: 128, l: -40, hot: true},
];
export const STAR: SK[] = [
  {x: -180, o: 20, c: 80, h: 90, l: 10},
  {x: -60, o: 80, c: 150, h: 160, l: 70},
  {x: 60, o: 150, c: 210, h: 222, l: 142},
  {x: 180, o: 220, c: 198, h: 360, l: 192, hot: true},
];
export const BULL: SK[] = [
  {x: -180, o: 300, c: 235, h: 310, l: 225},
  {x: -60, o: 235, c: 170, h: 245, l: 160},
  {x: 60, o: 165, c: 120, h: 172, l: 110, hot: true},
  {x: 180, o: 112, c: 205, h: 214, l: 100, hot: true},
];
export const BEAR: SK[] = [
  {x: -180, o: 20, c: 85, h: 95, l: 10},
  {x: -60, o: 85, c: 150, h: 160, l: 75},
  {x: 60, o: 155, c: 200, h: 210, l: 148, hot: true},
  {x: 180, o: 208, c: 115, h: 220, l: 106, hot: true},
];
export const DOJI: SK[] = [
  {x: -180, o: 150, c: 185, h: 200, l: 140},
  {x: -60, o: 185, c: 160, h: 195, l: 150},
  {x: 60, o: 160, c: 178, h: 188, l: 150},
  {x: 180, o: 170, c: 172, h: 300, l: 40, hot: true},
];
type Spec = {
  sk: SK[];
  dir: 'up' | 'down' | 'both';
  hl: number; // the name is spoken: highlighter behind the pattern
  claim: number; // the promise arrow
  fill?: number; // the result bar fills
  count?: number; // the counts land
  right?: number;
  n?: number;
  yes?: string;
};
const SPECS: Spec[] = [
  {sk: HAMMER, dir: 'up', hl: T.hammer + 2, claim: T.naik0 - 2, fill: T.separuh0, count: T.naik1, right: 66, n: 131, yes: 'naik'},
  {sk: STAR, dir: 'down', hl: T.star + 2, claim: T.turun - 2, fill: T.separuh1, count: T.juga - 2, right: 56, n: 112, yes: 'turun'},
  {sk: BULL, dir: 'up', hl: T.engulf + 2, claim: T.hijau - 2, fill: T.lima1, count: T.lima1 + 8, right: 191, n: 388, yes: 'naik'},
  {sk: BEAR, dir: 'down', hl: T.engulfing1 + 2, claim: T.merah - 2, fill: T.lima2, count: T.lima2 + 8, right: 211, n: 410, yes: 'turun'},
  {sk: DOJI, dir: 'both', hl: T.doji + 2, claim: T.besar - 6},
];
const DOJI_MOVE = data.dojiMove as {doji: number; all: number};

// The year of hourly closes, left of the row.
const YX0 = -4400;
const YX1 = -900;
const YC = (YX0 + YX1) / 2;
const YEAR = data.year as number[];
const yx = (i: number) => YX0 + ((YX1 - YX0) * i) / (YEAR.length - 1);
const yy = (p: number) => 700 - ((p - 40000) / 60000) * 1400;
const YEAR_PATH = (() => {
  let d = '';
  YEAR.forEach((p, i) => {
    d += `${i ? 'L' : 'M'} ${yx(i).toFixed(1)} ${yy(p).toFixed(1)} `;
  });
  return d;
})();
const COIN: P = [YC, 3400];

// The real 1h chart of 1–3 Nov 2026 under the row.
type Candle = {t: string; o: number; h: number; l: number; c: number};
const LV = data.level as Candle[];
const LX0 = 990;
const LP = 17;
const LB = 11;
const lx = (i: number) => LX0 + i * LP;
const ly = (p: number) => 1150 + ((78950 - p) * 640) / 2250;
const MID = data.mid;
const HAM = data.ham;
const Y_HI = ly(data.high2d);
const Y_LO = ly(data.low2d);
const TAL_X = 1000;
const TAL_Y = 1930;

// ---------------------------------------------------------------------------------------------------------------
// Camera: sequential moves, each from where the last left off; x, y = world look point, s = zoom, r = roll (deg),
// tx = perspective tilt of the sheet (deg).

type Cam = {x: number; y: number; s: number; r: number; tx: number};
type Move = Partial<Cam> & {a: number; b: number; e?: (t: number) => number};
const ROW_X = SX(2) + TILE_C;
const START: Cam = {x: (SX(0) + SX(1)) / 2 + TILE_C, y: -90, s: 0.6, r: -2, tx: 12};
const close = (k: number) => SX(k) + TILE_C;
const PAIR_X = (SX(2) + SX(3)) / 2 + TILE_C;
const LOOK_Y = 980;
const MOVES: Move[] = [
  // Hook: close on the first two; pull back to the whole row of five as their numbers pop.
  {a: 4, b: 40, x: ROW_X, y: -60, s: 0.262, r: -1.4, tx: 9, e: ease.inOut},
  {a: 36, b: T.kami - 7, x: ROW_X + 20, s: 0.272, r: -0.8, e: lin},
  // "Kami uji setahun": whip left to the real year; drift while it draws.
  {a: T.kami - 6, b: T.kami + 8, x: YC, y: -40, s: 0.27, r: 1.4, tx: 6},
  {a: T.kami + 8, b: T.sendirian - 7, x: YC + 70, s: 0.282, r: 0.8, e: lin},
  // "sendirian": push down the sheet to the coin.
  {a: T.sendirian - 4, b: T.sendirian + 9, x: COIN[0] + 250, y: COIN[1], s: 0.42, r: -1.2, tx: 8},
  {a: T.sendirian + 8, b: T.hammer - 8, x: COIN[0] + 270, s: 0.44, r: -0.6, e: lin},
  // The five, one by one: whips along the row, a slow push on each.
  {a: T.hammer - 5, b: T.hammer + 7, x: close(0), y: -30, s: 1.22, r: -1.5, tx: 7},
  {a: T.hammer + 6, b: T.star - 8, x: close(0) + 12, s: 1.28, r: -0.6, e: lin},
  {a: T.star - 8, b: T.star + 4, x: close(1), s: 1.24, r: 1.2},
  {a: T.star + 4, b: T.engulf - 8, x: close(1) + 12, s: 1.29, r: 0.4, e: lin},
  {a: T.engulf - 8, b: T.engulf + 4, x: close(2), s: 1.24, r: -1.2},
  {a: T.engulf + 4, b: T.engulfing1 - 6, x: close(2) + 8, s: 1.27, e: lin},
  {a: T.engulfing1 - 6, b: T.engulfing1 + 4, x: close(3), r: 1, e: ease.out},
  {a: T.lima1 - 9, b: T.lima1 + 3, x: PAIR_X, y: -10, s: 0.66, r: 0, e: ease.inOut},
  {a: T.lima1 + 3, b: T.doji - 8, x: PAIR_X + 10, s: 0.68, e: lin},
  {a: T.doji - 8, b: T.doji + 4, x: close(4), y: -30, s: 1.24, r: -1},
  {a: T.doji + 4, b: T.turn - 8, x: close(4) + 12, s: 1.29, r: -0.3, e: lin},
  // "Tapi": pull back to the whole row; "tempatnya": tilt down to the real chart under it.
  {a: T.turn - 8, b: T.turn + 12, x: ROW_X, y: -60, s: 0.268, r: 0, tx: 10, e: ease.inOut},
  {a: T.turn + 12, b: T.tempatnya - 10, s: 0.278, e: lin},
  {a: T.tempatnya - 10, b: T.tempatnya + 6, x: 1398, y: 1950, s: 0.55, tx: 4, e: ease.inOut},
  {a: T.tempatnya + 6, b: T.level - 6, y: 1925, s: 0.58, e: lin},
  // Level: push into the chart; reveal the tally under it on "benarnya".
  {a: T.level - 6, b: T.level + 10, x: 1398, y: 1470, s: 0.95, r: -0.8, tx: 6, e: ease.inOut},
  {a: T.level + 10, b: T.benarnya - 6, s: 0.98, r: -0.3, e: lin},
  {a: T.benarnya - 6, b: T.benarnya + 8, y: 1560, s: 0.85, r: 0.6, e: ease.out},
  {a: T.benarnya + 8, b: T.payoff - 6, s: 0.87, e: lin},
  // Payoff: back onto the chart; a lean to the middle hammer; settle for the last frame.
  {a: T.payoff - 6, b: T.payoff + 10, y: 1475, s: 0.98, r: -0.4, tx: 8, e: ease.inOut},
  {a: T.payoff + 10, b: T.tengah - 6, s: 1.0, e: lin},
  {a: T.tengah - 6, b: T.tengah + 6, x: 1418, y: 1495, s: 1.03, r: 0.4, e: ease.out},
  {a: T.lewatin + 8, b: T.end, x: 1398, y: 1480, s: 0.96, r: -0.8, tx: 10, e: ease.inOut},
];
const PUNCH: Array<[number, number]> = [
  [T.bitcoin + 8, 0.03], [T.koin + 9, 0.05], [T.separuh0 + 10, 0.04], [T.naik1 + 2, 0.03], [T.separuh1 + 10, 0.04], [T.lima1 + 10, 0.03],
  [T.lima2 + 10, 0.03], [T.lebih0 + 8, 0.04], [T.tempatnya + 4, 0.05], [T.terendah + 2, 0.03], [T.enam1 + 4, 0.04], [T.sepuluh + 2, 0.03],
  [T.jaminan, 0.03], [T.mana + 2, 0.03], [T.lewatin + 2, 0.04],
];
const camBase = (f: number): Cam => {
  let c = {...START};
  for (const m of MOVES) {
    if (f < m.a) break;
    const t = m.b <= m.a ? 1 : ramp(f, m.a, m.b, m.e ?? ease.inOut);
    c = {x: m.x === undefined ? c.x : mix(c.x, m.x, t), y: m.y === undefined ? c.y : mix(c.y, m.y, t), s: m.s === undefined ? c.s : mix(c.s, m.s, t), r: m.r === undefined ? c.r : mix(c.r, m.r, t), tx: m.tx === undefined ? c.tx : mix(c.tx, m.tx, t)};
  }
  return c;
};
const imp = (d: number) => (d < 0 ? 0 : d < 3 ? d / 3 : Math.exp(-(d - 3) / 5));
const camAt = (f: number): Cam => {
  const c = camBase(f);
  const k = PUNCH.reduce((acc, [at, amp]) => acc + amp * imp(f - at), 0);
  return {...c, s: c.s * (1 + k)};
};

// ---------------------------------------------------------------------------------------------------------------
// The specimens

const Arrow = ({from, to, t, color, w = 9, head = 30}: {from: P; to: P; t: number; color: string; w?: number; head?: number}) => {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const h1: P = [to[0] - ux * head - uy * head * 0.7, to[1] - uy * head + ux * head * 0.7];
  const h2: P = [to[0] - ux * head + uy * head * 0.7, to[1] - uy * head - ux * head * 0.7];
  return (
    <>
      <Mk d={roughLine(from, to, Math.round(from[0] + to[1]), 1.5, 3)} t={Math.min(1, t * 1.25)} color={color} w={w} />
      <Mk d={smooth([h1, to, h2])} t={ramp(t, 0.75, 1, lin)} color={color} w={w} />
    </>
  );
};

export const SketchCandle = ({c, f, hlAt}: {c: SK; f: number; hlAt: number}) => {
  const top = SBASE - Math.max(c.o, c.c);
  const bot = SBASE - Math.min(c.o, c.c);
  const green = c.c >= c.o;
  return (
    <g>
      {c.hot && <Highlighter x0={c.x - 62} x1={c.x + 62} y0={SBASE - c.h - 22} y1={SBASE - c.l + 22} t={draw(f, hlAt, 8)} seed={Math.round(c.x + c.h)} o={0.75} />}
      <line x1={c.x} y1={SBASE - c.h} x2={c.x} y2={SBASE - c.l} stroke={MK.ink} strokeWidth={7} strokeLinecap="round" />
      <rect x={c.x - 38} y={top} width={76} height={Math.max(8, bot - top)} rx={8} fill={green ? MK.green : MK.red} stroke={MK.ink} strokeWidth={6} opacity={c.hot ? 1 : 0.55} />
    </g>
  );
};

const NUM_SHOW = (k: number) => (k < 2 ? -20 : T.lima0 + 12 + (k - 2) * 6); // 1 and 2 are on frame 0
const NumTag = ({k, f}: {k: number; f: number}) => {
  // on the overview only: the hook, and the pull-back on "Tapi"
  const a = Math.max(ramp(f, NUM_SHOW(k), NUM_SHOW(k) + 8) * (1 - ramp(f, T.kami - 8, T.kami - 2)), ramp(f, T.turn + 2 + k * 2, T.turn + 10 + k * 2) * (1 - ramp(f, T.tempatnya - 12, T.tempatnya - 4)));
  if (a <= 0.01) return null;
  const s = a < 1 ? 0.5 + 0.5 * a + Math.sin(a * Math.PI) * 0.18 : 1;
  return (
    <g transform={`translate(${TILE_C} -470) scale(${s})`} opacity={Math.min(1, a * 1.5)}>
      <circle r={104} fill={MK.blue} stroke={MK.ink} strokeWidth={9} />
      <text y={50} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={150} fill="#fff">
        {k + 1}
      </text>
    </g>
  );
};

const ResultBar = ({s, f}: {s: Spec; f: number}) => {
  if (s.fill === undefined || s.right === undefined || s.n === undefined) return null;
  const show = ramp(f, s.fill - 10, s.fill - 2);
  if (show <= 0.01) return null;
  const frac = s.right / s.n;
  const fillT = ramp(f, s.fill, s.fill + 14, ease.out);
  const x0 = -235;
  const W = 600;
  const mid = x0 + W / 2;
  return (
    <g opacity={show}>
      <rect x={x0} y={175} width={W} height={60} rx={14} fill="#fff" stroke={MK.ink} strokeWidth={5} />
      <rect x={x0 + 4} y={179} width={Math.max(0, (W - 8) * frac * fillT)} height={52} rx={11} fill={MK.green} opacity={0.85} />
      <rect x={x0 + 4 + (W - 8) * frac} y={179} width={(W - 8) * (1 - frac) * ramp(f, s.fill + 8, s.fill + 18)} height={52} rx={11} fill={MK.red} opacity={0.5} />
      <Mk d={roughLine([mid, 158], [mid, 252], 400 + s.n, 1, 3)} t={1} span={[0, 1]} dash="10 9" color={MK.ink} w={5} o={ramp(f, s.fill + 6, s.fill + 12)} />
      <Note x={mid} y={150} f={f} at={s.fill + 8} size={34} rot={0} color={MK.grey} weight={700} anchor="middle">
        50%
      </Note>
      {s.count !== undefined && (
        <>
          <Note x={x0} y={300} f={f} at={s.count} size={52} rot={-2} color={MK.greenInk}>
            {`${s.right} ${s.yes}`}
          </Note>
          <Note x={x0 + W} y={300} f={f} at={s.count + 4} size={52} rot={-2} color={MK.red} anchor="end">
            {`${s.n - s.right} nggak`}
          </Note>
        </>
      )}
    </g>
  );
};

const DojiResult = ({f}: {f: number}) => {
  const a = ramp(f, T.gerakannya - 8, T.gerakannya);
  if (a <= 0.01) return null;
  const W = 455;
  const x0 = -90;
  const t1 = ramp(f, T.gerakannya - 2, T.gerakannya + 12, ease.out);
  const t2 = ramp(f, T.lebih0, T.lebih0 + 14, ease.out);
  const w2 = (W * DOJI_MOVE.doji) / DOJI_MOVE.all;
  const pct = (v: number) => `${v.toFixed(2).replace('.', ',')}%`;
  return (
    <g opacity={a}>
      <text x={-235} y={203} fontFamily={fonts.heading} fontWeight={800} fontSize={42} fill={MK.grey}>
        biasa
      </text>
      <rect x={x0} y={168} width={W * t1} height={44} rx={10} fill="#C9D6EA" stroke={MK.ink} strokeWidth={4} />
      {t1 > 0.9 && (
        <text x={x0 + W - 14} y={202} textAnchor="end" fontFamily={fonts.heading} fontWeight={800} fontSize={32} fill={MK.ink}>
          {pct(DOJI_MOVE.all)}
        </text>
      )}
      {f >= T.lebih0 - 2 && (
        <>
          <text x={-235} y={275} fontFamily={fonts.heading} fontWeight={800} fontSize={42} fill={MK.blue}>
            doji
          </text>
          <rect x={x0} y={240} width={w2 * t2} height={44} rx={10} fill={MK.blue} stroke={MK.ink} strokeWidth={4} />
          {t2 > 0.9 && (
            <text x={x0 + w2 - 14} y={274} textAnchor="end" fontFamily={fonts.heading} fontWeight={800} fontSize={32} fill="#fff">
              {pct(DOJI_MOVE.doji)}
            </text>
          )}
        </>
      )}
    </g>
  );
};

const Specimen = ({k, f}: {k: number; f: number}) => {
  const s = SPECS[k];
  const hot = s.sk[s.sk.length - 1];
  const yc = SBASE - hot.c;
  const t = draw(f, s.claim, 10);
  const color = s.dir === 'down' ? MK.red : s.dir === 'up' ? MK.greenInk : MK.blue;
  return (
    <g transform={`translate(${SX(k)} 0)`}>
      <NumTag k={k} f={f} />
      {s.sk.map((c, i) => (
        <SketchCandle key={i} c={c} f={f} hlAt={s.hl} />
      ))}
      {/* the promise: across (later), then up or down */}
      {s.dir !== 'both' ? (
        <>
          <Mk d={roughLine([228, yc], [330, yc], 300 + k, 1, 3)} t={ramp(t, 0, 0.35, lin)} color={color} w={8} />
          <Arrow from={[330, yc]} to={[330, yc + (s.dir === 'up' ? -170 : 170)]} t={ramp(t, 0.3, 1, lin)} color={color} />
        </>
      ) : (
        <>
          <Arrow from={[330, yc]} to={[330, yc - 175]} t={t} color={color} />
          <Arrow from={[330, yc]} to={[330, yc + 175]} t={t} color={color} />
          <Mk d={roughLine([270, yc - 150], [392, yc + 150], 333, 2, 3)} t={draw(f, T.justru, 7)} color={MK.red} w={11} />
        </>
      )}
      {/* "enam jam kemudian": six hourly ticks on the way */}
      {k === 0 && (
        <g opacity={ramp(f, T.enam0 - 2, T.enam0 + 6)}>
          {Array.from({length: 6}, (_, j) => {
            const x = 236 + j * 18;
            return <line key={j} x1={x} y1={yc - 13} x2={x} y2={yc + 13} stroke={MK.greenInk} strokeWidth={5} strokeLinecap="round" opacity={ramp(f, T.enam0 + j * 1.5, T.enam0 + j * 1.5 + 3)} />;
          })}
          <Note x={282} y={yc + 58} f={f} at={T.enam0 + 4} size={36} rot={0} color={MK.greenInk} anchor="middle">
            6 jam
          </Note>
        </g>
      )}
      {k === 4 ? <DojiResult f={f} /> : <ResultBar s={s} f={f} />}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The year (left of the row) and the coin (under it)

const MONTH_ID: Record<string, string> = {Jan: 'Jan', Feb: 'Feb', Mar: 'Mar', Apr: 'Apr', May: 'Mei', Jun: 'Jun', Jul: 'Jul', Aug: 'Agu', Sep: 'Sep', Oct: 'Okt', Nov: 'Nov', Dec: 'Des'};
const Year = ({f}: {f: number}) => {
  if (f < T.kami - 10 || f > T.sendirian + 8) return null;
  const t = ramp(f, T.setahun - 4, Math.min(T.bitcoin + 8, T.sendirian - 10), ease.inOut);
  const n = Math.round(data.yearN * t);
  return (
    <g opacity={1 - ramp(f, T.sendirian, T.sendirian + 8)}>
      <Mk d={roughLine([YX0 - 40, 760], [YX1 + 40, 760], 501, 4, 16)} t={draw(f, T.kami - 4, 10)} color={MK.ink} w={9} o={0.5} />
      {(data.months as Array<[number, string]>).map(([i, m]) => (
        <text key={i} x={yx(i / data.yearStep)} y={870} textAnchor="middle" fontFamily={fonts.body} fontWeight={700} fontSize={84} fill={MK.grey} opacity={ramp(f, T.setahun - 4 + (i / data.yearN) * 30, T.setahun + 2 + (i / data.yearN) * 30)}>
          {MONTH_ID[m] ?? m}
        </text>
      ))}
      <Mk d={YEAR_PATH} t={t} color={MK.blue} w={13} />
      <text x={YX0} y={-820} fontFamily={fonts.heading} fontWeight={800} fontSize={240} fill={MK.ink} opacity={ramp(f, T.setahun - 6, T.setahun)}>
        {idr(n)} <tspan fill={MK.blue}>candle</tspan>
      </text>
      <Note x={YX1} y={-830} f={f} at={T.bitcoin} size={110} rot={-3} color={MK.grey} weight={700} anchor="end">
        1 jam, Binance
      </Note>
    </g>
  );
};

/** A marker coin: flips on "lempar", lands NAIK; flips again on "koin" and lands TURUN. Either way. */
const Coin = ({f}: {f: number}) => {
  const a = ramp(f, T.sendirian - 2, T.sendirian + 8);
  if (a <= 0.01 || f > T.hammer + 10) return null;
  const t1 = ramp(f, T.lempar - 2, T.lempar + 10, ease.out);
  const t2 = ramp(f, T.koin - 1, T.koin + 9, ease.out);
  const turns = 3 * t1 + 2.5 * t2;
  const sx = Math.cos(turns * Math.PI * 2);
  const up = sx >= 0;
  const hop = Math.sin(t1 * Math.PI) * 260 + Math.sin(t2 * Math.PI) * 200;
  const R = 380;
  const pop = a < 1 ? 0.6 + 0.4 * a + Math.sin(a * Math.PI) * 0.1 : 1;
  return (
    <g>
      <g transform={`translate(${COIN[0]} ${COIN[1] - hop}) scale(${pop})`} opacity={a}>
        <g transform={`scale(${Math.max(0.06, Math.abs(sx))} 1)`}>
          <circle r={R} fill={up ? '#E8FBF4' : '#FFECEE'} stroke={MK.ink} strokeWidth={16} />
          <circle r={R - 50} fill="none" stroke={up ? MK.greenInk : MK.red} strokeWidth={11} strokeDasharray="26 22" />
          <text y={up ? -20 : 104} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={220} fill={up ? MK.greenInk : MK.red}>
            {up ? '▲' : '▼'}
          </text>
          <text y={up ? 150 : -76} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={100} fill={up ? MK.greenInk : MK.red}>
            {up ? 'NAIK' : 'TURUN'}
          </text>
        </g>
      </g>
      <Note x={COIN[0] + 480} y={COIN[1] + 40} f={f} at={T.koin + 8} size={190} rot={-4}>
        ≈ 50:50
      </Note>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The real chart of 1–3 Nov 2026 (under the row), its 2-day lines, the two hammers and the tally.

const DRAW_A = T.tempatnya - 10;
const candleIn = (i: number) => DRAW_A + i * 0.36;
const LevelChart = ({f}: {f: number}) => {
  if (f < DRAW_A) return null;
  const xr = lx(LV.length - 1);
  const xm = lx(MID);
  const xh = lx(HAM);
  const ham = LV[HAM];
  const mid = LV[MID];
  const payoffO = 1 - ramp(f, T.payoff - 6, T.payoff + 2);
  const band = draw(f, T.tengah - 2, 12);
  return (
    <g>
      {/* "di tengah jalan": the middle of the 2-day range */}
      <Highlighter x0={LX0 - 14} x1={xr - LP} y0={mix(Y_HI, Y_LO, 0.28)} y1={mix(Y_HI, Y_LO, 0.72)} t={band} seed={71} color="#94A3B8" o={0.5} />
      {/* axis and source */}
      <Mk d={roughLine([LX0 - 30, 1880], [xr + 30, 1880], 601, 1.5, 10)} t={draw(f, DRAW_A, 14)} color={MK.ink} w={3} o={0.45} />
      <Note x={LX0} y={1868 - 16} f={f} at={DRAW_A + 18} size={36} rot={-2} color={MK.grey} weight={700}>
        Binance, 1–3 Nov 2026
      </Note>
      {LV.map((c, i) => {
        const g = ramp(f, candleIn(i), candleIn(i) + 4);
        if (g <= 0.01) return null;
        const x = lx(i);
        const cc = mix(c.o, c.c, g);
        const top = ly(Math.max(c.o, cc));
        const bot = ly(Math.min(c.o, cc));
        const dim = i === MID || i === HAM ? 1 : 0.85;
        return (
          <g key={i} opacity={dim}>
            <line x1={x} y1={ly(mix(c.o, c.h, g))} x2={x} y2={ly(mix(c.o, c.l, g))} stroke={MK.ink} strokeWidth={2.6} strokeLinecap="round" />
            <rect x={x - LB / 2} y={top} width={LB} height={Math.max(3, bot - top)} rx={2.5} fill={c.c >= c.o ? MK.green : MK.red} stroke={MK.ink} strokeWidth={2} />
          </g>
        );
      })}
      {/* "tempatnya": a pin drops beside the last candle */}
      <Pin f={f} at={T.tempatnya} x={xh + 14} y={ly(ham.h) - 18} out={T.level + 4} />
      {/* "dua hari terakhir": the window */}
      <g opacity={ramp(f, T.dua - 4, T.dua + 4)}>
        <Mk d={roughLine([LX0, 1098], [lx(HAM - 1), 1098], 611, 1.2, 8)} t={draw(f, T.dua - 2, 12)} color={MK.ink} w={4} />
        <Mk d={roughLine([LX0, 1080], [LX0, 1116], 612, 0.5, 2)} t={draw(f, T.dua - 2, 4)} color={MK.ink} w={4} />
        <Mk d={roughLine([lx(HAM - 1), 1080], [lx(HAM - 1), 1116], 613, 0.5, 2)} t={draw(f, T.dua + 8, 4)} color={MK.ink} w={4} />
        <Note x={(LX0 + lx(HAM - 1)) / 2} y={1078} f={f} at={T.dua + 2} size={40} rot={0} color={MK.ink} anchor="middle">
          2 hari
        </Note>
      </g>
      {/* the 2-day high and low */}
      <Mk d={roughLine([LX0 - 10, Y_HI], [xr + 26, Y_HI], 621, 1.2, 12)} t={draw(f, T.tertinggi - 2, 12)} color={MK.blue} w={6} />
      <Note x={LX0} y={Y_HI - 16} f={f} at={T.tertinggi} size={40} rot={0} weight={800}>
        tertinggi
      </Note>
      <Mk d={roughLine([LX0 - 10, Y_LO], [xr + 26, Y_LO], 622, 1.2, 12)} t={draw(f, T.terendah - 2, 12)} color={MK.blue} w={6} />
      <Mk d={roughLine([LX0 - 10, Y_LO], [xr + 26, Y_LO], 623, 1, 12)} t={draw(f, T.mana, 10)} color={MK.blue} w={11} o={0.85} />
      <Note x={LX0} y={Y_LO + 50} f={f} at={T.terendah} size={40} rot={0} weight={800}>
        terendah
      </Note>
      {/* the hammer at the 2-day low */}
      <Mk d={handCircle([xh, (ly(ham.h) + ly(ham.l)) / 2], 30, (ly(ham.l) - ly(ham.h)) / 2 + 30, 631)} t={draw(f, T.muncul0, 10)} color={MK.blue} w={6} o={payoffO} />
      <Mk d={handCircle([xh, (ly(ham.h) + ly(ham.l)) / 2], 32, (ly(ham.l) - ly(ham.h)) / 2 + 32, 632)} t={draw(f, T.bentuknya - 2, 10)} color={MK.blue} w={8} />
      <Note x={xh + 12} y={Y_LO + 58} f={f} at={T.mana + 2} size={42} rot={-3} anchor="end">
        di garis ✓
      </Note>
      {/* the same shape in the middle of the range */}
      <Mk d={handCircle([xm, (ly(mid.h) + ly(mid.l)) / 2], 28, (ly(mid.l) - ly(mid.h)) / 2 + 28, 641)} t={draw(f, T.bentuknya + 2, 10)} color={MK.grey} w={6} />
      <Mk d={roughLine([xm - 34, ly(mid.h) - 34], [xm + 34, ly(mid.l) + 34], 642, 1.5, 2)} t={draw(f, T.lewatin, 6)} color={MK.red} w={9} />
      <Mk d={roughLine([xm + 34, ly(mid.h) - 34], [xm - 34, ly(mid.l) + 34], 643, 1.5, 2)} t={draw(f, T.lewatin + 3, 6)} color={MK.red} w={9} />
      <Note x={xm} y={ly(mid.l) + 110} f={f} at={T.lewatin + 2} size={48} rot={-3} color={MK.red} anchor="middle">
        lewatin
      </Note>
      <Tally f={f} />
    </g>
  );
};

const Pin = ({f, at, x, y, out}: {f: number; at: number; x: number; y: number; out: number}) => {
  const a = ramp(f, at - 4, at + 6, ease.out);
  const o = 1 - ramp(f, out, out + 8);
  if (a <= 0.01 || o <= 0.01) return null;
  const drop = (1 - a) * -260;
  return (
    <g transform={`translate(${x} ${y + drop}) rotate(24)`} opacity={o * Math.min(1, a * 2)}>
      <path d="M 0 0 C -10 -30 -46 -58 -46 -96 A 46 46 0 1 1 46 -96 C 46 -58 10 -30 0 0 Z" fill={MK.blue} stroke={MK.ink} strokeWidth={6} />
      <circle cx={0} cy={-96} r={17} fill="#fff" stroke={MK.ink} strokeWidth={5} />
    </g>
  );
};

const BOX = 52;
const GAP = 60;
const Tally = ({f}: {f: number}) => {
  const a = ramp(f, T.benarnya - 4, T.benarnya + 6) * (1 - ramp(f, T.payoff - 8, T.payoff));
  if (a <= 0.01) return null;
  return (
    <g opacity={a}>
      {Array.from({length: 10}, (_, k) => {
        const x = TAL_X + k * GAP;
        const ka = ramp(f, T.benarnya + k, T.benarnya + k + 5);
        const tick = T.enam1 - 2 + k * 2.5;
        const cross = T.bukan + (k - 6) * 3;
        return (
          <g key={k} opacity={ka}>
            <rect x={x} y={TAL_Y} width={BOX} height={BOX} rx={9} fill="#fff" stroke={MK.ink} strokeWidth={4} />
            {k < 6 ? (
              <Mk d={smooth([[x + 9, TAL_Y + 26], [x + 21, TAL_Y + 40], [x + 47, TAL_Y + 8]])} t={draw(f, tick, 5)} color={MK.blue} w={8} />
            ) : (
              <>
                <Mk d={roughLine([x + 11, TAL_Y + 11], [x + BOX - 11, TAL_Y + BOX - 11], 700 + k, 1, 2)} t={draw(f, cross, 4)} color={MK.red} w={8} />
                <Mk d={roughLine([x + BOX - 11, TAL_Y + 11], [x + 11, TAL_Y + BOX - 11], 720 + k, 1, 2)} t={draw(f, cross + 2, 4)} color={MK.red} w={8} />
              </>
            )}
          </g>
        );
      })}
      <Note x={TAL_X + 10 * GAP + 18} y={TAL_Y + 50} f={f} at={T.sepuluh} size={88} rot={-4}>
        ≈6/10
      </Note>
      <Note x={TAL_X} y={TAL_Y + 112} f={f} at={T.sepuluh + 8} size={40} rot={0} color={MK.grey} weight={700}>
        59 dari 93 benar
      </Note>
      <Note x={TAL_X + 10 * GAP + 18} y={TAL_Y + 112} f={f} at={T.jaminan - 2} size={44} rot={-3} color={MK.red}>
        bukan jaminan
      </Note>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The sheet under the camera (perspective tilt, roll, motion blur from camera velocity).

const Sheet = ({f}: {f: number}) => {
  const c = camAt(f);
  const prev = camBase(f - 1);
  const next = camBase(f + 1);
  const vx = ((next.x - prev.x) / 2) * c.s;
  const vy = ((next.y - prev.y) / 2) * c.s;
  const vs = (Math.abs(next.s - prev.s) / 2 / c.s) * 600;
  const vr = Math.abs(next.r - prev.r) * 12;
  const bx = Math.min(36, Math.abs(vx) * 0.3 + vs * 0.25 + vr);
  const by = Math.min(36, Math.abs(vy) * 0.3 + vs * 0.25 + vr);
  const blur = bx > 0.6 || by > 0.6;
  const half = 1400 / c.s;
  return (
    <AbsoluteFill style={{transform: `perspective(1500px) rotateX(${c.tx.toFixed(2)}deg)`, transformOrigin: `540px ${LOOK_Y}px`}}>
      <svg width={3240} height={4800} viewBox="-1080 -1440 3240 4800" style={{position: 'absolute', left: -1080, top: -1440, overflow: 'visible'}}>
        <defs>
          <pattern id="grid" width={180} height={180} patternUnits="userSpaceOnUse">
            {[0, 36, 72, 108, 144].map((v) => (
              <g key={v}>
                <line x1={v} y1={0} x2={v} y2={180} stroke={MK.blue} strokeOpacity={v === 0 ? 0.17 : 0.085} strokeWidth={v === 0 ? 2 : 1.5} />
                <line x1={0} y1={v} x2={180} y2={v} stroke={MK.blue} strokeOpacity={v === 0 ? 0.17 : 0.085} strokeWidth={v === 0 ? 2 : 1.5} />
              </g>
            ))}
          </pattern>
          <filter id="mb" filterUnits="userSpaceOnUse" x={-1080} y={-1440} width={3240} height={4800}>
            <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} />
          </filter>
        </defs>
        <g filter={blur ? 'url(#mb)' : undefined}>
          <g transform={`translate(540 ${LOOK_Y}) rotate(${c.r.toFixed(3)}) scale(${c.s.toFixed(4)}) translate(${(-c.x).toFixed(2)} ${(-c.y).toFixed(2)})`}>
            <rect x={c.x - half * 1.6} y={c.y - half * 2.4} width={half * 3.2} height={half * 4.8} fill="url(#grid)" />
            {c.x + half > -300 && SPECS.map((_, k) => <Specimen key={k} k={k} f={f} />)}
            <Year f={f} />
            <Coin f={f} />
            <LevelChart f={f} />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Screen space: titles (land and hold) and the caption box.

const Hl = ({children, color = MK.yellow}: {children: ReactNode; color?: string}) => (
  <span style={{position: 'relative', display: 'inline-block'}}>
    <span style={{position: 'absolute', left: -8, right: -8, top: '18%', bottom: '4%', background: color, opacity: 0.8, transform: 'rotate(-1.5deg)', borderRadius: 6}} />
    <span style={{position: 'relative'}}>{children}</span>
  </span>
);
const Badge = ({children}: {children: ReactNode}) => (
  <span style={{display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 74, height: 74, padding: '0 14px', borderRadius: 37, background: MK.blue, color: '#fff', border: `4px solid ${MK.ink}`, fontSize: 48, marginRight: 18, verticalAlign: 'middle', transform: 'translateY(-6px)', boxSizing: 'border-box'}}>
    {children}
  </span>
);
type Kind = 'rise' | 'blur' | 'wipe' | 'scale' | 'cut';
const enterStyle = (kind: Kind, t: number) => {
  if (kind === 'cut' || t >= 1) return {};
  if (kind === 'rise') return {opacity: Math.min(1, t * 1.4), transform: `translateY(${(1 - t) * 40}px)`};
  if (kind === 'blur') return {opacity: t, filter: `blur(${(1 - t) * 14}px)`};
  if (kind === 'wipe') return {clipPath: `inset(-10px ${(1 - t) * 100}% -10px -10px)`};
  return {opacity: Math.min(1, t * 1.5), transform: `scale(${0.86 + 0.14 * t + Math.sin(t * Math.PI) * 0.03})`, transformOrigin: 'left center'};
};
type TitleProps = {f: number; from: number; to: number; kind?: Kind; children: ReactNode; line2?: ReactNode; line2At?: number; sub?: ReactNode; subAt?: number; sub2?: ReactNode; sub2At?: number};
const Title = ({f, from, to, kind = 'blur', children, line2, line2At = from, sub, subAt = from, sub2, sub2At = 1e9}: TitleProps) => {
  if (f < from || f >= to + 7) return null;
  const t = ramp(f, from, from + 11);
  const out = ramp(f, to, to + 6, ease.in);
  const l2 = ramp(f, line2At, line2At + 9);
  const st = ramp(f, subAt, subAt + 10);
  const showSub2 = sub2 !== undefined && f >= sub2At;
  const st2 = ramp(f, sub2At, sub2At + 10);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 300, fontFamily: fonts.heading, fontWeight: 800, color: MK.ink, letterSpacing: '-0.025em', opacity: 1 - out, filter: out > 0 ? `blur(${out * 10}px)` : undefined}}>
      <div style={{fontSize: 70, lineHeight: 1.08, ...enterStyle(kind, t)}}>{children}</div>
      {line2 && f >= line2At && <div style={{fontSize: 70, lineHeight: 1.08, ...enterStyle('scale', l2)}}>{line2}</div>}
      {sub && f >= subAt && (
        <div style={{fontSize: 38, color: MK.grey, marginTop: 10, letterSpacing: '-0.01em', fontWeight: 700, lineHeight: 1.2, ...(showSub2 ? {display: 'none'} : enterStyle('wipe', st))}}>{sub}</div>
      )}
      {showSub2 && <div style={{fontSize: 38, color: MK.grey, marginTop: 10, letterSpacing: '-0.01em', fontWeight: 700, lineHeight: 1.2, ...enterStyle('wipe', st2)}}>{sub2}</div>}
    </div>
  );
};
/** The hook title is fully readable on frame 0 and settles a few pixels. */
const HookTitle = ({f}: {f: number}) => {
  if (f >= T.kami) return null;
  const settle = 1 - ramp(f, 0, 10);
  const out = ramp(f, T.kami - 6, T.kami, ease.in);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 300, fontFamily: fonts.heading, fontWeight: 800, color: MK.ink, letterSpacing: '-0.025em', opacity: 1 - out, transform: `translateY(${settle * 18 - out * 60}px)`, fontSize: 96, lineHeight: 1.02}}>
      5 candle
      <br />
      <Hl>wajib hafal?</Hl>
    </div>
  );
};

export const Film = ({frame}: {frame?: number}) => {
  const now = useCurrentFrame();
  const f = frame ?? now;
  return (
    <AbsoluteFill style={{background: MK.paper, overflow: 'hidden'}}>
      <Sheet f={f} />
      <HookTitle f={f} />
      <Title f={f} from={T.kami} to={T.sendirian - 7} kind="wipe">
        Diuji: setahun Bitcoin
      </Title>
      <Title f={f} from={T.sendirian - 2} to={T.hammer - 8} kind="cut" line2={<Hl>lempar koin</Hl>} line2At={T.lempar}>
        Sendirian?
      </Title>
      <Title f={f} from={T.hammer - 2} to={T.star - 8} kind="scale" sub="katanya mau naik" subAt={T.naik0 - 4}>
        <Badge>1</Badge>Hammer
      </Title>
      <Title f={f} from={T.star - 2} to={T.engulf - 8} kind="scale" sub="katanya mau turun" subAt={T.turun - 4}>
        <Badge>2</Badge>Shooting star
      </Title>
      <Title f={f} from={T.engulf - 2} to={T.doji - 8} kind="scale" sub="hijau naik, merah turun?" subAt={T.hijau - 2}>
        <Badge>3</Badge>
        <Badge>4</Badge>Engulfing
      </Title>
      <Title f={f} from={T.doji - 2} to={T.turn - 8} kind="scale" sub="katanya gerakan besar" subAt={T.besar - 6} sub2="gerak 6 jam: justru lebih kecil" sub2At={T.justru}>
        <Badge>5</Badge>Doji
      </Title>
      <Title f={f} from={T.turn} to={T.level - 8} kind="wipe" line2={<Hl>tempatnya</Hl>} line2At={T.tempatnya}>
        Yang ngubah angkanya:
      </Title>
      <Title f={f} from={T.level} to={T.payoff - 8} kind="blur" sub="lebih baik, tapi bukan jaminan" subAt={T.lebih1}>
        Di titik 2 hari
      </Title>
      <Title f={f} from={T.payoff} to={T.end + 200} kind="blur" line2={<Hl>tempatnya</Hl>} line2At={T.cek} sub="Di tengah jalan? Lewatin." subAt={T.tengah}>
        Bukan cuma bentuk:
      </Title>
      <CaptionBox f={f} captions={cap} />
    </AbsoluteFill>
  );
};
