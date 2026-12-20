/**
 * monte-carlo: Project Analogy Storytelling #6. Opens on the motion graphics (17 Dec 2026 rule): the drawn wheel from
 * above, the ball circling, the result strip filling to 26 blacks, under the headline.
 *
 * Shots: the wheel, 26 blacks → the red ◆ piled with chips → black again, the rake sweeps → the casino at night,
 * through the door → the hall from above, the crowd betting red, "udah giliran!" → the wheel alone: its memory greys
 * out, spin 27, 18 of 37 → the casino again: MONTE CARLO FALLACY → the strip on the felt turns into five real red BTC
 * candles (22–26 Okt 2026) and a "?" slot → whip to the board: the whole BTC history, 35 runs into a grid, the next
 * day, a chip on every green day, the real 30 days after → whip back to the five candles: the October chart widens,
 * −31,9% → the chip carried back onto the felt, the wheel spinning, the ball still circling (loops to frame 0).
 *
 * Seams (5 kinds): hard cuts on words, whips, the zoom through the door, the morph in place (felt ↔ chart), the push
 * from the line to the grid; the chip carries across at the end.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {type CK, World} from '../penguin-pertama/cam';
import {
  Ball, BLACK_FIELD, Bubble, Candle, Chips, clamp01, DOOR, Facade, FX, Grid, Hall, Head, isRed, K, lerpColor, LINE, mix, mixP, ORDER, type P, POCKET, pol, Rake, RED_FIELD, rnd, STRIP, StripPaper, stripX, Table, Txt, Wheel, WHEEL, WHEEL_R,
} from './art';
import data from './data.json';
import {T} from './timeline';

const clampX = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.out) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clampX, easing: e}));
const win = (f: number, a: number, b: number) => f >= a && f < b;
const hit = (f: number, at: number, d: number) => (f >= at && f < at + d ? 1 - (f - at) / d : 0);
const shadow = '0 2px 14px rgba(5,11,24,0.55)';

type Streak = {start: string; len: number; sixthGreen: boolean; lowerAfter30: boolean; candles: number[][]; after: number[]; at: number};
type Oct = {d: string; o: number; h: number; l: number; c: number};
const STREAKS = data.streaks as Streak[];
const OCT = data.oct as Oct[];
const HIST = data.hist as number[];
const DAYS = data.days as number;

// ---------------------------------------------------------------------------------------------------------------
// The wheel and the ball

/** The rotor's speed (degrees a frame): steady, much faster through the hook's time-lapse. */
const LAPSE_A = T.hitam0 + 8;
const LAPSE_B = T.berturut + 6;
const speed = (f: number) => 2.1 + 15 * ramp(f, LAPSE_A, LAPSE_A + 6, ease.inOut) * (1 - ramp(f, LAPSE_B - 6, LAPSE_B, ease.inOut));
const rotCache = new Map<number, number>();
const wheelRot = (f: number) => {
  const k = Math.floor(f);
  const hitC = rotCache.get(k);
  if (hitC !== undefined) return hitC;
  let a = 0;
  for (let g = 0; g < k; g++) a += speed(g);
  rotCache.set(k, a);
  return a;
};
const idx = (n: number) => ORDER.indexOf(n);
/** Each spin: launched at s, lands at L (Infinity = still circling) in pocket index pk. */
type Spin = {s: number; L: number; pk: number};
const SPINS: Spin[] = [
  {s: -200, L: T.hitam0, pk: idx(17)},
  {s: LAPSE_B - 2, L: LAPSE_B - 2, pk: idx(26)}, // the 26th black: the ball is in 26 when the time-lapse ends
  {s: T.yang0, L: T.keluar1, pk: idx(8)},
  {s: T.place, L: T.hitam1, pk: idx(11)},
  {s: T.putaran - 4, L: Infinity, pk: 0},
  {s: T.question - 90, L: Infinity, pk: 0},
];
const ballAt = (f: number): {p: P; show: boolean} => {
  let sp = SPINS[0];
  for (const s of SPINS) if (s.s <= f) sp = s;
  const R = WHEEL_R;
  const rot = wheelRot(f);
  const show = !win(f, LAPSE_A + 2, LAPSE_B - 2);
  let rel: number;
  let r: number;
  if (sp.L === Infinity) {
    rel = 140 - 8.6 * (f - sp.s);
    r = R * 0.905;
  } else if (f < sp.L) {
    const d = sp.L - f;
    rel = sp.pk * POCKET + 0.8 * d ** 1.5;
    const t = clamp01((16 - d) / 16);
    r = R * (mix(0.905, 0.64, ease.inOut(t)) + 0.05 * Math.abs(Math.sin(t * 9)) * (1 - t) * (t > 0 ? 1 : 0));
  } else {
    rel = sp.pk * POCKET;
    r = R * 0.64;
  }
  const [x, y] = pol(r, rot + rel);
  return {p: [WHEEL[0] + x, WHEEL[1] + y], show};
};

// ---------------------------------------------------------------------------------------------------------------
// The result strip: dot i (0..25) is the (i+1)th black; box 26 is the next spin

const dotAt = (i: number) => (i === 0 ? T.hitam0 + 1 : LAPSE_A + 4 + ((i - 1) * (LAPSE_B - LAPSE_A - 8)) / 24);

// ---------------------------------------------------------------------------------------------------------------
// The felt ↔ chart morph (m) and the chart's zoom (u: 0 = the five candles, 1 = all of Okt–Nov)

const M_IN = [T.crypto + 4, T.crypto + 36] as const;
const U_IN = [T.dalam, T.dalam + 34] as const;
const U_OUT = [T.question, T.question + 20] as const;
const M_OUT = [T.question + 18, T.question + 44] as const;
const mAt = (f: number) => (f < T.question ? (f >= T.mirror ? ramp(f, M_IN[0], M_IN[1], ease.inOut) : 0) : 1 - ramp(f, M_OUT[0], M_OUT[1], ease.inOut));
const uAt = (f: number) => (f < T.question ? ramp(f, U_IN[0], U_IN[1], ease.inOut) : 1 - ramp(f, U_OUT[0], U_OUT[1], ease.inOut));
const lmix = (a: number, b: number, t: number) => Math.exp(mix(Math.log(a), Math.log(b), t));
const chartMap = (u: number) => {
  const sp = lmix(130, 19.5, u);
  const ys = lmix(0.12, 0.0215, u);
  const xa = mix(215, 257.5, u);
  const ya = mix(1060, 832, u);
  return {x: (k: number) => xa + (k - 7) * sp, y: (p: number) => ya - (p - 82000) * ys, w: Math.max(5, sp * 0.46)};
};
const GREEN_K = 12; // 27 Okt 2026, the first green day
const LOW_K = OCT.findIndex((c) => c.l === Math.min(...OCT.map((o) => o.l)));

// ---------------------------------------------------------------------------------------------------------------
// The board (region C): the whole history line, the 35 runs in a 5 × 7 grid

const BX = 7200;
const BW = 850;
const LINE_Y0 = 690;
const LINE_Y1 = 930;
const lp = (p: number) => LINE_Y1 - ((Math.log(p) - Math.log(2800)) / (Math.log(130000) - Math.log(2800))) * (LINE_Y1 - LINE_Y0);
const histX = (day: number) => BX + (day / DAYS) * BW;
const HIST_D = HIST.map((p, j) => `${j ? 'L' : 'M'} ${histX(j * (data.histStep as number)).toFixed(1)} ${lp(p).toFixed(1)}`).join(' ');
const GX0 = BX;
const GY0 = 1000;
const CW = 170;
const CH = 100;
const cellXY = (k: number): P => [GX0 + (k % 5) * CW, GY0 + Math.floor(k / 5) * CH];
const OCT_CELL = STREAKS.findIndex((s) => s.start === '2026-10-22');
const stackGeom = (s: Streak, k: number) => {
  const [x, y] = cellXY(k);
  const hi = Math.max(...s.candles.map((c) => c[1]));
  const lo = Math.min(...s.candles.map((c) => c[2]));
  const range = Math.max(0.12, hi - lo);
  const mid = (hi + lo) / 2;
  return {x, y, cx: (j: number) => x + 12 + j * 10, cy: (v: number) => y + CH / 2 - ((v - mid) / range) * 72};
};
/** When each run's ticks pop on the line (in time order), and when they fly into the grid. */
const tickAt = (k: number) => T.merah3 + (k / STREAKS.length) * (T.beruntun + 14 - T.merah3);
const flyAt = (k: number) => T.tiga1 - 4 + k * 0.25;

const Board = ({f}: {f: number}) => {
  if (!win(f, T.data - 12, T.oct + 12)) return null;
  const draw = ramp(f, T.binance, T.binance + 60, ease.inOut);
  const lineO = 1 - ramp(f, T.tiga1 + 6, T.tiga1 + 26);
  const lowerFocus = ramp(f, T.enam2 - 2, T.enam2 + 10);
  return (
    <g>
      {/* the heading and the whole history */}
      <g opacity={lineO * ramp(f, T.data, T.data + 10)}>
        <Txt x={BX} y={LINE_Y0 - 70} size={38} weight={700} color={LINE} anchor="start">
          Bitcoin harian di Binance
        </Txt>
        <Txt x={BX} y={LINE_Y0 - 28} size={28} weight={500} color={colors.muted} anchor="start" opacity={ramp(f, T.dua1 - 4, T.dua1 + 8)}>
          Agustus 2017 – Desember 2026
        </Txt>
        <path d={HIST_D} fill="none" stroke={colors.light} strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
      </g>
      {STREAKS.map((s, k) => {
        const g = stackGeom(s, k);
        const tp: P = [histX(s.at), lp(HIST[Math.min(HIST.length - 1, Math.round(s.at / (data.histStep as number)))]) - 4];
        const popped = ramp(f, tickAt(k), tickAt(k) + 5);
        const fly = ramp(f, flyAt(k), flyAt(k) + 18, ease.inOut);
        if (popped <= 0) return null;
        // the tick on the line, then flying to its cell
        const dest: P = [g.cx(2), g.y + CH / 2];
        const tickP = mixP(tp, dest, fly);
        const showStack = fly >= 1;
        // how many candles of the run are on screen: 5 first; the 6th on "Besoknya"; the rest on the re-hook
        const at6 = T.next + (k / STREAKS.length) * 24;
        const atRest = T.rehook + 2 + (k / STREAKS.length) * 14;
        const n = !showStack ? 0 : f < at6 ? 5 : f < atRest ? Math.min(6, s.candles.length) : s.candles.length;
        const gi = s.candles.length - 1; // the green day
        const chip = ramp(f, T.beli0 + (k / STREAKS.length) * 16, T.beli0 + (k / STREAKS.length) * 16 + 6);
        const lineT = ramp(f, T.month + 6, T.month + 46, ease.inOut);
        const lower = s.after[s.after.length - 1] < 1;
        const chipY = g.cy(s.candles[gi][3]);
        const chipX = g.cx(gi);
        const dimHigher = lower ? 1 : 1 - 0.65 * lowerFocus;
        return (
          <g key={k}>
            {!showStack && <rect x={tickP[0] - 4} y={tickP[1] - 10} width={8} height={20} rx={2} fill={K.down} opacity={popped * lineO + (fly > 0 ? 1 - lineO : 0)} />}
            {showStack && (
              <g opacity={dimHigher}>
                {/* the 6th day, marked: a tinted pill behind it */}
                {n >= 6 && (
                  <rect x={g.cx(5) - 9} y={g.y + 8} width={18} height={CH - 16} rx={8} fill={s.candles[5][3] > s.candles[5][0] ? K.up : K.down} opacity={0.36 * ramp(f, at6, at6 + 8) * (1 - ramp(f, T.rehook, T.rehook + 10))} />
                )}
                {s.candles.slice(0, n).map((c, j) => {
                  const green = c[3] > c[0];
                  const fresh = j >= 5 ? ramp(f, j === 5 ? at6 : atRest, (j === 5 ? at6 : atRest) + 6) : 1;
                  const quiet = j < 5 && f >= at6 && f < T.rehook ? 0.55 : 1;
                  return <Candle key={j} x={g.cx(j)} w={7.6} o={g.cy(c[0])} c={g.cy(c[3])} h={g.cy(c[1])} l={g.cy(c[2])} color={green ? K.up : K.down} opacity={fresh * quiet} />;
                })}
                {/* the 30 days after the green day, from the chip */}
                {lineT > 0 && n === s.candles.length && (
                  <g>
                    <line x1={chipX} y1={chipY} x2={g.x + 166} y2={chipY} stroke={colors.muted} strokeWidth={1.4} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" opacity={0.7} />
                    <path
                      d={`M ${chipX} ${chipY} ${s.after.map((v, d) => `L ${(g.x + 104 + (d + 1) * 2.1).toFixed(1)} ${Math.max(g.y + 6, Math.min(g.y + CH - 6, chipY - (v - 1) * 120)).toFixed(1)}`).join(' ')}`}
                      fill="none"
                      stroke={lower ? K.down : K.up}
                      strokeWidth={2.6}
                      vectorEffect="non-scaling-stroke"
                      pathLength={1}
                      strokeDasharray="1 1"
                      strokeDashoffset={1 - lineT}
                    />
                  </g>
                )}
                {lineT >= 1 && <circle cx={g.x + 104 + 30 * 2.1} cy={Math.max(g.y + 6, Math.min(g.y + CH - 6, chipY - (s.after[29] - 1) * 120))} r={4.5} fill={lower ? K.down : K.up} />}
                {chip > 0 && n === s.candles.length && <circle cx={chipX} cy={chipY - (1 - chip) * 30} r={6} fill={colors.blue} stroke="#EAF2FF" strokeWidth={1.6} vectorEffect="non-scaling-stroke" opacity={chip} />}
              </g>
            )}
          </g>
        );
      })}
      {/* the October run, named while the camera is on it */}
      <g opacity={ramp(f, T.beli0 + 10, T.beli0 + 20) * (1 - ramp(f, T.month + 8, T.month + 18))}>
        <rect x={cellXY(OCT_CELL)[0] + 3} y={cellXY(OCT_CELL)[1] + 3} width={CW - 6} height={CH - 6} rx={8} fill="none" stroke={colors.light} strokeWidth={2} vectorEffect="non-scaling-stroke" />
        <Txt x={cellXY(OCT_CELL)[0] + 46} y={cellXY(OCT_CELL)[1] + CH + 18} size={15} weight={700} color={colors.light}>
          Okt 2026
        </Txt>
      </g>
      {/* the base rate, built in under the grid */}
      <Txt x={BX + BW / 2} y={GY0 + 7 * CH + 54} size={34} weight={600} color={colors.muted} opacity={ramp(f, T.harganya, T.harganya + 10)}>
        pembanding, beli di hari acak: 46 dari 100
      </Txt>
      {/* the cell grid's faint frame */}
      <g opacity={0.5 * ramp(f, T.tiga1, T.tiga1 + 20)}>
        {STREAKS.map((_, k) => {
          const [x, y] = cellXY(k);
          return <rect key={k} x={x + 2} y={y + 2} width={CW - 4} height={CH - 4} rx={8} fill="none" stroke={K.grid} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />;
        })}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The crowd in the hall (heads from above) and their chips

type Seat = {p: P; hat: boolean; arrive: number};
const SEATS: Seat[] = (() => {
  const out: Seat[] = [];
  const add = (p: P, k: number) => out.push({p, hat: rnd(k * 3.1) > 0.68, arrive: k < 9 ? -999 : T.makin + ((k - 9) / 20) * (T.merah1 + 10 - T.makin)});
  let k = 0;
  for (let x = 160; x <= 2150; x += 150) add([x + (rnd(x) - 0.5) * 30, 1640 + rnd(x + 1) * 40], k++);
  for (let x = 1150; x <= 2150; x += 160) if (Math.abs(x - 1460) > 90) add([x + (rnd(x + 2) - 0.5) * 30, 540 - rnd(x + 3) * 40], k++);
  for (let y = 760; y <= 1450; y += 170) add([2380 + rnd(y) * 40, y], k++);
  for (let y = 820; y <= 1300; y += 200) add([-120 - rnd(y) * 30, y], k++);
  // shuffle who comes when (deterministic)
  return out.map((s, i) => ({...s, arrive: i % 3 === 0 ? -999 : T.makin + (rnd(i * 7.7) * (T.merah1 + 8 - T.makin))}));
})();
const CENTER: P = [1150, 1090];
const faceTo = (p: P, q: P) => (Math.atan2(q[0] - p[0], -(q[1] - p[1])) * 180) / Math.PI;
const CROUPIER: P = [1460, 560];

/** Chips on the red field: the hook's pile (swept by the rake) and the hall's growing pile. */
// around the red ◆, so the diamond stays readable under the bets
const PILE = Array.from({length: 22}, (_, k): P => {
  const a = ((k % 11) / 11) * Math.PI * 2 + (k >= 11 ? 0.28 : 0);
  return [RED_FIELD[0] + Math.cos(a) * (k >= 11 ? 70 : 80) + (rnd(k) - 0.5) * 8, RED_FIELD[1] + Math.sin(a) * (k >= 11 ? 40 : 48) + (rnd(k + 9) - 0.5) * 6];
});

const RedBets = ({f}: {f: number}) => {
  if (f >= T.twist) return null;
  const sweep = ramp(f, T.keluar1 + 8, T.keluar1 + 24, ease.inOut);
  const hallPile = win(f, T.place, T.twist);
  return (
    <g>
      {PILE.map((p, k) => {
        let at: number;
        let from: P;
        if (hallPile) {
          at = T.pasang - 10 + k * 2.4;
          const seat = SEATS[(k * 5) % SEATS.length];
          from = seat.p;
        } else {
          at = k < 9 ? -999 : T.yakin - 4 + (k - 9) * 1.6;
          from = [p[0] + (rnd(k) - 0.5) * 300, 1700];
        }
        const t = ramp(f, at, at + 12, ease.out);
        if (t <= 0) return null;
        const q = mixP(from, p, t);
        // the rake drags the hook's pile off the field toward the croupier
        const swept: P = hallPile ? q : mixP(q, [p[0] * 0.4 + CROUPIER[0] * 0.6, 700], sweep);
        const o = hallPile ? 1 : 1 - ramp(f, T.keluar1 + 18, T.keluar1 + 26);
        return <Chips key={k} p={swept} n={2 + (k % 3)} s={0.7} o={o} color={k % 4 === 0 ? colors.electric : colors.blue} />;
      })}
      {!hallPile && (
        <Rake from={CROUPIER} to={mixP([RED_FIELD[0], RED_FIELD[1] + 70], [RED_FIELD[0] * 0.4 + CROUPIER[0] * 0.6, 760], sweep)} o={ramp(f, T.keluar1 + 2, T.keluar1 + 8) * (1 - ramp(f, T.keluar1 + 26, T.keluar1 + 32))} />
      )}
    </g>
  );
};

const Crowd = ({f}: {f: number}) => {
  if (f >= T.twist && f < T.question) return null;
  return (
    <g>
      <Head p={CROUPIER} face={180} s={1.05} />
      {SEATS.map((s, k) => {
        const inHall = win(f, T.place, T.twist);
        const t = inHall ? ramp(f, s.arrive, s.arrive + 14) : 1;
        if (t <= 0) return null;
        const out: P = [s.p[0] + (s.p[0] - CENTER[0]) * 0.25, s.p[1] + (s.p[1] - CENTER[1]) * 0.25];
        const p = mixP(out, s.p, t);
        // heads turn to the wheel when the ball lands
        const look = 22 * Math.sin(f * 0.05 + k) * 0.4;
        return <Head key={k} p={p} face={faceTo(s.p, CENTER)} hat={s.hat} o={t} look={look} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The felt / chart place (region A)

const RedCount = (f: number) => Math.round(18 * ramp(f, T.peluang, T.tetap, (v) => v));
const redOrder = ORDER.map((n, i) => ({n, i})).filter((o) => isRed(o.n));

const PlaceA = ({f}: {f: number}) => {
  const m = mAt(f);
  const u = uAt(f);
  const ch = chartMap(u);
  const rot = wheelRot(f);
  const ball = ballAt(f);
  const lapse = ramp(f, LAPSE_A, LAPSE_A + 6) * (1 - ramp(f, LAPSE_B - 6, LAPSE_B));
  const twist = win(f, T.twist, T.name);
  const lit = (i: number) => {
    if (!twist || f < T.peluang) return 0;
    const r = redOrder.findIndex((o) => o.i === i);
    if (r < 0) return 0;
    return ramp(f, T.peluang + (r / 18) * (T.tetap - T.peluang), T.peluang + (r / 18) * (T.tetap - T.peluang) + 4);
  };
  const hubO = twist ? ramp(f, T.peluang - 2, T.peluang + 8) : 0;
  const memory = twist ? ramp(f, T.nggak, T.ingatan + 6, (v) => v) : 0;
  const box27 = twist ? ramp(f, T.putaran - 2, T.putaran + 8) : 0;
  const inOct = win(f, T.oct - 12, T.question + 30);
  return (
    <g>
      <Hall o={1 - m} />
      <Table id="a" m={m} />
      <Grid x0={-400} y0={300} x1={1500} y1={1900} step={120} o={m} />
      {m < 0.99 && (
        <g opacity={1 - m}>
          <Wheel
            p={WHEEL}
            R={WHEEL_R}
            rot={rot}
            blur={lapse}
            lit={lit}
            hub={
              hubO > 0.01 ? (
                <g opacity={hubO}>
                  <circle r={WHEEL_R * 0.5} fill={K.night1} stroke={K.metal} strokeWidth={2} vectorEffect="non-scaling-stroke" />
                  <text y={-50} textAnchor="middle" fontFamily={fonts.heading} fontWeight={600} fontSize={30} fill={colors.muted}>
                    peluang merah
                  </text>
                  <text y={28} textAnchor="middle" fontFamily={fonts.mono} fontWeight={700} fontSize={84} fill={K.redHi}>
                    {RedCount(f)}
                  </text>
                  <text y={78} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={36} fill={LINE}>
                    dari 37
                  </text>
                </g>
              ) : undefined
            }
          />
          {ball.show && <Ball p={ball.p} r={10} />}
        </g>
      )}
      <StripPaper o={1 - m} />
      {/* the dots / the candles */}
      {Array.from({length: 26}, (_, i) => {
        const born = ramp(f, dotAt(i), dotAt(i) + 3);
        if (born <= 0) return null;
        const sx = stripX(i);
        const grey = memory;
        const dotC = lerpColor(K.ink, '#B9B2A0', grey);
        if (i < 21) {
          const o = born * (1 - m) * (1 - 0.6 * grey);
          return o > 0.01 ? <circle key={i} cx={sx} cy={STRIP.y} r={10 * (1 - 0.3 * m)} fill={grey > 0.5 ? 'none' : dotC} stroke={dotC} strokeWidth={2} vectorEffect="non-scaling-stroke" opacity={o} /> : null;
        }
        // the last five blacks become 22–26 Okt 2026
        const k = 7 + (i - 21);
        const c = OCT[k];
        const q = ease.inOut(clamp01((m - 0.15) / 0.85));
        const cx = mix(sx, ch.x(k), q);
        const top = ch.y(Math.max(c.o, c.c));
        const bot = ch.y(Math.min(c.o, c.c));
        const mid = (top + bot) / 2;
        const half = mix(10, (bot - top) / 2, q);
        const w = mix(20, ch.w, q);
        const cy = mix(STRIP.y, mid, q);
        const col = lerpColor(dotC, K.down, q);
        // in the October beat, the five red days pulse one after another
        const pulse = win(f, T.lima3 - 2, T.hijau3) ? hit(f, T.lima3 + (i - 21) * ((T.hijau3 - T.lima3) / 5), 10) : 0;
        return (
          <g key={i} opacity={born * (1 - 0.6 * grey * (1 - m))}>
            {q > 0.05 && <line x1={cx} y1={mix(cy, ch.y(c.h), q)} x2={cx} y2={mix(cy, ch.y(c.l), q)} stroke={col} strokeWidth={Math.max(2, w * 0.1)} opacity={q} />}
            <rect x={cx - w / 2} y={cy - Math.max(half, 1)} width={w} height={Math.max(2, half * 2)} rx={mix(10, 3, q)} fill={col} />
            {pulse > 0 && <rect x={cx - w / 2 - 6} y={cy - half - 6} width={w + 12} height={half * 2 + 12} rx={6} fill="none" stroke={colors.light} strokeWidth={3} vectorEffect="non-scaling-stroke" opacity={pulse} />}
          </g>
        );
      })}
      {/* box 27: the next spin, "?" */}
      <NextBox f={f} m={m} box27={box27} ch={ch} />
      {/* the October chart around the five candles */}
      {inOct && <OctChart f={f} u={u} ch={ch} m={m} />}
      {/* casino life */}
      {m < 0.99 && (
        <g opacity={1 - m}>
          <RedBets f={f} />
          <Crowd f={f} />
          <HallBubbles f={f} />
        </g>
      )}
      {/* mirror labels and the chat bubble */}
      {win(f, T.mirror, T.data + 8) && (
        <g opacity={1 - ramp(f, T.data - 2, T.data + 6)}>
          <Txt x={ch.x(7) - 30} y={1470} size={34} weight={700} color={LINE} anchor="start" opacity={ramp(f, T.bitcoin0 - 2, T.bitcoin0 + 8)}>
            Bitcoin harian
          </Txt>
          <Txt x={ch.x(7) - 30} y={1512} size={28} weight={500} color={colors.muted} anchor="start" opacity={ramp(f, T.merah2, T.merah2 + 10)}>
            22–26 Okt 2026, Binance
          </Txt>
          <Bubble p={[540, 700]} tip={[ch.x(12) - 60, 790]} w={760} h={92} size={44} o={ramp(f, T.besok - 3, T.besok + 5)}>
            udah merah 5 hari, besok pasti ijo
          </Bubble>
        </g>
      )}
    </g>
  );
};

/** The 27th box: "?" in the strip; the dashed sixth slot in the mirror; the real 27 Okt green candle in October. */
const NextBox = ({f, m, box27, ch}: {f: number; m: number; box27: number; ch: ReturnType<typeof chartMap>}) => {
  const q = ease.inOut(clamp01((m - 0.15) / 0.85));
  const c = OCT[GREEN_K];
  const sx = stripX(26);
  const cx = mix(sx, ch.x(GREEN_K), q);
  const ghostTop = ch.y(80600);
  const ghostBot = ch.y(79800);
  const top = mix(STRIP.y - 14, ghostTop - 60, q);
  const bot = mix(STRIP.y + 14, ghostBot + 60, q);
  const w = mix(28, ch.w + 16, q);
  const hope = ramp(f, T.pasti1 - 2, T.hijau0 + 6);
  const real = f >= T.hijau3 && f < T.question + 30 ? ramp(f, T.hijau3 - 2, T.hijau3 + 6) : f >= T.question + 30 ? 0 : 0;
  // the chip: bought on the green day; it rides back into the strip at the end
  const chipIn = f >= T.question ? 1 : ramp(f, T.hijau3 + 4, T.hijau3 + 12, ease.out);
  const chipP: P = [mix(sx, ch.x(GREEN_K), q), mix(STRIP.y, ch.y(c.c), q)];
  const realO = f >= T.question ? 1 - ramp(f, M_OUT[0], M_OUT[1]) : real;
  const inQuestion = f >= T.question;
  return (
    <g>
      {/* the box / the dashed slot */}
      <rect
        x={cx - w / 2}
        y={top}
        width={w}
        height={bot - top}
        rx={mix(4, 8, q)}
        fill={q < 0.5 ? 'none' : 'none'}
        stroke={lerpColor(lerpColor(K.paperD, colors.light, box27), lerpColor(colors.muted, K.up, hope), q)}
        strokeWidth={mix(1.6 + 2 * box27, 3, q)}
        strokeDasharray={q > 0.3 ? '10 8' : undefined}
        vectorEffect="non-scaling-stroke"
        opacity={(1 - realO) * (f >= T.mirror && f < T.question ? (m > 0.3 ? 1 : 1) : 1)}
      />
      <text x={cx} y={mix(STRIP.y + 9, (top + bot) / 2 + 18, q)} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={mix(24, 52, q)} fill={lerpColor(colors.electric, lerpColor(colors.light, K.up, hope), q)} opacity={1 - realO}>
        ?
      </text>
      {box27 > 0.01 && m < 0.1 && (
        <Txt x={sx} y={STRIP.y + 64} size={30} weight={700} color={colors.light} opacity={box27 * (1 - ramp(f, T.peluang - 4, T.peluang))}>
          putaran ke-27
        </Txt>
      )}
      {/* the real 27 Okt candle */}
      {realO > 0.01 && <Candle x={ch.x(GREEN_K)} w={ch.w} o={ch.y(c.o)} c={ch.y(c.c)} h={ch.y(c.h)} l={ch.y(c.l)} color={K.up} opacity={realO * clamp01(q * 1.4)} />}
      {/* the buy chip */}
      {(f >= T.hijau3 + 4 || inQuestion) && chipIn > 0 && f < T.end + 90 && (
        <g transform={`translate(${chipP[0].toFixed(1)} ${(chipP[1] - (1 - chipIn) * 60).toFixed(1)})`} opacity={chipIn}>
          <Chips p={[0, 0]} n={1} s={mix(0.55, 0.62, q)} />
        </g>
      )}
    </g>
  );
};

/** Okt–Nov 2026 around the five candles: the days before and after, the slide to the low, the bracket. */
const OctChart = ({f, u, ch, m}: {f: number; u: number; ch: ReturnType<typeof chartMap>; m: number}) => {
  const q = ease.inOut(clamp01((m - 0.15) / 0.85));
  const g = OCT[GREEN_K];
  const low = OCT[LOW_K];
  const reveal = (k: number) => (k < 7 ? ramp(f, U_IN[0] + 4, U_IN[1]) : ramp(f, U_IN[0] + 10 + (k - 13) * 1.8, U_IN[0] + 16 + (k - 13) * 1.8));
  const fadeQ = f >= T.question ? 1 - ramp(f, U_OUT[0], U_OUT[0] + 12) : 1;
  const bracket = ramp(f, T.turun - 4, T.tiga2, ease.inOut) * fadeQ;
  const pct = (low.l / g.c - 1) * 100;
  const shown = pct * ramp(f, T.turun, T.persen, ease.out);
  const gy = ch.y(g.c);
  const ly = ch.y(low.l);
  const lx = ch.x(LOW_K);
  return (
    <g opacity={q}>
      {OCT.map((c, k) => {
        if (k >= 7 && k <= GREEN_K) return null;
        const o = reveal(k) * fadeQ;
        if (o <= 0.01) return null;
        return <Candle key={k} x={ch.x(k)} w={ch.w} o={ch.y(c.o)} c={ch.y(c.c)} h={ch.y(c.h)} l={ch.y(c.l)} color={c.c >= c.o ? K.up : K.down} opacity={o} />;
      })}
      {/* the heading, once the chart is wide */}
      <g opacity={ramp(f, U_IN[0] + 8, U_IN[1]) * fadeQ * (f >= T.sempat && f < T.persen ? 0 : 1)}>
        <Txt x={ch.x(0) - 4} y={700} size={34} weight={700} color={LINE} anchor="start">
          Bitcoin harian di Binance
        </Txt>
        <Txt x={ch.x(0) - 4} y={740} size={27} weight={500} color={colors.muted} anchor="start">
          15 Okt – 26 Nov 2026
        </Txt>
      </g>
      {/* the buy level and the drop */}
      {bracket > 0.01 && (
        <g opacity={bracket}>
          <line x1={ch.x(GREEN_K) + 10} y1={gy} x2={mix(ch.x(GREEN_K) + 10, lx + 40, bracket)} y2={gy} stroke={colors.light} strokeWidth={2.4} strokeDasharray="8 7" vectorEffect="non-scaling-stroke" />
          <line x1={lx + 40} y1={gy} x2={lx + 40} y2={mix(gy, ly, bracket)} stroke={K.down} strokeWidth={3.4} vectorEffect="non-scaling-stroke" />
          <path d={`M ${lx + 28} ${mix(gy, ly, bracket) - 16} L ${lx + 40} ${mix(gy, ly, bracket)} L ${lx + 52} ${mix(gy, ly, bracket) - 16}`} fill="none" stroke={K.down} strokeWidth={3.4} vectorEffect="non-scaling-stroke" />
          <Txt x={ch.x(GREEN_K) + 4} y={gy - 44} size={26} weight={600} color={colors.light} anchor="start" opacity={ramp(f, T.dalam, T.dalam + 10)}>
            beli 80.910
          </Txt>
        </g>
      )}
      <g opacity={ramp(f, T.sempat + 6, T.persen) * fadeQ}>
        <Txt x={lx - 6} y={ly + 52} size={26} weight={600} color={colors.muted} anchor="end">
          55.130, 21 Nov
        </Txt>
        <Txt x={(ch.x(GREEN_K) + lx) / 2 + 30} y={ly + 118} size={74} weight={800} color={K.down} family={fonts.mono}>
          {`${shown.toFixed(1).replace('.', ',')}%`}
        </Txt>
      </g>
    </g>
  );
};

/** "udah giliran!" from the crowd in the hall. */
const HallBubbles = ({f}: {f: number}) => {
  if (!win(f, T.udah0 - 6, T.twist)) return null;
  const spots: Array<[P, P]> = [
    [[620, 1830], SEATS[3].p],
    [[1500, 1900], SEATS[9].p],
    [[1420, 400], SEATS.reduce((b, x) => (x.p[1] < 700 && Math.hypot(x.p[0] - 1330, x.p[1] - 520) < Math.hypot(b.p[0] - 1330, b.p[1] - 520) ? x : b), SEATS[0]).p],
  ];
  return (
    <g>
      {spots.map(([p, tip], k) => (
        <Bubble key={k} p={p} tip={[tip[0], tip[1] + (tip[1] > 1000 ? 30 : -30)]} w={470} h={110} size={62} o={ramp(f, T.udah0 - 4 + k * 5, T.udah0 + 4 + k * 5)}>
          udah giliran!
        </Bubble>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Camera

const H = {x: 540, y: 905, z: 0.97};
const OCT_Z = 1.0;
const KEYS: CK[] = [
  // hook: the wheel and the strip, a slow push
  {f: 0, x: 540, y: 905, z: 0.97},
  {f: T.yang0 - 1, x: 540, y: 896, z: 1.04}, // the rail stays under the headline as the camera pushes
  // the red field and its chips
  {f: T.yang0, x: 1440, y: 1100, z: 1.22, cut: true},
  {f: T.justru - 1, x: 1450, y: 1104, z: 1.26},
  {f: T.justru, x: 1462, y: 1130, z: 1.6, cut: true},
  {f: T.pasti0 - 1, x: 1468, y: 1132, z: 1.66},
  // black again
  {f: T.pasti0, x: 540, y: 1010, z: 1.28, cut: true},
  {f: T.keluar1 + 6, x: 540, y: 1016, z: 1.34},
  // the rake
  {f: T.keluar1 + 7, x: 1440, y: 1000, z: 1.12, cut: true},
  {f: T.place - 4, x: 1446, y: 1004, z: 1.14},
  // whip to the casino at night; push to the door; through it
  {f: T.place + 6, x: FX, y: 960, z: 0.86, mb: 0.9},
  {f: T.belas1 - 2, x: FX, y: 1000, z: 0.98},
  {f: T.tiap - 1, x: DOOR[0], y: DOOR[1] + 10, z: 11, e: 'in', mb: 0.4},
  // the hall from above: the wheel, then up and out over the crowd
  {f: T.tiap, x: 560, y: 1020, z: 1.25, cut: true},
  {f: T.hitam1 + 4, x: 600, y: 1030, z: 1.15},
  {f: T.banyak + 6, x: 1100, y: 1130, z: 0.58, e: 'out'},
  {f: T.twist - 1, x: 1130, y: 1136, z: 0.6},
  // the wheel alone
  {f: T.twist, x: 540, y: 1110, z: 1.0, cut: true},
  {f: T.roda - 1, x: 540, y: 1100, z: 1.03},
  {f: T.roda, x: 540, y: 1030, z: 1.32, cut: true},
  {f: T.nggak - 1, x: 540, y: 1030, z: 1.36},
  {f: T.nggak + 14, x: 540, y: 1160, z: 1.02, e: 'out'},
  {f: T.putaran - 1, x: 545, y: 1150, z: 1.05},
  {f: T.putaran, x: 740, y: 1290, z: 1.3, cut: true},
  {f: T.peluang - 1, x: 748, y: 1292, z: 1.34},
  {f: T.peluang, x: 540, y: 1030, z: 1.3, cut: true},
  {f: T.name - 6, x: 540, y: 1030, z: 1.38},
  // whip to the casino again; pull back for the name
  {f: T.name + 6, x: FX, y: DOOR[1] - 120, z: 1.6, mb: 0.9},
  {f: T.monte1, x: FX, y: 930, z: 0.86, e: 'out'},
  {f: T.mirror - 1, x: FX, y: 925, z: 0.84},
  // the strip on the felt, then the morph into the chart
  {f: T.mirror, x: 540, y: 1400, z: 1.6, cut: true},
  {f: M_IN[0], x: 540, y: 1392, z: 1.55},
  {f: M_IN[1] + 6, x: 540, y: 1100, z: 1.0},
  {f: T.data - 4, x: 548, y: 1090, z: 1.05},
  // whip to the board
  {f: T.data + 1, x: FX, y: -300, z: 1.0, mb: 0.9}, // over the casino roof, not through it
  {f: T.data + 6, x: BX + BW / 2, y: 880, z: 1.0, mb: 0.9},
  {f: T.tiga1 + 2, x: BX + BW / 2, y: 870, z: 1.05},
  {f: T.tiga1 + 28, x: BX + BW / 2, y: GY0 + (7 * CH) / 2 - 130, z: 1.0},
  // "enam dari sepuluh … Bitcoin memang bukan roulette": stepping in by cuts on the words, then pulling back as the
  // roulette line swaps in
  {f: T.sepuluh0 - 1, x: BX + BW / 2, y: GY0 + (7 * CH) / 2 - 132, z: 1.01},
  {f: T.sepuluh0, x: BX + BW / 2, y: GY0 + (7 * CH) / 2 - 120, z: 1.04, cut: true},
  {f: T.bitcoin1 - 1, x: BX + BW / 2, y: GY0 + (7 * CH) / 2 - 118, z: 1.05},
  {f: T.bitcoin1, x: BX + BW / 2, y: GY0 + (7 * CH) / 2 - 110, z: 1.07, cut: true},
  {f: T.bukan - 1, x: BX + BW / 2, y: GY0 + (7 * CH) / 2 - 108, z: 1.08},
  {f: T.bukan, x: BX + BW / 2, y: GY0 + (7 * CH) / 2 - 130, z: 0.98, cut: true},
  {f: T.beli0 + 8, x: BX + BW / 2, y: GY0 + (7 * CH) / 2 - 128, z: 1.0},
  // into the October run, then back out as the 30 days draw
  {f: T.hijau2 + 14, x: cellXY(OCT_CELL)[0] + 50, y: cellXY(OCT_CELL)[1] + 40, z: 4.2, e: 'out', mb: 0.3},
  {f: T.month + 4, x: cellXY(OCT_CELL)[0] + 56, y: cellXY(OCT_CELL)[1] + 40, z: 4.3},
  {f: T.month + 26, x: BX + BW / 2, y: GY0 + (7 * CH) / 2 - 130, z: 1.0},
  {f: T.harganya - 1, x: BX + BW / 2, y: GY0 + (7 * CH) / 2 - 132, z: 1.02},
  // "harganya lebih rendah": a step in on the grid of lines
  {f: T.harganya, x: BX + BW / 2, y: GY0 + (7 * CH) / 2 - 110, z: 1.06, cut: true},
  {f: T.oct - 4, x: BX + BW / 2, y: GY0 + (7 * CH) / 2 - 108, z: 1.08},
  // whip back to the five candles; the chart widens around them
  {f: T.oct + 6, x: 540, y: 1100, z: 1.0, mb: 0.9},
  {f: T.dalam - 1, x: 545, y: 1096, z: 1.03},
  {f: U_IN[1], x: 540, y: 1090, z: OCT_Z},
  {f: T.sempat - 1, x: 543, y: 1092, z: 1.01},
  // "sempat turun": close on the drop; out again as the number lands
  {f: T.sempat, x: 600, y: 1180, z: 1.25, cut: true},
  {f: T.persen - 1, x: 606, y: 1186, z: 1.28},
  {f: T.persen, x: 600, y: 1120, z: 1.06, cut: true},
  {f: T.question - 1, x: 604, y: 1124, z: 1.08},
  // the chip rides back onto the felt; the wheel; the question (holds into the outro)
  {f: M_OUT[1] + 6, x: H.x, y: H.y, z: H.z},
  {f: T.end + 60, x: 540, y: 915, z: 1.01},
];

// ---------------------------------------------------------------------------------------------------------------
// Headlines (their own zone, y 452–640)

const Head2 = ({f, a, b, top = 470, children}: {f: number; a: number; b: number; top?: number; children: ReactNode}) => {
  const t = ramp(f, a, a + 10);
  const o = t * (1 - ramp(f, b - 6, b, ease.in));
  if (o <= 0.01) return null;
  return <div style={{position: 'absolute', left: 90, right: 90, top, textAlign: 'center', opacity: o, transform: `translateY(${(1 - t) * 34}px)`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined}}>{children}</div>;
};
const outline = (w: number) => ({WebkitTextStroke: `${w}px rgba(5,11,24,0.85)`, paintOrder: 'stroke fill'}) as const;
const hookType = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 800, fontSize: 84, color, lineHeight: 1.04, letterSpacing: '-0.01em', textShadow: shadow, ...outline(12)}) as const;
const lineType = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 700, fontSize: 60, color, lineHeight: 1.1, letterSpacing: '-0.01em', textShadow: shadow, ...outline(10)}) as const;
const numType = (color: string) => ({fontFamily: fonts.mono, fontWeight: 700, fontSize: 96, color, lineHeight: 1.0, textShadow: shadow, ...outline(10)}) as const;
const subType = (color: string = colors.text) => ({...lineType(color), fontSize: 42, marginTop: 10}) as const;

export const Film = () => {
  const f = useCurrentFrame();
  const shake = hit(f, T.hitam0 + 1, 8) * 3 + hit(f, T.keluar1, 8) * 3;
  const count35 = Math.round(35 * ramp(f, T.merah3, T.tiga1 + 6, (v) => v));
  const green21 = Math.round(21 * ramp(f, T.hijau1, T.enam1 + 6, (v) => v));
  const lower21 = Math.round(21 * ramp(f, T.month + 20, T.enam2 + 6, (v) => v));
  return (
    <AbsoluteFill style={{backgroundColor: K.night0}}>
      <World keys={KEYS} f={f} shake={shake} id="mc">
        <rect x={-3000} y={-2500} width={12000} height={7500} fill={K.night0} />
        <PlaceA f={f} />
        <Facade id="b" lights={1} />
        <Board f={f} />
      </World>
      {/* hook */}
      <Head2 f={f} a={-10} b={T.yang0 - 2}>
        <div style={hookType()}>HITAM 26 KALI</div>
        <div style={hookType(colors.light)}>BERTURUT-TURUT</div>
      </Head2>
      {/* the place */}
      <Head2 f={f} a={T.place + 4} b={T.belas1 + 4}>
        <div style={lineType()}>Monte Carlo,</div>
        <div style={{...lineType(colors.light), opacity: ramp(f, T.sembilan - 3, T.sembilan + 6)}}>1913</div>
      </Head2>
      {/* the name */}
      <Head2 f={f} a={T.monte1 - 4} b={T.mirror}>
        <div style={hookType(colors.electric)}>MONTE CARLO</div>
        <div style={hookType(colors.electric)}>FALLACY</div>
        <div style={{...subType(), opacity: ramp(f, T.fallacy - 4, T.fallacy + 6)}}>nama lain: gambler&apos;s fallacy</div>
      </Head2>
      {/* the data */}
      <Head2 f={f} a={T.merah3 - 4} b={T.next - 2}>
        <div style={numType(colors.text)}>{count35} kali</div>
        <div style={subType(colors.muted)}>merah 5 hari beruntun</div>
      </Head2>
      <Head2 f={f} a={T.hijau1 - 4} b={T.rehook}>
        <div style={numType(colors.positive)}>{green21} dari 35</div>
        <div style={subType()}>{f < T.bukan ? 'besoknya hijau' : 'roulette: tetap 18 dari 37'}</div>
      </Head2>
      <Head2 f={f} a={T.month + 24} b={T.oct}>
        <div style={numType(colors.negative)}>{lower21} dari 35</div>
        <div style={subType()}>lebih rendah sebulan kemudian</div>
      </Head2>
      {/* the question */}
      <Head2 f={f} a={T.tanya - 2} b={T.end + 120}>
        <div style={lineType()}>Alasan lo apa,</div>
        <div style={lineType(colors.light)}>selain udah giliran?</div>
      </Head2>
    </AbsoluteFill>
  );
};

export {BLACK_FIELD};
