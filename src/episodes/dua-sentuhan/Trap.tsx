import {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from '../../three/camera';
import {canvasTexture, rng} from '../../three/kit';

/**
 * The Venus flytrap, procedural. The hinge runs along z; the two lobes open to -x and +x. `snap` 0 = open, 1 = shut.
 * Like the real plant, shutting is a buckle: the lobes bow outwards when open and flip to a hollow pocket when shut.
 */
const HALF = 1.15; // half length of the hinge
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const reach = (u: number) => 1.28 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.5);

/** A point of the lobe: u -1..1 along the hinge, v 0..1 from hinge to rim. angle = the surface direction from vertical. */
export const lobe = (u: number, v: number, side: 1 | -1, snap: number) => {
  const theta = mix(0.68, 0.7, snap);
  const kappa = mix(0.42, -1.1, snap);
  const r = v * reach(u);
  const a = theta + kappa * r;
  const x = (Math.cos(theta) - Math.cos(a)) / kappa;
  const y = (Math.sin(a) - Math.sin(theta)) / kappa;
  // A gentle wave along the rim, so the edge isn't a perfect curve.
  const wave = 0.035 * Math.sin(u * 9 + side) * v * v * (1 - snap * 0.6);
  const p: V3 = [side * (x + 0.02) + side * wave, y + 0.4 * wave, u * HALF * (1 + 0.1 * v)];
  /** Towards the inside of the trap. */
  const normal: V3 = [-side * Math.cos(a), Math.sin(a), 0];
  const along: V3 = [side * Math.sin(a), Math.cos(a), 0];
  return {p, normal, along, a};
};

const NU = 72;
const NV = 30;
const lobeGeometry = (side: 1 | -1, snap: number, offset: number) => {
  const pos = new Float32Array((NU + 1) * (NV + 1) * 3);
  const uv = new Float32Array((NU + 1) * (NV + 1) * 2);
  const idx: number[] = [];
  let i = 0;
  for (let a = 0; a <= NU; a++)
    for (let b = 0; b <= NV; b++) {
      const u = -0.995 + (1.99 * a) / NU;
      const v = b / NV;
      const {p, normal} = lobe(u, v, side, snap);
      const t = offset * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, v + 0.08)));
      pos.set([p[0] - normal[0] * t, p[1] - normal[1] * t, p[2]], i * 3);
      uv.set([a / NU, v], i * 2);
      i++;
    }
  for (let a = 0; a < NU; a++)
    for (let b = 0; b < NV; b++) {
      const k = a * (NV + 1) + b;
      idx.push(k, k + 1, k + NV + 1, k + 1, k + NV + 2, k + NV + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/** Trigger hairs, three per lobe. HAIRS[0] takes the raindrop, HAIRS[1] the fly. */
export const HAIRS: Array<{u: number; v: number; side: 1 | -1}> = [
  {u: -0.28, v: 0.52, side: 1},
  {u: 0.3, v: 0.5, side: -1},
  {u: 0.36, v: 0.5, side: 1},
  {u: 0.03, v: 0.74, side: 1},
  {u: -0.32, v: 0.5, side: -1},
  {u: 0.0, v: 0.74, side: -1},
];
const HAIR = 0.27;
export const hairBase = (i: number, snap = 0) => lobe(HAIRS[i].u, HAIRS[i].v, HAIRS[i].side, snap);
export const hairTip = (i: number): V3 => {
  const {p, normal} = hairBase(i);
  return [p[0] + normal[0] * HAIR, p[1] + normal[1] * HAIR, p[2]];
};

/** Skin of the inside, as on the real plant: green at the hinge, salmon red in the middle, a broad green rim; veins and glands. */
const insideSkin = () => {
  const r = rng(7);
  const W = 1024;
  const H = 768;
  const color = canvasTexture(W, H, (g) => {
    const grad = g.createLinearGradient(0, H, 0, 0); // v = 0 (hinge) is the canvas bottom
    grad.addColorStop(0, '#5f7a2a');
    grad.addColorStop(0.1, '#8a3a30');
    grad.addColorStop(0.3, '#b32c3c');
    grad.addColorStop(0.55, '#c9434a');
    grad.addColorStop(0.72, '#cf6a50');
    grad.addColorStop(0.84, '#b89a4c');
    grad.addColorStop(0.93, '#8fae45');
    grad.addColorStop(1, '#7fa63c');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) {
      const x = (i + 0.5) * (W / 46);
      g.strokeStyle = `rgba(70,4,18,${0.16 + r() * 0.16})`;
      g.lineWidth = 2 + r() * 3;
      g.beginPath();
      g.moveTo(W / 2 + (x - W / 2) * 0.92, H);
      g.bezierCurveTo(x + (r() - 0.5) * 22, H * 0.66, x + (r() - 0.5) * 22, H * 0.33, x, H * 0.07);
      g.stroke();
    }
    for (let i = 0; i < 5200; i++) {
      const y = H * (0.13 + 0.85 * r());
      g.fillStyle = r() > 0.35 ? `rgba(66,3,16,${0.2 + r() * 0.35})` : `rgba(255,170,150,${0.12 + r() * 0.2})`;
      g.beginPath();
      g.arc(r() * W, y, 1.2 + r() * 2.2, 0, 7);
      g.fill();
    }
  }).texture;
  const bump = canvasTexture(W, H, (g) => {
    g.fillStyle = '#808080';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 7600; i++) {
      const x = r() * W;
      const y = r() * H;
      const s = 2 + r() * 3.4;
      const k = g.createRadialGradient(x, y, 0, x, y, s);
      k.addColorStop(0, 'rgba(255,255,255,0.75)');
      k.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = k;
      g.fillRect(x - s, y - s, s * 2, s * 2);
    }
  }).texture;
  bump.colorSpace = THREE.NoColorSpace;
  return {color, bump};
};

/** The outside of a lobe: leaf green, parallel veins, a red blush towards the rim. */
const leafSkin = () => {
  const r = rng(19);
  return canvasTexture(1024, 512, (g, W, H) => {
    const grad = g.createLinearGradient(0, H, 0, 0);
    grad.addColorStop(0, '#3f7426');
    grad.addColorStop(0.6, '#6aa03a');
    grad.addColorStop(1, '#93b24a');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) {
      const x = (i + 0.5) * (W / 60);
      g.strokeStyle = i % 3 ? `rgba(28,62,14,${0.22 + r() * 0.2})` : `rgba(196,214,120,${0.2 + r() * 0.15})`;
      g.lineWidth = 2 + r() * 4;
      g.beginPath();
      g.moveTo(W / 2 + (x - W / 2) * 0.9, H);
      g.bezierCurveTo(x + (r() - 0.5) * 14, H * 0.6, x + (r() - 0.5) * 14, H * 0.3, x, 0);
      g.stroke();
    }
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(150,52,44,${0.05 + r() * 0.12})`;
      g.beginPath();
      g.arc(r() * W, H * r() * 0.6, 3 + r() * 12, 0, 7);
      g.fill();
    }
  }).texture;
};

/** A tooth: a slender cone, base at the origin, pointing to +y and hooked towards +x. */
const toothGeometry = () => {
  // Closed, rounded base, so no cut end shows where it grows out of the rim.
  const prof = [[0.001, -0.07], [0.02, -0.055], [0.036, 0], [0.038, 0.06], [0.031, 0.25], [0.021, 0.52], [0.012, 0.78], [0.005, 0.95], [0.0005, 1]];
  const g = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 12);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + 0.16 * Math.max(0, p.getY(i)) ** 2);
  g.computeVertexNormals();
  return g;
};

export type TrapAssets = ReturnType<typeof makeTrapAssets>;
export const makeTrapAssets = () => {
  const skin = insideSkin();
  return {
    tooth: toothGeometry(),
    inside: new THREE.MeshPhysicalMaterial({map: skin.color, bumpMap: skin.bump, bumpScale: 2.2, roughness: 0.58, clearcoat: 0.28, clearcoatRoughness: 0.35, envMapIntensity: 0.3, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: skin.color, emissiveIntensity: 0.12}),
    outside: new THREE.MeshPhysicalMaterial({map: leafSkin(), roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.4, side: THREE.DoubleSide, emissive: '#1d3a12', emissiveIntensity: 0.5}),
    toothMat: new THREE.MeshPhysicalMaterial({color: '#b7c95a', roughness: 0.35, clearcoat: 0.6, emissive: '#5e6d1c', emissiveIntensity: 0.35}),
    hairMat: new THREE.MeshPhysicalMaterial({color: '#ffd9c9', roughness: 0.3, clearcoat: 0.8, emissive: '#ff9a86', emissiveIntensity: 0.4}),
    hair: (() => {
      const g = new THREE.CylinderGeometry(0.0035, 0.013, HAIR, 10, 8);
      g.translate(0, HAIR / 2, 0);
      return g;
    })(),
  };
};

const TEETH = 21;
const X = new THREE.Vector3();
const Y = new THREE.Vector3();
const Z = new THREE.Vector3();
const basis = (y: V3, xHint: V3) => {
  Y.set(...y).normalize();
  X.set(...xHint);
  X.addScaledVector(Y, -X.dot(Y)).normalize();
  Z.crossVectors(X, Y);
  return new THREE.Matrix4().makeBasis(X, Y, Z);
};

const teethMatrices = (snap: number) => {
  const out: THREE.Matrix4[] = [];
  for (const side of [1, -1] as const)
    for (let i = 0; i < TEETH; i++) {
      const u = -0.93 + (1.86 * (i + (side > 0 ? 0.25 : 0.75))) / TEETH;
      const {p, a, normal} = lobe(u, 1, side, snap);
      const b = a - mix(0.12, 0.62, snap); // lean in, so shut teeth cross over
      const len = 0.62 * (0.5 + 0.5 * reach(u));
      const dir: V3 = [side * Math.sin(b), Math.cos(b), u * mix(0.55, 0.35, snap)];
      const m = basis(dir, [-side, 0.2, 0]);
      m.scale(new THREE.Vector3(1, len, 1));
      m.setPosition(p[0] - normal[0] * 0.02, p[1] - normal[1] * 0.02, p[2]);
      out.push(m);
    }
  return out;
};

/** `bend` tips one hair over (0–1). */
export const Trap = ({assets, snap, bend = [], glow}: {assets: TrapAssets; snap: number; bend?: Array<{hair: number; amount: number; dir?: V3}>; glow?: number}) => {
  const s = Math.round(snap * 400) / 400;
  const geo = useMemo(() => ({ri: lobeGeometry(1, s, 0), ro: lobeGeometry(1, s, 0.055), li: lobeGeometry(-1, s, 0), lo: lobeGeometry(-1, s, 0.055)}), [s]);
  const teeth = useMemo(() => {
    const m = new THREE.InstancedMesh(assets.tooth, assets.toothMat, TEETH * 2);
    teethMatrices(s).forEach((x, i) => m.setMatrixAt(i, x));
    m.instanceMatrix.needsUpdate = true;
    m.frustumCulled = false;
    return m;
  }, [assets, s]);
  if (glow !== undefined) assets.inside.emissiveIntensity = 0.12 + glow; // the background traps leave it alone
  return (
    <group>
      <mesh geometry={geo.ri} material={assets.inside} frustumCulled={false} />
      <mesh geometry={geo.li} material={assets.inside} frustumCulled={false} />
      <mesh geometry={geo.ro} material={assets.outside} frustumCulled={false} />
      <mesh geometry={geo.lo} material={assets.outside} frustumCulled={false} />
      <primitive object={teeth} />
      {HAIRS.map((h, i) => {
        const {p, normal} = hairBase(i, s);
        const b = bend.find((x) => x.hair === i);
        const push = b?.dir ?? [0, 0, 1];
        const k = (b?.amount ?? 0) * 1.1;
        const m = basis([normal[0] + push[0] * k, normal[1] + push[1] * k, normal[2] + push[2] * k], [0, 0, 1]);
        m.setPosition(...p);
        return <mesh key={i} geometry={assets.hair} material={assets.hairMat} matrixAutoUpdate={false} matrix={m} frustumCulled={false} />;
      })}
    </group>
  );
};

/**
 * A drop of water. A ball of water is a lens: it shows the world upside down (sky at the bottom, the red trap on top),
 * with a dark rim and a sharp moon glint. Drawn that way instead of with a costly refraction pass.
 */
const waterMaterial = new THREE.ShaderMaterial({
  transparent: true,
  uniforms: {o: {value: 1}},
  vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 m = modelViewMatrix*vec4(position,1.0); v = normalize(-m.xyz); n = normalize(normalMatrix*normal); gl_Position = projectionMatrix*m; }',
  fragmentShader: `
    varying vec3 n; varying vec3 v; uniform float o;
    void main(){
      vec3 N = normalize(n); vec3 V = normalize(v);
      float c = max(dot(N, V), 0.0);
      float y = -N.y;
      vec3 trap = vec3(0.30, 0.015, 0.05);
      vec3 mid = vec3(0.03, 0.13, 0.36);
      vec3 sky = vec3(0.42, 0.80, 1.55);
      vec3 col = mix(trap, mid, smoothstep(-0.75, -0.15, y));
      col = mix(col, sky, smoothstep(0.05, 0.85, y));
      col *= mix(0.12, 1.0, smoothstep(0.05, 0.62, c));
      vec3 R = reflect(-V, N);
      col += vec3(5.0, 6.0, 7.0) * pow(max(dot(R, normalize(vec3(-0.45, 0.75, 0.55))), 0.0), 260.0);
      col += vec3(1.2, 1.9, 3.0) * pow(max(dot(R, normalize(vec3(0.7, 0.35, 0.45))), 0.0), 60.0);
      col += vec3(0.25, 0.55, 1.1) * pow(1.0 - c, 4.0);
      gl_FragColor = vec4(col, o * mix(0.98, 0.9, c));
    }`,
});
const BALL = new THREE.SphereGeometry(1, 36, 24);
export const Drop = ({at, r = 0.13, stretch = 0}: {at: V3; r?: number; stretch?: number}) => (
  <mesh geometry={BALL} material={waterMaterial} position={at} scale={[r * (1 - stretch * 0.22), r * (1 + stretch * 0.45), r * (1 - stretch * 0.22)]} />
);
