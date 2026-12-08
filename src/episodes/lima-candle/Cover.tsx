/**
 * Reel cover (1080×1920). User, 8 Dec 2026: the first cover was "so weak, no hook, doesn't feel important". So: one
 * true claim in huge type, one big subject, a red verdict, and a stamp that says it was tested.
 *   a: "Pola candle lo cuma 50:50" over one giant hammer whose "naik?" promise is crossed out, with its real result
 *      (66 naik / 65 nggak of 131, the film's one-year test) as a big bar. Whiteboard look.
 *   b: "Hafal 5 candle ini? Hasilnya: lempar koin." The five specimens on a giant spinning coin.
 *   c: variant a on the navy ground (the older house style), for contrast in the grid.
 * Facts: a year of Binance BTC/USDT 1h, close 6 h later (episodes/lima-candle/sources.md). Everything that matters
 * sits inside y 240–1680; the logo sits on a navy plate (it needs a dark ground).
 */
import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {Highlighter, Mk, MK, Paper, roughLine, smooth} from '../../components/marker';
import {fonts} from '../../theme/typography';
import {BEAR, BULL, DOJI, HAMMER, type SK, SketchCandle, STAR} from './Film';

const abs = {position: 'absolute'} as const;

const Hl = ({children, color = MK.yellow}: {children: ReactNode; color?: string}) => (
  <span style={{position: 'relative', display: 'inline-block'}}>
    <span style={{position: 'absolute', left: -14, right: -14, top: '16%', bottom: '4%', background: color, opacity: 0.9, transform: 'rotate(-2deg)', borderRadius: 10}} />
    <span style={{position: 'relative'}}>{children}</span>
  </span>
);

/** A rubber stamp: "DIUJI · 8.760 CANDLE" in red. */
const Stamp = ({x, y, rot = -8, dark = false}: {x: number; y: number; rot?: number; dark?: boolean}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-215} y={-70} width={430} height={140} rx={14} fill={dark ? 'rgba(255,82,99,0.12)' : 'rgba(255,255,255,0.85)'} stroke={MK.red} strokeWidth={9} />
    <rect x={-201} y={-56} width={402} height={112} rx={8} fill="none" stroke={MK.red} strokeWidth={3} />
    <text y={-8} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={58} letterSpacing="0.06em" fill={MK.red}>
      DIUJI
    </text>
    <text y={44} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={38} letterSpacing="0.02em" fill={MK.red}>
      8.760 candle Bitcoin
    </text>
  </g>
);

/** One giant hammer, its "naik?" arrow crossed out, and its real result. */
const BigHammer = ({dark}: {dark: boolean}) => {
  const ink = dark ? '#FFFFFF' : MK.ink;
  const cx = 360;
  return (
    <g>
      {/* the two candles before it, falling */}
      <rect x={110} y={860} width={80} height={110} rx={10} fill={MK.red} opacity={0.5} stroke={ink} strokeWidth={6} />
      <line x1={150} y1={830} x2={150} y2={1000} stroke={ink} strokeWidth={7} strokeLinecap="round" opacity={0.6} />
      <rect x={220} y={950} width={80} height={110} rx={10} fill={MK.red} opacity={0.5} stroke={ink} strokeWidth={6} />
      <line x1={260} y1={925} x2={260} y2={1090} stroke={ink} strokeWidth={7} strokeLinecap="round" opacity={0.6} />
      {/* the hammer */}
      {!dark && <Highlighter x0={cx - 95} x1={cx + 95} y0={1000} y1={1430} t={1} seed={17} o={0.8} />}
      <line x1={cx} y1={1030} x2={cx} y2={1405} stroke={ink} strokeWidth={13} strokeLinecap="round" />
      <rect x={cx - 64} y={1040} width={128} height={80} rx={14} fill={MK.green} stroke={ink} strokeWidth={10} />
      {/* its promise: up */}
      <Mk d={roughLine([cx + 100, 1080], [cx + 230, 1080], 5, 1, 3)} t={1} color={MK.greenInk} w={14} />
      <Mk d={roughLine([cx + 230, 1080], [cx + 230, 830], 6, 1, 3)} t={1} color={MK.greenInk} w={14} />
      <Mk d={`M ${cx + 192} 872 L ${cx + 230} 826 L ${cx + 268} 872`} t={1} color={MK.greenInk} w={14} />
      <text x={cx + 290} y={900} fontFamily={fonts.heading} fontWeight={800} fontSize={84} fill={MK.greenInk}>
        naik?
      </text>
      {/* crossed out */}
      <Mk d={roughLine([cx + 160, 780], [cx + 560, 1010], 7, 3, 4)} t={1} color={MK.red} w={22} />
      <Mk d={roughLine([cx + 560, 780], [cx + 160, 1010], 8, 3, 4)} t={1} color={MK.red} w={22} />
      {/* the result */}
      <g transform="translate(520 1260)">
        <text x={0} y={-20} fontFamily={fonts.heading} fontWeight={800} fontSize={50} fill={MK.greenInk}>
          66 naik
        </text>
        <text x={470} y={-20} textAnchor="end" fontFamily={fonts.heading} fontWeight={800} fontSize={50} fill={MK.red}>
          65 nggak
        </text>
        <rect x={0} y={4} width={470} height={70} rx={14} fill="#fff" stroke={ink} strokeWidth={6} />
        <rect x={5} y={9} width={460 * (66 / 131)} height={60} rx={10} fill={MK.green} />
        <rect x={5 + 460 * (66 / 131)} y={9} width={460 * (65 / 131)} height={60} rx={10} fill={MK.red} opacity={0.55} />
        <line x1={235} y1={-6} x2={235} y2={86} stroke={ink} strokeWidth={5} strokeDasharray="10 8" />
      </g>
    </g>
  );
};

const ROW: SK[][] = [HAMMER, STAR, BULL, BEAR, DOJI];
/** Variant b: the five specimens in a row, and a giant coin mid-flip under them. */
const R = 250;
const BigCoin = () => (
  <g>
    {ROW.map((sk, k) => (
      <g key={k} transform={`translate(${168 + k * 186} ${1010 + (k === 1 || k === 3 ? 30 : 0)}) scale(0.3) translate(0 -100)`}>
        {sk.map((c, i) => (
          <SketchCandle key={i} c={c} f={100} hlAt={0} />
        ))}
      </g>
    ))}
    <g transform="translate(380 1340) rotate(-12)">
      <ellipse cx={20} cy={R + 70} rx={R * 0.85} ry={26} fill={MK.ink} opacity={0.1} />
      <g transform="scale(0.78 1)">
        <circle r={R} fill="#E8FBF4" stroke={MK.ink} strokeWidth={14} />
        <circle r={R - 38} fill="none" stroke={MK.greenInk} strokeWidth={9} strokeDasharray="24 20" />
        <text y={10} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={150} fill={MK.greenInk}>
          ▲
        </text>
        <text y={110} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={74} fill={MK.greenInk}>
          NAIK
        </text>
      </g>
    </g>
    {/* the flip: marker arcs */}
    <Mk d={smooth([[140, 1160], [90, 1340], [160, 1530]])} t={1} color={MK.ink} w={10} o={0.55} />
    <Mk d={smooth([[620, 1110], [680, 1290], [630, 1480]])} t={1} color={MK.ink} w={10} o={0.55} />
    <text x={690} y={1290} fontFamily={fonts.heading} fontWeight={800} fontSize={112} fill={MK.blue} transform="rotate(-4 690 1290)">
      50:50
    </text>
  </g>
);

export const Cover = ({variant = 'a'}: {variant?: 'a' | 'b' | 'c'}) => {
  const dark = variant === 'c';
  const ink = dark ? '#FFFFFF' : MK.ink;
  return (
    <AbsoluteFill style={{background: dark ? '#050B18' : MK.paper}}>
      {!dark && <Paper />}
      <div style={{...abs, top: 262, left: 90, padding: '12px 16px', borderRadius: 12, background: 'rgba(5,11,24,0.94)', lineHeight: 0}}>
        <BrandLogo width={200} style={{opacity: 1}} />
      </div>
      <div style={{...abs, top: 368, left: 84, right: 50, fontFamily: fonts.heading, fontWeight: 800, color: ink, letterSpacing: '-0.035em'}}>
        {variant === 'b' ? (
          <>
            <div style={{fontSize: 104, lineHeight: 1.02}}>Hafal 5 candle ini?</div>
            <div style={{fontSize: 150, lineHeight: 1.0, marginTop: 14}}>
              Hasilnya:
              <br />
              <Hl>
                <span style={{color: MK.red}}>lempar koin.</span>
              </Hl>
            </div>
          </>
        ) : (
          <>
            <div style={{fontSize: 118, lineHeight: 1.0}}>Pola candle lo</div>
            <div style={{fontSize: 152, lineHeight: 1.0, marginTop: 8, whiteSpace: 'nowrap'}}>
              cuma{' '}
              <Hl>
                <span style={{color: MK.red}}>50:50</span>
              </Hl>
            </div>
          </>
        )}
      </div>
      <svg viewBox="0 0 1080 1920" style={{...abs, inset: 0, overflow: 'visible'}}>
        {variant === 'b' ? <BigCoin /> : <BigHammer dark={dark} />}
        <Stamp x={variant === 'b' ? 800 : 770} y={variant === 'b' ? 1530 : 1520} dark={dark} />
      </svg>
    </AbsoluteFill>
  );
};
