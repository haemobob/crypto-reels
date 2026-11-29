/**
 * Style frames for the bouncing-ball direction (stills). Composition "btc-bounce-style", input prop `shot`:
 * hook · cycles · math · payoff.
 */
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {Studio} from '../../compositions/LantaiStyle';
import {CornerLogo} from '../../components/CornerLogo';
import {fontsReady, textTexture, toTexture, useAssets3D, type TextTexture} from '../../three/assets';
import {KeyedCamera, type CamKey, type V3} from '../../three/camera';
import {Label3D} from '../../three/Label3D';
import {Post} from '../../three/post';
import {fonts} from '../../theme/typography';
import {Ball, BLUE, bounceCurve, Floor, Halvings, LOWS, ORANGE, Pedestal, RealPath, Ruler, TOPS, Trail, X, Y, ONE_M} from './Bounce';
import data from './data.json';

const ballTexture = () => {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = ORANGE;
  g.fillRect(0, 0, 1024, 512);
  // The ₿ mark drawn by hand (a B with two bars), twice around the ball.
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
const load = async (): Promise<A> => {
  await fontsReady();
  const w = (s: string, px = 90, color = '#FFFFFF') => textTexture(s, {family: fonts.heading, weight: 800, px, color});
  const m = (s: string, px = 60, color = '#C9D6EA') => textTexture(s, {family: fonts.mono, weight: 700, px, color});
  return {
    ball: ballTexture(),
    t: {
      '$10': m('$10'), '$100': m('$100'), '$1rb': m('$1rb'), '$10rb': m('$10rb'), '$100rb': m('$100rb'), '$1 JUTA': w('$1 JUTA', 90, BLUE),
      d0: w('9×', 140, ORANGE), d1: w('7×', 140, ORANGE), d2: w('4,5×', 140, ORANGE), d3: w('3×', 140, ORANGE), d4: w('±2×', 140, ORANGE),
      p0: m('$1.163 · 2013'), p1: m('$20rb · 2017'), p2: m('$69rb · 2021'), p3: m('$126rb · 2025'), p4: m('$220rb? · ±2029', 60, ORANGE),
      l0: m('$2'), l1: m('$172'), l2: m('$3,2rb'), l3: m('$15,6rb'), l4: m('$55rb'),
      halving: m('HALVING', 50, BLUE),
      simulasi: textTexture('SIMULASI', {family: fonts.mono, weight: 800, px: 60, color: '#0B1220', bg: '#FFD166', pad: 14, radius: 10}),
      gap: w('BUTUH 4,2× DOBEL', 80),
    },
  };
};

type Shot = {pos: V3; look: V3; fov: number; ball: V3; upto: number[]; focus: V3; title?: [string, string]; ls?: number};
const top = (i: number): V3 => [X(TOPS[i][0]), Y(TOPS[i][1]), 0];
const view = (look: V3, dist: number, fov: number, side = 0.1, lift = 0.04): Pick<Shot, 'pos' | 'look' | 'fov'> => ({look, fov, pos: [look[0] + dist * side, look[1] + dist * lift, dist]});
const SHOTS: Record<string, Shot> = {
  hook: {...view([X(2023.6), Y(160000), 0], 30, 26), ball: top(3), upto: [1, 1, 1, 0.5], focus: top(3), title: ['ATH BITCOIN BERIKUTNYA', 'BIKIN KECEWA?']},
  cycles: {...view([X(2020.4), 5.9, 0], 58, 34, 0.12, 0.03), ball: [X(LOWS[4][0]), Y(LOWS[4][1]), 0], upto: [1, 1, 1, 1], focus: [X(2020), 6, 0], ls: 2.2},
  math: {...view([X(2027.8), Y(120000), 0], 26, 24), ball: top(4), upto: [1, 1, 1, 1, 1], focus: top(4)},
  payoff: {...view([X(2028.4), Y(420000), 0], 30, 26), ball: top(4), upto: [1, 1, 1, 1, 1], focus: [X(2029), Y(400000), 0]},
};

export const BounceStyle = ({shot = 'cycles'}: {shot?: string}) => {
  const {width, height} = useVideoConfig();
  const a = useAssets3D(load, 'btc-bounce-style');
  const s = SHOTS[shot] ?? SHOTS.cycles;
  const keys: CamKey[] = [{f: 0, pos: s.pos, look: s.look, fov: s.fov}];
  return (
    <AbsoluteFill style={{background: '#05070B'}}>
      {a && (
        <ThreeCanvas width={width} height={height} gl={{antialias: false, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true}} dpr={1} shadows>
          <KeyedCamera keys={keys} />
          <color attach="background" args={['#05070B']} />
          <fog attach="fog" args={['#05070B', 70, 140]} />
          <Studio />
          <ambientLight intensity={0.15} />
          <spotLight position={[X(2022), 18, 12]} angle={0.8} penumbra={1} intensity={520} distance={70} decay={2} castShadow />
          <directionalLight position={[10, 8, 14]} intensity={0.8} />
          <Ruler labels={a.t} x0={-0.6} x1={X(2031)} oneM={1} />
          <Halvings label={a.t.halving} />
          <RealPath pts={data.btc} />
          {LOWS.map(([y, p], i) => (
            <Pedestal key={i} year={y} price={p} label={a.t[`l${i}`]} />
          ))}
          {s.upto.map((u, i) => (
            <Trail key={i} curve={bounceCurve(i)} upto={u} dashed={i === 4} />
          ))}
          {s.upto.map((u, i) =>
            u >= 0.5 ? (
              <group key={`lab${i}`}>
                <Label3D tex={a.t[`d${i}`]} height={0.5 * (s.ls ?? 1)} position={[X(TOPS[i][0]), Y(TOPS[i][1]) + 0.45 + 0.3 * (s.ls ?? 1), 0]} />
                {!s.ls && <Label3D tex={a.t[`p${i}`]} height={0.17} position={[X(TOPS[i][0]), Y(TOPS[i][1]) + 0.38, 0]} />}
              </group>
            ) : null,
          )}
          {(shot === 'math' || shot === 'payoff') && <Label3D tex={a.t.simulasi} height={0.22} position={[X(2028.2), Y(220000) - 0.15, 0.3]} />}
          {shot === 'payoff' && (
            <group>
              <mesh position={[X(2029.8), (Y(220000) + Y(ONE_M)) / 2, 0]}>
                <boxGeometry args={[0.03, Y(ONE_M) - Y(220000) - 0.3, 0.03]} />
                <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
              </mesh>
              <Label3D tex={a.t.gap} height={0.3} position={[X(2029.8) - 1.7, (Y(220000) + Y(ONE_M)) / 2, 0.2]} />
            </group>
          )}
          <Ball position={s.ball} tex={a.ball} />
          <Floor />
          <Post focus={s.focus} focalLength={0.01} bokehScale={1.2} bloom={0.55} bloomThreshold={0.7} grain={0.035} />
        </ThreeCanvas>
      )}
      <CornerLogo from={0} />
      {s.title && (
        <div style={{position: 'absolute', left: 60, right: 60, top: 330, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, fontSize: 84, lineHeight: 1.02, letterSpacing: '-0.02em', color: '#FFFFFF'}}>
          {s.title[0]}
          <br />
          <span style={{color: ORANGE}}>{s.title[1]}</span>
        </div>
      )}
    </AbsoluteFill>
  );
};
