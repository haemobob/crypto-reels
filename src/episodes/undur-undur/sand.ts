import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {rng} from '../../three/kit';

/** Depth of every pit, and how wide it is at each leverage: the same depth over a shorter run is a steeper wall. */
export const DEPTH = 1.6;
export const R50 = 2.0;
export const R10 = 3.2;
export const R2 = 5.2;

/* ---------------------------------------------------------------- noise */
const P = (() => {
  const r = rng(77);
  return Array.from({length: 512}, () => r());
})();
const lat = (x: number, y: number) => P[(P[((x % 256) + 256) % 256 | 0] * 255 + (((y % 256) + 256) % 256)) & 511];
const vnoise = (x: number, y: number) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [a, b] = [x - i, y - j];
  const [u, v] = [a * a * (3 - 2 * a), b * b * (3 - 2 * b)];
  return (lat(i, j) * (1 - u) + lat(i + 1, j) * u) * (1 - v) + (lat(i, j + 1) * (1 - u) + lat(i + 1, j + 1) * u) * v - 0.5;
};
export const fbm = (x: number, y: number) => vnoise(x, y) + 0.5 * vnoise(x * 2.1 + 9, y * 2.1) + 0.25 * vnoise(x * 4.3, y * 4.3 + 5);

/* ---------------------------------------------------------------- height */
/** Large dunes on the horizon only; the ground near the pit is almost flat. */
const dunes = (x: number, z: number) => {
  const r = Math.hypot(x, z);
  const far = Math.max(0, Math.min(1, (r - 13) / 16));
  return far * far * (1.4 + 5.4 * Math.abs(vnoise(x * 0.055 + 3, z * 0.075)) + 2.2 * vnoise(x * 0.12, z * 0.1 + 7));
};
/** Gouge: the channel an avalanche leaves, along one direction (angle) of the wall. */
export type Gouge = {a: number; depth: number; width: number};
export const pitHeight = (x: number, z: number, R: number, gouge?: Gouge) => {
  const r = Math.hypot(x, z);
  const s = 1 - r / R;
  const k = 0.05;
  let h = -DEPTH * 0.5 * (s + Math.sqrt(s * s + k * k));
  h += 0.07 * Math.exp(-(((r - R - 0.12) / 0.3) ** 2)); // the thrown-out rim
  const inside = Math.max(0, Math.min(1, s * 6));
  h += fbm(x * 0.9, z * 0.9) * (0.12 - 0.085 * inside) + fbm(x * 3.4, z * 3.4) * 0.022;
  if (gouge && gouge.depth > 0 && r > 0.02) {
    let d = Math.atan2(z, x) - gouge.a;
    d = Math.atan2(Math.sin(d), Math.cos(d)) * Math.max(r, 0.5);
    const w = Math.exp(-((d / gouge.width) ** 2));
    const along = Math.min(1, Math.max(0, (R * 1.07 - r) / 0.35)) * Math.min(1, r / 0.5);
    h -= gouge.depth * w * along * (1 + 0.8 * vnoise(x * 5, z * 5));
    // what slid down piles up at the foot
    h += gouge.depth * 0.9 * Math.exp(-((d / (gouge.width * 1.5)) ** 2)) * Math.exp(-(((r - 0.42) / 0.22) ** 2));
  }
  return h + dunes(x, z);
};

/** A disc of sand with a pit in it; `from`/`to` cut it open. Rings are dense at the pit and stretch to the horizon. */
export const pitGeometry = (R: number, {rings = 170, seg = 220, from = 0, to = Math.PI * 2, far = 60, gouge}: {rings?: number; seg?: number; from?: number; to?: number; far?: number; gouge?: Gouge} = {}) => {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array((rings + 1) * (seg + 1) * 3);
  const near = Math.round(rings * 0.72);
  let k = 0;
  for (let i = 0; i <= rings; i++) {
    const r = i <= near ? (i / near) * (R + 2.4) : R + 2.4 + ((i - near) / (rings - near)) ** 2.4 * far;
    for (let j = 0; j <= seg; j++) {
      const a = from + ((to - from) * j) / seg;
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      pos[k++] = x;
      pos[k++] = pitHeight(x, z, R, gouge);
      pos[k++] = z;
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < rings; i++)
    for (let j = 0; j < seg; j++) {
      const a = i * (seg + 1) + j;
      const b = a + seg + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/** The face of the cut: a wall of sand under the pit's profile, in the plane z = 0. */
export const cutGeometry = (R: number, half = 16, deep = 9) => {
  const [nx, ny] = [420, 24];
  const g = new THREE.BufferGeometry();
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= nx; i++) {
    const t = (i / nx) * 2 - 1;
    const x = Math.sign(t) * Math.abs(t) ** 1.6 * half;
    const top = pitHeight(x, 0, R);
    for (let j = 0; j <= ny; j++) pos.push(x, top - (j / ny) ** 1.7 * (deep + top), 0);
  }
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const a = i * (ny + 1) + j;
      const b = a + ny + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/** An irregular pebble, unit radius. */
export const pebble = (seed: number, detail = 1) => {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, detail).deleteAttribute('uv').deleteAttribute('normal'));
  const r = rng(seed);
  const p = g.attributes.position;
  const s = [0.8 + 0.4 * r(), 0.65 + 0.3 * r(), 0.85 + 0.4 * r()];
  for (let i = 0; i < p.count; i++) {
    const k = 0.86 + 0.28 * r();
    p.setXYZ(i, p.getX(i) * k * s[0], p.getY(i) * k * s[1], p.getZ(i) * k * s[2]);
  }
  g.computeVertexNormals();
  return g;
};

/* ---------------------------------------------------------------- material */
/**
 * Sand up to grain level: every grain is a cell with its own colour and tilt, wind ripples on the flat, quartz that
 * glints. `uFlow` runs the grains down the wall inside a wedge (`uDir`, `uWedge`): an avalanche without moving geometry.
 */
export const sandMaterial = ({face = false}: {face?: boolean} = {}) => {
  const m = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.92, metalness: 0, side: THREE.DoubleSide});
  const u = {
    uR: {value: R50},
    uFlow: {value: 0},
    uDir: {value: new THREE.Vector2(0, 1)},
    uWedge: {value: 0.5},
    uGlow: {value: 0},
    uGrain: {value: 74},
    uRipple: {value: 1},
  };
  m.userData.u = u;
  m.customProgramCacheKey = () => (face ? 'sand-face' : 'sand');
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vW; uniform float uR; uniform float uFlow; uniform vec2 uDir; uniform float uWedge; uniform float uGlow; uniform float uGrain; uniform float uRipple;
        vec3 h3(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h3(i).x, h3(i+vec2(1,0)).x, f.x), mix(h3(i+vec2(0,1)).x, h3(i+vec2(1,1)).x, f.x), f.y); }
        vec3 gN = vec3(0.0); float gGlint = 0.0;
        // nearest grain: xy = offset to its centre, z = its random id
        vec3 grain(vec2 p){ vec2 i = floor(p), f = fract(p); float md = 9.0; vec3 o = vec3(0.0);
          for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++){ vec2 g = vec2(x,y); vec3 h = h3(i+g); vec2 d = g + 0.15 + 0.7*h.xy - f; float q = dot(d,d); if (q < md){ md = q; o = vec3(d, h.z); } }
          return o; }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        ${face ? 'vec2 sp = vW.xy;' : 'vec2 sp = vW.xz;'}
        float rr = length(vW.xz);
        float slide = 0.0;
        ${face ? '' : `vec2 rd = vW.xz / max(rr, 1e-3);
        slide = smoothstep(1.0 - uWedge, 1.0 - uWedge * 0.45, dot(rd, uDir)) * smoothstep(uR * 1.1, uR * 0.93, rr);
        sp += rd * uFlow * slide;`}
        vec2 gp = sp * uGrain;
        float fw = max(length(dFdx(gp)), length(dFdy(gp)));
        float fine = 1.0 - smoothstep(0.35, 1.25, fw);
        vec3 g1 = fine > 0.001 ? grain(gp) : vec3(0.0);
        float mott = vn(sp * 2.3) * 0.6 + vn(sp * 7.1) * 0.4;
        vec3 sand = mix(vec3(0.62, 0.35, 0.155), vec3(0.86, 0.57, 0.29), mott);
        ${face ? `// layers laid down by the wind, darker and cooler with depth
        float band = vW.y * 1.25 + 0.9 * vn(vec2(vW.x * 0.35, vW.y * 0.8)) + 0.12 * vn(vW.xy * vec2(3.0, 9.0));
        float lay = smoothstep(0.35, 0.65, abs(fract(band) - 0.5) * 2.0);
        sand *= 0.62 * mix(0.86, 1.04, lay); sand = mix(sand, sand * vec3(0.42, 0.36, 0.40), smoothstep(-1.2, -6.0, vW.y));` : ''}
        vec3 gc = g1.z < 0.12 ? vec3(0.30, 0.16, 0.09) : g1.z < 0.19 ? vec3(0.95, 0.78, 0.56) : g1.z < 0.36 ? vec3(0.72, 0.36, 0.17) : sand * (0.78 + 0.5 * g1.z);
        float edge = smoothstep(0.66, 0.24, length(g1.xy));
        sand = mix(sand, gc * mix(0.34, 1.12, edge), fine);
        diffuseColor.rgb = sand;
        gN = vec3(-g1.x, 0.0, -g1.y) * 1.75 * fine;
        gGlint = step(0.965, g1.z) * fine * edge;
        ${face ? '' : `// wind ripples on the flat, none in the pit
        float flat_ = smoothstep(uR * 1.05, uR * 1.35, rr) * uRipple;
        float w = sp.x * 9.0 + sp.y * 2.6 + 3.2 * vn(sp * 0.55) + 0.8 * vn(sp * 2.0);
        float rfw = 1.0 - smoothstep(0.6, 2.4, fwidth(w));
        gN += vec3(0.92, 0.0, 0.27) * cos(w) * 0.42 * flat_ * rfw;
        diffuseColor.rgb *= 1.0 + 0.10 * sin(w) * flat_ * rfw;`}`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        ${face ? 'normal = normalize(normal + (viewMatrix * vec4(gN.x, gN.z, 0.0, 0.0)).xyz);' : 'normal = normalize(normal + (viewMatrix * vec4(gN, 0.0)).xyz);'}`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1.0, 0.86, 0.6) * gGlint * 0.12;
        ${face ? '' : 'totalEmissiveRadiance += vec3(0.05, 0.28, 1.0) * uGlow * smoothstep(uR * 1.02, uR * 0.9, rr);'}`,
      );
  };
  return m;
};
export const sandUniforms = (m: THREE.Material) => m.userData.u as Record<string, {value: number}> & {uDir: {value: THREE.Vector2}};
