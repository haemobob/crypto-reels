/**
 * monte-carlo drawings. Two looks share the analogy format's flat fills and one thin light outline that keeps its width
 * at any zoom:
 * - the 1913 casino seen from above: a single-zero wheel (the real European pocket order), blue baize under a lamp, a
 *   French layout's red ◆ / black ◆ fields, chips, a croupier's rake, the players' heads, a paper result strip;
 * - the casino's front at night (a generic Belle Époque front with two towers, not a likeness of any logo or sign);
 * plus the chart pieces the felt turns into: candles, a grid.
 */
import type {ReactNode} from 'react';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {clamp01, lerpColor, LINE, mix, mixP, type P, rnd, SW} from '../genggam-rugi/art';

export {clamp01, lerpColor, LINE, mix, mixP, type P, rnd, SW};
export {Txt} from '../alarm-palsu/art';

const f1 = (n: number) => n.toFixed(1);
const ol = {stroke: LINE, strokeWidth: SW, vectorEffect: 'non-scaling-stroke' as const, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export const K = {
  night0: '#050B18', night1: '#0B1730', night2: '#16294C',
  felt0: '#0A2C66', felt1: '#164C9E', feltLine: '#E8E1CB',
  rail: '#1B1512', railHi: '#3A2C22',
  wood: '#2A1D15', woodHi: '#4A3526',
  track: '#0F1626', metal: '#B9C6D8', metalD: '#6C7A8F',
  red: '#D8384A', redHi: '#FF5263', black: '#0B0E15', blackHi: '#262B36', zero: '#14A27A',
  paper: '#EFE8D6', paperD: '#CFC6AE', ink: '#0B0E15',
  chip: colors.blue, chipEdge: '#EAF2FF',
  floor0: '#0B1426', floor1: '#111E38',
  suit: '#121A2C', hair: '#2B211B', hat: '#2E4166', hatBand: '#8796B0',
  stone: '#1C2B47', stoneHi: '#2C4068', stoneD: '#121D33', lit: '#F2E2B8', litD: '#C9B489',
  palm: '#08101F',
  grid: '#1A2C4E',
  up: colors.positive, down: colors.negative,
} as const;

// ---------------------------------------------------------------------------------------------------------------
// The wheel: single zero, European order, clockwise from the zero at the top

export const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const isRed = (n: number) => REDS.has(n);
export const POCKET = 360 / 37;
const pol = (r: number, deg: number): P => [r * Math.sin((deg * Math.PI) / 180), -r * Math.cos((deg * Math.PI) / 180)];
const wedge = (r0: number, r1: number, a0: number, a1: number) => {
  const [x0, y0] = pol(r1, a0);
  const [x1, y1] = pol(r1, a1);
  const [x2, y2] = pol(r0, a1);
  const [x3, y3] = pol(r0, a0);
  return `M ${f1(x0)} ${f1(y0)} A ${r1} ${r1} 0 0 1 ${f1(x1)} ${f1(y1)} L ${f1(x2)} ${f1(y2)} A ${r0} ${r0} 0 0 0 ${f1(x3)} ${f1(y3)} Z`;
};

/**
 * The wheel at centre `p`, radius `R`, the rotor turned by `rot` degrees. `blur` (0–1) swaps the pockets for a smeared
 * ring (a time-lapse spin). `lit` (0–1 each, by pocket index) brightens pockets; `hub` replaces the turret with a label.
 */
export const Wheel = ({p, R, rot, blur = 0, lit, hub, dim = 0}: {p: P; R: number; rot: number; blur?: number; lit?: (i: number) => number; hub?: ReactNode; dim?: number}) => (
  <g transform={`translate(${f1(p[0])} ${f1(p[1])})`}>
    {/* the bowl's wooden rim and the ball track (they don't turn) */}
    <circle r={R} fill={K.wood} {...ol} />
    <circle r={R * 0.97} fill="none" stroke={K.woodHi} strokeWidth={R * 0.025} />
    <circle r={R * 0.95} fill={K.track} />
    <circle r={R * 0.95} fill="none" stroke={K.metalD} strokeWidth={2} vectorEffect="non-scaling-stroke" />
    {/* the eight diamond deflectors on the track */}
    {Array.from({length: 8}, (_, k) => {
      const a = k * 45 + 22.5;
      const [x, y] = pol(R * 0.885, a);
      return <path key={k} d="M 0 -11 L 5 0 L 0 11 L -5 0 Z" transform={`translate(${f1(x)} ${f1(y)}) rotate(${a})`} fill={K.metal} opacity={0.85} />;
    })}
    {/* the rotor */}
    <g transform={`rotate(${f1(rot)})`}>
      <circle r={R * 0.84} fill={K.wood} />
      {ORDER.map((n, i) => {
        const a0 = (i - 0.5) * POCKET;
        const a1 = (i + 0.5) * POCKET;
        const base = n === 0 ? K.zero : isRed(n) ? K.red : K.black;
        const l = lit ? lit(i) : 0;
        const c = lerpColor(lerpColor(base, n === 0 ? K.zero : isRed(n) ? K.redHi : K.blackHi, l), K.night0, dim);
        const pocket = lerpColor(c, '#000000', 0.32);
        const [tx, ty] = pol(R * 0.77, i * POCKET);
        return (
          <g key={i} opacity={1 - blur}>
            <path d={wedge(R * 0.7, R * 0.835, a0, a1)} fill={c} />
            <path d={wedge(R * 0.575, R * 0.7, a0, a1)} fill={pocket} />
            <text x={f1(tx)} y={f1(ty)} transform={`rotate(${f1(i * POCKET)} ${f1(tx)} ${f1(ty)})`} dy={R * 0.022} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={R * 0.062} fill="#F4F1E8" opacity={1 - dim * 0.7}>
              {n}
            </text>
          </g>
        );
      })}
      {/* the frets between pockets */}
      {ORDER.map((_, i) => {
        const [x0, y0] = pol(R * 0.575, (i + 0.5) * POCKET);
        const [x1, y1] = pol(R * 0.7, (i + 0.5) * POCKET);
        return <line key={i} x1={f1(x0)} y1={f1(y0)} x2={f1(x1)} y2={f1(y1)} stroke={K.metal} strokeWidth={1.6} opacity={0.8 * (1 - blur)} />;
      })}
      {/* a spin too fast to read: the pockets smear into one dark ring */}
      {blur > 0.01 && (
        <g opacity={blur}>
          <path d={`${wedge(R * 0.575, R * 0.835, 0, 180)} ${wedge(R * 0.575, R * 0.835, 180, 359.99)}`} fill="#3B1820" />
          <circle r={R * 0.7} fill="none" stroke="#5A2430" strokeWidth={R * 0.05} opacity={0.6} />
          <circle r={R * 0.79} fill="none" stroke="#7A3440" strokeWidth={R * 0.012} opacity={0.5} />
        </g>
      )}
      <circle r={R * 0.835} fill="none" stroke={K.metal} strokeWidth={1.6} opacity={0.7} />
      <circle r={R * 0.7} fill="none" stroke={K.metal} strokeWidth={1.6} opacity={0.7} />
      {/* the cone and the turret */}
      <circle r={R * 0.575} fill={K.woodHi} />
      <circle r={R * 0.5} fill={K.wood} />
      <circle r={R * 0.5} fill="none" stroke={K.woodHi} strokeWidth={R * 0.02} opacity={0.7} />
      {!hub &&
        [0, 90, 180, 270].map((a) => {
          const [x, y] = pol(R * 0.24, a);
          return (
            <g key={a}>
              <line x1={0} y1={0} x2={f1(x)} y2={f1(y)} stroke={K.metal} strokeWidth={R * 0.03} strokeLinecap="round" />
              <circle cx={f1(x)} cy={f1(y)} r={R * 0.032} fill={K.metal} />
            </g>
          );
        })}
      {!hub && <circle r={R * 0.06} fill={K.metal} />}
    </g>
    {hub}
  </g>
);

/** The ball, on the track or in a pocket. */
export const Ball = ({p, r = 9}: {p: P; r?: number}) => (
  <g transform={`translate(${f1(p[0])} ${f1(p[1])})`}>
    <circle r={r} fill="#F7F7F2" stroke="#9AA6B8" strokeWidth={1} vectorEffect="non-scaling-stroke" />
    <circle cx={-r * 0.3} cy={-r * 0.32} r={r * 0.35} fill="#FFFFFF" />
  </g>
);

// ---------------------------------------------------------------------------------------------------------------
// The table: felt, rail, layout. World coordinates.

export const WHEEL: P = [540, 1030];
export const WHEEL_R = 290;
export const TABLE = {x0: 40, y0: 650, x1: 2260, y1: 1530};
export const LAY = {x: 880, y: 735, zero: 80, cw: 100, ch: 104};
export const OUT_Y = LAY.y + 3 * LAY.ch; // the outside boxes
export const OUT_H = 130;
export const RED_FIELD: P = [LAY.x + LAY.zero + 2 * 200 + 100, OUT_Y + OUT_H / 2];
export const BLACK_FIELD: P = [LAY.x + LAY.zero + 3 * 200 + 100, OUT_Y + OUT_H / 2];

/** A diamond, the French layout's mark for rouge / noir. */
const Diamond = ({p, w, h, fill}: {p: P; w: number; h: number; fill: string}) => <path d={`M ${p[0]} ${p[1] - h} L ${p[0] + w} ${p[1]} L ${p[0]} ${p[1] + h} L ${p[0] - w} ${p[1]} Z`} fill={fill} stroke={K.feltLine} strokeWidth={2} vectorEffect="non-scaling-stroke" />;

export const Table = ({id, m = 0}: {id: string; m?: number}) => {
  const o = 1 - m;
  if (o <= 0.01) return null;
  const lineStyle = {stroke: K.feltLine, strokeWidth: 2.2, vectorEffect: 'non-scaling-stroke' as const, fill: 'none'};
  const {x, y, zero, cw, ch} = LAY;
  return (
    <g opacity={o}>
      <defs>
        <radialGradient id={`lamp${id}`} cx={WHEEL[0] + 300} cy={WHEEL[1]} r={1300} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={K.felt1} />
          <stop offset="1" stopColor={K.felt0} />
        </radialGradient>
      </defs>
      {/* the padded rail and the felt */}
      <rect x={TABLE.x0 - 46} y={TABLE.y0 - 46} width={TABLE.x1 - TABLE.x0 + 92} height={TABLE.y1 - TABLE.y0 + 92} rx={120} fill={K.rail} {...ol} />
      <rect x={TABLE.x0 - 30} y={TABLE.y0 - 30} width={TABLE.x1 - TABLE.x0 + 60} height={TABLE.y1 - TABLE.y0 + 60} rx={104} fill="none" stroke={K.railHi} strokeWidth={6} />
      <rect x={TABLE.x0} y={TABLE.y0} width={TABLE.x1 - TABLE.x0} height={TABLE.y1 - TABLE.y0} rx={80} fill={`url(#lamp${id})`} />
      {/* the layout: zero, the 12 × 3 numbers, the six outside boxes */}
      <path d={`M ${x + zero} ${y} L ${x + 20} ${y} Q ${x} ${y + 1.5 * ch} ${x + 20} ${y + 3 * ch} L ${x + zero} ${y + 3 * ch} Z`} {...lineStyle} />
      <text x={x + zero / 2 + 8} y={y + 1.5 * ch + 16} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={44} fill={K.feltLine} opacity={0.9}>
        0
      </text>
      {Array.from({length: 36}, (_, k) => {
        const col = Math.floor(k / 3);
        const row = 2 - (k % 3);
        const n = k + 1;
        const cx = x + zero + col * cw;
        const cy = y + row * ch;
        return (
          <g key={k}>
            <rect x={cx} y={cy} width={cw} height={ch} {...lineStyle} />
            <text x={cx + cw / 2} y={cy + ch / 2 + 15} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={42} fill={isRed(n) ? K.redHi : K.black} stroke={K.feltLine} strokeWidth={1} strokeOpacity={0.35} vectorEffect="non-scaling-stroke">
              {n}
            </text>
          </g>
        );
      })}
      {['MANQUE', 'PAIR', '', '', 'IMPAIR', 'PASSE'].map((t, k) => {
        const bx = x + zero + k * 200;
        return (
          <g key={k}>
            <rect x={bx} y={OUT_Y} width={200} height={OUT_H} {...lineStyle} />
            {t && (
              <text x={bx + 100} y={OUT_Y + OUT_H / 2 + 12} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={34} letterSpacing="0.06em" fill={K.feltLine} opacity={0.85}>
                {t}
              </text>
            )}
          </g>
        );
      })}
      <Diamond p={RED_FIELD} w={62} h={44} fill={K.red} />
      <Diamond p={BLACK_FIELD} w={62} h={44} fill={K.black} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The result strip: 27 boxes on a paper strip under the wheel; the 27th is the next spin

export const STRIP = {y: 1440, box: 28, gap: 3, n: 27};
export const stripX = (i: number) => WHEEL[0] - ((STRIP.n - 1) * (STRIP.box + STRIP.gap)) / 2 + i * (STRIP.box + STRIP.gap);

export const StripPaper = ({o = 1}: {o?: number}) => {
  if (o <= 0.01) return null;
  const w = STRIP.n * (STRIP.box + STRIP.gap) + 24;
  return (
    <g opacity={o}>
      <rect x={WHEEL[0] - w / 2} y={STRIP.y - 30} width={w} height={60} rx={6} fill={K.paper} {...ol} />
      {Array.from({length: STRIP.n}, (_, i) => (
        <rect key={i} x={f1(stripX(i) - STRIP.box / 2)} y={STRIP.y - STRIP.box / 2} width={STRIP.box} height={STRIP.box} rx={4} fill="none" stroke={K.paperD} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
      ))}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Chips, the rake, heads from above

/** A stack of chips seen from above: the top chip with its edge marks, the ones under it peeking out. */
export const Chips = ({p, n = 3, s = 1, o = 1, color = K.chip}: {p: P; n?: number; s?: number; o?: number; color?: string}) => {
  if (o <= 0.01) return null;
  const r = 26 * s;
  return (
    <g opacity={o}>
      {Array.from({length: Math.max(1, Math.min(n, 5))}, (_, k) => {
        const d = (Math.max(1, Math.min(n, 5)) - 1 - k) * 3.2 * s;
        return <circle key={k} cx={f1(p[0] + d * 0.6)} cy={f1(p[1] + d)} r={r} fill={lerpColor(color, '#000000', 0.35)} stroke={K.night0} strokeWidth={1} vectorEffect="non-scaling-stroke" />;
      })}
      <circle cx={f1(p[0])} cy={f1(p[1])} r={r} fill={color} stroke={K.night0} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
      <circle cx={f1(p[0])} cy={f1(p[1])} r={r * 0.8} fill="none" stroke={K.chipEdge} strokeWidth={r * 0.2} strokeDasharray={`${f1(r * 0.42)} ${f1(r * 0.42)}`} opacity={0.9} />
      <circle cx={f1(p[0])} cy={f1(p[1])} r={r * 0.55} fill={lerpColor(color, '#FFFFFF', 0.12)} />
    </g>
  );
};

/** The croupier's rake from above: a long stick ending in a crossbar. */
export const Rake = ({from, to, o = 1}: {from: P; to: P; o?: number}) => {
  if (o <= 0.01) return null;
  const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const n: P = [-Math.sin(a), Math.cos(a)];
  return (
    <g opacity={o}>
      <line x1={f1(from[0])} y1={f1(from[1])} x2={f1(to[0])} y2={f1(to[1])} stroke={K.woodHi} strokeWidth={10} strokeLinecap="round" />
      <line x1={f1(to[0] - n[0] * 70)} y1={f1(to[1] - n[1] * 70)} x2={f1(to[0] + n[0] * 70)} y2={f1(to[1] + n[1] * 70)} stroke={K.woodHi} strokeWidth={14} strokeLinecap="round" />
      <line x1={f1(to[0] - n[0] * 70)} y1={f1(to[1] - n[1] * 70)} x2={f1(to[0] + n[0] * 70)} y2={f1(to[1] + n[1] * 70)} stroke={K.night0} strokeWidth={2} vectorEffect="non-scaling-stroke" opacity={0.6} />
    </g>
  );
};

/** A player from above: shoulders and a head (or a wide hat), turned to face `face` degrees (0 = up the screen). */
export const Head = ({p, face, s = 1, o = 1, hat = false, look = 0}: {p: P; face: number; s?: number; o?: number; hat?: boolean; look?: number}) => {
  if (o <= 0.01) return null;
  return (
    <g transform={`translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(face)}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={6} rx={44} ry={24} fill={K.suit} {...ol} />
      {hat ? (
        <g transform={`rotate(${f1(look)})`}>
          <circle cx={0} cy={-4} r={30} fill={K.hat} {...ol} />
          <circle cx={0} cy={-4} r={17} fill={lerpColor(K.hat, '#000000', 0.25)} stroke={K.hatBand} strokeWidth={4} />
        </g>
      ) : (
        <g transform={`rotate(${f1(look)})`}>
          <ellipse cx={0} cy={-20} rx={6} ry={5} fill="#C99B7E" />
          <circle cx={0} cy={-2} r={18} fill={K.hair} {...ol} />
          <path d="M -12 -14 Q 0 -22 12 -14" fill="none" stroke="#4A3A2E" strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

/** A speech bubble pointing at `tip`, text centred in it. */
export const Bubble = ({p, tip, w, h = 96, size = 52, o = 1, children, color = K.night0, fill = '#F4F7FB'}: {p: P; tip: P; w: number; h?: number; size?: number; o?: number; children: ReactNode; color?: string; fill?: string}) => {
  if (o <= 0.01) return null;
  const bx = p[0] - w / 2;
  const by = p[1] - h / 2;
  const tx = Math.max(bx + 30, Math.min(bx + w - 30, tip[0]));
  const below = tip[1] > p[1];
  const ey = below ? by + h : by;
  return (
    <g opacity={o}>
      <path d={`M ${f1(tx - 18)} ${f1(ey)} L ${f1(tip[0])} ${f1(tip[1])} L ${f1(tx + 18)} ${f1(ey)} Z`} fill={fill} {...ol} />
      <rect x={f1(bx)} y={f1(by)} width={w} height={h} rx={h / 2.4} fill={fill} {...ol} />
      <rect x={f1(tx - 17)} y={f1(below ? ey - 4 : ey)} width={34} height={4} fill={fill} />
      <text x={f1(p[0])} y={f1(p[1] + size * 0.36)} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={size} fill={color}>
        {children}
      </text>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The hall around the table (floor, two more tables seen from above)

export const Hall = ({o = 1}: {o?: number}) => {
  if (o <= 0.01) return null;
  return (
    <g opacity={o}>
      <rect x={-2400} y={-1800} width={7200} height={6200} fill={K.floor0} />
      {/* a carpet pattern of large diamonds */}
      {Array.from({length: 22 * 26}, (_, k) => {
        const i = k % 22;
        const j = Math.floor(k / 22);
        const cx = -2300 + i * 330 + (j % 2) * 165;
        const cy = -1700 + j * 230;
        return <path key={k} d={`M ${cx} ${cy - 90} L ${cx + 140} ${cy} L ${cx} ${cy + 90} L ${cx - 140} ${cy} Z`} fill={K.floor1} />;
      })}
      {/* the neighbouring tables, quiet */}
      {[
        [-1600, 300],
        [-1600, 1900],
        [2700, -400],
        [2700, 2400],
        [400, -1200],
        [400, 3200],
      ].map(([x, y], k) => (
        <g key={k} opacity={0.55}>
          <rect x={x - 820} y={y - 380} width={1640} height={760} rx={110} fill={K.rail} />
          <rect x={x - 780} y={y - 340} width={1560} height={680} rx={90} fill={K.felt0} />
          <circle cx={x - 480} cy={y} r={230} fill={K.wood} />
          <circle cx={x - 480} cy={y} r={180} fill="#2A1A1E" />
        </g>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The casino's front at night (front elevation). Centre x = FX, ground y = FY.

export const FX = 4200;
export const FY = 1400;
export const DOOR: P = [FX, FY - 70];

const Window = ({x, y, w, h, o = 1}: {x: number; y: number; w: number; h: number; o?: number}) => (
  <g>
    <path d={`M ${x - w / 2} ${y + h} L ${x - w / 2} ${y + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y + w / 2} L ${x + w / 2} ${y + h} Z`} fill={lerpColor(K.stoneD, K.lit, o)} stroke={K.stoneHi} strokeWidth={2} vectorEffect="non-scaling-stroke" />
    <line x1={x} y1={y + 6} x2={x} y2={y + h} stroke={K.litD} strokeWidth={1.5} opacity={o * 0.8} />
  </g>
);

const Palm = ({x, y, s = 1, flip = 1}: {x: number; y: number; s?: number; flip?: number}) => (
  <g transform={`translate(${x} ${y}) scale(${s * flip} ${s})`}>
    <path d="M -8 0 Q -4 -160 22 -300 L 34 -300 Q 12 -160 10 0 Z" fill={K.palm} />
    {[-150, -115, -70, -30, 15, 55].map((a, k) => (
      <path key={k} d={`M 28 -300 Q ${f1(28 + Math.cos((a * Math.PI) / 180) * 90)} ${f1(-300 + Math.sin((a * Math.PI) / 180) * 90 - 40)} ${f1(28 + Math.cos((a * Math.PI) / 180) * 170)} ${f1(-300 + Math.sin((a * Math.PI) / 180) * 170 + 30)}`} fill="none" stroke={K.palm} strokeWidth={22} strokeLinecap="round" />
    ))}
  </g>
);

export const Facade = ({id, lights = 1}: {id: string; lights?: number}) => {
  const L = FX - 470;
  const R = FX + 470;
  return (
    <g>
      <defs>
        <linearGradient id={`night${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={K.night0} />
          <stop offset="0.65" stopColor={K.night1} />
          <stop offset="1" stopColor={K.night2} />
        </linearGradient>
      </defs>
      <rect x={FX - 1500} y={-200} width={3000} height={FY + 200} fill={`url(#night${id})`} />
      {/* the plaza */}
      <rect x={FX - 1500} y={FY} width={3000} height={900} fill={K.night1} />
      <path d={`M ${FX - 1500} ${FY + 120} L ${FX + 1500} ${FY + 120}`} stroke={K.night2} strokeWidth={4} />
      {/* the towers */}
      {[L + 60, R - 60].map((tx, k) => (
        <g key={k}>
          <rect x={tx - 62} y={FY - 560} width={124} height={560} fill={K.stone} {...ol} />
          <path d={`M ${tx - 74} ${FY - 560} Q ${tx - 70} ${FY - 660} ${tx} ${FY - 692} Q ${tx + 70} ${FY - 660} ${tx + 74} ${FY - 560} Z`} fill={K.stoneHi} {...ol} />
          <line x1={tx} y1={FY - 692} x2={tx} y2={FY - 728} stroke={LINE} strokeWidth={3} vectorEffect="non-scaling-stroke" />
          <circle cx={tx} cy={FY - 732} r={6} fill={LINE} />
          <Window x={tx} y={FY - 520} w={46} h={110} o={lights} />
          <Window x={tx} y={FY - 360} w={46} h={110} o={lights * 0.85} />
          <Window x={tx} y={FY - 200} w={46} h={110} o={lights} />
        </g>
      ))}
      {/* the main block */}
      <rect x={L + 122} y={FY - 470} width={R - L - 244} height={470} fill={K.stone} {...ol} />
      <rect x={L + 110} y={FY - 490} width={R - L - 220} height={26} fill={K.stoneHi} {...ol} />
      {[-1, 1].map((side) =>
        [0, 1, 2].map((k) => {
          const wx = FX + side * (170 + k * 70);
          return (
            <g key={`${side}${k}`}>
              <Window x={wx} y={FY - 420} w={44} h={120} o={lights * (k === 1 ? 0.8 : 1)} />
              <Window x={wx} y={FY - 230} w={44} h={140} o={lights} />
            </g>
          );
        }),
      )}
      {/* the central pavilion: the clock, the big arched window, the door */}
      <rect x={FX - 130} y={FY - 600} width={260} height={600} fill={K.stoneHi} {...ol} />
      <path d={`M ${FX - 150} ${FY - 600} L ${FX} ${FY - 690} L ${FX + 150} ${FY - 600} Z`} fill={K.stone} {...ol} />
      <circle cx={FX} cy={FY - 540} r={40} fill={K.lit} opacity={0.35 + 0.65 * lights} stroke={K.stoneD} strokeWidth={3} vectorEffect="non-scaling-stroke" />
      <line x1={FX} y1={FY - 540} x2={FX} y2={FY - 566} stroke={K.stoneD} strokeWidth={4} />
      <line x1={FX} y1={FY - 540} x2={FX + 18} y2={FY - 532} stroke={K.stoneD} strokeWidth={4} />
      <Window x={FX} y={FY - 470} w={170} h={250} o={lights} />
      <text x={FX} y={FY - 182} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={30} letterSpacing="0.3em" fill={K.lit} opacity={0.75}>
        CASINO
      </text>
      <path d={`M ${DOOR[0] - 56} ${FY} L ${DOOR[0] - 56} ${FY - 110} A 56 56 0 0 1 ${DOOR[0] + 56} ${FY - 110} L ${DOOR[0] + 56} ${FY} Z`} fill={K.lit} opacity={0.4 + 0.6 * lights} stroke={K.stoneD} strokeWidth={3} vectorEffect="non-scaling-stroke" />
      {/* steps */}
      {[0, 1, 2].map((k) => (
        <rect key={k} x={FX - 200 - k * 40} y={FY + k * 16} width={400 + k * 80} height={16} fill={k % 2 ? K.stoneD : K.stone} />
      ))}
      {/* the garden in front: a round fountain basin and two beds */}
      <ellipse cx={FX} cy={FY + 300} rx={300} ry={62} fill={K.stoneD} {...ol} />
      <ellipse cx={FX} cy={FY + 296} rx={262} ry={46} fill="#13315E" />
      <path d={`M ${FX - 180} ${FY + 296} Q ${FX} ${FY + 280} ${FX + 180} ${FY + 296}`} fill="none" stroke={colors.light} strokeWidth={2} opacity={0.5} vectorEffect="non-scaling-stroke" />
      <rect x={FX - 10} y={FY + 230} width={20} height={64} rx={6} fill={K.stoneHi} />
      <ellipse cx={FX} cy={FY + 228} rx={46} ry={12} fill={K.stoneHi} />
      {[-1, 1].map((side) => (
        <ellipse key={side} cx={FX + side * 560} cy={FY + 330} rx={220} ry={52} fill="#0C1B33" {...ol} />
      ))}
      {/* lamps and palms in front */}
      {[-1, 1].map((side) => (
        <g key={side}>
          <line x1={FX + side * 300} y1={FY + 60} x2={FX + side * 300} y2={FY - 150} stroke={K.palm} strokeWidth={10} />
          <circle cx={FX + side * 300} cy={FY - 165} r={20} fill={K.lit} opacity={0.5 + 0.5 * lights} />
          <Palm x={FX + side * 640} y={FY + 90} s={1.3} flip={side} />
          <Palm x={FX + side * 820} y={FY + 140} s={1.05} flip={-side} />
        </g>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Candles

/** A daily candle from body top/bottom and wick high/low (all in world y), centred at x, width w. */
export const Candle = ({x, w, o, c, h, l, color, opacity = 1, wickO = 1}: {x: number; w: number; o: number; c: number; h: number; l: number; color: string; opacity?: number; wickO?: number}) => {
  if (opacity <= 0.01) return null;
  const top = Math.min(o, c);
  const bh = Math.max(2, Math.abs(c - o));
  return (
    <g opacity={opacity}>
      <line x1={f1(x)} y1={f1(h)} x2={f1(x)} y2={f1(l)} stroke={color} strokeWidth={Math.max(2, w * 0.12)} opacity={wickO} />
      <rect x={f1(x - w / 2)} y={f1(top)} width={f1(w)} height={f1(bh)} rx={Math.min(3, w * 0.1)} fill={color} />
    </g>
  );
};

export const Grid = ({x0, y0, x1, y1, step, o = 1}: {x0: number; y0: number; x1: number; y1: number; step: number; o?: number}) => {
  if (o <= 0.01) return null;
  const xs = [];
  const ys = [];
  for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) xs.push(x);
  for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) ys.push(y);
  return (
    <g opacity={o} stroke={K.grid} strokeWidth={1.2} vectorEffect="non-scaling-stroke">
      {xs.map((x) => (
        <line key={`x${x}`} x1={x} y1={y0} x2={x} y2={y1} vectorEffect="non-scaling-stroke" />
      ))}
      {ys.map((y) => (
        <line key={`y${y}`} x1={x0} y1={y} x2={x1} y2={y} vectorEffect="non-scaling-stroke" />
      ))}
    </g>
  );
};

export {pol};
