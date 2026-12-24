import {useMemo} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import type {Font} from 'three/examples/jsm/loaders/FontLoader.js';
import type {TextTexture} from '../../three/assets';
import {rng, text3D} from '../../three/kit';
import {ease} from '../../theme/motion';
import data from './data.json';
import {T} from './timeline';

/**
 * The chart as a place. y = 0 is a sheet of glass at the 20-day high (81.273 dolar on 28 Aug 2026); the real daily
 * candles are towers under it. Later all 220 real pokes since 2017 stand on the same sheet, one column each.
 */
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e: (t: number) => number = (t) => t) => interpolate(f, [a, b], [0, 1], {...clamp, easing: e});

export const K = 1.25; // world units per 1.000 dolar
export const GAP = 1.15;
export const yOf = (price: number) => ((price - data.level) / 1000) * K;
export const xOf = (i: number) => (i - data.hit) * GAP;
const BLUE = new THREE.Color('#2997FF');
const DEEP = new THREE.Color('#0f3f8f');
const ICE = new THREE.Color('#cfe4ff');
const RED = new THREE.Color('#FF5263');

/** All 220 pokes on a 20 × 11 grid in date order; the hero (28 Aug 2026) sits at the origin. */
export const CELL = 1.75;
const COLS = 11;
export const pokes = (() => {
  const r = rng(5);
  const hero = data.pokes.findIndex((p) => p.d === '2026-08-28');
  const cells = Array.from({length: 220}, (_, i) => ({c: (i % COLS) - 5, r: Math.floor(i / COLS) - 9}));
  const home = cells.findIndex((c) => c.c === 0 && c.r === 0);
  return data.pokes.map((p, i) => {
    const slot = i === hero ? home : i === home ? hero : i;
    const {c, r: row} = cells[slot];
    return {...p, hero: i === hero, x: c * CELL, z: row * CELL, dist: Math.hypot(c, row), rnd: r()};
  });
})();

const popAt = (d: number) => T.count - 6 + d * 3.1;
/** Frame each fake one starts to fall: the hero first, then a rain of them. */
const fallAt = (p: (typeof pokes)[number]) => T.fall + (p.hero ? 0 : 5 + p.rnd * 34 + p.dist * 0.6);

/** ...after it has turned red, on the spoken "sembilan puluh sembilan". */
export const redAt = (p: (typeof pokes)[number]) => T.wick + (p.hero ? 0 : 1 + p.rnd * 21);

export const glassMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {uT: {value: 0}, uHero: {value: -1}, uPop: {value: 0}, uCam: {value: new THREE.Vector3()}, uDanger: {value: 0}},
    vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position,1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `
      varying vec3 w; uniform float uHero; uniform float uPop; uniform vec3 uCam; uniform float uDanger;
      float line(float x, float cell){ float d = abs(fract(x / cell - 0.5) - 0.5) * cell; float a = fwidth(x) * 1.1; return 1.0 - smoothstep(a, a * 2.2, d); }
      void main(){
        float d = length(w.xz);
        float grid = max(line(w.x, 1.75), line(w.z, 1.75));
        vec3 v = normalize(uCam - w);
        float fres = pow(1.0 - abs(v.y), 3.0);
        // The hero's touch: rings running out over the glass, like the drop on the leaf.
        float ring = 0.0;
        if (uHero >= 0.0) {
          for (int i = 0; i < 3; i++) {
            float r = uHero * 5.5 - float(i) * 0.55;
            ring += exp(-pow((d - r) * 5.0, 2.0)) * exp(-uHero * 1.5) * step(0.0, r);
          }
        }
        float wave = exp(-pow((d - uPop) * 0.9, 2.0)) * step(0.01, uPop);
        vec3 blue = vec3(0.10, 0.42, 1.0);
        vec3 col = mix(blue, vec3(1.0, 0.16, 0.24), uDanger);
        float a = 0.05 + fres * 0.20 + grid * 0.30 + ring * 0.9 + wave * 0.35;
        a *= 1.0 - smoothstep(18.0, 46.0, length(w.xz - uCam.xz));
        gl_FragColor = vec4(col * (0.38 + grid * 1.2 + ring * 5.0 + wave * 1.8 + fres * 0.6), a);
      }`,
  });

/**
 * Lit edges, a line for every 1.000 dolar (so a climb reads as height), a glow that follows the instance colour, and
 * a fade into the dark below the glass.
 */
export const tower = (m: THREE.MeshPhysicalMaterial, {tint = 0, edge = 0, ticks = 0, to = -1, floor = 1}: {tint?: number; edge?: number; ticks?: number; to?: number; floor?: number}) => {
  m.customProgramCacheKey = () => [tint, edge, ticks, to, floor].join();
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vWy; varying vec2 vBox; varying float vSide;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 dp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          dp = instanceMatrix * dp;
        #endif
        vWy = (modelMatrix * dp).y; vBox = uv; vSide = 1.0 - abs(normal.y);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vWy; varying vec2 vBox; varying float vSide;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        #ifdef USE_COLOR
          vec3 own = vColor;
        #else
          vec3 own = diffuse;
        #endif
        vec2 px = min(vBox, 1.0 - vBox) / fwidth(vBox);
        float e = 1.0 - smoothstep(0.6, 2.6, min(px.x, px.y));
        float k = abs(fract(vWy / ${K.toFixed(3)} - 0.5) - 0.5) * ${K.toFixed(3)} / max(fwidth(vWy), 1e-4);
        float t = (1.0 - smoothstep(0.4, 1.8, k)) * vSide * step(fwidth(vWy), 0.2);
        totalEmissiveRadiance += own * ${tint.toFixed(2)} + (own * 0.6 + vec3(0.12, 0.3, 0.5)) * (e * ${edge.toFixed(2)} + t * ${ticks.toFixed(2)});`)
      .replace('#include <opaque_fragment>', `outgoingLight *= mix(${floor.toFixed(2)}, 1.0, smoothstep(${to.toFixed(2)}, 0.0, vWy));\n#include <opaque_fragment>`);
  };
  return m;
};

export type ChartAssets = ReturnType<typeof makeChartAssets>;
export const makeChartAssets = (font: Font, level: TextTexture, price: TextTexture) => ({
  level,
  price,
  one: text3D(font, '1', {size: 1, depth: 0.24, bevel: 0.03}),
  buy: text3D(font, 'BELI!', {size: 1, depth: 0.32, bevel: 0.04}),
  fake: text3D(font, 'FAKE', {size: 1.5, depth: 0.55, bevel: 0.05}),
  out: text3D(font, 'OUT', {size: 1.5, depth: 0.55, bevel: 0.05}),
});

export const HERO_POKE = yOf(data.candles[data.hit].h);

/** The hero's price during the day: opens, climbs to the glass, pokes through, then falls to its real close. */
export const heroPrice = (f: number) => {
  const c = data.candles[data.hit];
  // Once through, it shivers on the glass: nobody knows yet which way it goes.
  const shiver = 70 * ramp(f, T.doubt, T.doubt + 8) * (1 - ramp(f, T.count - 8, T.count)) * Math.sin((f - T.doubt) * 0.75);
  if (f < T.fall) return c.o + (c.h - c.o) * ramp(f, T.poke - 26, T.poke, ease.in) - Math.abs(shiver) * 2;
  return c.h + (c.c - c.h) * ramp(f, T.fall, T.fall + 14, ease.in);
};

export const Chart = ({assets, cam}: {assets: ChartAssets; cam: [number, number, number]}) => {
  const f = useCurrentFrame();
  const glass = useMemo(glassMaterial, []);
  glass.uniforms.uHero.value = f >= T.poke ? (f - T.poke) / 30 : -1;
  glass.uniforms.uPop.value = f >= T.count - 6 ? (f - T.count + 6) / 3.1 : 0;
  glass.uniforms.uCam.value.set(...cam);
  glass.uniforms.uDanger.value = ramp(f, T.fall, T.fall + 12) * 0.35;

  const candleGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const up = useMemo(() => tower(new THREE.MeshPhysicalMaterial({color: '#125ad0', metalness: 0.5, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.3, emissive: '#0b45b8', emissiveIntensity: 0.4}), {edge: 2.2, ticks: 0.7}), []);
  const down = useMemo(() => tower(new THREE.MeshPhysicalMaterial({color: '#1d2a42', metalness: 0.7, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.3, emissive: '#101d36', emissiveIntensity: 0.5}), {edge: 1.4, ticks: 0.6}), []);
  const hot = useMemo(() => tower(new THREE.MeshPhysicalMaterial({color: '#2f8dff', metalness: 0.2, roughness: 0.18, clearcoat: 1, emissive: '#1677FF', emissiveIntensity: 1.1}), {edge: 2.5, to: -1.6, floor: 0.12}), []);

  const red = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#ff4055', metalness: 0.2, roughness: 0.2, clearcoat: 1, emissive: '#ff2038', emissiveIntensity: 0.9}), []);

  const field = useMemo(() => {
    const mat = () => new THREE.MeshPhysicalMaterial({color: '#ffffff', metalness: 0.3, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.1});
    const body = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), tower(mat(), {tint: 0.42, edge: 1.5, to: -5, floor: 0.14}), 220);
    const wick = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), tower(mat(), {tint: 1.6}), 220);
    body.frustumCulled = wick.frustumCulled = false;
    return {body, wick};
  }, []);

  const o = new THREE.Object3D();
  const c = new THREE.Color();
  const showField = f >= T.count - 8;
  if (showField) {
    pokes.forEach((p, i) => {
      const pop = ramp(f, popAt(p.dist), popAt(p.dist) + 9, ease.out);
      const over = 0.32 + 0.42 * Math.sqrt(p.p); // how far it pokes out (eased scale, a crowd not a chart)
      const fake = !p.ok;
      const t0 = fallAt(p);
      const fall = fake ? Math.max(0, (f - t0) / 30) : 0;
      const depth = Math.min(26, 11 * fall * fall * 1.6);
      const top = -3 + (3 + over * 0.55) * pop - depth;
      const len = 5;
      o.rotation.set(fall * (p.rnd - 0.5) * 0.9, 0, fall * (p.rnd - 0.5) * 0.7);
      o.position.set(p.x, top - len / 2, p.z);
      o.scale.set(0.62, len, 0.62);
      o.updateMatrix();
      field.body.setMatrixAt(i, o.matrix);
      const red = fake ? Math.min(1, Math.max(0, (f - redAt(p)) / 5)) : 0;
      c.copy(p.hero ? BLUE : DEEP).lerp(BLUE, 0.35 + p.rnd * 0.4).lerp(RED, red);
      field.body.setColorAt(i, c);
      // The wick stays where price has been: a thin line still poking through the glass.
      const wt = over * pop;
      const wb = fake ? Math.max(-3, top) : top;
      o.rotation.set(0, 0, 0);
      o.position.set(p.x, (wt + Math.min(wb, wt - 0.01)) / 2, p.z);
      o.scale.set(0.09, Math.max(0.01, wt - Math.min(wb, wt - 0.01)), 0.09);
      o.updateMatrix();
      field.wick.setMatrixAt(i, o.matrix);
      c.copy(ICE).lerp(RED, red);
      field.wick.setColorAt(i, c);
    });
    for (const m of [field.body, field.wick]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  const chartOut = ramp(f, T.count - 14, T.count + 4, ease.in); // the daily chart sinks away as the field rises
  const oneIn = ramp(f, T.poke + 2, T.poke + 11, ease.out);
  const slam = ramp(f, T.slam - 9, T.slam, ease.in);
  return (
    <group>
      <hemisphereLight args={['#7fb4ff', '#071026', 0.8]} />
      <directionalLight position={[6, 12, 8]} intensity={2.4} color="#e6f0ff" />
      <directionalLight position={[-8, 5, -10]} intensity={1.0} color="#2997FF" />
      <pointLight position={[0, 1.5, 1.2]} intensity={f >= T.poke ? 26 * Math.exp(-(f - T.poke) / 16) + 5 : 0} distance={9} color="#75C7FF" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={glass} renderOrder={5} frustumCulled={false}>
        <planeGeometry args={[120, 120]} />
      </mesh>
      {chartOut < 1 && (
        <group position={[0, -30 * chartOut, 0]}>
          {data.candles.map((k, i) => {
            if (i > data.hit) return null;
            const hero = i === data.hit;
            // Each tower shoots up just before the camera reaches it.
            const g = hero ? 1 : ramp(f, T.chart - 34 + i * 2.1, T.chart - 22 + i * 2.1, ease.out);
            if (g <= 0) return null;
            const close = hero ? heroPrice(f) : k.c;
            const y0 = yOf(Math.min(k.o, close));
            const y1 = yOf(Math.max(k.o, close));
            const lo = hero ? Math.min(yOf(k.o), y0) - 0.3 : yOf(k.l);
            const hi = hero ? yOf(close) : yOf(k.h);
            const drop = (1 - g) * 7;
            const mat = hero ? (f >= T.fall ? red : hot) : k.c >= k.o ? up : down;
            return (
              <group key={k.d} position={[xOf(i), -drop, 0]} scale={[1, 1, 1]}>
                <mesh geometry={candleGeo} material={mat} position={[0, (y0 + y1) / 2, 0]} scale={[0.86, Math.max(0.06, y1 - y0), 0.86]} />
                <mesh geometry={candleGeo} material={mat} position={[0, (lo + hi) / 2, 0]} scale={[0.09, hi - lo, 0.09]} />
              </group>
            );
          })}
        </group>
      )}
      {showField && <primitive object={field.body} />}
      {showField && <primitive object={field.wick} />}
      {/* what the glass is, painted on it like a road marking */}
      {[assets.level, assets.price].map((t, i) => {
        const h = i ? 0.3 : 0.17;
        return (
          <mesh key={i} position={[0, 0.02, i ? 1.36 : 0.94]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1.7, 1]} renderOrder={8}>
            <planeGeometry args={[h * t.aspect, h]} />
            <meshBasicMaterial map={t.texture} transparent opacity={cam[1] > 0.1 ? ramp(f, T.poke + 12 + i * 4, T.poke + 20 + i * 4) * (1 - ramp(f, T.count - 14, T.count - 4)) : 0} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
      {/* the same "1" as the raindrop's */}
      {f >= T.poke && f < T.count && (
        <mesh geometry={assets.one} position={[0, 0.42 + 0.3 * oneIn, -0.7]} rotation={[0, 0.25 - 0.5 * ramp(f, T.poke, T.count), 0]} scale={0.68 * oneIn * (1 - ramp(f, T.count - 8, T.count, ease.in))}>
          <meshPhysicalMaterial color="#2997FF" emissive="#1677FF" emissiveIntensity={1.5} roughness={0.2} clearcoat={1} />
        </mesh>
      )}
      {f >= T.slam - 9 && (
        <group position={[0, -9.4 + 9 * (1 - slam), -6.4]}>
          <mesh geometry={assets.fake} position={[0, 0.98, 0]}><meshPhysicalMaterial color="#ff3b4f" emissive="#ff1f38" emissiveIntensity={0.75} roughness={0.22} metalness={0.2} clearcoat={1} /></mesh>
          <mesh geometry={assets.out} position={[0, -0.98, 0]}><meshPhysicalMaterial color="#ffffff" emissive="#ffb8c0" emissiveIntensity={0.35} roughness={0.2} metalness={0.2} clearcoat={1} /></mesh>
        </group>
      )}
    </group>
  );
};

/**
 * The first glimpse (hook): the same 28 Aug candle bursts through the glass, somebody shouts BELI!, and it drops
 * straight back to its real close, taking the word with it.
 */
export const Glimpse = ({assets, cam}: {assets: ChartAssets; cam: [number, number, number]}) => {
  const f = useCurrentFrame();
  const c = data.candles[data.hit];
  const burst = T.burst;
  const glass = useMemo(glassMaterial, []);
  glass.uniforms.uHero.value = f >= burst ? (f - burst) / 30 : -1;
  glass.uniforms.uCam.value.set(...cam);
  glass.uniforms.uDanger.value = ramp(f, T.dump, T.dump + 5) * 0.8;
  const mats = useMemo(() => {
    const m = (color: string, emissive: string, k: number) => tower(new THREE.MeshPhysicalMaterial({color, metalness: 0.2, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.3, emissive, emissiveIntensity: k}), {edge: 2.5, to: -2.4, floor: 0.15});
    return {up: m('#2f8dff', '#1677FF', 1.1), red: m('#ff4055', '#ff2038', 0.9), past: m('#125ad0', '#0b45b8', 0.4)};
  }, []);
  const up = ramp(f, T.fomo - 8, burst + 1);
  const drop = ramp(f, T.dump, T.dump + 12, ease.in);
  const price = c.o - 2200 * (1 - up) + (c.h - c.o) * up + (c.c - c.h) * drop;
  const top = yOf(price);
  const slam = ramp(f, T.shout - 5, T.shout, ease.in);
  return (
    <group>
      <hemisphereLight args={['#7fb4ff', '#071026', 0.8]} />
      <directionalLight position={[5, 10, 8]} intensity={2.6} color="#e6f0ff" />
      <pointLight position={[0, 1.4, 1.6]} intensity={8 + (f >= burst ? 30 * Math.exp(-(f - burst) / 8) : 0)} distance={9} color={drop > 0 ? '#ff5263' : '#75C7FF'} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={glass} renderOrder={5} frustumCulled={false}><planeGeometry args={[120, 120]} /></mesh>
      <mesh material={drop > 0 ? mats.red : mats.up} position={[0, top - 4, 0]} scale={[0.86, 8, 0.86]}><boxGeometry args={[1, 1, 1]} /></mesh>
      {data.candles.slice(data.hit - 7, data.hit).map((k, i) => (
        <mesh key={k.d} material={mats.past} position={[xOf(data.hit - 7 + i), (yOf(k.o) + yOf(k.c)) / 2, 0]} scale={[0.86, Math.abs(yOf(k.o) - yOf(k.c)) + 0.06, 0.86]}><boxGeometry args={[1, 1, 1]} /></mesh>
      ))}
      {f >= T.shout - 5 && (
        <group position={[0, 0.5 + 2.6 * (1 - slam) - 5.5 * drop * drop, 0.62]} rotation={[-0.1 + drop * 1.1, 0.12 * (1 - slam), 0.05 - drop * 0.5]} scale={0.68}>
          <mesh geometry={assets.buy}><meshPhysicalMaterial color="#19D69A" emissive="#12c78d" emissiveIntensity={0.9} roughness={0.22} clearcoat={1} /></mesh>
        </group>
      )}
    </group>
  );
};
