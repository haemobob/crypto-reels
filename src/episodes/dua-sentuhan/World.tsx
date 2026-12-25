import {Environment, Lightformer} from '@react-three/drei';
import {ThreeCanvas} from '@remotion/three';
import {interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {fontsReady, textTexture, useAssets3D} from '../../three/assets';
import type {V3} from '../../three/camera';
import {FlightPost, FlyCamera, flyAt, type FlyKey, type Kick} from '../../three/flight';
import {loadFont, text3D} from '../../three/kit';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {Bog, dropAt, Hunt, huntFly, TIP} from './Bog';
import {Chart, makeChartAssets, xOf} from './Chart';
import {Bite, Choice, Dawn, dayAt, DEEP_X, ExitCost, floorAt, makeSecondAssets, PCT, pins, Release, WORST, xJ} from './Second';
import {makeTrapAssets} from './Trap';
import {T} from './timeline';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e: (t: number) => number = (t) => t) => interpolate(f, [a, b], [0, 1], {...clamp, easing: e});
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** The chart starts here; the camera has shot straight up out of the bog. */
const CHART_IN = T.chart;
const FLY1: V3 = huntFly(T.touch + 12).pos.toArray() as V3;

const between = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
export const shots: FlyKey[][] = [
  // 0. One shot, end-on to the open jaws: down with the fly, in on the first touch, back as it walks on, HAP, and in
  //    over the top to the fly behind bars.
  [
    {f: 0, pos: [1.35, 2.35, 4.5], look: [0.0, 1.3, 0], fov: 50, roll: 0.06},
    {f: T.touch, pos: [1.25, 1.75, 3.2], look: add(FLY1, [0.3, 0.42, 0.2]), fov: 50, roll: -0.03},
    {f: T.nope - 4, pos: add(FLY1, [1.0, 0.7, 2.1]), look: add(FLY1, [0.08, 0.2, 0.1]), fov: 42, roll: -0.12},
    {f: T.walk, pos: add(FLY1, [1.35, 0.95, 2.9]), look: add(FLY1, [0.3, 0.3, 0.25]), fov: 46, roll: 0.0},
    {f: T.bite - 3, pos: [0.85, 1.6, 4.1], look: [-0.05, 0.92, 0], fov: 48, roll: 0.05},
    {f: T.bite + 5, pos: [0.5, 1.6, 3.7], look: [0, 0.92, 0.2], fov: 48, roll: -0.04},
    {f: T.wait, pos: [0.2, 1.2, 2.5], look: [0, 0.8, 0.5], fov: 40, roll: -0.12},
  ],
  // 1. The plant itself, open and waiting: round it from the other side, then in with a raindrop onto one hair, a slow-motion arc, then straight up.
  [
    {f: T.wait, pos: [-1.55, 1.3, 3.9], look: [0.0, 0.98, 0], fov: 48, roll: -0.08},
    {f: T.drop, pos: [0.35, 1.75, 3.35], look: [0.35, 1.25, -0.1], fov: 48, roll: 0.04},
    {f: between(T.drop, T.impact, 0.6), pos: add(TIP, [0.5, 1.0, 1.7]), look: add(dropAt(between(T.drop, T.impact, 0.6)), [0, 0.2, 0]), fov: 46, roll: 0.05},
    {f: T.impact, pos: add(TIP, [0.32, 0.4, 1.05]), look: add(TIP, [0, 0.27, 0]), fov: 42, roll: -0.05},
    {f: between(T.impact, CHART_IN, 0.62), pos: add(TIP, [-0.5, 0.22, 1.0]), look: add(TIP, [0, 0.13, 0]), fov: 37, roll: -0.1},
    {f: CHART_IN - 9, pos: add(TIP, [-0.72, 0.3, 0.95]), look: add(TIP, [-0.02, 0.18, 0]), fov: 40, roll: -0.06, stop: true},
    {f: CHART_IN, pos: add(TIP, [-0.6, 3.2, 0.9]), look: add(TIP, [-0.4, 7, 0.2]), fov: 84, roll: -0.3},
  ],
  // 3. Out at the foot of the real August rally: up along the towers, through the glass, and down onto the poke.
  [
    {f: CHART_IN, pos: [xOf(16.0), -24.2, 3.0], look: [xOf(17.5), -15, 0], fov: 80, roll: -0.42},
    {f: between(CHART_IN, T.poke, 0.36), pos: [xOf(18.1), -12.6, 2.9], look: [xOf(19.5), -4.5, 0], fov: 74, roll: -0.2},
    {f: between(CHART_IN, T.poke, 0.66), pos: [xOf(21.8), -5.2, 3.3], look: [xOf(25.2), -1.9, 0], fov: 62, roll: 0.14},
    {f: between(CHART_IN, T.poke, 0.86), pos: [xOf(24.7), -1.6, 3.6], look: [xOf(25.9), -0.5, 0], fov: 54, roll: 0.1},
    {f: T.poke, pos: [0.35, 1.6, 3.75], look: [0, 0.42, 0], fov: 47, roll: 0.05},
    {f: T.shout, pos: [0.0, 1.55, 4.6], look: [0, 0.75, 0], fov: 48, roll: 0.0},
    {f: T.data + 2, pos: [-0.7, 1.45, 4.7], look: [0.05, 0.75, 0], fov: 47, roll: -0.05, stop: true},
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
  // 3. Out of the O into the last hours of a day: in over the glass to the tower, down to the line, HAP, and back and
  //    up until it is one of ten; then over the edge after the four that fall.
  [
    {f: T.rule1 + 4, pos: [3.0, 5.4, 17], look: [0, 2.4, 0], fov: 74, roll: -0.34},
    {f: T.rule1 + 20, pos: [-3.4, 2.5, 11.0], look: [0.1, 2.9, 0], fov: 56, roll: 0.1},
    {f: T.seven, pos: [-2.6, 1.8, 9.8], look: [0.25, 2.75, 0], fov: 50, roll: 0.03},
    {f: T.above - 6, pos: [-1.9, 1.0, 8.7], look: [0.2, 2.6, 0], fov: 50, roll: -0.02},
    {f: T.above + 8, pos: [-0.6, 0.5, 7.2], look: [0.1, 1.6, 0], fov: 50, roll: -0.05},
    {f: between(T.above, T.second, 0.55), pos: [1.5, 0.42, 6.3], look: [0, 1.35, 0], fov: 50, roll: -0.07},
    {f: T.second - 4, pos: [1.1, 1.6, 9.4], look: [0, 1.55, 0], fov: 50, roll: 0.03},
    {f: T.second + 8, pos: [0.6, 1.7, 9.5], look: [0, 1.5, 0], fov: 50, roll: -0.03},
    {f: T.belum - 4, pos: [-0.6, 1.6, 8.5], look: [0, 1.4, 0], fov: 48, roll: -0.09},
    {f: T.belum + 16, pos: [-2.6, 7.4, 13.8], look: [0, 2.7, -2.6], fov: 54, roll: 0.08},
    {f: T.drop4 - 4, pos: [1.6, 6.4, 12.9], look: [0, 2.7, -2.8], fov: 54, roll: -0.04},
    {f: T.drop4 + 20, pos: [2.6, 5.0, 11.4], look: [0.2, 3.0, -3.0], fov: 56, roll: -0.08},
    {f: T.rule2 - 6, pos: [1.2, 1.4, 4.6], look: [0.1, -2.4, -3.2], fov: 66, roll: -0.05},
    {f: T.rule2, pos: [0.4, -2.6, 0.6], look: [0, -9.5, -3.6], fov: 84, roll: 0.25},
  ],
  // 4. Down into the bog: round the shut trap with something in it; it opens, and in through the open jaws.
  [
    {f: T.rule2, pos: [2.9, 3.6, 4.6], look: [0.3, 1.4, 0], fov: 74, roll: 0.24},
    {f: T.rule2 + 14, pos: [1.5, 1.45, 3.7], look: [0, 0.82, 0.3], fov: 47, roll: 0.05},
    {f: T.reopen - 6, pos: [-0.35, 1.15, 3.3], look: [0, 0.8, 0.4], fov: 44, roll: -0.07},
    {f: T.reopen + 14, pos: [-0.7, 1.75, 3.9], look: [0.05, 0.95, 0.2], fov: 50, roll: -0.04},
    {f: T.exit - 6, pos: [-0.2, 1.9, 2.4], look: [0, 0.5, 0], fov: 58, roll: 0.05},
    {f: T.exit, pos: [0, 0.8, 0.5], look: [0, -0.6, -0.3], fov: 86, roll: 0.25},
  ],
  // 5. January 2026 along the closes, the first one under the line, KELUAR; then out through the glass beside it, down
  //    along the losses to the deepest, and up with the floor.
  [
    {f: T.exit, pos: [4.2, 4.6, 8.0], look: [xJ(11.2), 1.0, 0], fov: 74, roll: -0.3},
    {f: T.exit + 14, pos: [3.5, 2.1, 5.4], look: [xJ(11.6), 0.75, 0], fov: 57, roll: -0.09},
    {f: T.under - 14, pos: [2.7, 1.35, 4.8], look: [xJ(12.7), 0.5, 0], fov: 54, roll: 0.05},
    {f: T.under + 6, pos: [1.0, 0.85, 5.1], look: [-0.05, 0.05, 0], fov: 52, roll: 0.09},
    {f: T.leave + 2, pos: [0.3, 0.95, 5.9], look: [0, 0.75, 0], fov: 50, roll: 0.0},
    {f: T.cost - 6, pos: [-0.35, 0.85, 5.6], look: [0, 0.45, 0], fov: 52, roll: -0.05},
    {f: T.cost + 6, pos: [-1.6, -0.75, 9.6], look: [-0.3, -1.3, -2], fov: 62, roll: -0.12},
    {f: T.more + 6, pos: [-3.4, -0.95, 14.2], look: [0, -1.35, -3], fov: 58, roll: 0.05},
    {f: T.worst - 20, pos: [1.2, -1.4, 13.0], look: [2.4, -3.2, -2], fov: 58, roll: 0.05},
    {f: T.worst + 6, pos: [DEEP_X + 1.4, WORST.hold * PCT + 4.6, 12.2], look: [DEEP_X, WORST.hold * PCT + 1.7, 1.5], fov: 54, roll: -0.1},
    {f: T.half - 8, pos: [DEEP_X - 0.9, WORST.hold * PCT + 4.0, 11.6], look: [DEEP_X, WORST.hold * PCT + 1.6, 1.5], fov: 54, roll: 0.05},
    {f: T.half + 9, pos: [DEEP_X - 1.2, WORST.rule * PCT + 4.0, 12.0], look: [DEEP_X, WORST.rule * PCT + 1.6, 1.5], fov: 56, roll: -0.04},
    {f: T.question - 7, pos: [DEEP_X - 1.5, WORST.rule * PCT + 4.4, 11.4], look: [DEEP_X - 0.2, WORST.rule * PCT + 1.9, 1.5], fov: 56, roll: 0.02},
    {f: T.question, pos: [1.6, -0.4, 8.4], look: [1.2, 3.8, 0], fov: 74, roll: 0.22},
  ],
  // 6. Back up on the line: one day that only poked through, one that closed above.
  [
    {f: T.question, pos: [-4.0, -5.6, 2.6], look: [-3.4, -0.6, -2.6], fov: 78, roll: 0.24},
    {f: between(T.question, T.pierce, 0.5), pos: [-2.9, -2.1, 3.3], look: [-1.8, -0.2, -0.8], fov: 64, roll: 0.12},
    {f: T.pierce + 2, pos: [-0.5, 0.75, 4.2], look: [-1.4, 0.3, 0], fov: 52, roll: -0.08},
    {f: between(T.pierce, T.first, 0.5), pos: [0.1, 1.35, 4.5], look: [-1.5, 0.15, -0.4], fov: 50, roll: 0.05},
    {f: T.first - 2, pos: [-0.7, 1.45, 6.4], look: [-1.0, 0.2, 0], fov: 50, roll: -0.03},
    {f: T.close2 - 6, pos: [-0.3, 1.7, 9.9], look: [-0.05, 0.62, 0], fov: 50, roll: 0.02},
    {f: T.plant, pos: [0.7, 1.75, 9.7], look: [0.0, 0.62, 0], fov: 50, roll: 0.03},
  ],
  // 7. The plant, as in the first frame; then down between its jaws, and they shut on the lens.
  [
    {f: T.plant, pos: [1.35, 2.35, 4.5], look: [0.0, 1.1, 0], fov: 50, roll: 0.06},
    {f: T.plant + 12, pos: [0.9, 2.1, 3.4], look: [0, 0.9, 0], fov: 50, roll: 0.02},
    {f: T.snap + 2, pos: [0.04, 0.95, 1.25], look: [0, 0.75, -0.6], fov: 78, roll: -0.05},
    {f: T.snap + 12, pos: [0.0, 0.62, 0.7], look: [0, 0.78, -0.8], fov: 88, roll: 0.03},
    {f: T.end + 18, pos: [0.0, 0.6, 0.62], look: [0, 0.78, -0.8], fov: 88, roll: 0.06},
  ],
];

const kicks: Kick[] = [
  {f: T.touch, amp: 0.02, decay: 4},
  {f: T.bite + 2, amp: 0.15, decay: 5},
  {f: T.impact, amp: 0.012, decay: 5},
  {f: T.poke, amp: 0.05, decay: 5},
  {f: T.shout, amp: 0.1, decay: 4},
  {f: T.slam, amp: 0.22, decay: 5},
  {f: T.seven, amp: 0.05, decay: 4},
  {f: T.second + 2, amp: 0.2, decay: 5},
  {f: T.drop4 + 2, amp: 0.08, decay: 8},
  {f: T.under + 6, amp: 0.06, decay: 5},
  {f: T.leave, amp: 0.12, decay: 4},
  {f: T.worst + 6, amp: 0.1, decay: 5},
  {f: T.half + 2, amp: 0.1, decay: 5},
  {f: T.pierce + 2, amp: 0.07, decay: 5},
  {f: T.first, amp: 0.06, decay: 4},
  {f: T.close2 + 2, amp: 0.09, decay: 4},
  {f: T.snap + 7, amp: 0.08, decay: 6},
];

/** Cuts between worlds that are flown through. What covers the join is what the camera flies into: the sky, the O, the
 *  dark under the glass, the red of the open jaws, the glass from below. */
const JOINS: Array<{f: number; c: V3; a: number; lead: number}> = [
  {f: CHART_IN, c: [0.3, 0.66, 1], a: 0.7, lead: 8},
  {f: T.rule1 + 4, c: [0.3, 0.66, 1], a: 0.7, lead: 6},
  {f: T.rule2, c: [0.004, 0.02, 0.05], a: 0.95, lead: 6},
  {f: T.exit, c: [0.75, 0.05, 0.12], a: 0.85, lead: 5},
  {f: T.question, c: [0.3, 0.66, 1], a: 0.6, lead: 5},
];

/** During the climb: whatever is a few units ahead of the lens. */
const cam3 = (f: number): V3 => {
  const c = flyAt(f, shots);
  const d = [0, 1, 2].map((i) => c.look[i] - c.pos[i]);
  const n = Math.hypot(...d);
  return [0, 1, 2].map((i) => c.pos[i] + (d[i] / n) * 7) as V3;
};

const focusAt = (f: number): V3 => {
  if (f < T.wait) return f < T.bite ? (huntFly(f).pos.toArray() as V3) : [0, 0.68, 0.8];
  if (f < T.drop) return [0.1, 0.7, 0.3];
  if (f < T.impact) {
    const d = dropAt(f);
    const t = ramp(f, T.drop, T.impact, ease.inOut);
    return [d[0] + (TIP[0] - d[0]) * t, d[1] + (TIP[1] - d[1]) * t * 0.4, d[2]];
  }
  if (f < CHART_IN) return TIP;
  if (f < T.poke) return cam3(f);
  if (f < T.count) return [0, 0.4, 0];
  if (f < T.fall) return [0, 0, 4];
  if (f < T.name) return [0, -2, -3];
  if (f < T.rule1 + 4) return [0, -9.4, -5.7];
  if (f < T.belum) return [0, 1.2, 1.2];
  if (f < T.rule2) return [pins[4].x, 1, pins[4].z];
  if (f < T.exit) return [0, 0.8, 0.6];
  if (f < T.cost) return cam3(f);
  if (f < T.worst - 14) return [0, -1.5, 0];
  if (f < T.question) return [DEEP_X, floorAt(f) * PCT + 0.8, 2.2];
  if (f < T.plant) return [0, 1, 0];
  return f < T.snap ? [0, 0.7, 0.4] : cam3(f);
};

export const Studio = () => (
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
const depthAt = (f: number) => (f < T.drop ? 1.6 : f < T.impact ? 0.9 : f < CHART_IN ? 0.55 : f < T.count ? 4 : f < T.rule1 + 4 ? 9 : f < T.belum ? 5 : f < T.rule2 ? 12 : f < T.exit ? 1.6 : f < T.question ? 8 : f < T.plant ? 7 : 2.4);

/** Fog and ground colour per world: night bog, chart, morning, under the glass. */
const airAt = (f: number): {bog: boolean; bg: string; fog: [string, number, number]} => {
  const bog = f < CHART_IN || (f >= T.rule2 && f < T.exit) || f >= T.plant;
  if (bog) return {bog, bg: '#030a18', fog: ['#07263c', 4, 15]};
  const day = dayAt(f);
  if (day > 0) return {bog, bg: '#040a1a', fog: ['#' + new THREE.Color('#050f2a').lerp(new THREE.Color('#8a4a3c'), day * 0.8).getHexString(), 14, 70]};
  if (f >= T.cost - 4 && f < T.question) return {bog, bg: '#040a1a', fog: ['#0a0c26', 9, 34]};
  return {bog, bg: '#040a1a', fog: ['#050f2a', 12, 58]};
};

/** render-parts.ts renders the sound on its own, without drawing the 3D. */
export const World = () => (process.env.REMOTION_AUDIO_ONLY ? null : <Picture />);

const Picture = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const assets = useAssets3D(async () => {
    await fontsReady();
    const font = await loadFont(staticFile('fonts/typeface/InterTight-800.json'));
    return {
      trap: makeTrapAssets(),
      one: text3D(font, '1', {size: 1, depth: 0.22, bevel: 0.03}),
      second: makeSecondAssets(font),
      chart: makeChartAssets(
        font,
        textTexture('Tertinggi 20 hari', {family: fonts.heading, weight: 700, px: 120, color: '#FFFFFF'}),
        textTexture('$81.273', {family: fonts.heading, weight: 800, px: 160, color: colors.light}),
      ),
    };
  }, 'dua-sentuhan');
  if (!assets) return null;
  const hunt = f < T.wait;
  const {bog, bg, fog} = airAt(f);
  const cam = flyAt(f, shots, kicks);
  const oneIn = ramp(f, T.impact + 3, T.impact + 13, ease.out);
  const hits = [T.touch, T.bite + 2, T.impact, T.poke, T.shout, T.slam, T.second + 2, T.drop4 + 2, T.leave, T.worst + 6, T.half + 2, T.close2 + 2];
  const chroma = hits.reduce((a, h) => (f >= h ? a + 0.012 * Math.exp(-(f - h) / 4) : a), 0);
  // A flash of sky carries the camera from one world into the next.
  const join = JOINS.reduce((a, b) => (Math.abs(b.f - f) < Math.abs(a.f - f) ? b : a));
  const flash = join.a * (f < join.f ? ramp(f, join.f - join.lead, join.f - 1, ease.in) : 1 - ramp(f, join.f, join.f + 6, ease.out));
  return (
    <ThreeCanvas width={width} height={height} style={{position: 'absolute', inset: 0}} gl={{antialias: false, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true}} dpr={Math.min(1, window.devicePixelRatio)}>
      <FlyCamera shots={shots} kicks={kicks} />
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={fog} />
      <Studio />
      {hunt ? (
        <Hunt assets={assets.trap} cam={cam.pos} />
      ) : f < CHART_IN ? (
        <Bog assets={assets.trap} cam={cam.pos} />
      ) : f < T.rule1 + 4 ? (
        <Chart assets={assets.chart} cam={cam.pos} />
      ) : f < T.rule2 ? (
        <Dawn assets={assets.second} trap={assets.trap} cam={cam.pos} />
      ) : f < T.exit ? (
        <Release trap={assets.trap} cam={cam.pos} />
      ) : f < T.question ? (
        <ExitCost assets={assets.second} cam={cam.pos} />
      ) : f < T.plant ? (
        <Choice assets={assets.second} cam={cam.pos} />
      ) : (
        <Bite trap={assets.trap} cam={cam.pos} />
      )}
      {f < CHART_IN && !hunt && oneIn > 0 && (
        <mesh geometry={assets.one} position={add(TIP, [0.02, 0.07 + 0.07 * oneIn, -0.3])} rotation={[0, 0.25 - 0.009 * (f - T.impact), 0]} scale={0.27 * oneIn}>
          <meshPhysicalMaterial color="#2997FF" emissive="#1677FF" emissiveIntensity={1.5} roughness={0.2} clearcoat={1} />
        </mesh>
      )}
      <FlightPost shots={shots} kicks={kicks} focus={focusAt(f)} sharp={depthAt(f)} bokeh={bog ? 3 : 1.8} bloom={0.75} bloomThreshold={0.72} chroma={chroma} flash={[...join.c, flash]} dark={ramp(f, T.snap + 12, T.end + 8, ease.in)} shutter={0.7} />
    </ThreeCanvas>
  );
};
