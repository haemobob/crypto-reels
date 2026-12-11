/**
 * Reel cover (1080×1920) in the film's own look: the fable's night world, the monkey pulling at the coconut with its
 * fist inside, the blue rice in the hole, the moon behind. The title names the topic (why a losing coin is hard to
 * let go of) and ties it to the picture's grip.
 * Everything that matters sits inside the centre 3:4 band (y 240–1680); the bottom of that band stays clear for
 * Instagram's view count. The logo sits straight on the night sky (a dark ground).
 */
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {C} from './art';
import {FableWorld, World} from './Film';

const abs = {position: 'absolute'} as const;
const shadow = '0 4px 18px rgba(0,0,0,0.65)';

export const Cover = () => (
  <AbsoluteFill style={{backgroundColor: C.night0}}>
    <World keys={[{f: 0, x: 530, y: 1200, z: 1.75}]} f={30} id="cover">
      <FableWorld f={30} />
    </World>
    <div style={{...abs, top: 262, left: 90, lineHeight: 0}}>
      <BrandLogo width={200} style={{opacity: 1}} />
    </div>
    <div style={{...abs, top: 380, left: 80, right: 80, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, color: colors.text, letterSpacing: '-0.02em', textShadow: shadow}}>
      <div style={{fontSize: 92, lineHeight: 1.05}}>Kenapa koin rugi</div>
      <div style={{fontSize: 92, lineHeight: 1.05}}>
        susah <span style={{color: colors.electric}}>dilepas?</span>
      </div>
    </div>
  </AbsoluteFill>
);
