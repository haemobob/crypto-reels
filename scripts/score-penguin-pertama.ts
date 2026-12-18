/**
 * Original synthesized score for penguin-pertama (no samples), timed from the narration and ducked under the voice
 * (scripts/score-lib.ts).
 *
 * Music: a cold E minor ice pad with a glassy high shimmer. The wait at the edge is a hesitant two-note pulse that
 * keeps stopping; the push is a short fall. The safe swim opens to a warm G major run that climbs as everyone jumps.
 * The mirror is the same pad, colder (one held E); the data board has a fast counting tick that thins as the dots go
 * out. The re-hook drops to a low held note. The decoy plays the warm swim run again, bright and a little too happy,
 * and it turns to C minor on "dibiayai"; a low pulse under "beli… jual ke lo". The name card is a sparse low E minor.
 * The question is an open E sus2 at dusk, cut after the last word.
 *
 *   npx tsx scripts/score-penguin-pertama.ts
 */
import {T} from '../src/episodes/penguin-pertama/timeline';
import {createScore, harm, n} from './score-lib';

const ID = 'penguin-pertama';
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
/** Notes in turn, one per period, each plucked and decaying (a soft octave on top). */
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
/** The glassy ice shimmer: two high partials beating slowly. */
const shimmer = (f: number, amp: number) => `${amp}*(sin(2*PI*${n(f)}*t)+sin(2*PI*${n(f * 1.003)}*t))*(0.6+0.4*sin(2*PI*0.2*t))`;

const beat = 60 / 100;
const E2 = 82.41, B2 = 123.47, E3 = 164.81, G3 = 196, B3 = 246.94, D4 = 293.66, E4 = 329.63, Fs4 = 369.99, G4 = 392, A4 = 440, B4 = 493.88, D5 = 587.33;
const RUN = [G3 * 2, A4, B4, D5, B4, A4]; // the warm swim run (G major)
const endAt = score.lastWordEnd + 0.08;

// 1–2 The ice edge: cold E minor, a shimmer; the hesitant pulse of the wait (two notes, then a stop).
layer('ice', c.hook, c.safe - c.hook + 0.2, pad([E2, B2, E3, G3], 0.032, 0.06), -32, 'lowpass=f=1900', 0.15, 0.2);
layer('shimmer', c.hook, c.mirror - c.hook, st(shimmer(1318.5, 0.03)), -44, 'highpass=f=900', 0.4, 0.3);
layer('wait', s(T.duluan), s(T.kedorong) - s(T.duluan), st(`if(lt(mod(t,${n(beat * 4)}),${n(beat * 2)}),1,0)*${seq([E4, B3], beat, 8, 0.08)}`), -41, 'lowpass=f=3200', 0.2, 0.1);
layer('under', s(T.bawah), s(T.pinggir) - s(T.bawah), pad([E2 / 2, E2], 0.05, 0.04), -34, 'lowpass=f=700', 0.3, 0.2);
layer('push', s(T.kedorong), 1.0, st(glide(E4, B2, 1.0, 0.08)), -38, 'lowpass=f=1800', 0.02, 0.4);
// 3 The safe swim: warm G major, the run climbs; everyone jumps.
layer('safe', c.safe - 0.2, c.mirror - c.safe + 0.4, pad([98, G3, B3, D4], 0.034, 0.06), -31, 'lowpass=f=2400', 0.4, 0.2);
layer('run', s(T.berenang0), c.mirror - s(T.berenang0), st(seq(RUN, beat / 2, 7, 0.08)), -40, 'lowpass=f=3800', 0.3, 0.15);
layer('jumps', s(T.lompat0) - 0.6, 1.2, st(glide(G3, G4 * 2, 1.2, 0.06)), -39, 'lowpass=f=3000', 0.2, 0.3);
// 4 The mirror: colder, one held E with the edge pad underneath.
layer('mirror', c.mirror, c.data - c.mirror + 0.2, pad([E2, E3, B3], 0.036, 0.04), -32, 'lowpass=f=1500', 0.05, 0.2);
layer('newCoin', s(T.koin0), c.data - s(T.koin0), st(pluck(E4 * 2, beat * 2, 6, 0.06)), -42, 'lowpass=f=4200', 0.1, 0.2);
// 5 The board: a fast count while the dots appear, thinning as they go out.
layer('board', c.data, c.rehook - c.data + 0.2, pad([E2, B2, D4, Fs4], 0.034, 0.05), -32, 'lowpass=f=1800', 0.2, 0.2);
layer('count', s(T.tujuh) - 0.1, s(T.token) - s(T.tujuh) + 0.4, st(pluck(1760, beat / 4, 40, 0.06)), -42, 'highpass=f=600,lowpass=f=5000', 0.05, 0.2);
layer('thin', s(T.seratus), c.rehook - s(T.seratus), st(pluck(880, beat, 20, 0.06)), -43, 'highpass=f=500,lowpass=f=4000', 0.2, 0.2);
// 6 The re-hook: a drop to one low note.
layer('rehook', c.rehook, c.decoy - c.rehook + 0.2, pad([E2 / 2, E2], 0.05, 0.03), -33, 'lowpass=f=800', 0.02, 0.2);
// 7 The decoy: the swim run again, bright; C minor from "dibiayai"; a low pulse under "beli… jual".
layer('decoyBright', c.decoy, s(T.dibiayai) - c.decoy + 0.1, pad([98, G3, B3, D4], 0.034, 0.06), -31, 'lowpass=f=2400', 0.2, 0.1);
layer('decoyRun', c.decoy + 0.2, s(T.dibiayai) - c.decoy - 0.2, st(seq(RUN, beat / 2, 7, 0.08)), -40, 'lowpass=f=3800', 0.2, 0.08);
layer('funded', s(T.dibiayai), c.name - s(T.dibiayai) + 0.2, pad([65.41, 130.81, 155.56, 196], 0.038, 0.05), -31, 'lowpass=f=1800', 0.05, 0.2);
layer('sell', s(T.beli1), c.name - s(T.beli1), st(pluck(130.81, beat / 2, 9, 0.09)), -40, 'lowpass=f=2400', 0.1, 0.05);
// 8 The name: sparse low E minor, one pluck a bar.
layer('name', c.name, c.question - c.name + 0.2, pad([E2, B2, E3, G3], 0.036, 0.05), -31, 'lowpass=f=1800', 0.2, 0.2);
layer('namePluck', s(T.exit) + 0.4, c.question - s(T.exit) - 0.4, st(pluck(B3 * 2, beat * 4, 3, 0.08)), -42, 'lowpass=f=3000', 0.2, 0.2);
// 9 The question: dusk, open E sus2; cut after the last word.
layer('question', c.question, endAt - c.question, pad([E2, E3, Fs4 / 2, B3, E4], 0.036, 0.05), -31, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2600', 0.3, 0.06);
layer('qShimmer', c.question, endAt - c.question, st(shimmer(1318.5, 0.025)), -45, 'highpass=f=900', 0.5, 0.06);

score.write(endAt);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, cut at ${endAt.toFixed(2)} s) in public/episodes/${ID}`);
