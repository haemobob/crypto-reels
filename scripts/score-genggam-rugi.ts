/**
 * Original synthesized score for genggam-rugi (no samples), timed from the narration and ducked under the voice
 * (scripts/score-lib.ts). The idea is a fable told at night: a hushed A minor with a soft music-box pluck for the
 * caught monkey and the trap being set (Am, then F while the rice goes in); the pluck stops dead on "muat" and an
 * uneasy E sus chord hangs over the jammed fist; at dawn a low drone and a quick pulse climb with the panic until
 * "digenggam"; the twist holds an F suspension and resolves to C on "genggamannya"; the name card sits on a sparse
 * C major. The mirror drops to one held note, the city brings a steady D minor pulse for the study, and the coin
 * well sinks into a low C minor with a tone that falls into it and another that climbs with the ×10 ladder. The
 * fable's pluck returns for the callback and opens into A major on "buka"; the question sits on an open D major,
 * cut after the last word.
 *
 *   npx tsx scripts/score-genggam-rugi.ts
 */
import {readFileSync} from 'node:fs';
import {createScore, harm, n} from './score-lib';

const ID = 'genggam-rugi';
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
/** A soft music-box pluck: the note plus a quiet octave, decaying each period. */
const pluck = (f: number, period: number, decay: number, amp = 0.5) =>
  `${amp}*(sin(2*PI*${n(f)}*t)+0.3*sin(2*PI*${n(f * 2)}*t))*exp(-mod(t,${period})*${decay})`;
/** Two notes alternating each period (a tiny two-note figure). */
const pluck2 = (a: number, b: number, period: number, decay: number, amp = 0.5) =>
  `${amp}*(if(lt(mod(t,${2 * period}),${period}),sin(2*PI*${n(a)}*t),sin(2*PI*${n(b)}*t)))*exp(-mod(t,${period})*${decay})`;
const st = (e: string) => `${e}|${e}`;
/** A tone gliding from f0 to f1 over d seconds (linear frequency), with two overtones for phone speakers. */
const glide = (f0: number, f1: number, d: number, amp: number) => {
  const ph = (k: number) => `2*PI*${k}*(${n(f0)}*t+${n((f1 - f0) / (2 * d))}*t*t)`;
  return `${amp}*(sin(${ph(1)})+0.4*sin(${ph(2)})+0.2*sin(${ph(3)}))`;
};

const beat = 0.6; // 100 BPM
const segenggam = word('segenggam');
const muat = word('muat');
const panik = word('panik');
const digenggam0 = word('digenggam');
const genggamannya = word('genggamannya');
const rugi1 = word('rugi', 1);
const dalam = word('dalam');
const butuh = word('butuh', 1);
const lipat = word('lipat');
const buka = word('buka');
const endAt = score.lastWordEnd + 0.08;

// 1–2 The caught monkey and the trap: hushed A minor, a music-box figure; F major while the rice pours in.
layer('hook', c.hook, segenggam - c.hook + 0.2, pad([110, 220, 261.63, 329.63], 0.036, 0.08), -32, 'lowpass=f=2200', 0.15, 0.3);
layer('hookPluck', c.hook + 0.1, c.grab - c.hook - 0.1, st(pluck2(659.25, 523.25, beat, 7, 0.08)), -41, 'lowpass=f=3200', 0.2, 0.15);
layer('rice', segenggam, c.grab - segenggam + 0.2, pad([87.31, 174.61, 220, 261.63], 0.036, 0.08), -32, 'lowpass=f=2400', 0.3, 0.2);
// 3 The grab: the figure carries on, then stops dead on "muat"; an uneasy Esus4 hangs over the jammed fist.
layer('grab', c.grab, muat - c.grab + 0.05, pad([110, 220, 261.63, 329.63], 0.036, 0.08), -32, 'lowpass=f=2200', 0.2, 0.04);
layer('grabPluck', c.grab, muat - c.grab, st(pluck2(659.25, 523.25, beat, 7, 0.08)), -41, 'lowpass=f=3200', 0.1, 0.03);
layer('jam', muat, c.hunter - muat + 0.2, pad([82.41, 164.81, 220, 246.94], 0.04, 0.05), -31, 'lowpass=f=1800', 0.05, 0.3);
// 4 Dawn, the hunter: a low E drone with a quick pulse that climbs from "panik" to "digenggam".
layer('dawn', c.hunter, c.twist - c.hunter + 0.2, pad([82.41, 123.47, 164.81, 196], 0.04, 0.12), -31, 'lowpass=f=1900', 0.3, 0.3);
layer('pulse', c.hunter + 0.2, digenggam0 - c.hunter + 0.2, st(pluck(329.63, beat / 2, 14, 0.1)), -39, 'lowpass=f=2800', 0.3, 0.2);
layer('panic', panik, digenggam0 - panik + 0.1, st(glide(110, 220, digenggam0 - panik, 0.1)), -37, 'lowpass=f=1600', 0.4, 0.06);
// 5 The twist: an F suspension that resolves to C on "genggamannya".
layer('twist', c.twist, genggamannya - c.twist + 0.15, pad([87.31, 174.61, 233.08, 261.63], 0.038, 0.06), -32, 'lowpass=f=2200', 0.3, 0.15);
layer('reveal', genggamannya, c.name - genggamannya + 0.3, pad([65.41, 130.81, 196, 261.63, 329.63], 0.042, 0.05), -30, 'lowpass=f=2600', 0.1, 0.3);
// 6 The name: sparse C major, one pluck a bar.
layer('name', c.name, c.mirror - c.name + 0.1, pad([65.41, 130.81, 164.81, 196, 246.94], 0.036, 0.05), -32, 'lowpass=f=2400', 0.3, 0.15);
layer('namePluck', c.name + 0.3, c.mirror - c.name - 0.4, st(pluck(523.25, beat * 4, 3, 0.08)), -42, 'lowpass=f=3000', 0.4, 0.2);
// 7 The mirror: everything drops to one held A.
layer('mirror', c.mirror, c.study - c.mirror + 0.3, pad([110, 220], 0.04, 0.04), -34, 'lowpass=f=1600', 0.05, 0.3);
// 8 The study in the city: a steady D minor pulse; darker (Bb) from "rugi" to the Bitcoin note.
layer('study', c.study, rugi1 - c.study + 0.2, pad([73.42, 146.83, 174.61, 220], 0.038, 0.08), -31, 'lowpass=f=2400', 0.2, 0.2);
layer('stuck', rugi1, c.deeper - rugi1 + 0.2, pad([58.27, 116.54, 146.83, 174.61], 0.04, 0.06), -31, 'lowpass=f=2200', 0.2, 0.2);
layer('cityPulse', c.study + 0.1, c.deeper - c.study - 0.1, st(pluck(440, beat / 2, 11, 0.09)), -40, 'lowpass=f=3200', 0.3, 0.15);
// 9 The coin well: low C minor; a tone falls into the well, another climbs with the ×10 ladder.
layer('well', c.deeper, c.callback - c.deeper + 0.2, pad([65.41, 98, 130.81, 155.56], 0.042, 0.05), -30, 'lowpass=f=1700', 0.15, 0.3);
layer('fall', c.deeper, dalam - c.deeper + 0.4, st(glide(392, 130.81, dalam - c.deeper + 0.4, 0.09)), -38, 'lowpass=f=1800', 0.05, 0.2);
layer('climb', butuh, lipat - butuh + 0.25, st(glide(130.81, 523.25, lipat - butuh + 0.25, 0.09)), -37, 'lowpass=f=2200', 0.1, 0.05);
// 10 The callback: the fable's figure returns; it opens into A major on "buka".
layer('callback', c.callback, buka - c.callback + 0.1, pad([110, 220, 261.63, 329.63], 0.036, 0.08), -32, 'lowpass=f=2200', 0.2, 0.08);
layer('callbackPluck', c.callback + 0.2, c.question - c.callback - 0.2, st(pluck2(659.25, 523.25, beat, 7, 0.08)), -41, 'lowpass=f=3200', 0.3, 0.2);
layer('open', buka, c.question - buka + 0.3, pad([110, 220, 277.18, 329.63, 440], 0.042, 0.05), -30, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2800', 0.05, 0.3);
// 11 The question: an open D major, the pluck slower; cut after the last word.
layer('question', c.question, endAt - c.question, pad([73.42, 146.83, 185, 220, 293.66, 369.99], 0.042, 0.05), -30, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2600', 0.3, 0.06);
layer('questionPluck', c.question + 0.4, endAt - c.question - 0.4, st(pluck(587.33, beat * 2, 5, 0.08)), -41, 'lowpass=f=3000', 0.4, 0.06);

score.write(endAt);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, cut at ${endAt.toFixed(2)} s) in public/episodes/${ID}`);
