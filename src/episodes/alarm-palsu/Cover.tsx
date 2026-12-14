/**
 * Reel cover / thumbnail (1080×1920) in the film's own look: the drongo on its branch calling (blue rings), a dashed
 * hawk in the sky, the meerkat with its scorpion, and sand with no shadow. The title names the topic and what the
 * viewer learns (user, 14 Dec 2026: thumbnails name the topic and teach or hook). Everything that matters sits inside
 * the centre 3:4 band (y 240–1680); the bottom of that band stays clear for Instagram's view count.
 */
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {K} from './art';
import {type CK, World} from './cam';
import {FableWorld} from './Film';
import {T} from './timeline';

const abs = {position: 'absolute'} as const;
const shadow = '0 4px 18px rgba(0,0,0,0.75)';
const F = T.teriak1 + 30;
const KEYS: CK[] = [{f: 0, x: 500, y: 1060, z: 1.05}];

export const Cover = () => (
  <AbsoluteFill style={{backgroundColor: K.sky0}}>
    <World keys={KEYS} f={F} id="cover">
      <FableWorld f={F} />
    </World>
    <div style={{...abs, top: 262, left: 90, lineHeight: 0}}>
      <BrandLogo width={200} style={{opacity: 1}} />
    </div>
    <div style={{...abs, top: 384, left: 70, right: 70, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, color: colors.text, letterSpacing: '-0.02em', textShadow: shadow}}>
      <div style={{fontSize: 84, lineHeight: 1.06, whiteSpace: 'nowrap'}}>
        Cara bedain <span style={{color: colors.electric}}>FUD</span>
      </div>
      <div style={{fontSize: 84, lineHeight: 1.06, whiteSpace: 'nowrap'}}>sama bahaya beneran</div>
    </div>
  </AbsoluteFill>
);
