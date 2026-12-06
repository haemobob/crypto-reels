/**
 * cetak-uang: "Rupiah kan dicetak sendiri. Kenapa nggak bagi satu miliar ke semua orang?"
 * Whiteboard kit on one big sheet of grid paper under a moving camera (the candle-pertama camera: tilt, roll,
 * whips with motion blur, punches on the beats). Areas on the sheet, in the order the camera visits them:
 *   - HOOK: a generic drawn banknote whose amount rolls to 1.000.000.000, then five people each get one;
 *   - CHART: real yearly inflation, Nov 2026 (3,01%, a sliver) beside 1966 (635%, a tower), a press printing;
 *   - KAMPUNG (ilustrasi): a rice stall, 10 sacks, Rp10 jt; the press prints ×10; the tag rolls Rp1 jt → Rp10 jt;
 *     a moon over the press (semalam), a rice plant with a 4-month calendar, then the race uang vs barang;
 *   - BITCOIN: a locked press, 20.119.925 of 21.000.000 (CoinGecko, 6 Des 2026), +0,8% a year;
 *   - BTC CHART: real daily candles 22 Nov – 5 Des 2026 (Binance), −27% from the 2 Dec to the 5 Dec close;
 *   - CARDS: Bitcoin vs Dogecoin, beredar vs maksimal; the race again: koin vs pembeli, harga ngalah.
 * Titles hold still in screen space; the bottom captions show numbers as digits. Facts: episodes/cetak-uang/sources.md.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {CaptionBox, draw, handCircle, Highlighter, Mk, MK, Note, ramp, rnd, roughLine, smooth} from '../../components/marker';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import data from './data.json';
import {cap, T} from './timeline';

const lin = (t: number) => t;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const idr = (n: number) => Math.round(n).toLocaleString('id-ID');

// ---------------------------------------------------------------------------------------------------------------
// Drawing primitives (world units)

const roughRect = (x0: number, y0: number, x1: number, y1: number, seed: number, r = 14, j = 2.2) => {
  const q = (k: number) => (rnd(seed + k) - 0.5) * 2 * j;
  return `M ${x0 + r + q(1)} ${y0 + q(2)} L ${x1 - r + q(3)} ${y0 + q(4)} Q ${x1} ${y0} ${x1 + q(5)} ${y0 + r} L ${x1 + q(6)} ${y1 - r} Q ${x1} ${y1} ${x1 - r + q(7)} ${y1 + q(8)} L ${x0 + r + q(9)} ${y1 + q(10)} Q ${x0} ${y1} ${x0 + q(11)} ${y1 - r} L ${x0 + q(12)} ${y0 + r} Q ${x0} ${y0} ${x0 + r + q(1)} ${y0 + q(2)}`;
};

/** A box that draws its outline on (t) and fills in as the outline closes. */
const Box = ({x0, y0, x1, y1, t, seed, fill = '#FFFFFF', stroke = MK.ink, w = 5, r = 14, o = 1}: {x0: number; y0: number; x1: number; y1: number; t: number; seed: number; fill?: string; stroke?: string; w?: number; r?: number; o?: number}) => {
  if (t <= 0.001 || o <= 0.001) return null;
  return (
    <g opacity={o}>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={r} fill={fill} opacity={ramp(t, 0.45, 1)} />
      <Mk d={roughRect(x0, y0, x1, y1, seed, r)} t={t} color={stroke} w={w} />
    </g>
  );
};

/** Pop-in scale for a group drawn around (x, y). */
const pop = (f: number, at: number, len = 9) => {
  const a = ramp(f, at, at + len);
  return {a, s: a < 1 ? 0.55 + 0.45 * a + Math.sin(a * Math.PI) * 0.14 : 1};
};

const T_ = ({x, y, size, children, color = MK.ink, weight = 800, anchor = 'start', family = fonts.heading, o = 1}: {x: number; y: number; size: number; children: ReactNode; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; family?: string; o?: number}) => (
  <text x={x} y={y} fontSize={size} fontFamily={family} fontWeight={weight} fill={color} textAnchor={anchor} opacity={o} letterSpacing="-0.01em">
    {children}
  </text>
);

/** A generic banknote (not a real rupiah design): green paper, dashed border, an "Rp" seal, the amount. */
const Bill = ({x, y, w, h, label, f, at, len = 12, rot = 0, o = 1, seed = 1, size}: {x: number; y: number; w: number; h: number; label: string; f: number; at: number; len?: number; rot?: number; o?: number; seed?: number; size?: number}) => {
  const t = draw(f, at, len);
  if (t <= 0.001 || o <= 0.001) return null;
  const fs = Math.min(size ?? h * 0.36, label.length ? (w - h * 1.0) / (label.length * 0.6) : 1e9);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <Box x0={-w / 2} y0={-h / 2} x1={w / 2} y1={h / 2} t={t} seed={seed} fill="#DDF3E6" w={Math.max(3, h * 0.03)} r={h * 0.08} />
      <g opacity={ramp(t, 0.6, 1)}>
        <rect x={-w / 2 + h * 0.1} y={-h / 2 + h * 0.1} width={w - h * 0.2} height={h * 0.8} rx={h * 0.05} fill="none" stroke={MK.greenInk} strokeWidth={Math.max(1.5, h * 0.015)} strokeDasharray={`${h * 0.05} ${h * 0.04}`} />
        <circle cx={-w / 2 + h * 0.48} cy={0} r={h * 0.26} fill="#C3EAD4" stroke={MK.greenInk} strokeWidth={Math.max(2, h * 0.02)} />
        <T_ x={-w / 2 + h * 0.48} y={h * 0.1} size={h * 0.24} anchor="middle" color={MK.greenInk}>
          Rp
        </T_>
        <T_ x={w / 2 - h * 0.2} y={fs * 0.36} size={fs} anchor="end" color={MK.ink} family={fonts.heading}>
          {label}
        </T_>
      </g>
    </g>
  );
};

/** A pictogram person in ink outline, feet at (x, y). */
const Folk = ({x, y, h, f, at, hold, fill = '#FFFFFF'}: {x: number; y: number; h: number; f: number; at: number; hold?: number; fill?: string}) => {
  const {a, s} = pop(f, at);
  if (a <= 0.01) return null;
  const r = h * 0.15;
  const top = h * 0.36;
  const w = h * 0.25;
  const up = hold === undefined ? 0 : ramp(f, hold, hold + 8);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, a * 1.5)}>
      <g transform={`translate(0 ${-h})`}>
        {up > 0.01 && <line x1={w * 0.8} y1={top + h * 0.12} x2={w * (0.9 + 0.6 * up)} y2={top + h * (0.12 - 0.3 * up)} stroke={MK.ink} strokeWidth={h * 0.06} strokeLinecap="round" />}
        <circle cx={0} cy={r} r={r} fill={fill} stroke={MK.ink} strokeWidth={4.5} />
        <path d={`M ${-w} ${h} L ${-w} ${top + w * 0.7} Q ${-w} ${top} ${-w * 0.3} ${top} L ${w * 0.3} ${top} Q ${w} ${top} ${w} ${top + w * 0.7} L ${w} ${h} Z`} fill={fill} stroke={MK.ink} strokeWidth={4.5} strokeLinejoin="round" />
        {up > 0.01 && <Bill x={w * (1 + 0.6 * up)} y={top - h * 0.28 * up - h * 0.06} w={h * 0.5} h={h * 0.24} label="" f={1} at={0} len={1} rot={-12} seed={x} />}
      </g>
    </g>
  );
};

const sackPath = (w: number, h: number) => {
  const a = w / 2;
  return `M ${-a} ${-h * 0.12} Q ${-a} 0 ${-a * 0.72} 0 L ${a * 0.72} 0 Q ${a} 0 ${a} ${-h * 0.12} L ${a * 0.8} ${-h * 0.7} Q ${a * 0.62} ${-h * 0.84} ${a * 0.42} ${-h * 0.85} L ${-a * 0.42} ${-h * 0.85} Q ${-a * 0.62} ${-h * 0.84} ${-a * 0.8} ${-h * 0.7} Z`;
};
const tuft = (w: number, h: number) => {
  const a = w / 2;
  return `M ${-a * 0.42} ${-h * 0.85} Q ${-a * 0.55} ${-h * 1.04} ${-a * 0.2} ${-h * 0.98} Q 0 ${-h * 1.08} ${a * 0.2} ${-h * 0.98} Q ${a * 0.55} ${-h * 1.04} ${a * 0.42} ${-h * 0.85}`;
};
/** A rice sack, base at (x, y). */
const Sack = ({x, y, w = 112, h = 120, f, at}: {x: number; y: number; w?: number; h?: number; f: number; at: number}) => {
  const {a, s} = pop(f, at);
  if (a <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, a * 1.5)}>
      <path d={tuft(w, h)} fill="#EED9AE" stroke={MK.ink} strokeWidth={4} strokeLinejoin="round" />
      <path d={sackPath(w, h)} fill="#F3E2BD" stroke={MK.ink} strokeWidth={4.5} strokeLinejoin="round" />
      <line x1={-w * 0.24} y1={-h * 0.85} x2={w * 0.24} y2={-h * 0.85} stroke={MK.ink} strokeWidth={6} strokeLinecap="round" />
      <path d={`M ${-w * 0.2} ${-h * 0.45} Q 0 ${-h * 0.5} ${w * 0.2} ${-h * 0.45}`} fill="none" stroke="#C9A86A" strokeWidth={3} />
    </g>
  );
};

/** A printing press, feet at (x, y). Rollers spin while `spin` > 0; `label` on its body; optional padlock. */
const Press = ({x, y, w, h, f, at, label, spin, lockAt, lockSize = 1}: {x: number; y: number; w: number; h: number; f: number; at: number; label: string; spin: number; lockAt?: number; lockSize?: number}) => {
  const t = draw(f, at, 14);
  if (t <= 0.001) return null;
  const rr = h * 0.17;
  const ang = spin * 360;
  const Roller = ({cx}: {cx: number}) => (
    <g transform={`translate(${cx} ${-h * 0.72}) rotate(${ang})`} opacity={ramp(t, 0.5, 1)}>
      <circle r={rr} fill="#C9D6EA" stroke={MK.ink} strokeWidth={4.5} />
      <line x1={-rr * 0.8} y1={0} x2={rr * 0.8} y2={0} stroke={MK.ink} strokeWidth={4} />
      <line x1={0} y1={-rr * 0.8} x2={0} y2={rr * 0.8} stroke={MK.ink} strokeWidth={4} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      <Box x0={-w / 2} y0={-h} x1={w / 2} y1={0} t={t} seed={x + 3} fill="#EAF1FB" w={5} r={16} />
      <Box x0={-w / 2 - 14} y0={-8} x1={w / 2 + 14} y1={10} t={t} seed={x + 5} fill={MK.ink} w={4} r={6} />
      <Roller cx={-w * 0.2} />
      <Roller cx={w * 0.2} />
      <g opacity={ramp(t, 0.6, 1)}>
        <rect x={w / 2 - 8} y={-h * 0.42} width={22} height={h * 0.2} rx={5} fill={MK.ink} />
        <T_ x={0} y={-h * 0.2} size={h * 0.15} anchor="middle" color={MK.blue}>
          {label}
        </T_>
      </g>
      {lockAt !== undefined && <Padlock x={-w / 2 - 6} y={-h * 0.62} f={f} at={at + 6} lockAt={lockAt} k={lockSize} />}
    </g>
  );
};

/** A padlock; the shackle drops shut at `lockAt`. */
const Padlock = ({x, y, f, at, lockAt, k = 1}: {x: number; y: number; f: number; at: number; lockAt: number; k?: number}) => {
  const {a, s} = pop(f, at);
  if (a <= 0.01) return null;
  const shut = ramp(f, lockAt - 2, lockAt + 3, ease.in);
  const bounce = f > lockAt + 3 ? Math.exp(-(f - lockAt - 3) / 3) * Math.sin((f - lockAt - 3) * 1.6) * 0.06 : 0;
  const lift = (1 - shut) * 30;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k * (1 + bounce)})`} opacity={Math.min(1, a * 1.5)}>
      <path d="M -30 0 L -30 -46 Q -30 -86 0 -86 Q 30 -86 30 -46 L 30 0" transform={`translate(0 ${-lift}) rotate(${(1 - shut) * -28} -30 0)`} fill="none" stroke={MK.ink} strokeWidth={12} strokeLinecap="round" />
      <rect x={-46} y={-14} width={92} height={78} rx={14} fill={MK.yellow} stroke={MK.ink} strokeWidth={5} />
      <circle cx={0} cy={18} r={9} fill={MK.ink} />
      <rect x={-3.5} y={20} width={7} height={22} rx={3} fill={MK.ink} />
    </g>
  );
};

/** An arrow along a straight line, drawn on (t), with a head. */
const Arrow = ({x0, y0, x1, y1, t, color = MK.blue, w = 9, seed = 1}: {x0: number; y0: number; x1: number; y1: number; t: number; color?: string; w?: number; seed?: number}) => {
  if (t <= 0.001) return null;
  const xe = mix(x0, x1, t);
  const ye = mix(y0, y1, t);
  const ang = Math.atan2(y1 - y0, x1 - x0);
  const hl = 26;
  const h1: [number, number] = [xe - hl * Math.cos(ang - 0.5), ye - hl * Math.sin(ang - 0.5)];
  const h2: [number, number] = [xe - hl * Math.cos(ang + 0.5), ye - hl * Math.sin(ang + 0.5)];
  return (
    <g>
      <Mk d={roughLine([x0, y0], [xe, ye], seed, 1.6, 6)} t={1} color={color} w={w} />
      <Mk d={`M ${h1[0]} ${h1[1]} L ${xe} ${ye} L ${h2[0]} ${h2[1]}`} t={1} color={color} w={w} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// World layout

// HOOK
const HB = {x: 540, y: 940, w: 820, h: 340};
const FOLK_X = [200, 370, 540, 710, 880];
const FOLK_Y = 1400;

// CHART (real yearly inflation)
const BASE = 1240;
const K = 1.5; // px per percentage point
const B66 = 1660;
const B26 = 1960;
const BARW = 180;
const PRESS1 = {x: 1340, y: BASE};

// KAMPUNG (ilustrasi)
const PK = {x: 1070, y: 2720};
const FOLKS_K = [1250, 1380, 1510];
const PILE0 = {x: 1390, y: 2720};
const PILES = Array.from({length: 10}, (_, k) => ({x: 1215 + (k % 5) * 82, y: k < 5 ? 2700 : 2775}));
const WAR = {x0: 1670, x1: 2270, awn: 2150, cnt: 2440};
const SACKS = [...[1730, 1850, 1970, 2090, 2210].map((x) => ({x, y: 2690})), ...[1670, 1790, 1910, 2030, 2150].map((x) => ({x: x + 30, y: 2770}))];
const TAG = {x: 2330, y: 2350};
const PLANT = {x: 2580, y: 2770};
const CAL = {x: 2580, y: 2490};

// RACE (rule)
const RACE = {x0: 2920, uang: 3560, barang: 3110, y1: 2520, y2: 2760};

// BITCOIN press + display
const PB = {x: 850, y: 4140, w: 300, h: 260};
const DISP = {x0: 1100, x1: 1600, y: 3880};

// BTC chart (real daily candles)
type Candle = {t: string; o: number; h: number; l: number; c: number};
const CS = data.candles as Candle[];
const CX0 = 1800;
const DXB = 64;
const BODYB = 40;
const bx = (i: number) => CX0 + i * DXB;
const by = (p: number) => 3600 + (65000 - p) * 0.03;
const I2 = CS.findIndex((c) => c.t === '2 Des');
const I5 = CS.findIndex((c) => c.t === '5 Des');
const CHART_AXIS = by(40000) + 20;

// CARDS
const CARD_Y0 = 4780;
const CARD_Y1 = 5200;
const CARD_BTC = 640;
const CARD_DOGE = 1080;
const CARD_W = 420;
const RACE2 = {x0: 660, koin: 1380, pembeli: 960, y1: 5340, y2: 5460};

// ---------------------------------------------------------------------------------------------------------------
// Camera: sequential moves, each from where the last left off; x, y = world look point, s = zoom, r = roll (deg),
// tx = perspective tilt of the sheet (deg).

type Cam = {x: number; y: number; s: number; r: number; tx: number};
type Move = Partial<Cam> & {a: number; b: number; e?: (t: number) => number};
const START: Cam = {x: 540, y: 1000, s: 1.06, r: -3.5, tx: 14};
const LOOK_Y = 1050;
const MOVES: Move[] = [
  // Hook: settle from a tilted desk view onto the note; slow push; pull back as the five people appear.
  {a: 0, b: 40, x: 540, y: 1000, s: 1.12, r: -1.2, tx: 5, e: ease.inOut},
  {a: 40, b: T.semua - 4, s: 1.16, r: -0.6, e: lin},
  {a: T.semua - 4, b: T.semua + 12, y: 1060, s: 1.0, r: 0.4, tx: 4, e: ease.out},
  {a: T.semua + 12, b: T.snap - 6, x: 560, s: 1.02, e: lin},
  // Snap: whip right to the real inflation chart; follow the 1966 tower up.
  {a: T.snap - 6, b: T.snap + 8, x: 1650, y: 1040, s: 1.05, r: 1.6, tx: 6},
  {a: T.snap + 8, b: T.harga0 - 4, x: 1640, s: 1.08, r: 0.8, e: lin},
  {a: T.harga0 - 4, b: T.persen0 - 10, x: 1650, y: 830, s: 0.72, r: -0.6, tx: 9, e: ease.inOut},
  {a: T.persen0 - 10, b: T.kampung - 5, x: 1655, s: 0.71, r: -1, e: lin},
  // Kampung: whip down; push to the tag; pan to the money and the press; back to the sacks; into the tag.
  {a: T.kampung - 5, b: T.kampung + 8, x: 1746, y: 2480, s: 0.84, r: 1.2, tx: 8},
  {a: T.kampung + 8, b: T.sejuta - 6, x: 1760, s: 0.87, r: 0.6, e: lin},
  {a: T.sejuta - 6, b: T.sejuta + 8, x: 2085, y: 2480, s: 1.0, r: -0.8, e: ease.out},
  {a: T.print - 4, b: T.print + 10, x: 1290, y: 2560, s: 1.1, r: 0.8, e: ease.inOut},
  {a: T.print + 10, b: T.tetap - 6, x: 1280, s: 1.12, e: lin},
  {a: T.tetap - 6, b: T.tetap + 6, x: 2060, y: 2480, s: 1.0, r: -0.4, e: ease.inOut},
  {a: T.sepuluh3 - 4, b: T.juta1 + 4, x: 2150, y: 2536, s: 1.05, r: -1.5, tx: 5, e: ease.out},
  // Rule: whip back to the press under the moon; across to the rice plant; down to the race.
  {a: T.rule - 6, b: T.rule + 10, x: 1180, y: 2500, s: 1.0, r: 1, tx: 6, e: ease.inOut},
  {a: T.rule + 10, b: T.padi - 6, x: 1160, s: 1.03, e: lin},
  {a: T.padi - 6, b: T.padi + 8, x: 2300, y: 2560, s: 1.0, r: -1, e: ease.inOut},
  {a: T.padi + 8, b: T.harga1 - 6, x: 2320, s: 1.03, e: lin},
  {a: T.harga1 - 6, b: T.harga1 + 8, x: 3305, y: 2648, s: 1.12, r: 0, tx: 7, e: ease.inOut},
  {a: T.harga1 + 8, b: T.crypto - 6, x: 3305, s: 1.14, e: lin},
  // Crypto: whip to Bitcoin's press; push to the supply bar.
  {a: T.crypto - 6, b: T.crypto + 10, x: 1133, y: 4366, s: 0.9, r: 1.4, tx: 8},
  {a: T.crypto + 10, b: T.maksimal - 4, x: 1150, s: 0.92, r: 0.6, e: lin},
  {a: T.maksimal - 4, b: T.maksimal + 10, x: 1400, y: 4366, s: 1.2, r: -0.6, e: ease.out},
  {a: T.maksimal + 10, b: T.limit - 6, x: 1410, s: 1.22, e: lin},
  // Limit: reframe to the real candles (flat, locked); follow the drop down and in.
  {a: T.limit - 6, b: T.limit + 10, x: 2240, y: 4420, s: 0.95, r: -1, tx: 6, e: ease.inOut},
  {a: T.limit + 10, b: T.turun - 6, x: 2250, s: 0.97, e: lin},
  {a: T.turun - 6, b: T.hari + 6, x: 2385, y: 4500, s: 1.15, r: -1.6, tx: 8, e: ease.inOut},
  // Payoff: whip down to the two cards; ease down as the race draws; slow final push.
  {a: T.payoff - 6, b: T.payoff + 10, x: 1070, y: 5470, s: 0.98, r: 1, tx: 6},
  {a: T.payoff + 10, b: T.kalau1 - 6, x: 1070, y: 5480, s: 1.0, r: 0.4, e: lin},
  {a: T.kalau1 - 6, b: T.kalau1 + 12, y: 5560, s: 0.99, r: 0, e: ease.inOut},
  {a: T.kalau1 + 12, b: T.end - 2, x: 1075, y: 5575, s: 1.02, r: -0.8, tx: 7, e: ease.inOut},
];
const PUNCH: Array<[number, number]> = [
  [T.miliar + 4, 0.04], [T.persen0, 0.06], [T.sejuta + 2, 0.03], [T.juta1 + 2, 0.05], [T.bulan + 2, 0.03], [T.barangnya + 2, 0.03],
  [T.dikunci0 + 2, 0.05], [T.juta2 + 2, 0.03], [T.persen2 + 2, 0.06], [T.maksimalnya + 2, 0.03], [T.ngalah + 2, 0.04],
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
  const d = f - T.persen2;
  const shake = d >= 0 && d < 16 ? Math.exp(-d / 4.5) : 0;
  return {...c, s: c.s * (1 + k), dx: shake * 12 * Math.sin(d * 2.3), dy: shake * 8 * Math.sin(d * 2.9 + 1)};
};

// ---------------------------------------------------------------------------------------------------------------
// Areas

const Hook = ({f}: {f: number}) => {
  // the amount rolls from an ordinary note to a billion on "satu miliar"
  const g = ramp(f, T.satu0 - 16, T.miliar + 6, ease.inOut);
  const v = g >= 1 ? 1e9 : Math.round((1e5 * Math.pow(10, 4 * g)) / 1000) * 1000;
  const out = 1 - ramp(f, T.snap + 10, T.snap + 20);
  if (out <= 0.01) return null;
  return (
    <g opacity={out}>
      <Bill x={HB.x} y={HB.y} w={HB.w} h={HB.h} label={idr(v)} f={f} at={-30} seed={11} size={78} rot={-2} />
      {FOLK_X.map((x, k) => (
        <g key={k}>
          <Folk x={x} y={FOLK_Y} h={180} f={f} at={T.semua - 2 + k * 3} />
          <Bill x={x} y={FOLK_Y - 222} w={128} h={58} label="1 M" f={f} at={T.semua + 4 + k * 3} len={6} rot={-6 + k * 3} seed={20 + k} size={26} />
        </g>
      ))}
    </g>
  );
};

/** Bills streaming out of a press slot (at sx, sy) toward scattered targets, fading as they land. */
const Stream = ({f, from, to, n, sx, sy, spread, dir = 1, seed}: {f: number; from: number; to: number; n: number; sx: number; sy: number; spread: [number, number, number, number]; dir?: number; seed: number}) => (
  <>
    {Array.from({length: n}, (_, k) => {
      const st = from + ((to - from) * k) / n;
      const p = ramp(f, st, st + 16, ease.out);
      if (p <= 0.001) return null;
      const tx = spread[0] + rnd(seed + k) * (spread[1] - spread[0]);
      const ty = spread[2] + rnd(seed + 50 + k) * (spread[3] - spread[2]);
      const x = mix(sx, tx, p);
      const y = mix(sy, ty, p) - Math.sin(p * Math.PI) * 60;
      return <Bill key={k} x={x} y={y} w={110} h={50} label="" f={1} at={0} len={1} rot={dir * (p * 40 - 20 + rnd(seed + 9 + k) * 30)} seed={seed + k} o={1 - ramp(f, st + 26, st + 36)} />;
    })}
  </>
);

const Chart = ({f}: {f: number}) => {
  const show = ramp(f, T.snap - 2, T.snap + 8);
  if (show <= 0.01 || f > T.kampung + 8) return null;
  const tower = ramp(f, T.harga0, T.persen0 + 2, ease.inOut);
  const h66 = 635 * K * tower;
  const h26 = Math.max(6, 3.01 * K);
  const spin = Math.max(0, Math.min(f, T.harga0 + 12) - T.nyetak) / 18;
  return (
    <g opacity={show}>
      <Press x={PRESS1.x} y={PRESS1.y} w={220} h={190} f={f} at={T.snap} label="CETAK" spin={Math.max(0, spin)} />
      <Stream f={f} from={T.nyetak - 4} to={T.harga0} n={16} sx={PRESS1.x + 120} sy={BASE - 80} spread={[1250, 1440, 760, 980]} seed={300} />
      <Note x={1520} y={820} f={f} at={T.gila} out={T.harga0 + 4} size={40} rot={-3} color={MK.grey} weight={700}>
        defisit negara
      </Note>
      <Note x={1520} y={868} f={f} at={T.gila + 3} out={T.harga0 + 4} size={40} rot={-3} color={MK.grey} weight={700}>
        ditutup cetak uang
      </Note>
      {/* axis */}
      <Mk d={roughLine([1520, BASE], [2090, BASE], 401, 2, 10)} t={draw(f, T.snap, 12)} color={MK.ink} w={5} />
      {/* Nov 2026: a sliver */}
      <rect x={B26 - BARW / 2} y={BASE - h26} width={BARW} height={h26} rx={3} fill={MK.blue} stroke={MK.ink} strokeWidth={3} opacity={ramp(f, T.snap + 4, T.snap + 10)} />
      <Note x={B26} y={BASE - 36} f={f} at={T.snap + 6} size={52} rot={0} anchor="middle" color={MK.blue}>
        3,01%
      </Note>
      <Note x={B26} y={BASE + 62} f={f} at={T.snap + 4} size={40} rot={0} anchor="middle" color={MK.ink}>
        Nov 2026
      </Note>
      <Note x={B26} y={BASE + 108} f={f} at={T.snap + 8} size={30} rot={-2} anchor="middle" color={MK.grey} weight={700}>
        BPS
      </Note>
      <Note x={B26} y={BASE - 200} f={f} at={T.snap + 10} size={38} rot={-2} anchor="middle" color={MK.grey} weight={700}>
        harga naik
      </Note>
      <Note x={B26} y={BASE - 156} f={f} at={T.snap + 12} size={38} rot={-2} anchor="middle" color={MK.grey} weight={700}>
        setahun
      </Note>
      {/* 1966: the tower */}
      <Note x={B66} y={BASE + 62} f={f} at={T.tahun} size={40} rot={0} anchor="middle" color={MK.ink}>
        1966
      </Note>
      <Note x={B66} y={BASE + 108} f={f} at={T.tahun + 4} size={30} rot={-2} anchor="middle" color={MK.grey} weight={700}>
        Jurnal UGM
      </Note>
      {h66 > 0.5 && <rect x={B66 - BARW / 2} y={BASE - h66} width={BARW} height={h66} rx={5} fill={MK.red} stroke={MK.ink} strokeWidth={5} />}
      {tower > 0.01 && (
        <T_ x={B66} y={BASE - h66 - 30} size={96} anchor="middle" color={MK.red} family={fonts.heading}>
          {`${Math.round(635 * tower)}%`}
        </T_>
      )}
      <Mk d={handCircle([B66, BASE - 635 * K - 62], 150, 72, 411)} t={draw(f, T.persen0e - 2, 10)} color={MK.red} w={8} />
    </g>
  );
};

const Kampung = ({f}: {f: number}) => {
  if (f < T.kampung - 12 || f > T.crypto + 20) return null;
  const awnT = draw(f, T.kampung - 4, 14);
  const printed = ramp(f, T.kali - 6, T.kali + 14);
  const spin = Math.max(0, Math.min(f, T.juta1) - (T.print - 2)) / 12 + Math.max(0, Math.min(f, T.padi) - T.rule) / 6;
  const priceG = ramp(f, T.sepuluh3 - 4, T.juta1 + 4, ease.inOut);
  const price = Math.round(mix(1, 10, priceG));
  const sw = Math.sin((f - T.sepuluh3) * 0.5) * 6 * Math.exp(-Math.max(0, f - T.sepuluh3) / 14) * (f > T.sepuluh3 ? 1 : 0);
  const sackCheck = draw(f, T.tetap - 2, 10);
  return (
    <g>
      {/* the press (it prints ×10 on "dicetak") and the moon (semalam) */}
      <Press x={PK.x} y={PK.y} w={200} h={170} f={f} at={T.print - 10} label="CETAK" spin={spin} />
      <Note x={PK.x} y={2800} f={f} at={T.print} size={34} rot={-3} anchor="middle" color={MK.red} weight={700}>
        ilustrasi
      </Note>
      <Stream f={f} from={T.print - 2} to={T.kali + 8} n={10} sx={PK.x + 110} sy={PK.y - 70} spread={[1220, 1540, 2590, 2700]} seed={500} />
      <Stream f={f} from={T.rule} to={T.semalam + 14} n={10} sx={PK.x + 110} sy={PK.y - 70} spread={[1180, 1400, 2380, 2540]} seed={560} />
      <g opacity={ramp(f, T.semalam - 6, T.semalam + 4)}>
        <path d="M 1040 2358 A 62 62 0 1 0 1040 2482 A 48 55 0 1 1 1040 2358 Z" fill={MK.yellow} stroke={MK.ink} strokeWidth={4.5} transform="rotate(-20 1040 2420)" />
        <Note x={1100} y={2440} f={f} at={T.semalam} size={46} rot={-4} color={MK.ink}>
          semalam
        </Note>
      </g>
      {/* people of the kampung */}
      {FOLKS_K.map((x, k) => (
        <Folk key={k} x={x} y={2600} h={150} f={f} at={T.kampung + 22 + k * 4} hold={T.kali + 4 + k * 3} />
      ))}
      {/* the money: one pile → ten piles */}
      {printed < 1 &&
        Array.from({length: 5}, (_, k) => <Bill key={k} x={PILE0.x} y={PILE0.y - 36 - k * 14} w={170} h={70} label="" f={f} at={T.uangnya0 + k * 1.5} len={5} seed={600 + k} o={1 - printed} />)}
      {PILES.map((p, k) =>
        Array.from({length: 4}, (_, j) => <Bill key={`${k}-${j}`} x={p.x} y={p.y - 30 - j * 12} w={130} h={56} label="" f={f} at={T.kali - 4 + k * 1.6 + j * 0.6} len={4} seed={700 + k * 7 + j} />),
      )}
      <Note x={PILE0.x} y={2850} f={f} at={T.juta0 - 2} out={T.kali} size={50} rot={-3} anchor="middle" color={MK.greenInk}>
        Rp10 jt
      </Note>
      <Note x={PILE0.x} y={2862} f={f} at={T.kali + 2} size={56} rot={-3} anchor="middle" color={MK.greenInk}>
        Rp100 jt
      </Note>
      {/* over the stall's sign while the stall is framed (the press has its own label, the tag takes over later) */}
      <Note x={2110} y={2030} f={f} at={T.kampung + 8} out={T.print - 6} size={32} rot={-5} color={MK.red} weight={700}>
        ilustrasi
      </Note>
      <Note x={2110} y={2030} f={f} at={T.tetap - 2} out={T.sepuluh3} size={32} rot={-5} color={MK.red} weight={700}>
        ilustrasi
      </Note>
      {/* the stall */}
      <g opacity={awnT > 0 ? 1 : 0}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => {
          const x0 = WAR.x0 + k * 60;
          return <rect key={k} x={x0} y={WAR.awn} width={60} height={70} fill={k % 2 ? '#FFFFFF' : '#CFE2FF'} opacity={ramp(awnT, (k / 10) * 0.8, (k / 10) * 0.8 + 0.2)} />;
        })}
        <Mk d={roughRect(WAR.x0, WAR.awn, WAR.x1, WAR.awn + 70, 801, 6)} t={awnT} color={MK.ink} w={5} />
        <Mk d={smooth(Array.from({length: 11}, (_, k) => [WAR.x0 + k * 60, WAR.awn + 70 + (k % 2 ? 22 : 0)] as [number, number]))} t={awnT} color={MK.ink} w={4} />
        <Mk d={roughLine([WAR.x0 + 30, WAR.awn + 80], [WAR.x0 + 30, WAR.cnt], 803, 1.5, 4)} t={draw(f, T.kampung + 2, 10)} color={MK.ink} w={6} />
        <Mk d={roughLine([WAR.x1 - 30, WAR.awn + 80], [WAR.x1 - 30, WAR.cnt], 804, 1.5, 4)} t={draw(f, T.kampung + 4, 10)} color={MK.ink} w={6} />
        <Box x0={WAR.x0 - 10} y0={WAR.cnt} x1={WAR.x1 + 10} y1={WAR.cnt + 120} t={draw(f, T.kampung + 4, 12)} seed={805} fill="#FFF4C2" />
        <Box x0={1820} y0={2050} x1={2120} y1={2140} t={draw(f, T.kampung, 10)} seed={806} fill="#FFFFFF" />
        <T_ x={1970} y={2114} size={60} anchor="middle" o={ramp(f, T.kampung + 4, T.kampung + 10)}>
          BERAS
        </T_>
      </g>
      {SACKS.map((s, k) => (
        <Sack key={k} x={s.x} y={s.y} f={f} at={T.sepuluh0 - 2 + k * 1.6} />
      ))}
      <Note x={1950} y={2840} f={f} at={T.karung + 4} size={48} rot={-2} anchor="middle" color={MK.ink}>
        10 karung
      </Note>
      <Mk d={handCircle([1950, 2700], 330, 120, 811)} t={sackCheck} color={MK.blue} w={7} />
      <Note x={2250} y={2845} f={f} at={T.tetap + 2} size={44} rot={-4} color={MK.blue}>
        tetap ✓
      </Note>
      {/* the price tag */}
      <PriceTag f={f} at={T.sejuta - 4} value={price} swing={sw} />
      <Note x={TAG.x} y={2490} f={f} at={T.sepuluh3 + 6} size={30} rot={-3} anchor="middle" color={MK.red} weight={700}>
        ilustrasi
      </Note>
      {/* 4 bulan: the rice plant and its calendar */}
      <Plant f={f} />
    </g>
  );
};

const PriceTag = ({f, at, value, swing}: {f: number; at: number; value: number; swing: number}) => {
  const {a, s} = pop(f, at, 10);
  if (a <= 0.01) return null;
  const hot = value > 1;
  return (
    <g opacity={Math.min(1, a * 1.5)}>
      <line x1={TAG.x - 20} y1={WAR.awn + 70} x2={TAG.x - 40} y2={TAG.y - 56} stroke={MK.ink} strokeWidth={3} />
      <g transform={`translate(${TAG.x} ${TAG.y}) rotate(${-6 + swing}) scale(${s})`}>
        <path d="M -110 -58 L 100 -58 Q 112 -58 112 -46 L 112 46 Q 112 58 100 58 L -110 58 L -138 0 Z" fill={hot ? '#FFE3E6' : '#FFFFFF'} stroke={MK.ink} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={-108} cy={0} r={9} fill={MK.paper} stroke={MK.ink} strokeWidth={4} />
        <T_ x={4} y={10} size={64} anchor="middle" color={hot ? MK.red : MK.ink}>
          {`Rp${value} jt`}
        </T_>
        <T_ x={4} y={46} size={26} anchor="middle" color={MK.grey} weight={700}>
          sekarung
        </T_>
      </g>
    </g>
  );
};

const Plant = ({f}: {f: number}) => {
  const a = ramp(f, T.padi - 8, T.padi);
  if (a <= 0.01) return null;
  const g = ramp(f, T.padi - 2, T.bulan + 12, ease.inOut);
  const stalks = [-40, -20, 0, 20, 40];
  return (
    <g opacity={a}>
      <Mk d={roughLine([PLANT.x - 110, PLANT.y], [PLANT.x + 110, PLANT.y], 901, 1.5, 4)} t={1} color="#8B6B3E" w={7} />
      {stalks.map((dx, k) => {
        const h = (150 + (k % 2) * 30) * g;
        const tip: [number, number] = [PLANT.x + dx * 1.8, PLANT.y - h];
        return (
          <g key={k}>
            <path d={`M ${PLANT.x + dx * 0.4} ${PLANT.y} Q ${PLANT.x + dx} ${PLANT.y - h * 0.6} ${tip[0]} ${tip[1]}`} fill="none" stroke={MK.greenInk} strokeWidth={6} strokeLinecap="round" />
            {g > 0.75 && <ellipse cx={tip[0] + dx * 0.25} cy={tip[1] + 22} rx={9} ry={24} fill={MK.yellow} stroke="#9A7A2A" strokeWidth={3} opacity={ramp(g, 0.75, 1)} transform={`rotate(${dx * 0.6} ${tip[0]} ${tip[1] + 22})`} />}
          </g>
        );
      })}
      {[0, 1, 2, 3].map((k) => {
        const x = CAL.x - 120 + k * 62;
        const tick = draw(f, T.empat - 6 + k * 5, 5);
        return (
          <g key={k}>
            <rect x={x} y={CAL.y - 25} width={52} height={50} rx={8} fill="#FFFFFF" stroke={MK.ink} strokeWidth={4} />
            <Mk d={smooth([[x + 10, CAL.y], [x + 22, CAL.y + 14], [x + 44, CAL.y - 16]])} t={tick} color={MK.blue} w={7} />
          </g>
        );
      })}
      <Note x={CAL.x} y={CAL.y - 50} f={f} at={T.empat} size={46} rot={-3} anchor="middle" color={MK.ink}>
        4 bulan
      </Note>
    </g>
  );
};

type Icon = (x: number, y: number, k: number) => ReactNode;
/** Two arrows racing from x0: the fast one reaches a, the slow one b; icons ride the arrow heads; the gap is marked. */
const Race = ({f, x0, a, b, ya, yb, la, lb, at, slow, gapNote, gapColor, seed, k = 1, iconA, iconB}: {f: number; x0: number; a: number; b: number; ya: number; yb: number; la: string; lb: string; at: number; slow: number; gapNote: string; gapColor: string; seed: number; k?: number; iconA?: Icon; iconB?: Icon}) => {
  const ta = ramp(f, at, at + 14, ease.out);
  const tb = ramp(f, at + 2, slow, ease.inOut);
  if (ta <= 0.001) return null;
  const gap0 = b + 100 * k;
  return (
    <g>
      <Note x={x0} y={ya - 48 * k} f={f} at={at - 2} size={44 * k} rot={0} color={MK.blue}>
        {la}
      </Note>
      <Arrow x0={x0} y0={ya} x1={a} y1={ya} t={ta} color={MK.blue} w={10 * k} seed={seed} />
      {iconA && <g opacity={ramp(ta, 0, 0.2)}>{iconA(mix(x0, a, ta) + 52 * k, ya, k)}</g>}
      <Note x={x0} y={yb - 48 * k} f={f} at={at} size={44 * k} rot={0} color={MK.ink}>
        {lb}
      </Note>
      <Arrow x0={x0} y0={yb} x1={b} y1={yb} t={tb} color={MK.ink} w={10 * k} seed={seed + 3} />
      {iconB && tb > 0.02 && <g opacity={ramp(tb, 0, 0.2)}>{iconB(mix(x0, b, tb) + 52 * k, yb, k)}</g>}
      <Highlighter x0={gap0} x1={a} y0={yb - 22 * k} y1={yb + 22 * k} t={ramp(f, slow, slow + 10)} seed={seed + 5} color={gapColor === MK.red ? '#FFB3BC' : MK.yellow} />
      <Note x={(a + gap0) / 2} y={yb + 76 * k} f={f} at={slow + 4} size={50 * k} rot={-3} anchor="middle" color={gapColor}>
        {gapNote}
      </Note>
    </g>
  );
};
const MoneyIcon: Icon = (x, y, k) => (
  <g>
    <Bill x={x} y={y - 4 * k} w={96 * k} h={44 * k} label="" f={1} at={0} len={1} rot={-4} seed={41} />
    <Bill x={x + 6 * k} y={y - 18 * k} w={96 * k} h={44 * k} label="" f={1} at={0} len={1} rot={5} seed={42} />
  </g>
);
const SackIcon: Icon = (x, y, k) => <Sack x={x} y={y + 44 * k} w={78 * k} h={84 * k} f={100} at={0} />;
const CoinIcon: Icon = (x, y, k) => (
  <g>
    <circle cx={x} cy={y} r={30 * k} fill={MK.yellow} stroke={MK.ink} strokeWidth={4} />
    <circle cx={x} cy={y} r={19 * k} fill="none" stroke="#9A7A2A" strokeWidth={3} />
  </g>
);
const FolkIcon: Icon = (x, y, k) => <Folk x={x} y={y + 44 * k} h={88 * k} f={100} at={0} />;

const Bitcoin = ({f}: {f: number}) => {
  if (f < T.crypto - 12 || f > T.payoff + 1) return null;
  const fill = draw(f, T.maksimal + 2, 16);
  const pct = data.btc.circ / data.btc.max;
  return (
    <g>
      <Press x={PB.x} y={PB.y} w={PB.w} h={PB.h} f={f} at={T.crypto - 4} label="BITCOIN" spin={Math.max(0, Math.min(f, T.dikunci0) - T.crypto) / 30} lockAt={T.dikunci0} lockSize={1.25} />
      {/* one coin drips out: less than 1% a year */}
      {(() => {
        const p = ramp(f, T.kurang, T.kurang + 22, ease.in);
        if (p <= 0.001) return null;
        return (
          <g transform={`translate(${PB.x + PB.w / 2 + 40} ${PB.y - 90 + p * 70})`} opacity={1 - ramp(f, T.setahun + 20, T.setahun + 30)}>
            <circle r={26} fill={MK.yellow} stroke={MK.ink} strokeWidth={4} />
            <T_ x={0} y={10} size={28} anchor="middle">₿</T_>
          </g>
        );
      })()}
      <Box x0={DISP.x0 - 30} y0={3730} x1={DISP.x1 + 30} y1={4010} t={draw(f, T.crypto + 2, 12)} seed={1001} fill="#FFFFFF" />
      <T_ x={DISP.x0} y={3790} size={34} color={MK.grey} weight={700} o={ramp(f, T.crypto + 8, T.crypto + 14)}>
        beredar
      </T_>
      <T_ x={DISP.x0} y={3880} size={84} family={fonts.mono} weight={700} o={ramp(f, T.cek0, T.cek0 + 8)}>
        {idr(data.btc.circ)}
      </T_>
      <rect x={DISP.x0} y={3922} width={DISP.x1 - DISP.x0} height={44} rx={10} fill="#EEF3FA" stroke={MK.ink} strokeWidth={4} opacity={ramp(f, T.cek0, T.cek0 + 8)} />
      <rect x={DISP.x0 + 4} y={3926} width={(DISP.x1 - DISP.x0 - 8) * pct * fill} height={36} rx={8} fill={MK.blue} />
      <Mk d={roughLine([DISP.x1, 3900], [DISP.x1, 3990], 1003, 1, 2)} t={draw(f, T.maksimal, 6)} color={MK.red} w={7} />
      <Note x={DISP.x1} y={3796} f={f} at={T.juta2 - 4} size={38} rot={-2} anchor="end" color={MK.red}>
        maks 21 juta
      </Note>
      <Note x={DISP.x0 - 10} y={4100} f={f} at={T.kurang} size={50} rot={-3} color={MK.blue}>
        +0,8% setahun
      </Note>
      <Note x={DISP.x0 - 6} y={4152} f={f} at={T.kurang + 6} size={32} rot={-2} color={MK.grey} weight={700}>
        ≈450 BTC sehari
      </Note>
      <Note x={DISP.x0 - 6} y={4202} f={f} at={T.crypto + 12} size={30} rot={-2} color={MK.grey} weight={700}>
        CoinGecko, 6 Des 2026
      </Note>
    </g>
  );
};

const BtcChart = ({f}: {f: number}) => {
  if (f < T.limit - 14 || f > T.payoff + 12) return null;
  const drop = [T.turun - 2, T.persen2 - 4, T.hari - 4];
  const t2 = draw(f, T.persen2 + 4, 10);
  return (
    <g>
      <g opacity={1 - ramp(f, T.turun - 8, T.turun)}>
        <Padlock x={CX0 + 40} y={3540} f={f} at={T.limit - 2} lockAt={T.limit - 2} k={0.7} />
        <Note x={CX0 + 90} y={3534} f={f} at={T.limit + 2} size={40} rot={-2} color={MK.ink}>
          jumlahnya tetap dikunci
        </Note>
      </g>
      <Mk d={roughLine([CX0 - 40, CHART_AXIS], [bx(CS.length - 1) + 50, CHART_AXIS], 1101, 2, 10)} t={draw(f, T.limit - 6, 12)} color={MK.ink} w={4} o={0.5} />
      {CS.map((c, i) => {
        const at = i < I2 + 1 ? T.limit - 8 + i * 1.4 : drop[i - I2 - 1];
        const g = ramp(f, at, at + (i > I2 ? 10 : 5), i > I2 ? ease.in : ease.out);
        if (g <= 0.001) return null;
        const cc = {o: c.o, h: mix(c.o, c.h, g), l: mix(c.o, c.l, g), c: mix(c.o, c.c, g)};
        const x = bx(i);
        const top = by(Math.max(cc.o, cc.c));
        const bot = by(Math.min(cc.o, cc.c));
        return (
          <g key={i}>
            <line x1={x} y1={by(cc.h)} x2={x} y2={by(cc.l)} stroke={MK.ink} strokeWidth={4.5} strokeLinecap="round" />
            <rect x={x - BODYB / 2} y={top} width={BODYB} height={Math.max(5, bot - top)} rx={6} fill={c.c >= c.o ? MK.green : MK.red} stroke={MK.ink} strokeWidth={3.5} />
          </g>
        );
      })}
      {CS.map((c, i) =>
        [0, 4, 8, I2, I5].includes(i) ? (
          <text key={i} x={bx(i)} y={CHART_AXIS + 42} textAnchor="middle" fontFamily={fonts.body} fontWeight={i >= I2 ? 800 : 600} fontSize={i >= I2 ? 30 : 26} fill={i >= I2 ? MK.red : MK.grey} opacity={ramp(f, T.limit - 4, T.limit + 4)}>
            {c.t}
          </text>
        ) : null,
      )}
      <Note x={2000} y={CHART_AXIS - 25} f={f} at={T.limit + 4} size={30} rot={-2} color={MK.grey} weight={700}>
        Binance, harian
      </Note>
      {/* the 2 → 5 Dec drop */}
      <Mk d={roughLine([bx(I2) + 26, by(CS[I2].c)], [bx(I5) + 70, by(CS[I2].c)], 1111, 1, 4)} t={1} span={[bx(I2) + 26, bx(I5) + 70]} dash="12 10" color={MK.grey} w={4} o={ramp(f, T.turun, T.turun + 8)} />
      <Note x={bx(I5) + 70} y={by(CS[I2].c) - 16} f={f} at={T.turun + 4} size={30} rot={0} anchor="end" color={MK.ink}>
        {idr(CS[I2].c)}
      </Note>
      <Note x={bx(I5) + 30} y={by(CS[I5].c) + 50} f={f} at={T.hari} size={30} rot={0} color={MK.ink}>
        {idr(CS[I5].c)}
      </Note>
      <Mk d={smooth([[bx(I5) + 70, by(CS[I2].c)], [bx(I5) + 84, (by(CS[I2].c) + by(CS[I5].c)) / 2], [bx(I5) + 70, by(CS[I5].c)]])} t={t2} color={MK.red} w={8} />
      <Note x={bx(I2) - 40} y={by(51000)} f={f} at={T.persen2 + 2} size={84} rot={-4} anchor="end" color={MK.red}>
        −27%
      </Note>
      <Note x={bx(I2) - 40} y={by(51000) + 60} f={f} at={T.hari} size={44} rot={-4} anchor="end" color={MK.red}>
        3 hari
      </Note>
    </g>
  );
};

const CoinCard = ({f, x, at, name, rate, circ, maxv, pct, seed}: {f: number; x: number; at: number; name: string; rate: string; circ: string; maxv: string; pct: number | null; seed: number}) => {
  const {a, s} = pop(f, at, 11);
  if (a <= 0.01) return null;
  const cx = x + CARD_W / 2;
  const cy = (CARD_Y0 + CARD_Y1) / 2;
  const hl1 = ramp(f, T.beredar - 2, T.beredar + 8);
  const hl2 = ramp(f, T.maksimalnya - 2, T.maksimalnya + 8);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s}) rotate(${seed % 2 ? 1.2 : -1.2}) translate(${-cx} ${-cy})`} opacity={Math.min(1, a * 1.5)}>
      <rect x={x} y={CARD_Y0} width={CARD_W} height={CARD_Y1 - CARD_Y0} rx={22} fill="#FFFFFF" stroke={MK.ink} strokeWidth={5} />
      <T_ x={x + 30} y={CARD_Y0 + 70} size={52}>
        {name}
      </T_>
      <T_ x={x + 30} y={CARD_Y0 + 112} size={30} color={pct === null ? MK.grey : MK.blue} weight={700}>
        {rate}
      </T_>
      <Highlighter x0={x + 18} x1={x + CARD_W - 18} y0={CARD_Y0 + 140} y1={CARD_Y0 + 238} t={hl1} seed={seed + 1} />
      <T_ x={x + 30} y={CARD_Y0 + 172} size={30} color={MK.grey} weight={700}>
        Beredar
      </T_>
      <T_ x={x + 30} y={CARD_Y0 + 226} size={52}>
        {circ}
      </T_>
      <Highlighter x0={x + 18} x1={x + CARD_W - 18} y0={CARD_Y0 + 252} y1={CARD_Y0 + 350} t={hl2} seed={seed + 2} />
      <T_ x={x + 30} y={CARD_Y0 + 284} size={30} color={MK.grey} weight={700}>
        Maksimal
      </T_>
      <T_ x={x + 30} y={CARD_Y0 + 338} size={52} color={pct === null ? MK.red : MK.ink}>
        {maxv}
      </T_>
      {pct !== null ? (
        <>
          <rect x={x + 30} y={CARD_Y0 + 366} width={CARD_W - 60} height={30} rx={8} fill="#EEF3FA" stroke={MK.ink} strokeWidth={3.5} />
          <rect x={x + 33} y={CARD_Y0 + 369} width={(CARD_W - 66) * pct * draw(f, T.maksimalnya, 12)} height={24} rx={6} fill={MK.blue} />
        </>
      ) : (
        <Arrow x0={x + 30} y0={CARD_Y0 + 381} x1={x + CARD_W + 60} y1={CARD_Y0 + 381} t={draw(f, T.maksimalnya + 2, 14)} color={MK.red} w={7} seed={seed + 3} />
      )}
    </g>
  );
};

const Cards = ({f}: {f: number}) => {
  if (f < T.payoff - 8) return null;
  return (
    <g>
      <CoinCard f={f} x={CARD_BTC} at={T.payoff + 2} name="Bitcoin" rate="+0,8% setahun" circ="20,12 juta" maxv="21 juta" pct={data.btc.circ / data.btc.max} seed={1201} />
      <CoinCard f={f} x={CARD_DOGE} at={T.payoff + 6} name="Dogecoin" rate="+3,3% setahun" circ="157 miliar" maxv="tidak ada" pct={null} seed={1210} />
      <Mk d={handCircle([CARD_DOGE + 160, CARD_Y0 + 321], 152, 31, 1221)} t={draw(f, T.maksimalnya + 6, 10)} color={MK.red} w={6} />
      <Note x={(CARD_BTC + CARD_DOGE + CARD_W) / 2} y={CARD_Y1 + 52} f={f} at={T.payoff + 10} size={30} rot={-1} anchor="middle" color={MK.grey} weight={700}>
        CoinGecko, 6 Des 2026
      </Note>
      <Race f={f} x0={RACE2.x0} a={RACE2.koin} b={RACE2.pembeli} ya={RACE2.y1} yb={RACE2.y2} la="koin" lb="pembeli" at={T.koinnya - 2} slow={T.pembelinya + 6} gapNote="harga ngalah ↓" gapColor={MK.red} seed={1301} iconA={CoinIcon} iconB={FolkIcon} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The sheet under the camera (perspective tilt, roll, motion blur from camera velocity).

const Sheet = ({f, cf = f}: {f: number; cf?: number}) => {
  const c = camAt(cf);
  const prev = camBase(cf - 1);
  const next = camBase(cf + 1);
  const vx = ((next.x - prev.x) / 2) * c.s;
  const vy = ((next.y - prev.y) / 2) * c.s;
  const vs = (Math.abs(next.s - prev.s) / 2 / c.s) * 600;
  const vr = Math.abs(next.r - prev.r) * 12;
  const bxl = Math.min(36, Math.abs(vx) * 0.3 + vs * 0.25 + vr);
  const byl = Math.min(36, Math.abs(vy) * 0.3 + vs * 0.25 + vr);
  const blur = bxl > 0.6 || byl > 0.6;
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
            <feGaussianBlur stdDeviation={`${bxl.toFixed(2)} ${byl.toFixed(2)}`} />
          </filter>
        </defs>
        <g filter={blur ? 'url(#mb)' : undefined}>
          <g transform={`translate(${(540 + c.dx).toFixed(2)} ${(LOOK_Y + c.dy).toFixed(2)}) rotate(${c.r.toFixed(3)}) scale(${c.s.toFixed(4)}) translate(${(-c.x).toFixed(2)} ${(-c.y).toFixed(2)})`}>
            <rect x={c.x - half * 1.6} y={c.y - half * 2.4} width={half * 3.2} height={half * 4.8} fill="url(#grid)" />
            <Hook f={f} />
            <Chart f={f} />
            <Kampung f={f} />
            {f > T.harga1 - 10 && f < T.payoff && <Race f={f} x0={RACE.x0} a={RACE.uang} b={RACE.barang} ya={RACE.y1} yb={RACE.y2} la="uang" lb="barang" at={T.harga1 + 2} slow={T.barangnya} gapNote="harga naik ↑" gapColor={MK.red} seed={951} k={1.25} iconA={MoneyIcon} iconB={SackIcon} />}
            <g transform="translate(0 400)">
              <Bitcoin f={f} />
              <BtcChart f={f} />
              <Cards f={f} />
            </g>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Screen space: titles (land and hold) and captions.

export const Hl = ({children, color = MK.yellow}: {children: ReactNode; color?: string}) => (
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
      {sub && (subAt === undefined || f >= subAt) && <div style={{fontSize: 38, color: MK.grey, marginTop: 12, letterSpacing: '-0.01em', fontWeight: 700, lineHeight: 1.2, ...enterStyle(subKind, st)}}>{sub}</div>}
    </div>
  );
};
/** The hook title is fully readable on frame 0 and settles a few pixels. */
const HookTitle = ({f}: {f: number}) => {
  if (f >= T.snap + 2) return null;
  const settle = 1 - ramp(f, 0, 10);
  const out = ramp(f, T.snap - 4, T.snap + 2, ease.in);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 300, fontFamily: fonts.heading, fontWeight: 800, color: MK.ink, letterSpacing: '-0.025em', opacity: 1 - out, transform: `translateY(${settle * 18 - out * 60}px)`}}>
      <div style={{fontSize: 92, lineHeight: 1.02}}>
        Rupiah <Hl>1 miliar</Hl>
        <br />
        per orang?
      </div>
    </div>
  );
};

/** Cover title: the hook's question, over the answer (the 1966 tower beside today's sliver). */
const CoverTitle = () => (
  <div style={{position: 'absolute', left: 90, right: 90, top: 368, fontFamily: fonts.heading, fontWeight: 800, color: MK.ink, letterSpacing: '-0.025em', fontSize: 88, lineHeight: 1.04}}>
    Cetak <Hl>1 miliar</Hl>
    <br />
    per orang<span style={{color: MK.blue}}>?</span>
  </div>
);

export const Film = ({frame, cover = false}: {frame?: number; cover?: boolean}) => {
  const now = useCurrentFrame();
  const f = frame ?? now;
  if (cover)
    return (
      <AbsoluteFill style={{background: MK.paper, overflow: 'hidden'}}>
        <Sheet f={f} />
        <CoverTitle />
        <div style={{position: 'absolute', left: 90, top: 262, padding: '12px 16px', borderRadius: 12, background: 'rgba(5,11,24,0.92)', lineHeight: 0}}>
          <BrandLogo width={190} style={{opacity: 1}} />
        </div>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{background: MK.paper, overflow: 'hidden'}}>
      <Sheet f={f} />
      <HookTitle f={f} />
      <Title f={f} from={T.snap + 2} to={T.kampung - 7} kind="cut" sub={<>Harga naik <span style={{color: MK.red}}>635%</span> setahun</>} subAt={T.persen0}>
        Indonesia, <Hl>1966</Hl>
      </Title>
      <Title f={f} from={T.sepuluh0 - 2} to={T.print - 9} kind="scale" sub={<>Sekarung <span style={{color: MK.greenInk}}>Rp1 juta</span></>} subAt={T.sejuta}>
        <Hl>10 karung</Hl>
        {f >= T.juta0 - 2 && (
          <>
            , uang <span style={{color: MK.greenInk}}>Rp10 juta</span>
          </>
        )}
      </Title>
      <Title f={f} from={T.print} to={T.rule - 9} kind="wipe">
        Uang <span style={{color: MK.blue}}>10×</span>, beras tetap
      </Title>
      <Title f={f} from={T.rule + 2} to={T.harga1 - 9} kind="blur">
        Semalam vs <Hl>4 bulan</Hl>
      </Title>
      <Title f={f} from={T.harga1 - 2} to={T.crypto - 9} kind="scale" sub={<>= harga <span style={{color: MK.red}}>naik</span></>} subAt={T.barangnya}>
        Uang lebih cepat dari barang
      </Title>
      <Title f={f} from={T.crypto + 2} to={T.limit - 9} kind="wipe" sub="Nambah kurang dari 1% setahun" subAt={T.kurang}>
        Bitcoin: mesin cetak <Hl>dikunci</Hl>
      </Title>
      <Title f={f} from={T.limit + 2} to={T.payoff - 9} kind="cut">
        Dikunci ≠ <span style={{color: MK.red}}>naik terus</span>
      </Title>
      <Title f={f} from={T.payoff + 2} to={T.end + 200} kind="blur" sub="Nambah lebih cepat dari pembeli? Harga ngalah." subAt={T.kalau1}>
        Cek: <Hl>beredar</Hl> vs <Hl>maksimal</Hl>
      </Title>
      <CaptionBox f={f} captions={cap} scaleWords />
    </AbsoluteFill>
  );
};

