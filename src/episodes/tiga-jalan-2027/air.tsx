import {Environment, Lightformer} from '@react-three/drei';
import {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import type {V3} from '../../three/camera';
import {rng} from '../../three/kit';
import {LEN, railAt, SEA, xOf} from './track';

/** The clouds lie at the starting price: sunshine above it, a storm below it. */
export const SUN: V3 = [0.62, 0.5, -0.6];
export const HAZE = new THREE.Color('#b9d8f6');
export const GLOOM = new THREE.Color('#0a1424');
const sm = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** 0 above the clouds, 1 below. */
export const below = (camY: number) => 1 - sm(-1.35, -0.55, camY);

/* ---------------------------------------------------------------- cloud relief, baked once */
const SIZE = 768;
const puff = (n: number, seed: number) => {
  const r = rng(seed);
  const c = Array.from({length: n * n}, () => [r(), r(), 0.72 + 0.5 * r()]);
  return (u: number, v: number) => {
    const [x, y] = [u * n, v * n];
    const [i, j] = [Math.floor(x), Math.floor(y)];
    let h = 0;
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        const p = c[((((j + b) % n) + n) % n) * n + ((((i + a) % n) + n) % n)];
        const d = ((i + a + p[0] - x) ** 2 + (j + b + p[1] - y) ** 2) / (p[2] * p[2]);
        if (d < 1) h = Math.max(h, Math.sqrt(1 - d) * p[2]);
      }
    return h;
  };
};
let baked: {h: Float32Array; tex: THREE.DataTexture} | null = null;
export const relief = () => {
  if (baked) return baked;
  const [a, b, c, d] = [puff(4, 11), puff(9, 23), puff(21, 37), puff(47, 51)];
  const h = new Float32Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const [u, v] = [x / SIZE, y / SIZE];
    h[y * SIZE + x] = 0.56 * a(u, v) + 0.3 * b(u, v) + 0.15 * c(u, v) + 0.07 * d(u, v);
  }
  const px = new Uint8Array(SIZE * SIZE * 4);
  const at = (x: number, y: number) => h[((y + SIZE) % SIZE) * SIZE + ((x + SIZE) % SIZE)];
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const i = (y * SIZE + x) * 4;
    px[i] = Math.min(255, Math.max(0, 128 + (at(x + 1, y) - at(x - 1, y)) * 0.5 * SIZE * 7));
    px[i + 1] = Math.min(255, Math.max(0, 128 + (at(x, y + 1) - at(x, y - 1)) * 0.5 * SIZE * 7));
    px[i + 2] = Math.min(255, at(x, y) * 255);
    px[i + 3] = 255;
  }
  const tex = new THREE.DataTexture(px, SIZE, SIZE, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  baked = {h, tex};
  return baked;
};
const TILE = 21;
const bump = (x: number, z: number) => {
  const {h} = relief();
  const u = (((x / TILE) % 1) + 1) % 1;
  const v = (((z / TILE) % 1) + 1) % 1;
  return h[Math.floor(v * SIZE) * SIZE + Math.floor(u * SIZE)];
};

/** Signed distance to the tear in the clouds that road one falls through (negative inside). */
const tear = (x: number, z: number) => {
  const cx = Math.min(16.6, Math.max(6.8, x));
  const c = railAt(1, cx);
  const wobble = 0.55 * Math.sin(x * 1.3) + 0.4 * Math.sin(z * 1.9 + x * 0.6);
  return Math.hypot(x - cx, (z - c[2] + 0.35) * 1.05) - 2.5 - wobble * 0.5;
};
/** How far this spot is from every rail: the cloud tops stay low along them. */
const clear = (x: number, z: number) => {
  let d = 99;
  for (const r of [1, 2, 3] as const) d = Math.min(d, Math.abs(z - railAt(r, Math.max(-120, Math.min(150, x)))[2]));
  return sm(1.5, 11, d);
};
const BASE = -0.95;
/** Along road one the ceiling arches up, so a year under the starting price stays visible underneath. */
const arch = (x: number, z: number) => 2.3 * sm(19, 27, x) * (1 - sm(112, 121, x)) * (1 - sm(2.6, 6, Math.abs(z - railAt(1, Math.max(0, Math.min(140, x)))[2])));
/** In late 2026 the price went under today's: the clouds sink with the rail there, so the car never floats on them. */
const sink = (x: number, z: number) => {
  if (x > 0 || x < -LEN) return 0;
  const p = railAt(2, x);
  return Math.min(0, p[1] - 0.25) * (1 - sm(1.6, 7, Math.abs(z - p[2]))) * sm(0, 2.5, -x);
};
const sheet = (top: boolean) => {
  const xs: number[] = [];
  for (let x = -150; x < 190; x += x < -60 || x > 34 ? 1.5 : x < -14 ? 0.5 : 0.24) xs.push(x);
  const zs: number[] = [];
  for (let z = -110; z < 110; z += Math.abs(z) < 11 ? 0.24 : 0.24 + (Math.abs(z) - 11) * 0.05) zs.push(z);
  const pos = new Float32Array(xs.length * zs.length * 3);
  const gap = new Float32Array(xs.length * zs.length);
  let k = 0;
  xs.forEach((x, i) => zs.forEach((z, j) => {
    const s = tear(x, z);
    const b = bump(x, z);
    const far = clear(x, z);
    const edge = Math.sqrt(Math.min(1, Math.max(0, s / 1.5)));
    const y = top ? BASE + edge * (0.22 + 0.72 * b + far * (3.1 * b - 0.3)) : BASE - edge * (0.12 + 0.5 * bump(x * 1.1 + 9, z * 1.1)) * (0.45 + 0.9 * far);
    pos.set([x, y + arch(x, z) + sink(x, z), z], k);
    k += 3;
    gap[i * zs.length + j] = s;
  }));
  const idx: number[] = [];
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    const a = i * zs.length + j;
    const b = a + zs.length;
    if (Math.max(gap[a], gap[a + 1], gap[b], gap[b + 1]) < 0) continue;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('gap', new THREE.BufferAttribute(gap, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
export const makeClouds = () => ({top: sheet(true), under: sheet(false)});
export type Clouds = ReturnType<typeof makeClouds>;

const cloudMaterial = (top: boolean) =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {uMap: {value: relief().tex}, uSun: {value: new THREE.Vector3(...SUN).normalize()}, uHaze: {value: HAZE.clone()}, uFar: {value: new THREE.Vector2(34, 175)}, uFlash: {value: 0}, uDrift: {value: 0}},
    vertexShader: `attribute float gap; varying vec3 vP; varying vec3 vN; varying float vG;
      void main(){ vP = position; vN = normal; vG = gap; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform sampler2D uMap; uniform vec3 uSun; uniform vec3 uHaze; uniform vec2 uFar; uniform float uFlash; uniform float uDrift;
      varying vec3 vP; varying vec3 vN; varying float vG;
      void main(){
        vec3 a = texture2D(uMap, vP.xz / 21.0).rgb;
        vec3 b = texture2D(uMap, vP.xz / 6.1 + vec2(uDrift, 0.31)).rgb;
        vec3 c = texture2D(uMap, vP.zx / 2.1 + vec2(0.17, -uDrift * 2.0)).rgb;
        if (vG - 0.75 * (b.z * 0.6 + c.z * 0.4) < 0.0) discard;
        vec2 g = (a.xy - 0.502) * 1.5 + (b.xy - 0.502) * 1.5 + (c.xy - 0.502) * 0.7;
        float s = ${top ? '1.0' : '-1.0'};
        vec3 base = normalize(vN); if (base.y * s < 0.0) base = -base;
        vec3 n = normalize(base + vec3(-g.x, 0.0, -g.y) * ${top ? '0.75' : '0.9'});
        float d = length(vP - cameraPosition);
        vec3 col;
        ${top ? `
        float lit = dot(n, uSun);
        float crev = smoothstep(0.12, 0.75, a.z * 0.62 + b.z * 0.38);
        vec3 shade = mix(vec3(0.05, 0.14, 0.46), vec3(0.24, 0.42, 0.86), crev);
        vec3 sun = mix(vec3(0.85, 0.72, 0.68), vec3(2.3, 2.08, 1.82), crev);
        col = mix(shade, sun, smoothstep(0.02, 0.98, lit));
        vec3 v = normalize(cameraPosition - vP);
        float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0);
        col += vec3(1.0, 0.9, 0.78) * rim * 0.28 * (0.4 + 0.6 * max(dot(-v, uSun), 0.0));
        // the walls of the tear sink into the storm
        float deep = smoothstep(2.1, 0.25, vG + (b.z - 0.5) * 0.8);
        col = mix(col, vec3(0.035, 0.075, 0.18) + vec3(0.5, 0.7, 1.2) * uFlash, deep * 0.9);` : `
        float belly = smoothstep(0.1, 0.9, a.z * 0.55 + b.z * 0.45);
        float face = clamp(dot(n, normalize(vec3(0.35, -0.9, 0.25))) * 0.5 + 0.5, 0.0, 1.0);
        col = mix(vec3(0.006, 0.012, 0.028), vec3(0.05, 0.095, 0.19), belly * face);
        col += vec3(0.34, 0.52, 1.0) * uFlash * (0.15 + belly) * exp(-d * 0.028);
        // daylight comes in through the tear
        col += vec3(0.55, 0.8, 1.25) * smoothstep(2.6, 0.3, vG) * 0.5;`}
        col = mix(col, uHaze, smoothstep(uFar.x, uFar.y, d));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });

export const Clouds3D = ({clouds, flash = 0, under}: {clouds: Clouds; flash?: number; under: number}) => {
  const f = useCurrentFrame();
  const [top, low] = useMemo(() => [cloudMaterial(true), cloudMaterial(false)], []);
  for (const m of [top, low]) {
    m.uniforms.uFlash.value = flash;
    m.uniforms.uDrift.value = f * 0.0003;
  }
  low.uniforms.uHaze.value.copy(GLOOM).multiplyScalar(0.7 + flash);
  low.uniforms.uFar.value.set(8, 70);
  top.uniforms.uHaze.value.set(0.50, 0.72, 1.12);
  return (
    <>
      {under < 0.98 && <mesh geometry={clouds.top} material={top} frustumCulled={false} />}
      <mesh geometry={clouds.under} material={low} frustumCulled={false} />
    </>
  );
};

/* ---------------------------------------------------------------- sky */
const skyMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {uSun: {value: new THREE.Vector3(...SUN).normalize()}, uUnder: {value: 0}, uFlash: {value: 0}},
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec3 vD; uniform vec3 uSun; uniform float uUnder; uniform float uFlash;
      void main(){
        vec3 d = normalize(vD);
        float y = max(d.y, 0.0);
        vec3 c = mix(vec3(0.54, 0.77, 1.16), vec3(0.11, 0.34, 0.98), smoothstep(0.0, 0.26, y));
        c = mix(c, vec3(0.012, 0.07, 0.40), smoothstep(0.15, 0.8, y));
        float s = max(dot(d, uSun), 0.0);
        c += vec3(1.0, 0.82, 0.6) * (0.28 * pow(s, 5.0) + 0.6 * pow(s, 50.0)) + vec3(1.0, 0.95, 0.85) * smoothstep(0.9985, 0.9992, s) * 12.0;
        vec3 storm = mix(vec3(0.032, 0.062, 0.12), vec3(0.01, 0.02, 0.045), smoothstep(0.0, 0.25, y)) + vec3(0.25, 0.4, 0.8) * uFlash * 0.7;
        c = mix(c, storm, uUnder);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
export const Sky = ({cam, under, flash = 0}: {cam: V3; under: number; flash?: number}) => {
  const m = useMemo(skyMaterial, []);
  m.uniforms.uUnder.value = under;
  m.uniforms.uFlash.value = flash;
  return (
    <mesh position={cam} material={m} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[300, 48, 32]} />
    </mesh>
  );
};

/* ---------------------------------------------------------------- the sea under the clouds */
const seaMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: {uMap: {value: relief().tex}, uT: {value: 0}, uFlash: {value: 0}, uGloom: {value: GLOOM.clone()}},
    vertexShader: `varying vec3 vP; uniform float uT;
      void main(){ vec3 p = (modelMatrix * vec4(position, 1.0)).xyz;
        p.y += 0.2 * sin(p.x * 0.41 + p.z * 0.23 + uT * 1.5) + 0.16 * sin(p.z * 0.63 - uT * 1.3 - p.x * 0.29) + 0.09 * sin(p.x * 1.1 - p.z * 1.3 + uT * 2.2);
        vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `
      varying vec3 vP; uniform sampler2D uMap; uniform float uT; uniform float uFlash; uniform vec3 uGloom;
      void main(){
        vec2 a = texture2D(uMap, vP.xz / 11.0 + vec2(uT * 0.02, uT * 0.013)).xy - 0.502;
        vec2 b = texture2D(uMap, vP.zx / 4.1 - vec2(uT * 0.03, uT * 0.021)).xy - 0.502;
        float crest = texture2D(uMap, vP.xz / 6.0 + vec2(uT * 0.03, 0.0)).z;
        vec2 w = vec2(0.08 * cos(vP.x * 0.41 + vP.z * 0.23 + uT * 1.5) + 0.1 * cos(vP.x * 1.1 - vP.z * 1.3 + uT * 2.2), 0.1 * cos(vP.z * 0.63 - uT * 1.3 - vP.x * 0.29) - 0.1 * cos(vP.x * 1.1 - vP.z * 1.3 + uT * 2.2));
        vec2 e = texture2D(uMap, mat2(0.8, 0.6, -0.6, 0.8) * vP.xz / 1.9 + vec2(-uT * 0.05, uT * 0.04)).xy - 0.502;
        a = clamp(a, -0.2, 0.2); b = clamp(b, -0.2, 0.2); e = clamp(e, -0.2, 0.2);
        vec3 n = normalize(vec3(-a.x * 1.2 - b.x * 1.1 - e.x * 0.55 - w.x, 1.0, -a.y * 1.2 - b.y * 1.1 - e.y * 0.55 - w.y));
        vec3 v = normalize(cameraPosition - vP);
        float d = length(cameraPosition - vP);
        float fr = 0.03 + 0.97 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
        vec3 r = reflect(-v, n);
        vec3 sky = mix(vec3(0.05, 0.10, 0.2), vec3(0.015, 0.03, 0.07), smoothstep(0.0, 0.5, r.y)) + vec3(0.4, 0.6, 1.1) * uFlash * 0.8;
        vec3 col = mix(vec3(0.004, 0.013, 0.032), sky * 1.5, fr);
        // daylight falling through the tear
        float glow = exp(-dot(vP.xz - vec2(13.0, -4.6), vP.xz - vec2(13.0, -4.6)) * 0.022);
        col += vec3(0.35, 0.62, 1.1) * glow * (0.10 + 0.9 * pow(max(r.y, 0.0), 6.0) * 0.5);
        col += vec3(0.3, 0.42, 0.6) * smoothstep(0.66, 0.86, crest) * (0.10 + uFlash * 0.5 + glow * 0.5);
        col = mix(col, uGloom * (0.7 + uFlash), smoothstep(9.0, 75.0, d));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
export const Sea = ({flash = 0}: {flash?: number}) => {
  const f = useCurrentFrame();
  const m = useMemo(seaMaterial, []);
  const g = useMemo(() => new THREE.PlaneGeometry(260, 130, 260, 130).rotateX(-Math.PI / 2), []);
  m.uniforms.uT.value = f / 30;
  m.uniforms.uFlash.value = flash;
  return <mesh position={[30, SEA, 0]} geometry={g} material={m} frustumCulled={false} />;
};

/** Rain round the camera, slanted by the wind; each streak wraps inside its own box. */
export const Rain = ({cam, amount}: {cam: V3; amount: number}) => {
  const f = useCurrentFrame();
  const seeds = useMemo(() => {
    const r = rng(5);
    return Array.from({length: 520}, () => [r(), r(), r(), 0.5 + r()]);
  }, []);
  const g = useMemo(() => new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(520 * 6), 3)), []);
  if (amount <= 0.01) return null;
  const a = g.attributes.position as THREE.BufferAttribute;
  const wrap = (v: number, c: number, s: number) => c + ((((v - c) % s) + s) % s) - s / 2;
  seeds.forEach(([x, y, z, k], i) => {
    const px = wrap(x * 16 - f * 0.12, cam[0], 16);
    const py = Math.min(-1.3, wrap(y * 10 - f * 0.72 * k, cam[1], 10));
    const pz = wrap(z * 14, cam[2], 14);
    a.setXYZ(i * 2, px, py, pz);
    a.setXYZ(i * 2 + 1, px + 0.07, py + 0.5 * k, pz);
  });
  a.needsUpdate = true;
  return (
    <lineSegments geometry={g} frustumCulled={false}>
      <lineBasicMaterial color="#9fc4ff" transparent opacity={0.34 * amount} blending={THREE.AdditiveBlending} depthWrite={false} />
    </lineSegments>
  );
};

/** One lightning bolt from the clouds to the sea. */
export const Bolt = ({at, seed, power}: {at: [number, number]; seed: number; power: number}) => {
  const g = useMemo(() => {
    const r = rng(seed);
    const pts: THREE.Vector3[] = [];
    let [x, z] = at;
    for (let y = -1; y > SEA; y -= 0.55) {
      pts.push(new THREE.Vector3(x, y, z));
      x += (r() - 0.5) * 1.1;
      z += (r() - 0.5) * 1.1;
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), 90, 0.05, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);
  if (power <= 0.02) return null;
  return <mesh geometry={g}><meshBasicMaterial color={new THREE.Color('#cfe2ff').multiplyScalar(6 * power)} toneMapped={false} fog={false} /></mesh>;
};

/** Sunlight above, a cold dim fill below. */
export const Light = ({at, under, flash = 0, reach = 7}: {at: V3; under: number; flash?: number; reach?: number}) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  target.position.set(...at);
  target.updateMatrixWorld();
  const l = new THREE.Vector3(...SUN).normalize().multiplyScalar(30);
  return (
    <>
      <primitive object={target} />
      <directionalLight
        position={[at[0] + l.x, at[1] + l.y, at[2] + l.z]}
        target={target}
        color={under > 0.5 ? '#8fb4ff' : '#fff0d8'}
        intensity={3.5 * (1 - under) + under * (1.0 + 7 * flash)}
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
      />
      <hemisphereLight args={['#8fc0ff', '#dfeaff', 0.95 * (1 - under) + 0.3 * under]} />
    </>
  );
};
export const AirEnv = () => (
  <Environment resolution={128} frames={1}>
    <color attach="background" args={['#3f86e0']} />
    <Lightformer form="circle" intensity={16} color="#fff0d0" position={[6, 5, -6]} scale={2.4} />
    <Lightformer form="rect" intensity={2.6} color="#eaf4ff" position={[0, -5, 0]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} />
    <Lightformer form="rect" intensity={1.5} color="#cfe6ff" position={[0, 0.3, -8]} scale={[20, 2, 1]} />
    <Lightformer form="rect" intensity={1.5} color="#cfe6ff" position={[0, 0.3, 8]} rotation-y={Math.PI} scale={[20, 2, 1]} />
    <Lightformer form="rect" intensity={1.2} color="#2f6fe0" position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[14, 14, 1]} />
  </Environment>
);
export const LOWEST = xOf(14);
