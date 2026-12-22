/**
 * rekap-2026 (wordless chart race, user direction 22 Dec 2026): the schedule shared by the picture (Race.tsx), the
 * sound effects (Sound.tsx) and the score (scripts/score-rekap-2026.ts). Everything sits on a 128 BPM grid:
 * one asset per 4 bars (7,5 s), the final scoreboard 2 bars.
 */
import {ease} from '../../theme/motion';
import data from './data.json';

export const FPS = 30;
export const BPM = 128;
export const BEAT_F = (60 / BPM) * FPS; // 14.0625 frames
export const BAR_F = BEAT_F * 4; // 56.25 frames
export const SEG_F = BAR_F * 4; // 225 frames

export type Asset = 'BTC' | 'SPX' | 'IHSG' | 'GOLD';
/** The user's order (21 Dec 2026): Bitcoin, then S&P 500, then IHSG, then gold. */
export const ORDER: Asset[] = ['BTC', 'SPX', 'IHSG', 'GOLD'];
export const NAME: Record<Asset, string> = {BTC: 'Bitcoin', SPX: 'S&P 500', IHSG: 'IHSG', GOLD: 'Emas'};
export const segStart = (i: number) => Math.round(i * SEG_F);
export const BOARD = segStart(ORDER.length); // 900
export const SCENE_FRAMES = Math.round(BOARD + BAR_F * 2); // 1013

/** Inside a segment (local frames): the race, the zoom out to the whole year, the grade on the bar-4 downbeat. */
export const RACE_FROM = 6;
export const RACE_TO = 156;
export const SLAM = Math.round(BAR_F * 3); // 169
export const FULL_AT = SLAM + 12;
export const HOLD = 12;
export const SEAM = 7; // half-length of a seam, frames each side of the boundary

type Series = {base: number; endDate: string; endDay: number; pts: number[][]};
export const S = data.series as Record<Asset, Series>;
export const END_LABEL: Record<Asset, string> = Object.fromEntries(
  ORDER.map((k) => {
    const [, m, d] = S[k].endDate.split('-').map(Number);
    return [k, `${d} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][m - 1]}`];
  }),
) as Record<Asset, string>;
export const FINAL: Record<Asset, number> = Object.fromEntries(ORDER.map((k) => [k, S[k].pts[S[k].pts.length - 1][1]])) as Record<Asset, number>;

export const valAt = (k: Asset, d: number) => {
  const p = S[k].pts;
  let i = 0;
  while (i + 1 < p.length && p[i + 1][0] <= d) i++;
  const a = p[i];
  const b = p[i + 1];
  if (!b || d <= a[0]) return a[1];
  return a[1] + (b[1] - a[1]) * ((d - a[0]) / (b[0] - a[0]));
};

/** A dated incident (sources.md E1–E7). The label clears nothing: it scrolls with the chart. */
export type Pin = {d: number; t1: string; t2?: string; t3?: string; up: boolean; tone?: 'neg' | 'pos'};
export const PINS: Record<Asset, Pin[]> = {
  BTC: [
    {d: 14, t1: 'sempat 97 ribu dolar', t2: '14 Jan, tertinggi 2026', up: true},
    {d: 36, t1: '−14% sehari', t2: '5 Feb', up: false, tone: 'neg'},
    {d: 339, t1: 'sempat 40.833 dolar', t2: '5 Des, terendah 2026', up: false, tone: 'neg'},
  ],
  SPX: [
    {d: 279, t1: 'rekor', t2: '6 Okt', up: true, tone: 'pos'},
    {d: 309, t1: '−4,4% sehari', t2: '5 Nov', up: false, tone: 'neg'},
  ],
  IHSG: [
    {d: 28, t1: 'perdagangan dihentikan', t2: '28–29 Jan', up: false},
    {d: 289, t1: '−11,6% sehari', t2: '16 Okt, terparah sejak 1998', t3: 'setelah usulan MSCI', up: false, tone: 'neg'},
  ],
  GOLD: [
    {d: 29, t1: 'rekor 5.595 dolar', t2: '29 Jan', up: true},
    {d: 30, t1: 'sekitar −10% sehari', t2: '30 Jan', t3: 'Trump pilih calon ketua The Fed', up: false, tone: 'neg'},
  ],
};

/** Race keys [local frame, day]: moving time shared by day span (at least 12 frames a leg), a hold at each pin. */
const MIN_LEG = 12;
export const RACE: Record<Asset, Array<[number, number]>> = Object.fromEntries(
  ORDER.map((k) => {
    const pins = PINS[k].map((p) => p.d);
    const stops = [0, ...pins, S[k].endDay];
    const spans = stops.slice(1).map((d, i) => d - stops[i]);
    // Bitcoin is already moving on frame 0 (the hook), so its race starts a few frames before the film
    const from = k === 'BTC' ? RACE_FROM - 12 : RACE_FROM;
    const moving = RACE_TO - from - HOLD * pins.length;
    // share moving frames by span, with a floor per leg
    const dur = spans.map(() => 0);
    let free = spans.map((_, i) => i);
    let budget = moving;
    for (let pass = 0; pass < 4; pass++) {
      const total = free.reduce((a, i) => a + spans[i], 0);
      const short = free.filter((i) => (budget * spans[i]) / total < MIN_LEG);
      if (!short.length) {
        free.forEach((i) => (dur[i] = (budget * spans[i]) / total));
        break;
      }
      short.forEach((i) => (dur[i] = MIN_LEG));
      budget -= MIN_LEG * short.length;
      free = free.filter((i) => !short.includes(i));
    }
    const keys: Array<[number, number]> = [[from, 0]];
    let t = from;
    stops.slice(1).forEach((d, i) => {
      t += dur[i];
      keys.push([t, d]);
      if (i < pins.length) {
        t += HOLD;
        keys.push([t, d]);
      }
    });
    return [k, keys];
  }),
) as Record<Asset, Array<[number, number]>>;

/** Where the line's head is (in days) at a local frame of its segment. */
export const dayAt = (k: Asset, t: number) => {
  const keys = RACE[k];
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i + 1 < keys.length; i++) {
    const [fa, da] = keys[i];
    const [fb, db] = keys[i + 1];
    if (t < fb) return da + (db - da) * ease.inOut(Math.max(0, Math.min(1, (t - fa) / (fb - fa))));
  }
  return keys[keys.length - 1][1];
};
/** Absolute frame at which each pin is reached (for the pops). */
export const pinFrames = (k: Asset) => {
  const keys = RACE[k];
  const base = segStart(ORDER.indexOf(k));
  return PINS[k].map((p) => {
    const hitKey = keys.find(([, d], i) => i > 0 && d === p.d);
    return base + Math.round(hitKey ? hitKey[0] : 0);
  });
};

/** The scoreboard, best first; rows land on beats from the bottom up, the one that rose last. */
export const BOARD_ORDER: Asset[] = [...ORDER].sort((a, b) => FINAL[b] - FINAL[a]);
export const boardLand = (k: Asset) => {
  const slot = BOARD_ORDER.indexOf(k);
  return BOARD + Math.round(BEAT_F * (BOARD_ORDER.length - slot)); // worst first
};
