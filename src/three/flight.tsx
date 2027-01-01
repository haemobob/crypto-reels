import {useFrame, useThree} from '@react-three/fiber';
import {BlendFunction, BloomEffect, BrightnessContrastEffect, DepthOfFieldEffect, EffectComposer, EffectPass, HueSaturationEffect, NoiseEffect, RenderPass, ShaderPass, SMAAEffect, ToneMappingEffect, ToneMappingMode} from 'postprocessing';
import {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import type {V3} from './camera';

/**
 * A flying camera: unlike KeyedCamera (which eases to a stop at every key), it runs a smooth spline through its keys,
 * so the move never parks between beats. Each shot is a list of keys; a new shot is a cut. `roll` banks the horizon
 * (radians), `stop` makes the camera come to rest at a key. `kicks` are impacts: a decaying shake from that frame.
 */
export type FlyKey = {f: number; pos: V3; look: V3; fov?: number; roll?: number; stop?: boolean};
export type Kick = {f: number; amp: number; decay?: number};

const hermite = (f: number, keys: FlyKey[], get: (k: FlyKey) => number) => {
  let i = 0;
  while (i + 2 < keys.length && keys[i + 1].f <= f) i++;
  const a = keys[i];
  const b = keys[Math.min(i + 1, keys.length - 1)];
  if (b.f <= a.f) return get(a);
  const slope = (j: number) => {
    const k = keys[j];
    if (k.stop) return 0;
    const p = keys[Math.max(0, j - 1)];
    const n = keys[Math.min(keys.length - 1, j + 1)];
    return n.f === p.f ? 0 : (get(n) - get(p)) / (n.f - p.f);
  };
  const h = b.f - a.f;
  const t = Math.min(1, Math.max(0, (f - a.f) / h));
  const [t2, t3] = [t * t, t * t * t];
  return (2 * t3 - 3 * t2 + 1) * get(a) + (t3 - 2 * t2 + t) * h * slope(i) + (-2 * t3 + 3 * t2) * get(b) + (t3 - t2) * h * slope(Math.min(i + 1, keys.length - 1));
};

export const flyAt = (f: number, shots: FlyKey[][], kicks: Kick[] = []) => {
  let s = 0;
  while (s + 1 < shots.length && shots[s + 1][0].f <= f) s++;
  const keys = shots[s];
  const v = (get: (k: FlyKey) => V3): V3 => [0, 1, 2].map((c) => hermite(f, keys, (k) => get(k)[c])) as V3;
  const shake = kicks.reduce((a, k) => (f >= k.f ? a + k.amp * Math.exp(-(f - k.f) / (k.decay ?? 5)) : a), 0);
  const n = (k: number) => Math.sin(f * 2.1 * k + k * 4) * 0.6 + Math.sin(f * 3.7 * k + k) * 0.4;
  const pos = v((k) => k.pos);
  const look = v((k) => k.look);
  return {
    shot: s,
    pos: [pos[0] + n(1) * shake, pos[1] + n(1.3) * shake, pos[2]] as V3,
    look: [look[0] + n(0.8) * shake * 0.6, look[1] + n(1.1) * shake * 0.6, look[2]] as V3,
    fov: hermite(f, keys, (k) => k.fov ?? 40),
    roll: hermite(f, keys, (k) => k.roll ?? 0) + n(0.9) * shake * 0.05,
  };
};

const place = (cam: THREE.PerspectiveCamera, k: ReturnType<typeof flyAt>, aspect: number) => {
  cam.position.set(...k.pos);
  cam.fov = k.fov;
  cam.aspect = aspect;
  cam.near = 0.02;
  cam.far = 400;
  cam.up.set(0, 1, 0);
  cam.lookAt(...k.look);
  cam.rotateZ(k.roll);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
};

export const FlyCamera = ({shots, kicks}: {shots: FlyKey[][]; kicks?: Kick[]}) => {
  const f = useCurrentFrame();
  const {camera, size} = useThree();
  place(camera as THREE.PerspectiveCamera, flyAt(f, shots, kicks), size.width / size.height);
  return null;
};

/** Screen-space blur of the camera's own movement between two frames: a shift (pans, whips) and a zoom (dives). */
const cameraBlur = (f: number, shots: FlyKey[][], kicks: Kick[] | undefined, aspect: number, focusDist: number) => {
  const a = flyAt(f - 1, shots, kicks);
  const b = flyAt(f, shots, kicks);
  if (a.shot !== b.shot || f < 1) return {dir: [0, 0] as const, zoom: 0};
  const now = new THREE.PerspectiveCamera();
  place(now, b, aspect);
  const pa = new THREE.Vector3(...a.pos);
  const pb = new THREE.Vector3(...b.pos);
  const fa = new THREE.Vector3(...a.look).sub(pa).normalize();
  const fb = new THREE.Vector3(...b.look).sub(pb).normalize();
  // Where the old picture centre (at the focus distance) sits in the new picture.
  const p = pa.clone().addScaledVector(fa, focusDist).project(now);
  const fwd = pb.clone().sub(pa).dot(fb) / focusDist;
  const fov = Math.tan((a.fov * Math.PI) / 360) / Math.tan((b.fov * Math.PI) / 360) - 1;
  const clamp = (x: number, m: number) => Math.max(-m, Math.min(m, x));
  return {dir: [clamp(p.x / 2, 0.25), clamp(p.y / 2, 0.18)] as const, zoom: clamp(fwd + fov, 0.45)};
};

const blurMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: {inputBuffer: {value: null}, uDir: {value: new THREE.Vector2()}, uZoom: {value: 0}, uChroma: {value: 0}, uFlash: {value: new THREE.Vector4(1, 1, 1, 0)}, uDark: {value: 0}, uKeep: {value: new THREE.Vector4(0, 0, 0, 1)}},
    vertexShader: 'varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: `
      uniform sampler2D inputBuffer; uniform vec2 uDir; uniform float uZoom; uniform float uChroma; uniform vec4 uFlash; uniform float uDark; uniform vec4 uKeep; varying vec2 vUv;
      void main(){
        vec2 c = vUv - 0.5;
        vec2 d = uDir + c * uZoom;
        if (uKeep.z > 0.0) d *= smoothstep(uKeep.z * 0.55, uKeep.z * 1.5, length((vUv - uKeep.xy) * vec2(uKeep.w, 1.0)));
        float amt = length(d) + uChroma;
        vec3 col = vec3(0.0);
        if (amt < 0.0008) { col = texture2D(inputBuffer, vUv).rgb; }
        else {
          const int N = 14;
          for (int i = 0; i < N; i++) {
            float t = float(i) / float(N - 1) - 0.5;
            vec2 u = vUv - d * t;
            vec2 k = c * uChroma;
            col += vec3(texture2D(inputBuffer, u + k).r, texture2D(inputBuffer, u).g, texture2D(inputBuffer, u - k).b);
          }
          col /= float(N);
        }
        // One invalid pixel would spread over the whole frame in the bloom that follows.
        if (!(col.r + col.g + col.b < 1.0e4)) col = vec3(0.0);
        col = mix(col, uFlash.rgb, uFlash.a) * (1.0 - uDark);
        gl_FragColor = vec4(col, 1.0);
      }`,
    depthTest: false,
    depthWrite: false,
  });

export type FlightPostProps = {
  shots: FlyKey[][];
  kicks?: Kick[];
  /** World point in focus (moves per frame). */
  focus: V3;
  bokeh?: number;
  /** Depth that stays sharp around the focus point, in world units. */
  sharp?: number;
  bloom?: number;
  bloomThreshold?: number;
  grain?: number;
  /** 0–1: how much of the frame interval the shutter is open (0.5 = film). */
  shutter?: number;
  /** Radial colour split, for impacts (0.002–0.02). */
  chroma?: number;
  /** Full-frame flash: [r, g, b, amount]. */
  flash?: [number, number, number, number];
  dark?: number;
  /** Something that moves with the camera (a vehicle): world centre and radius that stay free of motion blur. */
  keep?: {at: V3; r: number};
  /** 'agx' = film; 'neutral' = colours stay as bright and pure as they were picked (toy worlds). */
  tone?: 'agx' | 'neutral';
};

/** Film finish for a flying camera: depth of field, bloom, AgX, grain, and motion blur measured from the flight itself. */
export const FlightPost = ({shots, kicks, focus, bokeh = 3, sharp = 2, bloom = 0.7, bloomThreshold = 0.7, grain = 0.02, shutter = 0.6, chroma = 0, flash = [1, 1, 1, 0], dark = 0, keep, tone = 'agx'}: FlightPostProps) => {
  const f = useCurrentFrame();
  const {gl, scene, camera, size} = useThree();
  const pipe = useMemo(() => {
    const composer = new EffectComposer(gl, {frameBufferType: THREE.HalfFloatType});
    composer.addPass(new RenderPass(scene, camera));
    const dof = new DepthOfFieldEffect(camera, {focusRange: sharp, bokehScale: bokeh, height: Math.round(720 * gl.getPixelRatio())});
    dof.target = new THREE.Vector3(...focus);
    composer.addPass(new EffectPass(camera, dof));
    const mat = blurMaterial();
    composer.addPass(new ShaderPass(mat, 'inputBuffer'));
    const noise = new NoiseEffect({blendFunction: BlendFunction.OVERLAY, premultiply: true});
    noise.blendMode.opacity.value = grain * 6;
    composer.addPass(new EffectPass(camera, new BloomEffect({intensity: bloom, luminanceThreshold: bloomThreshold, luminanceSmoothing: 0.25, mipmapBlur: true}), new ToneMappingEffect({mode: tone === 'agx' ? ToneMappingMode.AGX : ToneMappingMode.NEUTRAL}), noise));
    composer.addPass(new EffectPass(camera, new SMAAEffect(), new HueSaturationEffect({saturation: tone === 'agx' ? 0.34 : 0.08}), new BrightnessContrastEffect(tone === 'agx' ? {brightness: -0.03, contrast: 0.24} : {brightness: 0, contrast: 0.04})));
    composer.setSize(size.width, size.height);
    return {composer, dof, mat};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera, size.width, size.height]);
  const cam = flyAt(f, shots, kicks);
  const dist = Math.max(0.3, Math.hypot(focus[0] - cam.pos[0], focus[1] - cam.pos[1], focus[2] - cam.pos[2]));
  const b = cameraBlur(f, shots, kicks, size.width / size.height, dist);
  pipe.dof.target = new THREE.Vector3(...focus);
  pipe.dof.bokehScale = bokeh;
  pipe.dof.cocMaterial.focusRange = sharp;
  pipe.mat.uniforms.uDir.value.set(b.dir[0] * shutter, b.dir[1] * shutter);
  pipe.mat.uniforms.uZoom.value = b.zoom * shutter;
  pipe.mat.uniforms.uChroma.value = chroma;
  pipe.mat.uniforms.uFlash.value.set(...flash);
  pipe.mat.uniforms.uDark.value = dark;
  if (keep) {
    const now = new THREE.PerspectiveCamera();
    place(now, cam, size.width / size.height);
    const c = new THREE.Vector3(...keep.at).project(now);
    const d = Math.max(0.2, Math.hypot(keep.at[0] - cam.pos[0], keep.at[1] - cam.pos[1], keep.at[2] - cam.pos[2]));
    pipe.mat.uniforms.uKeep.value.set(c.x / 2 + 0.5, c.y / 2 + 0.5, c.z < 1 ? keep.r / d / Math.tan((cam.fov * Math.PI) / 360) / 2 : 0, size.width / size.height);
  } else pipe.mat.uniforms.uKeep.value.set(0, 0, 0, 1);
  useFrame(() => pipe.composer.render(), 1);
  return null;
};
