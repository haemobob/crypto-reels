/**
 * The money machine: glass tanks of 100 juta (1 dot = 1 juta), a deposit pipe, a gear engine under tank #1.
 * Blue dots are deposits, green dots are growth (cuan). Everything is SVG in world units; Film.tsx moves the camera.
 */
import type {ReactNode} from 'react';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';

export const C = {
  bg: '#050B18',
  wall: '#0A1426',
  floor: '#0B1730',
  glass: '#75C7FF',
  blue: '#2997FF',
  deep: '#1677FF',
  green: colors.positive,
  red: colors.negative,
  white: '#FFFFFF',
  muted: colors.muted,
  dim: '#22324F',
  ink: colors.ink,
};

export const FLOOR = 1230;
export const PIPE_Y = 700;
export const FUNNEL_X = 1000;
/** Tank k's centre. Tank 1 sits 450 right of the funnel, so close-ups on it keep the funnel out of frame (and out of the headline zone). */
export const TX = (k: number) => 1450 + (k - 1) * 600;
export const TANK_Y = 960;
export const PITCH = 34;

/** Slot centre of dot i (0 = bottom-left) inside a tank, local coordinates (glass centre = 0,0). */
export const slot = (i: number): [number, number] => [-153 + (i % 10) * PITCH, 163 - Math.floor(i / 10) * PITCH];

export type DotOverride = (i: number, color: 'blue' | 'green') => {x: number; y: number; o?: number} | null;

/**
 * One tank. `lit` dots (fractional: the top dot fades in), the first `blue` of them deposits. `override` lets the
 * film move a dot elsewhere (the split blocks, the shatter). `glassO` fades the glass (shatter), `label` sits below.
 */
export const Tank = ({x, y, s = 1, lit, blue, override, glassO = 1, nozzle = 0, stream = 0, f, gear, gearAngle = 0, extraGears = 0, label, labelO = 0, sub, k}: {
  x: number;
  y: number;
  s?: number;
  lit: number;
  blue: number;
  override?: DotOverride;
  glassO?: number;
  /** Nozzle opacity (0 hides it). */
  nozzle?: number;
  /** Deposit stream strength 0–1 (drops falling from the nozzle). */
  stream?: number;
  f: number;
  gear?: boolean;
  gearAngle?: number;
  /** 0–1: the two extra gears assembling beside the engine (the ending). */
  extraGears?: number;
  label?: string;
  labelO?: number;
  sub?: string;
  k: number;
}) => {
  const n = Math.floor(lit);
  const frac = lit - n;
  const nb = Math.round(blue);
  const dots: ReactNode[] = [];
  for (let i = 0; i < Math.min(100, n + (frac > 0.02 ? 1 : 0)); i++) {
    const isBlue = i < nb;
    const [sx, sy] = slot(i);
    const o = override?.(i, isBlue ? 'blue' : 'green');
    const px = o ? o.x : sx;
    const py = o ? o.y : sy;
    const op = (i === n ? frac : 1) * (o?.o ?? 1);
    if (op <= 0.01) continue;
    dots.push(<circle key={i} cx={px} cy={py} r={13} fill={isBlue ? C.blue : C.green} opacity={op} />);
  }
  const drops: ReactNode[] = [];
  if (stream > 0.02 && nozzle > 0.02) {
    const top = -255;
    const surface = 180 - Math.ceil(lit / 10) * PITCH;
    const len = Math.max(40, surface - top);
    for (let i = 0; i < 5; i++) {
      const p = ((f * 0.09 + i / 5) % 1 + 1) % 1;
      drops.push(<circle key={i} cx={0} cy={top + p * len} r={10} fill={C.blue} opacity={stream * Math.min(1, (1 - p) * 4)} />);
    }
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {nozzle > 0.01 && (
        <g opacity={nozzle}>
          <rect x={-14} y={-262} width={28} height={58} rx={6} fill={C.dim} />
          <rect x={-24} y={-212} width={48} height={14} rx={5} fill="#31466E" />
        </g>
      )}
      {drops}
      {/* base / engine housing */}
      <rect x={-200} y={190} width={400} height={80} rx={14} fill="#0E1D3A" stroke="#1E3561" strokeWidth={3} />
      <text x={-172} y={244} fontFamily={fonts.heading} fontWeight={700} fontSize={30} fill={C.muted}>
        #{k}
      </text>
      {gear && <Gear x={0} y={230} r={46} teeth={12} angle={gearAngle} color={C.blue} />}
      {gear && extraGears > 0 && (
        <g opacity={Math.min(1, extraGears * 2)}>
          <Gear x={-96 * extraGears - 0} y={232} r={30 * Math.min(1, extraGears * 1.4)} teeth={9} angle={-gearAngle * 1.5 + 10} color={C.green} />
          <Gear x={96 * extraGears} y={232} r={30 * Math.min(1, extraGears * 1.4)} teeth={9} angle={-gearAngle * 1.5 + 20} color={C.green} />
        </g>
      )}
      {dots}
      <g opacity={glassO}>
        <rect x={-190} y={-190} width={380} height={380} rx={22} fill="rgba(117,199,255,0.06)" stroke={C.glass} strokeOpacity={0.55} strokeWidth={5} />
        <rect x={-168} y={-172} width={18} height={300} rx={9} fill="#FFFFFF" opacity={0.07} />
        {[0.25, 0.5, 0.75].map((q) => (
          <line key={q} x1={170} x2={190} y1={190 - q * 380} y2={190 - q * 380} stroke={C.glass} strokeOpacity={0.5} strokeWidth={3} />
        ))}
      </g>
      {label && labelO > 0.01 && (
        <g opacity={labelO}>
          <text x={0} y={350} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={70} fill={C.white}>
            {label}
          </text>
          {sub && (
            <text x={0} y={420} textAnchor="middle" fontFamily={fonts.body} fontWeight={500} fontSize={40} fill={C.muted}>
              {sub}
            </text>
          )}
        </g>
      )}
    </g>
  );
};

export const Gear = ({x, y, r, teeth, angle, color}: {x: number; y: number; r: number; teeth: number; angle: number; color: string}) => {
  if (r <= 0.5) return null;
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2;
    const a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.8;
    pts.push(`${Math.cos(a0) * rr},${Math.sin(a0) * rr}`, `${Math.cos(a1) * rr},${Math.sin(a1) * rr}`);
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <polygon points={pts.join(' ')} fill={color} />
      <circle r={r * 0.34} fill="#0E1D3A" />
      <rect x={-r * 0.08} y={-r * 0.62} width={r * 0.16} height={r * 0.28} fill="#0E1D3A" />
    </g>
  );
};

/** The deposit line: a funnel at the worker's end, a pipe along every tank. */
export const Pipe = ({o, flow, f, until}: {o: number; flow: number; f: number; until: number}) => {
  if (o <= 0.01) return null;
  const dots: ReactNode[] = [];
  if (flow > 0.02) {
    const span = until - FUNNEL_X;
    for (let i = 0; i < Math.ceil(span / 160); i++) {
      const x = FUNNEL_X + ((i * 160 + f * 22) % span);
      dots.push(<circle key={i} cx={x} cy={PIPE_Y} r={8} fill={C.blue} opacity={flow} />);
    }
  }
  return (
    <g opacity={o}>
      <path d={`M ${FUNNEL_X - 80} ${PIPE_Y - 110} L ${FUNNEL_X + 80} ${PIPE_Y - 110} L ${FUNNEL_X + 22} ${PIPE_Y - 20} L ${FUNNEL_X - 22} ${PIPE_Y - 20} Z`} fill="#13284D" stroke={C.glass} strokeOpacity={0.5} strokeWidth={4} />
      <rect x={FUNNEL_X - 22} y={PIPE_Y - 22} width={until - FUNNEL_X + 22} height={44} rx={22} fill="#13284D" stroke="#2A4677" strokeWidth={3} />
      {dots}
    </g>
  );
};

/** Back wall + floor, drawn in a parallax layer: faint pillars and a horizon so the factory has depth. */
export const Hall = ({x0, x1}: {x0: number; x1: number}) => {
  const pillars: ReactNode[] = [];
  const start = Math.floor(x0 / 420) * 420;
  for (let x = start; x < x1; x += 420) pillars.push(<rect key={x} x={x} y={-400} width={36} height={FLOOR + 400} fill={C.wall} />);
  return (
    <g>
      {pillars}
      <rect x={x0} y={430} width={x1 - x0} height={10} fill={C.wall} />
    </g>
  );
};

export const Floor = ({x0, x1}: {x0: number; x1: number}) => (
  <g>
    <rect x={x0} y={FLOOR} width={x1 - x0} height={4000} fill={C.floor} />
    <rect x={x0} y={FLOOR} width={x1 - x0} height={4} fill="#1E3561" />
  </g>
);

/** The real anchor: BPS's average wage on a Cryptonite data card (not BPS's own layout or masthead). */
export const WageCard = ({x, y, o, s = 1}: {x: number; y: number; o: number; s?: number}) => {
  if (o <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <rect x={0} y={0} width={860} height={270} rx={26} fill="#0E1D3A" stroke="#2A4677" strokeWidth={3} />
      <rect x={0} y={0} width={14} height={270} rx={7} fill={C.deep} />
      <text x={48} y={62} fontFamily={fonts.body} fontWeight={600} fontSize={32} fill={C.muted}>
        Rata-rata upah buruh di Indonesia
      </text>
      <text x={44} y={166} fontFamily={fonts.heading} fontWeight={800} fontSize={100} fill={C.white}>
        Rp3,<tspan dx={-14}>42</tspan> juta
        <tspan fontSize={42} fontWeight={600} fill={C.muted}>
          {' '}per bulan
        </tspan>
      </text>
      <text x={48} y={228} fontFamily={fonts.body} fontWeight={500} fontSize={25} fill={C.muted}>
        Agustus 2026. Sumber: BPS (Sakernas), dikutip Katadata 6 Nov 2026
      </text>
    </g>
  );
};

/** The worker's monthly wage as a bar; the last juta can break off (`slice` 0–1 = how far it has flown). */
export const WageBar = ({x, y, o, grow, sliceAt}: {x: number; y: number; o: number; grow: number; sliceAt: number}) => {
  if (o <= 0.01) return null;
  const unit = 150;
  const full = 3.42 * unit;
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={full * grow} height={64} rx={12} fill="#1E3561" />
      {sliceAt <= 0 && grow > 0.7 && <rect x={x + full - unit} y={y} width={unit * Math.min(1, (grow - 0.7) / 0.3)} height={64} rx={12} fill={C.blue} />}
      {grow > 0.98 && (
        <text x={x + 20} y={y + 43} fontFamily={fonts.heading} fontWeight={700} fontSize={32} fill={C.white}>
          Gaji Rp3,42 jt
        </text>
      )}
    </g>
  );
};
