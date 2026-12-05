/**
 * candle-pertama: "Bitcoin jam 21.30 WIB: 6 dari 10 yang ngejar candle pertama kena stop. Yang sabar nunggu? 3."
 * Whiteboard kit on one big sheet of grid paper under a moving camera (user, 5 Dec 2026: more dynamic than a static
 * page): the sheet tilts in perspective and rolls a few degrees, the camera whips between areas with motion blur and
 * punches on the beats. Areas on the sheet:
 *   - the real BTC/USDT 15-minute chart of 25 Nov 2026, 20.30 → 04.00 WIB (hook, rule, payoff);
 *   - the tally under it (6 of 10 chasers stopped, 3 of 10 rule setups);
 *   - the day ruler to the left (the average range of each 15-minute slot; the 21.30 spike and a coin).
 * Titles hold still in screen space; the bottom captions show numbers as digits (21.30, 6 dari 10).
 * Facts and sources: episodes/candle-pertama/sources.md.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {CaptionBox, Card, draw, handCircle, Highlighter, Item, Mk, MK, Note, ramp, roughLine, smooth} from '../../components/marker';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import data from './data.json';
import {cap, T} from './timeline';

const lin = (t: number) => t;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const idr = (n: number) => Math.round(n).toLocaleString('id-ID');

// ---------------------------------------------------------------------------------------------------------------
// World geometry

type Candle = {t: string; o: number; h: number; l: number; c: number; v: number};
const CS = data.candles as Candle[];
const DX = 64;
const BODY = 38;
const cx = (i: number) => i * DX;
const py = (p: number) => (60650 - p) * 0.3;
const FIRST = 4; // the 21.30 WIB candle
const BRK = 9; // 22.45: closes above the range
const RET = 10; // 23.00: tags the line, closes back above = entry
const HI = CS[FIRST].h;
const LO = CS[FIRST].l;
const ENTRY = CS[RET].c;
const LINE_END = cx(CS.length - 1) + 40;
const AXIS_Y = py(57280);

// tally under the chart
const TAL_X = 40;
const LBL_X = cx(14) + 10; // right end of the high/low price labels: inside the frame in every rule framing
const ROW1 = 2020;
const ROW2 = 2220;
const BOX = 58;
const GAP = 68;

// day ruler to the left
const BW = 26;
const RX0 = -3400;
const RBASE = 1000;
const RH = 420; // height of 1× the average range
const RULER = data.ruler as number[];
const SPIKE = 86; // 21.30 WIB slot
const rx = (k: number) => RX0 + k * BW;
const SPIKE_X = rx(SPIKE) + BW / 2;

// ---------------------------------------------------------------------------------------------------------------
// Camera: sequential moves, each from where the last left off; x, y = world look point, s = zoom, r = roll (deg),
// tx = perspective tilt of the sheet (deg). a === b is a cut.

type Cam = {x: number; y: number; s: number; r: number; tx: number};
type Move = Partial<Cam> & {a: number; b: number; e?: (t: number) => number};
const START: Cam = {x: 300, y: 875, s: 1.34, r: -4.5, tx: 17};
export const REST_A = T.seberang + 10; // the rule's labels clear as the camera leaves for the ruler
// The rest of the night (23.15 onwards) draws in as the payoff flies back to the chart.
export const FLY_BACK = T.payoff + 4;
export const NIGHT_A = FLY_BACK + 2;
export const NIGHT_B = FLY_BACK + 26;
const nightAt = (i: number) => NIGHT_A + ((NIGHT_B - NIGHT_A) * (i - 11)) / (CS.length - 11);
const LOOK_Y = 1050;
const MOVES: Move[] = [
  // Hook: the sheet settles from a tilted desk view while the 21.30 candle dumps; slow push; follow the spike.
  {a: 0, b: 40, x: 310, y: 862, s: 1.4, r: -2, tx: 8, e: ease.inOut},
  {a: 36, b: T.kena - 4, x: 335, y: 858, s: 1.46, r: -1.4, tx: 6, e: lin},
  {a: T.kena - 4, b: T.stop0 + 6, x: 372, y: 850, s: 1.45, e: ease.out},
  // Whip down the sheet to the tally.
  {a: T.stop0 + 10, b: T.stop0 + 22, x: 495, y: 2225, s: 0.96, r: 2.2, tx: 4},
  {a: T.stop0 + 22, b: T.tiga - 2, x: 500, y: 2235, s: 0.975, r: 1.4, e: lin},
  {a: T.tiga - 2, b: T.tiga + 10, y: 2245, s: 0.99, r: 0.6, e: ease.out},
  {a: T.tiga + 10, b: T.rule - 8, x: 505, s: 1.01, e: lin},
  // Rule: whip back up with a roll while the chart rewinds to the first candle; push on its close.
  {a: T.rule - 8, b: T.rule + 8, x: 310, y: 780, s: 1.34, r: -3, tx: 10},
  {a: T.rule + 8, b: T.tutup + 8, x: 300, y: 776, s: 1.4, r: -2, e: lin},
  // "jadi garis": pull back and lean the sheet so the lines run off into the night.
  {a: T.garis0 - 14, b: T.garis0 + 20, x: 560, y: 850, s: 1.1, r: -1, tx: 16, e: ease.inOut},
  // "tembus": track with the breakout; "nyentuh": in on the retest; "seberang": down to the far line.
  {a: T.tembus - 10, b: T.tembus + 6, x: 560, y: 820, s: 1.3, tx: 9, e: ease.out},
  {a: T.nyentuh - 6, b: T.nyentuh + 10, x: 650, y: 790, s: 1.42, r: 0.5, tx: 6, e: ease.out},
  {a: T.nyentuh + 10, b: T.stop1 - 4, x: 662, s: 1.46, e: lin},
  {a: T.stop1 - 4, b: T.seberang + 8, x: 560, y: 880, s: 1.18, r: -1, e: ease.out},
  // Why: fly across the sheet to the day ruler; push in on the 21.30 spike; the coin.
  {a: T.seberang + 10, b: T.why + 16, x: rx(48), y: 700, s: 0.36, r: 0, tx: 5, e: ease.inOut},
  {a: T.why + 16, b: T.liar - 6, x: rx(49), s: 0.365, e: lin},
  {a: T.liar - 6, b: T.liar + 12, x: SPIKE_X + 40, y: 600, s: 0.55, r: -1.5, tx: 8, e: ease.out},
  {a: T.lempar - 6, b: T.koin + 8, x: SPIKE_X + 100, y: 610, s: 0.55, r: 0.6, e: ease.out},
  // Payoff: fly back to the whole night with the two lines across it; then push into the first candle (the loop).
  {a: FLY_BACK, b: FLY_BACK + 20, x: 990, y: 600, s: 0.52, r: 0, tx: 12, e: ease.inOut},
  {a: FLY_BACK + 20, b: T.awal - 4, x: 960, s: 0.56, e: lin},
  {a: T.awal - 4, b: T.end - 2, x: 760, y: 630, s: 0.68, r: -1, tx: 13, e: ease.inOut},
];
const PUNCH: Array<[number, number]> = [
  [T.malam + 6, 0.03], [T.stop0, 0.07], [T.tiga + 2, 0.05], [T.tutup + 2, 0.03], [T.garis0 + 4, 0.025], [T.tembus + 2, 0.05],
  [T.nyentuh + 2, 0.04], [T.bertahan + 4, 0.04], [T.stop1 + 2, 0.04], [T.liar + 4, 0.06], [T.lempar + 4, 0.03], [T.garis3 + 2, 0.03],
  [T.sinyal + 2, 0.03], [T.salah + 2, 0.03],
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
const camAt = (f: number): Cam & {dx: number; dy: number} => {
  const c = camBase(f);
  const k = PUNCH.reduce((acc, [at, amp]) => acc + amp * imp(f - at), 0);
  const d = f - T.stop0;
  const shake = d >= 0 && d < 16 ? Math.exp(-d / 4.5) : 0;
  return {...c, s: c.s * (1 + k), dx: shake * 14 * Math.sin(d * 2.3), dy: shake * 9 * Math.sin(d * 2.9 + 1)};
};

// ---------------------------------------------------------------------------------------------------------------
// Candles: what is drawn of each candle at frame f (null = not yet).

const grow = (c: Candle, g: number): Candle => ({...c, h: mix(c.o, c.h, g), l: mix(c.o, c.l, g), c: mix(c.o, c.c, g)});
const REWIND = (i: number) => T.rule - 4 + (6 - i) * 3; // 22.00 → 21.45 shrink away as the camera whips back
const replay = (i: number) => T.entry - 2 + ((T.tembus + 2 - (T.entry - 2)) * (i - 5)) / (BRK - 5 + 1);
const candleAt = (i: number, f: number): Candle | null => {
  const c = CS[i];
  if (i < FIRST) return c;
  if (i === FIRST) return f < T.hook + 2 ? grow(c, 0.04) : grow(c, ramp(f, T.hook + 2, T.malam + 12, ease.inOut));
  if (i >= 11) {
    const a = nightAt(i);
    return f < a ? null : grow(c, ramp(f, a, a + 4));
  }
  if (f >= T.payoff - 4) return c;
  // the hook: 21.45 rises, 22.00 spikes through the stop on "stop"
  if (f < T.rule - 6) {
    if (i === 5) return f < T.ngejar + 4 ? null : grow(c, ramp(f, T.ngejar + 4, T.kena, ease.inOut));
    if (i === 6) {
      if (f < T.kena) return null;
      const up = ramp(f, T.kena, T.stop0, ease.in);
      const over = ramp(f, T.stop0, T.stop0 + 5, ease.out);
      const settle = ramp(f, T.stop0 + 4, T.stop0 + 14, ease.inOut);
      return {...c, h: up < 1 ? mix(c.o, HI, up) : mix(HI, c.h, over), c: mix(c.o, c.c, settle), l: mix(c.o, c.l, settle)};
    }
    return null;
  }
  // the rule: the hook candles shrink away, then replay; 23.00 dips to the line and closes back above
  if (f < T.entry - 2) {
    if (i === 5 || i === 6) {
      const g = 1 - ramp(f, REWIND(i), REWIND(i) + 6, ease.inOut);
      return g <= 0.01 ? null : grow(c, g);
    }
    return null;
  }
  if (i <= BRK) {
    const a = replay(i);
    return f < a ? null : grow(c, ramp(f, a, a + 5, ease.inOut));
  }
  if (i === RET) {
    if (f < T.nyentuh - 6) return null;
    const dip = ramp(f, T.nyentuh - 6, T.nyentuh + 1, ease.out);
    const up = ramp(f, T.nyentuh + 2, T.bertahan + 4, ease.inOut);
    const low = mix(c.o, c.l, dip);
    return {...c, l: low, h: mix(Math.max(c.o, low), c.h, up), c: up > 0 ? mix(low, c.c, up) : low};
  }
  return null;
};

const Candles = ({f, x0, x1}: {f: number; x0: number; x1: number}) => (
  <>
    {CS.map((_, i) => {
      if (cx(i) < x0 - 80 || cx(i) > x1 + 80) return null;
      const c = candleAt(i, f);
      if (!c) return null;
      const x = cx(i);
      const top = py(Math.max(c.o, c.c));
      const bot = py(Math.min(c.o, c.c));
      return (
        <g key={i}>
          <line x1={x} y1={py(c.h)} x2={x} y2={py(c.l)} stroke={MK.ink} strokeWidth={4.5} strokeLinecap="round" />
          <rect x={x - BODY / 2} y={top} width={BODY} height={Math.max(5, bot - top)} rx={6} fill={c.c >= c.o ? MK.green : MK.red} stroke={MK.ink} strokeWidth={3.5} />
        </g>
      );
    })}
  </>
);

// ---------------------------------------------------------------------------------------------------------------
// Chart area: axis, the hook's short and stop, the rule's range lines, breakout, retest, entry and stop.

const Pill = ({x, y, f, at, color, children, size = 30, anchor = 'start'}: {x: number; y: number; f: number; at: number; color: string; children: ReactNode; size?: number; anchor?: 'start' | 'end'}) => {
  const a = ramp(f, at, at + 9);
  if (a <= 0.01) return null;
  const s = a < 1 ? 0.5 + 0.5 * a + Math.sin(a * Math.PI) * 0.16 : 1;
  const w = String(children).length * size * 0.66 + 34;
  return (
    <g transform={`translate(${anchor === 'end' ? x - w : x} ${y}) scale(${s})`} opacity={Math.min(1, a * 1.6)}>
      <rect x={0} y={-size * 0.8} width={w} height={size * 1.6} rx={size * 0.5} fill={color} stroke={MK.ink} strokeWidth={3} />
      <text x={w / 2} y={size * 0.36} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={size} fill="#fff">
        {children}
      </text>
    </g>
  );
};

const ChartArea = ({f, x0, x1}: {f: number; x0: number; x1: number}) => {
  const inHook = f < T.rule - 2;
  const hookO = inHook ? 1 : 1 - ramp(f, T.rule - 2, T.rule + 6);
  const ruleO = f >= T.rule - 2 ? 1 : 0;
  const lineT = draw(f, T.garis0, 18);
  const restroke = draw(f, T.garis3, 12);
  const yHi = py(HI);
  const yLo = py(LO);
  const xF = cx(FIRST);
  return (
    <>
      {/* time axis */}
      <g opacity={0.75}>
        <Mk d={roughLine([-60, AXIS_Y], [LINE_END + 20, AXIS_Y], 11, 2, 12)} t={1} color={MK.ink} w={3} o={0.45} />
        {CS.map((c, i) =>
          i % 4 === 0 && cx(i) > x0 - 100 && cx(i) < x1 + 100 ? (
            <text key={i} x={cx(i)} y={AXIS_Y + 40} textAnchor="middle" fontFamily={fonts.body} fontWeight={i === FIRST ? 800 : 600} fontSize={i === FIRST ? 30 : 26} fill={i === FIRST ? MK.blue : MK.grey} opacity={i > RET + 1 ? ramp(f, nightAt(i), nightAt(i) + 6) : 1}>
              {c.t}
            </text>
          ) : null,
        )}
      </g>
      {/* where the chart is from, written on the sheet under the axis: hook, then again on the payoff overview */}
      <Note x={cx(3)} y={AXIS_Y + 88} f={f} at={-20} out={T.stop0 + 12} size={32} rot={-2} color={MK.grey} weight={700}>
        Binance, 25 Nov 2026
      </Note>
      <Note x={cx(3)} y={AXIS_Y + 88} f={f} at={FLY_BACK + 12} size={32} rot={-2} color={MK.grey} weight={700}>
        Binance, 25 Nov 2026
      </Note>
      {/* hook: a short at the first candle's close, its stop above the candle, hit by the spike */}
      {hookO > 0.01 && (
        <g opacity={hookO}>
          <Pill x={xF - 30} y={py(CS[FIRST].c) - 4} f={f} at={T.ngejar - 2} color={MK.red} anchor="end">
            SHORT
          </Pill>
          <Note x={xF - 96} y={py(CS[FIRST].c) - 50} f={f} at={T.ngejar + 2} color={MK.red} size={28} rot={-3} weight={700} anchor="middle">
            ilustrasi
          </Note>
          <Mk d={roughLine([xF - 30, yHi], [cx(8) + 20, yHi], 21, 1.5, 6)} t={1} span={[xF - 30, cx(8) + 20]} dash="18 14" color={MK.red} w={6} o={ramp(f, T.ngejar + 4, T.ngejar + 14)} />
          <Note x={cx(8) + 30} y={yHi + 10} f={f} at={T.ngejar + 10} color={MK.red} size={32} rot={0} weight={800}>
            stop
          </Note>
          <Mk d={roughLine([cx(6) - 26, yHi - 26], [cx(6) + 26, yHi + 26], 31, 1.5, 2)} t={draw(f, T.stop0 + 1, 5)} color={MK.red} w={11} />
          <Mk d={roughLine([cx(6) + 26, yHi - 26], [cx(6) - 26, yHi + 26], 32, 1.5, 2)} t={draw(f, T.stop0 + 4, 5)} color={MK.red} w={11} />
          <Note x={cx(6) + 34} y={yHi - 40} f={f} at={T.stop0 + 4} color={MK.red} size={40} rot={-6}>
            kena!
          </Note>
        </g>
      )}
      {/* rule */}
      {ruleO > 0 && (
        <g>
          <Mk d={handCircle([xF, (py(HI) + py(LO)) / 2], 46, (yLo - yHi) / 2 + 26, 41)} t={draw(f, T.tutup - 2, 12)} color={MK.blue} w={7} />
          <Note x={xF - 64} y={yHi - 66} f={f} at={T.tutup + 2} size={34} rot={-4}>
            tutup ✓
          </Note>
          <Highlighter x0={xF} x1={LINE_END} y0={yHi} y1={yLo} t={lineT} seed={7} o={0.32} />
          <Mk d={roughLine([xF, yHi], [LINE_END, yHi], 51, 1.6, 16)} t={lineT} color={MK.blue} w={8} />
          <Mk d={roughLine([xF, yLo], [LINE_END, yLo], 52, 1.6, 16)} t={draw(f, T.garis0 + 3, 18)} color={MK.blue} w={8} />
          <Mk d={roughLine([xF, yHi], [LINE_END, yHi], 53, 1.2, 16)} t={restroke} color={MK.blue} w={13} o={0.85} />
          <Mk d={roughLine([xF, yLo], [LINE_END, yLo], 54, 1.2, 16)} t={draw(f, T.garis3 + 3, 12)} color={MK.blue} w={13} o={0.85} />
          <Note x={LBL_X} y={yHi - 16} f={f} at={T.high + 2} out={REST_A} size={30} rot={0} weight={800} anchor="end">
            {`high ${idr(HI)}`}
          </Note>
          <Note x={LBL_X} y={yLo + 58} f={f} at={T.high + 8} out={REST_A} size={30} rot={0} weight={800} anchor="end">
            {`low ${idr(LO)}`}
          </Note>
          {/* breakout arrow */}
          <Mk d={smooth([[cx(BRK) - 70, yHi + 70], [cx(BRK) - 30, yHi + 10], [cx(BRK) - 6, yHi - 70]])} t={draw(f, T.tembus, 8)} color={MK.blue} w={8} />
          <Mk d={smooth([[cx(BRK) - 30, yHi - 52], [cx(BRK) - 6, yHi - 74], [cx(BRK) + 8, yHi - 46]])} t={draw(f, T.tembus + 6, 5)} color={MK.blue} w={8} />
          <Note x={cx(7) - 52} y={yHi - 44} f={f} at={T.tembus + 2} size={30} rot={-4}>
            tembus
          </Note>
          {/* retest */}
          <Mk d={handCircle([cx(RET), yHi], 36, 30, 61)} t={draw(f, T.nyentuh + 1, 9)} color={MK.blue} w={6} />
          <Note x={cx(RET) + 40} y={yHi + 62} f={f} at={T.nyentuh + 3} size={32} rot={3}>
            tes
          </Note>
          <Pill x={cx(RET) + 34} y={py(ENTRY) - 10} f={f} at={T.bertahan + 2} color={MK.blue}>
            ENTRY
          </Pill>
          <Mk d={roughLine([cx(RET) + 28, py(ENTRY) + 18], [cx(RET) + 28, yLo - 6], 71, 1, 4)} t={1} span={[0, 1]} dash="10 10" color={MK.red} w={5} o={ramp(f, T.stop1 + 4, T.stop1 + 12)} />
          <Pill x={cx(RET) + 34} y={yLo + 4} f={f} at={T.stop1} color={MK.red}>
            STOP
          </Pill>
          <Mk d={handCircle([cx(RET) + 92, yLo + 4], 92, 40, 81)} t={draw(f, T.salah, 10)} color={MK.red} w={8} />
          {/* payoff: the first candle was a line, not a signal */}
          <g opacity={ramp(f, T.sinyal - 2, T.sinyal + 6)}>
            <Note x={xF - 20} y={yHi - 150} f={f} at={T.sinyal - 2} size={84} rot={-5} color={MK.ink}>
              sinyal
            </Note>
            <Mk d={roughLine([xF - 34, yHi - 178], [xF + 270, yHi - 196], 91, 2, 3)} t={draw(f, T.sinyal + 6, 7)} color={MK.red} w={12} />
          </g>
        </g>
      )}
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Tally: 10 boxes a row; crosses = stopped.

const TallyRow = ({f, y, label, n, crossAt, color, big, show}: {f: number; y: number; label: string; n: number; crossAt: number; color: string; big: string; show: number}) => {
  const a = ramp(f, show, show + 10);
  if (a <= 0.01) return null;
  return (
    <g opacity={a}>
      <text x={TAL_X} y={y - 26} fontFamily={fonts.heading} fontWeight={800} fontSize={40} fill={MK.ink}>
        {label}
      </text>
      {Array.from({length: 10}, (_, k) => {
        const x = TAL_X + k * GAP;
        const ka = ramp(f, show + k * 1.2, show + k * 1.2 + 6);
        const t0 = crossAt + k * 3;
        return (
          <g key={k} opacity={ka}>
            <rect x={x} y={y} width={BOX} height={BOX} rx={9} fill="#fff" stroke={MK.ink} strokeWidth={4} />
            {k < n && (
              <>
                <Mk d={roughLine([x + 12, y + 12], [x + BOX - 12, y + BOX - 12], 100 + k, 1, 2)} t={draw(f, t0, 4)} color={MK.red} w={9} />
                <Mk d={roughLine([x + BOX - 12, y + 12], [x + 12, y + BOX - 12], 120 + k, 1, 2)} t={draw(f, t0 + 2, 4)} color={MK.red} w={9} />
              </>
            )}
          </g>
        );
      })}
      <Note x={TAL_X + 10 * GAP + 26} y={y + 52} f={f} at={crossAt + n * 3} color={color} size={78} rot={-4}>
        {big}
      </Note>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Day ruler: the average range of every 15-minute WIB slot; the 21.30 bar grows last, on "liar". Then a coin.

const Ruler = ({f}: {f: number}) => {
  const sweep = (k: number) => T.why + 4 + k * 0.28;
  return (
    <g>
      <Mk d={roughLine([RX0 - 20, RBASE], [rx(96) + 20, RBASE], 201, 2, 14)} t={draw(f, T.why, 14)} color={MK.ink} w={5} />
      <Mk d={roughLine([RX0, RBASE - RH], [rx(96), RBASE - RH], 202, 1.5, 14)} t={1} span={[RX0, rx(96)]} dash="22 18" color={MK.grey} w={5} o={ramp(f, T.why + 14, T.why + 24)} />
      <Note x={RX0} y={RBASE - RH - 26} f={f} at={T.why + 18} size={56} rot={0} color={MK.grey} weight={700}>
        rata-rata
      </Note>
      {RULER.map((v, k) => {
        const g = k === SPIKE ? ramp(f, T.liar - 4, T.liar + 6, ease.out) : ramp(f, sweep(k), sweep(k) + 8, ease.out);
        if (g <= 0.001) return null;
        const h = v * RH * g;
        const hot = k >= 86 && k <= 92;
        return <rect key={k} x={rx(k) + 3} y={RBASE - h} width={BW - 6} height={h} rx={4} fill={k === SPIKE ? MK.blue : hot ? '#8DB8FF' : '#C9D6EA'} stroke={MK.ink} strokeWidth={k === SPIKE ? 4 : 2} />;
      })}
      {[0, 6, 12, 18].map((h) => (
        <text key={h} x={rx(h * 4)} y={RBASE + 80} fontFamily={fonts.body} fontWeight={700} fontSize={76} fill={MK.grey} opacity={ramp(f, sweep(h * 4), sweep(h * 4) + 8) * (h === 18 ? 1 - ramp(f, T.liar - 4, T.liar + 2) : 1)}>
          {`${String(h).padStart(2, '0')}.00`}
        </text>
      ))}
      <text x={SPIKE_X} y={RBASE + 112} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={84} fill={MK.blue} opacity={ramp(f, T.liar, T.liar + 6)}>
        21.30
      </text>
      <Mk d={handCircle([SPIKE_X, RBASE - (RULER[SPIKE] * RH) / 2], 60, (RULER[SPIKE] * RH) / 2 + 28, 211)} t={draw(f, T.liar + 4, 10)} color={MK.blue} w={14} />
      <Note x={SPIKE_X - 90} y={RBASE - RULER[SPIKE] * RH - 90} f={f} at={T.liar + 6} size={96} rot={-5} anchor="end">
        2,5× rata-rata
      </Note>
      <Note x={SPIKE_X - 360} y={RBASE + 210} f={f} at={T.why + 18} size={56} rot={-2} color={MK.grey} weight={700} anchor="middle">
        90 hari bursa, Binance
      </Note>
      <Coin f={f} x={SPIKE_X + 540} y={RBASE - 560} />
    </g>
  );
};

/** A marker coin: flips on "lempar", lands NAIK; flips again and lands TURUN (a coin flip, either way). */
const Coin = ({f, x, y}: {f: number; x: number; y: number}) => {
  const a = ramp(f, T.lempar - 4, T.lempar + 4);
  if (a <= 0.01) return null;
  // NAIK on "lempar", then TURUN on "koin", landing before the camera flies back (FLY_BACK)
  const t1 = ramp(f, T.lempar - 2, T.lempar + 10, ease.out);
  const t2 = ramp(f, T.koin - 1, Math.min(T.koin + 9, FLY_BACK - 8), ease.out);
  const turns = 3 * t1 + 2.5 * t2; // whole turns land NAIK, half turns TURUN
  const ang = turns * Math.PI * 2;
  const sx = Math.cos(ang);
  const up = sx >= 0;
  const hop = Math.sin(t1 * Math.PI) * 160 + Math.sin(t2 * Math.PI) * 120;
  const R = 190;
  return (
    <g transform={`translate(${x} ${y - hop})`} opacity={a}>
      <g transform={`scale(${Math.max(0.06, Math.abs(sx))} 1)`}>
        <circle r={R} fill={up ? '#E8FBF4' : '#FFECEE'} stroke={MK.ink} strokeWidth={9} />
        <circle r={R - 26} fill="none" stroke={up ? MK.greenInk : MK.red} strokeWidth={6} strokeDasharray="14 12" />
        <text y={up ? -10 : 52} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={110} fill={up ? MK.greenInk : MK.red}>
          {up ? '▲' : '▼'}
        </text>
        <text y={up ? 76 : -38} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={50} fill={up ? MK.greenInk : MK.red}>
          {up ? 'NAIK' : 'TURUN'}
        </text>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The sheet under the camera (perspective tilt, roll, motion blur from camera velocity).

const Sheet = ({f, cf = f}: {f: number; /** camera frame (the cover holds the camera before the whip) */ cf?: number}) => {
  const c = camAt(cf);
  const prev = camBase(cf - 1);
  const next = camBase(cf + 1);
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
          <g transform={`translate(${(540 + c.dx).toFixed(2)} ${(LOOK_Y + c.dy).toFixed(2)}) rotate(${c.r.toFixed(3)}) scale(${c.s.toFixed(4)}) translate(${(-c.x).toFixed(2)} ${(-c.y).toFixed(2)})`}>
            <rect x={c.x - half * 1.6} y={c.y - half * 2.4} width={half * 3.2} height={half * 4.8} fill="url(#grid)" />
            <ChartArea f={f} x0={c.x - half} x1={c.x + half} />
            <Candles f={f} x0={c.x - half} x1={c.x + half} />
            {f > T.stop0 && f < T.rule + 20 && (
              <>
                <TallyRow f={f} y={ROW1} label="Ngejar candle pertama" n={6} crossAt={T.stop0 + 18} color={MK.red} big="6/10" show={T.stop0 + 8} />
                <TallyRow f={f} y={ROW2} label="Sabar nunggu" n={3} crossAt={T.tiga} color={MK.blue} big="3/10" show={T.sabar - 4} />
              </>
            )}
            {f > T.seberang && f < FLY_BACK + 24 && <Ruler f={f} />}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Screen space: titles (land and hold), the rule checklist, source lines, captions.

const Hl = ({children, color = MK.yellow}: {children: ReactNode; color?: string}) => (
  <span style={{position: 'relative', display: 'inline-block'}}>
    <span style={{position: 'absolute', left: -8, right: -8, top: '18%', bottom: '4%', background: color, opacity: 0.8, transform: 'rotate(-1.5deg)', borderRadius: 6}} />
    <span style={{position: 'relative'}}>{children}</span>
  </span>
);
type Kind = 'rise' | 'blur' | 'wipe' | 'scale' | 'cut' | 'still';
const enterStyle = (kind: Kind, t: number) => {
  if (kind === 'cut' || kind === 'still' || t >= 1) return {};
  if (kind === 'rise') return {opacity: Math.min(1, t * 1.4), transform: `translateY(${(1 - t) * 40}px)`};
  if (kind === 'blur') return {opacity: t, filter: `blur(${(1 - t) * 14}px)`};
  if (kind === 'wipe') return {clipPath: `inset(0 ${(1 - t) * 100}% 0 0)`};
  return {opacity: Math.min(1, t * 1.5), transform: `scale(${0.86 + 0.14 * t + Math.sin(t * Math.PI) * 0.03})`, transformOrigin: 'left center'};
};
const Title = ({f, from, to, kind = 'blur', children, sub, subAt, subKind = 'wipe'}: {f: number; from: number; to: number; kind?: Kind; children: ReactNode; sub?: ReactNode; subAt?: number; subKind?: Kind}) => {
  if (f < from || f >= to + 7) return null;
  const t = kind === 'still' ? 1 : ramp(f, from, from + 11);
  const out = ramp(f, to, to + 6, ease.in);
  const st = subAt === undefined ? 1 : ramp(f, subAt, subAt + 10);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 300, fontFamily: fonts.heading, fontWeight: 800, color: MK.ink, letterSpacing: '-0.025em', opacity: 1 - out, filter: out > 0 ? `blur(${out * 10}px)` : undefined}}>
      <div style={{fontSize: 70, lineHeight: 1.05, ...enterStyle(kind, t)}}>{children}</div>
      {sub && (subAt === undefined || f >= subAt) && <div style={{fontSize: 36, color: MK.grey, marginTop: 12, letterSpacing: '-0.01em', fontWeight: 700, lineHeight: 1.2, ...enterStyle(subKind, st)}}>{sub}</div>}
    </div>
  );
};
/** The hook title is fully readable on frame 0 and settles a few pixels. */
const HookTitle = ({f}: {f: number}) => {
  if (f >= T.stop0 + 16) return null;
  const settle = 1 - ramp(f, 0, 10);
  const out = ramp(f, T.stop0 + 10, T.stop0 + 16, ease.in);
  const st = ramp(f, T.ngejar - 4, T.ngejar + 6);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 300, fontFamily: fonts.heading, fontWeight: 800, color: MK.ink, letterSpacing: '-0.025em', opacity: 1 - out, transform: `translateY(${settle * 18 - out * 60}px)`}}>
      <div style={{fontSize: 92, lineHeight: 1.02}}>
        Bitcoin jam <Hl>21.30 WIB</Hl>
      </div>
      <div style={{fontSize: 44, color: MK.grey, marginTop: 14, letterSpacing: '-0.01em', height: 54, ...(st > 0 ? enterStyle('wipe', st) : {opacity: 0})}}>Ngejar candle pertamanya?</div>
    </div>
  );
};


/** The cover's title: the viewer's choice, in the hook's type. */
const CoverTitle = () => (
  <div style={{position: 'absolute', left: 90, right: 90, top: 400, fontFamily: fonts.heading, fontWeight: 800, color: MK.ink, letterSpacing: '-0.025em', fontSize: 96, lineHeight: 1.04}}>
    Candle <Hl>21.30 WIB</Hl>:
    <br />
    kejar atau <span style={{color: MK.blue}}>tunggu?</span>
  </div>
);

export const Film = ({frame, cover = false}: {frame?: number; cover?: boolean}) => {
  const now = useCurrentFrame();
  const f = frame ?? now;
  return (
    <AbsoluteFill style={{background: MK.paper, overflow: 'hidden'}}>
      <Sheet f={f} cf={cover ? T.stop0 + 4 : f} />
      {cover ? <CoverTitle /> : <HookTitle f={f} />}
      <Title f={f} from={T.stop0 + 16} to={T.rule - 9} kind="wipe" sub="Uji historis setahun: 254 hari bursa AS" subAt={T.stop0 + 22}>
        Kena stop berapa kali?
      </Title>
      <Card f={f} at={T.rule - 2} out={T.seberang + 6}>
        <div style={{fontSize: 34, letterSpacing: '0.01em', color: MK.blue}}>Candle 21.30, jangan ditebak:</div>
        <Item f={f} at={T.rule + 2} tick={T.tutup + 2} text="Tunggu candle tutup" size={40} />
        <Item f={f} at={T.high - 4} tick={T.garis0 + 6} text="High & low jadi garis" size={40} />
        <Item f={f} at={T.entry - 2} tick={T.bertahan + 2} text="Tembus, tes, bertahan: entry" size={40} />
        <Item f={f} at={T.stop1 - 4} tick={T.seberang + 2} text="Stop di garis seberang" size={40} />
      </Card>
      <Title f={f} from={T.why + 4} to={T.arahnya - 9} kind="scale" sub="09.30 New York. Mulai 14 Maret 2027: 20.30 WIB" subAt={T.buka}>
        <Hl>21.30 WIB</Hl>: bursa AS buka
      </Title>
      <Title f={f} from={T.arahnya - 2} to={FLY_BACK - 7} kind="cut" sub="Ikut arahnya sampai bursa tutup: benar 136 dari 254 hari" subAt={T.koin}>
        Arahnya? Lempar koin
      </Title>
      <Title f={f} from={FLY_BACK} to={T.end + 200} kind="blur" sub="Bukan jaminan cuan: target 1:2 cuma kena 1 dari 8" subAt={T.jaminan}>
        <Hl>Garis</Hl>, bukan sinyal
      </Title>
      {cover ? (
        <div style={{position: 'absolute', left: 90, top: 262, padding: '12px 16px', borderRadius: 12, background: 'rgba(5,11,24,0.92)', lineHeight: 0}}>
          <BrandLogo width={190} style={{opacity: 1}} />
        </div>
      ) : (
        <CaptionBox f={f} captions={cap} />
      )}
    </AbsoluteFill>
  );
};

