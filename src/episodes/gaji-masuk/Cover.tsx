/**
 * Reel cover (1080×1920). User, 10 Dec 2026: "the thumbnail should really show what it is about". So the cover shows
 * the story itself: the two tenants from the film at the end of it (Raka crying after the forced sale, Bima calm with his
 * coffee), with the outcome under each. Same navy night look as the film.
 *   a: "Gaji sama. Nasib beda." over the two of them side by side.
 *   b: "Gajian langsung all-in crypto?" over Raka alone, with the rent note and the BTC box at −30%.
 *   c: variant a's picture with "Gaji sama, BTC sama. Cuma satu yang terpaksa jual."
 * All amounts are the film's illustration (ILUSTRASI). Everything that matters sits inside y 240–1680.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {faceOf, HouseWorld} from './Film';
import {SH} from './schedule';

const abs = {position: 'absolute'} as const;
const RED = colors.negative;
const GREEN = colors.positive;
const YELLOW = '#FFD84D';
/** The film's end: Raka crying with tears, Bima smiling over his mug. */
const F = SH.end[0] + 50;

const Hl = ({children, color = YELLOW, ink = '#0B1220'}: {children: ReactNode; color?: string; ink?: string}) => (
  <span style={{position: 'relative', display: 'inline-block'}}>
    <span style={{position: 'absolute', left: -12, right: -12, top: '12%', bottom: '2%', background: color, transform: 'rotate(-2deg)', borderRadius: 10}} />
    <span style={{position: 'relative', color: ink}}>{children}</span>
  </span>
);

/** A window onto one room of the film, zoomed onto that tenant. */
const Portrait = ({r, x, y, w, h, z}: {r: number; x: number; y: number; w: number; h: number; z: number}) => {
  const [fx, fy] = faceOf(r, F);
  const id = `clip${r}${x}`;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={x} y={y} width={w} height={h} rx={28} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${x + w / 2} ${y + h * 0.4}) scale(${z}) translate(${-fx - (r === 0 ? -14 : 18)} ${-fy - 20})`}>
          <HouseWorld f={F} />
        </g>
      </g>
      <rect x={x} y={y} width={w} height={h} rx={28} fill="none" stroke={r === 0 ? RED : GREEN} strokeWidth={8} />
    </g>
  );
};

const Stamp = ({x, y, rot, color, top, bottom, w = 380}: {x: number; y: number; rot: number; color: string; top: string; bottom?: string; w?: number}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2} y={bottom ? -64 : -44} width={w} height={bottom ? 128 : 88} rx={14} fill="rgba(6,16,31,0.88)" stroke={color} strokeWidth={9} />
    <text y={bottom ? -8 : 18} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={54} letterSpacing="0.04em" fill={color}>
      {top}
    </text>
    {bottom && (
      <text y={44} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={44} fill={color}>
        {bottom}
      </text>
    )}
  </g>
);

const Caption = ({x, color, small, big}: {x: number; color: string; small: string; big: string}) => (
  <div style={{...abs, left: x, width: 460, top: 1450, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800}}>
    <div style={{fontSize: 36, color: colors.muted, letterSpacing: '0.02em'}}>{small}</div>
    <div style={{fontSize: 52, color, lineHeight: 1.05, marginTop: 4}}>{big}</div>
  </div>
);

/** The two of them side by side (variants a and c). */
const Duel = () => (
  <>
    <svg viewBox="0 0 1080 1920" style={{...abs, inset: 0}}>
      <Portrait r={0} x={60} y={700} w={470} h={720} z={4.2} />
      <Portrait r={1} x={550} y={700} w={470} h={720} z={4.2} />
      <Stamp x={295} y={1330} rot={-8} color={RED} top="JUAL RUGI" bottom="−Rp1,8 jt" w={360} />
      <Stamp x={785} y={1340} rot={6} color={GREEN} top="KOS LUNAS" w={330} />
    </svg>
    <Caption x={65} color={RED} small="Semua ke BTC" big="Terpaksa jual" />
    <Caption x={555} color={GREEN} small="Sisihin uang hidup" big="BTC bisa nunggu" />
  </>
);

/** Raka alone, the rent note and the BTC box in front of him (variant b). */
const Alone = () => {
  const [fx, fy] = faceOf(0, F);
  return (
    <svg viewBox="0 0 1080 1920" style={{...abs, inset: 0}}>
      <defs>
        <clipPath id="solo">
          <rect x={60} y={660} width={960} height={900} rx={32} />
        </clipPath>
      </defs>
      <g clipPath="url(#solo)">
        <g transform={`translate(560 ${660 + 900 * 0.42}) scale(5.2) translate(${-fx - 40} ${-fy - 24})`}>
          <HouseWorld f={F} />
        </g>
      </g>
      <rect x={60} y={660} width={960} height={900} rx={32} fill="none" stroke={RED} strokeWidth={8} />
      {/* the rent note */}
      <g transform="translate(330 1420) rotate(-6)">
        <rect x={-250} y={-118} width={500} height={236} rx={10} fill="#FBFBF7" />
        <text x={-216} y={-50} fontFamily={fonts.body} fontWeight={700} fontSize={36} fill="#5B6B86">
          Bayar kos besok ya
        </text>
        <text x={-216} y={32} fontFamily={fonts.heading} fontWeight={800} fontSize={66} fill="#0B1220">
          Rp2.000.000
        </text>
        <text x={-216} y={86} fontFamily={fonts.body} fontWeight={600} fontSize={30} fill="#8A97B0">
          Ibu kos
        </text>
      </g>
      {/* the BTC box, down 30% */}
      <g transform="translate(800 1450) rotate(5)">
        <rect x={-180} y={-104} width={360} height={208} rx={16} fill="#0A1222" stroke={colors.blue} strokeWidth={10} />
        <g transform="translate(-180 -136)">
          <rect width={124} height={44} rx={12} fill={colors.blue} />
          <circle cx={26} cy={22} r={15} fill="#F7931A" />
          <text x={26} y={29} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={20} fill="#FFFFFF">
            ₿
          </text>
          <text x={50} y={31} fontFamily={fonts.heading} fontWeight={800} fontSize={26} fill="#FFFFFF">
            BTC
          </text>
        </g>
        <text y={30} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={104} fill={RED}>
          −30%
        </text>
      </g>
    </svg>
  );
};

export const Cover = ({variant = 'a'}: {variant?: 'a' | 'b' | 'c'}) => (
  <AbsoluteFill style={{background: colors.bg}}>
    <svg viewBox="0 0 1080 1920" style={{...abs, inset: 0}}>
      {Array.from({length: 60}, (_, i) => (
        <circle key={i} cx={(i * 263) % 1080} cy={(i * 131) % 1920} r={i % 4 === 0 ? 3 : 2} fill="#FFFFFF" opacity={0.18} />
      ))}
    </svg>
    <div style={{...abs, top: 262, left: 90, lineHeight: 0}}>
      <BrandLogo width={210} style={{opacity: 1}} />
    </div>
    <div style={{...abs, top: 360, left: 84, right: 60, fontFamily: fonts.heading, fontWeight: 800, color: colors.text, letterSpacing: '-0.035em'}}>
      {variant === 'a' && (
        <>
          <div style={{fontSize: 136, lineHeight: 1.0}}>Gaji sama.</div>
          <div style={{fontSize: 136, lineHeight: 1.05, marginTop: 6}}>
            Nasib <Hl>beda.</Hl>
          </div>
        </>
      )}
      {variant === 'b' && (
        <>
          <div style={{fontSize: 112, lineHeight: 1.0}}>Gajian langsung</div>
          <div style={{fontSize: 136, lineHeight: 1.05, marginTop: 8, whiteSpace: 'nowrap'}}>
            <Hl>all-in</Hl> crypto?
          </div>
        </>
      )}
      {variant === 'c' && (
        <>
          <div style={{fontSize: 92, lineHeight: 1.02}}>Gaji sama, BTC sama.</div>
          <div style={{fontSize: 92, lineHeight: 1.05, marginTop: 10}}>
            Cuma satu yang <Hl>terpaksa jual.</Hl>
          </div>
        </>
      )}
    </div>
    {variant === 'b' ? <Alone /> : <Duel />}
    <div style={{...abs, right: 70, top: variant === 'b' ? 1580 : 1640, fontFamily: fonts.body, fontWeight: 600, fontSize: 24, color: colors.muted}}>Ilustrasi</div>
  </AbsoluteFill>
);
