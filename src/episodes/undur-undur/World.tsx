import {ThreeCanvas} from '@remotion/three';
import {staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {fontsReady, useAssets3D} from '../../three/assets';
import type {V3} from '../../three/camera';
import {FlightPost, FlyCamera, flyAt, type FlyKey, type Kick} from '../../three/flight';
import {loadFont} from '../../three/kit';
import {ease} from '../../theme/motion';
import {crest, Dune, EAT, LINE_Y, LOW_X, LOW_Y, makeDuneAssets, onCrest, TOP} from './Dune';
import {antSpot, Below, Cut, Days, HAZE, Hunt, Month, ramp} from './Pit';
import {DEPTH, R10, R2, R50} from './sand';
import {T} from './timeline';

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const between = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
const VAL: V3 = [LOW_X, LOW_Y, onCrest(LOW_X)[2]];

export const shots: FlyKey[][] = [
  // 0. Over the ant's shoulder, down after it, into the jaws.
  [
    {f: 0, pos: [0.62, 1.58, 3.9], look: [-0.06, -0.12, 1.5], fov: 50, roll: 0.05},
    {f: between(0, T.slip, 0.55), pos: [0.1, 1.75, 3.7], look: [0.0, -0.45, 1.35], fov: 50, roll: -0.04},
    {f: T.step - 4, pos: [-0.8, 1.25, 3.15], look: [0.24, -0.15, 1.8], fov: 52, roll: -0.09},
    {f: T.slide, pos: [-0.55, 1.0, 2.85], look: add(antSpot(T.slide), [0.16, 0, -0.1]), fov: 58, roll: 0.02},
    {f: T.eat - 5, pos: [0.3, 0.45, 1.85], look: [0, -1.05, 0.25], fov: 58, roll: 0.14},
    {f: T.eat + 4, pos: [0.42, 0.12, 1.55], look: [0, -1.2, 0.02], fov: 48, roll: 0.05},
    {f: T.pit, pos: [0.0, -0.75, 0.85], look: [0, -1.6, -0.05], fov: 66, roll: -0.18},
  ],
  // 1. Out through the wall: the pit cut open. In on the animal, then along the slope.
  [
    {f: T.pit, pos: [0.25, -1.5, 2.4], look: [0, -1.55, 0], fov: 62, roll: -0.2},
    {f: T.name + 4, pos: [1.2, -0.9, 5.4], look: [0, -1.3, 0], fov: 48, roll: 0.05},
    {f: T.edge - 4, pos: [-1.0, 0.0, 6.2], look: [-0.15, -0.85, 0], fov: 48, roll: 0.03},
    {f: T.done, pos: [-1.7, 0.25, 4.6], look: [-0.55, -0.45, 0], fov: 50, roll: -0.09},
    // the wide, gentle bowl of 2x, and in as the wall rises
    {f: T.rule + 8, pos: [-3.1, 2.0, 12.9], look: [-2.6, 0.4, 0], fov: 50, roll: -0.03},
    {f: T.sum + 6, pos: [-2.1, 1.9, 12.5], look: [-2.6, 0.4, 0], fov: 50, roll: 0.03},
    {f: T.sum + 24, pos: [-2.4, 1.4, 8.6], look: [-1.75, 0.15, 0], fov: 50, roll: -0.03},
    {f: T.fifty + 14, pos: [-0.2, 0.9, 6.2], look: [-1.12, -0.15, 0], fov: 53, roll: 0.05},
    {f: T.two, pos: [-1.0, 0.7, 5.8], look: [-1.25, -0.2, 0], fov: 54, roll: 0.0},
    {f: T.gone + 2, pos: [0.3, 0.1, 5.0], look: [-0.2, -0.2, 0], fov: 50, roll: -0.06},
    {f: T.data, pos: [0.3, 1.6, 3.4], look: [0, 2.4, -2], fov: 74, roll: -0.25},
  ],
  // 2. Over the pit: every day a stone; then down with the red ones.
  [
    {f: T.data, pos: [2.0, 2.2, 7.8], look: [0, 0.6, 0], fov: 72, roll: 0.3},
    {f: T.count - 4, pos: [-3.2, 5.6, 10.4], look: [0, 1.4, 0], fov: 52, roll: -0.08},
    {f: T.four - 4, pos: [0.6, 6.4, 10.2], look: [0, 1.5, 0], fov: 52, roll: 0.04},
    {f: T.four + 22, pos: [3.2, 5.2, 8.6], look: [0, 1.5, 0], fov: 55, roll: 0.06},
    {f: T.rehook - 6, pos: [1.2, 3.4, 5.6], look: [0, 1.15, 0], fov: 57, roll: -0.05},
    {f: T.rehook, pos: [0.7, 1.3, 2.2], look: [0, -1.4, -0.3], fov: 76, roll: -0.25},
  ],
  // 3. The dune of 6 February: the ant and the summit it is betting on; the hole in front of it; down; up; and back.
  [
    {f: T.rehook, pos: [-3.4, 2.4, 4.4], look: [1.5, 1.6, 0], fov: 72, roll: 0.25},
    {f: T.rehook + 11, pos: [-2.9, 1.1, 0.95], look: [1.6, 0.85, -0.15], fov: 56, roll: 0.05},
    {f: T.right + 8, pos: [-2.95, 1.0, 0.62], look: [7.3, 1.7, 0.1], fov: 51, roll: -0.03},
    {f: T.feb - 2, pos: [0.7, 1.5, 7.0], look: [1.4, -0.1, 0], fov: 57, roll: -0.05},
    {f: T.plunge - 6, pos: [1.3, 1.3, 6.5], look: [1.4, -0.15, 0], fov: 57, roll: 0.03},
    {f: EAT, pos: [1.9, 0.6, 4.6], look: add(VAL, [-0.35, 1.6, 0]), fov: 54, roll: 0.09},
    {f: EAT + 18, pos: [2.6, 0.75, 4.7], look: add(VAL, [0, 1.65, 0]), fov: 54, roll: -0.05},
    {f: T.close - 6, pos: [3.8, 1.2, 5.6], look: [5.4, 0.7, 0], fov: 56, roll: -0.1},
    {f: between(T.close, T.up, 0.7), pos: [11.0, 5.6, 7.5], look: [15.5, 4.2, 0], fov: 64, roll: -0.14},
    {f: T.up + 10, pos: [17.2, 8.2, 9.2], look: [TOP[0] - 0.4, TOP[1] + 0.4, 0], fov: 50, roll: 0.04},
    {f: T.back - 4, pos: [16.4, 8.7, 9.8], look: [TOP[0] - 1.9, TOP[1] + 0.4, 0], fov: 50, roll: 0.0},
    {f: T.back + 19, pos: [4.6, 1.5, 6.4], look: [LOW_X + 0.3, 0.45, 0], fov: 57, roll: 0.07, stop: true},
    {f: T.ten - 5, pos: [3.3, 0.7, 4.4], look: add(VAL, [0, 1.75, 0]), fov: 54, roll: -0.04},
    {f: T.ten, pos: [3.4, 0.0, 2.2], look: add(VAL, [0, 0.0, 0]), fov: 74, roll: -0.2},
  ],
  // 4. The gentler pit, round it while the sun races.
  [
    {f: T.ten, pos: [1.0, 1.0, 3.6], look: [0, -0.8, 0], fov: 74, roll: 0.24},
    {f: T.gentle, pos: [4.2, 4.2, 8.0], look: [0, 1.5, 0], fov: 55, roll: 0.06},
    {f: T.month + 6, pos: [1.6, 5.4, 9.0], look: [0, 1.55, 0], fov: 54, roll: -0.04},
    {f: T.half + 6, pos: [-3.4, 5.0, 8.2], look: [0, 1.5, 0], fov: 54, roll: -0.06},
    {f: T.payoff - 6, pos: [-2.9, 3.4, 6.2], look: [0, 0.95, 0], fov: 58, roll: 0.05},
    {f: T.payoff, pos: [-1.2, 0.6, 2.0], look: [0, -1.5, 0], fov: 76, roll: 0.25},
  ],
  // 5. From under the jaws, up at the ant on the rim; then up beside it, as in the first frame.
  [
    {f: T.payoff, pos: [0.1, -1.05, -1.0], look: [0, -1.0, 0.6], fov: 84, roll: -0.25},
    {f: T.divide, pos: [0.06, -1.0, -1.28], look: [0.02, 0.05, 1.5], fov: 66, roll: -0.05},
    {f: T.jaws + 4, pos: [-0.07, -1.02, -1.18], look: [0.0, 0.0, 1.5], fov: 64, roll: 0.05},
    {f: T.again - 2, pos: [-0.04, -0.75, 0.3], look: [0.0, 0.2, 1.8], fov: 70, roll: 0.1},
    {f: T.again + 18, pos: [1.1, 1.65, 4.2], look: [-0.05, 0.0, 1.9], fov: 54, roll: 0.08},
    {f: T.end + 18, pos: [0.62, 1.58, 3.9], look: [-0.06, -0.12, 1.5], fov: 50, roll: 0.05},
  ],
];

export const kicks: Kick[] = [
  {f: T.slide, amp: 0.02, decay: 8},
  {f: T.eat, amp: 0.09, decay: 5},
  {f: T.gone, amp: 0.12, decay: 5},
  {f: T.four, amp: 0.06, decay: 9},
  {f: EAT, amp: 0.13, decay: 5},
  {f: T.up + 4, amp: 0.1, decay: 5},
  {f: T.first + 2, amp: 0.07, decay: 5},
  {f: T.jaws + 3, amp: 0.025, decay: 5},
];

/** Cuts between places, covered by what the camera flies into: sand, sky, the dark at the bottom of a pit. */
const SAND: V3 = [0.78, 0.45, 0.2];
const BLUE: V3 = [0.2, 0.45, 1];
const JOINS: Array<{f: number; c: V3; a: number; lead: number}> = [
  {f: T.pit, c: SAND, a: 0.95, lead: 6},
  {f: T.rule, c: SAND, a: 0.92, lead: 4},
  {f: T.data, c: BLUE, a: 0.6, lead: 5},
  {f: T.rehook, c: [0.8, 0.05, 0.08], a: 0.8, lead: 5},
  {f: T.ten, c: SAND, a: 0.9, lead: 5},
  {f: T.payoff, c: [0.05, 0.02, 0.01], a: 0.9, lead: 5},
];

const focusAt = (f: number): V3 => {
  if (f < T.eat) return antSpot(f);
  if (f < T.pit) return [0, -1.3, 0.1];
  if (f < T.data) return f < T.rule ? [0, -1.1, 0.2] : [-1.2, -0.4, 0.1];
  if (f < T.rehook) return [0, -0.2, 2];
  if (f < T.rehook + 12) return [0, 0.2, 0.2];
  if (f < T.feb - 6) return [3, 0.6, 0.1];
  if (f < T.close) return [1.2, -0.4, 0.3];
  if (f < T.back + 10) return [TOP[0] - 1, TOP[1], 0];
  if (f < T.ten) return VAL;
  if (f < T.payoff) return [0, -0.2, R10 * 0.6];
  return [0, 0.0, R50 + 0.1];
};
const depthAt = (f: number) => (f < T.pit ? 1.1 : f < T.data ? 5 : f < T.rehook ? 6 : f < T.rehook + 12 ? 4 : f < T.feb - 6 ? 26 : f < T.ten ? 9 : f < T.payoff ? 6 : f < T.again ? 2.4 : 1.4);

/** render-parts.ts renders the sound on its own, without drawing the 3D. */
export const World = () => (process.env.REMOTION_AUDIO_ONLY ? null : <Picture />);

const Picture = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const assets = useAssets3D(async () => {
    await fontsReady();
    return makeDuneAssets(await loadFont(staticFile('fonts/typeface/InterTight-800.json')));
  }, 'undur-undur');
  if (!assets) return null;
  const cam = flyAt(f, shots, kicks);
  const chroma = [T.eat, T.gone, EAT, T.up + 4].reduce((a, h) => (f >= h ? a + 0.012 * Math.exp(-(f - h) / 4) : a), 0);
  const join = JOINS.reduce((a, b) => (Math.abs(b.f - f) < Math.abs(a.f - f) ? b : a));
  const flash = join.a * (f < join.f ? ramp(f, join.f - join.lead, join.f - 1, ease.in) : 1 - ramp(f, join.f, join.f + 6, ease.out));
  return (
    <ThreeCanvas shadows={{type: THREE.PCFSoftShadowMap}} width={width} height={height} style={{position: 'absolute', inset: 0}} gl={{antialias: false, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true}} dpr={Math.min(1, window.devicePixelRatio)}>
      <FlyCamera shots={shots} kicks={kicks} />
      <color attach="background" args={[HAZE]} />
      <fog attach="fog" args={f >= T.rehook && f < T.ten ? [HAZE, 20, 105] : [HAZE, 14, 62]} />
      {f < T.pit ? <Hunt cam={cam.pos} /> : f < T.data ? <Cut cam={cam.pos} /> : f < T.rehook ? <Days cam={cam.pos} /> : f < T.ten ? <Dune assets={assets} cam={cam.pos} /> : f < T.payoff ? <Month cam={cam.pos} /> : <Below cam={cam.pos} />}
      <FlightPost shots={shots} kicks={kicks} focus={focusAt(f)} sharp={depthAt(f)} bokeh={f < T.pit || f >= T.payoff ? 2.6 : 1.5} bloom={0.55} bloomThreshold={0.85} chroma={chroma} flash={[...join.c, flash]} shutter={0.7} />
    </ThreeCanvas>
  );
};
export {crest, DEPTH, LINE_Y, R2};
