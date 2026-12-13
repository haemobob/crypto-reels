/**
 * Original synthesized score for lampu-umpan (no samples), timed from the narration and ducked under the voice
 * (scripts/score-lib.ts). The idea is the deep sea at night: a hushed D minor with a glassy two-note "glint" for the
 * lure, which stops dead on "hap"; an uneasy cluster (D, A, E flat) under the x-ray of the teeth; an F suspension for
 * "Lampunya bukan makanan" that falls back to a low D minor on "pemangsa"; a sparse D minor under the name card and
 * one held A for the mirror. The promise is the bait, so it sounds sweet: F major with the glint again. Then the
 * machine: a steady D minor pulse that darkens to B flat while members show off and the light runs on their money;
 * the maths climbs with a rising tone to "lipat". On "mati" everything stops but a low D and a falling tone; the
 * OJK figure sits on a low C minor; the question brings back the open sea and the glint, cut after the last word.
 *
 *   npx tsx scripts/score-lampu-umpan.ts
 */
import {readFileSync} from 'node:fs';
import {createScore, harm, n} from './score-lib';

const ID = 'lampu-umpan';
const score = createScore(ID);
const c = score.cues;
const {layer} = score;
const words = (JSON.parse(readFileSync(`episodes/${ID}/captions.json`, 'utf8')) as {words: Array<{text: string; start: number}>}).words;
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const word = (t: string, nth = 0) => {
  const w = words.filter((x) => norm(x.text) === t)[nth];
  if (!w) throw new Error(`word ${t} #${nth} missing`);
  return w.start;
};
const pad = (notes: number[], amp: number, breath = 0.1) => {
  const b = `(0.84+0.16*sin(2*PI*${breath}*t))`;
  const side = (detune: number) => `(${notes.map((f, k) => harm(f + detune, [amp / (k + 1) ** 0.3, amp * 0.4, amp * 0.2])).join('+')})*${b}`;
  return `${side(0)}|${side(0.35)}`;
};
/** A soft pluck: the note plus a quiet octave, decaying each period. */
const pluck = (f: number, period: number, decay: number, amp = 0.5) =>
  `${amp}*(sin(2*PI*${n(f)}*t)+0.3*sin(2*PI*${n(f * 2)}*t))*exp(-mod(t,${period})*${decay})`;
/** Two notes alternating each period: the lure's glint. */
const pluck2 = (a: number, b: number, period: number, decay: number, amp = 0.5) =>
  `${amp}*(if(lt(mod(t,${2 * period}),${period}),sin(2*PI*${n(a)}*t),sin(2*PI*${n(b)}*t)))*exp(-mod(t,${period})*${decay})`;
const st = (e: string) => `${e}|${e}`;
/** A tone gliding from f0 to f1 over d seconds (linear frequency), with two overtones for phone speakers. */
const glide = (f0: number, f1: number, d: number, amp: number) => {
  const ph = (k: number) => `2*PI*${k}*(${n(f0)}*t+${n((f1 - f0) / (2 * d))}*t*t)`;
  return `${amp}*(sin(${ph(1)})+0.4*sin(${ph(2)})+0.2*sin(${ph(3)}))`;
};

const beat = 0.6; // 100 BPM
const hap = word('hap');
const pemangsa = word('pemangsa');
const nambah = word('nambah');
const lipat = word('lipat');
const mati = word('mati');
const endAt = score.lastWordEnd + 0.08;

const Dm = [73.42, 146.83, 174.61, 220];
// 1–3 The deep, the lure, the bait: hushed D minor and the glint; a thin tone rises as the prey comes close; all stop on "hap".
layer('deep', c.hook, hap - c.hook + 0.04, pad(Dm, 0.036, 0.06), -32, 'lowpass=f=1800', 0.12, 0.03);
layer('glint', c.hook + 0.1, hap - c.hook - 0.1, st(pluck2(880, 659.25, beat * 2, 5, 0.07)), -41, 'lowpass=f=4200', 0.2, 0.03);
layer('closer', c.bait, hap - c.bait + 0.02, st(glide(220, 330, hap - c.bait, 0.08)), -38, 'lowpass=f=1600', 0.6, 0.02);
// 4 The teeth: an uneasy cluster (D, A, E flat) under the x-ray.
layer('teeth', hap + 0.1, c.twist - hap + 0.1, pad([73.42, 110, 155.56, 220], 0.04, 0.05), -31, 'lowpass=f=1600', 0.2, 0.2);
// 5 The twist: an F suspension, falling to a low D minor on "pemangsa".
layer('twist', c.twist, pemangsa - c.twist + 0.15, pad([87.31, 174.61, 233.08, 261.63], 0.038, 0.06), -32, 'lowpass=f=2200', 0.3, 0.15);
layer('predator', pemangsa, c.name - pemangsa + 0.3, pad([73.42, 110, 146.83, 174.61], 0.042, 0.05), -30, 'lowpass=f=2000', 0.1, 0.3);
// 6 The name: sparse D minor, one pluck a bar.
layer('name', c.name, c.mirror - c.name + 0.1, pad(Dm, 0.034, 0.05), -32, 'lowpass=f=2200', 0.3, 0.15);
layer('namePluck', c.name + 0.3, c.mirror - c.name - 0.4, st(pluck(587.33, beat * 4, 3, 0.08)), -42, 'lowpass=f=3000', 0.4, 0.2);
// 7 The mirror: one held A.
layer('mirror', c.mirror, c.light - c.mirror + 0.3, pad([110, 220], 0.04, 0.04), -34, 'lowpass=f=1600', 0.05, 0.3);
// 8 The promise: the bait sounds sweet. F major and the glint.
layer('promise', c.light, c.source - c.light + 0.2, pad([87.31, 174.61, 220, 261.63, 349.23], 0.036, 0.08), -31, 'lowpass=f=2600', 0.3, 0.2);
layer('promiseGlint', c.light + 0.2, c.source - c.light - 0.2, st(pluck2(880, 698.46, beat * 2, 5, 0.07)), -41, 'lowpass=f=4200', 0.3, 0.1);
// 9–10 The machine: a steady D minor pulse; B flat while members show off and the light feeds on them.
layer('machine', c.source, c.feed - c.source + 0.2, pad(Dm, 0.038, 0.08), -31, 'lowpass=f=2400', 0.1, 0.2);
layer('feed', c.feed, c.math - c.feed + 0.2, pad([58.27, 116.54, 146.83, 174.61], 0.04, 0.06), -31, 'lowpass=f=2200', 0.2, 0.2);
layer('pulse', c.source + 0.1, c.math - c.source - 0.1, st(pluck(440, beat / 2, 11, 0.09)), -40, 'lowpass=f=3200', 0.3, 0.15);
// 11 The maths (SIMULASI): low G minor; the pulse goes on; a tone climbs from "nambah" to "lipat".
layer('math', c.math, c.dark - c.math + 0.2, pad([98, 146.83, 196, 233.08], 0.038, 0.06), -31, 'lowpass=f=2000', 0.2, 0.2);
layer('mathPulse', c.math + 0.1, lipat - c.math + 0.1, st(pluck(293.66, beat / 2, 12, 0.09)), -40, 'lowpass=f=3000', 0.2, 0.05);
layer('climb', nambah, lipat - nambah + 0.25, st(glide(130.81, 523.25, lipat - nambah + 0.25, 0.09)), -37, 'lowpass=f=2200', 0.1, 0.05);
// 12 The dark: D minor again until "mati", then only a low D and a falling tone.
layer('dark', c.dark, mati - c.dark + 0.03, pad(Dm, 0.036, 0.05), -32, 'lowpass=f=1800', 0.2, 0.03);
layer('void', mati, c.proof - mati + 0.3, pad([73.42, 146.83], 0.04, 0.03), -34, 'lowpass=f=1200', 0.05, 0.3);
layer('fall', mati, 1.8, st(glide(220, 73.42, 1.8, 0.09)), -38, 'lowpass=f=1500', 0.02, 0.5);
// 13 The proof: low C minor.
layer('proof', c.proof, c.question - c.proof + 0.3, pad([65.41, 98, 130.81, 155.56], 0.042, 0.05), -30, 'lowpass=f=1700', 0.2, 0.3);
// 14 The question: the open sea again, D sus2 with the glint; cut after the last word.
layer('question', c.question, endAt - c.question, pad([73.42, 146.83, 220, 293.66, 329.63], 0.04, 0.05), -30, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2600', 0.3, 0.06);
layer('questionGlint', c.question + 0.3, endAt - c.question - 0.3, st(pluck2(880, 659.25, beat * 2, 5, 0.07)), -41, 'lowpass=f=4200', 0.4, 0.06);

score.write(endAt);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, cut at ${endAt.toFixed(2)} s) in public/episodes/${ID}`);
