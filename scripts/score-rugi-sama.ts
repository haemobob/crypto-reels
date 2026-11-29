/**
 * Original synthesized music for the wordless rugi-sama (no samples): 120 BPM, tense D minor under the two choices,
 * a stop on the liquidation, a calmer F major under the punchline, one final hit that rings out under the logo.
 * Picture effects play from Sound.tsx; nothing to duck (no narration). The render normalises the mix to −14 LUFS.
 *
 *   npx tsx scripts/score-rugi-sama.ts
 */
import {mkdirSync, rmSync} from 'node:fs';
import path from 'node:path';
import {EV, FPS, SCENE_FRAMES} from '../src/episodes/rugi-sama/schedule';
import {ffmpegBin, p, run} from './lib';
import {SR, atLufs, fades, harm, synth} from './score-lib';

const id = 'rugi-sama';
const outDir = p('public', 'episodes', id);
const tmp = p('episodes', id, 'voice-cache', 'score-tmp');
rmSync(tmp, {recursive: true, force: true});
mkdirSync(tmp, {recursive: true});
mkdirSync(outDir, {recursive: true});

const sceneEnd = SCENE_FRAMES / FPS;
const total = sceneEnd + 2;
const BEAT = 0.5;
const liq = EV.liq / FPS;
const punch = EV.punch1 / FPS;
const layers: Array<{at: number; file: string; gain: number}> = [];
const music = (name: string, at: number, dur: number, expr: string, lufs: number, filters = '', fin = 0.2, fout = 0.3) => {
  const f = path.join(tmp, `${name}.wav`);
  synth(f, dur, expr, [filters, fades(dur, fin, fout)].filter(Boolean).join(','));
  layers.push({at, file: f, gain: atLufs(f, lufs)});
};
const pad = (notes: number[], amp: number) => {
  const side = (d: number) => notes.map((f, k) => harm(f + d, [amp / (k + 1) ** 0.3, amp * 0.35, amp * 0.15])).join('+');
  return `(${side(0)})|(${side(0.4)})`;
};
// Tension: Dm – Bb – Dm – A under the two choices, cut on the liquidation.
const tense: number[][] = [[73.42, 146.83, 174.61, 220], [58.27, 116.54, 146.83, 174.61], [73.42, 146.83, 174.61, 220], [55, 110, 138.59, 164.81]];
const bar = BEAT * 4;
tense.forEach((n, k) => {
  const at = k * bar * 0.5;
  if (at >= liq) return;
  music(`t${k}`, at, Math.min(bar * 0.5 + 0.2, liq - at + 0.05), pad(n, 0.05), -28, 'lowpass=f=2200', 0.05, 0.12);
});
const kick = `sin(2*PI*(50+90*exp(-mod(t,${BEAT})*28))*mod(t,${BEAT}))*exp(-mod(t,${BEAT})*10)*0.9`;
music('kick', 0, liq, `${kick}|${kick}`, -27, 'lowpass=f=400', 0.01, 0.05);
const hat = `(random(0)*2-1)*exp(-mod(t+${BEAT / 2},${BEAT})*60)*0.5`;
music('hat', BEAT * 2, liq - BEAT * 2, `${hat}|${hat}`, -35, 'highpass=f=6500', 0.2, 0.05);
const tick = `0.4*sin(2*PI*1760*t)*exp(-mod(t,${BEAT / 2})*60)`;
music('tick', liq - bar, bar, `${tick}|${tick}`, -38, 'highpass=f=900', 0.4, 0.02);
// After the liquidation: a soft F major bed under the morning and the punchline (half-time kick).
music('calm', liq + 0.1, sceneEnd - liq + 0.3, pad([87.31, 174.61, 220, 261.63, 349.23], 0.05), -28, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2800', 0.6, 0.3);
const kick2 = `sin(2*PI*(50+90*exp(-mod(t,${BEAT * 2})*28))*mod(t,${BEAT * 2}))*exp(-mod(t,${BEAT * 2})*10)*0.9`;
music('kick2', punch, sceneEnd - punch, `${kick2}|${kick2}`, -30, 'lowpass=f=400', 0.01, 0.1);
{
  const notes = [43.65, 87.31, 130.81, 174.61, 220, 261.63];
  const chord = (d: number) => notes.map((f, k) => harm(f + d, [0.06 / (k + 1) ** 0.25, 0.02, 0.01])).join('+');
  const boom = `0.5*sin(2*PI*55*t)*exp(-t*3.2)`;
  music('final', sceneEnd, total - sceneEnd, `(${chord(0)})*exp(-t*1.35)+${boom}|(${chord(0.5)})*exp(-t*1.35)+${boom}`, -23, 'aecho=0.8:0.55:210|330:0.3|0.2,lowpass=f=4200', 0.004, 0.25);
}

const inputs = layers.flatMap((l) => ['-i', l.file]);
const chains = layers.map((l, i) => `[${i}:a]aformat=sample_rates=${SR}:channel_layouts=stereo,volume=${l.gain.toFixed(4)},adelay=${Math.round(l.at * 1000)}|${Math.round(l.at * 1000)}[l${i}]`).join(';');
const mix = `${chains};${layers.map((_, i) => `[l${i}]`).join('')}amix=inputs=${layers.length}:normalize=0,alimiter=limit=0.8,atrim=0:${total.toFixed(3)},afade=t=out:st=${(total - 0.25).toFixed(3)}:d=0.25[out]`;
run(ffmpegBin(), ['-v', 'error', '-y', ...inputs, '-filter_complex', mix, '-map', '[out]', '-ar', String(SR), '-c:a', 'libmp3lame', '-b:a', '320k', path.join(outDir, 'score.mp3')]);
console.log(`✔ score.mp3 (${layers.length} layers, ${total.toFixed(1)} s) in public/episodes/${id}`);
