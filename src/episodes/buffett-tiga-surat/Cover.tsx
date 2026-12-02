import {AbsoluteFill, Img, staticFile} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {fonts} from '../../theme/typography';
import {MiniLetter} from './Film';

/**
 * Reel cover (1080×1920) in the grid style: navy ground, small logo on top, a bold two-line question with the key
 * words in blue, one central subject (his real photo, the tribute) with the three letters it is built on below.
 * Everything that matters sits inside the centre 3:4 band (y 240–1680); the bottom of that band stays clear for
 * Instagram's view count.
 */
const C = {blue: '#1677FF', light: '#75C7FF', muted: '#A8BDD8', navy: '#0B1730', bg: '#050B18'};
const abs = {position: 'absolute'} as const;

export const Cover = () => (
  <AbsoluteFill style={{background: `radial-gradient(80% 50% at 50% 46%, #10264d 0%, ${C.bg} 70%)`}}>
    <div style={{...abs, top: 268, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <BrandLogo width={250} />
    </div>
    <div style={{...abs, top: 380, left: 40, right: 40, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, fontSize: 94, whiteSpace: 'nowrap', lineHeight: 1.02, letterSpacing: '-0.02em', color: '#fff'}}>
      <span style={{color: C.blue}}>3 ATURAN</span> BUFFETT
      <br />
      BUAT CRYPTO?
    </div>
    {/* Photo card. */}
    <div style={{...abs, left: 290, top: 640, width: 500, height: 560, borderRadius: 30, overflow: 'hidden', background: C.navy, boxShadow: `0 0 0 3px ${C.blue}, 0 40px 90px rgba(0,0,0,0.6)`}}>
      <Img src={staticFile('episodes/buffett-tiga-surat/buffett-2015.jpg')} style={{...abs, left: 0, top: 0, width: 500, height: 450, objectFit: 'cover', objectPosition: '55% 28%'}} />
      <div style={{...abs, left: 28, top: 466, fontFamily: fonts.heading, fontWeight: 800, fontSize: 38, color: '#fff'}}>Warren E. Buffett</div>
      <div style={{...abs, left: 28, top: 512, fontFamily: fonts.mono, fontWeight: 500, fontSize: 26, color: C.light}}>1930–2026</div>
    </div>
    {/* The three letters, fanned below the card. */}
    {[0, 1, 2].map((i) => {
      const d = i - 1;
      return <MiniLetter key={i} i={i} style={{left: 540 + d * 300, top: 1372 + Math.abs(d) * 24, transform: `rotate(${d * 7}deg) scale(0.82)`}} />;
    })}
  </AbsoluteFill>
);
