/**
 * Original synthesized score for monte-carlo (no samples), timed from the narration and ducked under the voice
 * (scripts/score-lib.ts).
 *
 * Music: a slow 1913 casino waltz in D minor (bass on one, a soft chord on two and three), with a fast ticking
 * while the strip fills in the time-lapse. In the hall the waltz fills out and climbs on "udah giliran". On
 * "Masalahnya" it stops dead: one low held note and a slow tick, the wheel with no memory. The name card is sparse
 * (one pluck a bar). The mirror plays the waltz again, colder (a held D under a thin bass). The board counts with
 * fast ticks; the next-day result opens to F major ("hijau"); the re-hook drops to one low note; a month later a
 * slow descending line in D minor. October: a low pulse and a long glide down on "turun". The question brings the
 * waltz back, sparse, and is cut after the last word.
 *
 *   npx tsx scripts/score-monte-carlo.ts
 */
import {T} from '../src/episodes/monte-carlo/timeline';
import {createScore, harm, n} from './score-lib';

const ID = 'monte-carlo';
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
const tone = (f: number) => `(sin(2*PI*${n(f)}*t)+0.35*sin(2*PI*${n(f * 2)}*t)+0.15*sin(2*PI*${n(f * 3)}*t))`;
const pluck = (f: number, period: number, decay: number, amp = 0.5) => `${amp}*${tone(f)}*exp(-mod(t,${n(period)})*${decay})`;
/** Notes in turn, one per period, each plucked and decaying. */
const seq = (notes: number[], period: number, decay: number, amp = 0.5) => {
  const L = notes.length;
  const m = `mod(t,${n(L * period)})`;
  let e = tone(notes[L - 1]);
  for (let k = L - 2; k >= 0; k--) e = `if(lt(${m},${n((k + 1) * period)}),${tone(notes[k])},${e})`;
  return `${amp}*${e}*exp(-mod(t,${n(period)})*${decay})`;
};
const glide = (f0: number, f1: number, d: number, amp: number) => {
  const ph = (k: number) => `2*PI*${k}*(${n(f0)}*t+${n((f1 - f0) / (2 * d))}*t*t)`;
  return `${amp}*(sin(${ph(1)})+0.4*sin(${ph(2)})+0.2*sin(${ph(3)}))`;
};

const beat = 60 / 84;
const bar = beat * 3;
const D2 = 73.42, A2 = 110, D3 = 146.83, F3 = 174.61, A3 = 220, C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392, A4 = 440, Bb2 = 116.54, C3 = 130.81, G2 = 98;
/** A waltz bar: the bass on one (alternating two roots a bar), a chord plucked on two and three. */
const waltz = (bass: [number, number], chord: number[], amp: number) => {
  const m = `mod(t,${n(bar * 2)})`;
  const root = `if(lt(${m},${n(bar)}),${tone(bass[0])},${tone(bass[1])})`;
  const one = `${amp}*${root}*exp(-mod(t,${n(bar)})*3.2)`;
  const chordTone = chord.map((f) => `sin(2*PI*${n(f)}*t)`).join('+');
  const two = `if(gte(mod(t,${n(bar)}),${n(beat)}),${amp * 0.42}*(${chordTone})*exp(-mod(t,${n(beat)})*5.5),0)`;
  return `${one}+${two}`;
};
const endAt = score.lastWordEnd + 0.08;

// 1–2 The casino: the waltz under the hook and the place; a fast tick while the strip fills (the time-lapse).
layer('waltz', c.hook, c.twist - c.hook + 0.05, st(waltz([D2, A2 / 2 * 1.0], [D3 * 2, F3 * 2, A3 * 2], 0.1)), -34, 'lowpass=f=2600', 0.3, 0.04);
layer('lapse', s(T.hitam0) + 0.2, s(T.berturut) - s(T.hitam0) + 0.2, st(pluck(1760, beat / 6, 45, 0.06)), -42, 'highpass=f=700,lowpass=f=6000', 0.05, 0.1);
layer('hallPad', c.place, c.twist - c.place + 0.05, pad([D2, A2, D3, F3], 0.03, 0.06), -35, 'lowpass=f=1600', 0.6, 0.04);
layer('giliran', s(T.makin), c.twist - s(T.makin) + 0.05, st(seq([A3, C4, D4, E4, F4, G4], beat, 4, 0.07)), -41, 'lowpass=f=3600', 0.3, 0.04);
// 3 No memory: the waltz stops dead; one low note and a slow tick.
layer('still', c.twist, c.name - c.twist + 0.2, pad([D2 / 2, D2], 0.05, 0.03), -33, 'lowpass=f=700', 0.02, 0.3);
layer('tick', c.twist + 0.4, c.name - c.twist - 0.4, st(pluck(1318.5, beat, 30, 0.05)), -44, 'highpass=f=700,lowpass=f=5000', 0.2, 0.3);
// 4 The name: sparse low D minor, one pluck a bar.
layer('name', c.name, c.mirror - c.name + 0.2, pad([D2, A2, D3, F3], 0.036, 0.05), -32, 'lowpass=f=1800', 0.2, 0.2);
layer('namePluck', s(T.monte1), c.mirror - s(T.monte1), st(pluck(A3 * 2, bar, 2.6, 0.08)), -42, 'lowpass=f=3000', 0.05, 0.2);
// 5 The mirror: the waltz again, colder.
layer('mirror', c.mirror, c.data - c.mirror + 0.2, pad([D2, D3, A3], 0.034, 0.04), -32, 'lowpass=f=1400', 0.1, 0.2);
layer('mirrorWaltz', s(T.crypto) + 0.4, c.data - s(T.crypto) - 0.4, st(waltz([D2, A2 / 2], [D3 * 2, F3 * 2, A3 * 2], 0.07)), -40, 'lowpass=f=1800', 0.4, 0.2);
// 6 The board: fast counting ticks over the history line and the 35 runs.
layer('board', c.data, c.next - c.data + 0.2, pad([D2, A2, D3, E4], 0.032, 0.05), -33, 'lowpass=f=1800', 0.2, 0.2);
layer('count', s(T.merah3) - 0.1, s(T.tiga1) - s(T.merah3) + 0.3, st(pluck(1760, beat / 4, 40, 0.06)), -42, 'highpass=f=600,lowpass=f=5000', 0.05, 0.2);
// 7 The next day: F major on "hijau".
layer('green', c.next, c.rehook - c.next + 0.2, pad([F3 / 2, C3, F3, A3, C4], 0.032, 0.06), -32, 'lowpass=f=2400', 0.3, 0.1);
layer('greenRun', s(T.hijau1), c.rehook - s(T.hijau1), st(seq([F4, A4, C4 * 2, A4], beat / 2, 6, 0.06)), -42, 'lowpass=f=4000', 0.2, 0.1);
// 8 The re-hook: one low note.
layer('rehook', c.rehook, c.month - c.rehook + 0.2, pad([D2 / 2, D2], 0.05, 0.03), -33, 'lowpass=f=800', 0.02, 0.2);
// 9 A month later: a slow descending line.
layer('month', c.month, c.oct - c.month + 0.2, pad([D2, A2, D3, F3], 0.034, 0.05), -32, 'lowpass=f=1700', 0.1, 0.2);
layer('down', c.month + 0.3, c.oct - c.month - 0.3, st(seq([A4, G4, F4, E4, D4, C4], beat, 3.5, 0.07)), -41, 'lowpass=f=3200', 0.2, 0.2);
// 10 October: a low pulse, a long glide down on "turun".
layer('oct', c.oct, c.question - c.oct + 0.2, pad([D2, Bb2 / 2 * 2, D3, F3], 0.034, 0.05), -32, 'lowpass=f=1600', 0.1, 0.2);
layer('pulse', c.oct, s(T.turun) - c.oct, st(pluck(D2 * 2, beat, 5, 0.1)), -40, 'lowpass=f=1800', 0.1, 0.2);
layer('fall', s(T.turun) - 0.1, s(T.persen) - s(T.turun) + 0.6, st(glide(D4, D2 * 2, s(T.persen) - s(T.turun) + 0.6, 0.07)), -39, 'lowpass=f=2400', 0.1, 0.4);
// 11 The question: the waltz again, sparse; cut after the last word.
layer('question', c.question, endAt - c.question, pad([D2, A2, D3, E4, A3], 0.034, 0.05), -32, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2400', 0.3, 0.06);
layer('qWaltz', c.question + 0.6, endAt - c.question - 0.6, st(waltz([D2, G2], [D3 * 2, F3 * 2, A3 * 2], 0.06)), -41, 'lowpass=f=2200', 0.5, 0.06);

score.write(endAt);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, cut at ${endAt.toFixed(2)} s) in public/episodes/${ID}`);
