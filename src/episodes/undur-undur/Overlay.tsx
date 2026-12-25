import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {crest, EAT, febAnt, UNIT} from './Dune';
import {redNow} from './Pit';
import {T} from './timeline';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e: (t: number) => number = (t) => t) => interpolate(f, [a, b], [0, 1], {...clamp, easing: e});

/** Stacked shadows: the type reads as a solid block, lit from above, on sand and on sky. */
const block = (side: string, n: number) => `${Array.from({length: n}, (_, i) => `0 ${i + 1}px 0 ${side}`).join(', ')}, 0 ${n + 8}px 30px rgba(40,12,0,0.55)`;
const BLUE = '#0b49ad';
const RED = '#8f0f24';

const Line = ({children, at, out, style}: {children: ReactNode; at: number; out: number; style?: CSSProperties}) => {
  const f = useCurrentFrame();
  const i = ramp(f, at, at + 9, ease.out);
  const o = ramp(f, out - 5, out, ease.in);
  if (f < at || f >= out) return null;
  return <div style={{opacity: Math.min(1, i * 1.6) * (1 - o), transform: `translateY(${(1 - i) * 90 - o * 60}px) scale(${1.18 - 0.18 * i + o * 0.12})`, filter: `blur(${(1 - i) * 14 + o * 12}px)`, ...style}}>{children}</div>;
};

const big: CSSProperties = {fontFamily: fonts.heading, fontWeight: 800, fontSize: 270, lineHeight: 1, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums', color: '#FFFFFF', textShadow: block(BLUE, 15)};
const red: CSSProperties = {color: '#FF5263', textShadow: block(RED, 15)};
const sub: CSSProperties = {fontFamily: fonts.heading, fontWeight: 700, fontSize: 58, lineHeight: 1.12, color: '#FFFFFF', marginTop: 26, textShadow: '0 3px 0 rgba(30,10,0,0.55), 0 4px 22px rgba(30,10,0,0.75)'};
const sum: CSSProperties = {fontFamily: fonts.heading, fontWeight: 800, fontSize: 96, lineHeight: 1, letterSpacing: '-0.02em', color: '#FFFFFF', textShadow: block(BLUE, 7), marginBottom: 14, fontVariantNumeric: 'tabular-nums'};

/** How far the price has fallen: read off the ridge under the ant, then on to the day's low. */
const fallen = (f: number) => {
  const at = (g: number) => Math.max(0, -crest(febAnt(g).x) / UNIT);
  return f < EAT ? at(f) : at(EAT) + (4.6 - at(EAT)) * ramp(f, EAT, EAT + 8);
};

/** 100 ÷ leverage = how far the price may fall. */
const Sum = ({lev, pct, at, out, hot = false}: {lev: number; pct: number; at: number; out: number; hot?: boolean}) => (
  <Line at={at} out={out} style={{position: 'absolute', left: 0, right: 0}}>
    <div style={sum}>100 ÷ <span style={{color: colors.light}}>{lev}</span> =</div>
    <div style={{...big, ...(hot ? red : {})}}>{pct}%</div>
  </Line>
);

export const Overlay = () => {
  const f = useCurrentFrame();
  const punch = (at: number) => (f < at ? 0 : Math.exp(-(f - at) / 4));
  const days = Math.round(3415 * ramp(f, T.count - 6, T.count + 26, ease.out)).toLocaleString('id-ID');
  const ten = Math.max(1, Math.min(4, Math.ceil((4 * redNow(f)) / 1440)));
  return (
    <AbsoluteFill style={{textAlign: 'center', color: '#FFFFFF'}}>
      <div style={{position: 'absolute', left: 50, right: 50, top: 446, fontFamily: fonts.heading, fontWeight: 800, fontSize: 108, lineHeight: 0.98, letterSpacing: '-0.03em'}}>
        {/* on screen from frame 0 */}
        <Line at={-20} out={T.slide} style={{textShadow: block(BLUE, 9)}}>
          Semut ini pakai
          <br />
          <span style={{color: '#8fd0ff'}}>leverage 50x</span>
        </Line>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 450}}>
        <Line at={T.name - 3} out={T.edge + 14} style={{position: 'absolute', left: 0, right: 0}}>
          <div style={{...big, fontSize: 150}}>undur-undur</div>
        </Line>
        <Sum lev={2} pct={50} at={T.rule + 5} out={T.sum + 9} />
        <Sum lev={10} pct={10} at={T.sum + 9} out={T.fifty} />
        <Sum lev={50} pct={2} at={T.fifty} out={T.data - 4} hot={f >= T.two} />
        <Line at={T.count - 6} out={T.four - 3} style={{position: 'absolute', left: 0, right: 0}}>
          <div style={{...big, transform: `scale(${1 + 0.06 * punch(T.count + 26)})`}}>{days}</div>
          <div style={sub}>hari di Binance sejak 2017</div>
        </Line>
        <Line at={T.four - 3} out={T.rehook - 5} style={{position: 'absolute', left: 0, right: 0}}>
          <div style={{...big, fontSize: 250}}><span style={red}>{ten}</span><span style={{fontSize: 150, marginLeft: 34}}>dari 10</span></div>
          <div style={sub}>turun 2% hari itu juga</div>
        </Line>
        <Line at={T.feb + 2} out={T.plunge - 2} style={{position: 'absolute', left: 0, right: 0}}>
          <div style={{...big, fontSize: 150}}>6 Feb 2026</div>
          <div style={sub}>beli jam 07.00, pakai 50x</div>
        </Line>
        <Line at={T.plunge + 2} out={T.close - 6} style={{position: 'absolute', left: 0, right: 0}}>
          <div style={{...big, ...red, fontSize: 230}}>{`\u2212${fallen(f).toFixed(1).replace('.', ',')}%`}</div>
          <div style={{...sub, opacity: ramp(f, EAT + 6, EAT + 14)}}>dalam 20 menit</div>
        </Line>
        <Line at={T.up + 6} out={T.first - 9} style={{position: 'absolute', left: 0, right: 0}}>
          <div style={{...sub, marginTop: 130}}>07.00 besoknya</div>
        </Line>
        <Line at={T.first + 2} out={T.ten - 5} style={{position: 'absolute', left: 0, right: 0}}>
          <div style={{...big, ...red, fontSize: 170}}>habis</div>
          <div style={sub}>kurang dari 10 menit</div>
        </Line>
        <Line at={T.ten + 6} out={T.half - 4} style={{position: 'absolute', left: 0, right: 0}}>
          <div style={big}>10x</div>
          <div style={{...sub, opacity: ramp(f, T.month - 2, T.month + 6)}}>ditahan 30 hari</div>
        </Line>
        <Line at={T.half - 4} out={T.payoff - 5} style={{position: 'absolute', left: 0, right: 0}}>
          <div style={{...big, ...red}}>46%</div>
          <div style={sub}>habis sebelum sebulan</div>
        </Line>
        <Line at={T.divide - 5} out={T.again - 4} style={{position: 'absolute', left: 0, right: 0}}>
          <div style={{...sum, fontSize: 132}}>100 ÷ leverage</div>
          <div style={{...sub, opacity: ramp(f, T.dist - 2, T.dist + 6)}}>jarak lo ke rahangnya</div>
        </Line>
        {/* the last frame is worth keeping: how far the price may fall */}
        <Line at={T.again + 6} out={T.end + 60} style={{position: 'absolute', left: 0, right: 0}}>
          <div style={{...sub, marginTop: 0, marginBottom: 12, fontSize: 52}}>habis kalau turun</div>
          {[[2, 50], [10, 10], [50, 2]].map(([l, p], i) => (
            <div key={l} style={{...sum, fontSize: 90, lineHeight: 1.1, marginBottom: 0, display: 'flex', justifyContent: 'center', opacity: ramp(f, T.again + 8 + i * 6, T.again + 14 + i * 6)}}>
              <span style={{width: 300, textAlign: 'right', color: '#8fd0ff'}}>{l}x</span>
              <span style={{width: 330, textAlign: 'right', color: l === 50 ? '#FF5263' : '#FFFFFF', textShadow: l === 50 ? block(RED, 7) : undefined}}>{p}%</span>
            </div>
          ))}
        </Line>
      </div>
    </AbsoluteFill>
  );
};
