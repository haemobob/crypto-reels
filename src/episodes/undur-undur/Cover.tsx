/**
 * Reel cover (1080×1920): the film's own first moment. The ant at the edge with its "50x" beside it, the jaws open at the
 * bottom of the pit. Everything that matters sits inside the centre 3:4 band (y 240–1680).
 *
 * - a: curiosity with context: the guess about Bitcoin was right, so why is the money gone?
 * - b: the leverage question: how far can Bitcoin fall before a 50x position is gone?
 */
import {ThreeCanvas} from '@remotion/three';
import type {ReactNode} from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import * as THREE from 'three';
import {BrandLogo} from '../../components/BrandLogo';
import {fontsReady, useAssets3D} from '../../three/assets';
import {FlightPost, FlyCamera, type FlyKey} from '../../three/flight';
import {loadFont, text3D} from '../../three/kit';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {HAZE} from './Sky';
import {Hunt} from './Pit';

const abs = {position: 'absolute'} as const;
const blue = (t: string) => <span style={{color: '#8fd0ff'}}>{t}</span>;
const red = (t: string) => <span style={{color: '#ff6b79'}}>{t}</span>;
type Variant = 'a' | 'b';
const TITLES: Record<Variant, ReactNode[]> = {
  a: [<>Tebakan {blue('Bitcoin')} bener,</>, <>kenapa modal lo</>, <>tetap {red('habis')}?</>],
  b: [<>Pakai {blue('leverage 50x')},</>, <>Bitcoin turun berapa</>, <>modal lo {red('habis')}?</>],
};
const CAM = {pos: [0.5, 1.95, 4.25] as [number, number, number], look: [0.14, 0.0, 1.35] as [number, number, number], fov: 48, roll: 0.02};
const SHOT: FlyKey[][] = [[{f: 0, ...CAM}, {f: 1, ...CAM}]];

export const Cover = ({variant = 'a'}: {variant?: Variant}) => {
  const lev = useAssets3D(async () => {
    await fontsReady();
    return text3D(await loadFont(staticFile('fonts/typeface/InterTight-800.json')), '50x', {size: 0.27, depth: 0.08, bevel: 0.008});
  }, 'undur-undur-cover');
  return (
    <AbsoluteFill style={{backgroundColor: '#5a2f16'}}>
      {lev && (
        <ThreeCanvas shadows={{type: THREE.PCFSoftShadowMap}} width={1080} height={1920} style={{...abs, inset: 0}} gl={{antialias: false, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true}} dpr={1}>
          <FlyCamera shots={SHOT} />
          <color attach="background" args={[HAZE]} />
          <fog attach="fog" args={[HAZE, 14, 62]} />
          <Hunt cam={CAM.pos} />
          <group position={[0.5, 0.17, 2.55]} rotation={[-0.35, 0.02, 0.0]}>
            <mesh castShadow geometry={lev}><meshPhysicalMaterial color="#2997FF" emissive="#1677FF" emissiveIntensity={0.55} roughness={0.25} clearcoat={1} /></mesh>
          </group>
          <FlightPost shots={SHOT} focus={[0.1, 0.1, 2.1]} sharp={2.6} bokeh={2.4} bloom={0.5} bloomThreshold={0.85} shutter={0} />
        </ThreeCanvas>
      )}
      <div style={{...abs, top: 262, left: 90, lineHeight: 0}}><BrandLogo width={200} style={{opacity: 1}} /></div>
      <div style={{...abs, top: 372, left: 40, right: 40, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, color: colors.text, letterSpacing: '-0.02em', textShadow: '0 4px 18px rgba(30,10,0,0.6)', WebkitTextStroke: '14px rgba(36,14,4,0.88)', paintOrder: 'stroke fill'}}>
        {TITLES[variant].map((line, i) => <div key={i} style={{fontSize: 92, lineHeight: 1.08, whiteSpace: 'nowrap'}}>{line}</div>)}
      </div>
    </AbsoluteFill>
  );
};
