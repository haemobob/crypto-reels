/**
 * Reel cover (1080×1920) in the film's whiteboard look (user, 8 Dec 2026: "make it whiteboard style so consistent with
 * the video"; the title must say what the video is about and hook). Grid paper, the film's own marker drawings: a
 * printing press spews notes into a price tag that reads "harga naik 635%" (Indonesia, 1966: the real figure from the
 * film, Jurnal UGM), with a red marker line shooting up behind it. The title names the topic (money printing raises
 * prices) and turns it on the viewer's coin, which is where the film goes.
 * Everything that matters sits inside the centre 3:4 band (y 240–1680); the bottom of that band stays clear for
 * Instagram's view count. The logo sits on a navy plate (it needs a dark ground).
 *
 * `variant` "b" is the plain topic question ("Kenapa cetak uang bikin harga naik?"), for an A/B look at the grid.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {Highlighter, Mk, MK, Paper, roughLine, smooth} from '../../components/marker';
import {fonts} from '../../theme/typography';
import {Bill, Press} from './Film';

const abs = {position: 'absolute'} as const;
const DY = 80; // the picture sits a little lower than on the navy cover, under the taller title

const Hl = ({children, color = MK.yellow}: {children: ReactNode; color?: string}) => (
  <span style={{position: 'relative', display: 'inline-block'}}>
    <span style={{position: 'absolute', left: -10, right: -10, top: '20%', bottom: '2%', background: color, opacity: 0.85, transform: 'rotate(-1.5deg)', borderRadius: 8}} />
    <span style={{position: 'relative'}}>{children}</span>
  </span>
);

/** Notes fly out of the press along a curve, growing as they come toward the viewer. */
const bez = (t: number, p0: number[], p1: number[], p2: number[]) => [0, 1].map((k) => (1 - t) ** 2 * p0[k] + 2 * (1 - t) * t * p1[k] + t * t * p2[k]);
const STREAM = Array.from({length: 8}, (_, i) => {
  const t = 0.1 + (i / 7) * 0.84;
  const [x, y] = bez(t, [270, 1190 + DY], [150, 780 + DY], [600, 720 + DY]);
  const w = 130 + t * 100;
  return {x, y, w, h: w * 0.46, rot: -28 + t * 40 + (i % 2 ? 9 : -7)};
});

/** The price tag, in marker: the real 1966 figure. */
const TAG = 'M -200 -250 L 250 -250 Q 270 -250 270 -230 L 270 230 Q 270 250 250 250 L -200 250 L -280 0 Z';
const Tag = () => (
  <g transform={`translate(745 ${1080 + DY}) rotate(-7) scale(0.93)`}>
    <path d={TAG} fill={MK.ink} opacity={0.12} transform="translate(12 16)" />
    <path d={TAG} fill="#FFFFFF" />
    <Mk d={TAG} t={1} color={MK.ink} w={9} />
    <circle cx={-205} cy={0} r={20} fill={MK.paper} stroke={MK.ink} strokeWidth={6} />
    <text x={38} y={-150} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={56} letterSpacing="0.01em" fill={MK.ink}>
      HARGA NAIK
    </text>
    <Highlighter x0={-150} x1={240} y0={-78} y1={64} t={1} seed={66} o={0.9} />
    <text x={44} y={42} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={160} letterSpacing="-0.03em" fill={MK.red}>
      635%
    </text>
    <text x={38} y={128} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={48} fill={MK.ink}>
      dalam 1 tahun
    </text>
    <text x={38} y={194} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={42} fill={MK.grey}>
      Indonesia, 1966
    </text>
  </g>
);

/** Prices shooting up behind the tag: a red marker line with a head. */
const RISE: Array<[number, number]> = [
  [520, 1470],
  [610, 1395],
  [680, 1425],
  [790, 1290],
  [850, 1320],
  [960, 830],
  [990, 850],
  [1030, 700],
].map(([x, y]) => [x, y + DY]);

export const Cover = ({variant = 'a'}: {variant?: 'a' | 'b'}) => (
  <AbsoluteFill style={{background: MK.paper}}>
    <Paper />
    <div style={{...abs, top: 262, left: 90, padding: '12px 16px', borderRadius: 12, background: 'rgba(5,11,24,0.94)', lineHeight: 0}}>
      <BrandLogo width={200} style={{opacity: 1}} />
    </div>
    <div style={{...abs, top: 372, left: 90, right: 60, fontFamily: fonts.heading, fontWeight: 800, color: MK.ink, letterSpacing: '-0.03em'}}>
      {variant === 'a' ? (
        <>
          <div style={{fontSize: 60, lineHeight: 1.1, color: MK.ink}}>
            Uang dicetak, harga <span style={{color: MK.red}}>naik.</span>
          </div>
          <div style={{fontSize: 118, lineHeight: 1.02, marginTop: 10}}>
            Koin lo
            <br />
            <Hl>
              <span style={{color: MK.blue}}>dicetak</span> juga?
            </Hl>
          </div>
        </>
      ) : (
        <div style={{fontSize: 104, lineHeight: 1.04}}>
          Kenapa <Hl>cetak uang</Hl>
          <br />
          bikin harga <span style={{color: MK.red}}>naik?</span>
        </div>
      )}
    </div>
    <svg viewBox="0 0 1080 1920" style={{...abs, inset: 0, overflow: 'visible'}}>
      <Mk d={smooth(RISE)} t={1} color={MK.red} w={20} />
      <Mk d={`M ${1000} ${712 + DY} L ${1034} ${690 + DY} L ${1048} ${742 + DY}`} t={1} color={MK.red} w={20} />
      <Press x={270} y={1480 + DY} w={330} h={270} f={100} at={0} label="CETAK" spin={0.08} />
      {STREAM.map((b, i) => (
        <Bill key={i} x={b.x} y={b.y} w={b.w} h={b.h} label="" f={100} at={0} rot={b.rot} seed={i * 7 + 3} />
      ))}
      <Mk d={roughLine([120, 1500 + DY], [460, 1500 + DY], 9, 2, 6)} t={1} color={MK.ink} w={5} o={0.35} />
      <Tag />
    </svg>
  </AbsoluteFill>
);
