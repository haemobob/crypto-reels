/**
 * Reel cover (1080×1920). The film's own plant with a Bitcoin candle standing in its open jaws and the fly on its lip;
 * the real August 2026 candles climb behind, out of focus. Everything that matters sits inside the centre 3:4 band
 * (y 240–1680).
 *
 * - a: curiosity gap with context (the shape the user picked for monte-carlo): "Kesalahan trader Bitcoin / yang nggak
 *      dibuat / tanaman ini".
 * - b: the viewer. "Bitcoin nembus, / langsung beli? / Tanaman aja nunggu".
 */
import {ThreeCanvas} from '@remotion/three';
import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {BrandLogo} from '../../components/BrandLogo';
import {FlightPost, FlyCamera, type FlyKey} from '../../three/flight';
import {fontsReady, useAssets3D} from '../../three/assets';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {Light, Plant} from './Bog';
import data from './data.json';
import {Fly} from './Fly';
import {Candle, useMats} from './Second';
import {lobe, makeTrapAssets, Trap} from './Trap';
import {Studio} from './World';

const abs = {position: 'absolute'} as const;
const blue = (t: string) => <span style={{color: colors.light}}>{t}</span>;
type Variant = 'a' | 'b';
const TITLES: Record<Variant, ReactNode[]> = {
  a: [<>Kesalahan {blue('trader Bitcoin')}</>, <>yang nggak dibuat</>, <>tanaman ini</>],
  b: [<>{blue('Bitcoin')} nembus,</>, <>langsung beli?</>, <>Tanaman aja {blue('nunggu')}</>],
};
const SHOT: FlyKey[][] = [[{f: 0, pos: [1.75, 2.35, 6.7], look: [0.02, 1.36, 0], fov: 44}, {f: 1, pos: [1.75, 2.35, 6.7], look: [0.02, 1.36, 0], fov: 44}]];

const Scene3D = ({trap}: {trap: ReturnType<typeof makeTrapAssets>}) => {
  const mats = useMats();
  const {p, normal} = lobe(0.42, 0.62, -1, 0);
  const up = new THREE.Vector3(...normal).normalize();
  const fwd = new THREE.Vector3(0.75, 0, 0.6);
  fwd.addScaledVector(up, -fwd.dot(up)).normalize();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(up, fwd), up, fwd));
  const row = data.candles.slice(data.hit - 15, data.hit + 1);
  return (
    <>
      <Light snap={0} />
      <Trap assets={trap} snap={0.1} glow={0.15} />
      <Plant assets={trap} />
      <group position={[0, 0.28, 0.05]}><Candle x={0} k={0.42} o={0} c={3.5} h={4.3} l={-0.2} w={0.44} body={mats.blue} wick={mats.ice} /></group>
      <group position={p} quaternion={q} scale={1.95}><Fly /></group>
      <group position={[-13.2, -5.6, -15]}>
        {row.map((k, i) => {
          const y = (v: number) => (v - row[0].l) / 1000;
          return <Candle key={k.d} x={i * 1.35} k={0.36} o={y(k.o)} c={y(k.c)} h={y(k.h)} l={y(k.l)} body={k.c >= k.o ? mats.up : mats.down} />;
        })}
      </group>
    </>
  );
};

export const Cover = ({variant = 'a'}: {variant?: Variant}) => {
  const assets = useAssets3D(async () => {
    await fontsReady();
    return makeTrapAssets();
  }, 'dua-sentuhan-cover');
  return (
    <AbsoluteFill style={{backgroundColor: '#030a18'}}>
      {assets && (
        <ThreeCanvas width={1080} height={1920} style={{...abs, inset: 0}} gl={{antialias: false, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true}} dpr={1}>
          <FlyCamera shots={SHOT} />
          <color attach="background" args={['#071a33']} />
          <fog attach="fog" args={['#071a33', 9, 34]} />
          <Studio />
          <Scene3D trap={assets} />
          <FlightPost shots={SHOT} focus={[0, 0.9, 0.5]} sharp={3.4} bokeh={5} bloom={0.6} bloomThreshold={0.75} shutter={0} />
        </ThreeCanvas>
      )}
      <div style={{...abs, top: 262, left: 90, lineHeight: 0}}><BrandLogo width={200} style={{opacity: 1}} /></div>
      <div style={{...abs, top: 366, left: 40, right: 40, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, color: colors.text, letterSpacing: '-0.02em', textShadow: '0 4px 18px rgba(5,11,24,0.6)', WebkitTextStroke: '14px rgba(5,11,24,0.85)', paintOrder: 'stroke fill'}}>
        {TITLES[variant].map((line, i) => <div key={i} style={{fontSize: 84, lineHeight: 1.08, whiteSpace: 'nowrap'}}>{line}</div>)}
      </div>
    </AbsoluteFill>
  );
};
