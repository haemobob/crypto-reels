/**
 * Style frames for the bright low-poly valley (stills). Composition "btc-valley-style", input prop `shot`:
 * hook · cycles · math · payoff.
 */
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {BrandLogo} from '../../components/BrandLogo';
import {CornerLogo} from '../../components/CornerLogo';
import {fontsReady, textTexture, toTexture, useAssets3D, type TextTexture} from '../../three/assets';
import {KeyedCamera, type CamKey, type V3} from '../../three/camera';
import {Label3D} from '../../three/Label3D';
import {fonts} from '../../theme/typography';
import {Ball, bounceCurve, LOWS, ONE_M, TOPS, Trail, X, Y} from './Bounce';
import data from './data.json';
import {Cliff, CYCLE, Folk, GRASS, Grove, Meadow, Peak, Pennant, Ridge, SKY} from './Valley';

const ORANGE = '#F7931A';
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
  return {
    ball: ballTexture(),
    t: {
      d0: plate('9×', CYCLE[0], 120), d1: plate('7×', CYCLE[1], 120), d2: plate('4,5×', CYCLE[2], 120), d3: plate('3×', CYCLE[3], 120), d4: plate('±2×', CYCLE[4], 120),
      y0: plate('2011', CYCLE[0], 70), y1: plate('2015', CYCLE[1], 70), y2: plate('2018', CYCLE[2], 70), y3: plate('2022', CYCLE[3], 70), y4: plate('2026 → ?', CYCLE[4], 70),
      l4: plate('$55rb', CYCLE[4], 70),
      top4: plate('$220rb · ±2029', CYCLE[4], 70),
      f1: plate('$110rb', CYCLE[4], 70),
      juta: plate('$1 JUTA', '#E0A100', 90),
      sign: plate('$1 JUTA!', '#E0A100', 80),
      simulasi: textTexture('SIMULASI', {family: fonts.mono, weight: 800, px: 60, color: '#0B1220', bg: '#FFD166', pad: 14, radius: 10}),
      gap: plate('BUTUH 4,2× DOBEL', '#E0473C', 80),
    },
  };
};

type Shot = {titleTop?: number; pos?: V3; look: V3; dist: number; fov: number; side?: number; lift?: number; ball: V3; upto: number[]; focus: V3; title?: [string, string]; ls?: number};
const top = (i: number): V3 => [X(TOPS[i][0]), Y(TOPS[i][1]), 0];
const SHOTS: Record<string, Shot> = {
  hook: {pos: [X(2027.6), 1.7, 13.5], look: [X(2031.6), 3.4, 1.0], dist: 0, fov: 46, ball: [X(2025.2), Y(140000), 0], upto: [1, 1, 1, 1], focus: [X(2032), 2, 3], title: ['BANYAK YANG NUNGGU', 'BITCOIN $1 JUTA']},
  cycles: {look: [X(2020.4), 5.6, 0], dist: 58, fov: 33, side: 0.12, lift: 0.04, ball: [X(LOWS[4][0]), Y(LOWS[4][1]), 0], upto: [1, 1, 1, 1], focus: [X(2020), 6, 0], ls: 3.2},
  math: {look: [X(2027.8), Y(120000), 0], dist: 26, fov: 24, ball: top(4), upto: [1, 1, 1, 1, 1], focus: top(4)},
  cover: {look: [X(2021.9), 3.2, 0], dist: 64, fov: 33, side: 0.1, lift: 0.05, ball: top(4), upto: [1, 1, 1, 1, 1], focus: [X(2020), 6, 0], ls: 3.3, title: ['ATH BITCOIN BERIKUTNYA', 'BIKIN KECEWA?'], titleTop: 1180},
  payoff: {look: [X(2029.6), Y(420000), 0], dist: 32, fov: 28, ball: top(4), upto: [1, 1, 1, 1, 1], focus: [X(2029), Y(400000), 0]},
};

export const ValleyStyle = ({shot = 'cycles'}: {shot?: string}) => {
  const {width, height} = useVideoConfig();
  const a = useAssets3D(load, 'btc-valley-style');
  const s = SHOTS[shot] ?? SHOTS.cycles;
  const keys: CamKey[] = [{f: 0, look: s.look, fov: s.fov, pos: s.pos ?? [s.look[0] + s.dist * (s.side ?? 0.1), s.look[1] + s.dist * (s.lift ?? 0.04), s.look[2] + s.dist]}];
  const ls = s.ls ?? 1;
  return (
    <AbsoluteFill style={{background: SKY}}>
      {a && (
        <ThreeCanvas width={width} height={height} gl={{antialias: true, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true}} dpr={2} shadows>
          <KeyedCamera keys={keys} />
          <color attach="background" args={[SKY]} />
          <fog attach="fog" args={['#CFEAF5', 90, 220]} />
          <hemisphereLight args={['#FFFFFF', '#6FA85A', 1.05]} />
          <directionalLight position={[X(2016), 22, 14]} intensity={2.4} color="#FFF0D2" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-bias={-0.0006} shadow-normalBias={0.03} />
          <Ridge pts={data.btc} />
          <Peak x={X(2033.5)} z={-3.5} top={Y(ONE_M) + 0.2} />
          <Pennant position={[X(2033.5), Y(ONE_M) + 0.15, -3.5]} color="#FFD166" label={a.t.juta} h={1.2} />
          {LOWS.map(([y, p], i) => (
            <Cliff key={i} x={X(y)} h={Y(p)} color={CYCLE[i]} label={i === 4 ? a.t.l4 : undefined} />
          ))}
          {s.upto.map((u, i) => (
            <Trail key={i} curve={bounceCurve(i)} upto={u} dashed={i === 4} color={CYCLE[i]} />
          ))}
          {s.upto.map((u, i) =>
            u >= 0.5 ? (
              <group key={`lab${i}`}>
                <Label3D tex={a.t[`d${i}`]} height={0.42 * ls} position={shot === 'cover' && i === 4 ? [X(TOPS[i][0]) + 1.1, Y(TOPS[i][1]) - 1.2, 0] : [X(TOPS[i][0]), Y(TOPS[i][1]) + 0.35 + 0.3 * ls, 0]} />
                <Label3D tex={a.t[`y${i}`]} height={0.24 * ls} position={[X(LOWS[i][0]), Y(LOWS[i][1]) - 0.75 * ls, 0.8]} />
              </group>
            ) : null,
          )}
          {shot === 'cover' && <Label3D tex={a.t.simulasi} height={0.5} position={[X(2028.6), Y(220000) - 1.0, 0.3]} />}
          {(shot === 'math' || shot === 'payoff') && (
            <>
              <Label3D tex={a.t.simulasi} height={0.22} position={[X(2028.2), Y(220000) - 0.2, 0.3]} />
              <Label3D tex={a.t.top4} height={0.24} position={[X(TOPS[4][0]), Y(TOPS[4][1]) + 0.45, 0]} />
              <Label3D tex={a.t.f1} height={0.22} position={[X(2027.6), Y(110000), 0.3]} />
            </>
          )}
          {shot === 'cover' && (
            <group>
              {Array.from({length: 44}, (_, i) => (
                <mesh key={i} position={[X(2011.2) + i * ((X(2032.6) - X(2011.2)) / 44), Y(ONE_M), -0.2]}>
                  <boxGeometry args={[0.24, 0.09, 0.09]} />
                  <meshBasicMaterial color="#E0A100" />
                </mesh>
              ))}
              <Label3D tex={a.t.juta} height={0.9} position={[X(2029.4), Y(ONE_M) + 0.85, 0]} />
            </group>
          )}
          {shot === 'payoff' && (
            <group>
              {Array.from({length: 14}, (_, i) => (
                <mesh key={i} position={[X(2029.8), Y(220000) + 0.35 + i * ((Y(ONE_M) - Y(220000) - 0.5) / 14), 0]}>
                  <boxGeometry args={[0.05, 0.05, 0.05]} />
                  <meshBasicMaterial color="#E0473C" />
                </mesh>
              ))}
              <Label3D tex={a.t.gap} height={0.3} position={[X(2029.8) - 1.8, (Y(220000) + Y(ONE_M)) / 2, 0.2]} />
            </group>
          )}
          {(shot === 'hook') &&
            [0, 1, 2, 3, 4, 5].map((i) => (
              <Folk key={i} position={[X(2029.6) + (i % 3) * 0.6 + (i > 2 ? 0.3 : 0), 0, 5.6 + (i > 2 ? 0.8 : 0)]} shirt={['#EF4444', '#3B82F6', '#F59E0B', '#10B981', '#8B5CF6', '#EC4899'][i]} sign={i % 2 === 0 ? a.t.sign : undefined} rot={-0.5} look={0.5} />
            ))}
          <Ball position={s.ball} tex={a.ball} />
          <Grove area={[-6, -12, 42, 9]} count={170} seed={3} clear={[[-1, -1.6, 36, 1.4], [X(2027), 1.6, X(2035), 12], [X(2032), -6, X(2035), -1]]} />
          <Meadow />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10, -0.06, 40]}>
            <planeGeometry args={[400, 140]} />
            <meshStandardMaterial color={GRASS} roughness={1} />
          </mesh>
        </ThreeCanvas>
      )}
      {shot === 'cover' ? (
        <div style={{position: 'absolute', top: 276, left: 76, padding: '12px 16px', borderRadius: 12, background: 'rgba(5,11,24,0.92)', lineHeight: 0}}>
          <BrandLogo width={190} style={{opacity: 1}} />
        </div>
      ) : (
        <CornerLogo from={0} plate />
      )}
      {s.title && (
        <div style={{position: 'absolute', left: 70, right: 60, top: s.titleTop ?? 300}}>
          <div style={{display: 'inline-block', background: 'rgba(5,11,24,0.95)', color: '#FFFFFF', padding: '6px 20px 10px', fontFamily: fonts.heading, fontWeight: 800, fontSize: 78, lineHeight: 1.02, letterSpacing: '-0.02em'}}>{s.title[0]}</div>
          <div style={{height: 10}} />
          <div style={{display: 'inline-block', background: '#FFD166', color: '#050B18', padding: '6px 20px 10px', fontFamily: fonts.heading, fontWeight: 800, fontSize: 78, lineHeight: 1.02, letterSpacing: '-0.02em'}}>{s.title[1]}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
