import {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from '../../three/camera';
import {rng} from '../../three/kit';

const UP = new THREE.Vector3(0, 1, 0);
/** A tapered limb from a to b with a ball at the joint. */
export const Limb = ({a, b, r0, r1, material}: {a: V3; b: V3; r0: number; r1: number; material: THREE.Material}) => {
  const A = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(A);
  const len = Math.max(1e-4, d.length());
  return (
    <group position={a} quaternion={new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())}>
      <mesh castShadow material={material} position={[0, len / 2, 0]} scale={[1, len, 1]}><cylinderGeometry args={[r1, r0, 1, 10]} /></mesh>
      <mesh castShadow material={material} scale={r0 * 1.1}><sphereGeometry args={[1, 12, 10]} /></mesh>
    </group>
  );
};

/* Nose = +z, feet on y = 0, about 0.46 long without the antennae. */
const HEAD = {c: [0, 0.098, 0.158] as V3, r: [0.056, 0.046, 0.06] as V3};
const CHEST = {c: [0, 0.092, 0.055] as V3, r: [0.034, 0.036, 0.05] as V3};
const WAIST = {c: [0, 0.084, -0.015] as V3, r: [0.027, 0.029, 0.05] as V3};
const NODE = {c: [0, 0.083, -0.078] as V3, r: [0.013, 0.027, 0.013] as V3};
const GASTER = {c: [0, 0.092, -0.175] as V3, r: [0.066, 0.061, 0.092] as V3};

const makeAnt = () => {
  const r = rng(5);
  // the gaster: overlapping plates, seen as fine rings
  const gaster = new THREE.SphereGeometry(1, 48, 40);
  const p = gaster.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i);
    const t = (z + 1) * 2.4;
    const k = 1 + 0.045 * (t - Math.floor(t)) - 0.02;
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, z);
  }
  gaster.computeVertexNormals();
  const hair = new THREE.ConeGeometry(0.0011, 1, 4);
  hair.translate(0, 0.5, 0);
  const N = 190;
  const fur = new THREE.InstancedMesh(hair, new THREE.MeshStandardMaterial({color: '#c98a4a', roughness: 0.7}), N);
  const o = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    const part = i < 100 ? GASTER : i < 140 ? HEAD : i < 170 ? CHEST : WAIST;
    const a = r() * Math.PI * 2;
    const h = -0.2 + 1.2 * r();
    const q = Math.sqrt(Math.max(0, 1 - h * h));
    const n = new THREE.Vector3(Math.cos(a) * q, h, Math.sin(a) * q);
    o.position.set(part.c[0] + n.x * part.r[0], part.c[1] + n.y * part.r[1], part.c[2] + n.z * part.r[2]);
    n.z -= 0.6;
    o.quaternion.setFromUnitVectors(UP, n.normalize());
    o.scale.set(1, 0.014 + r() * 0.018, 1);
    o.updateMatrix();
    fur.setMatrixAt(i, o.matrix);
  }
  fur.frustumCulled = false;
  const shell = (color: string, rough = 0.26) => new THREE.MeshPhysicalMaterial({color, roughness: rough, metalness: 0.05, clearcoat: 0.9, clearcoatRoughness: 0.2, sheen: 0.4, sheenColor: new THREE.Color('#ff8a4a'), sheenRoughness: 0.5});
  return {
    ball: new THREE.SphereGeometry(1, 40, 28),
    gaster,
    fur,
    red: shell('#6e1d0c'),
    dark: shell('#1c0a08', 0.2),
    limb: shell('#4a140a', 0.32),
    eye: new THREE.MeshPhysicalMaterial({color: '#050507', roughness: 0.08, clearcoat: 1}),
  };
};

const LEGS = [
  {hip: [0.022, 0.068, 0.075], foot: [0.15, 0, 0.205]},
  {hip: [0.026, 0.064, 0.03], foot: [0.2, 0, 0.012]},
  {hip: [0.022, 0.064, -0.02], foot: [0.17, 0, -0.185]},
] as const;

export type AntPose = {
  /** Walk phase in cycles (tripod gait). */
  step?: number;
  /** 0–1: legs scrabbling for hold. */
  panic?: number;
  /** Seconds, for the scrabbling and the antennae. */
  time?: number;
  /** Extra foot offsets [side ±1][leg 0–2]: lets one leg hang over an edge. */
  reach?: (side: 1 | -1, leg: number) => V3 | null;
  /** 0–1: mandibles open. */
  bite?: number;
  /** Head pitch in radians (down is positive). */
  nod?: number;
};

export const Ant = ({step = 0, panic = 0, time = 0, reach, bite = 0.2, nod = 0}: AntPose) => {
  const m = useMemo(makeAnt, []);
  const bob = step ? 0.004 * Math.sin(step * Math.PI * 4) : 0;
  return (
    <group position={[0, bob, 0]}>
      <mesh castShadow geometry={m.gaster} material={m.dark} position={GASTER.c} scale={GASTER.r} rotation={[0.18, 0, 0]} />
      <mesh castShadow geometry={m.ball} material={m.red} position={NODE.c} scale={NODE.r} />
      <Limb a={[0, 0.08, -0.05]} b={[0, 0.08, -0.105]} r0={0.011} r1={0.012} material={m.red} />
      <mesh castShadow geometry={m.ball} material={m.red} position={WAIST.c} scale={WAIST.r} rotation={[0.16, 0, 0]} />
      <mesh castShadow geometry={m.ball} material={m.red} position={CHEST.c} scale={CHEST.r} rotation={[-0.12, 0, 0]} />
      <Limb a={[0, 0.096, 0.09]} b={[0, 0.098, 0.12]} r0={0.018} r1={0.02} material={m.red} />
      <primitive object={m.fur} />
      <group position={[0, 0.098, 0.115]} rotation={[nod, 0, 0]}>
        <group position={[0, -0.098, -0.115]}>
          <mesh castShadow geometry={m.ball} material={m.red} position={HEAD.c} scale={HEAD.r} />
          {([1, -1] as const).map((s) => {
            const w = Math.sin(time * 9 + s) * 0.014 * (1 + panic * 2);
            const elbow: V3 = [s * 0.082, 0.15 + w, 0.2];
            const mid: V3 = [s * 0.088, 0.13 + w * 1.6, 0.27];
            const tip: V3 = [s * (0.066 + w), 0.09 + w * 2.6, 0.335];
            const open = 0.012 + 0.024 * bite;
            return (
              <group key={s}>
                <mesh geometry={m.ball} material={m.eye} position={[s * 0.047, 0.112, 0.166]} scale={[0.0125, 0.0155, 0.0165]} />
                <Limb a={[s * 0.02, 0.112, 0.2]} b={elbow} r0={0.0062} r1={0.0046} material={m.limb} />
                <Limb a={elbow} b={mid} r0={0.0048} r1={0.0056} material={m.limb} />
                <Limb a={mid} b={tip} r0={0.0058} r1={0.0066} material={m.limb} />
                <mesh material={m.limb} geometry={m.ball} position={tip} scale={0.0068} />
                <Limb a={[s * 0.026, 0.082, 0.205]} b={[s * (open + 0.014), 0.078, 0.236]} r0={0.012} r1={0.009} material={m.dark} />
                <Limb a={[s * (open + 0.014), 0.078, 0.236]} b={[s * (open * 0.3), 0.075, 0.258]} r0={0.009} r1={0.003} material={m.dark} />
              </group>
            );
          })}
        </group>
      </group>
      {([1, -1] as const).map((s) =>
        LEGS.map((l, i) => {
          const ph = step * Math.PI * 2 + ((i % 2 === 0) === s > 0 ? 0 : Math.PI);
          const q = time * 30 + i * 2.1 + s * 1.3;
          const walk = step ? 1 : 0;
          const ex = reach?.(s, i) ?? [0, 0, 0];
          const foot: V3 = [
            s * (l.foot[0] + ex[0]) + s * panic * 0.03 * Math.sin(q),
            Math.max(0, Math.cos(ph)) * 0.035 * walk + ex[1] + panic * (0.03 + 0.05 * Math.sin(q * 1.1)),
            l.foot[2] + Math.sin(ph) * 0.04 * walk + ex[2] + panic * 0.06 * Math.cos(q),
          ];
          const hip: V3 = [s * l.hip[0], l.hip[1], l.hip[2]];
          const knee: V3 = [hip[0] + (foot[0] - hip[0]) * 0.52, Math.max(hip[1], foot[1]) + 0.072 + ex[1] * 0.25, hip[2] + (foot[2] - hip[2]) * 0.52];
          const ankle: V3 = [knee[0] + (foot[0] - knee[0]) * 0.74, knee[1] + (foot[1] - knee[1]) * 0.86, knee[2] + (foot[2] - knee[2]) * 0.74];
          return (
            <group key={`${s}${i}`}>
              <Limb a={hip} b={knee} r0={0.0125} r1={0.0082} material={m.limb} />
              <Limb a={knee} b={ankle} r0={0.0084} r1={0.0048} material={m.limb} />
              <Limb a={ankle} b={foot} r0={0.0045} r1={0.0032} material={m.limb} />
            </group>
          );
        }),
      )}
    </group>
  );
};
