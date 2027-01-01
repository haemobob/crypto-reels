import {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from '../../three/camera';
import {BitcoinCoin} from '../../three/BitcoinCoin';
import {canvasTexture} from '../../three/kit';
import {Blocks} from './blocks';
import {GAUGE} from './track';

/** A blocky toy figure with a printed face, facing +x. Seated riders hide their legs in the car. */
export type Face = 'happy' | 'thrilled' | 'scream' | 'worried' | 'bored';
export type Pose = {
  face?: Face;
  /** Arm angles (radians) from hanging down: forward/up swing and sideways spread, left and right. */
  swing?: [number, number];
  spread?: [number, number];
  lean?: number; // forward
  twist?: number;
  head?: [number, number]; // pitch (down +), yaw
  legs?: [number, number] | null; // hip angles; null = hidden in the seat
  knees?: [number, number];
  beard?: number; // grows while waiting
  shades?: boolean;
  hat?: 'cap' | 'crown' | 'hair';
  /** The "huss huss huss" dance: wide squat, elbows out, flat palms flapping beside the ears. */
  huss?: boolean;
};
const SKIN = '#ffc48c';
const INK = '#241a2e';

const faces: Partial<Record<Face, THREE.Texture>> = {};
const faceMap = (kind: Face) => (faces[kind] ??= canvasTexture(256, 256, (c) => {
  const dot = (x: number, y: number, rx: number, ry: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
  const line = (w: number, draw: () => void) => { c.strokeStyle = INK; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); draw(); c.stroke(); };
  const cheek = () => [46, 210].forEach((x) => dot(x, 150, 20, 13, 'rgba(255,110,110,0.55)'));
  if (kind === 'scream' || kind === 'worried') {
    const r = kind === 'scream' ? 33 : 25;
    [76, 180].forEach((x) => { dot(x, 92, r + 4, r + 8, INK); dot(x, 92, r - 2, r + 2, '#ffffff'); dot(x, 96, 11, 13, INK); });
    line(11, () => { c.moveTo(36, 44); c.lineTo(88, 26); c.moveTo(220, 44); c.lineTo(168, 26); });
    if (kind === 'scream') { dot(128, 190, 44, 50, INK); dot(128, 192, 34, 40, '#b3122f'); dot(128, 214, 24, 17, '#ff7d93'); }
    else line(12, () => { c.moveTo(84, 194); c.quadraticCurveTo(100, 172, 116, 190); c.quadraticCurveTo(132, 208, 148, 190); c.quadraticCurveTo(160, 176, 174, 190); });
  } else if (kind === 'thrilled') {
    [76, 180].forEach((x) => { dot(x, 90, 21, 28, INK); dot(x + 7, 79, 8, 10, '#ffffff'); });
    c.fillStyle = INK; c.beginPath(); c.moveTo(60, 138); c.quadraticCurveTo(128, 158, 196, 138); c.quadraticCurveTo(192, 232, 128, 234); c.quadraticCurveTo(64, 232, 60, 138); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(70, 147); c.quadraticCurveTo(128, 164, 186, 147); c.lineTo(182, 166); c.quadraticCurveTo(128, 182, 74, 166); c.fill();
    dot(128, 214, 32, 15, '#ff7d93');
    cheek();
  } else if (kind === 'bored') {
    c.save(); c.beginPath(); c.rect(0, 102, 256, 154); c.clip(); // half-closed eyes
    [76, 180].forEach((x) => { dot(x, 104, 25, 25, '#ffffff'); dot(x, 110, 12, 14, INK); });
    c.restore();
    line(11, () => { c.moveTo(46, 102); c.lineTo(106, 102); c.moveTo(150, 102); c.lineTo(210, 102); });
    line(11, () => { c.moveTo(98, 176); c.lineTo(158, 176); });
  } else {
    [76, 180].forEach((x) => { dot(x, 96, 17, 24, INK); dot(x + 6, 87, 6, 8, '#ffffff'); });
    line(13, () => { c.moveTo(74, 156); c.quadraticCurveTo(128, 214, 182, 156); });
    cheek();
  }
}).texture);

const cache = new Map<string, THREE.BufferGeometry>();
const box = (w: number, h: number, d: number, b = 0.03) => {
  const k = `${w}|${h}|${d}|${b}`;
  if (!cache.has(k)) cache.set(k, new Blocks().add([0, 0, 0], [w, h, d], '#ffffff', b).done());
  return cache.get(k)!;
};
const Box = ({at = [0, 0, 0], size, color, b, rough = 0.5, turn}: {at?: V3; size: V3; color: string; b?: number; rough?: number; turn?: V3}) => (
  <mesh geometry={box(...size, b)} position={at} rotation={turn} castShadow receiveShadow><meshStandardMaterial color={color} roughness={rough} /></mesh>
);
const Arm = ({side, angle, out, color}: {side: number; angle: number; out: number; color: string}) => (
  <group position={[0, 0.3, side * 0.215]} rotation={[-side * out * (Math.cos(angle) < 0 ? -1 : 1), 0, angle]}>
    <Box at={[0, -0.09, side * 0.01]} size={[0.13, 0.24, 0.13]} color={color} />
    <Box at={[0, -0.26, side * 0.01]} size={[0.125, 0.12, 0.125]} color={SKIN} />
  </group>
);
const Leg = ({side, angle, knee, color}: {side: number; angle: number; knee: number; color: string}) => (
  <group position={[0, 0.02, side * 0.09]} rotation={[0, 0, angle]}>
    <Box at={[0, -0.09, 0]} size={[0.16, 0.24, 0.16]} color={color} />
    <group position={[0, -0.19, 0]} rotation={[0, 0, -knee]}>
      <Box at={[0, -0.09, 0]} size={[0.155, 0.24, 0.155]} color={color} />
      <Box at={[0.03, -0.22, 0]} size={[0.22, 0.09, 0.165]} color="#ffffff" />
    </group>
  </group>
);
/** Elbow out to the side, forearm up, an open palm beside the ear; `tip` flaps it outwards. */
const FlapArm = ({side, tip, color}: {side: number; tip: number; color: string}) => (
  <group position={[0.02, 0.29, side * 0.2]}>
    <group rotation={[-side * 1.35, 0, 0]}><Box at={[0, -0.1, 0]} size={[0.13, 0.22, 0.13]} color={color} /></group>
    <group position={[0.02, -0.03, side * 0.18]} rotation={[side * tip, 0, 0]}>
      <Box at={[0, 0.1, 0]} size={[0.125, 0.22, 0.125]} color={color} />
      <Box at={[0.01, 0.285, 0]} size={[0.06, 0.15, 0.14]} color={SKIN} b={0.02} />
      {[-0.048, 0, 0.048].map((z) => <Box key={z} at={[0.01, 0.395, z]} size={[0.055, 0.11, 0.04]} color={SKIN} b={0.015} />)}
      <Box at={[0.01, 0.29, -side * 0.095]} size={[0.055, 0.045, 0.08]} color={SKIN} b={0.015} turn={[side * 0.5, 0, 0]} />
    </group>
  </group>
);
/** Knee pushed out to the side, shin nearly upright. */
const SquatLeg = ({side, color}: {side: number; color: string}) => (
  <group position={[0, 0.02, side * 0.09]} rotation={[-side * 0.95, 0, 0]}>
    <Box at={[0, -0.09, 0]} size={[0.16, 0.26, 0.16]} color={color} />
    <group position={[0, -0.2, 0]} rotation={[side * 0.78, 0, 0]}>
      <Box at={[0, -0.09, 0]} size={[0.155, 0.24, 0.155]} color={color} />
      <group rotation={[side * 0.17, 0, 0]}><Box at={[0.03, -0.22, 0]} size={[0.22, 0.09, 0.165]} color="#ffffff" /></group>
    </group>
  </group>
);
export const Person = ({jacket = '#ff7a1a', hair = '#5a3218', pants = '#2452d6', pose = {}}: {jacket?: string; hair?: string; pants?: string; pose?: Pose}) => {
  const {face = 'happy', swing = [0.5, 0.5], spread = [0.15, 0.15], lean = 0, twist = 0, head = [0, 0], legs = null, knees = [0, 0], beard = 0, shades = false, hat = 'cap', huss = false} = pose;
  return (
    <group rotation={[0, twist, 0]} position={[0, huss ? -0.075 : 0, 0]}>
      <group rotation={[0, 0, -lean]}>
        <Box at={[0, 0.17, 0]} size={[0.21, 0.36, 0.31]} color={jacket} />
        <Box at={[0.1, 0.2, 0]} size={[0.03, 0.14, 0.14]} color="#ffffff" b={0.01} />
        {huss ? (
          <>
            <FlapArm side={-1} tip={0.2} color={jacket} />
            <FlapArm side={1} tip={0.02} color={jacket} />
          </>
        ) : (
          <>
            <Arm side={-1} angle={swing[0]} out={spread[0]} color={jacket} />
            <Arm side={1} angle={swing[1]} out={spread[1]} color={jacket} />
          </>
        )}
        <group position={[0.01, 0.35, 0]} rotation={[0, head[1], -head[0]]}>
          <Box at={[0, 0.17, 0]} size={[0.32, 0.32, 0.34]} color={SKIN} b={0.05} />
          <mesh position={[0.1625, 0.16, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.28, 0.28]} /><meshStandardMaterial map={faceMap(face)} transparent roughness={0.6} polygonOffset polygonOffsetFactor={-2} /></mesh>
          {hat === 'cap' ? (
            <>
              <Box at={[-0.01, 0.35, 0]} size={[0.345, 0.12, 0.365]} color="#1677ff" b={0.05} />
              <Box at={[0.2, 0.31, 0]} size={[0.16, 0.035, 0.3]} color="#0d55cf" b={0.015} />
              <Box at={[-0.01, 0.425, 0]} size={[0.07, 0.04, 0.07]} color="#ffffff" b={0.015} />
            </>
          ) : (
            <>
              <Box at={[-0.01, 0.335, 0]} size={[0.35, 0.09, 0.37]} color={hair} b={0.04} />
              <Box at={[-0.135, 0.2, 0]} size={[0.09, 0.26, 0.37]} color={hair} b={0.03} />
            </>
          )}
          {hat === 'crown' && (
            <group position={[0, 0.42, 0]}>
              <Box size={[0.3, 0.07, 0.32]} color="#ffc61a" b={0.015} rough={0.25} />
              {[[-0.12, -0.13], [-0.12, 0.13], [0.12, -0.13], [0.12, 0.13], [0.12, 0], [-0.12, 0]].map(([x, z]) => <Box key={`${x}${z}`} at={[x, 0.07, z]} size={[0.06, 0.1, 0.06]} color="#ffc61a" b={0.012} rough={0.25} />)}
            </group>
          )}
          {beard > 0 && (
            <>
              <Box at={[0.15, 0.075 - 0.09 * beard, 0]} size={[0.09, 0.08 + 0.3 * beard, 0.3]} color="#f2f5fb" b={0.03} />
              <Box at={[0.175, 0.125, 0]} size={[0.05, 0.05, 0.22]} color="#ffffff" b={0.02} />
            </>
          )}
          {shades && (
            <>
              {[-1, 1].map((s) => <Box key={s} at={[0.175, 0.205, s * 0.078]} size={[0.04, 0.09, 0.13]} color="#12131c" b={0.015} rough={0.1} />)}
              <Box at={[0.175, 0.225, 0]} size={[0.035, 0.03, 0.32]} color="#12131c" b={0.008} rough={0.1} />
            </>
          )}
        </group>
      </group>
      {huss && ([-1, 1] as const).map((s) => <SquatLeg key={s} side={s} color={pants} />)}
      {legs && !huss && ([-1, 1] as const).map((s, i) => <Leg key={s} side={s} angle={legs[i]} knee={knees[i]} color={pants} />)}
    </group>
  );
};
export const SCREAM: Pose = {face: 'scream', swing: [2.75, 2.9], spread: [0.35, 0.35], lean: -0.12, head: [-0.1, 0]};

/** The car: a blocky blue cart with a friendly front, a gold Bitcoin up front, one rider behind it. Local +x is forward, y = 0 the rails. */
export const Car = ({symbol, rider, spin = 0, jacket, hair, empty = false, body = '#1677ff', coin = 'toy'}: {symbol: THREE.Shape[]; rider?: Pose; spin?: number; jacket?: string; hair?: string; empty?: boolean; body?: string; coin?: 'toy' | 'logo'}) => (
  <group>
    <Box at={[0.1, 0.24, 0]} size={[1.72, 0.2, 0.66]} color={body} b={0.06} />
    <Box at={[0.66, 0.42, 0]} size={[0.62, 0.34, 0.66]} color={body} b={0.08} />
    <Box at={[-0.66, 0.56, 0]} size={[0.2, 0.62, 0.66]} color={body} b={0.07} />
    {[-1, 1].map((s) => <Box key={s} at={[-0.12, 0.41, s * 0.28]} size={[1, 0.24, 0.1]} color={body} b={0.04} />)}
    <Box at={[0.66, 0.5, 0]} size={[0.645, 0.2, 0.2]} color="#ffffff" b={0.03} />
    <Box at={[-0.665, 0.6, 0]} size={[0.22, 0.56, 0.2]} color="#ffffff" b={0.03} />
    <Box at={[0.98, 0.24, 0]} size={[0.14, 0.13, 0.72]} color="#ffc61a" b={0.04} />
    <Box at={[-0.79, 0.24, 0]} size={[0.14, 0.13, 0.72]} color="#ffc61a" b={0.04} />
    {[-1, 1].map((s) => (
      <group key={s} position={[0.965, 0.45, s * 0.2]}>
        <Box size={[0.05, 0.17, 0.15]} color="#ffffff" b={0.02} />
        <Box at={[0.02, -0.012, -s * 0.015]} size={[0.035, 0.09, 0.07]} color={INK} b={0.01} />
      </group>
    ))}
    {[-0.46, 0.62].map((x) => [-1, 1].map((s) => (
      <group key={`${x}${s}`} position={[x, 0.11, s * (GAUGE + 0.04)]} rotation={[0, 0, -spin]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.135, 0.135, 0.12, 8]} /><meshStandardMaterial color="#2b2540" roughness={0.6} flatShading /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 0.135, 8]} /><meshStandardMaterial color="#ffc61a" roughness={0.4} /></mesh>
      </group>
    )))}
    <Box at={[0.1, 0.62, 0]} size={[0.06, 0.06, 0.56]} color="#ffffff" b={0.02} />
    <group position={[0.66, 0.92, 0]} rotation={[0, Math.PI / 2, 0]} scale={0.36}><BitcoinCoin symbol={symbol} finish={coin} /></group>
    {!empty && <group position={[-0.24, 0.42, 0]} scale={1.36}><Person pose={rider} jacket={jacket} hair={hair} /></group>}
  </group>
);
