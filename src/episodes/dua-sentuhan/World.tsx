import {Environment, Lightformer} from '@react-three/drei';
import {ThreeCanvas} from '@remotion/three';
import {interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {fontsReady, textTexture, useAssets3D} from '../../three/assets';
import type {V3} from '../../three/camera';
import {FlightPost, FlyCamera, flyAt, type FlyKey, type Kick} from '../../three/flight';
import {loadFont, svgShapes, text3D} from '../../three/kit';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {Bog, COIN_TIP, dropAt, flyPose, Maw, TIP} from './Bog';
import {Chart, Glimpse, makeChartAssets, xOf} from './Chart';
import {makeTrapAssets} from './Trap';
import {T} from './timeline';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e: (t: number) => number = (t) => t) => interpolate(f, [a, b], [0, 1], {...clamp, easing: e});
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const INSIDE = T.snap + 1; // cut inside the trap with the jaws already on their way
const LAUNCH = T.chart - 9; // the camera shoots up through the teeth
export const CHART_IN = T.chart; // and comes out under the glass of the chart

const fly = flyPose(T.touch2).pos;
const FLY: V3 = [fly.x, fly.y, fly.z];

const between = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
export const shots: FlyKey[][] = [
  // 0a. Side-on, so the throw, the touch and the return can all be seen. The camera rides with the coin.
  [
    {f: 0, pos: [4.85, 1.0, 5.75], look: [0.25, 1.05, 1.4], fov: 50, roll: 0.05},
    {f: T.touch, pos: [4.5, 0.8, 5.2], look: [0.1, 1.0, 1.0], fov: 50, roll: -0.03},
    {f: T.touch + 24, pos: [4.2, 0.6, 4.9], look: [0.1, 0.95, 1.0], fov: 50, roll: -0.06},
    {f: T.nope - 2, pos: [3.6, 0.15, 4.0], look: [0.15, 0.62, 1.0], fov: 50, roll: -0.12},
    {f: T.lob - 4, pos: [5.0, 0.9, 6.3], look: [0.55, 0.7, 2.05], fov: 53, roll: 0.06},
    {f: T.bite - 10, pos: [4.9, 0.7, 5.9], look: [0.5, 0.55, 1.9], fov: 52, roll: 0.03},
    {f: T.bite + 4, pos: [3.7, 0.45, 4.4], look: [0.15, 0.25, 1.0], fov: 50, roll: -0.05},
    {f: T.fomo, pos: [1.9, 0.25, 2.9], look: [0.45, 0.02, 1.0], fov: 42, roll: -0.14},
  ],
  // 0b. The chart: up from below the glass, through it, BELI!, and down.
  [
    {f: T.fomo, pos: [2.0, -1.7, 3.6], look: [0, -1.0, 0], fov: 66, roll: -0.3},
    {f: T.burst + 3, pos: [1.2, 1.2, 4.0], look: [0, 0.85, 0], fov: 56, roll: 0.06},
    {f: T.shout, pos: [0.3, 1.5, 4.5], look: [0, 0.98, 0], fov: 52, roll: 0.02},
    {f: T.dump, pos: [-1.3, 1.35, 4.5], look: [0.05, 0.98, 0], fov: 50, roll: -0.06},
    {f: T.drop, pos: [-0.2, 2.6, 2.6], look: [0, -2.2, 0], fov: 64, roll: 0.3},
  ],
  // 1. Down with a raindrop into an open trap, then a slow-motion arc around the hair it hit.
  [
    {f: T.drop, pos: [1.0, 2.9, 2.5], look: [0.4, 1.5, -0.1], fov: 54, roll: 0.16},
    {f: T.impact, pos: add(TIP, [0.32, 0.4, 1.05]), look: add(TIP, [0, 0.13, 0]), fov: 40, roll: -0.05},
    {f: T.impact + 36, pos: add(TIP, [-0.5, 0.2, 1.0]), look: add(TIP, [0, 0.13, 0]), fov: 36, roll: -0.1},
    {f: T.two - 14, pos: add(TIP, [-1.0, 0.42, 0.85]), look: add(TIP, [-0.06, 0.1, 0]), fov: 38, roll: -0.04},
    // whip and crash-zoom onto the fly
    {f: T.two - 1, pos: add(FLY, [1.0, 0.8, -0.75]), look: add(FLY, [0.04, 0.12, -0.05]), fov: 44, roll: 0.2},
    {f: T.touch2 + 2, pos: add(FLY, [0.66, 0.46, -1.1]), look: add(FLY, [0.03, 0.16, -0.05]), fov: 37, roll: 0.08},
    {f: INSIDE, pos: add(FLY, [0.4, 0.34, -0.98]), look: add(FLY, [0.02, 0.17, -0.05]), fov: 35, roll: -0.03},
  ],
  // 2. Inside, looking up: the lobes close over the lens. Then up and out between the teeth.
  [
    // rolled a quarter turn: the lobes shut from above and below, like jaws
    {f: INSIDE, pos: [0.0, 0.1, 0.44], look: [0, 1.5, -0.1], fov: 116, roll: 1.5, stop: true},
    {f: LAUNCH, pos: [0.0, 0.24, 0.34], look: [0, 1.5, -0.06], fov: 98, roll: 1.72},
    {f: CHART_IN, pos: [0, 1.95, 0.02], look: [0, 3.4, -0.2], fov: 108, roll: 2.3},
  ],
  // 3. Out at the foot of the real August rally: up along the towers, through the glass, and down onto the poke.
  [
    {f: CHART_IN, pos: [xOf(16.0), -24.2, 3.0], look: [xOf(17.5), -15, 0], fov: 80, roll: -0.42},
    {f: between(CHART_IN, T.poke, 0.36), pos: [xOf(18.1), -12.6, 2.9], look: [xOf(19.5), -4.5, 0], fov: 74, roll: -0.2},
    {f: between(CHART_IN, T.poke, 0.66), pos: [xOf(21.8), -5.2, 3.3], look: [xOf(25.2), -1.9, 0], fov: 62, roll: 0.14},
    {f: between(CHART_IN, T.poke, 0.86), pos: [xOf(24.7), -1.6, 3.6], look: [xOf(25.9), -0.5, 0], fov: 54, roll: 0.1},
    {f: T.poke, pos: [0.35, 1.6, 3.75], look: [0, 0.42, 0], fov: 47, roll: 0.05},
    {f: T.poke + 14, pos: [0.12, 1.75, 4.15], look: [0, 0.46, 0], fov: 46, roll: 0.02},
    {f: T.data + 2, pos: [-0.7, 1.5, 4.4], look: [0.12, 0.5, 0], fov: 45, roll: -0.04, stop: true},
    // the big pull-back: 1 becomes 220; then a swoop low over the wicks and up again as they turn red
    {f: T.count + 26, pos: [-9.5, 9.0, 20], look: [-0.5, 7.7, -2], fov: 56, roll: -0.16},
    {f: between(T.count + 26, T.wick, 0.55), pos: [0.88, 2.5, 16.5], look: [0.2, 2.0, -4], fov: 60, roll: 0.02},
    {f: T.wick - 4, pos: [7.2, 3.0, 13], look: [-1.5, 2.3, -4], fov: 58, roll: 0.16},
    {f: T.wick + 26, pos: [3.4, 6.6, 13.5], look: [-0.5, 5.0, -3], fov: 58, roll: 0.05},
    // and a dive down through the glass, under the falling ones
    {f: T.fall - 2, pos: [1.0, 1.5, 9.5], look: [0.2, 0.3, 0], fov: 60, roll: 0.16},
    {f: T.fall + 14, pos: [0.88, -3.9, 5.9], look: [0.2, -1.4, -2.0], fov: 74, roll: -0.12},
    {f: T.name - 6, pos: [0.5, -7.8, 2.4], look: [0.2, -2.6, -5.0], fov: 76, roll: -0.2},
    {f: T.slam, pos: [0, -9.3, 2.2], look: [0, -9.35, -6], fov: 58, roll: 0},
    {f: T.slam + 19, pos: [0, -9.4, 1.5], look: [-0.1, -9.45, -6], fov: 56, roll: 0.03},
    {f: T.rule1 + 3, pos: [-1.52, -10.38, -7.2], look: [-1.52, -10.38, -14], fov: 62, roll: 0.2},
  ],
];

const kicks: Kick[] = [
  {f: T.touch, amp: 0.03, decay: 4},
  {f: T.bite + 1, amp: 0.16, decay: 5},
  {f: T.burst, amp: 0.06, decay: 4},
  {f: T.shout, amp: 0.1, decay: 4},
  {f: T.impact, amp: 0.012, decay: 5},
  {f: T.touch2, amp: 0.012, decay: 4},
  {f: T.snap + 3, amp: 0.025, decay: 5},
  {f: T.poke, amp: 0.05, decay: 5},
  {f: T.slam, amp: 0.22, decay: 5},
];

/** During the climb: whatever is a few units ahead of the lens. */
const cam3 = (f: number): V3 => {
  const c = flyAt(f, shots);
  const d = [0, 1, 2].map((i) => c.look[i] - c.pos[i]);
  const n = Math.hypot(...d);
  return [0, 1, 2].map((i) => c.pos[i] + (d[i] / n) * 7) as V3;
};

const focusAt = (f: number): V3 => {
  if (f < T.fomo) return f < T.bite + 6 ? [COIN_TIP.x + 0.3, COIN_TIP.y + 0.3, COIN_TIP.z + 0.3] : [0.5, 0, 1.2];
  if (f < T.drop) return [0, 0.5, 0.2];
  if (f < T.impact) {
    const d = dropAt(f);
    const t = ramp(f, T.drop, T.impact, ease.inOut);
    return [d[0] + (TIP[0] - d[0]) * t, d[1] + (TIP[1] - d[1]) * t * 0.4, d[2]];
  }
  if (f < T.two - 7) return TIP;
  if (f < INSIDE) return add(FLY, [0, 0.12, 0]);
  if (f < CHART_IN) return [0, 1.2, 0];
  if (f < T.poke) return cam3(f);
  if (f < T.count) return [0, 0.4, 0];
  if (f < T.fall) return [0, 0, 4];
  if (f < T.name) return [0, -2, -3];
  return [0, -9.4, -5.7];
};

const Studio = () => (
  <Environment resolution={256} frames={1}>
    <color attach="background" args={['#04070f']} />
    <Lightformer form="rect" intensity={5} color="#ffffff" position={[-3, 6, 4]} scale={[5, 2.5, 1]} />
    <Lightformer form="rect" intensity={7} color="#8cc4ff" position={[0, 3.4, -5]} scale={[9, 0.3, 1]} />
    <Lightformer form="rect" intensity={2.4} color="#cfe0ff" position={[5, 2, 3]} scale={[2.5, 4, 1]} />
    <Lightformer form="rect" intensity={9} color="#1677FF" position={[0, 0.25, -4]} scale={[12, 0.35, 1]} />
    <Lightformer form="rect" intensity={6} color="#2997FF" position={[-6, 1.5, -1]} rotation-y={Math.PI / 2} scale={[0.3, 6, 1]} />
  </Environment>
);

/** How much depth is sharp around the focus point, in world units. */
const depthAt = (f: number) => (f < T.fomo ? 2.2 : f < T.drop ? 3 : f < T.impact ? 0.9 : f < CHART_IN ? 0.55 : f < T.count ? 4 : 9);

export const World = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const assets = useAssets3D(async () => {
    await fontsReady();
    const font = await loadFont(staticFile('fonts/typeface/InterTight-800.json'));
    return {
      trap: makeTrapAssets(),
      symbol: await svgShapes(staticFile('episodes/dua-sentuhan/bitcoin-symbol.svg'), '#FFF'),
      num: {one: text3D(font, '1', {size: 1, depth: 0.22, bevel: 0.03}), two: text3D(font, '2', {size: 1, depth: 0.22, bevel: 0.03})},
      chart: makeChartAssets(
        font,
        textTexture('Tertinggi 20 hari', {family: fonts.heading, weight: 700, px: 120, color: '#FFFFFF'}),
        textTexture('$81.273', {family: fonts.heading, weight: 800, px: 160, color: colors.light}),
      ),
    };
  }, 'dua-sentuhan');
  if (!assets) return null;
  const maw = f < T.fomo;
  const glimpse = !maw && f < T.drop;
  const bog = maw || (f >= T.drop && f < CHART_IN);
  const cam = flyAt(f, shots, kicks);
  const oneIn = ramp(f, T.impact + 3, T.impact + 13, ease.out) * (1 - ramp(f, T.two - 14, T.two - 6, ease.in));
  const twoIn = ramp(f, T.touch2, T.touch2 + 7, ease.out);
  const hits = [T.touch, T.bite + 1, T.shout, T.impact, T.snap + 3, T.poke, T.slam];
  const chroma = hits.reduce((a, h) => (f >= h ? a + 0.012 * Math.exp(-(f - h) / 4) : a), 0) + (bog && !maw ? ramp(f, LAUNCH, CHART_IN, ease.in) * 0.03 : 0);
  // A flash carries the camera out of the trap and into the chart.
  const flash = f >= LAUNCH + 2 && f < CHART_IN + 8 ? (bog ? ramp(f, CHART_IN - 5, CHART_IN - 1, ease.in) : 1 - ramp(f, CHART_IN, CHART_IN + 6, ease.out)) : 0;
  const out = ramp(f, T.rule1 - 2, T.rule1 + 4, ease.in);
  return (
    <ThreeCanvas width={width} height={height} style={{position: 'absolute', inset: 0}} gl={{antialias: false, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true}} dpr={Math.min(1, window.devicePixelRatio)}>
      <FlyCamera shots={shots} kicks={kicks} />
      <color attach="background" args={[bog ? '#030a18' : '#040a1a']} />
      <fog attach="fog" args={bog ? ['#04102a', 4, 17] : ['#050f2a', 12, 58]} />
      <Studio />
      {maw ? <Maw assets={assets.trap} symbol={assets.symbol} cam={cam.pos} /> : glimpse ? <Glimpse assets={assets.chart} cam={cam.pos} /> : bog ? <Bog assets={assets.trap} cam={cam.pos} /> : <Chart assets={assets.chart} cam={cam.pos} />}
      {bog && !maw && oneIn > 0 && (
        <mesh geometry={assets.num.one} position={add(TIP, [0.02, 0.07 + 0.07 * oneIn, -0.3])} rotation={[0, 0.25 - 0.009 * (f - T.impact), 0]} scale={0.27 * oneIn}>
          <meshPhysicalMaterial color="#2997FF" emissive="#1677FF" emissiveIntensity={1.5} roughness={0.2} clearcoat={1} />
        </mesh>
      )}
      {bog && twoIn > 0 && f < INSIDE && (
        <mesh geometry={assets.num.two} position={add(FLY, [-0.02, 0.22 + 0.05 * twoIn, 0.14])} rotation={[0, 2.66 + 0.008 * (f - T.touch2), 0]} scale={0.18 * twoIn}>
          <meshPhysicalMaterial color="#19D69A" emissive="#12b07e" emissiveIntensity={1.3} roughness={0.2} clearcoat={1} />
        </mesh>
      )}
      <FlightPost shots={shots} kicks={kicks} focus={focusAt(f)} sharp={depthAt(f)} bokeh={f >= INSIDE && bog ? 0.4 : bog ? 3.2 : 1.8} bloom={0.75} bloomThreshold={0.72} chroma={chroma} flash={[0.3, 0.66, 1, Math.max(flash, out)]} shutter={0.7} />
    </ThreeCanvas>
  );
};
