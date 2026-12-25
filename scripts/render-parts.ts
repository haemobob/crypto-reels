/**
 * npx tsx scripts/render-parts.ts <id> [--size 120] [--redo a-b[,c-d]] [--scale 1] [--audio-only | --video-only]
 * Same result as `npm run render`, for heavy 3D films: the picture is rendered in parts (output/<id>.parts/), so an
 * interrupted render continues where it stopped, and after a fix only the parts that hold frames a-b are rendered
 * again. The sound is rendered on its own (REMOTION_AUDIO_ONLY=1 lets a scene skip drawing), then joined, normalised
 * to -14 LUFS and validated.
 */
import {existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import type {Captions, EpisodeConfig} from '../src/lib/types';
import {brand} from '../src/theme/brand';
import {episodeDir, ffmpegBin, flag, p, probeDuration, remotion, requireEpisodeId, run} from './lib';
import {normalise} from './normalise';
import {validate} from './validate';

const id = requireEpisodeId();
const read = <T,>(f: string) => JSON.parse(readFileSync(path.join(episodeDir(id), f), 'utf8')) as T;
const cfg = read<EpisodeConfig>('episode.json');
const cap = read<Captions>('captions.json');
const total = Math.round((cap.durationSec + (cfg.tailSeconds ?? 0.6)) * 30) + (cfg.outro === false ? 0 : Math.round(brand.outroSeconds * 30));
const size = Number(flag('size') ?? 120);
const scale = flag('scale') ?? '1';
const dir = p('output', `${id}.parts`);
mkdirSync(dir, {recursive: true});
const redo = (flag('redo') ?? '').split(',').filter(Boolean).map((r) => r.split('-').map(Number) as [number, number]);
const parts = Array.from({length: Math.ceil(total / size)}, (_, i) => ({a: i * size, b: Math.min(total, (i + 1) * size) - 1}));
const file = (x: {a: number; b: number}) => path.join(dir, `${String(x.a).padStart(5, '0')}-${String(x.b).padStart(5, '0')}.mp4`);
const entry = p('src', 'index.ts');
const wav = path.join(dir, 'sound.wav');

if (!process.argv.includes('--audio-only'))
  for (const x of parts) {
    if (existsSync(file(x)) && !redo.some(([a, b]) => a <= x.b && b >= x.a)) continue;
    const t = Date.now();
    const tmp = `${file(x)}.tmp.mp4`;
    remotion(['render', entry, id, tmp, '--codec', 'h264', '--crf', '16', '--muted', `--frames=${x.a}-${x.b}`, `--scale=${scale}`, '--concurrency', process.env.RENDER_CONCURRENCY ?? '4', '--log', 'error']);
    renameSync(tmp, file(x));
    console.log(`part ${x.a}-${x.b}: ${((Date.now() - t) / 1000).toFixed(0)} s`);
  }
if (!process.argv.includes('--video-only')) {
  process.env.REMOTION_AUDIO_ONLY = '1';
  remotion(['render', entry, id, wav, '--codec', 'wav', '--log', 'error']);
  console.log(`sound: ${probeDuration(wav).toFixed(2)} s`);
}
if (process.argv.includes('--video-only') || process.argv.includes('--audio-only')) process.exit(0);

const list = path.join(dir, 'list.txt');
writeFileSync(list, parts.map((x) => `file '${file(x).replaceAll('\\', '/')}'`).join('\n'));
const raw = p('output', `${id}.raw.mkv`);
run(ffmpegBin(), ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-i', wav, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-shortest', raw]);
normalise(raw, p('output', `${id}.mp4`));
rmSync(raw);
const {problems} = validate(id);
if (problems.length) {
  console.error(problems.map((x) => `✖ ${x}`).join('\n'));
  process.exit(1);
}
console.log(`✔ output/${id}.mp4: ${parts.length} parts joined, normalised to -14 LUFS and validated`);
