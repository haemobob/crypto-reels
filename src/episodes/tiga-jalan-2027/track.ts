import * as THREE from 'three';
import data from '../../../episodes/tiga-jalan-2027/evidence/scene-data.json';
import type {V3} from '../../three/camera';

/**
 * The rails are Bitcoin's real daily closes. Height is the price on a log scale (0 = the 1 January 2027 starting
 * price, which is also where the clouds lie); x is the day of the year, stretched at the start of the year
 * (t^0.62) so that January can be ridden. West of x = 0 every road is 2026 coming down to that price.
 */
export type Road = 1 | 2 | 3;
export const START = data.start;
export const LEN = 130;
const POW = 0.62;
export const K = 10; // world units per ln(price)
export const SEA = -8.3;
const years: Record<Road, number[]> = {1: data.y2015, 2: data.y2019, 3: data.y2023};

export const xOf = (day: number) => LEN * (Math.max(0, day) / 365) ** POW;
export const dayOf = (x: number) => 365 * (Math.min(LEN, Math.max(0, x)) / LEN) ** (1 / POW);
const pick = (a: number[], d: number) => {
  const t = Math.min(a.length - 1, Math.max(0, d));
  const i = Math.floor(t);
  return a[i] + (a[Math.min(a.length - 1, i + 1)] - a[i]) * (t - i);
};
/** Real close (interpolated between days) as a multiple of the starting price. */
export const ratio = (road: Road, x: number) => (x < 0 ? pick(data.y2026, 365 - dayOf(-x)) : pick(years[road], dayOf(x)));
export const priceAt = (road: Road, x: number) => START * ratio(road, x);
export const yOf = (r: number) => K * Math.log(r);
const raw = (road: Road, x: number) => yOf(ratio(road, x));

// closes that are named on screen keep their exact height
const KEEP: Record<Road, number[]> = {1: [14, 365], 2: [177, 351, 365], 3: [365]};
const calc = (road: Road, x: number) => {
  const s = 0.34 + 0.011 * Math.abs(x);
  let [a, w] = [0, 0];
  for (let k = -4; k <= 4; k++) {
    const g = Math.exp(-(k * k) / 5);
    a += g * raw(road, Math.min(LEN, x + (k * s) / 2));
    w += g;
  }
  const near = KEEP[road].reduce((m, d) => Math.max(m, Math.exp(-(((x - xOf(d)) / (0.3 + 0.006 * x)) ** 2))), x > 0 ? 0 : 0);
  const soft = a / w;
  const y = soft + (raw(road, Math.min(LEN, x)) - soft) * (x > 0 ? near : 0);
  // the January low is a one-day spike: opened into a bowl the car fits in, its floor at the real close
  // (and the June top, a one-day spike too, into a crest it can sit on)
  const [day, curve] = road === 1 ? [14, 0.2] : [177, -0.13];
  const dx = x - xOf(day);
  const b = road < 3 ? Math.exp(-((dx / 2) ** 4)) : 0;
  return y + (yOf(years[road][day]) + curve * dx * dx - y) * b;
};
const LO = -LEN;
const HI = LEN + 30;
const STEP = 0.1;
const table = ([1, 2, 3] as Road[]).map((r) => Float32Array.from({length: Math.round((HI - LO) / STEP) + 2}, (_, i) => calc(r, LO + i * STEP)));
const height = (road: Road, x: number) => {
  const t = (Math.min(HI, Math.max(LO, x)) - LO) / STEP;
  const i = Math.floor(t);
  const a = table[road - 1];
  return a[i] + (a[i + 1] - a[i]) * (t - i);
};
const sm = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
export const SPREAD = 6.6;
const lane = (road: Road, x: number) => {
  const sway = 1.3 * Math.sin(x * 0.11 + (x > 0 ? road : 2) * 1.1) * sm(Math.abs(x) / 26);
  return sway + (road - 2) * SPREAD * sm(x / 20);
};
export const railAt = (road: Road, x: number): V3 => [x, height(road, x), lane(road, x)];

/** Position and axes of the rail at x: forward, up (banked into the curves), right. */
export const frameAt = (road: Road, x: number, span = 0.35) => {
  const a = new THREE.Vector3(...railAt(road, x - span));
  const b = new THREE.Vector3(...railAt(road, x + span));
  const fwd = b.clone().sub(a).normalize();
  const bend = lane(road, x + 1.5) - 2 * lane(road, x) + lane(road, x - 1.5);
  const up = new THREE.Vector3(0, 1, Math.max(-0.5, Math.min(0.5, bend * 2.2)));
  const right = fwd.clone().cross(up).normalize();
  up.copy(right).cross(fwd).normalize();
  return {at: new THREE.Vector3(...railAt(road, x)), fwd, up, right};
};
/** Places something riding on the rail: its +x looks forward, +y up. */
export const onRail = (road: Road, x: number, lift = 0, side = 0) => {
  const {at, fwd, up, right} = frameAt(road, x);
  return new THREE.Matrix4().makeBasis(fwd, up, right).setPosition(at.addScaledVector(up, lift).addScaledVector(right, side));
};

/* ---------------------------------------------------------------- geometry */
const sweep = (road: Road, from: number, to: number, side: number, lift: number, radius: number, seg = 7) => {
  const n = Math.round((to - from) / 0.13);
  const pos = new Float32Array((n + 1) * (seg + 1) * 3);
  const nor = new Float32Array(pos.length);
  const idx: number[] = [];
  let k = 0;
  const v = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    const fr = frameAt(road, from + ((to - from) * i) / n, 0.16);
    const c = fr.at.addScaledVector(fr.right, side).addScaledVector(fr.up, lift);
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * Math.PI * 2;
      v.copy(fr.right).multiplyScalar(Math.cos(a)).addScaledVector(fr.up, Math.sin(a));
      nor.set([v.x, v.y, v.z], k);
      pos.set([c.x + v.x * radius, c.y + v.y * radius, c.z + v.z * radius], k);
      k += 3;
      if (i < n && j < seg) {
        const p = i * (seg + 1) + j;
        idx.push(p, p + seg + 1, p + 1, p + 1, p + seg + 1, p + seg + 2);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
};
export const GAUGE = 0.27;
const between = (a: THREE.Vector3, b: THREE.Vector3, r: number) => {
  const d = b.clone().sub(a);
  const l = d.length();
  return new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(r, l, r));
};
/** Cross ties and the legs that carry the rail down through the clouds into the sea. */
const steel = (road: Road, from: number, to: number) => {
  const ties: THREE.Matrix4[] = [];
  const legs: THREE.Matrix4[] = [];
  for (let x = from; x <= to; x += 0.46) {
    const fr = frameAt(road, x, 0.16);
    const mid = fr.at.clone().addScaledVector(fr.up, -0.2);
    for (const s of [-1, 1]) ties.push(between(mid, fr.at.clone().addScaledVector(fr.right, s * GAUGE), 0.028));
  }
  for (let x = from + 1.1; x <= to; x += 2.5) {
    const fr = frameAt(road, x, 0.16);
    const top = fr.at.clone().addScaledVector(fr.up, -0.22);
    const h = top.y - SEA;
    if (h < 0.5) continue;
    const flat = new THREE.Vector3(fr.right.x, 0, fr.right.z).normalize();
    const foot = (s: number, y: number) => top.clone().addScaledVector(flat, s * (0.06 + 0.1 * (top.y - y))).setY(y);
    for (const s of [-1, 1]) legs.push(between(foot(s, top.y), foot(s, SEA - 0.5), 0.062));
    let dir = 1;
    for (let y = top.y - 1.5; y > SEA + 1; y -= 2.1) {
      legs.push(between(foot(-1, y), foot(1, y), 0.034));
      legs.push(between(foot(-dir, y), foot(dir, Math.max(SEA, y - 2.1)), 0.026));
      dir = -dir;
    }
  }
  return {ties, legs};
};
export type RoadMesh = {rails: THREE.BufferGeometry[]; spine: THREE.BufferGeometry; ties: THREE.Matrix4[]; legs: THREE.Matrix4[]};
export const makeRoad = (road: Road, from: number, to: number): RoadMesh => ({
  rails: [-1, 1].map((s) => sweep(road, from, to, s * GAUGE, 0, 0.042)),
  spine: sweep(road, from, to, 0, -0.2, 0.085, 9),
  ...steel(road, from, to),
});
