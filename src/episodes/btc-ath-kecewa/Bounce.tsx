/**
 * The bouncing Bitcoin: each cycle is one bounce up a staircase of cycle lows. Height is log2(price), so one unit of
 * height is one doubling: the bounce above each step is that cycle's doublings (9.2, 6.9, 4.4, 3.0), the apex is the
 * real ATH, and each step is the real cycle low. The fifth bounce (to $220K) is a SIMULASI.
 * Contact points and apexes are real data; the arcs between them are illustrative.
 */
import {ContactShadows} from '@react-three/drei';
import {useMemo} from 'react';
import * as THREE from 'three';
import {Label3D} from '../../three/Label3D';
import type {TextTexture} from '../../three/assets';
import type {V3} from '../../three/camera';

export const ORANGE = '#F7931A';
export const BLUE = '#2997FF';

/** Height per doubling and depth per year (world units). */
const U = 0.55;
const YR = 0.95;
export const X = (year: number) => (year - 2011) * YR;
export const Y = (price: number) => Math.log2(price) * U;

/** Cycle lows (contact points) and tops (apexes): [decimal year, price]. */
export const LOWS: Array<[number, number]> = [
  [2011.88, 2.01], // 18 Nov 2011
  [2015.04, 172], // 14 Jan 2015
  [2018.96, 3191], // 15 Dec 2018
  [2022.89, 15599], // 21 Nov 2022
  [2026.89, 55150], // 21 Nov 2026 (low so far)
];
export const TOPS: Array<[number, number]> = [
  [2013.91, 1163], // 30 Nov 2013
  [2017.96, 20089], // 17 Dec 2017
  [2021.86, 68790], // 10 Nov 2021
  [2025.76, 126198], // 6 Oct 2025
  [2029.8, 220000], // SIMULASI
];
export const HALVINGS = [2012.91, 2016.52, 2020.36, 2024.3, 2028.29];
export const ONE_M = 1_000_000;

/** The ball's path for bounce i: up from low i to top i, down to low i+1 (quadratic arcs). */
export const bounceCurve = (i: number) => {
  const [xl, pl] = LOWS[i];
  const [xt, pt] = TOPS[i];
  const a = new THREE.Vector3(X(xl), Y(pl), 0);
  const t = new THREE.Vector3(X(xt), Y(pt), 0);
  const path = new THREE.CurvePath<THREE.Vector3>();
  path.add(new THREE.QuadraticBezierCurve3(a, new THREE.Vector3(a.x + (t.x - a.x) * 0.18, t.y + 0.15, 0), t));
  if (i + 1 < LOWS.length) {
    const [xn, pn] = LOWS[i + 1];
    const b = new THREE.Vector3(X(xn), Y(pn), 0);
    path.add(new THREE.QuadraticBezierCurve3(t, new THREE.Vector3(t.x + (b.x - t.x) * 0.82, t.y + 0.15, 0), b));
  }
  return path;
};

/** A glowing orange trail along a curve, drawn up to `upto` (0–1). */
export const Trail = ({curve, upto, dashed = false, color = ORANGE}: {curve: THREE.Curve<THREE.Vector3>; upto: number; dashed?: boolean; color?: string}) => {
  const pts = useMemo(() => curve.getSpacedPoints(160), [curve]);
  if (upto <= 0.005) return null;
  const n = Math.max(2, Math.round(pts.length * Math.min(1, upto)));
  const shown = pts.slice(0, n);
  if (dashed) {
    return (
      <>
        {shown.map((p, i) =>
          i % 6 < 3 && i + 1 < shown.length ? (
            <mesh key={i} position={p.clone().lerp(shown[i + 1], 0.5)}>
              <sphereGeometry args={[0.045, 8, 6]} />
              <meshBasicMaterial color={color} toneMapped={false} />
            </mesh>
          ) : null,
        )}
      </>
    );
  }
  const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(shown), Math.max(8, n), 0.045, 8, false);
  return (
    <mesh geometry={tube}>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} toneMapped={false} />
    </mesh>
  );
};

/** A dark pedestal under each cycle low; its top is where the ball lands. */
export const Pedestal = ({year, price, label}: {year: number; price: number; label?: TextTexture}) => {
  const h = Y(price);
  return (
    <group position={[X(year), 0, 0]}>
      <mesh position={[0, (h - 0.28) / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.62, Math.max(0.02, h - 0.28), 0.62]} />
        <meshPhysicalMaterial color="#1A1F29" roughness={0.3} metalness={0.7} clearcoat={1} clearcoatRoughness={0.25} />
      </mesh>
      {/* a blue light edge on the landing pad */}
      <mesh position={[0, h - 0.27, 0]}>
        <boxGeometry args={[0.66, 0.03, 0.66]} />
        <meshBasicMaterial color={BLUE} toneMapped={false} />
      </mesh>
      {label && <Label3D tex={label} height={0.26} position={[0, h - 0.55, 0.33]} rotation={[0, 0, 0]} />}
    </group>
  );
};

/** The Bitcoin ball: orange, with the ₿ glyph painted on (canvas texture). */
export const Ball = ({position, tex, spin = 0}: {position: V3; tex: THREE.Texture; spin?: number}) => (
  <mesh position={position} castShadow rotation={[0, -0.6, -spin]}>
    <sphereGeometry args={[0.28, 48, 48]} />
    <meshPhysicalMaterial color="#FFFFFF" map={tex} roughness={0.3} metalness={0.05} clearcoat={1} clearcoatRoughness={0.2} emissive={ORANGE} emissiveIntensity={0.18} />
  </mesh>
);

/** The price ruler on the back wall: lines at $1K…$1M (log), labels on the left. */
export const Ruler = ({labels, x0, x1, z = -1.6, oneM = 1}: {labels: Record<string, TextTexture>; x0: number; x1: number; z?: number; oneM?: number}) => {
  const levels: Array<[number, string]> = [
    [10, '$10'],
    [100, '$100'],
    [1000, '$1rb'],
    [10000, '$10rb'],
    [100000, '$100rb'],
    [ONE_M, '$1 JUTA'],
  ];
  return (
    <group>
      <mesh position={[(x0 + x1) / 2, 8, z - 0.05]} receiveShadow>
        <planeGeometry args={[x1 - x0 + 60, 60]} />
        <meshStandardMaterial color="#0E131B" roughness={0.85} />
      </mesh>
      {levels.map(([p, k]) => {
        const isM = p === ONE_M;
        return (
          <group key={k}>
            <mesh position={[(x0 + x1) / 2, Y(p), z]}>
              <boxGeometry args={[x1 - x0, isM ? 0.035 : 0.012, 0.01]} />
              <meshBasicMaterial color={isM ? BLUE : '#FFFFFF'} transparent opacity={isM ? oneM : 0.14} toneMapped={false} />
            </mesh>
            <Label3D tex={labels[k]} height={isM ? 0.26 : 0.18} position={[x0 - 0.2, Y(p) + 0.14, z + 0.01]} rotation={[0, 0, 0]} opacity={isM ? oneM : 0.8} />
          </group>
        );
      })}
    </group>
  );
};

/** Halving markers: thin blue light strips across the floor. */
export const Halvings = ({label, upto = 99}: {label: TextTexture; upto?: number}) => (
  <>
    {HALVINGS.filter((h) => h <= upto).map((h) => (
      <group key={h} position={[X(h), 0.005, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.05, 3]} />
          <meshBasicMaterial color={BLUE} toneMapped={false} />
        </mesh>
        <Label3D tex={label} height={0.16} position={[0, 0.01, 1.2]} flat />
      </group>
    ))}
  </>
);

export const Floor = () => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[120, 60]} />
      <meshStandardMaterial color="#05060A" roughness={0.95} metalness={0} />
    </mesh>
    <ContactShadows position={[8, 0.003, 0]} opacity={0.6} scale={30} blur={2.2} far={8} resolution={1024} frames={1} />
  </>
);

/** The real weekly BTC closes (Sep 2014 → now) as a faint line on the wall, behind the bounce arcs. */
export const RealPath = ({pts, z = -1.5, upto = 1}: {pts: Array<{d: string; c: number}>; z?: number; upto?: number}) => {
  const curve = useMemo(() => {
    const v = pts.map((p) => {
      const t = new Date(p.d + 'T00:00:00Z');
      const yr = t.getUTCFullYear() + (t.getUTCMonth() + t.getUTCDate() / 31) / 12;
      return new THREE.Vector3(X(yr), Y(p.c), z);
    });
    return new THREE.CatmullRomCurve3(v);
  }, [pts, z]);
  const geo = useMemo(() => new THREE.TubeGeometry(curve, 900, 0.022, 6, false), [curve]);
  if (upto <= 0) return null;
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial color="#FFFFFF" transparent opacity={0.32 * Math.min(1, upto)} toneMapped={false} />
    </mesh>
  );
};
