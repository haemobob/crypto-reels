/**
 * Reel cover (1080×1920) in the film's whiteboard look (user, 8 Dec 2026, on cetak-uang: whiteboard style so it matches
 * the video, and a title that says what the video is about and hooks). Grid paper; the five marker specimens from the
 * film, numbered, each with its result bar from the one-year test (hammer 66/131, shooting star 56/112, engulfing
 * 191/388 and 211/410: all about half; the doji row shows its two move bars instead); the film's coin under them.
 * The title names the topic (the 5 famous candle patterns, tested on a year of Bitcoin) and the hook (a coin flip).
 * Everything that matters sits inside the centre 3:4 band (y 240–1680); the bottom of that band stays clear for
 * Instagram's view count. The logo sits on a navy plate (it needs a dark ground).
 */
import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {MK, Note, Paper} from '../../components/marker';
import {fonts} from '../../theme/typography';
import {BEAR, BULL, DOJI, HAMMER, type SK, SketchCandle, STAR} from './Film';

const abs = {position: 'absolute'} as const;

const Hl = ({children, color = MK.yellow}: {children: ReactNode; color?: string}) => (
  <span style={{position: 'relative', display: 'inline-block'}}>
    <span style={{position: 'absolute', left: -10, right: -10, top: '20%', bottom: '2%', background: color, opacity: 0.85, transform: 'rotate(-1.5deg)', borderRadius: 8}} />
    <span style={{position: 'relative'}}>{children}</span>
  </span>
);

const ROW: Array<{sk: SK[]; frac?: number}> = [
  {sk: HAMMER, frac: 66 / 131},
  {sk: STAR, frac: 56 / 112},
  {sk: BULL, frac: 191 / 388},
  {sk: BEAR, frac: 211 / 410},
  {sk: DOJI},
];
const CELL = 186;
const X0 = 540 - 2 * CELL;
const ROW_Y = 1040;
const SC = 0.3;

const Specimen = ({k}: {k: number}) => {
  const {sk, frac} = ROW[k];
  const bw = 140;
  return (
    <g transform={`translate(${X0 + k * CELL} ${ROW_Y})`}>
      <circle cy={-200} r={38} fill={MK.blue} stroke={MK.ink} strokeWidth={5} />
      <text y={-182} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={54} fill="#fff">
        {k + 1}
      </text>
      <g transform={`scale(${SC}) translate(0 -${k === 1 || k === 3 ? 60 : 90})`}>
        {sk.map((c, i) => (
          <SketchCandle key={i} c={c} f={100} hlAt={0} />
        ))}
      </g>
      {frac !== undefined ? (
        <g transform="translate(0 70)">
          <rect x={-bw / 2} y={0} width={bw} height={34} rx={9} fill="#fff" stroke={MK.ink} strokeWidth={4} />
          <rect x={-bw / 2 + 3} y={3} width={(bw - 6) * frac} height={28} rx={7} fill={MK.green} opacity={0.85} />
          <rect x={-bw / 2 + 3 + (bw - 6) * frac} y={3} width={(bw - 6) * (1 - frac)} height={28} rx={7} fill={MK.red} opacity={0.5} />
          <line x1={0} y1={-10} x2={0} y2={44} stroke={MK.ink} strokeWidth={4} strokeDasharray="7 6" />
        </g>
      ) : (
        <g transform="translate(0 70)">
          <rect x={-bw / 2} y={0} width={bw} height={14} rx={5} fill="#C9D6EA" stroke={MK.ink} strokeWidth={3} />
          <rect x={-bw / 2} y={20} width={bw * (0.47 / 0.54)} height={14} rx={5} fill={MK.blue} stroke={MK.ink} strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

const R = 190;
const Coin = () => (
  <g transform="translate(380 1360) rotate(-8)">
    <ellipse cx={14} cy={R + 26} rx={R * 0.9} ry={22} fill={MK.ink} opacity={0.1} />
    <circle r={R} fill="#E8FBF4" stroke={MK.ink} strokeWidth={11} />
    <circle r={R - 30} fill="none" stroke={MK.greenInk} strokeWidth={7} strokeDasharray="18 15" />
    <text y={-6} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={120} fill={MK.greenInk}>
      ▲
    </text>
    <text y={84} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={56} fill={MK.greenInk}>
      NAIK
    </text>
  </g>
);

export const Cover = () => (
  <AbsoluteFill style={{background: MK.paper}}>
    <Paper />
    <div style={{...abs, top: 262, left: 90, padding: '12px 16px', borderRadius: 12, background: 'rgba(5,11,24,0.94)', lineHeight: 0}}>
      <BrandLogo width={200} style={{opacity: 1}} />
    </div>
    <div style={{...abs, top: 372, left: 90, right: 60, fontFamily: fonts.heading, fontWeight: 800, color: MK.ink, letterSpacing: '-0.03em'}}>
      <div style={{fontSize: 60, lineHeight: 1.1}}>
        5 candle <span style={{color: MK.blue}}>wajib hafal</span>, diuji:
      </div>
      <div style={{fontSize: 124, lineHeight: 1.02, marginTop: 10}}>
        Cuma
        <br />
        <Hl>lempar koin?</Hl>
      </div>
    </div>
    <svg viewBox="0 0 1080 1920" style={{...abs, inset: 0, overflow: 'visible'}}>
      {ROW.map((_, k) => (
        <Specimen key={k} k={k} />
      ))}
      <Coin />
      <Note x={610} y={1365} f={100} at={0} size={104} rot={-4}>
        ≈ 50:50
      </Note>
      <Note x={622} y={1440} f={100} at={0} size={40} rot={-3} color={MK.grey} weight={700}>
        setahun Bitcoin
      </Note>
    </svg>
  </AbsoluteFill>
);
