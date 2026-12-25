/**
 * Original synthesized score for undur-undur (no samples), timed from the narration and ducked under the voice
 * (scripts/score-lib.ts). 132 BPM, D with a flat second and a raised third (a dry, desert colour); every section
 * starts its grid on its own cue, so a downbeat lands on each cut. The running sand is synthesized here too.
 *
 * The walk: a tight pulse that stops on the wrong step; sand; the jaws are a hit into silence. The animal: a sly
 * plucked line over a hand drum. The rule: three stabs, each a step higher, then the slide. The days: the full beat;
 * the red ones run in on a glide. The guess was right: the only bright chord, cut short. 6 February: a clock, the
 * fall, the hit, and the morning after in major. Ten times: half time, a clock that speeds up. From under the jaws:
 * the beat heard through sand; the sum opens it. The last walk is the first one, and the final chord rings out under
 * the 2 s outro.
 *
 *   npx tsx scripts/score-undur-undur.ts
 */
import path from 'node:path';
import {T} from '../src/episodes/undur-undur/timeline';
import {createScore, harm, n, noise} from './score-lib';

const ID = 'undur-undur';
const score = createScore(ID);
const {layer} = score;
const s = (fr: number) => fr / 30;
const BEAT = 60 / 132;
const st = (e: string) => `${e}|${e}`;
const tone = (f: number) => `(sin(2*PI*${n(f)}*t)+0.4*sin(2*PI*${n(f * 2)}*t)+0.2*sin(2*PI*${n(f * 3)}*t))`;
const pad = (notes: number[], amp: number, breath = 0.2) => {
  const b = `(0.85+0.15*sin(2*PI*${breath}*t))`;
  const side = (d: number) => `(${notes.map((f, k) => harm(f + d, [amp / (k + 1) ** 0.3, amp * 0.4, amp * 0.18])).join('+')})*${b}`;
  return `${side(0)}|${side(0.4)}`;
};
const seq = (notes: number[], period: number, decay: number, amp = 0.5) => {
  const m = `mod(t,${n(notes.length * period)})`;
  let e = tone(notes[notes.length - 1]);
  for (let k = notes.length - 2; k >= 0; k--) e = `if(lt(${m},${n((k + 1) * period)}),${tone(notes[k])},${e})`;
  return `${amp}*${e}*exp(-mod(t,${n(period)})*${decay})`;
};
const glide = (f0: number, f1: number, d: number, amp: number) => {
  const ph = (k: number) => `2*PI*${k}*(${n(f0)}*t+${n((f1 - f0) / (2 * d))}*t*t)`;
  return `${amp}*(sin(${ph(1)})+0.4*sin(${ph(2)})+0.2*sin(${ph(3)}))`;
};
const [D1, D2, Eb2, G2, A2, Bb2, C3, D3, Eb3, F3, Fs3, G3, A3, Bb3, C4, D4, Eb4, F4, Fs4, G4, A4, Bb4, D5] = [36.71, 73.42, 77.78, 98, 110, 116.54, 130.81, 146.83, 155.56, 174.61, 185, 196, 220, 233.08, 261.63, 293.66, 311.13, 349.23, 369.99, 392, 440, 466.16, 587.33];

let id = 0;
/** The beat: kick, eighth-note bass, hats off the beat, a hand drum answering on 2 and the "and" of 3. `lp` buries it. */
const beat = (from: number, to: number, roots: number[], lift = 0, lp?: number, drum = true) => {
  const d = to - from;
  const k = id++;
  layer(`kick${k}`, from, d, st(`sin(2*PI*(50+95*exp(-mod(t,${n(BEAT)})*30))*mod(t,${n(BEAT)}))*exp(-mod(t,${n(BEAT)})*9)*0.9`), -28 + lift, `lowpass=f=${lp ? 260 : 420}`, 0.003, 0.04);
  layer(`bass${k}`, from, d, st(seq(roots.flatMap((r) => Array(8).fill(r) as number[]), BEAT / 2, 7, 0.4)), -29 + lift, `lowpass=f=${lp ?? 620}`, 0.005, 0.04);
  if (lp) return;
  layer(`hat${k}`, from, d, st(`(random(0)*2-1)*exp(-mod(t+${n(BEAT / 2)},${n(BEAT)})*55)*0.5`), -37 + lift, 'highpass=f=6500', 0.01, 0.04);
  if (drum && d > BEAT * 3) {
    const tap = (off: number, f: number) => `sin(2*PI*${f}*mod(t+${n(off)},${n(4 * BEAT)}))*exp(-mod(t+${n(off)},${n(4 * BEAT)})*16)`;
    layer(`drum${k}`, from, d, st(`0.6*(${tap(3 * BEAT, 210)}+${tap(1.5 * BEAT, 280)}+${tap(1 * BEAT, 210)})+0.25*(random(0)*2-1)*exp(-mod(t+${n(BEAT)},${n(2 * BEAT)})*30)`), -31 + lift, 'highpass=f=150,lowpass=f=5200', 0.003, 0.04);
  }
};
/** A hit: a low boom with a chord on top and a short burst of air. */
const hit = (at: number, chord: number[], lufs: number, d = 1.6) => {
  const k = id++;
  const c = (x: number) => chord.map((f, i) => harm(f + x, [0.07 / (i + 1) ** 0.25, 0.026, 0.012])).join('+');
  const boom = `0.55*sin(2*PI*(48+40*exp(-t*22))*t)*exp(-t*4)`;
  layer(`hit${k}`, at, d, `(${c(0)})*exp(-t*2.4)+${boom}|(${c(0.5)})*exp(-t*2.4)+${boom}`, lufs, 'aecho=0.8:0.5:140|230:0.25|0.18,lowpass=f=4200', 0.003, 0.3);
  const f = path.join(score.tmp, `air${k}.wav`);
  noise(f, 1.1, 'white', 'highpass=f=2800,afade=t=out:st=0:d=1.1');
  score.addFile(f, at, lufs - 11);
};
const riser = (from: number, to: number, lufs = -32) => layer(`rise${id++}`, from, to - from, st(`(0.5*sin(2*PI*(200*t+${n(260 / (to - from))}*t*t))+0.35*(random(0)*2-1))*pow(t/${n(to - from)},2)`), lufs, 'highpass=f=700', 0.01, 0.01);
/** Sand running: hiss with a grain to it, swelling and dying away. */
const sand = (from: number, d: number, lufs: number, grain = 38) => layer(`sand${id++}`, from, d, `(random(0)*2-1)*(0.55+0.45*sin(2*PI*${grain}*t+3*sin(2*PI*7*t)))*sin(PI*pow(t/${n(d)},0.6))|(random(1)*2-1)*(0.55+0.45*sin(2*PI*${grain + 5}*t+3*sin(2*PI*6*t)))*sin(PI*pow(t/${n(d)},0.6))`, lufs, 'highpass=f=1400,lowpass=f=7500', 0.02, 0.1);

const WALK = [D2, D2, A2, D2, Eb3, D2, A2, C3];
const [step, slide, eat, pit, done, rule] = [T.step, T.slide, T.eat + 1, T.pit, T.done, T.rule].map(s);
// 1 the walk; the wrong step; the slide; the jaws
layer('walk', 0, step, st(seq(WALK, BEAT / 4, 12, 0.3)), -26, 'lowpass=f=2400', 0.01, 0.02);
layer('walkPad', 0, step, pad([D2, A2, Eb3], 0.045), -30, 'lowpass=f=1200', 0.05, 0.02);
layer('walkHat', 0, step, st(`(random(0)*2-1)*exp(-mod(t+${n(BEAT / 2)},${n(BEAT)})*55)*0.5`), -38, 'highpass=f=6500', 0.01, 0.02);
layer('wrong', step + 0.03, slide - step, st(`(${tone(Eb4)}+0.7*${tone(D4)})*0.12*(0.7+0.3*sin(2*PI*11*t))`), -34, 'lowpass=f=3000', 0.01, 0.05);
sand(slide, eat - slide + 0.5, -26);
riser(slide, eat, -30);
hit(eat, [D1 * 2, D2, A2, Eb3], -21);
// 2 the animal: a sly plucked line over a hand drum
beat(pit, done, [D2, D2], -1);
layer('sly', pit, done - pit, st(seq([D4, Eb4, Fs4, Eb4, D4, C4, D4, A3], BEAT / 2, 9, 0.2)), -31, 'aecho=0.8:0.5:170:0.25,lowpass=f=4500', 0.02, 0.05);
sand(s(T.edge) - 0.1, 1.4, -37, 24);
hit(done, [D2, A2, Eb3], -25, 0.6);
// 3 the rule: three stabs, each a step higher; then it slides
const [sum, fifty, two, gone, data] = [T.sum + 9, T.fifty, T.two, T.gone + 1, T.data].map(s);
layer('rulePulse', rule, two - rule, st(seq([D2, A2, D3, A2], BEAT / 4, 11, 0.3)), -29, 'lowpass=f=2200', 0.05, 0.03);
layer('rulePad', rule, two - rule, pad([D2, A2, D3], 0.04, 0.3), -31, 'lowpass=f=1500', 0.05, 0.05);
hit(s(T.rule + 6), [D3, A3, D4], -28, 0.9);
hit(sum, [Eb3, Bb3, Eb4], -27, 0.9);
hit(fifty, [Fs3, C4, Fs4], -25, 1.1);
beat(fifty, two, [D2, Eb2], 0);
layer('slip', two, gone - two, st(glide(D4, D2, gone - two, 0.2)), -29, 'lowpass=f=2600', 0.02, 0.02);
sand(two, gone - two + 0.3, -31);
hit(gone, [D1 * 2, D2, A2, Eb3], -22, 0.7);
// 4 the days: the full beat; four in ten run in
const [four, rehook, right, feb] = [T.four, T.rehook, T.right, T.feb].map(s);
beat(data, rehook, [D2, D2, Bb2 / 2, C3 / 2], 2);
layer('dayPad', data, rehook - data, pad([D2, A2, D3, Fs3], 0.036, 0.5), -31, 'lowpass=f=2200', 0.05, 0.1);
layer('dayArp', data, four - data, st(seq([D4, Fs4, A4, Bb4, A4, Fs4, Eb4, D4], BEAT / 4, 10, 0.2)), -33, 'lowpass=f=5000', 0.02, 0.05);
hit(four, [D2, Eb3, A3], -25, 0.8);
layer('runIn', four, rehook - four, st(glide(A4, D3, rehook - four, 0.2)), -32, 'lowpass=f=2600', 0.02, 0.05);
sand(four, rehook - four, -31, 60);
// 5 the guess was right: one bright chord, cut short
layer('hope', rehook, right - rehook, pad([G2, D3, G3, Bb3], 0.04, 0.3), -29, 'lowpass=f=2400', 0.05, 0.04);
layer('hopeArp', rehook, right - rehook, st(seq([G3, Bb3, D4, G4, Bb4, D5], BEAT / 4, 8, 0.2)), -32, 'lowpass=f=5000', 0.05, 0.03);
hit(right, [Bb2, F3, Bb3, D4], -25, 0.7);
layer('empty', s(wordEnd()), feb - s(wordEnd()), pad([D2, A2, Eb3], 0.045, 0.6), -30, 'lowpass=f=900', 0.05, 0.05);
// 6 6 February: a clock, the fall, the hit; the morning after in major; and back down
const [plunge, bite, close, up, back, first, ten] = [T.plunge, T.plunge + 14, T.close, T.up, T.back, T.first + 2, T.ten].map(s);
layer('febPulse', feb, plunge - feb, st(seq([D2, D2, Eb2, D2], BEAT / 4, 11, 0.3)), -28, 'lowpass=f=2200', 0.02, 0.02);
layer('fall', plunge, bite - plunge, st(glide(A4, D2, bite - plunge, 0.2)), -27, 'lowpass=f=3000', 0.01, 0.01);
sand(plunge, 0.9, -29);
hit(bite, [D1 * 2, D2, Eb3, A3], -20, 1.8);
layer('after', bite + 0.4, close - bite - 0.4, st(seq([D2, D2, Eb2, D2], BEAT / 4, 11, 0.3)), -31, 'lowpass=f=1400', 0.2, 0.03);
riser(close, up, -29);
layer('climb', close, up - close, st(glide(D3, D5, up - close, 0.2)), -30, 'lowpass=f=5000', 0.05, 0.01);
hit(up, [Bb2, F3, Bb3, D4, F4], -21, 1.5);
beat(up, back, [Bb2 / 2, F3 / 2], 1);
layer('topPad', up, back - up, pad([Bb2, F3, Bb3, D4], 0.036, 0.4), -31, 'lowpass=f=2600', 0.02, 0.06);
layer('dive', back, 0.7, st(glide(D4, D2, 0.7, 0.2)), -28, 'lowpass=f=2400', 0.02, 0.05);
layer('low', back + 0.6, ten - back - 0.6, pad([D2, A2, Eb3], 0.045, 0.3), -30, 'lowpass=f=1100', 0.05, 0.05);
hit(first, [D1 * 2, D2, Eb3], -23, 0.8);
// 7 ten times: half time, a month going by faster and faster
const [month, half, payoff, divide, jaws, again, end] = [T.month, T.half, T.payoff, T.divide, T.jaws + 3, T.again, T.end + 2].map(s);
layer('tenPad', ten, payoff - ten, pad([G2, D3, G3, Bb3], 0.038, 0.2), -30, 'lowpass=f=1900', 0.05, 0.05);
beat(ten, month, [G2 / 2], 0, undefined, false);
beat(month, payoff, [G2 / 2, D2], 1);
layer('monthArp', month, payoff - month, st(seq([G3, Bb3, D4, Eb4, D4, Bb3], BEAT / 4, 10, 0.2)), -32, 'lowpass=f=4200', 0.05, 0.05);
hit(half, [D2, Eb3, G3], -24, 1.2);
// 8 from under the jaws: the beat through sand; the sum opens it; the snap
beat(payoff, divide, [D2, D2], 5, 300);
layer('den', payoff, again - payoff, pad([D2, A2, Eb3], 0.045, 0.15), -30, 'lowpass=f=700', 0.05, 0.05);
beat(divide, jaws, [D2, C3 / 2], 2);
layer('sumPad', divide, jaws - divide, pad([D3, Fs3, A3, D4], 0.034, 0.4), -31, 'lowpass=f=2600', 0.03, 0.03);
hit(divide, [D2, A2, Fs3, D4], -24, 1.2);
hit(jaws, [D1 * 2, D2, Eb3], -24, 0.6);
// 9 the last walk is the first one; the last chord rings under the outro
layer('walk2', again, s(T.know) - again, st(seq(WALK, BEAT / 4, 12, 0.3)), -26, 'lowpass=f=2400', 0.02, 0.02);
layer('walkPad2', again, s(T.know) - again, pad([D2, A2, Eb3], 0.045), -30, 'lowpass=f=1200', 0.05, 0.02);
const total = s(T.end) + 0.6 + 2;
hit(end, [D1 * 2, D2, A2, D3, Fs3, A3], -19, total - end);
layer('last', end, total - end, pad([D2, A2, D3, Fs3, A3], 0.04, 0.1), -29, 'lowpass=f=2200', 0.01, 1.5);

/** The frame of "tetap habis" in the re-hook, where the bright chord is taken away. */
function wordEnd() {
  return T.right + 18;
}

score.write(total);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, ${total.toFixed(2)} s with the outro) in public/episodes/${ID}`);

