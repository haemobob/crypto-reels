/**
 * npx tsx scripts/tighten.ts <in> <out.wav> [--gap 0.3] [--tempo 1] [--noise -40] [--hold 0:0.5,12:0.45]
 *
 * Shortens every pause in a voice take that is longer than `--gap` seconds to exactly that, keeping the breath on both
 * sides, then optionally speeds the read up a little (pitch kept). `--hold` keeps longer beats where the drama needs them
 * (pause number:seconds; numbers are the order in `<out.wav>.json`). Feed the result to
 * `npm run voice -- <id> --audio <out.wav>` so the captions are aligned to the tightened take.
 */
import {spawnSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {ffmpegBin, probeDuration} from './lib';

const [input, output] = process.argv.slice(2);
const num = (name: string, d: number) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? Number(process.argv[i + 1]) : d;
};
if (!input || !output) {
  console.error('Usage: npx tsx scripts/tighten.ts <in> <out.wav> [--gap 0.3] [--tempo 1] [--noise -40]');
  process.exit(1);
}
const gap = num('gap', 0.3);
const tempo = num('tempo', 1);
const noise = num('noise', -40);
const ff = (args: string[]) => {
  const r = spawnSync(ffmpegBin(), args, {encoding: 'utf8'});
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stderr;
};
const h = process.argv.indexOf('--hold');
const holds = new Map((h >= 0 ? process.argv[h + 1].split(',') : []).map((x) => x.split(':').map(Number) as [number, number]));
const total = probeDuration(input);
const report = ff(['-hide_banner', '-i', input, '-af', `silencedetect=noise=${noise}dB:d=${gap}`, '-f', 'null', '-']);
const starts = [...report.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Math.max(0, Number(m[1])));
const ends = [...report.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
const keep: Array<[number, number]> = [];
let from = 0;
starts.forEach((s, i) => {
  const e = ends[i] ?? total;
  const g = Math.min(e - s, holds.get(i) ?? gap);
  const lead = s < 0.02 ? 0 : g * 0.5;
  const tail = e >= total - 0.02 ? 0 : s < 0.02 ? 0.06 : g * 0.5;
  if (s + lead > from) keep.push([from, s + lead]);
  from = Math.max(from, e - tail);
});
if (from < total - 0.02) keep.push([from, total]);
// 6 ms fades at each cut, inside the silence, so nothing clicks.
const parts = keep.map(([a, b], i) => `[0:a]atrim=${a.toFixed(4)}:${b.toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st=${Math.max(0, b - a - 0.006).toFixed(4)}:d=0.006[p${i}]`);
const graph = `${parts.join(';')};${keep.map((_, i) => `[p${i}]`).join('')}concat=n=${keep.length}:v=0:a=1${tempo === 1 ? '' : `,atempo=${tempo}`}[out]`;
ff(['-v', 'error', '-y', '-i', input, '-filter_complex', graph, '-map', '[out]', '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', output]);
writeFileSync(`${output}.json`, JSON.stringify({input, gap, tempo, noise, pauses: starts.map((s, i) => [+s.toFixed(2), +((ends[i] ?? total) - s).toFixed(2)])}, null, 1));
console.log(`✔ ${total.toFixed(2)} s → ${probeDuration(output).toFixed(2)} s (${starts.length} pauses cut to ${gap} s${tempo === 1 ? '' : `, ×${tempo}`})`);
