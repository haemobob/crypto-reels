import {useMemo} from 'react';
import * as THREE from 'three';
import type {Font} from 'three/examples/jsm/loaders/FontLoader.js';
import {rng, text3D} from '../../three/kit';
import {Blocks, island} from './blocks';
import {frameAt, LEN, makeRoad, onRail, railAt, type Road, type RoadMesh} from './track';

/** One colour per road; last year's rail is brand blue. */
export const ROAD: Record<Road | 0, string> = {0: '#1677ff', 1: '#ff3d55', 2: '#ffc21a', 3: '#22c95e'};
const Steel = ({m, color, radial}: {m: THREE.Matrix4[]; color: string; radial: number}) => {
  const mesh = useMemo(() => {
    const g = new THREE.CylinderGeometry(1, 1, 1, radial, 1, true);
    const i = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({color, roughness: 0.6, flatShading: true}), m.length);
    m.forEach((x, k) => i.setMatrixAt(k, x));
    i.castShadow = true;
    i.receiveShadow = true;
    i.frustumCulled = false;
    return i;
  }, [m, color, radial]);
  return <primitive object={mesh} />;
};
export const Rails = ({road, color}: {road: RoadMesh; color: string}) => (
  <>
    {road.rails.map((g, i) => <mesh key={i} geometry={g} castShadow receiveShadow><meshStandardMaterial color={color} roughness={0.4} /></mesh>)}
    <mesh geometry={road.spine} castShadow receiveShadow><meshStandardMaterial color={color} roughness={0.5} /></mesh>
    <Steel m={road.ties} color="#ffffff" radial={4} />
    <Steel m={road.legs} color="#ffffff" radial={4} />
  </>
);

export const makeProps = (font: Font) => ({
  roads: {1: makeRoad(1, 0, LEN + 8), 2: makeRoad(2, 0, LEN + 8), 3: makeRoad(3, 0, LEN + 8)} as Record<Road, RoadMesh>,
  past: makeRoad(2, -LEN, 0),
  digits: ['1', '2', '3'].map((s) => text3D(font, s, {size: 1.15, depth: 0.16, bevel: 0.03})),
  day: text3D(font, '1 Jan 2027', {size: 0.34, depth: 0.08, bevel: 0.008}),
  station: (() => {
    const b = new Blocks();
    island(b, -2.6, -0.1, PLATFORM_Z + 0.75, 7, 3, rng(4), false); // no trees: the camera stands here
    b.add([-2.6, -0.02, PLATFORM_Z + 0.35], [6.2, 0.2, 1.7], '#ffcf5a', 0.05);
    for (let x = -5.4; x < 0.5; x += 0.7) b.add([x, 0.085, PLATFORM_Z + 0.35], [0.6, 0.05, 1.6], '#ffe08a', 0.02);
    b.add([-2.6, 0.1, PLATFORM_Z - 0.44], [6.2, 0.06, 0.13], '#ffffff', 0.02);
    return b.done();
  })(),
});
export type Props = ReturnType<typeof makeProps>;

const Plain = ({at, size, color, turn, glow = 0}: {at: [number, number, number]; size: [number, number, number]; color: string; turn?: [number, number, number]; glow?: number}) => {
  const g = useMemo(() => new Blocks().add([0, 0, 0], size, '#ffffff', 0.05).done(), [size[0], size[1], size[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh geometry={g} position={at} rotation={turn} castShadow receiveShadow><meshStandardMaterial color={color} roughness={0.5} emissive={color} emissiveIntensity={glow} /></mesh>;
};
/** A block arch over the rail with the road's number on a board in the road's colour. */
export const Gate = ({road, x, digit, pop = 1, hot = 0}: {road: Road; x: number; digit: THREE.BufferGeometry; pop?: number; hot?: number}) => {
  const at = railAt(road, x);
  const {fwd} = frameAt(road, x);
  if (pop <= 0.01) return null;
  return (
    <group position={at} rotation={[0, Math.atan2(-fwd.z, fwd.x), 0]} scale={pop}>
      {[-1, 1].map((s) => <Plain key={s} at={[0, 0.55, s * 0.98]} size={[0.24, 2, 0.24]} color="#ffffff" />)}
      <group position={[0, 2.05, 0]} scale={1 + 0.14 * hot}>
        <Plain at={[0, 0, 0]} size={[0.3, 1.5, 2.25]} color={ROAD[road]} glow={0.45} />
        <mesh geometry={digit} position={[-0.2, 0, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow><meshStandardMaterial color="#ffffff" roughness={0.5} emissive="#ffffff" emissiveIntensity={0.25} /></mesh>
      </group>
    </group>
  );
};
/** A flag at the end of a road, in the road's colour. */
export const Flag = ({road, x, f}: {road: Road; x: number; f: number}) => {
  const at = railAt(road, x);
  return (
    <group position={[at[0], at[1], at[2] + 1]} scale={1.7}>
      <Plain at={[0, 1, 0]} size={[0.13, 2.6, 0.13]} color="#ffffff" />
      {[0, 1, 2, 3].map((i) => <Plain key={i} at={[0.08 * Math.sin(f / 5 - i * 0.9), 1.95 + 0.03 * Math.sin(f / 5 - i), -0.2 - i * 0.27]} size={[0.1, 0.62, 0.29]} color={ROAD[road]} glow={0.45} />)}
    </group>
  );
};

/** The platform at the starting price. */
export const PLATFORM_Z = 1.25;
export const Platform = ({day, ground, board = true}: {day: THREE.BufferGeometry; ground: THREE.BufferGeometry; board?: boolean}) => (
  <>
    <mesh geometry={ground} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.75} /></mesh>
    {/* the date board, behind whoever is still waiting */}
    {board && (
      <group position={[-4.45, 0.1, PLATFORM_Z + 1.02]} rotation={[0, 2.0, 0]} scale={0.5}>
        {[-0.95, 0.95].map((x) => <Plain key={x} at={[x, 1.3, -0.05]} size={[0.14, 2.6, 0.14]} color="#9a5f2c" />)}
        <Plain at={[0, 2.5, 0]} size={[2.8, 0.74, 0.12]} color="#1677ff" />
        <mesh geometry={day} position={[0, 2.5, 0.08]}><meshStandardMaterial color="#ffffff" roughness={0.5} /></mesh>
      </group>
    )}
  </>
);
export const Suitcase = ({at, turn = 0}: {at: [number, number, number]; turn?: number}) => (
  <group position={at} rotation={[0, turn, 0]}>
    <Plain at={[0, 0.2, 0]} size={[0.54, 0.4, 0.28]} color="#b5652f" />
    {[-0.15, 0.15].map((x) => <Plain key={x} at={[x, 0.2, 0]} size={[0.06, 0.42, 0.3]} color="#ffc61a" />)}
  </group>
);
export const Ride = ({road, x, lift = 0, children}: {road: Road; x: number; lift?: number; children: React.ReactNode}) => {
  const m = onRail(road, x, lift);
  return <group matrixAutoUpdate={false} matrix={m} matrixWorldNeedsUpdate>{children}</group>;
};
