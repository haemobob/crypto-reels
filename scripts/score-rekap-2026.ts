/**
 * Score for the wordless chart race rekap-2026: an original synthesized track (no samples) on the picture's 128 BPM
 * grid (src/episodes/rekap-2026/race.ts). Am – F – C – G drives the race (kick, clap, hats, an eighth-note bass);
 * at 21 Des the drums stop and the dominant holds under a riser while the values land; the winner lands on a bright
 * C add9 with a crash; a final hit rings out under the 2 s outro. No narration, so nothing is ducked; the render
 * normalises the mix to −14 LUFS.
 *
 *   npx tsx scripts/score-rekap-2026.ts
 */
import {mkdirSync, rmSync} from 'node:fs';
import path from 'node:path';
import {BPM, FPS, SCENE_FRAMES} from '../src/episodes/rekap-2026/race';
import {ffmpegBin, p, run} from './lib';
import {SR, atLufs, fades, harm, noise, synth} from './score-lib';

const id = 'rekap-2026';
const outDir = p('public', 'episodes', id);
const tmp = p('episodes', id, 'voice-cache', 'score-tmp');
rmSync(tmp, {recursive: true, force: true});
mkdirSync(tmp, {recursive: true});
mkdirSync(outDir, {recursive: true});

const BEAT = 60 / BPM; // 0.46875 s
const BAR = BEAT * 4;
const sceneEnd = SCENE_FRAMES / FPS; // 30 s = bar 16
const total = sceneEnd + 2; // + branded outro
const END = 56 * BEAT; // 21 Des: the race ends (bar 14)
const WIN = 60 * BEAT; // the winner lands (bar 15)

const layers: Array<{at: number; file: string; gain: number}> = [];
let n = 0;
const music = (name: string, at: number, dur: number, expr: string, lufs: number, filters = '', fin = 0.01, fout = 0.05) => {
  const f = path.join(tmp, `${name}-${n++}.wav`);
  synth(f, dur, expr, [filters, fades(dur, fin, fout)].filter(Boolean).join(','));
  layers.push({at, file: f, gain: atLufs(f, lufs)});
};
const st = (e: string) => `${e}|${e}`;

// --- Harmony: one chord a bar while the race runs, the dominant held for the ranking, C add9 for the winner.
const pad = (notes: number[], amp: number) => {
  const side = (d: number) => notes.map((f, k) => harm(f + d, [amp / (k + 1) ** 0.3, amp * 0.35, amp * 0.15])).join('+');
  return `(${side(0)})*(0.85+0.15*sin(2*PI*0.25*t))|(${side(0.4)})*(0.85+0.15*sin(2*PI*0.25*t))`;
};
const CH: Array<{pad: number[]; root: number}> = [
  {pad: [110, 130.81, 164.81, 220], root: 55}, // Am
  {pad: [87.31, 130.81, 174.61, 220], root: 43.65}, // F
  {pad: [130.81, 164.81, 196, 261.63], root: 65.41}, // C
  {pad: [98, 123.47, 146.83, 196], root: 49}, // G
];
const raceBars = Math.round(END / BAR); // 14
for (let b = 0; b < raceBars; b++) {
  const c = CH[b % 4];
  const at = b * BAR;
  music('pad', at, BAR + 0.12, pad(c.pad, 0.05), -29, 'lowpass=f=2400', 0.04, 0.12);
  // eighth-note bass on the root
  const bass = `(0.8*sin(2*PI*${c.root}*t)+0.45*sin(2*PI*${c.root * 2}*t)+0.2*sin(2*PI*${c.root * 3}*t))*exp(-mod(t,${BEAT / 2})*7)`;
  music('bass', at, BAR, st(bass), -28, 'lowpass=f=520', 0.005, 0.02);
}
// ranking: G held, bass on every beat as the values land, a riser into the winner
music('hold', END, WIN - END + 0.15, pad(CH[3].pad, 0.05), -27, 'lowpass=f=3000', 0.02, 0.1);
music('bass-hold', END, WIN - END, st(`(0.9*sin(2*PI*49*t)+0.4*sin(2*PI*98*t))*exp(-mod(t,${BEAT})*6)`), -27, 'lowpass=f=420', 0.005, 0.02);
{
  const d = WIN - END;
  music('riser', END, d, st(`(0.5*sin(2*PI*(180*t+260*t*t))+0.35*(random(0)*2-1))*pow(t/${d},2)`), -28, 'highpass=f=900', 0.01, 0.01);
}
// winner: C add9 for the last bar
const cadd9 = [130.81, 196, 261.63, 293.66, 329.63];
music('win', WIN, sceneEnd - WIN + 0.2, pad(cadd9, 0.05), -26, 'aecho=0.8:0.6:160|240:0.25|0.18,lowpass=f=3800', 0.01, 0.2);
music('bass-win', WIN, sceneEnd - WIN, st(`(0.8*sin(2*PI*65.41*t)+0.45*sin(2*PI*130.81*t))*exp(-mod(t,${BEAT / 2})*7)`), -29, 'lowpass=f=520', 0.005, 0.05);

// --- Drums: kick on every beat from frame 0, hats on the off-beats, a clap on 2 and 4 from bar 2, sixteenths
// from bar 3; all stop at 21 Des and the kick and hats come back for the winner's bar.
const kick = `sin(2*PI*(50+95*exp(-mod(t,${BEAT})*30))*mod(t,${BEAT}))*exp(-mod(t,${BEAT})*9)*0.9`;
music('kick', 0, END, st(kick), -26, 'lowpass=f=420', 0.003, 0.03);
music('kick-win', WIN, sceneEnd - WIN, st(kick), -27, 'lowpass=f=420', 0.003, 0.05);
const hat = `(random(0)*2-1)*exp(-mod(t+${BEAT / 2},${BEAT})*55)*0.5`;
music('hat', 0, END, st(hat), -34, 'highpass=f=6500', 0.01, 0.03);
music('hat-win', WIN, sceneEnd - WIN, st(hat), -35, 'highpass=f=6500', 0.01, 0.05);
const clap = `(random(0)*2-1)*exp(-mod(t+${BEAT},${2 * BEAT})*26)*0.8`;
music('clap', BAR, END - BAR, st(clap), -31, 'bandpass=f=1500:w=1300', 0.003, 0.03);
const six = `(random(0)*2-1)*exp(-mod(t,${BEAT / 4})*90)*0.3`;
music('sixteenths', BAR * 2, END - BAR * 2, st(six), -38, 'highpass=f=8000', 0.2, 0.03);

// --- Hits: a crash for the winner, a crash and a final chord at the end of the scene that ring over the outro.
const crash = (at: number, lufs: number) => {
  const f = path.join(tmp, `crash-${n++}.wav`);
  noise(f, 2.2, 'white', 'highpass=f=3000,afade=t=out:st=0:d=2.2');
  layers.push({at, file: f, gain: atLufs(f, lufs)});
};
crash(WIN, -29);
crash(sceneEnd, -28);
{
  const chord = (d: number) => [65.41, ...cadd9].map((f, k) => harm(f + d, [0.06 / (k + 1) ** 0.25, 0.022, 0.01])).join('+');
  const boom = `0.5*sin(2*PI*55*t)*exp(-t*3.2)+0.25*sin(2*PI*110*t)*exp(-t*4)`;
  music('final', sceneEnd, total - sceneEnd, `(${chord(0)})*exp(-t*1.35)+${boom}|(${chord(0.5)})*exp(-t*1.35)+${boom}`, -22, 'aecho=0.8:0.55:210|330:0.3|0.2,lowpass=f=4200', 0.004, 0.25);
}

// --- Mix (no voice, nothing to duck), cut at the end of the outro with a short fade.
const inputs = layers.flatMap((l) => ['-i', l.file]);
const chains = layers.map((l, i) => `[${i}:a]aformat=sample_rates=${SR}:channel_layouts=stereo,volume=${l.gain.toFixed(4)},adelay=${Math.round(l.at * 1000)}|${Math.round(l.at * 1000)}[l${i}]`).join(';');
const mix = `${chains};${layers.map((_, i) => `[l${i}]`).join('')}amix=inputs=${layers.length}:normalize=0,alimiter=limit=0.8,atrim=0:${total.toFixed(3)},afade=t=out:st=${(total - 0.25).toFixed(3)}:d=0.25[out]`;
const out = path.join(outDir, 'score.mp3');
run(ffmpegBin(), ['-v', 'error', '-y', ...inputs, '-filter_complex', mix, '-map', '[out]', '-ar', String(SR), '-c:a', 'libmp3lame', '-b:a', '320k', out]);
console.log(`✔ score.mp3 (${layers.length} layers, ${BPM} BPM, race ends ${END.toFixed(2)} s, winner ${WIN.toFixed(2)} s, ${total.toFixed(1)} s) in public/episodes/${id}`);
