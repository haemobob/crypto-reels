/**
 * Reel cover / thumbnail (1080×1920), in the channel's grid style: navy ground with faint real candles behind (the
 * Okt–Nov 2026 daily chart), the small logo on top, a bold two-line question with the key words in blue, one large
 * central visual. The visual joins the two halves of the film: the roulette wheel from above, and under it the five
 * real red days of 22–26 Okt 2026 with the empty sixth slot. Everything that matters sits inside the centre 3:4 band
 * (y 240–1680); the bottom of that band stays clear for Instagram's view count.
 */
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {Ball, Candle, K, Wheel} from './art';
import data from './data.json';

type Oct = {d: string; o: number; h: number; l: number; c: number};
const OCT = data.oct as Oct[];
const abs = {position: 'absolute'} as const;
const outline = (w: number) => ({WebkitTextStroke: `${w}px rgba(5,11,24,0.85)`, paintOrder: 'stroke fill'}) as const;

const Backdrop = () => {
  const lo = Math.min(...OCT.map((c) => c.l));
  const hi = Math.max(...OCT.map((c) => c.h));
  const y = (p: number) => 1560 - ((p - lo) / (hi - lo)) * 1000;
  const step = 1080 / OCT.length;
  return (
    <svg width={1080} height={1920} style={{...abs, inset: 0, filter: 'blur(1.5px)', opacity: 0.22}}>
      {OCT.map((c, i) => {
        const up = c.c >= c.o;
        const x = i * step + step / 2;
        const col = up ? colors.positive : colors.negative;
        return (
          <g key={i}>
            <line x1={x} x2={x} y1={y(c.h)} y2={y(c.l)} stroke={col} strokeWidth={2} />
            <rect x={x - step * 0.32} y={y(Math.max(c.o, c.c))} width={step * 0.64} height={Math.max(3, y(Math.min(c.o, c.c)) - y(Math.max(c.o, c.c)))} fill={col} />
          </g>
        );
      })}
    </svg>
  );
};

/** The five red days (22–26 Okt 2026) and the empty sixth slot. */
const Row = () => {
  const y = (p: number) => 1400 + (84100 - p) * 0.034;
  const x = (j: number) => 250 + j * 116;
  return (
    <svg width={1080} height={1920} style={{...abs, inset: 0}}>
      {OCT.slice(7, 12).map((c, j) => (
        <Candle key={j} x={x(j)} w={64} o={y(c.o)} c={y(c.c)} h={y(c.h)} l={y(c.l)} color={K.down} />
      ))}
      <rect x={x(5) - 40} y={y(80700) - 40} width={80} height={130} rx={10} fill="none" stroke={K.up} strokeWidth={4} strokeDasharray="12 9" />
      <text x={x(5)} y={y(80700) + 46} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={62} fill={K.up}>
        ?
      </text>
    </svg>
  );
};

export const Cover = () => (
  <AbsoluteFill style={{backgroundColor: K.night0}}>
    <Backdrop />
    <svg width={1080} height={1920} style={{...abs, inset: 0}}>
      <Wheel p={[540, 1010]} R={300} rot={-14} />
      <Ball p={[540 + 0.64 * 300 * Math.sin(((-14 + 36 * (360 / 37)) * Math.PI) / 180), 1010 - 0.64 * 300 * Math.cos(((-14 + 36 * (360 / 37)) * Math.PI) / 180)]} r={12} />
    </svg>
    <Row />
    <div style={{...abs, top: 262, left: 90, lineHeight: 0}}>
      <BrandLogo width={200} style={{opacity: 1}} />
    </div>
    <div style={{...abs, top: 392, left: 40, right: 40, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, color: colors.text, letterSpacing: '-0.02em', lineHeight: 1.06, textShadow: '0 4px 18px rgba(5,11,24,0.6)', ...outline(14)}}>
      <div style={{fontSize: 86, whiteSpace: 'nowrap'}}>Bitcoin merah 5 hari.</div>
      <div style={{fontSize: 86, whiteSpace: 'nowrap'}}>
        Besok <span style={{color: colors.light}}>pasti hijau?</span>
      </div>
    </div>
  </AbsoluteFill>
);
