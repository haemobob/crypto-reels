import {useMemo} from 'react';
import * as THREE from 'three';
import type {Font} from 'three/examples/jsm/loaders/FontLoader.js';
import {text3D} from '../../three/kit';
import {frameAt, LEN, makeRoad, onRail, railAt, type Road, type RoadMesh} from './track';

/** Everything below the cloud layer stands in the storm: darker and bluer with depth. `uDay` = how bright the camera's own side is. */
const shared = {uDay: {value: 1}};
export const setDay = (v: number) => (shared.uDay.value = v);
const stormy = (o: THREE.MeshStandardMaterialParameters) => {
  const m = new THREE.MeshStandardMaterial(o);
  m.onBeforeCompile = (s) => {
    s.uniforms.uDay = shared.uDay;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wp = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        wp = instanceMatrix * wp;
      #endif
      vH = (modelMatrix * wp).y;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH; uniform float uDay;').replace('#include <opaque_fragment>', `float storm = smoothstep(-0.6, -3.2, vH) * uDay;
      outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.10, 0.16, 0.30), storm);
      #include <opaque_fragment>`);
  };
  return m;
};
const Steel = ({m, color, radial, rough = 0.5}: {m: THREE.Matrix4[]; color: string; radial: number; rough?: number}) => {
  const mesh = useMemo(() => {
    const g = new THREE.CylinderGeometry(1, 1, 1, radial, 1, true);
    const i = new THREE.InstancedMesh(g, stormy({color, roughness: rough, metalness: 0.25}), m.length);
    m.forEach((x, k) => i.setMatrixAt(k, x));
    i.castShadow = true;
    i.receiveShadow = true;
    i.frustumCulled = false;
    return i;
  }, [m, color, radial, rough]);
  return <primitive object={mesh} />;
};
export const Rails = ({road}: {road: RoadMesh}) => {
  const [blue, white] = useMemo(() => [stormy({color: '#1467f2', roughness: 0.3, metalness: 0.2, emissive: '#0a49c8', emissiveIntensity: 0.3}), stormy({color: '#eef3fb', roughness: 0.45, metalness: 0.1})], []);
  return (
    <>
      {road.rails.map((g, i) => <mesh key={i} geometry={g} material={blue} castShadow receiveShadow />)}
      <mesh geometry={road.spine} material={white} castShadow receiveShadow />
      <Steel m={road.ties} color="#dfe8f6" radial={5} />
      <Steel m={road.legs} color="#e9eff9" radial={7} />
    </>
  );
};

export const makeProps = (font: Font) => ({
  roads: {1: makeRoad(1, 0, LEN + 8), 2: makeRoad(2, 0, LEN + 8), 3: makeRoad(3, 0, LEN + 8)} as Record<Road, RoadMesh>,
  past: makeRoad(2, -LEN, 0),
  digits: ['1', '2', '3'].map((s) => text3D(font, s, {size: 1.5, depth: 0.42, bevel: 0.035})),
  day: text3D(font, '1 Jan 2027', {size: 0.34, depth: 0.08, bevel: 0.008}),
});
export type Props = ReturnType<typeof makeProps>;

/** An arch over the rail with the road's number on it. */
export const Gate = ({road, x, digit, pop = 1, hot = 0}: {road: Road; x: number; digit: THREE.BufferGeometry; pop?: number; hot?: number}) => {
  const at = railAt(road, x);
  const yaw = Math.atan2(-frameAt(road, x).fwd.z, frameAt(road, x).fwd.x);
  if (pop <= 0.01) return null;
  return (
    <group position={at} rotation={[0, yaw, 0]} scale={pop}>
      <mesh rotation={[0, Math.PI / 2, 0]} castShadow><torusGeometry args={[1.02, 0.07, 12, 40, Math.PI]} /><meshStandardMaterial color="#f4f8ff" roughness={0.35} /></mesh>
      <mesh geometry={digit} position={[0, 1.95, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow>
        <meshPhysicalMaterial color={new THREE.Color('#1677FF').lerp(new THREE.Color('#9fd0ff'), hot * 0.5)} emissive="#0b4ad0" emissiveIntensity={0.35 + 1.4 * hot} roughness={0.25} clearcoat={1} />
      </mesh>
    </group>
  );
};

/** The platform at the starting price. */
export const PLATFORM_Z = 1.25;
export const Platform = ({day, board = true}: {day: THREE.BufferGeometry; board?: boolean}) => (
  <group position={[-2.6, 0, PLATFORM_Z]}>
    <mesh position={[0, -0.02, 0.35]} castShadow receiveShadow><boxGeometry args={[6.2, 0.18, 1.7]} /><meshStandardMaterial color="#dde5f2" roughness={0.7} /></mesh>
    <mesh position={[0, 0.075, -0.44]}><boxGeometry args={[6.2, 0.012, 0.12]} /><meshStandardMaterial color="#1677FF" roughness={0.5} /></mesh>
    {[-2.6, 0, 2.6].map((x) => <mesh key={x} position={[x, -4.3, 0.35]} castShadow><cylinderGeometry args={[0.11, 0.11, 8.4, 10]} /><meshStandardMaterial color="#e6edf8" roughness={0.5} /></mesh>)}
    {/* the date board, behind whoever is still waiting */}
    {board && (
      <group position={[-1.7, 0, 1.15]} rotation={[0, 2.0, 0]} scale={0.58}>
        {[-0.95, 0.95].map((x) => <mesh key={x} position={[x, 1.3, -0.05]} castShadow><cylinderGeometry args={[0.05, 0.05, 2.6, 10]} /><meshStandardMaterial color="#c9d5ea" roughness={0.4} metalness={0.3} /></mesh>)}
        <mesh position={[0, 2.5, 0]} castShadow><boxGeometry args={[2.7, 0.66, 0.07]} /><meshStandardMaterial color="#0d3fae" roughness={0.4} /></mesh>
        <mesh geometry={day} position={[0, 2.5, 0.05]}><meshStandardMaterial color="#ffffff" roughness={0.5} /></mesh>
      </group>
    )}
  </group>
);
export const Suitcase = ({at, turn = 0}: {at: [number, number, number]; turn?: number}) => (
  <group position={at} rotation={[0, turn, 0]}>
    <mesh position={[0, 0.2, 0]} castShadow receiveShadow><boxGeometry args={[0.52, 0.4, 0.24]} /><meshStandardMaterial color="#a8582a" roughness={0.65} /></mesh>
    {[-0.15, 0.15].map((x) => <mesh key={x} position={[x, 0.2, 0]}><boxGeometry args={[0.045, 0.415, 0.256]} /><meshStandardMaterial color="#5c2c12" roughness={0.6} /></mesh>)}
    <mesh position={[0, 0.43, 0]}><torusGeometry args={[0.065, 0.016, 8, 18, Math.PI]} /><meshStandardMaterial color="#5c2c12" /></mesh>
  </group>
);
export const Ride = ({road, x, lift = 0, children}: {road: Road; x: number; lift?: number; children: React.ReactNode}) => {
  const m = onRail(road, x, lift);
  return <group matrixAutoUpdate={false} matrix={m} matrixWorldNeedsUpdate>{children}</group>;
};
