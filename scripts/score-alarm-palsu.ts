/**
 * Original synthesized score for alarm-palsu (no samples), timed from the narration and ducked under the voice
 * (scripts/score-lib.ts), plus a separate, un-ducked track of the drongo's calls (calls.mp3) so every blue ring on
 * screen has its sound.
 *
 * Music: a warm D major pentatonic pluck for the Kalahari afternoon (96 BPM); the fake call hangs on an unresolved
 * suspension and the sky empties to one held note; the theft is quick and light; the twist settles on a warm G add9;
 * the name card is a sparse low D minor. The mirror is cold: a navy pad with a clock-like pulse; the 2014 rumour sits
 * on a low tension that falls on "turun"; "buruan" doubles the pulse and it stops dead on "dibobol". The callback is
 * the dusk desert, slower and warmer; the question is an open D sus2 cut after the last word.
 *
 * Calls (frames from timeline.ts, as in Film.tsx): "ring" = three short harsh chucks; "zig" = a warbling call; "own" =
 * two low barks (the meerkat alarm the drongo copies).
 *
 *   npx tsx scripts/score-alarm-palsu.ts
 */
import path from 'node:path';
import {T} from '../src/episodes/alarm-palsu/timeline';
import {ffmpegBin, run} from './lib';
import {createScore, harm, n, SR, synth} from './score-lib';

const ID = 'alarm-palsu';
const score = createScore(ID);
const c = score.cues;
const {layer} = score;
const s = (fr: number) => fr / 30;

const pad = (notes: number[], amp: number, breath = 0.1) => {
  const b = `(0.84+0.16*sin(2*PI*${breath}*t))`;
  const side = (detune: number) => `(${notes.map((f, k) => harm(f + detune, [amp / (k + 1) ** 0.3, amp * 0.4, amp * 0.2])).join('+')})*${b}`;
  return `${side(0)}|${side(0.35)}`;
};
const st = (e: string) => `${e}|${e}`;
/** A pluck pattern: notes in turn, one per period, decaying (marimba-like with a soft octave). */
const seq = (notes: number[], period: number, decay: number, amp = 0.5) => {
  const L = notes.length;
  const m = `mod(t,${n(L * period)})`;
  const tone = (f: number) => `(sin(2*PI*${n(f)}*t)+0.25*sin(2*PI*${n(f * 4)}*t))`;
  let e = tone(notes[L - 1]);
  for (let k = L - 2; k >= 0; k--) e = `if(lt(${m},${n((k + 1) * period)}),${tone(notes[k])},${e})`;
  return `${amp}*${e}*exp(-mod(t,${n(period)})*${decay})`;
};
const pluck = (f: number, period: number, decay: number, amp = 0.5) => `${amp}*(sin(2*PI*${n(f)}*t)+0.3*sin(2*PI*${n(f * 2)}*t))*exp(-mod(t,${n(period)})*${decay})`;
const glide = (f0: number, f1: number, d: number, amp: number) => {
  const ph = (k: number) => `2*PI*${k}*(${n(f0)}*t+${n((f1 - f0) / (2 * d))}*t*t)`;
  return `${amp}*(sin(${ph(1)})+0.4*sin(${ph(2)})+0.2*sin(${ph(3)}))`;
};

const beat = 60 / 96;
const D = 146.83, E = 164.81, Fs = 185, A = 220, B = 246.94, D5 = 293.66;
const PENTA = [D5, A * 2, Fs * 2, E * 2, D5, B * 2, A * 2, Fs * 2].map((f) => f / 2); // around A3–D4
const endAt = score.lastWordEnd + 0.08;

// 1–2 Hook and the guard: the warm afternoon.
layer('afternoon', c.hook, c.fake - c.hook + 0.2, pad([73.42, D, A, Fs * 2], 0.032, 0.06), -32, 'lowpass=f=2000', 0.2, 0.2);
layer('walk', s(T.cukup), c.fake - s(T.cukup), st(seq(PENTA, beat / 2, 7, 0.08)), -40, 'lowpass=f=3600', 0.3, 0.1);
// 3 The fake: a suspension that doesn't resolve; on "langitnya" everything thins to one held A.
layer('fake', c.fake, s(T.langitnya) - c.fake + 0.2, pad([73.42, D, E * 2, A * 2], 0.034, 0.08), -32, 'lowpass=f=2200', 0.1, 0.3);
layer('empty', s(T.langitnya), c.steal - s(T.langitnya) + 0.2, pad([A, A * 2], 0.03, 0.04), -35, 'lowpass=f=1800', 0.2, 0.15);
// 4 The theft: quick and light.
layer('steal', c.steal, c.switch - c.steal + 0.1, st(seq([D5, B, A, Fs, A, B], beat / 4, 12, 0.08)), -40, 'lowpass=f=3800', 0.05, 0.2);
layer('stealPad', c.steal, c.switch - c.steal + 0.1, pad([D, A, D5], 0.03, 0.1), -34, 'lowpass=f=2000', 0.1, 0.2);
// 5 The switch: the walk again, a step lower (B minor colour).
layer('switch', c.switch, c.twist - c.switch + 0.1, pad([61.74, B, D5, Fs * 2], 0.032, 0.06), -32, 'lowpass=f=2000', 0.2, 0.2);
layer('switchWalk', c.switch + 0.2, c.twist - c.switch - 0.2, st(seq([B, D5, Fs * 2, E * 2], beat / 2, 7, 0.07)), -41, 'lowpass=f=3400', 0.2, 0.2);
// 6 The twist and the notebook: a warm G add9.
layer('twist', c.twist, c.name - c.twist + 0.2, pad([98, 196, 220, 293.66, 392], 0.034, 0.06), -31, 'lowpass=f=2400', 0.3, 0.2);
layer('twistWalk', c.twist + 0.3, c.name - c.twist - 0.3, st(seq(PENTA, beat / 2, 7, 0.07)), -41, 'lowpass=f=3600', 0.3, 0.2);
// 7 The name: sparse low D minor, one pluck a bar.
layer('name', c.name, c.mirror - c.name + 0.1, pad([73.42, D, 174.61, A], 0.036, 0.05), -31, 'lowpass=f=1800', 0.3, 0.15);
layer('namePluck', s(T.fud), c.mirror - s(T.fud), st(pluck(D5, beat * 4, 3, 0.08)), -41, 'lowpass=f=3000', 0.2, 0.2);
// 8–9 The mirror and 2014: a cold navy pad, a clock-like pulse; a fall on "turun".
layer('mirror', c.mirror, c.sec - c.mirror + 0.2, pad([73.42, 110, 174.61, 220], 0.036, 0.05), -31, 'lowpass=f=1600', 0.2, 0.2);
layer('clock', c.china, s(T.turun) - c.china, st(pluck(880, beat, 30, 0.06)), -42, 'highpass=f=500,lowpass=f=4000', 0.2, 0.05);
layer('fall', s(T.turun), 1.6, st(glide(440, 147, 1.6, 0.08)), -38, 'lowpass=f=1600', 0.02, 0.5);
// 10 2024: "bahaya" → "buruan" doubles the pulse; it stops on "dibobol".
layer('sec', c.sec, s(T.dibobol) - c.sec + 0.05, pad([82.41, 123.47, 164.81, 246.94], 0.036, 0.08), -31, 'lowpass=f=2000', 0.2, 0.04);
layer('secPulse', c.sec + 0.1, s(T.buruan) - c.sec - 0.1, st(pluck(440, beat, 14, 0.07)), -42, 'lowpass=f=3200', 0.2, 0.05);
layer('hurry', s(T.buruan), s(T.dibobol) - s(T.buruan), st(pluck(523.25, beat / 2, 16, 0.08)), -40, 'lowpass=f=3600', 0.05, 0.03);
layer('hacked', s(T.dibobol), c.callback - s(T.dibobol) + 0.2, pad([77.78, 155.56], 0.04, 0.04), -34, 'lowpass=f=1400', 0.02, 0.3);
// 11 The callback: dusk, slower and warmer; the walk returns at half speed.
layer('dusk', c.callback, c.question - c.callback + 0.3, pad([73.42, D, Fs, A, 329.63], 0.036, 0.05), -31, 'lowpass=f=2200', 0.4, 0.3);
layer('duskWalk', c.callback + 0.3, c.question - c.callback - 0.3, st(seq(PENTA, beat, 4, 0.07)), -42, 'lowpass=f=3200', 0.4, 0.2);
// 12 The question: open D sus2, cut after the last word.
layer('question', c.question, endAt - c.question, pad([73.42, D, E, A, 293.66], 0.036, 0.05), -31, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2600', 0.3, 0.06);

score.write(endAt);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, cut at ${endAt.toFixed(2)} s)`);

// ---- The calls: same frames as CALLS in Film.tsx ----
type Kind = 'ring' | 'zig' | 'own';
const CALLS: Array<[number, Kind]> = [
  [T.teriakan0, 'ring'], [T.teriak0, 'ring'], [T.teriak1, 'ring'], [T.suaranya0 + 2, 'ring'], [T.ganti0 + 2, 'zig'],
  [T.korbannya - 6, 'own'], [T.sering - 6, 'ring'], [T.beneran0 + 4, 'ring'], [T.name + 4, 'ring'], [T.callback + 8, 'ring'],
  [T.ditipu + 2, 'zig'], [T.question + 6, 'ring'], [T.suaranya2 - 2, 'ring'],
];
const ring = (() => {
  const m = 'mod(t,0.15)';
  const ph = `2*PI*(2300*${m}-2600*${m}*${m})`;
  return `0.5*if(lt(${m},0.085),exp(-${m}*32),0)*(sin(${ph})+0.5*sin(2*${ph})+0.25*sin(3*${ph}))`;
})();
const zig = `0.45*(1-exp(-t*40))*exp(-t*2.6)*(sin(2*PI*(1700*t+14*sin(2*PI*26*t)))+0.4*sin(2*PI*(3400*t+28*sin(2*PI*26*t))))`;
const own = (() => {
  const m = 'mod(t,0.24)';
  return `0.5*if(lt(${m},0.13),exp(-${m}*16),0)*(${harm(620, [1, 0.6, 0.4, 0.25])}+0.3*sin(2*PI*${n(1240)}*t+3*sin(2*PI*90*t)))`;
})();
const clip = {ring: [ring, 0.45], zig: [zig, 0.65], own: [own, 0.48]} as const;
const files: Record<Kind, string> = {ring: '', zig: '', own: ''};
for (const k of Object.keys(clip) as Kind[]) {
  files[k] = path.join(score.tmp, `call-${k}.wav`);
  synth(files[k], clip[k][1], st(clip[k][0]), 'highpass=f=300,afade=t=out:st=' + (clip[k][1] - 0.05).toFixed(3) + ':d=0.05');
}
const inputs = CALLS.flatMap(([, k]) => ['-i', files[k]]);
const chains = CALLS.map(([fr], i) => `[${i}:a]adelay=${Math.round(s(fr) * 1000)}|${Math.round(s(fr) * 1000)}[c${i}]`).join(';');
const mix = `${chains};${CALLS.map((_, i) => `[c${i}]`).join('')}amix=inputs=${CALLS.length}:normalize=0,alimiter=limit=0.8,atrim=0:${endAt.toFixed(3)}[out]`;
run(ffmpegBin(), ['-v', 'error', '-y', ...inputs, '-filter_complex', mix, '-map', '[out]', '-ar', String(SR), '-c:a', 'libmp3lame', '-b:a', '256k', path.join(score.outDir, 'calls.mp3')]);
console.log(`✔ calls.mp3 (${CALLS.length} drongo calls)`);
