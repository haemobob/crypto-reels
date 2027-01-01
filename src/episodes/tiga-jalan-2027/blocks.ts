import * as THREE from 'three';
import {rng} from '../../three/kit';
import {LEN, railAt, SEA} from './track';

/** Chamfered blocks in many colours, merged into one mesh: the whole toy world is made of these. */
export class Blocks {
  private pos: number[] = [];
  private nor: number[] = [];
  private col: number[] = [];
  private c = new THREE.Color();
  /** Centre, size, colour; `b` = width of the bevel, `yaw` = turn round the vertical. */
  add(at: [number, number, number], size: [number, number, number], color: string, b = 0.06, yaw = 0) {
    const [hx, hy, hz] = size.map((s) => s / 2);
    const k = Math.min(b, hx, hy, hz);
    const h = [hx, hy, hz];
    const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)];
    this.c.set(color);
    // three points per corner, one on each face that meets there
    const p = (sx: number, sz: number, syy: number, axis: number) => {
      const s = [sx, syy, sz];
      return s.map((v, i) => v * (i === axis ? h[i] : h[i] - k));
    };
    const tri = (A: number[], B: number[], C: number[]) => {
      const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      const v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(...n) || 1;
      const out = n[0] * (A[0] + B[0] + C[0]) + n[1] * (A[1] + B[1] + C[1]) + n[2] * (A[2] + B[2] + C[2]) >= 0 ? 1 : -1;
      n = n.map((x) => (x / l) * out);
      for (const q of out > 0 ? [A, B, C] : [A, C, B]) {
        this.pos.push(at[0] + q[0] * cy + q[2] * sy, at[1] + q[1], at[2] - q[0] * sy + q[2] * cy);
        this.nor.push(n[0] * cy + n[2] * sy, n[1], -n[0] * sy + n[2] * cy);
        this.col.push(this.c.r, this.c.g, this.c.b);
      }
    };
    const quad = (A: number[], B: number[], C: number[], D: number[]) => { tri(A, B, C); tri(A, C, D); };
    const S = [-1, 1];
    for (const s of S) {
      quad(p(s, -1, -1, 0), p(s, 1, -1, 0), p(s, 1, 1, 0), p(s, -1, 1, 0));
      quad(p(-1, -1, s, 1), p(1, -1, s, 1), p(1, 1, s, 1), p(-1, 1, s, 1));
      quad(p(-1, s, -1, 2), p(1, s, -1, 2), p(1, s, 1, 2), p(-1, s, 1, 2));
      for (const t of S) {
        quad(p(-1, t, s, 1), p(1, t, s, 1), p(1, t, s, 2), p(-1, t, s, 2));
        quad(p(t, -1, s, 1), p(t, 1, s, 1), p(t, 1, s, 0), p(t, -1, s, 0));
        quad(p(s, t, -1, 0), p(s, t, 1, 0), p(s, t, 1, 2), p(s, t, -1, 2));
        for (const u of S) tri(p(s, t, u, 0), p(s, t, u, 1), p(s, t, u, 2));
      }
    }
    return this;
  }
  done() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    return g;
  }
}

const sm = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const hash = (x: number, z: number) => {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x: number, z: number) => {
  const [i, j] = [Math.floor(x), Math.floor(z)];
  const [u, v] = [sm(0, 1, x - i), sm(0, 1, z - j)];
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
};
/** Signed distance to the gap in the clouds that road one drops through (negative inside). */
const tear = (x: number, z: number) => {
  const cx = Math.min(17, Math.max(7.2, x));
  return Math.hypot(x - cx, z - railAt(1, cx)[2] + 0.3) - 3.1;
};
const clear = (x: number, z: number) => {
  let d = 99;
  for (const r of [1, 2, 3] as const) d = Math.min(d, Math.abs(z - railAt(r, Math.max(-120, Math.min(150, x)))[2]));
  return d;
};
/** Along road one the ceiling lifts, so a year under the starting price stays visible underneath. */
const arch = (x: number, z: number) => 2.4 * sm(19, 27, x) * (1 - sm(112, 121, x)) * (1 - sm(3, 6, Math.abs(z - railAt(1, Math.max(0, Math.min(140, x)))[2])));
/** Late 2026 went under today's price: the clouds sink with the rail there. */
const sink = (x: number, z: number) => {
  if (x > 0 || x < -LEN) return 0;
  const p = railAt(2, x);
  return Math.min(0, p[1] - 0.25) * (1 - sm(2, 7, Math.abs(z - p[2]))) * sm(0, 2.5, -x);
};
const WHITES = ['#ffffff', '#f6fbff', '#e3f2ff', '#cfe8ff'];

export const makeClouds = () => {
  const b = new Blocks();
  const cell = (x: number, z: number, s: number) => {
    const t = tear(x, z);
    if (t < 0) return;
    const far = sm(2.5, 14, clear(x, z));
    const n = noise(x * 0.16 + 7, z * 0.16);
    const step = Math.round((n * n * 4.4 * far + hash(x, z) * 0.32) * 5) / 5;
    const top = -0.62 + step + (t < 2.2 ? 0.28 : 0);
    const low = -1.55 - 0.9 * hash(z, x) * (0.3 + far);
    const o = arch(x, z) + sink(x, z);
    b.add([x, (top + low) / 2 + o, z], [s * 1.03, top - low, s * 1.03], WHITES[Math.floor(hash(x + 3, z) * 4)], 0.16 * Math.sqrt(s));
  };
  for (let x = -64; x < 40; x += 1.5) for (let z = -15; z <= 15; z += 1.5) cell(x, z, 1.5);
  for (let x = 40; x < 148; x += 3) for (let z = -15; z <= 15; z += 3) cell(x + 0.75, z, 3);
  for (let x = -136; x < -64; x += 4) for (let z = -16; z <= 16; z += 4) cell(x + 1, z, 4);
  for (let x = -136; x < 200; x += 5) for (const s of [-1, 1]) for (let z = 18.5; z < 100; z += 5) cell(x, s * z, 5);
  for (let x = 150; x < 200; x += 5) for (let z = -15; z <= 15; z += 5) cell(x, z, 5);
  return b.done();
};

const GREENS = ['#34c94b', '#4bdc5a', '#27b845'];
const tree = (b: Blocks, x: number, y: number, z: number, s: number, r: () => number) => {
  b.add([x, y + 0.5 * s, z], [0.3 * s, 1 * s, 0.3 * s], '#9a5f2c', 0.05);
  const g = GREENS[Math.floor(r() * 3)];
  b.add([x, y + 1.3 * s, z], [1.3 * s, 0.8 * s, 1.3 * s], g, 0.14);
  b.add([x, y + 1.95 * s, z], [0.85 * s, 0.6 * s, 0.85 * s], g, 0.12);
};
export const island = (b: Blocks, x: number, y: number, z: number, w: number, d: number, r: () => number, trees = true) => {
  b.add([x, y - 0.25, z], [w, 0.5, d], '#58dd4f', 0.12);
  b.add([x, y - 0.95, z], [w * 0.9, 1, d * 0.9], '#b9743c', 0.12);
  b.add([x + 0.1 * w, y - 1.8, z], [w * 0.55, 0.9, d * 0.6], '#a3622f', 0.12);
  b.add([x - 0.1 * w, y - 2.5, z], [w * 0.25, 0.8, d * 0.3], '#8d5126', 0.1);
  const n = trees ? 1 + Math.floor(r() * 2.6) : 0;
  for (let i = 0; i < n; i++) tree(b, x + (r() - 0.5) * w * 0.65, y, z + (r() - 0.5) * d * 0.65, 0.75 + r() * 0.6, r);
  for (let i = 0; i < 4; i++) b.add([x + (r() - 0.5) * w * 0.85, y + 0.09, z + (r() - 0.5) * d * 0.85], [0.18, 0.18, 0.18], ['#ff5fa8', '#ffd83d', '#ffffff', '#ff8a2b'][i], 0.03);
};
/** Islands, little clouds in the sky, and the dark rocks that stand in the lava. */
export const makeScenery = () => {
  const r = rng(14);
  const sky = new Blocks();
  for (let x = -118; x < 150; x += 8.5) for (const s of [-1, 1]) {
    if (r() < 0.25) continue;
    const high = x > 30 && x < 125 ? 9 : x < -40 ? 6 : 3;
    island(sky, x + r() * 6, 1.4 + r() * high, s * (17 + r() * 15), 3.4 + r() * 3.4, 3 + r() * 3, r);
  }
  for (let i = 0; i < 70; i++) {
    const [x, y, z] = [-120 + r() * 290, 6 + r() * 20, (r() < 0.5 ? -1 : 1) * (22 + r() * 46)];
    const s = 1 + r() * 1.6;
    sky.add([x, y, z], [3.4 * s, 1.1 * s, 1.8 * s], '#ffffff', 0.3);
    sky.add([x + 0.5 * s, y + 0.8 * s, z], [1.7 * s, 1 * s, 1.4 * s], '#ffffff', 0.28);
  }
  const rocks = new Blocks();
  for (let i = 0; i < 90; i++) {
    const x = -10 + r() * 145;
    const z = -40 + r() * 62;
    if (Math.abs(z - railAt(1, Math.max(0, x))[2]) < 3.4) continue;
    const h = 0.6 + r() * 2.2;
    const w = 1 + r() * 2;
    rocks.add([x, SEA + h / 2 - 0.2, z], [w, h, w * (0.7 + r() * 0.6)], ['#5b3a8c', '#6d47a6', '#4c2f78'][i % 3], 0.14, r());
    rocks.add([x, SEA + h - 0.15, z], [w * 1.04, 0.24, w * 0.75], '#8a5fd0', 0.06, 0);
  }
  return {sky: sky.done(), rocks: rocks.done()};
};
