import {useMemo} from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import type {V3} from '../../three/camera';
import {glowTexture, rng} from '../../three/kit';
import {ease} from '../../theme/motion';
import {BitcoinCoin} from '../../three/BitcoinCoin';
import {Fly} from './Fly';
import {Drop, HAIRS, hairBase, hairTip, lobe, Trap, type TrapAssets} from './Trap';
import {T} from './timeline';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e: (t: number) => number = (t) => t) => interpolate(f, [a, b], [0, 1], {...clamp, easing: e});

/** World seconds at a film frame: normal rain, near-frozen after the drop lands, back to full speed for the fly. */
export const worldTime = (f: number) => {
  let t = 0;
  for (let i = 0; i < f; i++) {
    const slow = i >= T.touch && i < T.nope - 2 ? 0.06 : i < T.drop ? 1 : i < T.impact - 7 ? 0.6 : i < T.impact ? 0.4 : i < T.impact + 10 ? 0.62 : i < T.two - 14 ? 0.055 : 1;
    t += slow / 30;
  }
  return t;
};

/** Seconds since the drop landed, in slow motion. */
const sinceImpact = (f: number) => (f <= T.impact ? 0 : worldTime(f) - worldTime(T.impact));

export const snapAt = (f: number) => {
  if (f < T.snap) return 0;
  const k = f - T.snap;
  return k < 6 ? [0.1, 0.32, 0.66, 0.97, 1.06, 0.97][k] : 1 + 0.02 * Math.sin(k * 1.4) * Math.exp(-k / 4);
};

export const TIP = hairTip(0);
export const FLY_HAIR = 1;
export const DROP_R = 0.125;
export const dropAt = (f: number): V3 => {
  // Falls from just over the lens to the hair, faster and faster.
  const t = ramp(f, T.drop - 8, T.impact);
  return [TIP[0] - 0.02, TIP[1] + DROP_R * 0.8 + 1.02 * (1 - Math.pow(t, 1.9)), TIP[2]];
};

/** Where the fly stands: on the left lobe, walking to the second hair. */
export const flyPose = (f: number) => {
  const land = T.impact + 42;
  const walk = ramp(f, land + 6, T.touch2);
  const h = HAIRS[FLY_HAIR];
  const u = h.u + 0.44 * (1 - walk) + 0.13;
  const {p, normal, along} = hairBase(FLY_HAIR, snapAt(f)); // carried by the lobe when it shuts
  const base = new THREE.Vector3(p[0], p[1], u * 1.15 * 1.05);
  const n = new THREE.Vector3(...normal);
  const air = 1 - ramp(f, land - 34, land, ease.out);
  base.addScaledVector(n, 0.004 + air * 1.6).add(new THREE.Vector3(-0.9 * air, 1.1 * air, 1.6 * air));
  return {pos: base, n, along: new THREE.Vector3(...along), walk, air};
};

/** The night bog around any trap: grass, ground, far lights and the rain. */
const Surround = ({cam, slow, mown = false}: {cam: V3; slow: boolean; mown?: boolean}) => {
  const f = useCurrentFrame();
  const wt = worldTime(f);
  const glow = useMemo(() => glowTexture(128, 1.1), []);
  const field = useMemo(() => {
    const r = rng(21);
    const blade = new THREE.ConeGeometry(0.035, 1, 5, 6);
    blade.translate(0, 0.5, 0);
    const p = blade.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + 0.22 * p.getY(i) ** 2);
    blade.computeVertexNormals();
    const N = 900;
    const grass = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.6}), N);
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const a = r() * Math.PI * 2;
      const d = 1.7 + 10 * Math.pow(r(), 0.8);
      o.position.set(Math.cos(a) * d, -1.55, Math.sin(a) * d);
      o.rotation.set((r() - 0.5) * 0.5, r() * 7, (r() - 0.5) * 0.5);
      const h = (0.5 + r() * 1.5 + d * 0.09) * (mown && o.position.x > -1.5 && o.position.z > -0.8 ? 0.3 : 1); // nothing between the lens and the throw
      o.scale.set(1 + r() * 0.8, h, 1 + r() * 0.8);
      o.updateMatrix();
      grass.setMatrixAt(i, o.matrix);
      grass.setColorAt(i, c.setHSL(0.36 + r() * 0.2, 0.5, 0.1 + r() * 0.12));
    }
    grass.frustumCulled = false;
    const lights = Array.from({length: 46}, () => {
      const a = r() * Math.PI * 2;
      const d = 6 + r() * 10;
      return {p: [Math.cos(a) * d, -0.6 + r() * 6.5, Math.sin(a) * d] as V3, s: 0.35 + r() * 1.1, c: r() > 0.8 ? '#ffcf8a' : r() > 0.4 ? '#2997FF' : '#75C7FF', o: 0.12 + r() * 0.3};
    });
    const rain = Array.from({length: 260}, () => ({x: (r() - 0.5) * 9, y: r() * 9, z: (r() - 0.5) * 9, v: 7 + r() * 3, l: 0.16 + r() * 0.24}));
    return {grass, lights, rain};
  }, [mown]);

  const rainMesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 5), new THREE.MeshBasicMaterial({color: '#9fd0ff', transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false}), 260);
    m.frustumCulled = false;
    return m;
  }, []);
  const o = new THREE.Object3D();
  field.rain.forEach((d, i) => {
    const y = ((((d.y - d.v * wt) % 9) + 9) % 9) - 1.6;
    o.position.set(d.x, y, d.z);
    const near = Math.hypot(d.x - cam[0], y - cam[1], d.z - cam[2]) < 1.5; // no streaks across the lens
    o.scale.set(near ? 0 : slow ? 2.2 : 1, near ? 0 : slow ? d.l * 0.22 : d.l * 1.5, near ? 0 : slow ? 2.2 : 1);
    o.updateMatrix();
    rainMesh.setMatrixAt(i, o.matrix);
  });
  rainMesh.instanceMatrix.needsUpdate = true;

  return (
    <>
      <primitive object={field.grass} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.55, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#04100f" roughness={0.28} metalness={0.35} />
      </mesh>
      {field.lights.map((l, i) => (
        <sprite key={i} position={l.p} scale={[l.s, l.s, 1]}>
          <spriteMaterial map={glow} color={l.c} transparent opacity={l.o} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
        </sprite>
      ))}
      <primitive object={rainMesh} />
    </>
  );
};

/** A trap that faces the lens like a mouth. Its hinge runs left to right, so the jaws shut up and down. */
const MOUTH = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0));
const TILT = new THREE.Euler(-0.06, 0, 0.07);
/** The hair the coins touch: middle of the lower jaw. */
const COIN_HAIR = 5;
const COIN_R = 0.42;
export const COIN_TIP = new THREE.Vector3(...hairTip(COIN_HAIR)).applyMatrix4(MOUTH).applyEuler(TILT);
const TAP = COIN_TIP.clone().add(new THREE.Vector3(0.02, 0.35, 0.18)); // its lower edge on the tip of the hair

/**
 * One coin, always in the picture: thrown in, it taps the hair and is let go, hangs by the lens, and is thrown again.
 * The second touch gets it caught.
 */
const START = new THREE.Vector3(1.5, 0.62, 3.35);
const HANG = new THREE.Vector3(1.75, 0.75, 3.9);
export const coinAt = (f: number): {p: THREE.Vector3; r: [number, number, number]} => {
  if (f < T.touch) {
    const t = ramp(f, -4, T.touch);
    const p = START.clone().lerp(TAP, t);
    p.y += 0.5 * Math.sin(Math.PI * t);
    return {p, r: [-0.1 - 0.9 * t, 0.75 - 0.35 * t + Math.PI * 2 * t, 0.15]};
  }
  if (f < T.lob) {
    const slow = ramp(f, T.touch, T.nope, ease.out);
    const go = ramp(f, T.nope - 3, T.lob - 6, ease.inOut);
    const p = TAP.clone().add(new THREE.Vector3(0.12 * slow, 0.34 * slow, 0.42 * slow)).lerp(HANG, go);
    p.y += 0.55 * Math.sin(Math.PI * go);
    return {p, r: [-1.0 + 0.95 * slow, 0.4 + 0.35 * slow - Math.PI * 2 * go, 0.15]};
  }
  if (f < T.bite) {
    const back = ramp(f, T.lob, T.lob + 12, ease.inOut) * (1 - ramp(f, T.lob + 12, T.lob + 18));
    const t = ramp(f, T.lob + 12, T.bite, ease.in);
    const p = HANG.clone().add(new THREE.Vector3(0.12 * back, 0.06 * back, 0.22 * back)).lerp(TAP, t);
    p.y += 0.4 * Math.sin(Math.PI * t);
    return {p, r: [-0.05 - 0.9 * t, 0.75 + 0.35 * back + Math.PI * 4 * t, 0.15]};
  }
  const k = f - T.bite;
  const j = Math.exp(-k / 30);
  return {p: new THREE.Vector3(0.5 + 0.03 * j * Math.sin(k * 2.1), -0.02 + 0.03 * j * Math.sin(k * 2.9), 0.98), r: [0.1 * j * Math.sin(k * 1.7), 0.62 + 0.1 * j * Math.sin(k * 1.3), 0.25 + 0.14 * j * Math.sin(k * 2.3)]};
};

export const Maw = ({assets, symbol, cam}: {assets: TrapAssets; symbol: THREE.Shape[]; cam: V3}) => {
  const f = useCurrentFrame();
  const k = f - T.bite;
  // One touch: the jaws tense, think about it, and stay open.
  const tense = 0.085 * ramp(f, T.touch + 3, T.touch + 12, ease.out) * (1 - ramp(f, T.nope - 3, T.nope + 6, ease.inOut)) * (1 + 0.16 * Math.sin(f * 1.9));
  const snap = k < 0 ? tense : k < 4 ? [0.3, 0.86, 1.07, 0.96][k] : 1 + 0.045 * Math.sin(k * 0.95) * Math.exp(-k / 22); // it keeps squeezing
  const lunge = ramp(f, T.bite - 2, T.bite + 3, ease.in) * (1 - 0.7 * ramp(f, T.bite + 4, T.bite + 16, ease.out));
  const coin = coinAt(f);
  const hit = f >= T.touch ? Math.exp(-(f - T.touch) / 11) * Math.cos((f - T.touch) * 0.55) : 0;
  const ring = ramp(f, T.touch, T.touch + 24, ease.out);
  const base = hairBase(COIN_HAIR, snap);
  return (
    <group>
      <hemisphereLight args={['#5b9dff', '#0a1a10', 0.8]} />
      <directionalLight position={[-4, 6, -5]} intensity={4} color="#6fb2ff" />
      <directionalLight position={[3, 5, 6]} intensity={2} color="#fff0e0" />
      <pointLight position={[0, 0.1, 0.55]} intensity={3.2 * (1 - 0.6 * Math.min(1, snap))} distance={4} color="#ff4a5e" />
      <group position={[0, 0, 0.95 * lunge]} rotation={[TILT.x - 0.12 * lunge, 0, TILT.z]}>
        <group matrixAutoUpdate={false} matrix={MOUTH}>
          <Trap assets={assets} snap={snap} bend={[{hair: COIN_HAIR, amount: 1.1 * hit, dir: [-0.5, 0, 0.5]}]} glow={0.12 + (f >= T.touch ? 0.6 * Math.exp(-(f - T.touch) / 8) : 0)} />
          {/* the touch runs out over the skin */}
          {ring > 0 && ring < 1 && (
            <mesh position={[base.p[0] + base.normal[0] * 0.06, base.p[1] + base.normal[1] * 0.06, base.p[2]]} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...base.normal).normalize())} scale={0.1 + ring * 1.1}>
              <ringGeometry args={[0.92, 1, 72]} />
              <meshBasicMaterial color={[1.2, 2.8, 5]} transparent opacity={(1 - ring) * 0.95} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </mesh>
          )}
        </group>
        <mesh position={[0, -0.5, -1.5]} rotation={[0.5, 0, 0]} scale={[0.34, 0.06, 1.5]} material={assets.outside}><sphereGeometry args={[1, 32, 16]} /></mesh>
      </group>
      <group position={[coin.p.x, coin.p.y, coin.p.z + (k >= 0 ? 0.95 * lunge : 0)]} rotation={coin.r} scale={COIN_R}>
        <BitcoinCoin symbol={symbol} glow={0.8} />
      </group>
      <Surround cam={cam} slow={f >= T.touch && f < T.nope - 2} mown />
    </group>
  );
};

export const Bog = ({assets, cam}: {assets: TrapAssets; cam: V3}) => {
  const f = useCurrentFrame();
  const soft = useMemo(() => glowTexture(128, 2.6), []);

  const {splash, dew} = useMemo(() => {
    const r = rng(33);
    const splash = Array.from({length: 40}, (_, i) => {
      const a = (i / 40) * Math.PI * 2 + r() * 0.3;
      const s = 0.75 + r() * 0.75;
      return {v: [Math.cos(a) * s, 1.0 + r() * 1.5, Math.sin(a) * s] as V3, r: 0.01 + 0.03 * r() * r()};
    });
    const dew = Array.from({length: 30}, () => ({u: -0.8 + 1.6 * r(), v: 0.25 + 0.7 * r(), side: (r() > 0.5 ? 1 : -1) as 1 | -1, r: 0.014 + r() * 0.026}));
    return {splash, dew};
  }, []);
  const snap = snapAt(f);
  const s = sinceImpact(f);
  const hit = f >= T.impact;
  const wobble = hit ? Math.exp(-(f - T.impact) / 26) * Math.cos((f - T.impact) * 0.32) : 0;
  const fly = flyPose(f);
  const touch = f >= T.touch2 - 3 ? Math.min(1, (f - T.touch2 + 3) / 4) : 0;
  const flyQ = useMemo(() => new THREE.Quaternion(), []);
  {
    const up = fly.n.clone().normalize();
    const fwd = new THREE.Vector3(0.1, 0.12, -1);
    fwd.addScaledVector(up, -fwd.dot(up)).normalize();
    const side = new THREE.Vector3().crossVectors(up, fwd);
    flyQ.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, up, fwd));
  }
  const wet = hairBase(0, 0);
  const ring = hit ? ramp(f, T.impact, T.impact + 40, ease.out) : 0;

  return (
    <group>
      <hemisphereLight args={['#5b9dff', '#0a1a10', 0.75]} />
      {/* moon from behind: rims the teeth */}
      <directionalLight position={[-3.5, 6, -6]} intensity={3.6} color="#6fb2ff" />
      <directionalLight position={[4, 5, 5]} intensity={1.5} color="#fff0e0" />
      <pointLight position={[0, 0.55, 0]} intensity={2.4 * (1 - snap * 0.55)} distance={3.4} color="#ff4a5e" />
      <pointLight position={[1.2, 2.2, 1.8]} intensity={2.2} distance={7} color="#bfe0ff" />
      <Trap assets={assets} snap={snap} bend={[{hair: 0, amount: 0.75 * wobble + (hit ? 0 : 0), dir: [0.5, -0.4, 0.8]}, {hair: FLY_HAIR, amount: touch * 0.8, dir: [0, 0, -1]}]} glow={hit ? 0.5 * Math.exp(-(f - T.impact) / 9) : 0} />
      {/* the leaf that carries the trap */}
      <mesh position={[0, -0.6, -1.95]} rotation={[-0.42, 0, 0]} scale={[0.5, 0.05, 1.05]} material={assets.outside}><sphereGeometry args={[1, 40, 20]} /></mesh>
      <mesh position={[0, -0.03, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.7]} material={assets.outside}><capsuleGeometry args={[0.07, 2.2, 8, 20]} /></mesh>
      {[[-4.2, -0.9, -3.4, 0.5, 0.9], [3.9, -0.7, -4.4, -0.7, 1.05], [-3.0, -1.0, 3.4, 2.1, 0.8], [4.6, -0.8, 1.6, 1.3, 0.85]].map(([x, y, z, ry, k], i) => (
        <group key={i} position={[x, y, z]} rotation={[0, ry, 0.12]} scale={k}>
          <Trap assets={assets} snap={0} />
        </group>
      ))}
      <Surround cam={cam} slow={f >= T.impact - 7 && f < T.two - 14} />
      {/* dew on the lobes */}
      {snap < 0.2 && dew.map((d, i) => <Drop key={i} at={hairBaseAt(d.u, d.v, d.side)} r={d.r} />)}
      {!hit && <Drop at={dropAt(f)} r={DROP_R} stretch={0.35 + 0.4 * ramp(f, 0, T.impact)} />}
      {hit && s < 1.4 && splash.map((d, i) => {
        const p: V3 = [TIP[0] + d.v[0] * (0.05 + s * 1.7), TIP[1] - 0.12 + d.v[1] * s * 1.9 - 4.4 * s * s, TIP[2] + d.v[2] * (0.05 + s * 1.7)];
        return <Drop key={i} at={p} r={d.r * Math.min(1, s / 0.13)} stretch={0.5} />;
      })}
      {hit && f < T.two && <Drop at={[wet.p[0] + wet.normal[0] * 0.05 + s * 0.02, wet.p[1] + wet.normal[1] * 0.05 - s * 0.1, wet.p[2]]} r={0.085 * ramp(f, T.impact, T.impact + 8, ease.out)} />}
      {/* the touch, as a ring of light that runs out over the skin */}
      {hit && ring < 1 && (
        <mesh position={[wet.p[0] + wet.normal[0] * 0.05, wet.p[1] + wet.normal[1] * 0.05, wet.p[2]]} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...wet.normal).normalize())} scale={0.1 + ring * 0.95}>
          <ringGeometry args={[0.93, 1, 72]} />
          <meshBasicMaterial color={[0.9, 2.4, 5]} transparent opacity={(1 - ring) * 0.9} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      )}
      {touch > 0 && f < T.snap + 3 && (
        <sprite position={hairTip(FLY_HAIR)} scale={[0.26 * touch, 0.26 * touch, 1]}><spriteMaterial map={soft} color={[0.4, 1.8, 1.3]} transparent opacity={0.7 * Math.exp(-Math.max(0, f - T.touch2) / 7)} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
      )}
      {f > T.impact + 6 && (
        <group position={fly.pos} quaternion={flyQ} scale={0.85}>
          <Fly air={Math.min(1, fly.air * 5)} flap={f % 2 ? 0.75 : -0.15} step={f < T.touch2 ? fly.walk * 5 : 0} />
        </group>
      )}
    </group>
  );
};

const hairBaseAt = (u: number, v: number, side: 1 | -1): V3 => {
  const {p, normal} = lobe(u, v, side, 0);
  return [p[0] + normal[0] * 0.012, p[1] + normal[1] * 0.012, p[2]];
};
