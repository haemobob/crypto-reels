import {useMemo} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import data from '../../../episodes/undur-undur/evidence/scene-data.json';
import type {V3} from '../../three/camera';
import {glowTexture, rng} from '../../three/kit';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {Ant, type AntPose} from './Ant';
import {Antlion} from './Antlion';
import {cutGeometry, DEPTH, pebble, pitGeometry, pitHeight, R10, R2, R50, sandMaterial, sandUniforms, type Gouge} from './sand';
import {DesertEnv, HAZE, Light, Sky, SUN} from './Sky';
import {T} from './timeline';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ramp = (f: number, a: number, b: number, e: (t: number) => number = (t) => t) => interpolate(f, [a, b], [0, 1], {...clamp, easing: e});
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const Y = new THREE.Vector3(0, 1, 0);

/* ------------------------------------------------------------ the ant */
/**
 * An ant on the sand at polar (r, a), standing on the slope there. `turn` 0 faces the pit, π faces away; `lift` raises it.
 */
type Stand = {r: number; a: number; R: number; turn?: number; size?: number; lift?: number; gouge?: Gouge};
/** Where an ant stands on the wall and how it is turned. */
const stand = ({r, a, R, turn = 0, size = 1.25, lift = 0, gouge}: Stand) => {
  const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
  const y = pitHeight(x, z, R, gouge);
  // The plane under its feet, measured over the length of its body.
  const e = 0.2 * size;
  const h = (dr: number, dt: number) => pitHeight(Math.cos(a) * (r + dr) - Math.sin(a) * dt, Math.sin(a) * (r + dr) + Math.cos(a) * dt, R, gouge);
  const [out, side] = [new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), new THREE.Vector3(-Math.sin(a), 0, Math.cos(a))];
  const tOut = out.clone().multiplyScalar(2 * e).setY(h(e, 0) - h(-e, 0));
  const tSide = side.clone().multiplyScalar(2 * e).setY(h(0, e) - h(0, -e));
  const n = tSide.cross(tOut).normalize();
  if (n.y < 0) n.negate();
  const mean = (h(e, 0) + h(-e, 0) + 2 * y) / 4;
  const q = new THREE.Quaternion().setFromUnitVectors(Y, n);
  const yaw = new THREE.Quaternion().setFromAxisAngle(Y, Math.atan2(-Math.cos(a), -Math.sin(a)) + turn);
  return {at: new THREE.Vector3(x, mean + lift + 0.004, z), q: q.multiply(yaw), size};
};
export const OnSand = ({pose, ...s}: Stand & {pose: AntPose}) => {
  const {at, q, size} = stand(s);
  return (
    <group position={at} quaternion={q} scale={size}>
      <Ant {...pose} />
    </group>
  );
};
type Spot = {at: THREE.Vector3; q: THREE.Quaternion; size: number};
export const place = (at: V3, turn: V3, size = 1) => new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), new THREE.Vector3(size, size, size));
const spotOf = (m: THREE.Matrix4): Spot => {
  const [at, q, s] = [new THREE.Vector3(), new THREE.Quaternion(), new THREE.Vector3()];
  m.decompose(at, q, s);
  return {at, q, size: s.x};
};
/** The same ant from the wall (k 0) into the jaws (k 1), tumbling over with a small hop. */
export const Tumble = ({from, to, k, hop = 0.12, pose}: {from: THREE.Matrix4 | Spot; to: THREE.Matrix4; k: number; hop?: number; pose: AntPose}) => {
  const a = from instanceof THREE.Matrix4 ? spotOf(from) : from;
  const b = spotOf(to);
  const at = a.at.clone().lerp(b.at, k);
  at.y += hop * Math.sin(Math.PI * k);
  return (
    <group position={at} quaternion={a.q.clone().slerp(b.q, k)} scale={mix(a.size, b.size, k)}>
      <Ant {...pose} />
    </group>
  );
};

/* ------------------------------------------------------------ loose sand */
/** Pebbles lying round the pit, and grains that run down one wedge of the wall as it gives way. */
const Loose = ({R, flow = 0, dir = Math.PI / 2, wedge = 0.5, n = 900, half = false}: {R: number; flow?: number; dir?: number; wedge?: number; n?: number; half?: boolean}) => {
  const s = useMemo(() => {
    const r = rng(303);
    const mat = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.85});
    const lying = new THREE.InstancedMesh(pebble(4), mat, n);
    const run = new THREE.InstancedMesh(pebble(9), mat, 1500);
    const tint = ['#c98d52', '#e6b880', '#8a5530', '#f4dcb4', '#a96a3a'].map((c) => new THREE.Color(c));
    const at = Array.from({length: n}, () => ({a: r() * Math.PI * 2, r: r() ** 0.7, s: 0.008 + 0.024 * r() ** 3, q: r() * 6}));
    const go = Array.from({length: 1500}, () => ({w: (r() - 0.5) * 2, r: r(), s: 0.005 + 0.013 * r() ** 2, v: 0.6 + 0.8 * r(), h: r(), q: r() * 6}));
    at.forEach((_, i) => lying.setColorAt(i, tint[Math.floor(r() * tint.length)]));
    go.forEach((_, i) => run.setColorAt(i, tint[Math.floor(r() * tint.length)]));
    for (const m of [lying, run]) {
      m.frustumCulled = false;
      m.castShadow = true;
      m.receiveShadow = true;
    }
    return {lying, run, at, go};
  }, [n]);
  const o = useMemo(() => new THREE.Object3D(), []);
  s.at.forEach((p, i) => {
    const a = half ? -Math.PI * ((p.a / (Math.PI * 2)) % 1) : p.a;
    const r = 0.5 + p.r * (R + 2.2);
    o.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    o.position.y = pitHeight(o.position.x, o.position.z, R) + p.s * 0.3;
    o.rotation.set(p.q, p.q * 2, p.q * 3);
    o.scale.setScalar(p.s);
    o.updateMatrix();
    s.lying.setMatrixAt(i, o.matrix);
  });
  s.lying.instanceMatrix.needsUpdate = true;
  s.go.forEach((p, i) => {
    const a = dir + p.w * wedge * (0.55 + 0.45 * p.r);
    // each grain starts somewhere on the wall and rolls down; when it reaches the bottom it is replaced from above
    const run = flow * p.v;
    let r = 0.25 + p.r * (R * 0.98 - 0.25) - run;
    const span = R * 0.98 - 0.25;
    r = 0.25 + ((((r - 0.25) % span) + span) % span);
    o.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    const hop = Math.abs(Math.sin(run * 9 + p.q)) * 0.05 * p.h * Math.min(1, flow * 3);
    o.position.y = pitHeight(o.position.x, o.position.z, R) + p.s * 0.5 + hop;
    o.rotation.set(p.q + run * 14, p.q * 2, p.q * 3 + run * 11);
    o.scale.setScalar(flow > 0 ? p.s : 0);
    o.updateMatrix();
    s.run.setMatrixAt(i, o.matrix);
  });
  s.run.instanceMatrix.needsUpdate = true;
  return (
    <>
      <primitive object={s.lying} />
      {flow > 0 && <primitive object={s.run} />}
    </>
  );
};

/** A burst of dust: soft puffs that grow, drift and thin out. */
export const Dust = ({at, from, spread = 1, n = 14, life = 34, power = 0.5}: {at: V3; from: number; spread?: number; n?: number; life?: number; power?: number}) => {
  const f = useCurrentFrame();
  const s = useMemo(() => {
    const r = rng(811);
    return {map: glowTexture(128, 1.5), p: Array.from({length: n}, () => ({x: r() - 0.5, y: r(), z: r() - 0.5, s: 0.5 + r(), q: r() * 6}))};
  }, [n]);
  const t = (f - from) / life;
  if (t <= 0 || t >= 1) return null;
  const e = 1 - (1 - t) ** 3;
  return (
    <>
      {s.p.map((p, i) => (
        <sprite key={i} position={[at[0] + p.x * spread * (0.4 + 1.6 * e), at[1] + p.y * spread * 0.9 * e, at[2] + p.z * spread * (0.4 + 1.6 * e)]} scale={spread * p.s * (0.35 + 1.1 * e)}>
          <spriteMaterial map={s.map} color="#e2a468" transparent opacity={power * (1 - t) ** 1.6} depthWrite={false} rotation={p.q} />
        </sprite>
      ))}
    </>
  );
};

/* ------------------------------------------------------------ the pit */
const useSand = (R: number, gouge: Gouge | undefined, cut: boolean) => {
  const key = `${R.toFixed(3)}|${gouge ? `${gouge.a.toFixed(2)}|${gouge.depth.toFixed(3)}|${gouge.width}` : ''}|${cut}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => pitGeometry(R, {gouge, ...(cut ? {from: -Math.PI, to: 0, seg: 150} : {})}), [key]);
};
const Ground = ({R, gouge, cut = false, flow = 0, dir = Math.PI / 2, wedge = 0.5, glow = 0}: {R: number; gouge?: Gouge; cut?: boolean; flow?: number; dir?: number; wedge?: number; glow?: number}) => {
  const top = useMemo(() => sandMaterial(), []);
  const face = useMemo(() => sandMaterial({face: true}), []);
  const u = sandUniforms(top);
  u.uR.value = R;
  u.uFlow.value = flow;
  u.uDir.value.set(Math.cos(dir), Math.sin(dir));
  u.uWedge.value = 1 - Math.cos(wedge * 1.3);
  u.uGlow.value = glow;
  const g = useSand(R, gouge, cut);
  const c = useMemo(() => (cut ? cutGeometry(R) : null), [cut, R]);
  return (
    <>
      <mesh geometry={g} material={top} castShadow receiveShadow />
      {c && <mesh geometry={c} material={face} receiveShadow />}
    </>
  );
};

/** The way from the ant down to the jaws: a line of light on the wall. */
const Way = ({R, a, from, to = 0.16, grow = 1, z = 0, color = colors.electric, width = 0.022}: {R: number; a: number; from?: number; to?: number; grow?: number; z?: number; color?: string; width?: number}) => {
  const g = useMemo(() => {
    const pts = Array.from({length: 40}, (_, i) => {
      const r = mix(from ?? R, to, (i / 39) * grow);
      const [x, zz] = [Math.cos(a) * r, Math.sin(a) * r];
      return new THREE.Vector3(x, pitHeight(x, zz, R) + 0.03, zz + z);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, width, 8);
  }, [R, a, from, to, grow, z, width]);
  if (grow < 0.02) return null;
  return <mesh geometry={g}><meshBasicMaterial color={new THREE.Color(color).multiplyScalar(2.6)} toneMapped={false} /></mesh>;
};

/* ------------------------------------------------------------ scenes */
/** Just under the slope of the wall: the jaws catch the light, the wall behind them stays in shadow. */
const HIGH: V3 = [-0.74, 0.65, -0.5];
const AT = Math.PI / 2; // the ant of the story comes from +z, towards the lens
export const antRun = (f: number, t0: number, step: number, slide: number, eat: number) => {
  // walks up, puts its front feet over, and goes down with the wall
  const walk = mix(R50 + 0.5, R50 + 0.13, ramp(f, t0, step));
  const over = ramp(f, step, slide, ease.inOut);
  const down = ramp(f, slide, eat, (t) => t ** 1.7);
  const r = mix(walk - 0.2 * over, 0.2, down);
  return {r, over, down};
};
export const antSpot = (f: number): V3 => {
  const {r} = antRun(f, 0, T.step, T.slide, T.eat);
  const z = Math.sin(AT) * r;
  return [0, pitHeight(0, z, R50) + 0.1, z];
};

/** Scenes 1 and 2: the ant at the edge, the step, the slide, the jaws. */
export const Hunt = ({cam}: {cam: V3}) => {
  const f = useCurrentFrame();
  const {r, over, down} = antRun(f, 0, T.step, T.slide, T.eat);
  const flow = 2.6 * ramp(f, T.slide - 1, T.eat + 14, ease.out);
  const gouge: Gouge = {a: AT, depth: 0.15 * ramp(f, T.slide - 1, T.slide + 14), width: 0.42};
  const shut = ramp(f, T.eat - 2, T.eat + 2, ease.in);
  const sink = ramp(f, T.eat + 5, T.pit + 4, ease.inOut);
  const lunge = ramp(f, T.eat - 6, T.eat, ease.out);
  const wave = f < T.slide ? 0.05 * Math.sin(f / 5) : 0.12 * Math.sin(f / 1.6) * (1 - shut);
  const turn = Math.PI * ramp(f, T.slide + 1, T.slide + 12, ease.inOut);
  // One ant all the way: it slides down the wall and tumbles over into the closing jaws, which then carry it under.
  const jaws = {at: [0, -DEPTH - 0.02 + 0.12 * lunge - 0.8 * sink, 0] as V3, turn: [0.05 * lunge, 0.2, 0] as V3, size: 1.4};
  const fall = ramp(f, T.eat - 11, T.eat, ease.inOut);
  const wall = stand({r, a: AT + 0.05 * Math.sin(down * 5), R: R50, turn, lift: 0.07 * ramp(f, T.slide, T.slide + 6), gouge: gouge.depth > 0 ? gouge : undefined});
  const held = place(jaws.at, jaws.turn, jaws.size).multiply(place([0.02, 0.34, 0.05], [-0.7, 0.9 + 0.12 * Math.sin(f * 1.3), 0.4], 0.95)).multiply(place([0, -0.09, 0], [0, 0, 0]));
  return (
    <>
      <Sky cam={cam} />
      <DesertEnv />
      <Light at={[0, -0.5, 0.6]} reach={3.6} sun={HIGH} />
      <Ground R={R50} gouge={gouge.depth > 0 ? gouge : undefined} flow={flow} dir={AT} wedge={0.42} />
      <Loose R={R50} flow={flow} dir={AT} wedge={0.36} />
      <group position={jaws.at} rotation={jaws.turn} scale={jaws.size}>
        <Antlion open={(1 + wave) * (1 - shut)} body={false} time={f / 30} />
      </group>
      <Tumble
        from={wall}
        to={held}
        k={fall}
        pose={{
          step: f < T.slide ? f / 9 : 0,
          time: f / 30,
          panic: ramp(f, T.slide, T.slide + 5) * (1 - sink),
          nod: 0.35 * (1 - down),
          reach: (s, i) => (i === 0 && f < T.slide ? [0, s > 0 ? -0.075 * (0.4 + 0.6 * over) : -0.05 * over, 0.03] : null),
        }}
      />
      <Dust at={[0, -1.2, 0.2]} from={T.eat + 1} spread={0.9} power={0.2} />
      <Dust at={[0, -0.6, 1.3]} from={T.slide + 3} spread={0.8} n={10} power={0.22} />
    </>
  );
};

/** How wide the pit is while the leverage goes 2x, 10x, 50x. */
export const ruleR = (f: number) => {
  if (f < T.rule) return R50;
  const a = ramp(f, T.sum + 4, T.sum + 20, ease.inOut);
  const b = ramp(f, T.fifty - 5, T.fifty + 11, ease.inOut);
  return mix(mix(R2, R10, a), R50, b);
};

/** Scenes 3 and 4: the pit cut open. First the anatomy, then how steep each leverage is. */
export const Cut = ({cam}: {cam: V3}) => {
  const f = useCurrentFrame();
  const rule = f >= T.rule;
  const R = ruleR(f);
  const a = Math.PI + 0.001; // the ant stands at the left end of the cut
  const glide = rule ? ramp(f, T.two + 2, T.gone, (t) => t ** 1.6) : 0;
  const shut = rule ? ramp(f, T.gone - 2, T.gone + 2, ease.in) : 0;
  const caught = rule && f >= T.gone - 1;
  const rAnt = mix(R + 0.14, 0.22, glide);
  const tremble = ramp(f, T.edge - 6, T.edge) * (rule ? 0 : 1);
  const chew = rule ? 0 : 0.05 + 0.16 * Math.sin(f / 2.2);
  const grow = rule ? 1 : ramp(f, T.edge - 4, T.edge + 12, ease.out);
  // before the rule: it has gone back under with the first ant; for the rule it lies in wait again
  const y = -DEPTH - (rule ? 0.1 : 0.34);
  const wall = stand({r: rAnt, a, R, turn: Math.PI * ramp(f, T.two + 2, T.two + 10), size: 1.45});
  wall.at.z += 0.05;
  const held = place([0, y, 0.06], [0.04, 0, 0]).multiply(place([-0.02, 0.32, 0.07], [-0.9, -0.5, -0.4], 1.15)).multiply(place([0, -0.09, 0], [0, 0, 0]));
  return (
    <>
      <Sky cam={cam} />
      <DesertEnv />
      <Light at={[-0.4, -0.8, 0]} reach={rule && f < T.fifty + 10 ? 7 : 4} sun={[-0.42, 0.62, 0.68]} power={4.6} />
      <Ground R={R} cut dir={Math.PI} wedge={0.6} flow={rule ? glide * 1.4 : tremble * 0.12 * Math.sin(f / 7)} />
      <Loose R={R} n={500} half dir={Math.PI + 0.12} wedge={0.1} flow={glide * 1.6 + tremble * 0.18 * ramp(f, T.edge, T.rule)} />
      <group position={[0, y, 0.06]} rotation={[0.04, 0.0, 0]}>
        <Antlion open={rule ? (1 + 0.06 * Math.sin(f / 5)) * (1 - shut) : chew} time={f / 30} />
        {!rule && (
          <group position={[0.0, 0.3, 0.07]} rotation={[-1.25, 0.2 + 0.1 * Math.sin(f / 3), 0.3]} scale={1.15}>
            <group position={[0, -0.09, 0]}><Ant panic={0.25 * (1 - ramp(f, T.pit, T.name))} time={f / 30} /></group>
          </group>
        )}
      </group>
      {!rule && <Way R={R} a={a} grow={grow} z={0.03} />}
      {!rule && <Way R={R} a={0.001} grow={grow} z={0.03} />}
      {rule && !caught && <Way R={R} a={a} from={Math.min(R, rAnt)} z={0.03} color={f > T.two ? '#ff4a5c' : colors.electric} />}
      {rule && <Tumble from={wall} to={held} k={ramp(f, T.gone - 9, T.gone, ease.inOut)} hop={0.08} pose={{time: f / 30, panic: ramp(f, T.two, T.two + 5), step: f < T.two ? f / 14 : 0}} />}
      <Dust at={[0, -1.2, 0.2]} from={T.gone} spread={0.9} power={0.35} />
    </>
  );
};

/* ------------------------------------------------------------ the days */
const DAYS = (data.days50 as string).split('').map((c) => c === '1');
export const RED = DAYS.filter(Boolean).length;
const layout = (() => {
  const r = rng(99);
  // in order of date, spiralling outwards from the rim
  const [r0, r1] = [R50 + 0.34, 6.6];
  const g = Math.PI * (3 - Math.sqrt(5));
  let k = 0;
  return DAYS.map((red, i) => {
    const rad = Math.sqrt(r0 * r0 + ((i + 0.5) / DAYS.length) * (r1 * r1 - r0 * r0));
    const a = i * g;
    const n = red ? k++ : -1;
    // where it comes to rest: a heap filling the pit from the bottom
    const u = n / RED;
    const y = 0.86 * DEPTH * Math.cbrt((u + 0.001) * 1);
    const rr = Math.sqrt(r()) * Math.max(0.02, (y / DEPTH) * R50 - 0.06);
    return {red, rad, a, s: 0.062 + 0.026 * r(), q: r() * 6, delay: r(), rest: {y: -DEPTH + y + 0.03 + 0.04 * r(), r: rr, a: a + (r() - 0.5)}, n};
  });
})();
/** A stone turns red, then rolls in. */
const turnAt = (d: (typeof layout)[number]) => T.four - 6 + 16 * ((d.rad - R50) / 4.6) + 8 * d.delay;
export const redNow = (f: number) => layout.reduce((k, d) => k + (d.red && f >= turnAt(d) ? 1 : 0), 0);

export const Days = ({cam}: {cam: V3}) => {
  const f = useCurrentFrame();
  const m = useMemo(() => {
    const mk = (n: number, mat: THREE.Material, seed: number) => {
      const x = new THREE.InstancedMesh(pebble(seed, 2), mat, n);
      x.frustumCulled = false;
      x.castShadow = true;
      x.receiveShadow = true;
      return x;
    };
    return {
      calm: mk(DAYS.length - RED, new THREE.MeshStandardMaterial({color: '#dfe9ff', roughness: 0.5}), 31),
      hot: mk(RED, new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.42}), 47),
      o: new THREE.Object3D(),
      c: new THREE.Color(),
    };
  }, []);
  const [white, red] = useMemo(() => [new THREE.Color('#dfe9ff'), new THREE.Color('#ff1230')], []);
  let i = 0;
  let j = 0;
  for (const d of layout) {
    // the stones land outwards from the rim, a wave of days
    const pop = ramp(f, T.data - 14 + 22 * ((d.rad - R50) / 4.6), T.data - 6 + 22 * ((d.rad - R50) / 4.6), ease.out);
    const t0 = turnAt(d);
    const roll = d.red ? ramp(f, t0 + 7, t0 + 27 + 10 * d.delay, ease.inOut) : 0;
    const r = mix(d.rad, d.rest.r, roll);
    const a = mix(d.a, d.rest.a, roll);
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    const ground = pitHeight(x, z, R50) + d.s * 0.55;
    const y = roll > 0 ? Math.max(ground + 0.12 * Math.abs(Math.sin(roll * 14)) * (1 - roll), roll > 0.97 ? d.rest.y : mix(ground, Math.max(ground, d.rest.y), roll)) : ground;
    m.o.position.set(x, y + (1 - pop) * 0.9, z);
    m.o.rotation.set(d.q + roll * 9, d.q * 2, d.q * 3 + roll * 7);
    m.o.scale.setScalar(d.s * pop);
    m.o.updateMatrix();
    if (d.red) {
      m.hot.setMatrixAt(i, m.o.matrix);
      m.hot.setColorAt(i++, m.c.copy(white).lerp(red, ramp(f, t0, t0 + 4)));
    } else m.calm.setMatrixAt(j++, m.o.matrix);
  }
  m.calm.instanceMatrix.needsUpdate = true;
  m.hot.instanceMatrix.needsUpdate = true;
  if (m.hot.instanceColor) m.hot.instanceColor.needsUpdate = true;
  return (
    <>
      <Sky cam={cam} />
      <DesertEnv />
      <Light at={[0, -0.4, 0]} reach={7.2} sun={[-0.7, 0.62, 0.2]} />
      <Ground R={R50} />
      <primitive object={m.calm} />
      <primitive object={m.hot} />
      <group position={[0, -DEPTH - 0.12, 0]}><Antlion open={1 + 0.1 * Math.sin(f / 4)} body={false} time={f / 30} /></group>
    </>
  );
};

/* ------------------------------------------------------------ a month at 10x */
/** 13 ants, 6 of them gone within 30 days: 46%, as in the data (46.2% of 3,386 starts). */
export const CREW = (() => {
  const gone = [1, 3, 6, 8, 9, 12];
  return Array.from({length: 13}, (_, i) => ({a: -Math.PI / 2 + 0.24 + (i / 13) * Math.PI * 2, gone: gone.indexOf(i)}));
})();
const ORDER = [3, 0, 4, 1, 5, 2];
export const fallAt = (k: number) => T.month + 6 + ((T.half + 10 - T.month) / 6) * ORDER[k];
export const Month = ({cam}: {cam: V3}) => {
  const f = useCurrentFrame();
  // the sun runs round the sky: a month in fast-forward
  const day = ramp(f, T.month - 4, T.payoff + 4, ease.inOut);
  const az = 2.55 + day * Math.PI * 2;
  const sun: V3 = [Math.cos(az) * 0.8, 0.5 + 0.12 * Math.cos(day * Math.PI * 6), Math.sin(az) * 0.8];
  return (
    <>
      <Sky cam={cam} sun={sun} />
      <DesertEnv />
      <Light at={[0, -0.5, 0]} reach={5.2} sun={sun} />
      <Ground R={R10} />
      <Loose R={R10} n={900} />
      <group position={[0, -DEPTH - 0.1, 0]} rotation={[0, 0.3, 0]} scale={1.15}><Antlion open={0.8 + 0.4 * Math.sin(f / 3.4)} body={false} time={f / 30} /></group>
      {CREW.map((c, i) => {
        const t0 = c.gone >= 0 ? fallAt(c.gone) : 1e9;
        const down = ramp(f, t0, t0 + 20, (t) => t ** 1.6);
        if (down >= 1) return null;
        const r = mix(R10 + 0.16, 0.2, down);
        return <OnSand key={i} r={r} a={c.a} R={R10} size={1.7} turn={Math.PI * ramp(f, t0, t0 + 7)} pose={{time: f / 30 + i, panic: ramp(f, t0 - 2, t0 + 3), step: f < t0 ? 0.2 * Math.sin(f / 9 + i) : 0}} />;
      })}
    </>
  );
};

/* ------------------------------------------------------------ the distance to the jaws */
export const Below = ({cam}: {cam: V3}) => {
  const f = useCurrentFrame();
  const end = f >= T.again;
  const grow = ramp(f, T.divide - 2, T.dist + 4, ease.out);
  const snap = end ? 0 : 0.45 * ramp(f, T.jaws, T.jaws + 3, ease.in) * (1 - ramp(f, T.jaws + 5, T.jaws + 12, ease.out));
  const walk = end ? ramp(f, T.again, T.end) : 0;
  const a = AT;
  // a channel in the wall behind the jaws, for the lens to lie in
  const den = useMemo<Gouge>(() => ({a: -Math.PI / 2, depth: 0.6, width: 0.4}), []);
  const up = f < T.again + 10;
  return (
    <>
      <Sky cam={cam} />
      <DesertEnv />
      <Light at={[0, -0.5, 0.6]} reach={3.6} sun={HIGH} />
      <Ground R={R50} gouge={up ? den : undefined} />
      {!up && <Loose R={R50} />}
      <group position={[0, -DEPTH - 0.02, 0]} rotation={[0, 0.2 * ramp(f, T.again, T.again + 14, ease.inOut), 0]} scale={mix(1.1, 1.4, ramp(f, T.again, T.again + 14, ease.inOut))}><Antlion open={0.6 + 0.4 * ramp(f, T.again, T.again + 14) + 0.07 * Math.sin(f / 5) - 1.6 * snap} body={false} time={f / 30} /></group>
      {!end && <Way R={R50} a={a} from={R50 + 0.02} to={0.2} grow={grow} width={0.018} />}
      <OnSand r={end ? mix(R50 + 0.7, R50 + 0.5, walk) : R50 + 0.16} a={a} R={R50} pose={{time: f / 30, step: end ? f / 9 : 0, nod: 0.3, reach: (s, i) => (i === 0 && !end ? [0, s > 0 ? -0.05 : 0, 0.02] : null)}} />
    </>
  );
};

export {HAZE, SUN};
