import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {pokes, redAt} from './Chart';
import {T} from './timeline';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e: (t: number) => number = (t) => t) => interpolate(f, [a, b], [0, 1], {...clamp, easing: e});

/** Stacked shadows: the number reads as a solid block, lit from above, on any ground. */
const block = (side: string, n: number) => `${Array.from({length: n}, (_, i) => `0 ${i + 1}px 0 ${side}`).join(', ')}, 0 ${n + 10}px 34px rgba(0,8,30,0.75)`;

const Line = ({children, at, out, style}: {children: ReactNode; at: number; out: number; style?: CSSProperties}) => {
  const f = useCurrentFrame();
  const i = ramp(f, at, at + 9, ease.out);
  const o = ramp(f, out - 5, out, ease.in);
  if (f < at || f >= out) return null;
  return <div style={{opacity: Math.min(1, i * 1.6) * (1 - o), transform: `translateY(${(1 - i) * 90 - o * 60}px) scale(${1.18 - 0.18 * i + o * 0.12})`, filter: `blur(${(1 - i) * 14 + o * 12}px)`, ...style}}>{children}</div>;
};

/** The headline over the trap, and the two counts over the field. */
export const Overlay = () => {
  const f = useCurrentFrame();
  const n = Math.round(220 * ramp(f, T.count - 6, T.count + 34, ease.out));
  // The count follows the picture: one more for every column that has turned red.
  const red = pokes.filter((p) => !p.ok && f >= redAt(p)).length;
  const punch = (at: number) => (f < at ? 0 : Math.exp(-(f - at) / 4));
  const big: CSSProperties = {fontFamily: fonts.heading, fontWeight: 800, fontSize: 300, lineHeight: 1, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums'};
  const sub: CSSProperties = {fontFamily: fonts.heading, fontWeight: 700, fontSize: 58, lineHeight: 1.12, color: '#FFFFFF', marginTop: 34, textShadow: '0 4px 22px rgba(0,8,30,0.9)'};
  return (
    <AbsoluteFill style={{textAlign: 'center', color: '#FFFFFF'}}>
      <div style={{position: 'absolute', left: 50, right: 50, top: 446, fontFamily: fonts.heading, fontWeight: 800, fontSize: 106, lineHeight: 0.98, letterSpacing: '-0.03em'}}>
        {/* on screen from frame 0: the question the throw answers */}
        <Line at={-20} out={T.touch + 26} style={{textShadow: block('#0a2a66', 9)}}>
          Bitcoin ini
          <br />
          <span style={{color: colors.light}}>bakal digigit?</span>
        </Line>
        <Line at={T.fomo + 3} out={T.dump + 3} style={{textShadow: block('#0a2a66', 9)}}>
          Lo, pas Bitcoin
          <br />
          nembus dikit:
        </Line>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 450}}>
        {f >= T.count - 6 && f < T.wick && (
          <Line at={T.count - 6} out={T.wick}>
            <div style={{...big, color: '#FFFFFF', textShadow: block('#1257c9', 16), transform: `scale(${1 + 0.1 * punch(T.count + 34)})`}}>{n}</div>
            <div style={sub}>kali nembus sejak 2017</div>
          </Line>
        )}
        {f >= T.wick && f < T.fall - 14 && (
          <Line at={T.wick - 4} out={T.fall - 14}>
            <div style={{...big, color: '#FF5263', textShadow: block('#8f0f24', 16), transform: `scale(${1 + 0.05 * punch(T.wick + 22)})`}}>{red}</div>
            <div style={sub}>balik lagi hari itu juga</div>
          </Line>
        )}
      </div>
    </AbsoluteFill>
  );
};
