/**
 * Original synthesized music for the wordless gaji-masuk (no samples): ~133 BPM (the schedule's beat). A bright F major bounce for payday and
 * the choice; it drops out when BTC falls into a tense D minor (Dm – Bb – Dm – A) with a clock tick from the
 * knock on the door (the knocks are synthesized here too); it stops dead on the sell click; a calm F major bed under the end states and the message; one
 * final hit that rings out under the logo. Picture effects play from Sound.tsx; nothing to duck (no narration).
 *
 *   npx tsx scripts/score-gaji-masuk.ts
 */
import {mkdirSync, rmSync} from 'node:fs';
import path from 'node:path';
import {BEAT as BEAT_FRAMES, EV, FPS, SCENE_FRAMES} from '../src/episodes/gaji-masuk/schedule';
import {ffmpegBin, p, run} from './lib';
import {SR, atLufs, fades, harm, synth} from './score-lib';

const id = 'gaji-masuk';
const outDir = p('public', 'episodes', id);
const tmp = p('episodes', id, 'voice-cache', 'score-tmp');
rmSync(tmp, {recursive: true, force: true});
mkdirSync(tmp, {recursive: true});
mkdirSync(outDir, {recursive: true});

const sceneEnd = SCENE_FRAMES / FPS;
const total = sceneEnd + 2;
const BEAT = BEAT_FRAMES / FPS;
const red = EV.dropA / FPS;
const act = EV.sell / FPS;
const kos = EV.knockA / FPS;
const fin = EV.lesson / FPS;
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
const kickAt = (period: number) => `sin(2*PI*(50+90*exp(-mod(t,${period})*28))*mod(t,${period}))*exp(-mod(t,${period})*10)*0.9`;
// Payday: bright F major, a plucky bounce on the off-beats, until the screens go red.
music('bright', 0, red + 0.1, pad([87.31, 174.61, 220, 261.63, 349.23], 0.045), -28, 'lowpass=f=3000', 0.05, 0.08);
const pluck = `0.35*sin(2*PI*698.46*t)*exp(-mod(t+${BEAT / 2},${BEAT})*14)`;
music('pluck', BEAT / 2, red - BEAT / 2, `${pluck}|${pluck}`, -34, 'lowpass=f=4000', 0.05, 0.05);
music('kick0', 0, red, `${kickAt(BEAT)}|${kickAt(BEAT)}`, -29, 'lowpass=f=400', 0.01, 0.05);
// The drop to the click: Dm – Bb – Dm – A, a busier kick and hats; a clock tick under the rent reminder.
const tense: number[][] = [[73.42, 146.83, 174.61, 220], [58.27, 116.54, 146.83, 174.61], [73.42, 146.83, 174.61, 220], [55, 110, 138.59, 164.81]];
const seg = (act - red) / tense.length;
tense.forEach((n, k) => music(`t${k}`, red + k * seg, seg + 0.15, pad(n, 0.05), -28, 'lowpass=f=2200', 0.04, 0.1));
music('kick', red, act - red, `${kickAt(BEAT)}|${kickAt(BEAT)}`, -27, 'lowpass=f=400', 0.01, 0.03);
const hat = `(random(0)*2-1)*exp(-mod(t+${BEAT / 2},${BEAT})*60)*0.5`;
music('hat', red + BEAT * 2, act - red - BEAT * 2, `${hat}|${hat}`, -35, 'highpass=f=6500', 0.2, 0.03);
const tick = `0.4*sin(2*PI*1760*t)*exp(-mod(t,${BEAT / 2})*60)`;
music('tick', kos, act - kos, `${tick}|${tick}`, -37, 'highpass=f=900', 0.1, 0.02);
// After the click: a calm F major bed (half-time kick from the message on).
music('calm', act + 0.15, sceneEnd - act + 0.2, pad([87.31, 174.61, 220, 261.63, 349.23], 0.05), -28, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2800', 0.5, 0.3);
// The knocks on both doors: two dull thuds each.
const knock = `(sin(2*PI*(95+60*exp(-mod(t,0.24)*40))*mod(t,0.24))*0.9+(random(0)*2-1)*0.25)*exp(-mod(t,0.24)*22)*lt(t,0.46)`;
[EV.knockA, EV.knockB].forEach((k, i) => music(`knock${i}`, k / FPS, 0.5, `${knock}|${knock}`, -20, 'lowpass=f=900', 0.002, 0.02));
music('kick2', fin, sceneEnd - fin, `${kickAt(BEAT * 2)}|${kickAt(BEAT * 2)}`, -30, 'lowpass=f=400', 0.01, 0.1);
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
