/**
 * Reel cover (1080×1920) in the film's own look: the anglerfish in the deep with its lure lit and a small fish
 * swimming up to the light. The title names the scheme and what the picture teaches (how a Ponzi lures its victims). Everything that matters sits inside the centre 3:4 band (y 240–1680); the bottom of that band stays
 * clear for Instagram's view count. The logo sits straight on the dark sea.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {D, Deep} from './art';
import {camAt, type CK, World} from './cam';
import {FableWorld} from './Film';

const abs = {position: 'absolute'} as const;
const shadow = '0 4px 18px rgba(0,0,0,0.75)';
const F = 6;
const KEYS: CK[] = [{f: 0, x: 690, y: 860, z: 1.62}];
const blue = (t: string) => <span style={{color: colors.electric}}>{t}</span>;

/** Title options (user, 14 Dec 2026: the cover should name Ponzi and teach, not repeat the 10% hook). */
const TITLES: Record<'A' | 'B' | 'C' | 'D' | 'E', ReactNode[]> = {
  A: [<>Cara skema {blue('Ponzi')}</>, <>mancing korbannya</>],
  B: [<>Skema {blue('Ponzi')}:</>, <>untungnya dibayar</>, <>pakai duit {blue('siapa?')}</>],
  C: [<>Kenapa skema {blue('Ponzi')}</>, <>pasti {blue('runtuh?')}</>],
  D: [<>Untung {blue('10%')} tiap bulan?</>, <>Bisa jadi umpan</>, <>skema {blue('Ponzi')}</>],
  E: [<>Skema {blue('Ponzi')},</>, <>dijelasin seekor ikan</>],
};
const PICK: keyof typeof TITLES = 'A';

export const Cover = () => {
  const cam = camAt(KEYS, F);
  return (
    <AbsoluteFill style={{backgroundColor: D.sea0}}>
      <Deep cam={cam} f={F} light={1} id="cover-deep" />
      <World keys={KEYS} f={F} id="cover">
        <defs>
          <radialGradient id="phone-halo">
            <stop offset="0" stopColor={colors.light} stopOpacity={0.45} />
            <stop offset="1" stopColor={colors.blue} stopOpacity={0} />
          </radialGradient>
        </defs>
        <FableWorld f={F} z={cam.z} />
      </World>
      <div style={{...abs, top: 262, left: 90, lineHeight: 0}}>
        <BrandLogo width={200} style={{opacity: 1}} />
      </div>
      <div style={{...abs, top: 384, left: 70, right: 70, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, color: colors.text, letterSpacing: '-0.02em', textShadow: shadow}}>
        {TITLES[PICK].map((line, i) => (
          <div key={i} style={{fontSize: TITLES[PICK].length > 2 ? 84 : 92, lineHeight: 1.06}}>
            {line}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
