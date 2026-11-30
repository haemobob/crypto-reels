/**
 * btc-ath-kecewa, the bright low-poly valley (user, 29 Nov 2026). One world; the Bitcoin ball bounces up a staircase
 * of cliffs (real cycle lows), each bounce = that cycle's doublings (height is log2(price)); trails and labels are
 * colour-coded per cycle; the far ridge is the real BTC weekly chart; a crowd waits under the $1 JUTA peak.
 */
import {ThreeCanvas} from '@remotion/three';
import {useMemo, type ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import captionsJson from '../../../episodes/btc-ath-kecewa/captions.json';
import type {Captions} from '../../lib/types';
import {fontsReady, textTexture, toTexture, useAssets3D, type TextTexture} from '../../three/assets';
import {KeyedCamera, type CamKey, type V3} from '../../three/camera';
import {Label3D} from '../../three/Label3D';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {Ball, bounceCurve, HALVINGS, LOWS, ONE_M, TOPS, Trail, X, Y} from './Bounce';
import data from './data.json';
import {Sound} from './Sound';
import {Cliff, Clouds, CYCLE, Folk, Grove, Meadow, Peak, Pennant, Ridge, SKY} from './Valley';
import {numeralize} from '../../lib/numerals';

const cap = captionsJson as Captions;
const FPS = 30;
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const W = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`btc-ath-kecewa: word "${t}" #${n} not in captions`);
  return Math.round(hits[n].start * FPS);
};
const Cu = (k: string) => Math.round(cap.cues[k] * FPS);

export const T = {
  juta0: W('juta'), polanya0: W('polanya'), siklus0: W('siklus'), kecil: W('kecil'),
  cycles: Cu('cycles'), hitung0: W('hitung'), siklus1: W('siklus', 1), sembilan0: W('sembilan'), dua1: W('dua', 1), tujuh0: W('tujuh'), dua2: W('dua', 2), setengah: W('setengah'), dua3: W('dua', 3), tiga0: W('tiga'),
  rule: Cu('rule'), tujuh1: W('tujuh', 1), sisa: W('sisa'),
  math: Cu('math'), mulai: W('mulai'), ratarata: W('ratarata'), sekali: W('sekali'), lagi: W('lagi'),
  timing: Cu('timing'), halving0: W('halving'), april: W('april'), jendela: W('jendela'), puncaknya: W('puncaknya'),
  payoff: Cu('payoff'), juta1: W('juta', 1), dobelnya: W('dobelnya'), terakhir: W('terakhir'), pola: W('pola'), ekspektasi: W('ekspektasi'),
  end: Math.round(cap.durationSec * FPS),
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.inOut) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clamp, easing: e}));
const ORANGE = '#F7931A';
const GOLD = '#E0A100';
const RED = '#E0473C';

// ---------------------------------------------------------------------------------------------------------------
// Camera

const view = (f: number, look: V3, dist: number, fov: number, side = 0.1, lift = 0.04): CamKey => ({f, look, fov, pos: [look[0] + dist * side, look[1] + dist * lift, look[2] + dist]});
const HOOK_A: CamKey = {f: 0, pos: [X(2027.2), 1.6, 15.5], look: [X(2031.9), 3.0, 0.5], fov: 58};
const mid = (i: number) => (Y(LOWS[i][1]) + Y(TOPS[i][1])) / 2 + 0.6;
const KEYS: CamKey[] = [
  HOOK_A,
  {...HOOK_A, f: T.polanya0 - 1, fov: 42},
  view(T.polanya0, [X(2019.5), 6.6, 0], 50, 31, 0.12),
  view(T.hitung0 - 4, [X(2019.0), 6.4, 0], 48, 31, 0.12),
  // Cycles: a quick move onto each bounce on its year word (sharp onset), then a slow linear drift while it plays.
  {...view(T.siklus1 - 18, [X(2018.5), 6.3, 0], 45, 31, 0.12), ease: 'linear'},
  {...view(T.siklus1 - 4, [X(2013.0), mid(0), 0], 32, 30), ease: 'out'},
  {...view(T.dua1 - 12, [X(2013.6), mid(0), 0], 30.5, 30), ease: 'linear'},
  {...view(T.dua1 + 2, [X(2016.9), mid(1), 0], 30, 30), ease: 'out'},
  {...view(T.dua2 - 12, [X(2017.4), mid(1), 0], 28.8, 30), ease: 'linear'},
  {...view(T.dua2 + 2, [X(2020.7), mid(2), 0], 28, 30), ease: 'out'},
  {...view(T.dua3 - 12, [X(2021.2), mid(2), 0], 27, 30), ease: 'linear'},
  {...view(T.dua3 + 2, [X(2024.6), mid(3), 0], 27, 30), ease: 'out'},
  {...view(T.rule - 6, [X(2025.0), mid(3), 0], 25.5, 30), ease: 'linear'},
  // Rule: pull back to compare all four, then push in slowly while the ×0,7 tags land.
  {...view(T.rule + 8, [X(2020.6), 7.2, 0], 48, 31, 0.12), ease: 'out'},
  {...view(T.sisa - 4, [X(2021.2), 7.2, 0], 44, 31, 0.12), ease: 'linear'},
  view(T.sisa + 14, [X(2027.6), 9.0, 0], 26, 30),
  view(T.math - 1, [X(2027.6), 9.0, 0], 25, 30),
  view(T.math + 12, [X(2027.6), Y(90000), 0], 18, 30),
  view(T.lagi - 4, [X(2027.9), Y(110000), 0], 18, 30),
  view(T.lagi + 16, [X(2028.6), Y(150000), 0], 20, 30),
  view(T.timing - 1, [X(2028.6), Y(150000), 0], 20.5, 30),
  view(T.timing + 22, [X(2027.6), 1.4, 3.6], 13, 44, 0.05, 0.16),
  view(T.puncaknya - 6, [X(2028.0), 1.4, 3.6], 13, 42, 0.05, 0.16),
  view(T.puncaknya + 14, [X(2029.2), 9.2, 0], 22, 30),
  view(T.payoff - 2, [X(2029.2), 9.3, 0], 22, 30),
  view(T.payoff + 22, [X(2029.6), 9.9, 0], 24, 32),
  view(T.terakhir - 6, [X(2029.4), 9.8, 0], 23, 32),
  view(T.terakhir + 12, [X(2026.8), 9.4, 0], 28, 32),
  view(T.pola + 6, [X(2022.5), 7.0, 0], 50, 31, 0.12),
  view(T.end + 100, [X(2022.5), 7.0, 0], 54, 31, 0.12),
];

// ---------------------------------------------------------------------------------------------------------------
// The ball's schedule: [start, end] per bounce (frames); bounce 4 is the SIMULASI, in two hops.

const RAW_WINDOWS: Array<[number, number]> = [
  [T.siklus1 - 2, T.sembilan0 + 22],
  [T.dua1 - 6, T.tujuh0 + 16],
  [T.dua2 - 4, T.setengah + 12],
  [T.dua3 - 4, T.tiga0 + 12],
];
/** Each bounce ends before the next one starts (fast reads can make the word windows overlap). */
export const WINDOWS: Array<[number, number]> = RAW_WINDOWS.map(([a, b], i) => [a, Math.min(b, i < 3 ? RAW_WINDOWS[i + 1][0] - 1 : b)]);
const curves = LOWS.map((_, i) => bounceCurve(i));
/** What $1M would need from the 2026 low: a 4.2-doubling bounce (red dashed). */
const JUTA_CURVE = (() => {
  const a = new THREE.Vector3(X(LOWS[4][0]), Y(LOWS[4][1]), 0);
  const t = new THREE.Vector3(X(2029.8), Y(ONE_M), 0);
  return new THREE.QuadraticBezierCurve3(a, new THREE.Vector3(a.x + (t.x - a.x) * 0.18, t.y + 0.15, 0), t);
})();
const ballAt = (f: number): {pos: V3; bounce: number; p: number} => {
  if (f < T.polanya0) return {pos: [X(LOWS[0][0]), 30, 0], bounce: -1, p: 0};
  // the drop onto the first cliff
  if (f < WINDOWS[0][0]) {
    const t = ramp(f, T.polanya0 + 6, T.siklus0 + 4, ease.in);
    const settle = f > T.siklus0 + 4 ? Math.abs(Math.sin((f - T.siklus0 - 4) * 0.35)) * Math.exp(-(f - T.siklus0 - 4) * 0.12) * 0.6 : 0;
    return {pos: [X(LOWS[0][0]), Y(LOWS[0][1]) + (1 - t) * 9 + settle, 0], bounce: -1, p: 0};
  }
  for (let i = 0; i < 4; i++) {
    const [a, b] = WINDOWS[i];
    const next = i < 3 ? WINDOWS[i + 1][0] : T.sekali - 4;
    if (f < b) {
      const p = ramp(f, a, b, ease.inOut);
      const v = curves[i].getPointAt(p);
      return {pos: [v.x, v.y, 0], bounce: i, p};
    }
    if (f < next) return {pos: [X(LOWS[i + 1][0]), Y(LOWS[i + 1][1]), 0], bounce: i, p: 1};
  }
  const p = 0.55 * ramp(f, T.sekali - 4, T.sekali + 18, ease.inOut) + 0.45 * ramp(f, T.lagi - 4, T.lagi + 20, ease.inOut);
  const v = curves[4].getPointAt(Math.max(0.0001, p));
  return {pos: [v.x, v.y, 0], bounce: 4, p};
};

// ---------------------------------------------------------------------------------------------------------------
// Assets

const ballTexture = () => {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = ORANGE;
  g.fillRect(0, 0, 1024, 512);
  [256, 768].forEach((cx) => {
    g.save();
    g.translate(cx, 256);
    g.rotate(0.24);
    g.fillStyle = '#FFFFFF';
    g.font = `800 270px "${fonts.heading}"`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('B', 0, 10);
    [-34, 26].forEach((dx) => {
      g.fillRect(dx - 9, -150, 18, 44);
      g.fillRect(dx - 9, 118, 18, 44);
    });
    g.restore();
  });
  return toTexture(c);
};

type A = {ball: THREE.Texture; t: Record<string, TextTexture>};
const plate = (s: string, color: string, px = 90) => textTexture(s, {family: fonts.heading, weight: 800, px, color, bg: '#FFFFFF', pad: 22, radius: 18});
const load = async (): Promise<A> => {
  await fontsReady();
  const t: Record<string, TextTexture> = {
    d0: plate('9×', CYCLE[0], 120), d1: plate('7×', CYCLE[1], 120), d2: plate('4,5×', CYCLE[2], 120), d3: plate('3×', CYCLE[3], 120),
    y0: plate('2011', CYCLE[0], 70), y1: plate('2015', CYCLE[1], 70), y2: plate('2018', CYCLE[2], 70), y3: plate('2022', CYCLE[3], 70), y4: plate('2026 → ?', CYCLE[4], 70),
    p0: plate('$2 → $1.163', CYCLE[0], 56), p1: plate('$172 → $20rb', CYCLE[1], 56), p2: plate('$3,2rb → $69rb', CYCLE[2], 56), p3: plate('$15,6rb → $126rb', CYCLE[3], 56),
    x07: plate('×0,7', '#0B1220', 80),
    two: plate('±2× LAGI', CYCLE[4], 90),
    low: plate('$55rb', CYCLE[4], 80),
    realized: plate('HARGA RATA-RATA BELI ±$53rb', '#0B1220', 56),
    f1: plate('$110rb', CYCLE[4], 80),
    f2: plate('$220rb', CYCLE[4], 90),
    simulasi: textTexture('SIMULASI', {family: fonts.mono, weight: 800, px: 60, color: '#0B1220', bg: '#FFD166', pad: 14, radius: 10}),
    ilustrasi: textTexture('LINTASAN: ILUSTRASI · TITIK: DATA ASLI', {family: fonts.mono, weight: 700, px: 44, color: '#0B1220', bg: '#FFFFFF', pad: 12, radius: 8}),
    halving: plate('HALVING', '#2563EB', 60),
    hari: plate('±500 HARI', '#2563EB', 80),
    puncak: plate('PUNCAK? ±AKHIR 2029', CYCLE[4], 64),
    juta: plate('$1 JUTA', GOLD, 90),
    sign: plate('$1 JUTA!', GOLD, 80),
    gap: plate('BUTUH 4,2× DOBEL', RED, 80),
    last: plate('SIKLUS TERAKHIR: 3×', CYCLE[3], 70),
    pola: plate('POLA, BUKAN JAMINAN', '#0B1220', 80),
  };
  for (let n = 1; n <= 9; n++) t[`c${n}`] = plate(`${n}× dobel`, '#0B1220', 60);
  return {ball: ballTexture(), t};
};

// ---------------------------------------------------------------------------------------------------------------

/** A label that pops in at `at` (scale settle) and leaves at `out`. */
const Pop = ({tex, at, out = 1e9, height, position}: {tex: TextTexture; at: number; out?: number; height: number; position: V3}) => {
  const f = useCurrentFrame();
  if (f < at || f >= out + 6) return null;
  const t = ramp(f, at, at + 9, ease.out);
  const s = t < 1 ? 0.6 + 0.4 * t + Math.sin(t * Math.PI) * 0.12 : 1;
  const o = t * (1 - ramp(f, out, out + 6));
  return <Label3D tex={tex} height={height * s} position={position} opacity={o} />;
};

/** A low-poly halving arch on the meadow path. */
const Arch = ({x, z, rise, label}: {x: number; z: number; rise: number; label: TextTexture}) =>
  rise <= 0.01 ? null : (
    <group position={[x, 0, z]} scale={[1, rise, 1]}>
      {[-0.55, 0.55].map((dz) => (
        <mesh key={dz} position={[0, 0.6, dz]} castShadow>
          <boxGeometry args={[0.14, 1.2, 0.14]} />
          <meshStandardMaterial color="#2563EB" roughness={0.7} flatShading />
        </mesh>
      ))}
      <mesh position={[0, 1.25, 0]} castShadow>
        <boxGeometry args={[0.18, 0.16, 1.36]} />
        <meshStandardMaterial color="#2563EB" roughness={0.7} flatShading />
      </mesh>
      <Label3D tex={label} height={0.2} position={[0.12, 1.5, 0]} />
    </group>
  );

const CROWD_SHIRTS = ['#EF4444', '#3B82F6', '#F59E0B', '#10B981', '#8B5CF6', '#EC4899'];

const World = ({a}: {a: A}) => {
  const f = useCurrentFrame();
  const ball = ballAt(f);
  const lowY = ball.bounce >= 0 && ball.bounce < 4 ? Y(LOWS[ball.bounce][1]) : ball.bounce === 4 ? Y(LOWS[4][1]) : 0;
  const rising = ball.bounce >= 0 && ball.p > 0 && ball.p < 0.52 && f >= WINDOWS[0][0];
  const count = Math.min(9, Math.max(1, Math.floor((ball.pos[1] - lowY) / (Y(4) - Y(2)) + 0.001)));
  // Trails: each bounce draws as the ball travels it, then stays.
  const upto = (i: number) => (ball.bounce > i ? 1 : ball.bounce === i ? ball.p : 0);
  const ghost = f >= T.sisa && f < T.math ? 1 : 0;
  // Cycle labels grow while all four bounces are compared (the overview), then shrink back for the close-ups.
  const big = ramp(f, T.rule + 2, T.rule + 12) - ramp(f, T.math - 10, T.math);
  const slump = ramp(f, T.ekspektasi - 10, T.ekspektasi + 10);
  return (
    <>
      <color attach="background" args={[SKY]} />
      <fog attach="fog" args={['#CFEAF5', 90, 220]} />
      <hemisphereLight args={['#FFFFFF', '#6FA85A', 1.05]} />
      <directionalLight position={[X(2018), 22, 14]} intensity={2.4} color="#FFF0D2" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-bias={-0.0006} shadow-normalBias={0.03} />
      <Clouds f={f} />
      <Ridge pts={data.btc} />
      <Peak x={X(2033.5)} z={-3.5} top={Y(ONE_M) + 0.2} />
      <Pennant position={[X(2033.5), Y(ONE_M) + 0.15, -3.5]} color="#FFD166" label={a.t.juta} h={1.2} />
      {LOWS.map(([y, p], i) => (
        <Cliff key={i} x={X(y)} h={Y(p)} color={CYCLE[i]} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <group key={i}>
          <Trail curve={curves[i]} upto={upto(i)} color={CYCLE[i]} />
          <Pop tex={a.t[`d${i}`]} at={WINDOWS[i][0] + Math.round((WINDOWS[i][1] - WINDOWS[i][0]) * 0.5)} height={0.62 + 0.4 * big} position={[X(TOPS[i][0]), Y(TOPS[i][1]) + 0.75 + 0.2 * big, 0]} />
          <Pop tex={a.t[`p${i}`]} at={WINDOWS[i][0] + Math.round((WINDOWS[i][1] - WINDOWS[i][0]) * 0.5) + 6} out={T.rule} height={0.2} position={[X(TOPS[i][0]), Y(TOPS[i][1]) + 0.35, 0]} />
          <Pop tex={a.t[`y${i}`]} at={WINDOWS[i][0]} height={0.34} position={[X(LOWS[i][0]), Y(LOWS[i][1]) - 0.8, 0.8]} />
        </group>
      ))}
      {/* rule: ×0,7 between the apexes, then the fifth bounce previewed */}
      {[0, 1, 2].map((i) => (
        <Pop key={i} tex={a.t.x07} at={T.tujuh1 + i * 8} out={T.math} height={0.9} position={[(X(TOPS[i][0]) + X(TOPS[i + 1][0])) / 2, (Y(TOPS[i][1]) + Y(TOPS[i + 1][1])) / 2 + 1.6, 0]} />
      ))}
      <Pop tex={a.t.y4} at={T.sisa - 6} height={0.26} position={[X(LOWS[4][0]), Y(LOWS[4][1]) - 0.75, 0.8]} />
      <Pop tex={a.t.two} at={T.sisa} out={T.math + 10} height={0.4} position={[X(2028.4), Y(LOWS[4][1]) + 1.4, 0]} />
      {ghost > 0 && <Trail curve={curves[4]} upto={1} dashed color="#F3C58C" />}
      {/* math: the fifth bounce */}
      <Trail curve={curves[4]} upto={ball.bounce === 4 ? ball.p : 0} dashed color={CYCLE[4]} />
      <Pop tex={a.t.low} at={T.mulai} height={0.3} position={[X(LOWS[4][0]) - 0.15, Y(LOWS[4][1]) - 0.55, 0.85]} />
      <Pop tex={a.t.realized} at={T.ratarata - 4} out={T.timing} height={0.22} position={[X(LOWS[4][0]), Y(LOWS[4][1]) - 1.05, 0.85]} />
      <Pop tex={a.t.f1} at={T.sekali + 10} out={T.payoff + 10} height={0.3} position={[X(2027.6), Y(110000) + 0.35, 0.3]} />
      <Pop tex={a.t.f2} at={T.lagi + 14} height={0.36} position={[X(TOPS[4][0]), Y(TOPS[4][1]) + 0.55, 0]} />
      <Pop tex={a.t.simulasi} at={T.sekali} height={0.22} position={[X(2028.6), Y(LOWS[4][1]) + 0.35, 0.4]} />
      <Pop tex={a.t.ilustrasi} at={T.sekali + 6} out={T.timing} height={0.14} position={[X(2028.6), Y(LOWS[4][1]) + 0.05, 0.4]} />
      {/* timing: halving arches along the meadow path, the 500-day gap, the peak date */}
      {HALVINGS.map((h, i) => (
        <group key={h} scale={1.4} position={[X(h) * (1 - 1.4), 0, 0]}><Arch x={X(h)} z={3.6 / 1.4} rise={ramp(f, T.halving0 - 8 + i * 5, T.halving0 + 6 + i * 5, ease.out)} label={a.t.halving} /></group>
      ))}
      {f >= T.halving0 && (
        <mesh position={[(X(2026.89) + X(2028.29)) / 2, 0.06, 4.6]}>
          <boxGeometry args={[(X(2028.29) - X(2026.89)) * ramp(f, T.halving0, T.halving0 + 14, ease.out), 0.06, 0.12]} />
          <meshStandardMaterial color="#2563EB" />
        </mesh>
      )}
      <Pop tex={a.t.hari} at={T.halving0 + 6} out={T.payoff} height={0.42} position={[(X(2026.89) + X(2028.29)) / 2, 0.55, 4.8]} />
      <Pop tex={a.t.puncak} at={T.puncaknya - 2} out={T.payoff + 10} height={0.3} position={[X(TOPS[4][0]), Y(TOPS[4][1]) + 1.05, 0]} />
      {/* payoff: the gap to $1M and the crowd */}
      {f >= T.juta1 - 6 &&
        Array.from({length: 22}, (_, i) => (i / 22 > ramp(f, T.juta1 - 6, T.juta1 + 16, ease.out) ? null : (
          <mesh key={`m${i}`} position={[X(2027.4) + i * ((X(2033.3) - X(2027.4)) / 22), Y(ONE_M), -0.2]}>
            <boxGeometry args={[0.14, 0.04, 0.04]} />
            <meshBasicMaterial color={GOLD} />
          </mesh>
        )))}
      <Trail curve={JUTA_CURVE} upto={ramp(f, T.juta1 - 4, T.dobelnya + 10, ease.inOut)} dashed color={RED} />
      <Pop tex={a.t.gap} at={T.dobelnya} height={0.36} position={[X(2029.8), Y(ONE_M) + 0.55, 0]} />
      <Pop tex={a.t.last} at={T.terakhir - 2} height={0.3} position={[X(TOPS[3][0]), Y(TOPS[3][1]) + 1.35, 0]} />
      <Pop tex={a.t.pola} at={T.pola} height={1.0} position={[X(2021.5), 11.8, 0]} />
      {CROWD_SHIRTS.map((c, i) => (
        <Folk key={i} position={[X(2029.6) + (i % 3) * 0.6 + (i > 2 ? 0.3 : 0), 0, 5.6 + (i > 2 ? 0.8 : 0)]} shirt={c} sign={i % 2 === 0 ? a.t.sign : undefined} rot={-0.5} look={0.5 * (1 - slump)} slump={0.6 * slump} />
      ))}
      {/* the ball, with its doubling counter while it rises */}
      <Ball position={ball.pos} tex={a.ball} spin={ball.pos[0] * 1.4} />
      {rising && <Label3D tex={a.t[`c${count}`]} height={0.3} position={[ball.pos[0] - 1.0, ball.pos[1] + 0.1, 0.3]} />}
      <Grove area={[-6, -12, 42, 9]} count={190} seed={3} clear={[[-1, -1.6, 36, 9.5], [X(2027), 1.6, X(2035), 12], [X(2032), -6, X(2035), -1]]} />
      <Meadow />
    </>
  );
};

/** Karaoke caption box: spoken words white, the current word yellow, the rest dim. */
const CaptionBox = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  // numbers show as digits in the caption box (user decision, 30 Nov 2026)
  const words = useMemo(() => numeralize(cap.words), []);
  const chunks = useMemo(() => {
    const out: Array<[number, number]> = [];
    let s = 0;
    let len = 0;
    words.forEach((w, i) => {
      len += w.text.length + 1;
      // A sentence always ends its box (the next one starts fresh); commas and colons end it once it is long enough.
      const end = /[.?!]$/.test(w.text) || (/[:,]$/.test(w.text) && len > 14);
      if (end || len > 34 || i - s >= 6 || i === words.length - 1) {
        out.push([s, i]);
        s = i + 1;
        len = 0;
      }
    });
    return out;
  }, [words]);
  const k = chunks.findIndex(([a], i) => t >= words[a].start - 0.08 && (i === chunks.length - 1 || t < words[chunks[i + 1][0]].start - 0.08));
  if (k < 0 || t > cap.durationSec + 0.3) return null;
  const [a, b] = chunks[k];
  let cur = -1;
  for (let i = a; i <= b; i++) if (t >= words[i].start - 0.03) cur = i;
  return (
    <div style={{position: 'absolute', left: 110, right: 110, top: 1430, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: 'rgba(5,11,24,0.92)', borderRadius: 14, padding: '14px 26px', fontFamily: fonts.heading, fontWeight: 700, fontSize: 48, lineHeight: 1.16, textAlign: 'center', maxWidth: 860}}>
        {words.slice(a, b + 1).map((w, j) => {
          const i = a + j;
          const color = i === cur ? '#FFD166' : i < cur ? '#FFFFFF' : 'rgba(255,255,255,0.42)';
          return (
            <span key={i} style={{color}}>
              {w.text}
              {j < b - a ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Title = () => {
  const f = useCurrentFrame();
  const o = 1 - ramp(f, T.polanya0 - 8, T.polanya0);
  if (o <= 0.01) return null;
  const box = (bg: string, color: string, d: number) => ({display: 'inline-block', background: bg, color, padding: '6px 20px 10px', fontFamily: fonts.heading, fontWeight: 800, fontSize: 78, lineHeight: 1.02, letterSpacing: '-0.02em', transform: `translateY(${(1 - ramp(f, d - 10, d + 4, ease.out)) * 40}px)`, opacity: ramp(f, d - 10, d + 2)});
  return (
    <div style={{position: 'absolute', left: 70, right: 60, top: 300, opacity: o}}>
      <div style={box('rgba(5,11,24,0.95)', '#FFFFFF', -12)}>BANYAK YANG NUNGGU</div>
      <div style={{height: 10}} />
      <div style={box('#FFD166', '#050B18', -6)}>BITCOIN $1 JUTA</div>
    </div>
  );
};

export const ValleyFilm = (): ReactNode => {
  const {width, height} = useVideoConfig();
  const a = useAssets3D(load, 'btc-valley-film');
  return (
    <AbsoluteFill style={{background: SKY}}>
      {a && (
        <ThreeCanvas width={width} height={height} gl={{antialias: true, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true}} dpr={2} shadows>
          <KeyedCamera keys={KEYS} />
          <World a={a} />
        </ThreeCanvas>
      )}
      <Title />
      <CaptionBox />
      <Sound />
    </AbsoluteFill>
  );
};
