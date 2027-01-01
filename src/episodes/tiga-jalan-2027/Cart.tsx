import {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from '../../three/camera';
import {BitcoinCoin} from '../../three/BitcoinCoin';
import {GAUGE} from './track';

/** A small toy figure, facing +x. Seated riders hide their legs in the car. */
export type Pose = {
  /** Arm angles (radians) from hanging down: forward/up swing and sideways spread, left and right. */
  swing?: [number, number];
  spread?: [number, number];
  lean?: number; // forward
  twist?: number;
  head?: [number, number]; // pitch (down +), yaw
  mouth?: number; // 0 closed, 1 screaming
  legs?: [number, number] | null; // hip angles; null = hidden in the seat
  knees?: [number, number];
  brow?: number; // −1 worried, 1 thrilled
  beard?: number; // grows while waiting
  shades?: boolean;
};
const skin = '#e39a6c';
const Limb = ({at, angle, side, len, r, color, tip, bend = 0}: {at: V3; angle: number; side: number; len: number; r: number; color: string; tip?: string; bend?: number}) => (
  <group position={at} rotation={[side * (Math.cos(angle) < 0 ? -1 : 1), 0, angle]}>
    <mesh position={[0, -len / 2, 0]} castShadow><capsuleGeometry args={[r, len, 5, 12]} /><meshStandardMaterial color={color} roughness={0.55} /></mesh>
    <group position={[0, -len, 0]} rotation={[0, 0, bend]}>
      <mesh position={[0, -len / 2, 0]} castShadow><capsuleGeometry args={[r * 0.92, len * 0.9, 5, 12]} /><meshStandardMaterial color={color} roughness={0.55} /></mesh>
      {tip && <mesh position={[0, -len * 1.06, 0]} castShadow><sphereGeometry args={[r * 1.25, 14, 12]} /><meshStandardMaterial color={tip} roughness={0.5} /></mesh>}
    </group>
  </group>
);
export const Person = ({jacket = '#ff8a1f', hair = '#22160f', pants = '#1b2a4a', pose = {}}: {jacket?: string; hair?: string; pants?: string; pose?: Pose}) => {
  const {swing = [0.5, 0.5], spread = [0.15, 0.15], lean = 0, twist = 0, head = [0, 0], mouth = 0, legs = null, knees = [0, 0], brow = 0, beard = 0, shades = false} = pose;
  return (
    <group rotation={[0, twist, 0]}>
      <group rotation={[0, 0, -lean]}>
        <mesh position={[0, 0.17, 0]} castShadow><capsuleGeometry args={[0.135, 0.17, 8, 20]} /><meshStandardMaterial color={jacket} roughness={0.5} /></mesh>
        <mesh position={[0, 0.31, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.085, 0.035, 10, 22]} /><meshStandardMaterial color={jacket} roughness={0.5} /></mesh>
        <Limb at={[0, 0.27, -0.15]} angle={swing[0]} side={spread[0]} len={0.15} r={0.045} color={jacket} tip={skin} />
        <Limb at={[0, 0.27, 0.15]} angle={swing[1]} side={-spread[1]} len={0.15} r={0.045} color={jacket} tip={skin} />
        <group position={[0.01, 0.47, 0]} rotation={[0, head[1], -head[0]]}>
          <mesh castShadow><sphereGeometry args={[0.158, 28, 22]} /><meshStandardMaterial color={skin} roughness={0.55} /></mesh>
          <mesh position={[-0.014, 0.014, 0]} rotation={[0, 0, 0.42]} castShadow><sphereGeometry args={[0.171, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.5]} /><meshStandardMaterial color={hair} roughness={0.75} side={THREE.DoubleSide} /></mesh>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[0.146, 0.02, s * 0.056]} visible={!shades}><sphereGeometry args={[0.024 + 0.008 * mouth, 12, 10]} /><meshStandardMaterial color="#10151f" roughness={0.2} /></mesh>
              <mesh position={[0.148, 0.075 + 0.016 * Math.max(0, mouth), s * 0.056]} rotation={[s * (0.28 * -brow), 0, 0]}><boxGeometry args={[0.016, 0.014, 0.06]} /><meshStandardMaterial color={hair} /></mesh>
            </group>
          ))}
          {beard > 0 && (
            <group>
              <mesh position={[0.095, -0.1 - 0.13 * beard, 0]} rotation={[0, 0, 0.1]} scale={[0.5, 0.45 + 1.15 * beard, 0.88]} castShadow><sphereGeometry args={[0.125, 20, 16]} /><meshStandardMaterial color="#aab2c2" roughness={0.95} /></mesh>
              <mesh position={[0.118, -0.045, 0]} scale={[0.45, 0.32, 0.95]}><sphereGeometry args={[0.1, 16, 12]} /><meshStandardMaterial color="#aab2c2" roughness={0.95} /></mesh>
            </group>
          )}
          {shades && <mesh position={[0.135, 0.028, 0]}><boxGeometry args={[0.075, 0.07, 0.27]} /><meshPhysicalMaterial color="#07090e" roughness={0.08} clearcoat={1} /></mesh>}
          <mesh position={[0.142, -0.07 - 0.012 * mouth, 0]} scale={[0.35, 0.14 + 0.9 * mouth, 0.75]}><sphereGeometry args={[0.05, 14, 12]} /><meshStandardMaterial color="#4a1016" roughness={0.6} /></mesh>
        </group>
      </group>
      {legs && ([-1, 1] as const).map((s, i) => <Limb key={s} at={[0, 0.02, s * 0.07]} angle={legs[i]} side={0} len={0.17} r={0.056} color={pants} tip="#0d1420" bend={-knees[i]} />)}
    </group>
  );
};
export const SCREAM: Pose = {swing: [2.75, 2.9], spread: [0.35, 0.35], lean: -0.12, head: [-0.1, 0], mouth: 1, brow: -1};

const bodyShape = () => {
  const s = new THREE.Shape();
  s.moveTo(-0.72, 0.15);
  s.lineTo(0.62, 0.13);
  s.quadraticCurveTo(0.98, 0.16, 1.02, 0.34);
  s.quadraticCurveTo(0.98, 0.52, 0.66, 0.56);
  s.quadraticCurveTo(0.3, 0.58, 0.18, 0.46);
  s.lineTo(-0.42, 0.44);
  s.quadraticCurveTo(-0.52, 0.48, -0.56, 0.78);
  s.quadraticCurveTo(-0.62, 0.86, -0.76, 0.82);
  s.quadraticCurveTo(-0.84, 0.5, -0.72, 0.15);
  return s;
};
const slab = (w: number, grow = 0) => {
  const g = new THREE.ExtrudeGeometry(bodyShape(), {depth: w, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04 + grow, bevelSegments: 4, curveSegments: 14});
  return g.translate(0, 0, -w / 2);
};

/** The car: blue body, white stripe, a gold Bitcoin up front, one rider behind it. Local +x is forward, y = 0 the rails. */
export const Car = ({symbol, rider, spin = 0, jacket, hair, empty = false}: {symbol: THREE.Shape[]; rider?: Pose; spin?: number; jacket?: string; hair?: string; empty?: boolean}) => {
  const g = useMemo(() => ({body: slab(0.56), stripe: slab(0.24, 0.012)}), []);
  return (
    <group>
      <mesh geometry={g.body} castShadow receiveShadow><meshPhysicalMaterial color="#0f62f0" roughness={0.28} metalness={0.1} clearcoat={1} clearcoatRoughness={0.12} /></mesh>
      <mesh geometry={g.stripe} castShadow receiveShadow><meshPhysicalMaterial color="#f6f9ff" roughness={0.3} clearcoat={1} clearcoatRoughness={0.15} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.99, 0.36, s * 0.2]} rotation={[0, Math.PI / 2, 0]}><sphereGeometry args={[0.06, 14, 12]} /><meshStandardMaterial color="#fff6dc" emissive="#ffe6a8" emissiveIntensity={2.4} /></mesh>
      ))}
      {[-0.48, 0.58].map((x) => [-1, 1].map((s) => (
        <group key={`${x}${s}`} position={[x, 0.075, s * GAUGE]} rotation={[0, 0, -spin]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.085, 0.085, 0.1, 18]} /><meshStandardMaterial color="#1a2233" roughness={0.45} metalness={0.5} /></mesh>
        </group>
      )))}
      {/* lap bar */}
      <mesh position={[0.06, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.022, 0.5, 4, 10]} /><meshStandardMaterial color="#dfe8f5" metalness={0.9} roughness={0.25} /></mesh>
      <group position={[0.56, 0.84, 0]} rotation={[0, Math.PI / 2, 0]} scale={0.38}><BitcoinCoin symbol={symbol} /></group>
      {!empty && <group position={[-0.2, 0.5, 0]} scale={1.3}><Person pose={rider} jacket={jacket} hair={hair} /></group>}
    </group>
  );
};
