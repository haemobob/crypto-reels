/**
 * Reel cover (1080×1920), in the film's own toy world. Everything that matters sits inside the centre 3:4 band (y 240–1680).
 *
 * - a: the two prices: the car at the bottom of the drop, in a calm blue sky (user, 1 Jan 2027: the lava colours hurt the eyes).
 * - b: the three who get hurt, one on each road, the greedy one holding up the Bitcoin coin: which one is the viewer?
 * The one who waited too long does the "huss huss huss" dance (user, 1 Jan 2027): the meme is "everybody goes out partying except me".
 * No "simulasi" on either (user, 1 Jan 2027); the film itself carries it in every frame.
 */
import {ThreeCanvas} from '@remotion/three';
import {useMemo, type ReactNode} from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import * as THREE from 'three';
import {BrandLogo} from '../../components/BrandLogo';
import {fontsReady, useAssets3D} from '../../three/assets';
import type {V3} from '../../three/camera';
import {FlightPost, FlyCamera, type FlyKey} from '../../three/flight';
import {loadFont, svgShapes} from '../../three/kit';
import {fonts} from '../../theme/typography';
import {BitcoinCoin} from '../../three/BitcoinCoin';
import {AirEnv, FOG_UP, Land, Light, makeWorld, Sky} from './air';
import {Blocks} from './blocks';
import {Car, Person, SCREAM, type Pose} from './Cart';
import {makeProps, Rails, Ride, ROAD} from './Props';
import {railAt, xOf} from './track';

const abs = {position: 'absolute'} as const;
type Variant = 'a' | 'b';
const ring = (c: string, r: number) => Array.from({length: 24}, (_, i) => `${(r * Math.cos((i / 24) * Math.PI * 2)).toFixed(1)}px ${(r * Math.sin((i / 24) * Math.PI * 2)).toFixed(1)}px 0 ${c}`).join(', ');
const edge = (c: string, r: number, n: number) => Array.from({length: n}, (_, i) => `0 ${r + i + 1}px 0 ${c}, ${r * 0.7}px ${r * 0.7 + i + 1}px 0 ${c}, ${-r * 0.7}px ${r * 0.7 + i + 1}px 0 ${c}`).join(', ');
const BLUE = `${ring('#0c3fb0', 9)}, ${edge('#061f5c', 9, 9)}`;
const hot = (t: string) => <span style={{color: '#ff2f4b', textShadow: `${ring('#ffffff', 8)}, ${edge('#a3122c', 8, 9)}`}}>{t}</span>;
const sun = (t: string) => <span style={{color: '#ffd83d'}}>{t}</span>;
const TITLES: Record<Variant, {size: number; lines: ReactNode[]}> = {
  a: {size: 128, lines: [<>Bitcoin 2027:</>, <>{hot('$26 ribu')} atau</>, <>{sun('$170 ribu')}?</>]},
  b: {size: 102, lines: [<>{sun('3 jalan')} Bitcoin 2027.</>, <>Lo jadi {hot('korban')}</>, <>yang mana?</>]},
};
const RAIL = '#ffc61a';
const CAR_X = xOf(14); // 14 January, the bottom of road one
const SET: V3 = [-30, 7, 0];
const CAMS: Record<Variant, {pos: V3; look: V3; fov: number; roll: number}> = {
  a: {pos: [CAR_X + 1.9, railAt(1, CAR_X)[1] + 0.85, railAt(1, CAR_X)[2] - 2.9], look: [CAR_X + 0.1, railAt(1, CAR_X)[1] + 1.42, railAt(1, CAR_X)[2]], fov: 62, roll: 0.05},
  b: {pos: [SET[0] + 7.3, SET[1] + 1.5, 0], look: [SET[0], SET[1] + 1.74, 0], fov: 54, roll: 0},
};
/** The breath, popping off his head: left, top, size, tilt. */
const HUSS = [[692, 858, 48, -14], [782, 778, 56, -4], [908, 842, 62, 10]] as const;
const THREE_OF_THEM: Array<{road: 1 | 2 | 3; z: number; jacket?: string; hair?: string; pose: Pose}> = [
  {road: 1, z: 1.24, pose: {...SCREAM, swing: [2.6, 2.9], spread: [0.6, 0.6], legs: [0, 0], knees: [0, 0]}},
  {road: 2, z: 0, jacket: '#8b3dff', pose: {face: 'thrilled', swing: [0.2, 0.2], spread: [0.42, 0.42], shades: true, hat: 'hair', legs: [0, 0], knees: [0, 0]}},
  {road: 3, z: -1.24, jacket: '#ff4f9a', hair: '#eef2fa', pose: {face: 'bored', hat: 'hair', beard: 0.6, huss: true}},
];
const Podium = ({road, digit}: {road: 1 | 2 | 3; digit: THREE.BufferGeometry}) => {
  const g = useMemo(() => new Blocks().add([0, -1.5, 0], [1.22, 3, 1.22], '#ffffff', 0.08).done(), []);
  return (
    <>
      <mesh geometry={g} castShadow receiveShadow><meshStandardMaterial color={ROAD[road]} roughness={0.5} emissive={ROAD[road]} emissiveIntensity={0.25} /></mesh>
      <mesh geometry={digit} position={[0.62, -0.48, 0]} rotation={[0, Math.PI / 2, 0]} scale={0.62}><meshStandardMaterial color="#ffffff" roughness={0.5} emissive="#ffffff" emissiveIntensity={0.25} /></mesh>
    </>
  );
};

export const Cover = ({variant = 'a'}: {variant?: Variant}) => {
  const assets = useAssets3D(async () => {
    await fontsReady();
    const [font, symbol] = await Promise.all([loadFont(staticFile('fonts/typeface/InterTight-800.json')), svgShapes(staticFile('episodes/jpmorgan-bitcoin/bitcoin-symbol.svg'), '#FFF')]);
    return {symbol, props: makeProps(font), world: makeWorld()};
  }, 'tiga-jalan-cover');
  const cam = CAMS[variant];
  const shot: FlyKey[][] = [[{f: 0, ...cam}, {f: 1, ...cam}]];
  const ground = variant === 'a' ? railAt(1, CAR_X)[1] - 3.2 : 0; // the cloud floor comes down with the car
  const at: V3 = variant === 'a' ? railAt(1, CAR_X) : SET;
  const title = TITLES[variant];
  return (
    <AbsoluteFill style={{backgroundColor: '#4cc3ff'}}>
      {assets && (
        <ThreeCanvas shadows={{type: THREE.PCFSoftShadowMap}} width={1080} height={1920} style={{...abs, inset: 0}} gl={{antialias: false, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true}} dpr={1}>
          <FlyCamera shots={shot} />
          <color attach="background" args={['#bdeaff']} />
          <fog attach="fog" args={[FOG_UP, 45, 190]} />
          <Sky cam={cam.pos} under={0} />
          <AirEnv />
          <Light at={at} under={0} />
          <group position={[0, ground, 0]}><Land w={assets.world} /></group>
          {(variant === 'a' ? ([1] as const) : ([1, 2, 3] as const)).map((r) => <Rails key={r} road={assets.props.roads[r]} color={variant === 'a' ? RAIL : ROAD[r]} />)}
          {variant === 'a' ? (
            <>
              <Ride road={1} x={CAR_X}><Car symbol={assets.symbol} coin="logo" rider={{...SCREAM, spread: [0.6, 0.6], lean: 0.1, head: [0.02, 0.85]}} /></Ride>
            </>
          ) : (
            THREE_OF_THEM.map((p) => (
              <group key={p.road} position={[SET[0], SET[1], p.z]}>
                <Podium road={p.road} digit={assets.props.digits[p.road - 1]} />
                <group position={[0, 0.6, 0]} rotation={[0, p.z * -0.12, 0]} scale={1.36}><Person jacket={p.jacket} hair={p.hair} pose={p.pose} /></group>
                {p.road === 2 && <group position={[0.05, 2.12, 0]} rotation={[0, Math.PI / 2, 0]} scale={0.5}><BitcoinCoin symbol={assets.symbol} finish="logo" /></group>}
              </group>
            ))
          )}
          <FlightPost shots={shot} focus={[at[0], at[1] + 0.8, at[2]]} tone="neutral" sharp={variant === 'a' ? 9 : 14} bokeh={1.6} bloom={0.25} bloomThreshold={0.96} shutter={0} grain={0} />
        </ThreeCanvas>
      )}
      <div style={{...abs, top: 258, left: 76, padding: '12px 16px', borderRadius: 12, background: 'rgba(5,11,24,0.92)', lineHeight: 0}}><BrandLogo width={200} style={{opacity: 1}} /></div>
      <div style={{...abs, top: 372, left: 30, right: 30, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, color: '#fff', letterSpacing: '-0.03em', textShadow: BLUE}}>
        {title.lines.map((line, i) => <div key={i} style={{fontSize: title.size, lineHeight: 1.06, whiteSpace: 'nowrap', position: 'relative'}}>{line}</div>)}
      </div>
      {variant === 'b' && HUSS.map(([left, top, size, turn], i) => (
        <div key={i} style={{...abs, left, top, fontFamily: fonts.heading, fontWeight: 800, fontSize: size, letterSpacing: '-0.03em', color: '#fff', textShadow: `${ring('#0c3fb0', 6)}, ${edge('#061f5c', 6, 5)}`, transform: `rotate(${turn}deg)`}}>huss</div>
      ))}
    </AbsoluteFill>
  );
};
