/** Cover: the hook question on the notebook paper, the real 29 Jun 2026 wick circled with the hook on its tip. */
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {fonts} from '../../theme/typography';
import {BLUE, handCircle, INK, K, PAPER, RED, SWEEP, sx, sy, Ticks, top, YELLOW, type View} from './MarkerStyle';
import {MarkerStyle} from './MarkerStyle';

const v: View = {i0: 15, i1: 32, p0: 58750, p1: 60950};
const Mark = ({d, color = BLUE, w = 10}: {d: string; color?: string; w?: number}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={color} strokeWidth={w} opacity={0.9} />
    <path d={d} stroke={color} strokeWidth={w * 0.55} opacity={0.35} transform="translate(1.6 1.2)" />
  </g>
);

export const Cover = () => {
  const wk = K[SWEEP];
  const wx = sx(v, SWEEP);
  const tipY = sy(v, wk.h) - 48;
  return (
    <AbsoluteFill style={{background: PAPER}}>
      <MarkerStyle shot="cover" />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <g transform="translate(0 -120)">
        <Ticks v={v} />
        <Mark d={handCircle([wx, (sy(v, wk.h) + sy(v, top(wk))) / 2], 54, (sy(v, top(wk)) - sy(v, wk.h)) / 2 + 38, 11)} />
        <g transform={`translate(${wx} ${tipY})`}>
          <Mark d="M 0 6 L 0 -44 Q 0 -80 30 -80 Q 60 -80 60 -50 L 60 -34 L 46 -48" w={9} />
        </g>
        </g>
      </svg>
      <div style={{position: 'absolute', left: 76, top: 276, padding: '12px 16px', borderRadius: 12, background: 'rgba(5,11,24,0.92)', lineHeight: 0}}>
        <BrandLogo width={190} style={{opacity: 1}} />
      </div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 1350, fontFamily: fonts.heading, fontWeight: 800, fontSize: 112, lineHeight: 1.0, letterSpacing: '-0.03em', color: INK}}>
        <div>
          <span style={{position: 'relative', display: 'inline-block'}}>
            <span style={{position: 'absolute', left: -10, right: -10, top: '18%', bottom: '4%', background: YELLOW, opacity: 0.85, transform: 'rotate(-1.5deg)', borderRadius: 8}} />
            <span style={{position: 'relative'}}>WICK PANJANG</span>
          </span>
        </div>
        <div style={{position: 'relative', display: 'inline-block'}}>
          = JUAL<span style={{color: RED}}>?</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
