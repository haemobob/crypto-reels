/**
 * Reel cover / thumbnail (1080×1920). One scene, one tension: the crowd packed at the ice edge, the front penguin
 * leaning out over a brand-new coin floating on the water, and under it, in plain view, the leopard seal with its
 * mouth open. The viewer sees what the penguins can't. The title names the topic (a new coin) and asks the
 * film's question. Everything that matters sits inside the centre 3:4 band (y 240–1680); the bottom of that band
 * stays clear for Instagram's view count. (v2, 19 Dec 2026: the v1 cover's subjects were small, the seal a faint
 * dashed outline, and the bottom third empty.)
 */
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {Coin, EDGE_X, ICE_Y, K, Penguin, Seal, Sea, Shelf, Sky, WATER_Y} from './art';
import {type CK, World} from './cam';

const abs = {position: 'absolute'} as const;
const KEYS: CK[] = [{f: 0, x: 720, y: 1150, z: 1.28}];

// the crowd, front one first (leaning out over the edge), the rest pressing behind
const CROWD = [
  {x: EDGE_X - 30, s: 1.08, tilt: 24, look: -0.5},
  {x: EDGE_X - 112, s: 1.04, tilt: 10, look: -0.3},
  {x: EDGE_X - 186, s: 1.0, tilt: 6, look: -0.2},
  {x: EDGE_X - 256, s: 1.06, tilt: 3, look: 0},
  {x: EDGE_X - 330, s: 0.98, tilt: 0, look: 0},
  {x: EDGE_X - 400, s: 1.02, tilt: 0, look: 0},
];

const outline = (w: number) => ({WebkitTextStroke: `${w}px rgba(5,11,24,0.85)`, paintOrder: 'stroke fill'}) as const;

export const Cover = () => (
  <AbsoluteFill style={{backgroundColor: K.sky0}}>
    <World keys={KEYS} f={0} id="cover">
      <Sky id="c" />
      <Sea id="c" f={0} />
      {/* the seal: solid, big, mouth open, right under the coin */}
      <Seal p={[EDGE_X + 90, WATER_Y + 230]} s={0.86} flip={-1} jaw={0.75} bend={0.25} />
      <Shelf />
      {[...CROWD].reverse().map((c, i) => (
        <Penguin key={i} p={[c.x, ICE_Y]} s={1.15 * c.s} flip={1} tilt={c.tilt} look={c.look} />
      ))}
      {/* the bait: a new coin floating just off the edge, with a ring on the water */}
      <ellipse cx={EDGE_X + 150} cy={WATER_Y + 4} rx={70} ry={10} fill="none" stroke={K.seaHi} strokeWidth={3} opacity={0.8} />
      <Coin p={[EDGE_X + 150, WATER_Y - 22]} s={1.7} />
    </World>
    <div style={{...abs, top: 262, left: 90, lineHeight: 0}}>
      <BrandLogo width={200} style={{opacity: 1}} />
    </div>
    <div style={{...abs, top: 392, left: 40, right: 40, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, color: colors.text, letterSpacing: '-0.02em', lineHeight: 1.06, textShadow: '0 4px 18px rgba(5,11,24,0.6)', ...outline(14)}}>
      <div style={{fontSize: 86, whiteSpace: 'nowrap'}}>Koin baru lahir.</div>
      <div style={{fontSize: 86, whiteSpace: 'nowrap'}}>
        Lo mau <span style={{color: colors.light}}>nyebur duluan?</span>
      </div>
    </div>
  </AbsoluteFill>
);
