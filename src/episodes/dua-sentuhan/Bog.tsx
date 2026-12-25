import {useMemo} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import type {V3} from '../../three/camera';
import {glowTexture, rng} from '../../three/kit';
import {ease} from '../../theme/motion';
import {Fly} from './Fly';
import {Drop, hairBase, hairTip, lobe, Trap, type TrapAssets} from './Trap';
import {T} from './timeline';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e: (t: number) => number = (t) => t) => interpolate(f, [a, b], [0, 1], {...clamp, easing: e});

/** World seconds at a film frame: the rain hangs still after each single touch, while nothing happens. */
export const worldTime = (f: number) => {
  let t = 0;
  for (let i = 0; i < f; i++) {
    const slow = i >= T.touch && i < T.nope ? 0.07 : i < T.drop ? 1 : i < T.impact - 7 ? 0.6 : i < T.impact ? 0.4 : i < T.impact + 10 ? 0.62 : i < T.chart - 12 ? 0.055 : 1;
    t += slow / 30;
  }
  return t;
};

/** Seconds since the drop landed, in slow motion. */
const sinceImpact = (f: number) => (f <= T.impact ? 0 : worldTime(f) - worldTime(T.impact));

export const TIP = hairTip(0);
export const DROP_R = 0.125;
export const dropAt = (f: number): V3 => {
  // Falls in from over the frame to the hair, faster and faster.
  const t = ramp(f, T.drop - 2, T.impact);
  return [TIP[0] - 0.02, TIP[1] + DROP_R * 0.8 + 2.3 * (1 - Math.pow(t, 1.5)), TIP[2]];
};

/** The night bog around any trap: grass, ground, far lights and the rain. */
/** Moonlit mist: teal over the grass line, deep blue overhead, a soft glow behind the action. */
const SKY = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
  vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `varying vec3 d; void main(){
    vec3 n = normalize(d);
    vec3 fog = vec3(0.0021, 0.0194, 0.0452); // = the scene's fog, so the ground melts into the sky
    vec3 mist = vec3(0.003, 0.030, 0.052);
    vec3 high = vec3(0.0016, 0.0065, 0.026);
    vec3 c = mix(fog, mist, smoothstep(-0.25, 0.03, n.y));
    c = mix(c, high, smoothstep(0.10, 0.62, n.y));
    float m = max(dot(n, normalize(vec3(-0.30, 0.10, -1.0))), 0.0);
    c += vec3(0.010, 0.050, 0.085) * pow(m, 7.0) * smoothstep(-0.16, 0.04, n.y);
    gl_FragColor = vec4(c, 1.0);
  }`,
});

export const Surround = ({cam, slow}: {cam: V3; slow: boolean}) => {
  const f = useCurrentFrame();
  const wt = worldTime(f);
  const glow = useMemo(() => glowTexture(128, 1.1), []);
  const field = useMemo(() => {
    const r = rng(21);
    const blade = new THREE.ConeGeometry(0.035, 1, 5, 6);
    blade.translate(0, 0.5, 0);
    const p = blade.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + 0.22 * p.getY(i) ** 2);
    blade.computeVertexNormals();
    // dark at the root, so the blades grow out of the ground instead of hanging over it
    const root = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) root.fill(Math.min(1, 0.04 + 1.5 * p.getY(i)), i * 3, i * 3 + 3);
    blade.setAttribute('color', new THREE.BufferAttribute(root, 3));
    const N = 900;
    const grass = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.6, vertexColors: true}), N);
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const a = r() * Math.PI * 2;
      const d = 1.7 + 10 * Math.pow(r(), 0.8);
      o.position.set(Math.cos(a) * d, -1.55, Math.sin(a) * d);
      o.rotation.set((r() - 0.5) * 0.5, r() * 7, (r() - 0.5) * 0.5);
      const h = 0.5 + r() * 1.5 + d * 0.09;
      o.scale.set(1 + r() * 0.8, h, 1 + r() * 0.8);
      o.updateMatrix();
      grass.setMatrixAt(i, o.matrix);
      grass.setColorAt(i, c.setHSL(0.36 + r() * 0.2, 0.5, 0.1 + r() * 0.12));
    }
    grass.frustumCulled = false;
    const lights = Array.from({length: 46}, () => {
      const a = r() * Math.PI * 2;
      const d = 6 + r() * 10;
      return {p: [Math.cos(a) * d, -0.6 + r() * 6.5, Math.sin(a) * d] as V3, s: 0.35 + r() * 1.1, c: r() > 0.8 ? '#ffcf8a' : r() > 0.4 ? '#2997FF' : '#75C7FF', o: 0.12 + r() * 0.3};
    });
    const rain = Array.from({length: 260}, () => ({x: (r() - 0.5) * 9, y: r() * 9, z: (r() - 0.5) * 9, v: 7 + r() * 3, l: 0.16 + r() * 0.24}));
    return {grass, lights, rain};
  }, []);

  const rainMesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 5), new THREE.MeshBasicMaterial({color: '#9fd0ff', transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false}), 260);
    m.frustumCulled = false;
    return m;
  }, []);
  const o = new THREE.Object3D();
  field.rain.forEach((d, i) => {
    const y = ((((d.y - d.v * wt) % 9) + 9) % 9) - 1.6;
    o.position.set(d.x, y, d.z);
    const near = Math.hypot(d.x - cam[0], y - cam[1], d.z - cam[2]) < 1.5; // no streaks across the lens
    o.scale.set(near ? 0 : slow ? 2.2 : 1, near ? 0 : slow ? d.l * 0.22 : d.l * 1.5, near ? 0 : slow ? 2.2 : 1);
    o.updateMatrix();
    rainMesh.setMatrixAt(i, o.matrix);
  });
  rainMesh.instanceMatrix.needsUpdate = true;

  return (
    <>
      <mesh material={SKY} scale={60} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[1, 32, 24]} /></mesh>
      <primitive object={field.grass} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.55, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#07190f" roughness={0.75} metalness={0} />
      </mesh>
      {field.lights.map((l, i) => (
        <sprite key={i} position={l.p} scale={[l.s, l.s, 1]}>
          <spriteMaterial map={glow} color={l.c} transparent opacity={l.o} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
        </sprite>
      ))}
      <primitive object={rainMesh} />
    </>
  );
};

/** The rest of the plant: leaf stalks and the other traps of the rosette. */
export const Plant = ({assets}: {assets: TrapAssets}) => (
  <>
    <mesh position={[0, -0.6, -1.95]} rotation={[-0.42, 0, 0]} scale={[0.5, 0.05, 1.05]} material={assets.outside}><sphereGeometry args={[1, 40, 20]} /></mesh>
    <mesh position={[0, -0.03, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.7]} material={assets.outside}><capsuleGeometry args={[0.07, 2.2, 8, 20]} /></mesh>
    {[[-2.5, 0.05, -4.4, 0.5, 0.9], [2.3, 0.3, -5.0, -0.7, 1.05], [-3.0, -1.0, 3.4, 2.1, 0.8], [4.6, -0.8, 1.6, 1.3, 0.85]].map(([x, y, z, ry, k], i) => (
      <group key={i} position={[x, y, z]} rotation={[0, ry, 0.12]} scale={k}>
        <Trap assets={assets} snap={0} />
        <mesh position={[0, -0.6, -1.95]} rotation={[-0.42, 0, 0]} scale={[0.5, 0.05, 1.05]} material={assets.outside}><sphereGeometry args={[1, 40, 20]} /></mesh>
      </group>
    ))}
  </>
);

export const Light = ({snap}: {snap: number}) => (
  <>
    <hemisphereLight args={['#8fbcff', '#12301a', 0.95]} />
    {/* moon from behind: rims the teeth */}
    <directionalLight position={[-3.5, 6, -6]} intensity={3.6} color="#8cc4ff" />
    <directionalLight position={[4, 5, 5]} intensity={2.1} color="#fff0e0" />
    <pointLight position={[0, 0.55, 0]} intensity={1.0 * (1 - snap * 0.55)} distance={3.4} color="#ff8a86" />
    <pointLight position={[1.2, 2.2, 1.8]} intensity={2.6} distance={7} color="#dcecff" />
  </>
);

/** A touch, as a ring of light that runs out over the skin. */
const Ring = ({hair, t}: {hair: number; t: number}) => {
  if (t <= 0 || t >= 1) return null;
  const {p, normal} = hairBase(hair, 0);
  return (
    <mesh position={[p[0] + normal[0] * 0.05, p[1] + normal[1] * 0.05, p[2]]} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...normal).normalize())} scale={0.1 + t * 0.95}>
      <ringGeometry args={[0.93, 1, 72]} />
      <meshBasicMaterial color={[0.9, 2.4, 5]} transparent opacity={(1 - t) * 0.9} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  );
};

/** The fly's two hairs, both on the left lobe: it bumps the far one, walks towards the lens and bumps the near one. */
const FIRST = 4;
const SECOND = 1;
/** A housefly is about a third as long as the trap. */
const FLY_K = 1.95;
const NOSE = 0.2 * FLY_K;
const zOf = (hair: number) => hairBase(hair).p[2] - NOSE;

const SHUT = 0.84;
/** One touch: the lobes tense, think about it, and stay open. The second: shut in six frames. */
export const huntSnap = (f: number) => {
  const k = f - T.bite;
  // It stops as a cage, like the real plant's first move: teeth crossed, a gap the prey still looks through.
  if (k >= 0) return k < 6 ? [0.12, 0.36, 0.66, 0.88, 0.93, 0.86][k] : SHUT + 0.025 * Math.sin(k * 0.95) * Math.exp(-k / 22);
  return 0.07 * ramp(f, T.touch + 2, T.touch + 10, ease.out) * (1 - ramp(f, T.nope - 4, T.nope + 6, ease.inOut)) * (1 + 0.18 * Math.sin(f * 1.9));
};

export const huntFly = (f: number) => {
  const snap = huntSnap(f);
  const walk = ramp(f, T.walk, T.bite - 1);
  const recoil = f >= T.touch ? 0.07 * Math.exp(-(f - T.touch) / 5) : 0;
  const z = zOf(FIRST) + (zOf(SECOND) - zOf(FIRST)) * walk - recoil;
  const {p, normal} = lobe(z / (1.15 * 1.05), 0.5, -1, snap);
  const n = new THREE.Vector3(...normal);
  const t = ramp(f, -6, T.touch - 1);
  const air = 1 - ramp(f, T.touch - 6, T.touch, ease.out);
  // hovers over the open trap, then drops in
  const hover = new THREE.Vector3(0.6 * (1 - t), 0.98 * (1 - t * t) + 0.03 * Math.sin(f * 0.9) * (1 - t), 1.35 * (1 - t));
  const pos = new THREE.Vector3(p[0], p[1], z).add(hover);
  const up = new THREE.Vector3(0, 1, 0).lerp(n, 1 - 0.8 * air).normalize();
  const fwd = new THREE.Vector3(0.35 * (1 - t), -0.12 * air, 1);
  fwd.addScaledVector(up, -fwd.dot(up)).normalize();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(up, fwd), up, fwd));
  // Caught: thrown to the middle, head up against the bars, buzzing.
  const caught = ramp(f, T.bite + 1, T.bite + 7, ease.out);
  if (caught > 0) {
    const j = (a: number, b: number) => Math.sin(f * a + b) * 0.018;
    pos.lerp(new THREE.Vector3(j(1.9, 0), 0.4 + j(2.3, 1), 0.5 + j(1.5, 2)), caught);
    const cage = new THREE.Matrix4();
    const z = new THREE.Vector3(j(1.3, 0) * 5, 0.3, 0.95).normalize();
    const x = new THREE.Vector3(1, j(1.7, 1) * 6, 0).addScaledVector(z, -z.x).normalize();
    const y = new THREE.Vector3().crossVectors(z, x);
    q.slerp(new THREE.Quaternion().setFromRotationMatrix(cage.makeBasis(x, y, z)), caught);
  }
  return {pos, q, air, walk};
};

/** The hook: one fly, one trap, two touches. */
export const Hunt = ({assets, cam}: {assets: TrapAssets; cam: V3}) => {
  const f = useCurrentFrame();
  const snap = huntSnap(f);
  const fly = huntFly(f);
  const k = f - T.bite;
  const bump = f >= T.touch ? Math.exp(-(f - T.touch) / 14) * Math.cos((f - T.touch) * 0.4) : 0;
  const bump2 = ramp(f, T.bite - 5, T.bite - 1);
  // between the touches it shrugs its wings; once caught it buzzes
  const shrug = f > T.nope && f < T.walk + 4 ? 0.22 * Math.max(0, Math.sin((f - T.nope) * 0.9)) : 0;
  const panic = k > 3 ? 0.35 : 0;
  return (
    <group>
      <Light snap={Math.min(1, snap)} />
      <Trap assets={assets} snap={snap} bend={[{hair: FIRST, amount: 0.9 * bump, dir: [0, 0, 1]}, {hair: SECOND, amount: 0.9 * bump2, dir: [0, 0, 1]}]} glow={0.35 * Math.max(0, bump)} />
      <Plant assets={assets} />
      <Ring hair={FIRST} t={ramp(f, T.touch, T.touch + 26, ease.out)} />
      <group position={fly.pos} quaternion={fly.q} scale={FLY_K}>
        <Fly air={Math.max(fly.air, shrug, panic)} flap={fly.air > 0.05 || panic ? (f % 2 ? 0.75 : -0.15) : 0} step={fly.walk > 0 && k < 0 ? fly.walk * 4 : panic ? f * 0.2 : 0} />
      </group>
      {k > 0 && <pointLight position={[0.1, 0.85, 1.35]} intensity={0.9 * ramp(k, 2, 8)} distance={1.6} color="#eaf3ff" />}
      <Surround cam={cam} slow={f >= T.touch && f < T.nope} />
    </group>
  );
};

/** One touch from the sky: a raindrop on one hair, and the trap stays open. */
export const Bog = ({assets, cam}: {assets: TrapAssets; cam: V3}) => {
  const f = useCurrentFrame();
  const {splash, dew} = useMemo(() => {
    const r = rng(33);
    const splash = Array.from({length: 40}, (_, i) => {
      const a = (i / 40) * Math.PI * 2 + r() * 0.3;
      const s = 0.75 + r() * 0.75;
      return {v: [Math.cos(a) * s, 1.0 + r() * 1.5, Math.sin(a) * s] as V3, r: 0.01 + 0.03 * r() * r()};
    });
    const dew = Array.from({length: 30}, () => ({u: -0.8 + 1.6 * r(), v: 0.25 + 0.7 * r(), side: (r() > 0.5 ? 1 : -1) as 1 | -1, r: 0.014 + r() * 0.026}));
    return {splash, dew};
  }, []);
  const s = sinceImpact(f);
  const hit = f >= T.impact;
  const wobble = hit ? Math.exp(-(f - T.impact) / 26) * Math.cos((f - T.impact) * 0.32) : 0;
  const wet = hairBase(0, 0);
  return (
    <group>
      <Light snap={0} />
      <Trap assets={assets} snap={0} bend={[{hair: 0, amount: 0.75 * wobble, dir: [0.5, -0.4, 0.8]}]} glow={hit ? 0.5 * Math.exp(-(f - T.impact) / 9) : 0} />
      <Plant assets={assets} />
      <Surround cam={cam} slow={f >= T.impact - 7 && f < T.chart - 12} />
      {dew.map((d, i) => <Drop key={i} at={hairBaseAt(d.u, d.v, d.side)} r={d.r} />)}
      {f <= T.impact && f >= T.drop - 2 && <Drop at={dropAt(f)} r={DROP_R} stretch={0.35 + 0.4 * ramp(f, T.drop, T.impact)} />}
      {hit && s < 1.4 && splash.map((d, i) => {
        const p: V3 = [TIP[0] + d.v[0] * (0.05 + s * 1.7), TIP[1] - 0.12 + d.v[1] * s * 1.9 - 4.4 * s * s, TIP[2] + d.v[2] * (0.05 + s * 1.7)];
        return <Drop key={i} at={p} r={d.r * Math.min(1, s / 0.13)} stretch={0.5} />;
      })}
      {hit && <Drop at={[wet.p[0] + wet.normal[0] * 0.05 + s * 0.02, wet.p[1] + wet.normal[1] * 0.05 - s * 0.1, wet.p[2]]} r={0.085 * ramp(f, T.impact, T.impact + 8, ease.out)} />}
      <Ring hair={0} t={ramp(f, T.impact, T.impact + 40, ease.out)} />
    </group>
  );
};

const hairBaseAt = (u: number, v: number, side: 1 | -1): V3 => {
  const {p, normal} = lobe(u, v, side, 0);
  return [p[0] + normal[0] * 0.012, p[1] + normal[1] * 0.012, p[2]];
};
