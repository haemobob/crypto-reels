/**
 * The two real-3D shots of buffett-tiga-surat:
 * - BtcDrop: the ₿ coin falls onto the off-white page for "racun tikus kuadrat" (the red X is drawn in 2D over it).
 * - Tower: one gold coin (1965) that stacks into a tall column while the camera cranes up with it, then pulls back
 *   to show the whole column beside the ×55.024 number (the "scale punch"). The column is a metaphor, not a count.
 */
import {ThreeCanvas} from '@remotion/three';
import {useMemo} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {BitcoinCoin} from '../../three/BitcoinCoin';
import {KeyedCamera, type CamKey} from '../../three/camera';
import {makeStudioEnv, studioPanels} from '../../three/env';
import {canvasTexture, ridgeNormalMap} from '../../three/kit';
import {useThree} from '@react-three/fiber';
import {ease} from '../../theme/motion';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.inOut) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clamp, easing: e}));

const Env = ({light, exposure = 1}: {light: boolean; exposure?: number}) => {
  const {gl, scene} = useThree();
  useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    scene.environment = makeStudioEnv(gl, light ? studioPanels.light : studioPanels.dark, light ? '#d9dce2' : '#05070c');
  }, [gl, scene, light]);
  gl.toneMappingExposure = exposure;
  scene.background = null;
  return null;
};

// ---------------------------------------------------------------------------------------------------------------

/** Canvas is 1080×1080; place it so its centre is where the coin should sit. */
export const BtcDrop = ({symbol, at, dimAt, style}: {symbol: THREE.Shape[]; at: number; dimAt: number; style?: React.CSSProperties}) => {
  const f = useCurrentFrame();
  return (
    <ThreeCanvas width={1080} height={1080} style={{position: 'absolute', ...style}} gl={{antialias: true, alpha: true}}>
      <Env light exposure={1.05} />
      <KeyedCamera keys={[{f: 0, pos: [0, 0, 6], look: [0, 0, 0], fov: 35}]} />
      <DropCoin symbol={symbol} f={f} at={at} dimAt={dimAt} />
    </ThreeCanvas>
  );
};

const DropCoin = ({symbol, f, at, dimAt}: {symbol: THREE.Shape[]; f: number; at: number; dimAt: number}) => {
  // Falls in from above the frame with a spin, lands with a small bounce, then turns slowly (the world keeps moving).
  const fall = ramp(f, at, at + 12, ease.in);
  const bounce = f < at + 12 ? 0 : Math.sin(ramp(f, at + 12, at + 22, ease.out) * Math.PI) * 0.18;
  const y = 3.4 * (1 - fall) + bounce;
  const spin = (1 - ramp(f, at, at + 20, ease.out)) * Math.PI * 3;
  const idle = Math.sin((f - at) / 26) * 0.22 + (f - at) * 0.004;
  const dim = 0.45 * ramp(f, dimAt, dimAt + 10);
  return <BitcoinCoin symbol={symbol} dim={dim} scale={0.86} position={[0, y, 0]} rotation={[0.08, spin + idle, 0]} />;
};

// ---------------------------------------------------------------------------------------------------------------

const N = 200;
const R = 0.5;
const H = 0.06;
/** The column sits left of centre (screen x ≈ 330) so the number column on the right stays clear. */
const LOOK_X = 0.49;

export type TowerTimes = {start: number; grow: number; full: number; reveal: number; end: number};

export const towerCount = (f: number, t: TowerTimes) => (f < t.grow ? 1 : Math.max(1, Math.round(1 + (N - 1) * Math.pow(ramp(f, t.grow, t.full, (x) => x), 1.8))));

export const Tower = ({t}: {t: TowerTimes}) => {
  const f = useCurrentFrame();
  const count = towerCount(f, t);
  const top = count * H;
  // Crane: the camera rides the top of the column; then it pulls far back to show the whole column.
  const keys: CamKey[] = useMemo(() => {
    const k: CamKey[] = [
      {f: t.start, pos: [LOOK_X + 0.5, 1.9, 6.4], look: [LOOK_X, 0.1, 0], fov: 40},
      {f: t.grow, pos: [LOOK_X + 0.2, 1.7, 6.2], look: [LOOK_X, 0.15, 0], fov: 40, ease: 'linear'},
    ];
    for (let g = t.grow + 2; g <= t.full; g += 2) {
      const tp = towerCount(g, t) * H;
      k.push({f: g, pos: [LOOK_X, tp + 1.3, 6.2], look: [LOOK_X, tp - 0.35, 0], fov: 40, ease: 'linear'});
    }
    const full = N * H;
    k.push({f: t.reveal + 26, pos: [3.1, 5.6, 31], look: [2.9, 4.6, 0], fov: 40, ease: 'inOut'});
    k.push({f: t.end, pos: [3.3, 5.5, 32.5], look: [2.9, 4.6, 0], fov: 40, ease: 'linear'});
    return k;
  }, [t]);
  return (
    <ThreeCanvas width={1080} height={1920} style={{position: 'absolute', inset: 0}} gl={{antialias: true, alpha: true}}>
      <Env light={false} exposure={1.1} />
      <KeyedCamera keys={keys} />
      <Column count={count} f={f} t={t} top={top} />
    </ThreeCanvas>
  );
};

const Column = ({count, f, t, top}: {count: number; f: number; t: TowerTimes; top: number}) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(R, R, H * 0.94, 64), []);
  const mats = useMemo(() => {
    const ridges = ridgeNormalMap(180);
    ridges.repeat.set(1, 1);
    const side = new THREE.MeshPhysicalMaterial({color: '#E8B64C', metalness: 1, roughness: 0.24, normalMap: ridges, normalScale: new THREE.Vector2(0.5, 0.5), clearcoat: 0.3});
    const face = new THREE.MeshStandardMaterial({color: '#D9A441', metalness: 0.85, roughness: 0.5, envMapIntensity: 0.6});
    return [side, face, face];
  }, []);
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(geo, mats, N);
    m.frustumCulled = false;
    return m;
  }, [geo, mats]);
  // No floor plane (its horizon cut the frame): a soft blue pool of light under the column grounds it instead.
  const pool = useMemo(
    () =>
      canvasTexture(512, 512, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        g.addColorStop(0, 'rgba(41,151,255,0.55)');
        g.addColorStop(0.35, 'rgba(22,119,255,0.18)');
        g.addColorStop(1, 'rgba(22,119,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }).texture,
    [],
  );
  const d = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    const on = i < count;
    // The newest few coins are still dropping onto the stack.
    const age = count - 1 - i;
    const drop = on && f >= t.grow && f < t.full + 6 && age < 4 ? (4 - age) * 0.06 : 0;
    // Tiny deterministic jitter so the column reads as stacked coins, not a cylinder.
    const jx = Math.sin(i * 12.9898) * 0.012;
    const jz = Math.cos(i * 78.233) * 0.012;
    d.position.set(jx, H * (i + 0.5) + drop, jz);
    d.rotation.set(0, i * 0.37, 0);
    d.scale.setScalar(on ? 1 : 0.0001);
    d.updateMatrix();
    mesh.setMatrixAt(i, d.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  void top;
  return (
    <>
      <primitive object={mesh} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
        <planeGeometry args={[7, 7]} />
        <meshBasicMaterial map={pool} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <pointLight position={[2, 3, 4]} intensity={6} color="#9fc6ff" distance={20} />
      <directionalLight position={[-2, 8, 5]} intensity={1.6} color="#ffe2b0" />
    </>
  );
};
