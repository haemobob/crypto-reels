import {ThreeCanvas} from '@remotion/three';
import {staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import * as THREE from 'three';
import {fontsReady, useAssets3D} from '../../three/assets';
import type {V3} from '../../three/camera';
import {FlightPost, FlyCamera, flyAt, type FlyKey, type Kick} from '../../three/flight';
import {loadFont, svgShapes} from '../../three/kit';
import {ease} from '../../theme/motion';
import {AirEnv, below, Bolt, Clouds3D, GLOOM, Light, makeClouds, Rain, Sea, Sky} from './air';
import {Car, Person, SCREAM, type Pose} from './Cart';
import {Gate, makeProps, Platform, PLATFORM_Z, Rails, Ride, setDay, Suitcase} from './Props';
import {LEN, railAt, type Road, SEA, xOf} from './track';
import {T} from './timeline';

export const ramp = (f: number, a: number, b: number, e: (t: number) => number = (t) => t) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where the car is at every frame. */
const LOW = xOf(14);
const TOP = xOf(177);
const DEC = xOf(351);
/** Where the car hangs in the first frame, and in the last. */
const EDGE = 3.2;
export const carAt = (f: number): {road: Road; x: number} => {
  if (f < T.flip) return {road: 1, x: f < T.six + 4 ? mix(EDGE, LOW - 0.9, ramp(f, 0, T.six + 4)) : mix(LOW - 0.9, LOW + 0.1, ramp(f, T.six + 4, T.flip, ease.out))};
  if (f < T.why) return {road: 2, x: f < T.top + 4 ? mix(46, TOP - 0.5, ramp(f, T.flip, T.top + 4, (t) => 1 - (1 - t) ** 1.25)) : TOP - 0.5 + 1.1 * ramp(f, T.top + 4, T.why) + 2.4 * ramp(f, T.why - 16, T.why) ** 2};
  if (f < T.one) return {road: 2, x: mix(-96, -1.6, ramp(f, T.why, T.next + 6, (t) => 1 - (1 - t) ** 1.5))};
  if (f < T.two) return {road: 1, x: mix(19, xOf(328), ramp(f, T.one, T.two - 4))};
  if (f < T.three) return {road: 2, x: f < T.june + 4 ? mix(TOP - 8, TOP - 0.4, ramp(f, T.two, T.june + 4, ease.out)) : f < T.dec ? mix(TOP - 0.4, TOP + 1, ramp(f, T.june + 4, T.dec)) : mix(TOP + 1, DEC, ramp(f, T.dec, T.half + 14, ease.inOut))};
  if (f < T.turn) return {road: 3, x: mix(-2.6, 30, ramp(f, T.three + 4, T.turn) ** 1.35)};
  if (f < T.panic) return {road: 2, x: LEN + 1};
  if (f < T.greed) return {road: 1, x: LOW};
  if (f < T.wait) return {road: 2, x: TOP};
  if (f < T.payoff) return {road: 3, x: 40};
  return {road: 1, x: mix(-2.2, EDGE, ramp(f, T.payoff, T.end, ease.out))};
};

/** Rail position averaged over a stretch, so the camera glides where the car rattles. */
const glide = (road: Road, x: number, w: number): V3 => {
  const s: V3 = [0, 0, 0];
  for (let k = -4; k <= 4; k++) railAt(road, x + (k * w) / 4).forEach((v, i) => (s[i] += v / 9));
  return s;
};
type Cam = {back: number; up: number; side: number; ahead: number; aim?: number; fov?: number; roll?: number; soft?: number; /** Highest the camera may go (stay under the clouds). */ top?: number};
/** Keys every few frames for a camera that rides with the car. */
const chase = (a: number, b: number, at: (f: number, u: number) => Cam): FlyKey[] => {
  const keys: FlyKey[] = [];
  const n = Math.max(2, Math.round((b - a) / 4));
  for (let i = 0; i <= n; i++) {
    const f = a + ((b - 1 - a) * i) / n;
    const {road, x} = carAt(Math.min(b - 1, f));
    const c = at(f, i / n);
    const w = c.soft ?? 1.2;
    const p = glide(road, x - c.back, w);
    const q = glide(road, x + c.ahead, w * 0.7);
    keys.push({f, pos: [p[0], Math.min(c.top ?? 99, p[1] + c.up), p[2] + c.side], look: [q[0], q[1] + (c.aim ?? 0.5), q[2]], fov: c.fov ?? 60, roll: c.roll ?? 0});
  }
  return keys;
};
const WAITER: V3 = [-1.3, 0.07, PLATFORM_Z + 0.25];

export const shots: FlyKey[][] = [
  // 0. Over the edge with the car, through the tear, down to the sea; then round to the rider's face.
  chase(0, T.flip, (f, u) => {
    const d = ramp(f, 4, T.six, ease.inOut);
    const s = ramp(f, T.six - 4, T.mid + 8, ease.inOut);
    const c = ramp(f, T.mid - 6, T.flip + 6); // circling in on the rider's face
    return {back: mix(mix(4.1, 3.0, d), mix(1.1, -2.9, c), s), up: mix(mix(2.75, 2.5, d), mix(1.3, 0.75, c), s), side: mix(mix(0.75, -0.9, d), mix(-4.6, -2.7, c), s), ahead: mix(mix(4.6, 0.7, d), 0.1, s), aim: mix(mix(0.1, 1.5, d), 1.2, s), fov: mix(mix(60, 70, d), 56, s), roll: mix(0.05, -0.09, Math.sin(u * Math.PI)), soft: 0.5};
  }),
  // 1. Up road two to the June summit, then round to the front.
  chase(T.flip, T.why, (f) => {
    const d = ramp(f, T.flip, T.top, ease.inOut);
    const s = ramp(f, T.top - 6, T.both + 22, ease.inOut);
    const c = ramp(f, T.both - 4, T.why + 8, ease.inOut); // on round the nose of the car
    return {back: mix(mix(4.6, 3.8, d), mix(-3.4, -3.0, c), s), up: mix(mix(0.9, 1.6, d), mix(0.5, 1.9, c), s), side: mix(mix(-1.3, 1.0, d), mix(3.2, 1.9, c), s) + 2.4 * Math.sin(s * Math.PI), ahead: mix(2.6, 1.0, d) * (1 - s) ** 3, aim: mix(mix(1.9, 2.35, d), 1.55, s), fov: mix(mix(66, 60, d), 60, s), roll: mix(mix(0.1, -0.04, d), 0.05, s), soft: mix(2.2, 1.2, s)};
  }),
  // 2. Down the slope of 2026 to the platform, where the rail splits.
  chase(T.why, T.one, (f) => {
    const a = ramp(f, T.why, T.fell + 20, ease.inOut);
    const d = ramp(f, T.worse, T.next + 6, ease.inOut);
    return {back: mix(mix(-3.3, 4.2, a), 5.4, d), up: mix(mix(1.1, 2.0, a), 3.3, d), side: mix(mix(-3.0, 0.7, a), 0.1, d), ahead: mix(mix(-0.1, 3.0, a), 5.5, d), aim: mix(mix(1.15, 0.9, a), 1.25, d), fov: mix(58, 62, d), soft: 2};
  }),
  // 3. Under the clouds, looking back at the rider: 306 days.
  chase(T.one, T.two, (f, u) => ({back: mix(-3.3, -1.5, u), up: mix(0.75, 1.15, u), side: mix(-3.0, -3.9, u), ahead: 0.1, aim: 1.05, fov: 60, roll: 0.05 * Math.sin(u * 7), soft: 2.4, top: -1.7})),
  // 4. The summit from the front, then behind for the fall to December.
  chase(T.two, T.three, (f) => {
    const d = ramp(f, T.june + 8, T.half + 2, ease.inOut);
    return {back: mix(-3.2, 5.0, d), up: mix(0.75, 2.9, d), side: mix(2.9, 0.6, d) + 2.2 * Math.sin(d * Math.PI), ahead: 2.8 * d * d * d, aim: mix(1.45, 0.8, d), fov: mix(58, 68, d), roll: mix(0.04, -0.06, d), soft: 1.6};
  }),
  // 5. The platform: the car leaves, somebody doesn't.
  [
    {f: T.three, pos: [-5.6, 1.5, PLATFORM_Z + 0.9], look: [-1.0, 0.85, PLATFORM_Z - 0.3], fov: 56, roll: 0.03},
    {f: T.first, pos: [-4.5, 1.55, PLATFORM_Z + 0.75], look: [2.0, 1.25, 1.55], fov: 54, roll: -0.02},
    {f: T.never, pos: [-4.1, 1.35, PLATFORM_Z + 0.6], look: [3, 1.75, 1.95], fov: 52, roll: 0},
    {f: T.turn, pos: [-3.9, 1.05, PLATFORM_Z + 0.5], look: [3, 2.05, 2.15], fov: 50, roll: 0.02},
  ],
  // 6. Three ends, all above the clouds.
  [
    {f: T.turn, pos: [LEN - 14, 9.0, 4.5], look: [LEN + 2, 8.6, 1.5], fov: 66, roll: 0.07},
    {f: T.higher + 6, pos: [LEN - 20, 9.6, 1.0], look: [LEN + 2, 9.4, 0], fov: 65, roll: 0},
    {f: T.but, pos: [LEN - 21, 8.2, -2.5], look: [LEN + 2, 9.3, 0], fov: 64, roll: -0.03},
    {f: T.panic - 13, pos: [LEN - 18.5, 7.4, -4.5], look: [LEN + 2, 9.4, -1.2], fov: 62, roll: -0.05},
    {f: T.panic, pos: [LEN - 15, 1.0, -6.4], look: [LEN - 6, -4, -7], fov: 64, roll: -0.14},
  ],
  // 7–9. The three who got hurt.
  [
    {f: T.panic, pos: [LOW - 0.5, railAt(1, LOW)[1] + 0.95, railAt(1, LOW)[2] - 4.4], look: [LOW + 0.35, railAt(1, LOW)[1] + 1.75, railAt(1, LOW)[2] - 0.5], fov: 58, roll: 0.07},
    {f: T.greed, pos: [LOW + 0.5, railAt(1, LOW)[1] + 0.6, railAt(1, LOW)[2] - 4.5], look: [LOW + 0.35, railAt(1, LOW)[1] + 1.25, railAt(1, LOW)[2] - 0.7], fov: 54, roll: 0.02},
  ],
  [
    {f: T.greed, pos: [TOP + 3.2, railAt(2, TOP)[1] + 0.35, railAt(2, TOP)[2] - 2.0], look: [TOP - 0.1, railAt(2, TOP)[1] + 1.15, railAt(2, TOP)[2]], fov: 60, roll: -0.06},
    {f: T.wait, pos: [TOP + 2.4, railAt(2, TOP)[1] + 0.75, railAt(2, TOP)[2] - 1.9], look: [TOP - 0.1, railAt(2, TOP)[1] + 1.15, railAt(2, TOP)[2]], fov: 54, roll: 0.01},
  ],
  [
    {f: T.wait, pos: [WAITER[0] + 2.1, 0.95, PLATFORM_Z - 1.15], look: [WAITER[0], 1.35, WAITER[2]], fov: 58, roll: 0.05},
    {f: T.payoff, pos: [WAITER[0] + 1.6, 0.72, PLATFORM_Z - 0.95], look: [WAITER[0], 1.28, WAITER[2]], fov: 54, roll: 0},
  ],
  // 10. Back at the split, and on into the first frame.
  [
    {f: T.payoff, pos: [-7.5, 4.6, -1.5], look: [7, 2.2, 0], fov: 60, roll: -0.06},
    {f: T.plan, pos: [-6.0, 3.9, -0.2], look: [7, 1.9, -0.4], fov: 58, roll: 0},
    {f: T.last - 6, pos: [-5.3, 3.5, 0.1], look: [7, 1.85, -0.6], fov: 58, roll: 0.01},
    {f: T.last + 14, pos: [-3.3, 2.5, 0.9], look: [5.0, -0.2, -0.9], fov: 60, roll: 0.03},
    {f: T.end + 20, pos: glide(1, EDGE - 4.1, 0.5).map((v, i) => v + [0, 2.75, 0.75][i]) as V3, look: glide(1, EDGE + 4.6, 0.35).map((v, i) => v + [0, 0.1, 0][i]) as V3, fov: 60, roll: 0.05},
  ],
];

export const kicks: Kick[] = [
  {f: T.six + 4, amp: 0.13, decay: 5},
  {f: T.top + 4, amp: 0.05, decay: 5},
  {f: T.half, amp: 0.06, decay: 5},
  {f: T.panic + 4, amp: 0.05, decay: 5},
];
const WHITE: V3 = [0.9, 0.96, 1];
const BLUE: V3 = [0.25, 0.5, 1];
const DARK: V3 = [0.02, 0.04, 0.09];
const JOINS: Array<{f: number; c: V3; a: number; lead: number}> = [
  {f: T.flip, c: WHITE, a: 0.95, lead: 6},
  {f: T.why, c: WHITE, a: 0.75, lead: 4},
  {f: T.one, c: DARK, a: 0.95, lead: 5},
  {f: T.two, c: WHITE, a: 0.95, lead: 5},
  {f: T.three, c: BLUE, a: 0.6, lead: 4},
  {f: T.turn, c: WHITE, a: 0.8, lead: 4},
  {f: T.panic, c: DARK, a: 0.9, lead: 4},
  {f: T.greed, c: WHITE, a: 0.9, lead: 3},
  {f: T.wait, c: BLUE, a: 0.5, lead: 3},
  {f: T.payoff, c: WHITE, a: 0.6, lead: 3},
];
const STRIKES = [T.six + 2, T.six + 9, T.mid + 20, T.one + 14, T.days + 4, T.under + 10, T.panic + 3];
const strike = (f: number) => STRIKES.reduce((a, s) => (f >= s ? a + Math.exp(-(f - s) / 3.2) * (0.72 + 0.28 * Math.cos((f - s) * 2.4)) : a), 0);

/** Who rides, and how they feel about it. */
const riderAt = (f: number): Pose => {
  const j = Math.sin(f * 1.3) * 0.12;
  if (f < T.six + 8) return {...SCREAM, swing: [2.75 + j, 2.95 - j]};
  if (f < T.flip) return {swing: [1.4, 1.4], spread: [0.1, 0.1], lean: 0.25, head: [0.3, -0.4], mouth: 0.4, brow: -1};
  if (f < T.why) return {swing: [2.8 + j, 2.8 - j], spread: [0.5, 0.5], lean: -0.1, head: [-0.15, 0], mouth: 0.8, brow: 1};
  if (f < T.one) return {swing: [1.35, 1.35], spread: [0.05, 0.05], lean: 0.1, head: [0.1, 0.2 * Math.sin(f / 9)], mouth: 0.25, brow: -1};
  if (f < T.two) return {swing: [1.1, 1.1], spread: [0.05, 0.05], lean: 0.42, head: [0.35, 0], mouth: 0, brow: -1};
  if (f < T.dec) return {swing: [2.9 + j, 2.9 - j], spread: [0.45, 0.45], lean: -0.1, head: [-0.2, 0], mouth: 0.9, brow: 1};
  if (f < T.three) return {...SCREAM, swing: [2.5 + j, 2.9 - j]};
  return {swing: [2.9, 1.3], spread: [0.4, 0.1], head: [-0.1, 0], mouth: 0.5, brow: 1};
};

/** The camera at frame f, for 2D labels that stick to things in the world. */
export const camAt = (f: number) => flyAt(f, shots, kicks);

/** render-parts.ts renders the sound on its own, without drawing the 3D. */
export const World = () => (process.env.REMOTION_AUDIO_ONLY ? null : <Picture />);

const Picture = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const assets = useAssets3D(async () => {
    await fontsReady();
    const [font, symbol] = await Promise.all([loadFont(staticFile('fonts/typeface/InterTight-800.json')), svgShapes(staticFile('episodes/jpmorgan-bitcoin/bitcoin-symbol.svg'), '#FFF')]);
    return {symbol, props: makeProps(font), clouds: makeClouds()};
  }, 'tiga-jalan');
  if (!assets) return null;
  const {symbol, props, clouds} = assets;
  const cam = flyAt(f, shots, kicks);
  const under = below(cam.pos[1]);
  setDay(1 - under);
  const flash = strike(f) * (under > 0.02 ? 1 : 0.35);
  const car = carAt(f);
  const carP = railAt(car.road, car.x);
  const victims = f >= T.panic && f < T.payoff;
  const showPast = f >= T.why && f < T.one;
  const station = f < T.flip || (f >= T.next - 60 && f < T.one) || (f >= T.three && f < T.turn) || f >= T.wait;
  const gates = f >= T.payoff ? 1 - ramp(f, T.last - 7, T.last + 3, ease.in) : f < T.one ? ramp(f, T.next - 4, T.next + 8, ease.out) : 0;
  const join = JOINS.reduce((a, b) => (Math.abs(b.f - f) < Math.abs(a.f - f) ? b : a));
  const white = join.a * (f < join.f ? ramp(f, join.f - join.lead, join.f - 1, ease.in) : 1 - ramp(f, join.f, join.f + 7, ease.out));
  const fogC = new THREE.Color(0.5, 0.72, 1.12).lerp(GLOOM.clone().multiplyScalar(0.7 + flash), under);
  const focus: V3 = f >= T.turn && f < T.panic ? [LEN, 6, 0] : f >= T.three && f < T.turn ? WAITER : f >= T.wait && f < T.payoff ? [WAITER[0], 0.6, WAITER[2]] : f >= T.payoff ? [3, 0.5, 0] : [carP[0], carP[1] + 0.5, carP[2]];
  const wide = (f >= T.turn && f < T.panic) || (f >= T.next - 20 && f < T.one) || f >= T.payoff;
  // the one who panics leaves the car at the very bottom
  const jump = ramp(f, T.panic, T.greed + 6);
  const low = railAt(1, LOW);
  return (
    <ThreeCanvas shadows={{type: THREE.PCFSoftShadowMap}} width={width} height={height} style={{position: 'absolute', inset: 0}} gl={{antialias: false, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true}} dpr={Math.min(1, window.devicePixelRatio)}>
      <FlyCamera shots={shots} kicks={kicks} />
      <color attach="background" args={['#b9d8f6']} />
      <fog attach="fog" args={[fogC, mix(40, 7, under), mix(210, 72, under)]} />
      <Sky cam={cam.pos} under={under} flash={flash} />
      <AirEnv />
      <Light at={f >= T.turn && f < T.panic ? [LEN, 6, 0] : victims && f >= T.wait ? WAITER : carP} under={under} flash={flash} reach={wide ? 16 : 7} />
      <Clouds3D clouds={clouds} flash={flash} under={under} />
      <Sea flash={flash} />
      {([1, 2, 3] as const).map((r) => <Rails key={r} road={props.roads[r]} />)}
      {showPast || station || f < T.flip ? <Rails road={props.past} /> : null}
      {station && <Platform day={props.day} board={f >= T.wait && f < T.payoff} />}
      {gates > 0 && ([1, 2, 3] as const).map((r) => <Gate key={r} road={r} x={[0, 8.6, 9.4, 8.6][r]} digit={props.digits[r - 1]} pop={gates} hot={f >= T.payoff && f < T.plan ? Math.max(0, Math.sin((f - T.payoff) / 4 - r * 2.1)) : 0} />)}
      {!(f >= T.turn && f < T.panic) && !(f >= T.wait && f < T.payoff) && (
        <Ride road={car.road} x={car.x}><Car symbol={symbol} spin={car.x * 11} rider={f >= T.greed && f < T.wait ? {swing: [2.75, 2.75], spread: [0.55, 0.55], lean: -0.1, mouth: 0.9, brow: 1, shades: true} : riderAt(f)} empty={f >= T.panic && f < T.greed} jacket={f >= T.greed && f < T.wait ? '#f5b301' : undefined} /></Ride>
      )}
      {f >= T.turn && f < T.panic && ([1, 2, 3] as const).map((r) => <Ride key={r} road={r} x={LEN + 2}><group scale={2}><Car symbol={symbol} rider={{swing: [2.8, 2.8], spread: [0.5, 0.5], mouth: 0.5, brow: 1}} jacket={['#ff8a1f', '#f5b301', '#ff5a6a'][r - 1]} /></group></Ride>)}
      {f >= T.panic && f < T.greed && (
        <group position={[low[0] + 0.1 + 0.95 * jump, low[1] + 0.8 + 0.9 * jump - 2.1 * jump * jump, low[2] - 0.55 - 0.8 * jump]} rotation={[0.15 - 0.35 * jump, 1.15, -0.2]} scale={1.3}>
          <Person pose={{...SCREAM, swing: [2.5 + 0.4 * Math.sin(f), 2.8 - 0.4 * Math.sin(f)], spread: [0.75, 0.75], legs: [0.9, -0.5], knees: [0.9, 0.7]}} />
        </group>
      )}
      {station && (
        <>
          <Suitcase at={[WAITER[0] - 0.02, WAITER[1], WAITER[2]]} turn={f >= T.wait && f < T.payoff ? 0.9 : 0.15} />
          <group position={[WAITER[0], WAITER[1] + 0.44, WAITER[2]]} rotation={[0, f >= T.wait && f < T.payoff ? 0.45 : 0.1, 0]} scale={1.3}>
            <Person jacket="#ff5a6a" hair={f >= T.wait && f < T.payoff ? '#98a1b3' : undefined} pose={{beard: f >= T.wait && f < T.payoff ? 0.55 + 0.45 * ramp(f, T.wait, T.payoff - 8, ease.out) : 0, swing: [0.9, 0.9], spread: [-0.12, -0.12], lean: 0.2, head: f < T.turn ? [-0.25, 0] : [0.2, 0], mouth: 0, brow: -1, legs: [1.5, 1.5], knees: [1.5, 1.5]}} />
          </group>
        </>
      )}
      <Rain cam={cam.pos} amount={under} />
      <Bolt at={[LOW + 14, -7]} seed={3} power={f < T.flip ? strike(f) : 0} />
      <Bolt at={[car.x + 16, carP[2] + 6]} seed={8 + Math.floor(f / 40)} power={f >= T.one && f < T.two ? strike(f) : 0} />
      <Bolt at={[LOW + 9, -3.5]} seed={21} power={f >= T.panic && f < T.greed ? strike(f) : 0} />
      <FlightPost shots={shots} kicks={kicks} focus={focus} sharp={wide ? 40 : under > 0.5 ? 9 : 14} bokeh={1.5} bloom={0.5} bloomThreshold={0.9} flash={[...join.c, white]} shutter={0.6} grain={0.016} keep={(f < T.three || f >= T.payoff) && !(f >= T.turn) ? {at: [carP[0], carP[1] + 0.6, carP[2]], r: 1.15} : undefined} />
    </ThreeCanvas>
  );
};
export {SEA};
