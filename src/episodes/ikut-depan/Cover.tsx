/**
 * Reel cover (1080×1920) in the film's own look: Fabre's pot at night with the ring of caterpillars on its rim and
 * the blue loop arrow going round them. The title asks the hook's question. Everything that matters sits inside the
 * centre 3:4 band (y 240–1680); the bottom of that band stays clear for Instagram's view count. The logo sits straight
 * on the dark sky.
 */
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {D} from './art';
import {camAt, type CK, World} from './cam';
import {FableWorld} from './Film';
import {T} from './timeline';

const abs = {position: 'absolute'} as const;
const shadow = '0 4px 18px rgba(0,0,0,0.75)';
const F = T.muter1 + 10;
const KEYS: CK[] = [{f: 0, x: 560, y: 1080, z: 1.15}];

export const Cover = () => {
  const cam = camAt(KEYS, F);
  return (
    <AbsoluteFill style={{backgroundColor: D.night0}}>
      <World keys={KEYS} f={F} id="cover">
        <FableWorld f={F} z={cam.z} />
      </World>
      <div style={{...abs, top: 262, left: 90, lineHeight: 0}}>
        <BrandLogo width={200} style={{opacity: 1}} />
      </div>
      <div style={{...abs, top: 384, left: 70, right: 70, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, color: colors.text, letterSpacing: '-0.02em', textShadow: shadow}}>
        <div style={{fontSize: 96, lineHeight: 1.05}}>Beli karena</div>
        <div style={{fontSize: 96, lineHeight: 1.05}}>
          <span style={{color: colors.electric}}>semua beli?</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
