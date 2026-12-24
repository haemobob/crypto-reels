import {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from '../../three/camera';
import {canvasTexture, rng} from '../../three/kit';

/**
 * A housefly, built joint by joint: wings grow out of hinges on the thorax, legs run hip → knee → ankle → foot and
 * stand on y = 0. +z is the nose; the body is about 0.36 long.
 */
const THORAX = {c: [0, 0.125, 0.03] as V3, r: [0.086, 0.08, 0.1] as V3};
const ABDOMEN = {c: [0, 0.112, -0.125] as V3, r: [0.09, 0.078, 0.135] as V3};
const HEAD = {c: [0, 0.122, 0.142] as V3, r: [0.062, 0.056, 0.046] as V3};
/** On the thorax surface, up and to the side: where a fly's wing really sits. */
const HINGE: V3 = [0.055, 0.183, 0.045];
const WING = 0.36;

const wingGeometry = (side: 1 | -1) => {
  // a = along the wing from the hinge, b = outwards. Narrow stalk at the hinge, broad towards the tip.
  const s = new THREE.Shape();
  s.moveTo(0, -0.007);
  s.lineTo(0, 0.007);
  s.bezierCurveTo(0.05, 0.022, 0.12, 0.062, 0.2, 0.07);
  s.bezierCurveTo(0.29, 0.076, 0.35, 0.052, WING, 0.012);
  s.bezierCurveTo(0.35, -0.035, 0.28, -0.074, 0.19, -0.07);
  s.bezierCurveTo(0.12, -0.066, 0.075, -0.045, 0.045, -0.022);
  s.lineTo(0, -0.007);
  const g = new THREE.ShapeGeometry(s, 24);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const [a, b] = [p.getX(i), p.getY(i)];
    uv.setXY(i, a / WING, (b + 0.09) / 0.18);
    p.setXYZ(i, side * b, 0.014 * Math.sin((Math.PI * a) / WING) - 0.9 * b * b, -a);
  }
  g.computeVertexNormals();
  return g;
};

const makeFly = () => {
  const r = rng(11);
  const wing = canvasTexture(1024, 512, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(176,208,255,0.26)';
    g.fillRect(0, 0, W, H);
    const root: [number, number] = [0, H / 2];
    g.lineCap = 'round';
    const vein = (y: number, x1: number, w: number, bend: number) => {
      g.strokeStyle = 'rgba(14,20,44,0.92)';
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(...root);
      g.bezierCurveTo(W * 0.22, H / 2 + (y - H / 2) * 0.35, W * 0.5, y + bend, W * x1, y);
      g.stroke();
    };
    vein(H * 0.1, 0.62, 13, 6);
    vein(H * 0.15, 0.84, 9, 8);
    vein(H * 0.3, 0.97, 8, 4);
    vein(H * 0.47, 1, 8, -6);
    vein(H * 0.68, 0.93, 7, -10);
    vein(H * 0.86, 0.66, 7, -8);
    g.lineWidth = 6;
    for (const [x, y0, y1] of [[0.45, 0.24, 0.44], [0.66, 0.44, 0.66], [0.4, 0.6, 0.76]]) {
      g.beginPath();
      g.moveTo(W * x, H * y0);
      g.lineTo(W * (x + 0.03), H * y1);
      g.stroke();
    }
    // the stalk is thick and dark where it meets the body
    const k = g.createLinearGradient(0, 0, W * 0.16, 0);
    k.addColorStop(0, 'rgba(12,16,34,1)');
    k.addColorStop(1, 'rgba(12,16,34,0)');
    g.fillStyle = k;
    g.fillRect(0, 0, W * 0.16, H);
  }).texture;
  const stripes = canvasTexture(256, 512, (g, W, H) => {
    g.fillStyle = '#16323a';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) {
      const y = (i + 0.5) * (H / 6);
      const k = g.createLinearGradient(0, y - 26, 0, y + 26);
      k.addColorStop(0, 'rgba(2,5,9,0)');
      k.addColorStop(0.5, 'rgba(2,5,9,0.95)');
      k.addColorStop(1, 'rgba(2,5,9,0)');
      g.fillStyle = k;
      g.fillRect(0, y - 26, W, 52);
    }
  }).texture;
  const facets = canvasTexture(512, 512, (g, W, H) => {
    g.fillStyle = '#404040';
    g.fillRect(0, 0, W, H);
    const s = 13;
    for (let y = 0; y < H / (s * 0.87); y++)
      for (let x = 0; x < W / s; x++) {
        const k = g.createRadialGradient((x + (y % 2) / 2) * s, y * s * 0.87, 0, (x + (y % 2) / 2) * s, y * s * 0.87, s * 0.55);
        k.addColorStop(0, '#ffffff');
        k.addColorStop(1, 'rgba(64,64,64,0)');
        g.fillStyle = k;
        g.fillRect((x - 1) * s, (y - 1) * s * 0.87, s * 3, s * 3);
      }
  }).texture;
  facets.colorSpace = THREE.NoColorSpace;

  const hair = new THREE.ConeGeometry(0.0016, 1, 4);
  hair.translate(0, 0.5, 0);
  const N = 300;
  const fur = new THREE.InstancedMesh(hair, new THREE.MeshStandardMaterial({color: '#0a0f16', roughness: 0.6}), N);
  const o = new THREE.Object3D();
  const Y = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < N; i++) {
    const part = i < 130 ? THORAX : i < 240 ? ABDOMEN : HEAD;
    const a = r() * Math.PI * 2;
    const h = part === HEAD ? 0.3 + 0.7 * r() : -0.25 + 1.25 * r();
    const q = Math.sqrt(Math.max(0, 1 - h * h));
    const n = new THREE.Vector3(Math.cos(a) * q, h, Math.sin(a) * q);
    o.position.set(part.c[0] + n.x * part.r[0] * 0.98, part.c[1] + n.y * part.r[1] * 0.98, part.c[2] + n.z * part.r[2] * 0.98);
    n.set(n.x / part.r[0], n.y / part.r[1], n.z / part.r[2]).normalize();
    n.z -= 0.75; // combed backwards
    o.quaternion.setFromUnitVectors(Y, n.normalize());
    o.scale.set(1, 0.028 + r() * 0.034, 1);
    o.updateMatrix();
    fur.setMatrixAt(i, o.matrix);
  }
  fur.frustumCulled = false;
  return {
    fur,
    ball: new THREE.SphereGeometry(1, 40, 28),
    wingR: wingGeometry(1),
    wingL: wingGeometry(-1),
    shell: new THREE.MeshPhysicalMaterial({color: '#12262c', metalness: 0.65, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 420]}),
    belly: new THREE.MeshPhysicalMaterial({map: stripes, metalness: 0.6, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.25, iridescence: 0.8, iridescenceIOR: 1.6}),
    eye: new THREE.MeshPhysicalMaterial({color: '#c4121f', bumpMap: facets, bumpScale: 1.1, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, emissive: '#7a0712', emissiveIntensity: 0.7}),
    dark: new THREE.MeshPhysicalMaterial({color: '#0b0f17', roughness: 0.42, clearcoat: 0.5}),
    wing: new THREE.MeshPhysicalMaterial({map: wing, transparent: true, side: THREE.DoubleSide, roughness: 0.18, iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessRange: [120, 480], clearcoat: 1, depthWrite: false}),
  };
};

const UP = new THREE.Vector3(0, 1, 0);
/** A tapered limb from a to b. */
const Limb = ({a, b, r0, r1, material}: {a: V3; b: V3; r0: number; r1: number; material: THREE.Material}) => {
  const A = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(A);
  const len = d.length();
  return (
    <group position={a} quaternion={new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())}>
      <mesh material={material} position={[0, len / 2, 0]} scale={[1, len, 1]}><cylinderGeometry args={[r1, r0, 1, 8]} /></mesh>
      <mesh material={material} scale={r0 * 1.12}><sphereGeometry args={[1, 10, 8]} /></mesh>
    </group>
  );
};

const LEGS = [
  {hip: [0.04, 0.075, 0.085], foot: [0.13, 0, 0.215]},
  {hip: [0.05, 0.07, 0.035], foot: [0.205, 0, 0.04]},
  {hip: [0.045, 0.072, -0.02], foot: [0.175, 0, -0.17]},
];

/** `air` 0 = standing with folded wings, 1 = flying (wings out, legs tucked); `flap` -1..1; `step` walks the legs. */
export const Fly = ({air = 0, flap = 0, step = 0}: {air?: number; flap?: number; step?: number}) => {
  const m = useMemo(makeFly, []);
  const mix = (a: number, b: number) => a + (b - a) * air;
  return (
    <group>
      <mesh geometry={m.ball} material={m.shell} position={THORAX.c} scale={THORAX.r} />
      <mesh geometry={m.ball} material={m.belly} position={ABDOMEN.c} scale={[ABDOMEN.r[0], ABDOMEN.r[2], ABDOMEN.r[1]]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={m.ball} material={m.dark} position={[0, 0.122, 0.112]} scale={[0.035, 0.034, 0.03]} />
      <mesh geometry={m.ball} material={m.shell} position={HEAD.c} scale={HEAD.r} />
      <primitive object={m.fur} />
      <Limb a={[0, 0.09, 0.165]} b={[0, 0.045, 0.182]} r0={0.012} r1={0.009} material={m.dark} />
      <mesh geometry={m.ball} material={m.dark} position={[0, 0.04, 0.184]} scale={[0.017, 0.009, 0.013]} />
      {([1, -1] as const).map((s) => (
        <group key={s}>
          <mesh geometry={m.ball} material={m.eye} position={[s * 0.04, 0.133, 0.152]} rotation={[0, s * 0.5, 0]} scale={[0.036, 0.047, 0.039]} />
          <Limb a={[s * 0.011, 0.142, 0.184]} b={[s * 0.019, 0.128, 0.205]} r0={0.0055} r1={0.0035} material={m.dark} />
          <Limb a={[s * 0.019, 0.128, 0.205]} b={[s * 0.036, 0.146, 0.222]} r0={0.0022} r1={0.0008} material={m.dark} />
          {/* the hinge, then the wing growing out of it */}
          <mesh geometry={m.ball} material={m.dark} position={[s * HINGE[0], HINGE[1], HINGE[2]]} scale={[0.019, 0.012, 0.021]} />
          <group position={[s * HINGE[0], HINGE[1] + 0.002, HINGE[2]]} rotation={[0, 0, s * air * (0.25 + flap * 0.85)]}>
            <group rotation={[mix(0.1, 0.02), -s * mix(0.3, 1.25), s * mix(-0.12, 0)]}>
              <mesh geometry={s > 0 ? m.wingR : m.wingL} material={m.wing} />
            </group>
          </group>
          {LEGS.map((l, i) => {
            // Tripod gait: front and back of one side move with the middle of the other.
            const ph = step * Math.PI * 2 + ((i % 2 === 0) === s > 0 ? 0 : Math.PI);
            const foot: V3 = [s * mix(l.foot[0], 0.075), mix(Math.max(0, Math.cos(ph)) * (step ? 0.035 : 0), -0.035 + i * 0.012), mix(l.foot[2] + (step ? Math.sin(ph) * 0.035 : 0), l.foot[2] * 0.6 - 0.05)];
            const hip: V3 = [s * l.hip[0], l.hip[1], l.hip[2]];
            const knee: V3 = [s * mix(l.foot[0] * 0.66, 0.1), mix(0.158, 0.07), hip[2] + (foot[2] - hip[2]) * 0.5];
            const ankle: V3 = [knee[0] + (foot[0] - knee[0]) * 0.82, knee[1] + (foot[1] - knee[1]) * 0.86, knee[2] + (foot[2] - knee[2]) * 0.72];
            return (
              <group key={i}>
                <Limb a={hip} b={knee} r0={0.0125} r1={0.0085} material={m.dark} />
                <Limb a={knee} b={ankle} r0={0.0078} r1={0.005} material={m.dark} />
                <Limb a={ankle} b={foot} r0={0.005} r1={0.0035} material={m.dark} />
              </group>
            );
          })}
        </group>
      ))}
    </group>
  );
};
