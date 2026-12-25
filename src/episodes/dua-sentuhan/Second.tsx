import {useMemo} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import type {Font} from 'three/examples/jsm/loaders/FontLoader.js';
import type {V3} from '../../three/camera';
import {rng, text3D} from '../../three/kit';
import {ease} from '../../theme/motion';
import {Light, Plant, Surround} from './Bog';
import {CELL, GAP, glassMaterial, K, tower} from './Chart';
import data from './data.json';
import data2 from './data2.json';
import {Drop, Trap, type TrapAssets} from './Trap';
import {T} from './timeline';

/**
 * The second half. Every chart world is the same sheet of glass (y = 0 is the line), seen at another time of day:
 * Dawn (the 07.00 close is the second touch), Ten (four of ten fall back), Exit and Cost (out through the glass and
 * down along the losses), Choice (first or second touch). The bog returns twice: Release and Bite.
 */
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e: (t: number) => number = (t) => t) => interpolate(f, [a, b], [0, 1], {...clamp, easing: e});
const BOX = new THREE.BoxGeometry(1, 1, 1);

export const WORST = {hold: Math.min(...data2.trades.map((t) => t.hold)), rule: Math.min(...data2.trades.map((t) => t.rule))};

export type SecondAssets = ReturnType<typeof makeSecondAssets>;
export const makeSecondAssets = (font: Font) => ({
  one: text3D(font, '1', {size: 1, depth: 0.28, bevel: 0.035}),
  two: text3D(font, '2', {size: 1, depth: 0.28, bevel: 0.035}),
  out: text3D(font, 'KELUAR', {size: 0.52, depth: 0.2, bevel: 0.03}),
  hold: text3D(font, `–${Math.round(-WORST.hold)}%`, {size: 1.5, depth: 0.4, bevel: 0.05}),
  rule: text3D(font, `–${(-WORST.rule).toFixed(1).replace('.', ',')}%`, {size: 1.18, depth: 0.36, bevel: 0.045}),
});

export const useMats = () =>
  useMemo(() => {
    const m = (color: string, emissive: string, k: number, o: Parameters<typeof tower>[1]) => tower(new THREE.MeshPhysicalMaterial({color, metalness: 0.25, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.2, emissive, emissiveIntensity: k}), o);
    return {
      blue: m('#2f8dff', '#1677FF', 0.95, {edge: 2.4, to: -2.2, floor: 0.12}),
      up: m('#125ad0', '#0b45b8', 0.5, {edge: 2.2, ticks: 0.6, to: -4, floor: 0.2}),
      down: m('#1d2a42', '#101d36', 0.6, {edge: 1.5, ticks: 0.5, to: -4, floor: 0.2}),
      red: m('#ff4055', '#ff2038', 0.75, {edge: 2.2, to: -6, floor: 0.4}),
      ice: new THREE.MeshPhysicalMaterial({color: '#cfe4ff', emissive: '#9cc8ff', emissiveIntensity: 1.2, roughness: 0.3}),
    };
  }, []);

/* ------------------------------------------------------------------ sky */

const SUN = new THREE.Vector3(0.16, 0.075, -1).normalize();
const skyMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {uDay: {value: 0}, uSun: {value: SUN.clone()}},
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `varying vec3 d; uniform float uDay; uniform vec3 uSun;
      void main(){
        vec3 n = normalize(d);
        float y = n.y;
        vec3 night = mix(vec3(0.0022, 0.0085, 0.028), vec3(0.0008, 0.0022, 0.010), smoothstep(-0.05, 0.5, y));
        vec3 horizon = vec3(0.95, 0.40, 0.17);
        vec3 rose = vec3(0.30, 0.13, 0.24);
        vec3 blue = vec3(0.022, 0.075, 0.24);
        vec3 deep = vec3(0.003, 0.012, 0.05);
        float side = 0.45 + 0.55 * pow(max(dot(normalize(vec3(n.x, 0.0, n.z)), normalize(vec3(uSun.x, 0.0, uSun.z))), 0.0), 2.0);
        vec3 dawn = mix(horizon * side, rose * (0.5 + 0.5 * side), smoothstep(0.0, 0.10, y));
        dawn = mix(dawn, blue, smoothstep(0.07, 0.26, y));
        dawn = mix(dawn, deep, smoothstep(0.24, 0.62, y));
        dawn = mix(vec3(0.006, 0.016, 0.05), dawn, smoothstep(-0.10, 0.0, y));
        vec3 c = mix(night, dawn, uDay);
        float s = max(dot(n, uSun), 0.0);
        c += uDay * (vec3(5.0, 3.1, 1.5) * smoothstep(0.99925, 0.99955, s) + vec3(1.0, 0.45, 0.18) * pow(s, 260.0) * 1.3 + vec3(0.55, 0.22, 0.10) * pow(s, 26.0) * 0.6) * smoothstep(-0.02, 0.01, y);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });

/** 0 = night, 1 = the sun is up. The last hours of the day run past before the 07.00 close. */
export const dayAt = (f: number) => (f < T.rule2 ? ramp(f, T.rule1 + 6, T.seven, ease.inOut) : f >= T.question && f < T.plant ? ramp(f, T.close2 - 14, T.close2 + 4, ease.inOut) : 0);

const Sky = ({cam, day, sunX = SUN.x}: {cam: V3; day: number; sunX?: number}) => {
  const m = useMemo(skyMaterial, []);
  m.uniforms.uDay.value = day;
  // the sun climbs over the edge as the hour turns
  m.uniforms.uSun.value.set(sunX, 0, SUN.z).setY(-0.03 + 0.105 * day).normalize();
  return <mesh material={m} position={cam} scale={150} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[1, 48, 32]} /></mesh>;
};

const Glass = ({cam, day = 0, hit, danger = 0, sunX = SUN.x}: {cam: V3; day?: number; hit?: number; danger?: number; sunX?: number}) => {
  const f = useCurrentFrame();
  const g = useMemo(glassMaterial, []);
  g.uniforms.uCam.value.set(...cam);
  g.uniforms.uDay.value = day;
  g.uniforms.uSun.value.set(sunX, 0, SUN.z).setY(-0.03 + 0.105 * day).normalize();
  g.uniforms.uHero.value = hit !== undefined && f >= hit ? (f - hit) / 30 : -1;
  g.uniforms.uDanger.value = danger;
  return <mesh rotation={[-Math.PI / 2, 0, 0]} material={g} renderOrder={5} frustumCulled={false}><planeGeometry args={[160, 160]} /></mesh>;
};

const Lamps = ({day}: {day: number}) => (
  <>
    <hemisphereLight args={['#7fb4ff', '#071026', 0.8 + 0.3 * day]} />
    <directionalLight position={[6, 12, 8]} intensity={2.4} color="#e6f0ff" />
    <directionalLight position={[SUN.x * 30, 4, -30]} intensity={0.7 + 2 * day} color={day > 0.02 ? '#ffb27a' : '#2997FF'} />
  </>
);

/** A ring of light running out over the glass from one point. */
const Ripple = ({at, t, color = [0.9, 2.4, 5]}: {at: V3; t: number; color?: V3}) =>
  t <= 0 || t >= 1 ? null : (
    <mesh position={at} rotation={[-Math.PI / 2, 0, 0]} scale={0.4 + t * 3.4} renderOrder={6}>
      <ringGeometry args={[0.94, 1, 72]} />
      <meshBasicMaterial color={color} transparent opacity={(1 - t) * 0.9} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  );

export const Candle = ({x, z = 0, k, o, c, h, l, body, wick, w = 0.86}: {x: number; z?: number; k: number; o: number; c: number; h: number; l: number; body: THREE.Material; wick?: THREE.Material; w?: number}) => {
  const [y0, y1] = [Math.min(o, c) * k, Math.max(o, c) * k];
  return (
    <group position={[x, 0, z]}>
      <mesh geometry={BOX} material={body} position={[0, (y0 + y1) / 2, 0]} scale={[w, Math.max(0.05, y1 - y0), w]} />
      <mesh geometry={BOX} material={wick ?? body} position={[0, ((h + l) * k) / 2, 0]} scale={[w * 0.11, (h - l) * k, w * 0.11]} />
    </group>
  );
};

const Numeral = ({geo, at, t, color, size = 1, turn = 0}: {geo: THREE.BufferGeometry; at: V3; t: number; color: 'blue' | 'white' | 'red' | 'green'; size?: number; turn?: number}) => {
  if (t <= 0) return null;
  const c = {blue: ['#2997FF', '#1677FF', 1.3], white: ['#ffffff', '#cfe4ff', 0.9], red: ['#ff4055', '#ff1f38', 0.9], green: ['#19D69A', '#12c78d', 0.95]}[color] as [string, string, number];
  return (
    <mesh geometry={geo} position={[at[0], at[1] + (1 - t) * 0.7, at[2]]} rotation={[0, turn + (1 - t) * 1.1, 0]} scale={size * (0.3 + 0.7 * t)}>
      <meshPhysicalMaterial color={c[0]} emissive={c[1]} emissiveIntensity={c[2]} roughness={0.2} clearcoat={1} />
    </mesh>
  );
};

/* ------------------------------------------------------------------ dawn: the close is the second touch; then ten */

/** 19 Aug 2026: opened under its 20-day high (65.474), closed above it (69.335). Real candle, y in units of KD per 1.000 dolar. */
export const KD = 0.62;
const AUG = (() => {
  const c = data.candles.find((x) => x.d === data2.close.date)!;
  const y = (p: number) => (p - data2.close.level) / 1000;
  return {o: y(c.o), h: y(c.h), l: y(c.l), c: y(c.c)};
})();
export const AUG_TOP = AUG.c * KD;
export const CAGE = 1.95;

/** The day's price: through the glass, up to its high and about, then exactly the close at 07.00. */
const augPrice = (f: number) => {
  const t = ramp(f, T.rule1 + 2, T.seven);
  const path = [AUG.o, 0.35, 1.7, 1.0, 3.2, 2.5, AUG.h, 3.6, AUG.c];
  const i = Math.min(path.length - 2, Math.floor(t * (path.length - 1)));
  const u = t * (path.length - 1) - i;
  return path[i] + (path[i + 1] - path[i]) * (u * u * (3 - 2 * u));
};

/** Ten confirmed breakouts set like bowling pins; the hero in front. Four fall back under the line within three days. */
const PIN = 2.35;
export const pins = [0, 1, 2, 3].flatMap((row) => Array.from({length: row + 1}, (_, i) => ({x: (i - row / 2) * PIN, z: -row * PIN * 0.95, row})));
const FALL = [{pin: 2, day: 0}, {pin: 3, day: 4}, {pin: 7, day: 18}, {pin: 5, day: 27}];
const BLOCKS = 6;

export const Dawn = ({assets, trap, cam}: {assets: SecondAssets; trap: TrapAssets; cam: V3}) => {
  const f = useCurrentFrame();
  const mats = useMats();
  const day = dayAt(f);
  const price = augPrice(f);
  const poke = T.rule1 + 9;
  const k = f - T.second;
  const shut = k < 0 ? 0.05 * ramp(f, poke, poke + 6) * (1 - ramp(f, poke + 10, poke + 24)) : k < 6 ? [0.14, 0.38, 0.66, 0.88, 0.93, 0.86][k] : 0.84 + 0.025 * Math.sin(k * 0.95) * Math.exp(-k / 22);
  const sink = ramp(f, T.belum - 6, T.belum + 16, ease.in);
  const {blocks, rnd} = useMemo(() => {
    const r = rng(12);
    const m = new THREE.InstancedMesh(BOX, tower(new THREE.MeshPhysicalMaterial({color: '#ffffff', metalness: 0.2, roughness: 0.2, clearcoat: 1}), {tint: 0.85, edge: 1.5, to: -2.4, floor: 0.12}), 10 * BLOCKS);
    m.frustumCulled = false;
    return {blocks: m, rnd: Array.from({length: 10 * BLOCKS}, () => [r() - 0.5, r() - 0.5, r() - 0.5, r()])};
  }, []);
  const showPins = f >= T.belum - 6;
  if (showPins) {
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    pins.forEach((p, i) => {
      const top = i ? 1.5 + 1.5 * rnd[i * BLOCKS][3] : AUG_TOP;
      const base = -0.9;
      const h = (top - base) / BLOCKS;
      const rise = i ? ramp(f, T.belum - 4 + p.row * 3, T.belum + 8 + p.row * 3, ease.out) : 1;
      const fall = FALL.find((x) => x.pin === i);
      const red = fall ? ramp(f, T.four - 10 + FALL.indexOf(fall) * 4, T.four - 5 + FALL.indexOf(fall) * 4) : 0;
      for (let b = 0; b < BLOCKS; b++) {
        const q = rnd[i * BLOCKS + b];
        const t = fall ? Math.max(0, (f - (T.drop4 + fall.day) - (BLOCKS - 1 - b) * 0.5) / 30) : 0;
        o.position.set(p.x + q[0] * t * 3.4, base + h * (b + 0.5) - (1 - rise) * 6 + 1.2 * t * (0.4 + b / BLOCKS) - 13 * t * t, p.z + q[1] * t * 3.4);
        o.rotation.set(q[2] * t * 9, q[0] * t * 7, q[1] * t * 9);
        o.scale.set(0.86, h * (fall && red > 0.5 ? 0.94 : 1), 0.86);
        o.updateMatrix();
        blocks.setMatrixAt(i * BLOCKS + b, o.matrix);
        blocks.setColorAt(i * BLOCKS + b, c.set('#1677FF').lerp(new THREE.Color('#ff2a42'), red));
      }
    });
    blocks.instanceMatrix.needsUpdate = true;
    blocks.instanceColor!.needsUpdate = true;
  }
  const num = 1 - ramp(f, T.belum - 8, T.belum, ease.in);
  return (
    <group>
      <Sky cam={cam} day={day} />
      <Lamps day={day} />
      <Glass cam={cam} day={day} hit={f < T.seven ? poke : T.seven} danger={showPins ? 0.3 * ramp(f, T.drop4, T.drop4 + 14) : 0} />
      <Ripple at={[0, 0.02, 0]} t={ramp(f, T.above, T.above + 34, ease.out)} />
      {!showPins && <Candle x={0} k={KD} o={AUG.o} c={price} h={Math.max(price, f >= T.rule1 + 26 ? Math.min(AUG.h, price + 0.5) : price) + (f >= T.seven ? AUG.h - Math.max(price, Math.min(AUG.h, price + 0.5)) : 0)} l={AUG.l} body={mats.blue} wick={mats.ice} />}
      {showPins && <primitive object={blocks} />}
      {sink < 1 && (
        <group position={[0, -0.32 - 7 * sink, 0]} scale={CAGE}>
          <Trap assets={trap} snap={shut} glow={k >= 0 ? 0.25 * Math.exp(-k / 8) : 0} />
        </group>
      )}
      <Numeral geo={assets.one} at={[-1.2, 0.42, 2.6]} t={ramp(f, poke, poke + 9, ease.out) * num} color="white" size={0.8} turn={0.25} />
      <Numeral geo={assets.two} at={[1.2, 0.52, 2.6]} t={ramp(f, T.second - 5, T.second + 2, ease.in) * num} color="white" size={1.0} turn={-0.2} />
      {FALL.map((x) => <Ripple key={x.pin} at={[pins[x.pin].x, 0.02, pins[x.pin].z]} t={ramp(f, T.drop4 + x.day + 6, T.drop4 + x.day + 30, ease.out)} color={[5, 0.7, 1.0]} />)}
    </group>
  );
};

/** How many of the ten have turned red. */
export const redPins = (f: number) => FALL.filter((_, i) => f >= T.four - 7 + i * 4).length;

/* ------------------------------------------------------------------ the bog: it opens again */

const Twig = () => (
  <group>
    <mesh rotation={[0, 0, 0.35]}><cylinderGeometry args={[0.035, 0.05, 1.5, 9]} /><meshStandardMaterial color="#7a5230" emissive="#3a2412" roughness={0.85} /></mesh>
    <mesh position={[0.12, 0.25, 0.02]} rotation={[0.3, 0, -0.75]}><cylinderGeometry args={[0.018, 0.028, 0.5, 8]} /><meshStandardMaterial color="#8a6038" emissive="#3a2412" roughness={0.85} /></mesh>
    <mesh position={[-0.2, 0.62, 0.0]} rotation={[0.2, 0.5, 0.9]} scale={[0.17, 0.02, 0.09]}><sphereGeometry args={[1, 20, 12]} /><meshStandardMaterial color="#b98235" emissive="#4d3210" roughness={0.7} /></mesh>
  </group>
);

export const Release = ({trap, cam}: {trap: TrapAssets; cam: V3}) => {
  const f = useCurrentFrame();
  const open = ramp(f, T.reopen - 3, T.reopen + 15, ease.inOut);
  const snap = 0.84 * (1 - open) + 0.015 * Math.sin(f * 1.7) * (1 - ramp(f, T.rule2, T.rule2 + 16));
  const t = Math.max(0, (f - T.reopen - 4) / 30);
  return (
    <group>
      <Light snap={snap} />
      <Trap assets={trap} snap={snap} glow={0} />
      <Plant assets={trap} />
      {/* not food: pushed out as the lobes swing back, and gone over the front edge */}
      <group position={[0.06 + t * 0.5, 0.62 + 1.9 * t - 4.2 * t * t, 0.62 + 2.6 * t]} rotation={[0.35 + t * 5, 0.2, t * 4]} scale={0.92}><Twig /></group>
      {[[-0.5, 0.75, 0.1, 0.03], [0.55, 0.8, -0.2, 0.035], [0.4, 0.5, 0.5, 0.022]].map(([x, y, z, r], i) => open > 0.9 && <Drop key={i} at={[x, y, z]} r={r} />)}
      <Surround cam={cam} slow={false} />
    </group>
  );
};

/* ------------------------------------------------------------------ out at the first close under the line; the cost */

const JAN = data2.exit;
const OUT = JAN.candles.length - 1;
const BUY = JAN.candles.findIndex((c) => c.d === JAN.buy);
const yJ = (p: number) => (p - JAN.level) / 1000;
export const xJ = (i: number) => (i - OUT) * GAP;
/** Depth of a loss under the glass, world units per percent. */
export const PCT = 0.62;

/** Middle of the three deepest shafts, where the camera goes down. */
export const DEEP_X = 2.5 * CELL;

/** The 121 trades on an 11 × 11 grid. The January one hangs where it fell; the deepest three stand in the front row. */
export const trades = (() => {
  const r = rng(3);
  const fixed: Record<string, [number, number]> = {'2026-01-13': [0, 0], '2017-12-15': [2, 0], '2020-05-07': [3, 0], '2021-02-19': [3, 1], '2022-11-04': [-3, 1]};
  const taken = new Set(Object.values(fixed).map(([c, w]) => `${c},${w}`));
  const free = Array.from({length: 121}, (_, i) => [(i % 11) - 5, Math.floor(i / 11)] as [number, number]).filter(([c, w]) => !taken.has(`${c},${w}`));
  return data2.trades.map((t) => {
    const [c, w] = fixed[t.d] ?? free.shift()!;
    // small ones first ("rugi kecil lebih sering"): the trades whose sign the exit rule changes
    return {...t, x: c * CELL, z: -w * CELL, flips: t.hold < 0 !== t.rule < 0, rnd: r()};
  });
})();
const lossAt = (t: (typeof trades)[number], f: number) => {
  const a = t.flips && !(t.d === '2017-12-15') ? ramp(f, T.more - 2 + t.rnd * 22, T.more + 6 + t.rnd * 22, ease.out) : ramp(f, T.half - 6, T.half + 9, ease.inOut);
  return Math.min(0, t.hold) + (Math.min(0, t.rule) - Math.min(0, t.hold)) * a;
};
export const losers = (f: number) => trades.filter((t) => lossAt(t, f) < -0.004).length;
/** The deepest loss on screen: the red floor sits there. */
export const floorAt = (f: number) => Math.min(...trades.map((t) => lossAt(t, f)));

export const ExitCost = ({assets, cam}: {assets: SecondAssets; cam: V3}) => {
  const f = useCurrentFrame();
  const mats = useMats();
  const field = useMemo(() => {
    const m = new THREE.InstancedMesh(BOX, tower(new THREE.MeshPhysicalMaterial({color: '#ffffff', metalness: 0.05, roughness: 0.6}), {tint: 0.62, edge: 1.3, ticks: 0.25, to: -99, floor: 1}), 121);
    m.frustumCulled = false;
    return m;
  }, []);
  const closing = ramp(f, T.under - 8, T.under + 6, ease.in);
  const below = f >= T.leave - 2;
  if (below) {
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    trades.forEach((t, i) => {
      const loss = lossAt(t, f);
      const jan = t.d === JAN.buy;
      const grow = ramp(f, T.cost - 10 + t.rnd * 10, T.cost + 4 + t.rnd * 10, ease.out);
      const len = Math.max(0.03, -loss * PCT * grow);
      o.position.set(t.x, -len / 2, t.z);
      const w = jan || loss >= -0.004 ? 0 : 0.62;
      o.scale.set(w, len, w);
      o.updateMatrix();
      field.setMatrixAt(i, o.matrix);
      field.setColorAt(i, c.set('#ff3148').lerp(new THREE.Color('#8f1030'), Math.min(1, t.rnd * 0.55)));
    });
    field.instanceMatrix.needsUpdate = true;
    field.instanceColor!.needsUpdate = true;
  }
  const last = JAN.candles[OUT];
  const price = last.o + (last.c - last.o) * closing;
  const floor = floorAt(f) * PCT;
  const showFloor = ramp(f, T.worst - 14, T.worst + 2);
  const flip = ramp(f, T.half - 5, T.half + 7, ease.inOut);
  const sign = ramp(f, T.leave - 5, T.leave + 1, ease.in);
  return (
    <group>
      <Sky cam={cam} day={0} />
      <Lamps day={0} />
      <Glass cam={cam} hit={T.under + 3} danger={0.55 * closing} />
      <pointLight position={[1.5, 5, 6]} intensity={20} distance={14} color={closing > 0.5 ? '#ff8a90' : '#75C7FF'} />
      {below && <hemisphereLight args={['#ffd9e0', '#5a1830', 1.4]} />}
      {JAN.candles.map((k, i) => {
        const c = i === OUT ? price : k.c;
        const lo = i === OUT ? Math.min(k.o, price, k.o + (k.l - k.o) * closing) : k.l;
        const hi = i === OUT ? Math.max(k.o, k.o + (k.h - k.o) * Math.min(1, closing * 2)) : k.h;
        const mat = i === OUT ? (closing > 0.55 ? mats.red : mats.blue) : i >= BUY ? mats.blue : k.c >= k.o ? mats.up : mats.down;
        const away = i === OUT ? 0 : ramp(f, T.leave, T.cost - 4, ease.in);
        return <group key={k.d} position={[0, i === OUT ? -1.5 * ramp(f, T.cost, T.cost + 12, ease.inOut) : -60 * away, 0]}><Candle x={xJ(i)} k={K} o={yJ(k.o)} c={yJ(c)} h={yJ(hi)} l={yJ(lo)} body={mat} wick={i === OUT || i >= BUY ? mat : undefined} /></group>;
      })}
      {f >= T.leave - 5 && f < T.cost - 1 && (
        <group position={[0, 1.12 + 2.6 * (1 - sign), 0.75]} rotation={[-0.06, 0.06, 0]} scale={1 - ramp(f, T.cost - 9, T.cost - 1, ease.in)}>
          <mesh geometry={assets.out}><meshPhysicalMaterial color="#19D69A" emissive="#12c78d" emissiveIntensity={0.95} roughness={0.2} clearcoat={1} /></mesh>
        </group>
      )}
      {below && <primitive object={field} />}
      {/* the worst loss as a number standing on its floor; it flips over on "setengah" */}
      {showFloor > 0 && (
        <group position={[DEEP_X, floor + 0.86, 3.3]} rotation={[-0.22, 0, 0]}>
          <mesh geometry={flip < 0.5 ? assets.hold : assets.rule} rotation={[(flip < 0.5 ? flip : flip - 1) * Math.PI, 0, 0]} position={[0, 3 * (1 - ramp(f, T.worst - 7, T.worst + 4, ease.in)), 0]} scale={Math.max(0.001, ramp(f, T.worst - 9, T.worst - 2, ease.out))}>
            <meshPhysicalMaterial color="#ffffff" emissive={flip < 0.5 ? '#ff6a7c' : '#8cc4ff'} emissiveIntensity={0.55} roughness={0.2} clearcoat={1} />
          </mesh>
        </group>
      )}
      <Ripple at={[trades.find((t) => t.hold === WORST.hold)!.x, floor + 0.02, 0]} t={ramp(f, T.worst + 4, T.worst + 34, ease.out)} color={[5, 0.7, 1.0]} />
      {/* the worst loss, as a floor: it sits under the deepest shaft and comes up with it */}
      {showFloor > 0 && (
        <mesh position={[0, floor - 0.03, -6]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={4}>
          <planeGeometry args={[46, 34, 1, 1]} />
          <FloorGrid o={showFloor} />
        </mesh>
      )}
    </group>
  );
};

const FloorGrid = ({o}: {o: number}) => {
  const m = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {uO: {value: 1}},
        vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
        fragmentShader: `varying vec2 p; uniform float uO;
          float line(float x){ float d = abs(fract(x / 1.75 - 0.5) - 0.5) * 1.75; float a = fwidth(x) * 1.2; return 1.0 - smoothstep(a, a * 2.2, d); }
          void main(){ float g = max(line(p.x), line(p.y)); float e = 1.0 - smoothstep(6.0, 17.0, length(p)); gl_FragColor = vec4(vec3(2.6, 0.32, 0.5) * (0.12 + g), (0.16 + g * 0.8) * e * uO); }`,
      }),
    [],
  );
  m.uniforms.uO.value = o;
  return <primitive object={m} attach="material" />;
};

/* ------------------------------------------------------------------ first touch, or second? Two real days on one line */

const DAY = (d: string, level: number) => {
  const c = data.candles.find((x) => x.d === d)!;
  const y = (p: number) => (p - level) / 1000;
  return {o: y(c.o), h: y(c.h), l: y(c.l), c: y(c.c)};
};
const POKE = DAY('2026-08-28', data.level);
export const KC = 0.42;
export const Choice = ({assets, cam}: {assets: SecondAssets; cam: V3}) => {
  const f = useCurrentFrame();
  const mats = useMats();
  const day = dayAt(f);
  // left, 28 Aug: up, through, and back under the same day. right, 19 Aug: closes above.
  const up1 = ramp(f, T.question - 14, T.pierce + 2, ease.inOut);
  const back = ramp(f, T.first - 12, T.first - 2, ease.inOut);
  // it hangs about on the line before the day decides
  const dither = up1 >= 1 ? -0.9 * Math.abs(Math.sin(((f - T.pierce) / 30) * 3.1)) * (1 - back) : 0;
  const c1 = POKE.o + (POKE.h - POKE.o) * up1 + (POKE.c - POKE.h) * back + dither;
  const up2 = ramp(f, T.close2 - 20, T.close2 - 2, ease.out);
  const c2 = AUG.o + (AUG.c - AUG.o) * up2;
  return (
    <group>
      <Sky cam={cam} day={day} sunX={-0.07} />
      <Lamps day={day} />
      <Glass cam={cam} day={day} sunX={-0.07} />
      {/* the ten days before it, a staircase up to the glass; they drop away once the day has decided */}
      {f < T.first + 6 &&
        data.candles.slice(data.hit - 11, data.hit).map((k, i, all) => {
          const back = all.length - i;
          const y = (p: number) => (p - data.level) / 1000;
          return (
            <group key={k.d} position={[0, -22 * ramp(f, T.first - 14, T.first + 4, ease.in), 0]}>
              <Candle x={-1.35 - 0.62 * back} z={-0.95 * back} k={KC} o={y(k.o)} c={y(k.c)} h={y(k.h)} l={y(k.l)} body={k.c >= k.o ? mats.up : mats.down} />
            </group>
          );
        })}
      <Ripple at={[-1.35, 0.02, 0]} t={ramp(f, T.pierce + 2, T.pierce + 30, ease.out)} />
      <Ripple at={[1.35, 0.02, 0]} t={ramp(f, T.close2 - 16, T.close2 + 12, ease.out)} />
      <Candle x={-1.35} k={KC} o={POKE.o} c={c1} h={up1 >= 1 ? POKE.h : c1} l={Math.min(POKE.o, c1) - 0.4} body={back > 0.4 ? mats.red : mats.blue} wick={back > 0.4 ? mats.red : mats.blue} />
      <Candle x={1.35} k={KC} o={AUG.o} c={c2} h={up2 >= 1 ? AUG.h : c2} l={AUG.l} body={mats.blue} wick={mats.ice} />
      <Numeral geo={assets.one} at={[-1.35, 0.95, 0]} t={ramp(f, T.first - 5, T.first + 2, ease.in)} color="red" size={1.05} turn={0.12} />
      <Numeral geo={assets.two} at={[1.35, AUG.h * KC + 0.72, 0]} t={ramp(f, T.close2 - 3, T.close2 + 4, ease.in)} color="blue" size={1.05} turn={-0.12} />
    </group>
  );
};

/* ------------------------------------------------------------------ the plant has the last word: it takes the camera */

export const biteSnap = (f: number) => {
  const k = f - (T.snap + 5);
  return k < 0 ? 0.05 * ramp(f, T.snap - 6, T.snap + 3) : k < 6 ? [0.14, 0.38, 0.66, 0.86, 0.95, 0.97][k] : 0.97;
};
export const Bite = ({trap, cam}: {trap: TrapAssets; cam: V3}) => {
  const f = useCurrentFrame();
  const snap = biteSnap(f);
  return (
    <group>
      <Light snap={snap} />
      <Trap assets={trap} snap={snap} glow={0} />
      <Plant assets={trap} />
      <Surround cam={cam} slow={false} />
    </group>
  );
};
