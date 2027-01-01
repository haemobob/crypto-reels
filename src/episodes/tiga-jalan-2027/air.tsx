import {Environment, Lightformer} from '@react-three/drei';
import {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import type {V3} from '../../three/camera';
import {rng} from '../../three/kit';
import {makeClouds, makeScenery} from './blocks';
import {railAt, SEA} from './track';

/** The clouds lie at the starting price: a sunny toy world above it, lava below it. */
export const SUN: V3 = [0.5, 0.78, -0.42];
export const FOG_UP = new THREE.Color('#bdeaff');
export const FOG_LOW = new THREE.Color('#ff8f6b');
const sm = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** 0 above the clouds, 1 below. */
export const below = (camY: number) => 1 - sm(-1.5, -0.7, camY);

export const makeWorld = () => ({clouds: makeClouds(), ...makeScenery()});
export type WorldMeshes = ReturnType<typeof makeWorld>;
export const Land = ({w}: {w: WorldMeshes}) => (
  <>
    <mesh geometry={w.clouds} castShadow={false} receiveShadow><meshStandardMaterial vertexColors roughness={0.95} /></mesh>
    <mesh geometry={w.sky} receiveShadow><meshStandardMaterial vertexColors roughness={0.8} /></mesh>
    <mesh geometry={w.rocks}><meshStandardMaterial vertexColors roughness={0.8} /></mesh>
  </>
);

const skyMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSun: {value: new THREE.Vector3(...SUN).normalize()},
      uUnder: {value: 0},
      a: {value: new THREE.Color('#c9f0ff')}, b: {value: new THREE.Color('#4cc3ff')}, c: {value: new THREE.Color('#1483ff')},
      d: {value: new THREE.Color('#ffb057')}, e: {value: new THREE.Color('#e85aa8')}, g: {value: new THREE.Color('#7b3fe0')},
    },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec3 vD; uniform vec3 uSun; uniform float uUnder; uniform vec3 a, b, c, d, e, g;
      void main(){
        vec3 n = normalize(vD);
        float y = max(n.y, 0.0);
        vec3 k = mix(mix(a, b, smoothstep(0.0, 0.22, y)), c, smoothstep(0.15, 0.75, y));
        float s = max(dot(n, uSun), 0.0);
        k += vec3(0.35, 0.28, 0.1) * pow(s, 24.0);
        k = mix(k, vec3(1.0, 0.87, 0.25) * 1.15, smoothstep(0.9915, 0.9925, s));
        vec3 l = mix(mix(d, e, smoothstep(0.0, 0.2, y)), g, smoothstep(0.12, 0.6, y));
        gl_FragColor = vec4(mix(k, l, uUnder), 1.0);
      }`,
  });
export const Sky = ({cam, under}: {cam: V3; under: number}) => {
  const m = useMemo(skyMaterial, []);
  m.uniforms.uUnder.value = under;
  return <mesh position={cam} material={m} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[300, 48, 32]} /></mesh>;
};

/* ---------------------------------------------------------------- the floor is lava */
const lavaMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: {uT: {value: 0}, uFog: {value: FOG_LOW.clone()}, a: {value: new THREE.Color('#ff4a1c')}, b: {value: new THREE.Color('#ff8a1e')}, c: {value: new THREE.Color('#ffd93b')}, e: {value: new THREE.Color('#e02d12')}},
    vertexShader: 'varying vec3 vP; void main(){ vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `
      varying vec3 vP; uniform float uT; uniform vec3 uFog, a, b, c, e;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){
        vec2 q = vP.xz / 1.35;
        vec2 i = floor(q); vec2 f = fract(q);
        float r = h(i);
        float w = 0.5 + 0.5 * sin(uT * (1.2 + r) + r * 6.28 + i.x * 0.45 + i.y * 0.3);
        vec3 k = mix(mix(a, b, smoothstep(0.1, 0.6, w)), c, smoothstep(0.66, 0.95, w));
        float d = length(cameraPosition - vP);
        float edge = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
        float soft = 0.012 * d;
        k = mix(mix(k, e, 0.55), k, smoothstep(0.05 - soft, 0.06 + soft, edge));
        k = mix(k, k * 1.18 + 0.04, (1.0 - smoothstep(0.1 - soft, 0.12 + soft, f.y)) * step(0.055, edge));
        k = mix(k, uFog, smoothstep(14.0, 80.0, d));
        gl_FragColor = vec4(k, 1.0);
      }`,
  });
export const Lava = () => {
  const f = useCurrentFrame();
  const m = useMemo(lavaMaterial, []);
  m.uniforms.uT.value = f / 30;
  return <mesh position={[30, SEA, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m} frustumCulled={false}><planeGeometry args={[340, 220]} /></mesh>;
};
/** Cubes of lava that hop out of the floor around the car; `burst` frames throw a ring of them up. */
export const LavaPops = ({at, cam, amount, burst = []}: {at: V3; cam: V3; amount: number; burst?: number[]}) => {
  const f = useCurrentFrame();
  const seeds = useMemo(() => {
    const r = rng(9);
    return Array.from({length: 44}, () => [r(), r(), r(), r()]);
  }, []);
  if (amount <= 0.01) return null;
  return (
    <>
      {seeds.map(([a, b, c, d], i) => {
        const hit = i < 18 ? burst.find((x) => f >= x && f < x + 46) : undefined;
        const period = 46 + Math.round(30 * a);
        const t = hit !== undefined ? (f - hit) / 30 : ((f + Math.round(b * period)) % period) / 30;
        const up = hit !== undefined ? 7.5 + 4 * c : 4 + 3.2 * c;
        const y = SEA + up * t - 6.6 * t * t;
        const cx = Math.round(at[0] / 12) * 12;
        const ang = d * Math.PI * 2;
        const x = hit !== undefined ? at[0] + Math.cos(ang) * (1.4 + 2.2 * t) : cx + (a - 0.5) * 34;
        const z = at[2] + (hit !== undefined ? Math.sin(ang) * (1.4 + 2.2 * t) : (c < 0.5 ? -1 : 1) * (3 + 9 * b));
        if (y < SEA - 0.3) return null;
        const s = (0.16 + 0.26 * d) * amount * sm(2.6, 5, Math.hypot(x - cam[0], y - cam[1], z - cam[2])); // none in the lens
        if (s < 0.01) return null;
        return <mesh key={i} position={[x, y, z]} rotation={[t * 5 * (a + 0.3), t * 4, 0]}><boxGeometry args={[s, s, s]} /><meshBasicMaterial color={['#ff7a1c', '#ffb52a', '#ffe04a'][i % 3]} toneMapped={false} /></mesh>;
      })}
    </>
  );
};

/** Bright sun above, warm glow from the lava below. */
export const Light = ({at, under, reach = 7}: {at: V3; under: number; reach?: number}) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  target.position.set(...at);
  target.updateMatrixWorld();
  const l = new THREE.Vector3(...SUN).normalize().multiplyScalar(30);
  const mix = (a: string, b: string) => new THREE.Color(a).lerp(new THREE.Color(b), under);
  return (
    <>
      <primitive object={target} />
      <directionalLight
        position={[at[0] + l.x, at[1] + l.y, at[2] + l.z]}
        target={target}
        color={mix('#fff3d6', '#ffe0c8')}
        intensity={2.5 * (1 - under) + 1.5 * under}
        castShadow
        shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-reach}
        shadow-camera-right={reach}
        shadow-camera-top={reach}
        shadow-camera-bottom={-reach}
        shadow-camera-near={5}
        shadow-camera-far={60}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
        shadow-intensity={0.62}
      />
      <hemisphereLight args={[mix('#f2fbff', '#e9c8ff'), mix('#a9dcff', '#ff9a45'), 1.9 * (1 - under) + 2.3 * under]} />
    </>
  );
};
export const AirEnv = () => (
  <Environment resolution={128} frames={1} environmentIntensity={0.4}>
    <color attach="background" args={['#8fd6ff']} />
    <Lightformer form="circle" intensity={12} color="#fff0d0" position={[5, 7, -5]} scale={3} />
    <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[0, 0.5, -8]} scale={[20, 4, 1]} />
    <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[0, 0.5, 8]} rotation-y={Math.PI} scale={[20, 4, 1]} />
  </Environment>
);
