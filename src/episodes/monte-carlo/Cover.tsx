/**
 * Reel cover / thumbnail (1080×1920), in the channel's grid style: navy ground, the small logo on top, a bold title
 * with the key words in blue, one large central visual. Everything that matters sits inside the centre 3:4 band
 * (y 240–1680); the bottom of that band stays clear for Instagram's view count.
 *
 * Variants (user, 21 Dec 2026: the first title "Bitcoin merah 5 hari. Besok pasti hijau?" had no hook and no context):
 * - a: curiosity gap. "Kesalahan penjudi 1913 / masih diulang / trader Bitcoin": the wheel, its 26-black strip and,
 *      under it, Bitcoin's five real red days with the empty sixth slot (the two streaks the film pairs).
 * - b: contradiction on the real data. "Bitcoin merah 5 hari, / besoknya hijau. / Kok yang beli rugi?": the
 *      Binance daily chart 20 Okt – 22 Nov 2026, the five red days, the green day bought, the drop to −31,9%.
 * - c: the viewer. "Hitam 26 kali. / Mereka pasang merah. / Lo juga, di Bitcoin?": the wheel with the strip and the
 *      chips piled on red.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {Ball, Candle, Chips, K, Wheel} from './art';
import data from './data.json';

type Oct = {d: string; o: number; h: number; l: number; c: number};
const OCT = data.oct as Oct[];
const GREEN_K = 12; // 27 Okt 2026
const LOW_K = OCT.findIndex((c) => c.l === Math.min(...OCT.map((o) => o.l))); // 21 Nov 2026
const abs = {position: 'absolute'} as const;
const outline = (w: number) => ({WebkitTextStroke: `${w}px rgba(5,11,24,0.85)`, paintOrder: 'stroke fill'}) as const;
const blue = (t: string) => <span style={{color: colors.light}}>{t}</span>;

type Variant = 'a' | 'b' | 'c';
const TITLES: Record<Variant, ReactNode[]> = {
  a: [<>Kesalahan penjudi 1913</>, <>masih diulang</>, <>{blue('trader Bitcoin')}</>],
  b: [<>Bitcoin merah 5 hari,</>, <>besoknya {blue('hijau')}.</>, <>Kok yang beli {blue('rugi?')}</>],
  c: [<>Hitam 26 kali.</>, <>Mereka pasang {blue('merah')}.</>, <>Lo juga, di {blue('Bitcoin?')}</>],
};

/** Faint real candles behind (the Okt–Nov 2026 daily chart). */
const Backdrop = () => {
  const lo = Math.min(...OCT.map((c) => c.l));
  const hi = Math.max(...OCT.map((c) => c.h));
  const y = (p: number) => 1560 - ((p - lo) / (hi - lo)) * 1000;
  const step = 1080 / OCT.length;
  return (
    <svg width={1080} height={1920} style={{...abs, inset: 0, filter: 'blur(1.5px)', opacity: 0.18}}>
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

/** The paper result strip: 26 black results and the empty 27th box. */
const Strip = ({cx, y, box = 26, gap = 4}: {cx: number; y: number; box?: number; gap?: number}) => {
  const n = 27;
  const w = n * (box + gap) + 24;
  const x = (i: number) => cx - ((n - 1) * (box + gap)) / 2 + i * (box + gap);
  return (
    <g>
      <rect x={cx - w / 2} y={y - box / 2 - 14} width={w} height={box + 28} rx={8} fill={K.paper} />
      {Array.from({length: n}, (_, i) =>
        i < 26 ? (
          <circle key={i} cx={x(i)} cy={y} r={box * 0.4} fill={K.black} />
        ) : (
          <g key={i}>
            <rect x={x(i) - box / 2} y={y - box / 2} width={box} height={box} rx={5} fill="none" stroke={colors.blue} strokeWidth={2.4} strokeDasharray="5 4" />
            <text x={x(i)} y={y + 9} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={24} fill={colors.blue}>
              ?
            </text>
          </g>
        ),
      )}
    </g>
  );
};

/** Bitcoin's five red days (22–26 Okt 2026) and the empty sixth slot. */
const RedRow = ({top}: {top: number}) => {
  const y = (p: number) => top + (84400 - p) * 0.03;
  const x = (j: number) => 262 + j * 112;
  return (
    <g>
      {OCT.slice(7, 12).map((c, j) => (
        <Candle key={j} x={x(j)} w={60} o={y(c.o)} c={y(c.c)} h={y(c.h)} l={y(c.l)} color={K.down} />
      ))}
      <rect x={x(5) - 38} y={y(80700) - 40} width={76} height={122} rx={10} fill="none" stroke={K.up} strokeWidth={4} strokeDasharray="12 9" />
      <text x={x(5)} y={y(80700) + 44} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={58} fill={K.up}>
        ?
      </text>
    </g>
  );
};

const ballAt = (cx: number, cy: number, R: number, rot: number, pocket: number): [number, number] => {
  const a = ((rot + pocket * (360 / 37)) * Math.PI) / 180;
  return [cx + 0.64 * R * Math.sin(a), cy - 0.64 * R * Math.cos(a)];
};

/** a: the wheel, the 26-black strip, then Bitcoin's five red days. */
const VisualA = () => (
  <svg width={1080} height={1920} style={{...abs, inset: 0}}>
    <Wheel p={[540, 935]} R={235} rot={-14} />
    <Ball p={ballAt(540, 935, 235, -14, 36)} r={10} />
    <Strip cx={540} y={1238} />
    <RedRow top={1336} />
  </svg>
);

/** b: the real Okt–Nov chart: five red days, the green day bought, the fall to the 21 Nov low. */
const VisualB = () => {
  const ks = OCT.map((_, k) => k).filter((k) => k >= 5 && k <= LOW_K + 1);
  const hi = Math.max(...ks.map((k) => OCT[k].h));
  const lo = OCT[LOW_K].l;
  const y = (p: number) => 800 + ((hi - p) / (hi - lo)) * 660;
  const step = 860 / ks.length;
  const x = (k: number) => 110 + (k - ks[0]) * step + step / 2;
  const w = step * 0.62;
  const g = OCT[GREEN_K];
  const gy = y(g.c);
  const ly = y(lo);
  const ax = x(LOW_K) + 34;
  const pct = ((1 - lo / g.c) * 100).toFixed(1).replace('.', ',');
  const boxTop = y(84900) - 14;
  const boxBot = y(79300) + 14;
  return (
    <svg width={1080} height={1920} style={{...abs, inset: 0}}>
      {/* the five red days */}
      <rect x={x(7) - step * 0.5 - 4} y={boxTop} width={step * 5 + 8} height={boxBot - boxTop} rx={10} fill="none" stroke={colors.negative} strokeWidth={3} opacity={0.8} />
      <text x={x(9)} y={boxTop - 18} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={32} fill={colors.negative}>
        5 hari merah
      </text>
      {ks.map((k) => {
        const c = OCT[k];
        const key = k >= 7 && k <= GREEN_K;
        return <Candle key={k} x={x(k)} w={w} o={y(c.o)} c={y(c.c)} h={y(c.h)} l={y(c.l)} color={c.c >= c.o ? K.up : K.down} opacity={key ? 1 : 0.5} />;
      })}
      {/* bought on the green day, then the fall */}
      <line x1={x(GREEN_K)} y1={gy} x2={ax} y2={gy} stroke={colors.light} strokeWidth={3} strokeDasharray="10 8" />
      <line x1={ax} y1={gy} x2={ax} y2={ly} stroke={colors.negative} strokeWidth={5} />
      <path d={`M ${ax - 16} ${ly - 22} L ${ax} ${ly} L ${ax + 16} ${ly - 22}`} fill="none" stroke={colors.negative} strokeWidth={5} />
      <circle cx={x(GREEN_K)} cy={gy} r={13} fill={colors.blue} stroke="#FFFFFF" strokeWidth={3} />
      <text x={x(GREEN_K) + 18} y={boxBot + 44} textAnchor="end" fontFamily={fonts.heading} fontWeight={700} fontSize={32} fill={colors.light}>
        beli, 27 Okt
      </text>
      <text x={130} y={ly - 20} textAnchor="start" fontFamily={fonts.mono} fontWeight={800} fontSize={120} fill={colors.negative}>
        {`−${pct}%`}
      </text>
      <text x={ax + 20} y={ly + 44} textAnchor="end" fontFamily={fonts.heading} fontWeight={700} fontSize={30} fill={colors.negative}>
        21 Nov
      </text>
    </svg>
  );
};

/** c: the wheel with its 26-black strip and the chips piled on red. */
const VisualC = () => (
  <svg width={1080} height={1920} style={{...abs, inset: 0}}>
    <Wheel p={[540, 990]} R={260} rot={-14} />
    <Ball p={ballAt(540, 990, 260, -14, 36)} r={11} />
    <Strip cx={540} y={1320} />
    {/* the red bet: a red diamond with chips piled round it */}
    <path d="M 540 1400 L 680 1470 L 540 1540 L 400 1470 Z" fill={K.red} stroke={K.night0} strokeWidth={3} />
    {[
      [392, 1440],
      [440, 1528],
      [560, 1570],
      [668, 1520],
      [702, 1430],
      [610, 1392],
      [480, 1392],
    ].map(([cx, cy], i) => (
      <Chips key={i} p={[cx, cy]} n={3 + (i % 3)} s={1.15} />
    ))}
  </svg>
);

export const Cover = ({variant = 'b'}: {variant?: Variant}) => (
  <AbsoluteFill style={{backgroundColor: K.night0}}>
    {variant !== 'b' && <Backdrop />}
    {variant === 'a' ? <VisualA /> : variant === 'b' ? <VisualB /> : <VisualC />}
    <div style={{...abs, top: 262, left: 90, lineHeight: 0}}>
      <BrandLogo width={200} style={{opacity: 1}} />
    </div>
    <div style={{...abs, top: 372, left: 40, right: 40, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, color: colors.text, letterSpacing: '-0.02em', textShadow: '0 4px 18px rgba(5,11,24,0.6)', ...outline(14)}}>
      {TITLES[variant].map((line, i) => (
        <div key={i} style={{fontSize: 80, lineHeight: 1.08, whiteSpace: 'nowrap'}}>
          {line}
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
