/**
 * The bright low-poly valley (user, 29 Nov 2026: "fun and lively", Zack D. Films / low-poly, colour coding).
 * Same data geometry as Bounce.tsx: height = log2(price) × U, so one unit is one doubling; the cliffs are the real
 * cycle lows, the apexes the real ATHs; the far ridge line is the real BTC weekly chart (2014 → now).
 */
import {useMemo} from 'react';
import * as THREE from 'three';
import {Label3D} from '../../three/Label3D';
import type {TextTexture} from '../../three/assets';
import type {V3} from '../../three/camera';
import {X, Y} from './Bounce';

/** Colour code, one per cycle (labels, trails and cliff caps match). */
export const CYCLE = ['#8B5CF6', '#14B8A6', '#22C55E', '#3B82F6', '#F7931A'];
export const GRASS = '#86CB6E';
export const SKY = '#BFE6F5';

const flat = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.9, flatShading: true, ...extra});
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Rolling meadow: a big plane with a little vertex jitter, flat shaded. */
export const Meadow = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(140, 70, 70, 35);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, (rnd(i) - 0.5) * 0.18);
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[10, 0, 0]} receiveShadow>
      <meshStandardMaterial color={GRASS} roughness={1} flatShading />
    </mesh>
  );
};

/** A low-poly cliff (mesa) whose grassy top is the cycle low; cap coloured by cycle. */
export const Cliff = ({x, h, color, label}: {x: number; h: number; color: string; label?: TextTexture}) => {
  const rock = useMemo(() => flat('#C9B79C'), []);
  const top = h - 0.28;
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, top / 2, 0]} material={rock} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.75, Math.max(0.05, top), 7]} />
      </mesh>
      <mesh position={[0, top + 0.05, 0]} castShadow>
        <cylinderGeometry args={[0.6, 0.58, 0.12, 7]} />
        <meshStandardMaterial color={color} roughness={0.8} flatShading />
      </mesh>
      {label && <Label3D tex={label} height={0.3} position={[0, top - 0.35, 0.8]} />}
    </group>
  );
};

/** The far ridge: the real BTC weekly chart extruded into a mountain range behind the scene. */
export const Ridge = ({pts, z = -5}: {pts: Array<{d: string; c: number}>; z?: number}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const xy = pts.map((p) => {
      const t = new Date(p.d + 'T00:00:00Z');
      return [X(t.getUTCFullYear() + (t.getUTCMonth() + t.getUTCDate() / 31) / 12), Y(p.c)];
    });
    s.moveTo(xy[0][0], 0);
    xy.forEach(([x, y], i) => (i % 2 === 0 || i === xy.length - 1) && s.lineTo(x, y));
    s.lineTo(xy[xy.length - 1][0], 0);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, {depth: 1.6, bevelEnabled: false});
  }, [pts]);
  return (
    <mesh geometry={geo} position={[0, 0, z - 1.6]} receiveShadow>
      <meshStandardMaterial color="#9DBFD6" roughness={1} flatShading />
    </mesh>
  );
};

/** Low-poly trees: round crowns and pines, deterministic, outside `clear` [x0, z0, x1, z1]. */
export const Grove = ({area, count, clear = [], seed = 1}: {area: [number, number, number, number]; count: number; clear?: Array<[number, number, number, number]>; seed?: number}) => {
  const items = useMemo(() => {
    const out: Array<{x: number; z: number; s: number; pine: boolean; shade: number}> = [];
    for (let i = 0; out.length < count && i < count * 10; i++) {
      const x = area[0] + rnd(seed * 999 + i * 2) * (area[2] - area[0]);
      const z = area[1] + rnd(seed * 999 + i * 2 + 1) * (area[3] - area[1]);
      if (clear.some(([a, b, c, d]) => x > a && x < c && z > b && z < d)) continue;
      out.push({x, z, s: 0.6 + rnd(i + 7) * 0.7, pine: rnd(i + 3) > 0.55, shade: rnd(i + 11)});
    }
    return out;
  }, [area, count, clear, seed]);
  const greens = ['#4FA35B', '#5DB868', '#3E8E50', '#6CC072'];
  return (
    <>
      {items.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]} scale={t.s}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.1, 0.7, 5]} />
            <meshStandardMaterial color="#8A5A3B" roughness={1} flatShading />
          </mesh>
          {t.pine ? (
            <mesh position={[0, 1.15, 0]} castShadow>
              <coneGeometry args={[0.5, 1.4, 6]} />
              <meshStandardMaterial color={greens[Math.floor(t.shade * 4)]} roughness={0.9} flatShading />
            </mesh>
          ) : (
            <mesh position={[0, 1.0, 0]} castShadow>
              <icosahedronGeometry args={[0.55, 0]} />
              <meshStandardMaterial color={greens[Math.floor(t.shade * 4)]} roughness={0.9} flatShading />
            </mesh>
          )}
        </group>
      ))}
    </>
  );
};

/** A little low-poly person; `sign` puts a placard above the head; `look` tilts the head up. */
export const Folk = ({position, shirt, sign, rot = 0, look = 0, slump = 0}: {position: V3; shirt: string; sign?: TextTexture; rot?: number; look?: number; slump?: number}) => (
  <group position={position} rotation={[0, rot, 0]}>
    <mesh position={[0, 0.3, 0]} castShadow>
      <cylinderGeometry args={[0.13, 0.17, 0.42, 7]} />
      <meshStandardMaterial color={shirt} roughness={0.8} flatShading />
    </mesh>
    <mesh position={[0, 0.06, 0]} castShadow>
      <cylinderGeometry args={[0.12, 0.12, 0.14, 6]} />
      <meshStandardMaterial color="#2F3A4A" roughness={0.9} flatShading />
    </mesh>
    <group position={[0, 0.62, 0]} rotation={[-look + slump, 0, 0]}>
      <mesh castShadow>
        <icosahedronGeometry args={[0.15, 1]} />
        <meshStandardMaterial color="#F1C9A5" roughness={0.8} flatShading />
      </mesh>
    </group>
    {sign && (
      <group position={[0.16, 0.95, 0]}>
        <mesh position={[0, -0.25, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.5, 5]} />
          <meshStandardMaterial color="#8A5A3B" />
        </mesh>
        <Label3D tex={sign} height={0.2} position={[0, 0.05, 0.02]} rotation={[0, 0, 0]} />
      </group>
    )}
  </group>
);

/** A flag on a pole at `position` (cloth = a coloured plane with a label). */
export const Pennant = ({position, color, label, h = 1.4}: {position: V3; color: string; label: TextTexture; h?: number}) => (
  <group position={position}>
    <mesh position={[0, h / 2, 0]} castShadow>
      <cylinderGeometry args={[0.03, 0.03, h, 6]} />
      <meshStandardMaterial color="#F7F3EA" />
    </mesh>
    <mesh position={[0.42, h - 0.22, 0]} castShadow>
      <planeGeometry args={[0.8, 0.44]} />
      <meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.7} />
    </mesh>
    <Label3D tex={label} height={0.26} position={[0.42, h - 0.22, 0.01]} rotation={[0, 0, 0]} />
  </group>
);

/** A tall low-poly peak whose summit sits at height `top` (for the $1M flag). */
export const Peak = ({x, z, top}: {x: number; z: number; top: number}) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, top / 2, 0]} castShadow receiveShadow>
      <coneGeometry args={[top * 0.42, top, 7]} />
      <meshStandardMaterial color="#B7A98F" roughness={1} flatShading />
    </mesh>
    <mesh position={[0, top * 0.86, 0]}>
      <coneGeometry args={[top * 0.42 * 0.16, top * 0.16, 7]} />
      <meshStandardMaterial color="#FFFFFF" roughness={0.9} flatShading />
    </mesh>
  </group>
);

/** Low-poly clouds drifting across the sky: the world keeps moving even when the camera holds. */
export const Clouds = ({f}: {f: number}) => {
  const items = useMemo(
    () =>
      Array.from({length: 14}, (_, i) => ({
        x0: -20 + rnd(i * 3 + 1) * 70,
        y: 10.5 + rnd(i * 3 + 2) * 6,
        z: -14 + rnd(i * 3 + 3) * 10,
        s: 0.8 + rnd(i * 5) * 1.2,
        v: 0.012 + rnd(i * 7) * 0.012,
      })),
    [],
  );
  return (
    <>
      {items.map((c, i) => {
        const x = ((((c.x0 + f * c.v + 20) % 80) + 80) % 80) - 20;
        return (
          <group key={i} position={[x, c.y, c.z]} scale={c.s}>
            {[[0, 0, 0, 0.9], [0.8, -0.1, 0.1, 0.7], [-0.8, -0.15, 0, 0.65], [0.3, 0.35, 0, 0.6]].map(([dx, dy, dz, r], k) => (
              <mesh key={k} position={[dx, dy, dz]}>
                <icosahedronGeometry args={[r, 0]} />
                <meshStandardMaterial color="#FFFFFF" roughness={1} flatShading emissive="#FFFFFF" emissiveIntensity={0.25} />
              </mesh>
            ))}
          </group>
        );
      })}
    </>
  );
};
