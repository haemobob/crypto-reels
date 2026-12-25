import {Environment, Lightformer} from '@react-three/drei';
import {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from '../../three/camera';

/** Where the sun stands: low, so one wall of a pit is lit and the other lies in shadow. */
export const SUN: V3 = [-0.74, 0.46, -0.5];
/** The colour everything far away melts into. */
export const HAZE = '#e6a878';

const skyMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {uSun: {value: new THREE.Vector3(...SUN).normalize()}, uHaze: {value: new THREE.Color(HAZE)}},
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec3 vD; uniform vec3 uSun; uniform vec3 uHaze;
      float h1(vec2 p){ vec3 k = fract(vec3(p.xyx) * .1031); k += dot(k, k.yzx + 33.33); return fract((k.x + k.y) * k.z); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
      void main(){
        vec3 d = normalize(vD);
        float y = max(d.y, 0.0);
        vec3 c = mix(uHaze, vec3(0.80, 0.42, 0.34), smoothstep(0.0, 0.10, y));
        c = mix(c, vec3(0.10, 0.27, 0.72), smoothstep(0.06, 0.34, y));
        c = mix(c, vec3(0.012, 0.045, 0.22), smoothstep(0.30, 0.95, y));
        // thin high cloud, stretched along the horizon
        vec2 q = vec2(atan(d.z, d.x) * 5.0, y * 26.0);
        float n = vn(q) * 0.55 + vn(q * vec2(2.3, 2.7) + 7.0) * 0.3 + vn(q * vec2(5.1, 6.3)) * 0.15;
        c = mix(c, vec3(1.0, 0.74, 0.58), smoothstep(0.52, 0.80, n) * smoothstep(0.02, 0.10, y) * smoothstep(0.62, 0.18, y) * 0.55);
        float s = max(dot(d, uSun), 0.0);
        c += vec3(1.0, 0.55, 0.22) * (0.35 * pow(s, 6.0) + 0.6 * pow(s, 60.0)) + vec3(1.0, 0.9, 0.7) * smoothstep(0.9990, 0.9994, s) * 9.0;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });

export const Sky = ({cam, sun = SUN}: {cam: V3; sun?: V3}) => {
  const m = useMemo(skyMaterial, []);
  m.uniforms.uSun.value.set(...sun).normalize();
  return (
    <mesh position={cam} material={m} renderOrder={-10}>
      <sphereGeometry args={[180, 48, 32]} />
    </mesh>
  );
};

/** One hard low sun with real shadows, and the blue sky filling them. */
export const Light = ({at = [0, 0, 0], reach = 6, sun = SUN, power = 5.2}: {at?: V3; reach?: number; sun?: V3; power?: number}) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  target.position.set(...at);
  target.updateMatrixWorld();
  const l = new THREE.Vector3(...sun).normalize().multiplyScalar(30);
  return (
    <>
      <primitive object={target} />
      <directionalLight
        key={reach}
        position={[at[0] + l.x, at[1] + l.y, at[2] + l.z]}
        target={target}
        color="#ffd3a0"
        intensity={power}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-reach}
        shadow-camera-right={reach}
        shadow-camera-top={reach}
        shadow-camera-bottom={-reach}
        shadow-camera-near={5}
        shadow-camera-far={60}
        shadow-bias={-0.0006}
        shadow-normalBias={0.012}
        shadow-radius={2.5}
      />
      <hemisphereLight args={['#5f93ff', '#a5622e', 0.95]} />
    </>
  );
};

/** What shiny things (ants, jaws) reflect: a warm sun, a blue sky, a bright horizon. */
export const DesertEnv = () => (
  <Environment resolution={128} frames={1}>
    <color attach="background" args={['#16306e']} />
    <Lightformer form="circle" intensity={14} color="#ffc27d" position={[-7, 4.4, -4.6]} scale={2.4} />
    <Lightformer form="rect" intensity={1.6} color="#e79a5c" position={[0, 0.2, -8]} scale={[20, 1.6, 1]} />
    <Lightformer form="rect" intensity={1.4} color="#e79a5c" position={[0, 0.2, 8]} rotation-y={Math.PI} scale={[20, 1.6, 1]} />
    <Lightformer form="rect" intensity={1.1} color="#b5682f" position={[0, -5, 0]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} />
    <Lightformer form="rect" intensity={2.6} color="#7fb2ff" position={[4, 7, 3]} rotation-x={Math.PI / 2} scale={[6, 3, 1]} />
  </Environment>
);
