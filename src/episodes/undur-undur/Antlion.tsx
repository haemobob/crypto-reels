import {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from '../../three/camera';
import {rng} from '../../three/kit';
import {Limb} from './Ant';

/** A tube along points whose radius changes along the way. */
const taperTube = (pts: V3[], radii: number[], seg = 60, around = 16) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(curve, seg, 1, around, false);
  const pos = g.attributes.position;
  const c = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    curve.getPointAt(i / seg, c);
    const k = (i / seg) * (radii.length - 1);
    const a = Math.min(radii.length - 2, Math.floor(k));
    const rad = radii[a] + (radii[a + 1] - radii[a]) * (k - a);
    for (let j = 0; j <= around; j++) {
      const q = i * (around + 1) + j;
      pos.setXYZ(q, c.x + (pos.getX(q) - c.x) * rad, c.y + (pos.getY(q) - c.y) * rad, c.z + (pos.getZ(q) - c.z) * rad);
    }
  }
  g.computeVertexNormals();
  return {g, curve};
};

/**
 * An undur-undur (antlion larva). The jaws point up (+y) and open sideways (x); the plump body hangs below the head and
 * curves back (-z). The head's top is at y = 0, the jaw tips at about y = 0.62.
 */
const JAW: V3[] = [[0.115, -0.04, 0], [0.25, 0.1, 0.01], [0.3, 0.29, 0.02], [0.235, 0.47, 0.02], [0.09, 0.6, 0.01]];

const makeAntlion = () => {
  const r = rng(21);
  const jaw = taperTube(JAW, [0.052, 0.046, 0.038, 0.027, 0.006]);
  const teeth = [0.42, 0.57, 0.71].map((t, i) => {
    const at = jaw.curve.getPointAt(t);
    const len = [0.1, 0.13, 0.085][i];
    return {a: [at.x - 0.015, at.y, at.z] as V3, b: [at.x - len, at.y + 0.035, at.z] as V3, r: 0.017};
  });
  // the body: a fat, ringed sack
  const body = new THREE.SphereGeometry(1, 72, 72);
  const p = body.attributes.position;
  const col: number[] = [];
  const [c1, c2, c3] = [new THREE.Color('#86705c'), new THREE.Color('#35261c'), new THREE.Color('#c2a585')];
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const t = (y + 1) * 4.5;
    const ring = Math.abs(Math.sin(t * Math.PI));
    const k = 0.93 + 0.1 * ring ** 0.45;
    p.setXYZ(i, x * k, y, z * k);
    const side = Math.abs(Math.sin(Math.atan2(z, x) * 5 + Math.sin(y * 9)));
    c.copy(c1).lerp(c2, 0.75 * (1 - ring ** 0.6)).lerp(c3, 0.45 * ring * side);
    col.push(c.r, c.g, c.b);
  }
  body.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  body.computeVertexNormals();
  const head = new THREE.SphereGeometry(1, 48, 36);
  const q = head.attributes.position;
  for (let i = 0; i < q.count; i++) {
    // squarer than a ball, broad at the front where the jaws sit
    const [x, y, z] = [q.getX(i), q.getY(i), q.getZ(i)];
    const s = (v: number) => Math.sign(v) * Math.abs(v) ** 0.72;
    q.setXYZ(i, s(x) * (0.86 + 0.16 * y), s(y), s(z) * 0.95);
  }
  head.computeVertexNormals();
  const hair = new THREE.ConeGeometry(0.0042, 1, 5);
  hair.translate(0, 0.5, 0);
  const N = 520;
  const bristles = new THREE.InstancedMesh(hair, new THREE.MeshStandardMaterial({color: '#2a1a10', roughness: 0.6}), N);
  const o = new THREE.Object3D();
  const Y = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < N; i++) {
    const a = r() * Math.PI * 2;
    const row = Math.floor(r() * 8);
    const h = Math.min(0.96, Math.max(-0.97, ((row + 0.5) / 4.5 - 1) + (r() - 0.5) * 0.05));
    const w = Math.sqrt(1 - h * h);
    const n = new THREE.Vector3(Math.cos(a) * w, h, Math.sin(a) * w);
    o.position.set(n.x * BODY.r[0], n.y * BODY.r[1], n.z * BODY.r[2]);
    n.set(n.x / BODY.r[0], n.y / BODY.r[1] + 0.5, n.z / BODY.r[2]).normalize();
    o.quaternion.setFromUnitVectors(Y, n);
    o.scale.set(1, 0.05 + r() * 0.07, 1);
    o.updateMatrix();
    bristles.setMatrixAt(i, o.matrix);
  }
  bristles.frustumCulled = false;
  bristles.castShadow = true;
  const mat = (color: string, rough: number, coat = 0.3) => new THREE.MeshPhysicalMaterial({color, roughness: rough, clearcoat: coat, clearcoatRoughness: 0.3});
  return {
    jaw: jaw.g,
    teeth,
    body,
    head,
    bristles,
    ball: new THREE.SphereGeometry(1, 24, 18),
    horn: mat('#4e1b08', 0.28, 0.9),
    tip: mat('#170604', 0.2, 1),
    skin: new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.72, clearcoat: 0.12, sheen: 0.5, sheenColor: new THREE.Color('#ffb070')}),
    plate: mat('#4a2f1e', 0.5, 0.3),
    leg: mat('#5e4129', 0.55),
    eye: mat('#050507', 0.1, 1),
  };
};
const BODY = {c: [0, -1.08, -0.16] as V3, r: [0.44, 0.6, 0.36] as V3};

/** `open` 1 = jaws wide, 0 = tips crossed; `body` false = only the head and jaws (the rest is under the sand). */
export const Antlion = ({open = 1, body = true, time = 0}: {open?: number; body?: boolean; time?: number}) => {
  const m = useMemo(makeAntlion, []);
  const swing = -0.3 * (1 - open) + 0.2 * open;
  return (
    <group>
      {([1, -1] as const).map((s) => (
        <group key={s} scale={[s, 1, 1]}>
          <group position={[0.115, -0.04, s * 0.03 * (1 - open)]} rotation={[0, s * 0.12 * (1 - open), -swing]}>
            <group position={[-0.115, 0.04, 0]}>
              <mesh castShadow receiveShadow geometry={m.jaw} material={m.horn} />
              {m.teeth.map((t, i) => <Limb key={i} a={t.a} b={t.b} r0={t.r} r1={0.003} material={m.tip} />)}
            </group>
          </group>
          {/* six tiny eyes on a knob beside each jaw */}
          <mesh castShadow geometry={m.ball} material={m.plate} position={[0.165, -0.075, 0.06]} scale={0.036} />
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} geometry={m.ball} material={m.eye} position={[0.168 + 0.026 * Math.cos(i * 1.25), -0.055 + 0.012 * (i % 2), 0.068 + 0.026 * Math.sin(i * 1.25)]} scale={0.0105} />
          ))}
          <Limb a={[0.12, -0.04, 0.05]} b={[0.24, 0.08, 0.13 + 0.01 * Math.sin(time * 8)]} r0={0.008} r1={0.003} material={m.leg} />
        </group>
      ))}
      <mesh castShadow receiveShadow geometry={m.head} material={m.plate} position={[0, -0.17, -0.01]} scale={[0.19, 0.17, 0.1]} />
      {body && (
        <>
          <mesh castShadow geometry={m.ball} material={m.plate} position={[0, -0.43, -0.03]} scale={[0.19, 0.2, 0.15]} />
          <group position={BODY.c} rotation={[0.16, 0, 0]}>
            <mesh castShadow receiveShadow geometry={m.body} material={m.skin} scale={BODY.r} />
            <primitive object={m.bristles} />
          </group>
          {([1, -1] as const).map((s) =>
            [0, 1, 2].map((i) => {
              const w = 0.03 * Math.sin(time * 7 + i * 2 + s);
              const hip: V3 = [s * 0.13, -0.33 - i * 0.09, 0.05];
              const knee: V3 = [s * (0.42 + i * 0.08), -0.22 - i * 0.17 + w, 0.19];
              const foot: V3 = [s * (0.56 + i * 0.08), -0.48 - i * 0.27 + w, 0.2];
              return (
                <group key={`${s}${i}`}>
                  <Limb a={hip} b={knee} r0={0.036} r1={0.026} material={m.leg} />
                  <Limb a={knee} b={foot} r0={0.026} r1={0.01} material={m.leg} />
                </group>
              );
            }),
          )}
        </>
      )}
    </group>
  );
};
