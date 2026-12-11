/**
 * npx tsx scripts/refine-captions.ts <id> [--db -38] [--min 0.12] [--hint]
 *
 * Re-times captions.json from the take's own pauses, for takes where whisper's word times drift (cetak-uang,
 * genggam-rugi: up to ~0.5 s). Run it after `npm run voice -- <id> --audio <file>`.
 *  1. Speech chunks = the audio between measured pauses (ffmpeg silencedetect, default −38 dB, ≥ 0.12 s: shorter gaps
 *     are usually the closure inside a p/t/k, e.g. "le-pas", "se-paruh", not a pause).
 *  2. whisper.cpp hears each chunk on its own, so every heard word belongs to a chunk. `--hint` passes the script as a
 *     prompt (better slang, but it can make whisper write words that weren't in the chunk).
 *  3. The script words are aligned to the heard words (same matcher as voice.ts) and so assigned to chunks.
 *  4. Inside a chunk, words are spread by syllable count (phrase-final word weighted 1.3×).
 * Chunk edges are measured; times inside a chunk are an estimate. Re-running `npm run voice` overwrites this.
 */
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import type {Captions} from '../src/lib/types';
import {alignWords, type Heard, parseSilences} from './align';
import {episodeDir, fail, ffmpegBin, flag, p, probeDuration, publicEpisodeDir, readJson, requireEpisodeId, run} from './lib';
import {parseNarration} from './narration';

const id = requireEpisodeId();
const dir = episodeDir(id);
const db = Number(flag('db') ?? -38);
const minSil = Number(flag('min') ?? 0.12);
const useHint = process.argv.includes('--hint');
const wav = path.join(publicEpisodeDir(id), 'narration.wav');
if (!existsSync(wav)) fail(`No ${wav}: run npm run voice -- ${id} --audio <file> first`);
const pronunciations = existsSync(p('pronunciations.json')) ? readJson<Record<string, string>>(p('pronunciations.json')) : {};
const {words} = parseNarration(readFileSync(path.join(dir, 'narration.txt'), 'utf8'), pronunciations);
const old = readJson<Captions>(path.join(dir, 'captions.json'));
const total = probeDuration(wav);

const bin = ['whisper-cli', 'whisper-cli.exe', 'Release/whisper-cli.exe', 'main', 'main.exe'].map((b) => p('.whisper', 'build', 'bin', b)).find(existsSync) ?? p('.whisper', 'main');
const model = p('.whisper', 'ggml-small.bin');
if (!existsSync(model)) fail('No .whisper/ggml-small.bin: run npm run voice once first');

// 1. chunks between pauses
const sil = parseSilences(run(ffmpegBin(), ['-hide_banner', '-i', wav, '-af', `silencedetect=noise=${db}dB:d=${minSil}`, '-f', 'null', '-'], {quiet: true}));
const chunks: Array<[number, number]> = [];
let t = 0;
for (const [s, e] of [...sil, [total, total] as [number, number]]) {
  if (s - t >= 0.08) chunks.push([t, s]);
  t = e;
}

// 2. hear each chunk on its own
const tmp = path.join(dir, 'voice-cache', 'chunks');
mkdirSync(tmp, {recursive: true});
const hint = words.map((w) => w.text).join(' ').slice(0, 800);
const heard: Array<Heard & {chunk: number}> = [];
chunks.forEach(([a, b], k) => {
  const clip = path.join(tmp, `c${k}.wav`);
  run(ffmpegBin(), ['-v', 'error', '-y', '-ss', a.toFixed(3), '-t', (b - a).toFixed(3), '-i', wav, '-ar', '16000', '-ac', '1', '-af', 'adelay=300,apad=pad_dur=0.3', clip]);
  const text = run(bin, ['-m', model, '-l', 'id', '-nt', '-np', ...(useHint ? ['--prompt', hint] : []), '-f', clip], {quiet: true})
    .split('\n')
    .filter((l) => l.trim() && !/^(whisper_|main:|system_info|ggml_|load_)/.test(l.trim()))
    .join(' ')
    .trim();
  const toks = text.split(/\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x));
  toks.forEach((tok, i) => heard.push({text: tok, start: a + ((b - a) * i) / toks.length, end: a + ((b - a) * (i + 1)) / toks.length, chunk: k}));
});

// 3. script words -> chunks
const timed = alignWords(words, heard, total);
const chunkOf = (time: number) => {
  const k = chunks.findIndex(([a, b]) => time >= a - 0.001 && time < b + 0.001);
  return k >= 0 ? k : chunks.findIndex(([a]) => a > time);
};
const assign: number[] = words.map((_, i) => (timed[i].matched ? chunkOf(timed[i].start) : -1));
// Unmatched words follow the previous word, unless that word ends a phrase and the next matched word is in a later chunk.
for (let i = 0; i < words.length; i++) {
  if (assign[i] >= 0) continue;
  const prev = i > 0 ? assign[i - 1] : 0;
  let j = i + 1;
  while (j < words.length && assign[j] < 0) j++;
  const next = j < words.length ? assign[j] : chunks.length - 1;
  const phraseEnd = i > 0 && /[.,?:!]$/.test(words[i - 1].text);
  assign[i] = phraseEnd && next > prev ? Math.min(next, prev + 1) : prev;
}
for (let i = 1; i < assign.length; i++) assign[i] = Math.max(assign[i], assign[i - 1]);

// 4. spread inside each chunk by syllables
const syl = (s: string) => Math.max(1, (s.toLowerCase().match(/[aiueo]+/g) ?? []).length);
const out = words.map(() => ({start: 0, end: 0}));
const used = new Set<number>();
for (let k = 0; k < chunks.length; k++) {
  const idx = assign.flatMap((c, i) => (c === k ? [i] : []));
  if (!idx.length) continue;
  used.add(k);
  const [a, b] = chunks[k];
  const wts = idx.map((i, n) => syl(words[i].spoken) * (n === idx.length - 1 ? 1.3 : 1));
  const sum = wts.reduce((x, y) => x + y, 0);
  let at = a;
  idx.forEach((i, n) => {
    const d = ((b - a) * wts[n]) / sum;
    out[i] = {start: at, end: at + d};
    at += d;
  });
}
const empty = chunks.map((c, k) => (used.has(k) ? null : c)).filter(Boolean);

const captions: Captions = {
  ...old,
  durationSec: total,
  timing: `${old.timing ?? ''}; refined by scripts/refine-captions.ts: chunk edges from pauses (${db} dB, ≥${minSil} s), words spread by syllables inside each chunk`,
  words: words.map((w, i) => ({text: w.text, start: +out[i].start.toFixed(3), end: +out[i].end.toFixed(3), highlight: w.highlight})),
  cues: Object.fromEntries(words.flatMap((w, i) => (w.cue ? [[w.cue, +out[i].start.toFixed(3)]] : []))),
};
writeFileSync(path.join(dir, 'captions.json'), JSON.stringify(captions, null, 2) + '\n');

console.log(`✔ ${chunks.length} chunks, ${timed.filter((x) => x.matched).length}/${words.length} words matched per chunk`);
if (empty.length) console.log(`ℹ chunks with no script words (breaths or noise): ${empty.map((c) => `${c![0].toFixed(2)}–${c![1].toFixed(2)}`).join(', ')}`);
const moved = words.flatMap((w, i) => (w.cue ? [`${w.cue} ${old.cues[w.cue]?.toFixed(2)} → ${out[i].start.toFixed(2)}`] : []));
console.log(`✔ cues: ${moved.join(' | ')}`);
