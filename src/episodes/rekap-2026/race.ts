/**
 * rekap-2026 (wordless chart race, user direction 22 Dec 2026: "show the movement of all at once"): the schedule
 * shared by the picture (Race.tsx), the sound effects (Sound.tsx) and the score (scripts/score-rekap-2026.ts).
 * All four lines race together from 1 Jan to 21 Des on a 128 BPM grid; each dated incident lands on a beat and slows
 * the race for a beat and a half; the final ranking lands on bar 13.
 */
import {Easing} from 'remotion';
import data from './data.json';

export const FPS = 30;
export const BPM = 128;
export const BEAT_F = (60 / BPM) * FPS; // 14.0625 frames
export const BAR_F = BEAT_F * 4; // 56.25 frames
export const beat = (b: number) => Math.round(b * BEAT_F);

export type Asset = 'BTC' | 'SPX' | 'IHSG' | 'GOLD';
export const ORDER: Asset[] = ['BTC', 'SPX', 'IHSG', 'GOLD'];
export const NAME: Record<Asset, string> = {BTC: 'Bitcoin', SPX: 'S&P 500', IHSG: 'IHSG', GOLD: 'Emas'};
/** Line colours: identity only (Bitcoin orange, gold yellow, the brand blue, white); green/red stay for the numbers. */
export const LINE: Record<Asset, string> = {BTC: '#F7931A', SPX: '#2997FF', IHSG: '#E8EEF7', GOLD: '#F4C542'};

type Series = {base: number; endDate: string; endDay: number; pts: number[][]};
export const S = data.series as Record<Asset, Series>;
export const END_LABEL: Record<Asset, string> = Object.fromEntries(
  ORDER.map((k) => {
    const [, m, d] = S[k].endDate.split('-').map(Number);
    return [k, `${d} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][m - 1]}`];
  }),
) as Record<Asset, string>;
export const FINAL: Record<Asset, number> = Object.fromEntries(ORDER.map((k) => [k, S[k].pts[S[k].pts.length - 1][1]])) as Record<Asset, number>;
export const LAST_DAY = Math.max(...ORDER.map((k) => S[k].endDay)); // 355 = 21 Des

export const valAt = (k: Asset, d: number) => {
  const p = S[k].pts;
  let i = 0;
  while (i + 1 < p.length && p[i + 1][0] <= d) i++;
  const a = p[i];
  const b = p[i + 1];
  if (!b || d <= a[0]) return a[1];
  return a[1] + (b[1] - a[1]) * ((d - a[0]) / (b[0] - a[0]));
};

/**
 * Dated incidents (sources.md E1–E7) and two read straight off the data (D1–D3): the S&P 500 passing gold on
 * 13 May for good, and gold back under its 2025 close on 5 Jun after +27,8% at the 28 Jan close.
 * `t` is the line; `{n}` is the asset's name in its colour. `b` is the beat it lands on.
 */
export type Ev = {k: Asset; d: number; b: number; t: string; sub?: string; date?: string; dwell?: number; crawl?: number};
export const EVENTS: Ev[] = [
  {k: 'BTC', d: 14, b: 5, t: '{n} sempat 97 ribu dolar', sub: 'tertinggi 2026'},
  {k: 'IHSG', d: 28, b: 10, t: 'Perdagangan {n} dihentikan', sub: 'setelah peringatan MSCI', date: '28–29 Jan'},
  {k: 'GOLD', d: 29, b: 13, t: '{n} cetak rekor 5.595 dolar', crawl: 0.1},
  {k: 'GOLD', d: 30, b: 16, t: '{n} sekitar −10% sehari', sub: 'Trump pilih calon ketua The Fed'},
  {k: 'BTC', d: 36, b: 20, t: '{n} −14% sehari'},
  {k: 'SPX', d: 133, b: 28, t: '{n} salip emas', sub: 'naik ke posisi 1'},
  {k: 'GOLD', d: 156, b: 32, t: '{n} kehilangan semua', sub: 'kenaikan Januari'},
  {k: 'SPX', d: 279, b: 40, t: '{n} cetak rekor'},
  {k: 'IHSG', d: 289, b: 44, t: '{n} −11,6% sehari', sub: 'terparah sejak 1998, setelah usulan MSCI'},
  {k: 'SPX', d: 309, b: 48, t: '{n} −4,4% sehari', sub: 'aksi jual saham chip AI'},
  {k: 'BTC', d: 339, b: 52, t: '{n} sempat 40.833 dolar', sub: 'terendah 2026'},
];
export const evFrame = (e: Ev) => beat(e.b);
export const DWELL = 1.25; // beats of slow motion at each incident; its line stays on screen ~1,7 s with its own date
/** Days covered during a dwell: later in the year the time axis is compressed, so the race keeps more speed. */
export const crawlOf = (e: Ev) => e.crawl ?? Math.max(0.4, 0.018 * e.d);
export const dwellEnd = (e: Ev) => beat(e.b + (e.dwell ?? DWELL));
export const TEXT_F = 52; // frames an incident's line stays up (unless the next one lands first)

export const HOOK_END = beat(4); // the hook headline gives way to the date ticker
export const END = beat(56); // 21 Des reached (bar 14)
/** The ranking: worst first on the beats after END, the winner last. */
export const RANKED: Asset[] = [...ORDER].sort((a, b) => FINAL[b] - FINAL[a]);
export const landAt = (k: Asset) => beat(56 + (RANKED.length - RANKED.indexOf(k)));
export const WIN_AT = landAt(RANKED[0]); // bar 15
export const SCENE_FRAMES = beat(64); // bar 16: 900 frames

/** Race keys [frame, day, easing of the leg that ends here]. */
const travel = Easing.bezier(0.33, 0.12, 0.3, 1); // already moving when it leaves, settles into the incident
const KEYS: Array<[number, number, (t: number) => number]> = (() => {
  const k: Array<[number, number, (t: number) => number]> = [[0, 5, (t) => t]];
  for (const e of EVENTS) {
    k.push([beat(e.b), e.d, travel]);
    k.push([dwellEnd(e), e.d + crawlOf(e), (t) => t]);
  }
  k.push([END, LAST_DAY, travel]);
  return k;
})();

/** Where the race is (in days, 0 = 31 Dec 2025) at a frame. */
export const dayAt = (f: number) => {
  if (f <= KEYS[0][0]) return KEYS[0][1];
  for (let i = 0; i + 1 < KEYS.length; i++) {
    const [fa, da] = KEYS[i];
    const [fb, db, e] = KEYS[i + 1];
    if (f < fb) return da + (db - da) * e(Math.max(0, Math.min(1, (f - fa) / (fb - fa))));
  }
  return LAST_DAY;
};
export const headOf = (k: Asset, f: number) => Math.min(dayAt(f), S[k].endDay);
