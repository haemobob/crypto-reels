/**
 * Reel cover / thumbnail (1080×1920), in the channel's grid style: navy ground, the small logo on top, a bold title,
 * one large central visual inside the centre 3:4 band (y 240–1680), the bottom of the band clear for the view count.
 * Topic first (the four names, in their line colours, and the year), then the hook: only one of them rose. The
 * visual is the film's real chart for the whole year, the four line ends left as questions.
 */
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {LAST_DAY, LINE, NAME, ORDER, S, type Asset} from './race';

const abs = {position: 'absolute'} as const;
const outline = (w: number) => ({WebkitTextStroke: `${w}px rgba(5,11,24,0.85)`, paintOrder: 'stroke fill'}) as const;
const nm = (k: Asset) => <span style={{color: LINE[k]}}>{NAME[k]}</span>;

const R = {x0: 110, x1: 860, y0: 760, y1: 1480};
const VT = 32;
const VB = -56;
const X = (d: number) => R.x0 + (d / LAST_DAY) * (R.x1 - R.x0);
const Y = (v: number) => R.y0 + ((VT - v) / (VT - VB)) * (R.y1 - R.y0);
const MONTHS = ['Jan', 'Mar', 'Mei', 'Jul', 'Sep', 'Nov'];
const MDAY = [1, 60, 121, 182, 244, 305];

const Chart = () => {
  const ends = ORDER.map((k) => ({k, y: Y(S[k].pts[S[k].pts.length - 1][1])})).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 92);
  return (
    <svg width={1080} height={1920} style={{...abs, inset: 0}}>
      <rect x={60} y={720} width={960} height={840} rx={30} fill={colors.bg2} stroke={colors.light} strokeOpacity={0.14} strokeWidth={2} />
      <rect x={R.x0} y={R.y0} width={R.x1 - R.x0} height={Y(0) - R.y0} fill={colors.positive} fillOpacity={0.06} />
      <rect x={R.x0} y={Y(0)} width={R.x1 - R.x0} height={R.y1 - Y(0)} fill={colors.negative} fillOpacity={0.06} />
      {MDAY.map((d, i) => (
        <text key={d} x={X(d) + 4} y={R.y1 + 48} fontFamily={fonts.heading} fontWeight={600} fontSize={28} fill={colors.muted}>
          {MONTHS[i]}
        </text>
      ))}
      <line x1={R.x0} x2={R.x1} y1={Y(0)} y2={Y(0)} stroke={colors.text} strokeOpacity={0.6} strokeWidth={3} strokeDasharray="14 10" />
      <text x={R.x0 - 12} y={Y(0) + 10} textAnchor="end" fontFamily={fonts.mono} fontWeight={700} fontSize={26} fill={colors.muted}>
        0%
      </text>
      {ORDER.map((k) => (
        <path
          key={k}
          d={S[k].pts.map((q, i) => `${i ? 'L' : 'M'}${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`).join('')}
          fill="none"
          stroke={LINE[k]}
          strokeWidth={6}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ))}
      {ends.map(({k, y}) => {
        const q = S[k].pts[S[k].pts.length - 1];
        const hx = X(q[0]);
        const hy = Y(q[1]);
        return (
          <g key={k}>
            <path d={`M${hx + 10} ${hy} C ${hx + 30} ${hy}, ${hx + 34} ${y}, ${hx + 52} ${y}`} fill="none" stroke={LINE[k]} strokeWidth={3} opacity={0.7} />
            <circle cx={hx} cy={hy} r={12} fill={LINE[k]} stroke={colors.bg} strokeWidth={4} />
            <circle cx={hx + 92} cy={y} r={38} fill={colors.bg} stroke={LINE[k]} strokeWidth={5} />
            <text x={hx + 92} y={y + 19} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={54} fill={LINE[k]}>
              ?
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const Cover = () => (
  <AbsoluteFill style={{backgroundColor: colors.bg}}>
    <Chart />
    <div style={{...abs, top: 262, left: 90, lineHeight: 0}}>
      <BrandLogo width={200} style={{opacity: 1}} />
    </div>
    <div style={{...abs, top: 372, left: 30, right: 30, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, color: colors.text, letterSpacing: '-0.02em', textShadow: '0 4px 18px rgba(5,11,24,0.6)', ...outline(14)}}>
      <div style={{fontSize: 72, lineHeight: 1.1, whiteSpace: 'nowrap'}}>
        {nm('BTC')}, {nm('SPX')},
      </div>
      <div style={{fontSize: 72, lineHeight: 1.1, whiteSpace: 'nowrap'}}>
        {nm('IHSG')}, <span style={{color: LINE.GOLD}}>emas</span> di 2026:
      </div>
      <div style={{fontSize: 92, lineHeight: 1.12, whiteSpace: 'nowrap', marginTop: 6}}>
        cuma 1 yang <span style={{color: colors.positive}}>naik</span>
      </div>
    </div>
  </AbsoluteFill>
);
