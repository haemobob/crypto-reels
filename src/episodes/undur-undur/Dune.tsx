import {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import type {Font} from 'three/examples/jsm/loaders/FontLoader.js';
import data from '../../../episodes/undur-undur/evidence/scene-data.json';
import type {V3} from '../../three/camera';
import {text3D} from '../../three/kit';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {Ant} from './Ant';
import {Antlion} from './Antlion';
import {Dust, ramp} from './Pit';
import {fbm, sandMaterial, sandUniforms} from './sand';
import {DesertEnv, Light, Sky} from './Sky';
import {T} from './timeline';

/**
 * 6 February 2026 as a ridge of sand: the crest is Bitcoin's price minute by minute, from the 07.00 open to the next
 * 07.00. The first hour is stretched (the time axis runs as t^0.45), so the times are marked on the ridge itself.
 */
const LEN = 22;
export const UNIT = 0.5; // world units per percent
const feb = data.feb as number[];
export const xAt = (min: number) => LEN * (min / 1440) ** 0.45;
const minAt = (x: number) => 1440 * (Math.max(0, x) / LEN) ** (1 / 0.45);
export const LOW_X = xAt(data.lowMinute);
export const LOW_Y = Math.min(...feb) * UNIT;
export const LINE_Y = -2 * UNIT;
export const TOP: V3 = [LEN, feb[1439] * UNIT, 0];

const price = (x: number) => {
  const m = Math.min(1439, minAt(x));
  const i = Math.floor(m);
  return feb[i] + (feb[Math.min(1439, i + 1)] - feb[i]) * (m - i);
};
/** Averaged over a short stretch of ridge, so noise doesn't turn the crest into a saw; the low and the close are kept. */
const crestRaw = (x: number) => {
  const w = 0.1 + 0.012 * x;
  let s = 0;
  for (let k = -3; k <= 3; k++) s += price(Math.min(LEN, Math.max(0, x + (k * w) / 3)));
  const keep = Math.max(Math.exp(-(((x - LOW_X) / 0.12) ** 2)), Math.exp(-((x / 0.12) ** 2)), Math.exp(-(((x - LEN) / 0.2) ** 2)));
  return ((s / 7) * (1 - keep) + price(x) * keep) * UNIT;
};
export const crest = (x: number) => (x < 0 ? feb[0] * UNIT * Math.exp(x * 1.5) + 0.32 * x * Math.min(1, -x * 0.4) : x > LEN ? TOP[1] - 0.5 * (x - LEN) : crestRaw(x));
const spine = (x: number) => 0.45 * Math.sin(x * 0.33) * Math.min(1, Math.abs(x) / 4) + 0.12 * Math.sin(x * 1.3) * Math.min(1, Math.abs(x) / 3);
const FLOOR = -4.4;
export const duneHeight = (x: number, z: number) => {
  const c = crest(x);
  const d = Math.abs(z - spine(x));
  const flank = c - 0.62 * Math.sqrt(d * d + 0.0016) + 0.025 + 0.06 * fbm(x * 0.8, z * 0.8) * Math.min(1, d * 2);
  const base = FLOOR + 0.5 * fbm(x * 0.12, z * 0.12) + 1.6 * Math.max(0, fbm(x * 0.05 + 4, z * 0.06));
  const k = 0.5;
  return 0.5 * (flank + base + Math.sqrt((flank - base) ** 2 + k * k));
};
export const onCrest = (x: number): V3 => [x, duneHeight(x, spine(x)), spine(x)];

const duneGeometry = () => {
  const [nx, nz] = [760, 150];
  const g = new THREE.BufferGeometry();
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= nx; i++) {
    // dense over the first hour, wide at the far ends
    const t = i / nx;
    const x = t < 0.08 ? -46 + (t / 0.08) * 43 : t < 0.55 ? -3 + ((t - 0.08) / 0.47) * 10 : t < 0.92 ? 7 + ((t - 0.55) / 0.37) * 19 : 26 + ((t - 0.92) / 0.08) * 60;
    for (let j = 0; j <= nz; j++) {
      const s = (j / nz) * 2 - 1;
      const z = spine(x) + Math.sign(s) * (Math.abs(s) * 2.6 + Math.abs(s) ** 4 * 62);
      pos.push(x, duneHeight(x, z), z);
    }
  }
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const a = i * (nz + 1) + j;
      const b = a + nz + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

export const makeDuneAssets = (font: Font) => {
  const line = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: 420}, (_, i) => {
    const x = (i / 419) ** 1.25 * LEN;
    const p = onCrest(x);
    return new THREE.Vector3(p[0], p[1] + 0.045, p[2]);
  })), 1400, 0.032, 8);
  const label = (s: string, size: number) => text3D(font, s, {size, depth: size * 0.24, bevel: size * 0.02});
  return {
    sand: duneGeometry(),
    line,
    up: label('+12%', 1.5),
    limit: label('\u22122%', 0.42),
  };
};
export type DuneAssets = ReturnType<typeof makeDuneAssets>;

const DUNE_SUN: V3 = [-0.5, 0.5, 0.72];
/** Where the ant is on 6 February: on the crest, then down with the price until the 50x limit. */
const CATCH_X = xAt(8);
export const febAnt = (f: number) => {
  const run = ramp(f, T.plunge - 6, T.plunge + 13, (t) => t ** 1.6);
  return {run, x: -0.35 + 0.35 * ramp(f, T.rehook, T.plunge - 6) + CATCH_X * run};
};
export const EAT = T.plunge + 13;

export const Dune = ({assets, cam}: {assets: DuneAssets; cam: V3}) => {
  const f = useCurrentFrame();
  const sand = useMemo(() => {
    const m = sandMaterial();
    const u = sandUniforms(m);
    u.uR.value = 0.001;
    u.uRipple.value = 0.55;
    return m;
  }, []);
  const {run, x} = febAnt(f);
  const p = onCrest(x);
  const slope = Math.atan2(onCrest(x + 0.25)[1] - onCrest(x - 0.25)[1], 0.5);
  const shut = ramp(f, EAT - 2, EAT + 2, ease.in);
  const chomp = 0.5 * ramp(f, T.first - 6, T.first - 1, ease.out) * (1 - ramp(f, T.first, T.first + 3, ease.in)); // once more, on "dimakan"
  const sink = 0.12 * Math.sin(f / 3) ** 2 * ramp(f, EAT + 6, EAT + 14); // chewing
  // the price draws itself: to the open while we wait, down with the ant, then up to the next morning
  const upto = Math.max(x, f < EAT ? 0 : LOW_X * ramp(f, EAT, EAT + 8), f < T.close - 20 ? 0 : LOW_X + (LEN - LOW_X) * ramp(f, T.close - 14, T.up + 10, ease.inOut));
  const full = f < T.feb - 4; // in the re-hook the whole day is already there: the guess was right
  const n = assets.line.index!.count;
  const share = full ? 1 : Math.min(1, (Math.max(0, upto) / LEN) ** (1 / 1.25));
  assets.line.setDrawRange(0, Math.floor((share * n) / 48) * 48);
  const pop = ramp(f, T.up - 2, T.up + 9, ease.out);
  const showUp = full ? ramp(f, T.right - 8, T.right + 2, ease.out) : f > T.close - 20 ? pop : 0;
  const caught = f >= EAT - 1;
  const glow = (c: string, k: number) => <meshStandardMaterial color={c} emissive={c} emissiveIntensity={k} roughness={0.35} />;
  return (
    <>
      <Sky cam={cam} sun={DUNE_SUN} />
      <DesertEnv />
      <Light at={f > T.close - 8 && f < T.back + 8 ? [LEN - 2, 3, 0] : [LOW_X * 0.7, -1, 0]} reach={7} sun={DUNE_SUN} power={5} />
      <mesh geometry={assets.sand} material={sand} castShadow receiveShadow />
      <mesh geometry={assets.line}><meshBasicMaterial color={new THREE.Color(colors.light).multiplyScalar(2.2)} toneMapped={false} /></mesh>
      {/* the 50x limit: a tripwire across the gap */}
      <mesh position={[LOW_X, LINE_Y, spine(LOW_X)]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 3.4, 8]} />
        <meshBasicMaterial color={new THREE.Color('#ff2038').multiplyScalar(2.4)} toneMapped={false} />
      </mesh>
      <group position={[LOW_X + 0.06, LOW_Y + 0.02 - 0.75 * sink, spine(LOW_X)]} rotation={[0, 0.15, 0]} scale={1.95}>
        <Antlion open={(1 + 0.07 * Math.sin(f / 4)) * (1 - shut) + chomp} body={false} time={f / 30} />
        {caught && (
          <group position={[0, 0.34, 0.03]} rotation={[-1.0, 1.2, 0.5]} scale={0.8}><group position={[0, -0.09, 0]}><Ant panic={1 - sink} time={f / 30} /></group></group>
        )}
      </group>
      {!caught && (
        <group position={[p[0], p[1] + 0.01, p[2]]} rotation={[0, 0, slope]}>
          <group rotation={[0, Math.PI / 2 - Math.PI * ramp(f, T.plunge - 2, T.plunge + 7), 0]} scale={1.45}>
            <Ant time={f / 30} step={run > 0 ? 0 : f / 11} panic={ramp(f, T.plunge - 4, T.plunge)} />
          </group>
        </group>
      )}
      <Dust at={[LOW_X, LINE_Y - 0.4, spine(LOW_X)]} from={EAT} spread={1.3} power={0.4} />
      <group position={[LOW_X + 2.2, LINE_Y + 0.42, spine(LOW_X) + 1.0]} rotation={[0, 0.1, 0]}><mesh castShadow geometry={assets.limit}>{glow('#ff2f45', 0.8)}</mesh></group>
      {showUp > 0 && (
        <group position={[TOP[0] - 0.3, TOP[1] + (full ? 1.75 : 1.05) * showUp - 0.2, spine(LEN)]} rotation={[0, -0.62, 0]} scale={(0.4 + 0.6 * showUp) * (full ? 1.5 : 1)}>
          <mesh castShadow geometry={assets.up}><meshPhysicalMaterial color={full ? '#1677FF' : '#2997FF'} emissive={full ? '#0b3fc0' : '#1677FF'} emissiveIntensity={full ? 0.6 : 0.9} roughness={0.25} clearcoat={1} /></mesh>
        </group>
      )}
    </>
  );
};
