import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {fonts} from '../../theme/typography';
import {TANKS} from './sim';
import {C, Tank} from './World';

/**
 * Reel cover (1080×1920) in the grid style: navy ground, small logo on top, a bold two-line question with the key
 * words in blue, one central comparison: the first 100 juta tank (74 of its dots are deposits) beside the tenth
 * (mostly growth), both fed by the same pipe. Everything that matters sits inside the centre 3:4 band (y 240–1680);
 * the bottom of that band stays clear for Instagram's view count.
 */
const abs = {position: 'absolute'} as const;
const S = 0.92;
const TY = 1010;

export const Cover = () => (
  <AbsoluteFill style={{background: `radial-gradient(80% 50% at 50% 50%, #10264d 0%, ${C.bg} 70%)`}}>
    <div style={{...abs, top: 268, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <BrandLogo width={250} />
    </div>
    <div style={{...abs, top: 380, left: 40, right: 40, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, fontSize: 92, whiteSpace: 'nowrap', lineHeight: 1.04, letterSpacing: '-0.02em', color: '#fff'}}>
      <span style={{color: C.deep}}>100 JUTA PERTAMA</span>
      <br />
      KOK PALING LAMA?
    </div>
    <svg viewBox="0 0 1080 1920" style={{...abs, inset: 0}}>
      {/* The same deposit pipe feeds both tanks. */}
      <rect x={150} y={TY - 262 * S - 30} width={780} height={40} rx={20} fill="#13284D" stroke="#2A4677" strokeWidth={3} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx={200 + i * 136} cy={TY - 262 * S - 10} r={8} fill={C.blue} />
      ))}
      <Tank x={290} y={TY} s={S} lit={100} blue={TANKS[0].blue} f={0} k={1} gear nozzle={1} label="6 tahun+" labelO={1} sub="100 juta ke-1" />
      <Tank x={790} y={TY} s={S} lit={100} blue={TANKS[9].blue} f={0} k={10} nozzle={1} label="1 tahun" labelO={1} sub="100 juta ke-10" />
    </svg>
    <div style={{...abs, top: 1500, left: 0, right: 0, textAlign: 'center', fontFamily: fonts.body, fontWeight: 500, fontSize: 30, color: C.muted}}>
      Setoran sama: Rp1 juta sebulan
    </div>
    <div style={{...abs, top: 1548, left: 0, right: 0, textAlign: 'center', fontFamily: fonts.body, fontWeight: 500, fontSize: 24, color: '#6F84A8'}}>Simulasi</div>
  </AbsoluteFill>
);
