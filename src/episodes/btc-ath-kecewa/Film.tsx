/**
 * btc-ath-kecewa: the gold city's look (emas-bank-sentral) with Bitcoin orange as the only accent.
 * x ≈ 0 the real BTC chart billboard · 14–29 four cycle towers (one floor = one doubling: 9, 7, 4.5, 3) ·
 * 36 the fifth plot (crane; floors $110K, $220K) · 52 the halving board.
 */
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {useMemo, type ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import captionsJson from '../../../episodes/btc-ath-kecewa/captions.json';
import type {Captions} from '../../lib/types';
import {fontsReady, textTexture, toTexture, useAssets3D, type TextTexture} from '../../three/assets';
import {KeyedCamera, cameraAt, type CamKey} from '../../three/camera';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {Billboard, C, Ground, GroundText, Road, SignPost, Tower, Trees, Truck, type V3} from '../emas-bank-sentral/city';
import {DepthRange, iso} from '../emas-bank-sentral/Style';
import {windowsTexture} from '../emas-bank-sentral/textures';
import data from './data.json';

export const ORANGE = '#F7931A';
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
  kecewa: W('kecewa'), kecil: W('kecil'),
  cycles: Cu('cycles'), sebelas: W('sebelas'), sembilan: W('sembilan'), tujuh0: W('tujuh'), empat0: W('empat'), tiga0: W('tiga'),
  rule: Cu('rule'), tujuh1: W('tujuh', 1), sisa: W('sisa'),
  math: Cu('math'), mulai: W('mulai'), ratarata: W('ratarata'), sekali: W('sekali'), lagi: W('lagi'),
  timing: Cu('timing'), halving0: W('halving'), april: W('april'), jendela: W('jendela'), puncaknya: W('puncaknya'),
  payoff: Cu('payoff'), juta: W('juta'), dobelnya: W('dobelnya'), empat1: W('empat', 1), terakhir: W('terakhir'), pola: W('pola'), ekspektasi: W('ekspektasi'),
  end: Math.round(cap.durationSec * FPS),
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.inOut) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clamp, easing: e}));

// ---------------------------------------------------------------------------------------------------------------
// Layout

const TOWERS = [
  {x: 14, n: 9.2, year: '2011', label: '9× DOBEL', at: () => T.sembilan},
  {x: 18, n: 6.9, year: '2015', label: '7×', at: () => T.tujuh0},
  {x: 22, n: 4.4, year: '2018', label: '4,5×', at: () => T.empat0},
  {x: 26, n: 3.0, year: '2022', label: '3×', at: () => T.tiga0},
];
const PLOT_X = 30.5;
const TZ = -4.6;
const FLOOR = 0.62;

// Camera: [frame, look, fov]; a repeated frame is a cut.
const CAM: Array<[number, V3, number]> = [
  [0, [0.4, 3.2, -2.4], 8.6],
  [T.kecil - 2, [0.6, 3.2, -2.4], 8.0],
  [T.cycles, [19.5, 3.4, -4.0], 15.5],
  [T.sembilan - 6, [18.5, 3.6, -4.0], 14.6],
  [T.empat0 - 6, [20.5, 3.2, -4.0], 14.2],
  [T.tiga0 + 10, [22.5, 2.8, -4.0], 14.0],
  [T.rule - 2, [22.6, 2.8, -4.0], 13.6],
  [T.rule + 10, [21.5, 2.4, -3.6], 12.4],
  [T.sisa - 2, [22.0, 2.4, -3.6], 11.8],
  [T.sisa + 10, [28.5, 2.2, -3.8], 10.8],
  [T.math - 1, [28.8, 2.0, -3.8], 10.4],
  [T.math, [30.6, 1.5, -3.4], 8.6],
  [T.sekali, [30.6, 1.8, -3.4], 8.4],
  [T.lagi + 10, [30.6, 2.3, -3.4], 8.6],
  [T.timing - 1, [30.6, 2.3, -3.4], 8.2],
  [T.timing, [47.6, 3.4, -2.8], 8.4],
  [T.puncaknya - 2, [48.4, 3.0, -2.8], 8.8],
  [T.payoff - 1, [48.4, 3.0, -2.8], 8.6],
  [T.payoff, [30.6, 2.8, -3.4], 10.6],
  [T.empat1 + 8, [30.6, 3.0, -3.4], 10.0],
  [T.terakhir + 4, [27, 2.8, -3.6], 12.0],
  [T.pola, [22.5, 3.0, -3.8], 16.5],
  [T.end + 100, [22, 3.0, -3.8], 18],
];
const KEYS: CamKey[] = CAM.map(([f, look, fov]) => iso(f, look, fov));

const Sun = () => {
  const f = useCurrentFrame();
  const {scene} = useThree();
  const look = cameraAt(f, KEYS).look;
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    scene.add(o);
    return o;
  }, [scene]);
  target.position.set(look[0], 0, look[2]);
  target.updateMatrixWorld();
  return (
    <>
      <hemisphereLight args={['#DCE7FF', '#0A2470', 0.95]} />
      <directionalLight position={[look[0] - 14, 26, look[2] + 10]} target={target} intensity={3.0} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-26} shadow-camera-right={26} shadow-camera-top={26} shadow-camera-bottom={-26} shadow-bias={-0.0008} shadow-normalBias={0.03} />
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Textures

/** Real BTC weekly closes on a log scale, the three ATHs marked, a "?" at the end. */
const btcChart = () => {
  const Wd = 1200;
  const H = 700;
  const c = document.createElement('canvas');
  c.width = Wd;
  c.height = H;
  const g = c.getContext('2d')!;
  g.fillStyle = '#071433';
  g.fillRect(0, 0, Wd, H);
  const pts = data.btc;
  const lo = Math.log10(150);
  const hi = Math.log10(200000);
  const t0 = Date.parse(pts[0].d);
  const t1 = Date.parse('2028-06-01');
  const px = (d: string) => 60 + ((Date.parse(d) - t0) / (t1 - t0)) * (Wd - 200);
  const py = (v: number) => 180 + ((hi - Math.log10(v)) / (hi - lo)) * (H - 240);
  g.font = `600 24px "${fonts.mono}"`;
  [1000, 10000, 100000].forEach((v) => {
    g.strokeStyle = 'rgba(255,255,255,0.08)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(40, py(v));
    g.lineTo(Wd - 150, py(v));
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.5)';
    g.fillText(v >= 1000 ? `$${v / 1000}rb` : `$${v}`, Wd - 140, py(v) + 8);
  });
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(px(p.d), py(p.c)) : g.moveTo(px(p.d), py(p.c))));
  g.strokeStyle = ORANGE;
  g.lineWidth = 6;
  g.lineJoin = 'round';
  g.stroke();
  data.peaks.forEach(([d, v]) => {
    g.fillStyle = '#FFFFFF';
    g.beginPath();
    g.arc(px(d as string), py(v as number), 9, 0, Math.PI * 2);
    g.fill();
  });
  g.font = `800 34px "${fonts.mono}"`;
  g.fillStyle = '#FFFFFF';
  g.fillText('ATH $126rb', px('2025-10-06') - 250, py(126198) - 18);
  g.font = `800 90px "${fonts.heading}"`;
  g.fillStyle = ORANGE;
  g.fillText('?', px('2028-01-01'), py(150000));
  g.font = `800 52px "${fonts.heading}"`;
  g.fillStyle = '#FFFFFF';
  g.fillText('BITCOIN · USD (LOG)', 60, 86);
  g.font = `600 24px "${fonts.mono}"`;
  g.fillStyle = 'rgba(255,255,255,0.6)';
  g.fillText('HARGA PENUTUPAN MINGGUAN · SEP 2014 – 29 NOV 2026', 60, 128);
  return toTexture(c);
};

/** Days from each cycle bottom to the next halving. */
const halvingBoard = () => {
  const Wd = 1200;
  const H = 700;
  const c = document.createElement('canvas');
  c.width = Wd;
  c.height = H;
  const g = c.getContext('2d')!;
  g.fillStyle = '#071433';
  g.fillRect(0, 0, Wd, H);
  g.font = `800 52px "${fonts.heading}"`;
  g.fillStyle = '#FFFFFF';
  g.fillText('DASAR → HALVING', 60, 90);
  g.font = `600 24px "${fonts.mono}"`;
  g.fillStyle = 'rgba(255,255,255,0.6)';
  g.fillText('HARI DARI TITIK TERENDAH KE HALVING BERIKUTNYA', 60, 132);
  const rows: Array<[string, number, boolean]> = [['2015 → 2016', 542, false], ['2018 → 2020', 513, false], ['2022 → 2024', 516, false], ['2026 → 2028*', 513, true]];
  rows.forEach(([label, days, now], i) => {
    const y = 210 + i * 110;
    g.font = `700 30px "${fonts.mono}"`;
    g.fillStyle = now ? ORANGE : 'rgba(255,255,255,0.85)';
    g.fillText(label, 60, y + 36);
    const w = (days / 560) * 640;
    g.fillStyle = now ? ORANGE : '#2E6FF4';
    g.fillRect(330, y, w, 52);
    g.font = `800 36px "${fonts.mono}"`;
    g.fillStyle = '#FFFFFF';
    g.fillText(`${days}`, 330 + w + 18, y + 38);
  });
  g.font = `600 22px "${fonts.mono}"`;
  g.fillStyle = 'rgba(255,255,255,0.6)';
  g.fillText('* HALVING DIPERKIRAKAN ±17 APR 2028 (BLOK 1.050.000) · DASAR 2026 BELUM PASTI', 60, 670);
  return toTexture(c);
};

type Assets = {windows: THREE.Texture; chart: THREE.Texture; board: THREE.Texture; txt: Record<string, TextTexture>};
const loadAssets = async (): Promise<Assets> => {
  await fontsReady();
  const t = (s: string, px = 120) => textTexture(s, {family: fonts.heading, weight: 800, px, color: C.white, tracking: 2});
  const o = (s: string, px = 120) => textTexture(s, {family: fonts.heading, weight: 800, px, color: ORANGE, tracking: 2});
  const sign = (s: string, color = '#1653D8') => textTexture(s, {family: fonts.heading, weight: 800, px: 100, color, bg: '#F4F7FF', pad: 24, radius: 16});
  return {
    windows: windowsTexture(),
    chart: btcChart(),
    board: halvingBoard(),
    txt: {
      kecewa: t('ATH BERIKUTNYA?', 120),
      y2011: t('2011', 110), y2015: t('2015', 110), y2018: t('2018', 110), y2022: t('2022', 110), y2026: o('2026 →', 110),
      d9: o('9× DOBEL', 90), d7: o('7×', 90), d45: o('4,5×', 90), d3: o('3×', 90), d2: o('±2×', 90),
      seventy: t('≈70%', 100),
      x07: textTexture('×0,7', {family: fonts.heading, weight: 800, px: 100, color: '#1653D8', bg: '#F4F7FF', pad: 22, radius: 16}),
      seventyLine: t('TIAP SIKLUS ≈ 70% DARI SEBELUMNYA', 64),
      realized: t('HARGA RATA-RATA BELI ±$53rb', 64),
      low: sign('$55rb', ORANGE),
      f1: sign('$110rb'),
      f2: sign('$220rb'),
      simulasi: textTexture('SIMULASI', {family: fonts.mono, weight: 800, px: 70, color: '#0B1220', bg: '#FFD166', pad: 16, radius: 10}),
      hari: t('±500 HARI', 120),
      puncak: sign('PUNCAK? ±AKHIR 2029'),
      juta: t('$1 JUTA = 4,2× DOBEL', 90),
      terakhir: t('SIKLUS TERAKHIR: 3×', 80),
      pola: t('POLA, BUKAN JAMINAN', 80),
    },
  };
};

// ---------------------------------------------------------------------------------------------------------------

const GT = ({tex, at, out = 99999, height, position, yaw = 0}: {tex: TextTexture; at: number; out?: number; height: number; position: V3; yaw?: number}) => {
  const f = useCurrentFrame();
  const o = ramp(f, at, at + 8, ease.out) * (1 - ramp(f, out, out + 6));
  if (o <= 0.01) return null;
  const s = 0.85 + 0.15 * ramp(f, at, at + 10, ease.out);
  return (
    <group position={position} scale={[s, 1, s]}>
      <GroundText tex={tex} height={height} position={[0, 0, 0]} yaw={yaw} opacity={o} />
    </group>
  );
};

const floorMat = new THREE.MeshStandardMaterial({color: C.building, roughness: 0.8, flatShading: true});
const bandMat = new THREE.MeshStandardMaterial({color: ORANGE, roughness: 0.45, metalness: 0.2, emissive: '#B8650A', emissiveIntensity: 0.25});

/** A tower of `built` floors (fractional), each floor one doubling, with an orange band. */
const DoublingTower = ({x, z = TZ, built, w = 2.2}: {x: number; z?: number; built: number; w?: number}) => {
  const full = Math.floor(built);
  const part = built - full;
  const floors = Array.from({length: full + (part > 0.02 ? 1 : 0)}, (_, i) => (i < full ? 1 : part));
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
        <boxGeometry args={[w + 0.5, 0.16, w + 0.5]} />
        <meshStandardMaterial color={C.buildingDark} roughness={0.9} />
      </mesh>
      {floors.map((h, i) => (
        <group key={i} position={[0, 0.16 + i * FLOOR, 0]}>
          <mesh position={[0, (FLOOR * h) / 2, 0]} material={floorMat} castShadow receiveShadow>
            <boxGeometry args={[w, FLOOR * h - 0.02, w]} />
          </mesh>
          {h > 0.5 && (
            <mesh position={[0, FLOOR * h - 0.12, 0]} material={bandMat} castShadow>
              <boxGeometry args={[w + 0.06, 0.12, w + 0.06]} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
};

/** Floors appear one by one from `at` (4 frames apart). */
const grow = (f: number, at: number, n: number) => Math.min(n, Math.max(0, (f - at) / 4));

const Crane = ({x, z, f}: {x: number; z: number; f: number}) => {
  const swing = Math.sin(f * 0.02) * 0.25;
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 3.2, 0]} castShadow>
        <boxGeometry args={[0.22, 6.4, 0.22]} />
        <meshStandardMaterial color="#F4F7FF" roughness={0.6} />
      </mesh>
      <group position={[0, 6.4, 0]} rotation={[0, 0.9 + swing, 0]}>
        <mesh position={[-1.4, 0, 0]} castShadow>
          <boxGeometry args={[4.6, 0.18, 0.18]} />
          <meshStandardMaterial color="#F4F7FF" roughness={0.6} />
        </mesh>
        <mesh position={[-3.0, -1.2, 0]}>
          <boxGeometry args={[0.03, 2.4, 0.03]} />
          <meshStandardMaterial color="#F4F7FF" />
        </mesh>
        <mesh position={[-3.0, -2.45, 0]} castShadow>
          <boxGeometry args={[0.2, 0.2, 0.2]} />
          <meshStandardMaterial color={ORANGE} />
        </mesh>
      </group>
    </group>
  );
};

/** The $1M tower as an outline: 4.2 floors of white edges. */
const GhostTower = ({x, z = TZ, o}: {x: number; z?: number; o: number}) => {
  const n = 4.2;
  const geo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.5, FLOOR, 2.5)), []);
  if (o <= 0.01) return null;
  const shown = Math.min(n, n * o * 1.2);
  return (
    <group position={[x, 0.16, z]}>
      {Array.from({length: Math.ceil(shown)}, (_, i) => (
        <group key={i} position={[0, FLOOR / 2 + i * FLOOR, 0]} scale={[1, Math.min(1, shown - i), 1]}>
          <mesh>
            <boxGeometry args={[2.5, FLOOR - 0.03, 2.5]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.22} depthWrite={false} />
          </mesh>
          <lineSegments geometry={geo}>
            <lineBasicMaterial color="#FFFFFF" />
          </lineSegments>
        </group>
      ))}
    </group>
  );
};

const LANE = {L: 160, S: 10, v: 0.076};
const Traffic = ({f}: {f: number}) => (
  <>
    {Array.from({length: 16}, (_, k) => (
      <group key={k}>
        <Truck position={[90 - ((((k * LANE.S + f * LANE.v + 37) % LANE.L) + LANE.L) % LANE.L), 0, 2.4]} rot={Math.PI} cargo={false} />
        <Truck position={[-70 + ((((k * LANE.S + 5 + f * LANE.v) % LANE.L) + LANE.L) % LANE.L), 0, 3.6]} cargo={false} />
      </group>
    ))}
  </>
);

const TREE_AREA: [number, number, number, number] = [-40, -40, 80, 30];
const TREE_CLEAR: Array<[number, number, number, number]> = [
  [-50, 1.2, 90, 4.8],
  [-6, -8, 7, 1.4],
  [11, -8.5, 35, 1.4],
  [42, -9, 55, 1.4],
];

const City = ({a}: {a: Assets}) => {
  const f = useCurrentFrame();
  const fifth = f < T.sekali ? 0 : f < T.lagi ? Math.min(1, (f - T.sekali) / 10) : 1 + Math.min(1, (f - T.lagi) / 10);
  return (
    <>
      <KeyedCamera keys={KEYS} />
      <DepthRange near={60} far={240} />
      <color attach="background" args={[C.ground]} />
      <Sun />
      {/* hook */}
      <Billboard position={[-1.2, 0, -3.6]} tex={a.chart} />
      <Tower position={[6.0, 0, -8.0]} size={[2.6, 6, 2.6]} windows={a.windows} />
      <GT tex={a.txt.kecewa} at={T.kecewa - 6} out={T.cycles} height={0.6} position={[1.4, 0.03, 0.75]} />
      {/* the four cycle towers */}
      {TOWERS.map((tw, i) => {
        const at = tw.at() - 8;
        const yearTex = [a.txt.y2011, a.txt.y2015, a.txt.y2018, a.txt.y2022][i];
        const dTex = [a.txt.d9, a.txt.d7, a.txt.d45, a.txt.d3][i];
        return (
          <group key={tw.year}>
            <DoublingTower x={tw.x} built={f < T.cycles ? 0 : grow(f, at, tw.n)} />
            <GT tex={yearTex} at={T.cycles + i * 4} height={0.75} position={[tw.x, 0.03, -1.9]} />
            <GT tex={dTex} at={tw.at()} height={0.7} position={[tw.x, 0.03, -0.85]} />
          </group>
        );
      })}
      {[0, 1, 2].map((i) => (
        <SignPost key={i} position={[16 + i * 4, 0, TZ + 1.9]} tex={a.txt.x07} h={0.5} lift={f >= T.tujuh1 + i * 8 && f < T.math ? Math.max(0.05, 0.9 * ramp(f, T.tujuh1 + i * 8, T.tujuh1 + i * 8 + 10, ease.out)) : 0} />
      ))}
      <GT tex={a.txt.seventyLine} at={T.tujuh1 + 20} out={T.math} height={0.42} position={[20, 0.03, 1.05]} />
      {/* the fifth plot */}
      <DoublingTower x={PLOT_X} built={fifth} w={2.2} />
      <Crane x={PLOT_X + 2.4} z={TZ - 1.6} f={f} />
      <GT tex={a.txt.y2026} at={T.sisa - 4} height={0.75} position={[PLOT_X, 0.03, -1.9]} />
      <GT tex={a.txt.d2} at={T.sisa} height={0.7} position={[PLOT_X, 0.03, -0.85]} />
      <GT tex={a.txt.realized} at={T.ratarata - 4} out={T.timing} height={0.36} position={[PLOT_X, 0.03, 0.2]} />
      <SignPost position={[PLOT_X - 1.9, 0, TZ + 1.4]} tex={a.txt.low} h={0.6} lift={f >= T.mulai ? Math.max(0.05, 0.55 * ramp(f, T.mulai, T.mulai + 12, ease.out)) : 0} />
      <SignPost position={[PLOT_X - 1.9, 0, TZ + 0.6]} tex={a.txt.f1} h={0.6} lift={f >= T.sekali ? Math.max(0.05, 0.9 * ramp(f, T.sekali, T.sekali + 12, ease.out)) : 0} />
      <SignPost position={[PLOT_X - 1.9, 0, TZ - 0.2]} tex={a.txt.f2} h={0.6} lift={f >= T.lagi ? Math.max(0.05, 1.4 * ramp(f, T.lagi, T.lagi + 12, ease.out)) : 0} />
      <SignPost position={[PLOT_X + 1.6, 0, TZ + 1.8]} tex={a.txt.simulasi} h={0.3} lift={f >= T.sekali ? Math.max(0.05, 0.5 * ramp(f, T.sekali, T.sekali + 10, ease.out)) : 0} />
      {/* halving board */}
      <Billboard position={[47.4, 0, -3.8]} tex={a.board} />
      <GT tex={a.txt.hari} at={T.halving0 - 4} height={0.7} position={[47.2, 0.03, -1.0]} />
      <SignPost position={[50.2, 0, -6.4]} tex={a.txt.puncak} h={0.45} lift={f >= T.puncaknya - 2 ? Math.max(0.05, 1.2 * ramp(f, T.puncaknya - 2, T.puncaknya + 12, ease.out)) : 0} />
      {/* payoff */}
      <GhostTower x={PLOT_X} o={ramp(f, T.juta - 4, T.empat1 + 6, ease.inOut)} />
      <GT tex={a.txt.juta} at={T.dobelnya} height={0.45} position={[PLOT_X + 0.4, 0.03, 0.95]} />
      <GT tex={a.txt.terakhir} at={T.terakhir - 2} height={0.45} position={[TOWERS[3].x, 0.03, 0.25]} />
      <GT tex={a.txt.pola} at={T.pola - 2} height={0.55} position={[21, 0.03, 1.05]} />
      <Traffic f={f} />
      <Road at={[10, 0, 3]} length={160} />
      <Trees area={TREE_AREA} count={1300} seed={6} clear={TREE_CLEAR} />
      <Ground />
    </>
  );
};

/** Karaoke caption box (same as emas-bank-sentral). */
const CaptionBox = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const words = cap.words;
  const chunks = useMemo(() => {
    const out: Array<[number, number]> = [];
    let s = 0;
    let len = 0;
    words.forEach((w, i) => {
      len += w.text.length + 1;
      const end = /[.?!:,]$/.test(w.text) && len > 14;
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
          const color = i === cur ? ORANGE : i < cur ? '#FFFFFF' : 'rgba(255,255,255,0.42)';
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

export const Film = (): ReactNode => {
  const {width, height} = useVideoConfig();
  const a = useAssets3D(loadAssets, 'btc-ath-film');
  return (
    <AbsoluteFill style={{background: C.ground}}>
      {a && (
        <ThreeCanvas width={width} height={height} gl={{antialias: true, toneMapping: THREE.NoToneMapping, preserveDrawingBuffer: true}} dpr={2} shadows>
          <City a={a} />
        </ThreeCanvas>
      )}
      <CaptionBox />
    </AbsoluteFill>
  );
};
