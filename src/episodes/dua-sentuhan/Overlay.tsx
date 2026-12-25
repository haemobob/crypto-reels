import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {pokes, redAt} from './Chart';
import {losers, redPins} from './Second';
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
  const hour = ramp(f, T.rule1 + 12, T.seven);
  const punch = (at: number) => (f < at ? 0 : Math.exp(-(f - at) / 4));
  const big: CSSProperties = {fontFamily: fonts.heading, fontWeight: 800, fontSize: 300, lineHeight: 1, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums'};
  const sub: CSSProperties = {fontFamily: fonts.heading, fontWeight: 700, fontSize: 58, lineHeight: 1.12, color: '#FFFFFF', marginTop: 34, textShadow: '0 4px 22px rgba(0,8,30,0.9)'};
  return (
    <AbsoluteFill style={{textAlign: 'center', color: '#FFFFFF'}}>
      <div style={{position: 'absolute', left: 50, right: 50, top: 446, fontFamily: fonts.heading, fontWeight: 800, fontSize: 106, lineHeight: 0.98, letterSpacing: '-0.03em'}}>
        {/* on screen from frame 0: the question the picture answers */}
        <Line at={-20} out={T.touch + 17} style={{textShadow: block('#0a2a66', 9)}}>
          Lalat ini
          <br />
          <span style={{color: colors.light}}>bakal dimakan?</span>
        </Line>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 450}}>
        {f >= T.count - 6 && f < T.wick && (
          <Line at={T.count - 6} out={T.wick}>
            <div style={{...big, color: '#FFFFFF', textShadow: block('#1257c9', 16), transform: `scale(${1 + 0.1 * punch(T.count + 34)})`}}>{n}</div>
            <div style={sub}>kali nembus sejak 2017</div>
          </Line>
        )}
        {f >= T.wick && f < T.fall - 1 && (
          <Line at={T.wick - 4} out={T.fall - 1}>
            <div style={{...big, color: '#FF5263', textShadow: block('#8f0f24', 16), transform: `scale(${1 + 0.05 * punch(T.wick + 22)})`}}>{red}</div>
            <div style={{...sub, opacity: 1 - ramp(f, T.fall - 16, T.fall - 11)}}>balik lagi hari itu juga</div>
          </Line>
        )}
        {/* the last hours of the day, up to the close */}
        <Line at={T.rule1 + 12} out={T.above - 5}>
          <div style={{...big, fontSize: 250, textShadow: block('#1257c9', 14), transform: `scale(${1 + 0.1 * punch(T.seven)})`}}>
            {`0${1 + Math.floor(6 * hour)}.${String(Math.floor(((6 * hour) % 1) * 6) * 10).padStart(2, '0')}`}
            <span style={{fontSize: 76, letterSpacing: '-0.01em', marginLeft: 18}}>WIB</span>
          </div>
          <div style={{...sub, opacity: ramp(f, T.seven - 2, T.seven + 5)}}>candle harian tutup</div>
        </Line>
        {/* four of the ten */}
        <Line at={T.four - 6} out={T.rule2 - 21}>
          <div style={{...big, fontSize: 250, textShadow: block('#1257c9', 14)}}>
            <span style={{color: '#FF5263', textShadow: block('#8f0f24', 14)}}>{Math.max(1, redPins(f))}</span>
            <span style={{fontSize: 150, marginLeft: 34}}>dari 10</span>
          </div>
          <div style={{...sub, marginTop: 20, opacity: ramp(f, T.drop4 - 2, T.drop4 + 6)}}>jatuh lagi dalam 3 hari</div>
        </Line>
        {/* what the exit rule costs, and what it saves */}
        <Line at={T.cost + 4} out={T.worst - 21}>
          <div style={{...big, fontSize: 250, color: '#FF5263', textShadow: block('#8f0f24', 14), transform: `scale(${1 + 0.05 * punch(T.more + 26)})`}}>{losers(f)}</div>
          <div style={{...sub, marginTop: 20}}>kali rugi, dari 121 kali beli</div>
        </Line>
      </div>
      {/* under the number that stands on the floor */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 1380}}>
        <Line at={T.worst - 2} out={T.half - 2}><div style={{...sub, marginTop: 0}}>rugi terburuk,<br />kalau ditahan seminggu</div></Line>
        <Line at={T.half + 2} out={T.question - 5}><div style={{...sub, marginTop: 0}}>rugi terburuk,<br />kalau langsung keluar</div></Line>
      </div>
      {/* the two touches, side by side */}
      <div style={{position: 'absolute', left: 0, width: 540, top: 1470}}>
        <Line at={T.first + 3} out={T.plant}><div style={{...sub, marginTop: 0, color: '#FF8A95'}}>cuma nyenggol</div></Line>
      </div>
      <div style={{position: 'absolute', left: 540, width: 540, top: 1470}}>
        <Line at={T.close2 + 5} out={T.plant}><div style={{...sub, marginTop: 0}}>tutup di atas</div></Line>
      </div>
    </AbsoluteFill>
  );
};
