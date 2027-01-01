/**
 * Original synthesized score for tiga-jalan-2027 (no samples), timed from the narration and ducked under the voice
 * (scripts/score-lib.ts). 140 BPM, C major over the clouds and C minor over the lava: a toy theme park. Marimba and
 * music-box plucks, a bouncing bass, claps; every section starts its grid on its own cue, so a downbeat lands on each cut.
 * The clatter of the car on the rails, the chain of the lift hill, the wind and the bubbling lava are synthesized here too.
 *
 *   npx tsx scripts/score-tiga-jalan-2027.ts
 */
import path from 'node:path';
import {T} from '../src/episodes/tiga-jalan-2027/timeline';
import {createScore, harm, n, noise} from './score-lib';

const ID = 'tiga-jalan-2027';
const score = createScore(ID);
const {layer} = score;
const s = (fr: number) => fr / 30;
const BEAT = 60 / 140;
const st = (e: string) => `${e}|${e}`;
const [C2, Eb2, F2, G2, Ab2, A2, Bb2, C3, D3, Eb3, E3, F3, G3, Ab3, A3, Bb3, B3, C4, D4, Eb4, E4, F4, G4, Ab4, A4, B4, C5, D5, Eb5, E5, G5, A5, C6] = [65.41, 77.78, 87.31, 98, 103.83, 110, 116.54, 130.81, 146.83, 155.56, 164.81, 174.61, 196, 207.65, 220, 233.08, 246.94, 261.63, 293.66, 311.13, 329.63, 349.23, 392, 415.3, 440, 493.88, 523.25, 587.33, 622.25, 659.26, 783.99, 880, 1046.5];

/** A wooden bar: the note and its fourth harmonic, which dies first. */
const bar = (f: number, t: string) => `(sin(2*PI*${n(f)}*t)+0.45*sin(2*PI*${n(f * 4)}*t)*exp(-${t}*26)+0.16*sin(2*PI*${n(f * 2)}*t))`;
const tone = (f: number) => `(sin(2*PI*${n(f)}*t)+0.4*sin(2*PI*${n(f * 2)}*t)+0.2*sin(2*PI*${n(f * 3)}*t))`;
/** A looping line; 0 is a rest. `wood` = marimba, otherwise a round bass tone. */
const seq = (notes: number[], period: number, decay: number, amp = 0.5, wood = true) => {
  const m = `mod(t,${n(notes.length * period)})`;
  const loc = `mod(t,${n(period)})`;
  const v = (f: number) => (f === 0 ? '0' : wood ? bar(f, loc) : tone(f));
  let e = v(notes[notes.length - 1]);
  for (let k = notes.length - 2; k >= 0; k--) e = `if(lt(${m},${n((k + 1) * period)}),${v(notes[k])},${e})`;
  return `${amp}*${e}*exp(-${loc}*${decay})*min(1,${loc}*400)`;
};
const pad = (notes: number[], amp: number, breath = 0.3) => {
  const b = `(0.85+0.15*sin(2*PI*${breath}*t))`;
  const side = (d: number) => `(${notes.map((f, k) => harm(f + d, [amp / (k + 1) ** 0.3, amp * 0.35, amp * 0.14])).join('+')})*${b}`;
  return `${side(0)}|${side(0.5)}`;
};
const glide = (f0: number, f1: number, d: number, amp: number) => {
  const ph = (k: number) => `2*PI*${k}*(${n(f0)}*t+${n((f1 - f0) / (2 * d))}*t*t)`;
  return `${amp}*(sin(${ph(1)})+0.4*sin(${ph(2)})+0.2*sin(${ph(3)}))`;
};
let id = 0;
/** The bounce: kick on the beat, an octave-hopping bass, hats off the beat, claps on 2 and 4. */
const beat = (from: number, to: number, roots: number[], lift = 0, clap = true) => {
  const d = to - from;
  const k = id++;
  layer(`kick${k}`, from, d, st(`sin(2*PI*(52+100*exp(-mod(t,${n(BEAT)})*32))*mod(t,${n(BEAT)}))*exp(-mod(t,${n(BEAT)})*10)*0.9`), -28 + lift, 'lowpass=f=480', 0.003, 0.03);
  layer(`bass${k}`, from, d, st(seq(roots.flatMap((r) => [r, r * 2, r, r * 2, r, r * 2, r, r * 2]), BEAT / 2, 8, 0.4, false)), -28.5 + lift, 'lowpass=f=900', 0.004, 0.03);
  layer(`hat${k}`, from, d, st(`(random(0)*2-1)*exp(-mod(t+${n(BEAT / 2)},${n(BEAT)})*60)*0.5`), -37 + lift, 'highpass=f=7000', 0.01, 0.03);
  if (clap && d > BEAT * 2) layer(`clap${k}`, from, d, st(`(random(0)*2-1)*exp(-mod(t+${n(BEAT)},${n(2 * BEAT)})*24)*0.5`), -33 + lift, 'highpass=f=900,lowpass=f=5200', 0.003, 0.03);
};
/** A hit: a soft boom with a marimba chord on top. */
const hit = (at: number, chord: number[], lufs: number, d = 1.4, boom = 0.5) => {
  const k = id++;
  const c = (x: number) => chord.map((f) => `0.1*${bar(f + x, 't')}`).join('+');
  const b = `${boom}*sin(2*PI*(50+45*exp(-t*24))*t)*exp(-t*5)`;
  layer(`hit${k}`, at, d, `(${c(0)})*exp(-t*3)+${b}|(${c(0.6)})*exp(-t*3)+${b}`, lufs, 'aecho=0.8:0.45:120|210:0.25|0.16,lowpass=f=6500', 0.002, 0.3);
};
const riser = (from: number, to: number, lufs = -32) => layer(`rise${id++}`, from, to - from, st(`(0.5*sin(2*PI*(240*t+${n(330 / (to - from))}*t*t))+0.3*(random(0)*2-1))*pow(t/${n(to - from)},2)`), lufs, 'highpass=f=700', 0.01, 0.01);
/** Wheels over the ties: `rate` clacks a second, speeding up to `rate2`. */
const clatter = (from: number, to: number, rate: number, rate2: number, lufs: number) => {
  const d = to - from;
  const ph = `mod(${n(rate)}*t+${n((rate2 - rate) / (2 * d))}*t*t,1)`;
  layer(`clack${id++}`, from, d, st(`(0.6*(random(0)*2-1)+0.5*sin(2*PI*420*t))*exp(-${ph}*9)*0.5`), lufs, 'highpass=f=260,lowpass=f=3600', 0.01, 0.06);
};
const wind = (from: number, d: number, lufs: number) => {
  const f = path.join(score.tmp, `wind${id++}.wav`);
  noise(f, d, 'pink', `highpass=f=500,lowpass=f=4200,afade=t=in:d=${n(d * 0.6)},afade=t=out:st=${n(d * 0.75)}:d=${n(d * 0.25)}`);
  score.addFile(f, from, lufs);
};
/** Lava: round bubbles popping upward in pitch. */
const bubbles = (from: number, to: number, lufs: number) => {
  const b = (p: number, off: number, f: number) => `sin(2*PI*(${f}+${f * 5}*mod(t+${off},${p}))*mod(t+${off},${p}))*exp(-mod(t+${off},${p})*26)`;
  layer(`bubble${id++}`, from, to - from, `0.4*(${b(0.37, 0.1, 150)}+${b(0.61, 0.3, 210)})|0.4*(${b(0.43, 0.2, 180)}+${b(0.53, 0.05, 130)})`, lufs, 'lowpass=f=2400', 0.05, 0.08);
};

const [six, mid, flip, top, both, why, fell, worse, next, one] = [T.six + 3, T.mid, T.flip, T.top + 4, T.both, T.why, T.fell - 10, T.worse, T.next - 2, T.one].map(s);
// 1 over the edge: the theme already running, a falling slide, the floor; then tiptoe over the lava
const THEME = [C5, G4, E4, G4, C5, E5, D5, G4];
layer('theme', 0, six, st(seq(THEME, BEAT / 2, 7, 0.3)), -25, 'aecho=0.8:0.4:160:0.2', 0.003, 0.02);
beat(0, six, [C2, C2], 0);
layer('fall', s(14), six - s(14), st(glide(C5, C3, six - s(14), 0.2)), -30, 'lowpass=f=3200', 0.15, 0.01);
clatter(0, six, 9, 21, -32);
wind(s(8), six - s(8), -30);
hit(six, [C3, Eb3, G3, C4], -21, 1);
layer('tip', six + 0.3, flip - six - 0.3, st(seq([C3, 0, Eb3, 0, D3, 0, G3, Ab3], BEAT / 2, 9, 0.35)), -27, 'aecho=0.8:0.4:160:0.2', 0.01, 0.03);
bubbles(six, flip, -33);
hit(mid, [C3, Eb3, Ab3], -27, 0.8, 0.25);
// 2 the climb: the chain, a scale running up, the summit in major
beat(flip, both, [F2, G2], 1);
layer('climb', flip, top - flip, st(seq([C4, E4, G4, C5, D4, F4, A4, D5, E4, G4, C5, E5], BEAT / 4, 9, 0.3)), -26, 'aecho=0.8:0.4:160:0.2', 0.01, 0.02);
clatter(flip, top, 12, 20, -33);
riser(flip, top, -31);
hit(top, [C4, E4, G4, C5, E5], -21, 1.2);
layer('topArp', top + 0.2, both - top - 0.2, st(seq([G5, E5, C5, E5], BEAT / 4, 10, 0.25)), -30, 'aecho=0.8:0.4:160:0.25', 0.02, 0.04);
hit(both, [C3, G3, Eb4], -26, 0.5, 0.3);
hit(s(T.both + 8), [C4, E4, G4, C5], -25, 0.8, 0.3);
beat(s(T.both + 8), why, [C2, G2], 0);
// 3 2026: down the minor scale; three stabs, each lower; the question
beat(why, worse, [Ab2, G2, F2, Eb2], 0);
layer('down', why, fell - why, st(seq([C5, Bb3 * 2, Ab4, G4, F4, Eb4, D4, C4], BEAT / 2, 7, 0.3)), -27, 'aecho=0.8:0.4:160:0.2', 0.01, 0.03);
clatter(why, fell, 18, 12, -35);
hit(fell, [Ab2, Eb3, Ab3, C4], -24, 1);
hit(worse, [C3, G3, C4, Eb4], -25, 0.7);
hit(s(T.worse + 11), [Ab2, Eb3, Ab3, C4], -24.5, 0.7);
hit(s(T.worse + 22), [F2 * 2, C3, F3, Ab3], -24, 0.9);
layer('worsePulse', worse, next - worse, st(seq([C2, C2, C3, C2], BEAT / 4, 11, 0.35, false)), -30, 'lowpass=f=1500', 0.01, 0.03);
[G4, B4, D5].forEach((f, i) => hit(next + i * 0.13, [f, f * 1.5], -28, 0.7, 0));
riser(next + 0.15, one, -31);
// 4 road 1: the lava groove; the days tick by
const [days, under, two, june, dec, half, three, first, never, turn] = [T.days, T.under, T.two, T.june, T.dec, T.half, T.three, T.first, T.never, T.turn].map(s);
hit(one, [C2 * 2, G3, C4, Eb4], -24, 0.9);
beat(one, under, [C2, C2, Ab2 / 2, G2 / 2], 0);
layer('lava', one, under - one, st(seq([C4, 0, Eb4, C4, 0, G4, 0, Ab4, G4, 0, Eb4, 0, D4, 0, B3, 0], BEAT / 4, 10, 0.3)), -28, 'aecho=0.8:0.4:160:0.25', 0.02, 0.04);
bubbles(one, under, -33);
clatter(one, two, 14, 14, -37);
layer('count', days, under - days, st(seq([C5, C5, Eb5, C5], BEAT / 8, 16, 0.2)), -32, '', 0.02, 0.02);
// up through the clouds: 306 days, and the air clears
hit(under, [F3, A3, C4, G4], -24, 0.9);
layer('clear', under, two - under, st(seq([C5, 0, A4, 0, F4, 0, G4, 0], BEAT / 2, 7, 0.28)), -29, 'aecho=0.8:0.4:160:0.25', 0.02, 0.05);
// 5 road 2: the summit in major, one bar of joy; the slide to December
hit(two, [F3, A3, C4, F4], -25, 0.9);
beat(two, dec, [F2, G2], 1);
layer('joy', two, june - two, st(seq([C5, E5, G5, E5, D5, G5, A5, G5], BEAT / 4, 9, 0.25)), -28, 'aecho=0.8:0.4:160:0.25', 0.01, 0.03);
hit(june, [C4, E4, G4, C5, E5], -22, 1);
layer('slide', dec, half - dec, st(glide(C5, C3, half - dec, 0.22)), -27, 'lowpass=f=3400', 0.02, 0.01);
clatter(dec, three, 14, 22, -33);
wind(dec, half - dec + 0.2, -31);
hit(half, [C2 * 2, G2, Eb3, C4], -22, 1);
layer('left', half + 0.25, three - half - 0.25, st(seq([C3, 0, Eb3, 0, G3, 0, Eb3, 0], BEAT / 2, 9, 0.35)), -28, '', 0.02, 0.04);
// 6 road 3: light and quick, and it never comes back
beat(three, turn, [C2, G2, A2, F2], 0);
layer('light', three, turn - three, st(seq([E5, 0, G5, E5, 0, C5, D5, 0, E5, 0, A5, G5, 0, E5, D5, 0], BEAT / 4, 9, 0.28)), -28, 'aecho=0.8:0.4:160:0.25', 0.01, 0.04);
hit(first, [C4, G4, E5], -27, 0.7, 0.25);
// left behind: a hop and a shrug
hit(never, [A3, Eb4, C5], -26, 0.7, 0.3);
// 7 three finishes: a little fanfare, one step higher each; then the honest line over almost nothing
const [only, but, panic, greed, wait, payoff, plan, last, up, end] = [T.only, T.but, T.panic, T.greed, T.wait, T.payoff, T.plan, T.last, T.up, T.end].map(s);
hit(turn, [C3, G3, C4], -25, 0.5);
[[C4, E4, G4], [F4, A4, C5], [G4, B4, D5]].forEach((c, r) => hit(s(T.turn + 14 + r * 6), c, -25, 0.6, 0.3));
hit(s(T.higher), [C4, E4, G4, C5, E5], -22, 1.1);
beat(turn, only, [C2, F2], 1);
layer('honest', only, but - only, pad([C3, G3, D4], 0.04), -31, 'lowpass=f=1800', 0.03, 0.05);
layer('honestPluck', only, but - only, st(seq([G4, 0, D4, 0], BEAT, 5, 0.3)), -30, 'aecho=0.8:0.4:160:0.25', 0.01, 0.05);
layer('sneak', but, panic - but, st(seq([C3, C3, Eb3, C3, Ab2, Ab2, G2, G2], BEAT / 4, 11, 0.35)), -28, '', 0.02, 0.02);
riser(but + 0.2, panic, -30);
// 8 the three: a tumble, a strut, a yawn
hit(panic, [C3, Eb3, G3 * 1.06], -23, 0.6);
layer('tumble', panic + 0.1, greed - panic - 0.1, st(seq([C5, Ab4, F4, D4, B3, Ab3, F3, D3], BEAT / 6, 12, 0.3)), -27, '', 0.01, 0.02);
beat(greed, wait, [F2], 1);
layer('strut', greed, wait - greed, st(seq([C5, E5, G5, C6, G5, E5], BEAT / 4, 9, 0.28)), -27, 'aecho=0.8:0.4:160:0.25', 0.01, 0.02);
layer('yawn', wait, payoff - wait, st(seq([C3, G2, C3, G2], BEAT, 4, 0.4)), -27, 'aecho=0.8:0.4:160:0.2', 0.01, 0.05);
layer('yawnSlide', s(T.wait + 9), 0.9, st(glide(G4, D4, 0.9, 0.12)), -33, 'lowpass=f=1800', 0.1, 0.3);
// 9 the plan: the first warm chord; it lands on "rencananya"
layer('warm', payoff, last - payoff, pad([F2, C3, A3, E4], 0.045, 0.3), -29, 'lowpass=f=2600', 0.1, 0.08);
layer('warmPluck', payoff, plan - payoff, st(seq([A4, C5, E5, C5], BEAT / 2, 6, 0.28)), -29, 'aecho=0.8:0.4:160:0.25', 0.02, 0.04);
hit(plan, [C3, G3, E4, C5], -22, 1.3);
beat(plan, last, [C2, G2], -1);
// 10 the edge again, the theme that opened it; the last chord rings out under the outro
layer('theme2', last, end - last, st(seq(THEME, BEAT / 2, 7, 0.3)), -26, 'aecho=0.8:0.4:160:0.2', 0.01, 0.03);
beat(last, up, [Ab2, Bb2], 0);
beat(up, end, [C2, G2], 1);
clatter(last, end, 7, 10, -37);
const total = s(T.end) + 0.6 + 2;
riser(s(T.do2) - 0.1, end + 0.2, -32);
hit(end + 0.2, [C2 * 2, G2, C3, E3, G3, C4, E4], -19, total - end - 0.2);
layer('ring', end + 0.2, total - end - 0.2, pad([C3, G3, C4, E4], 0.04, 0.2), -29, 'lowpass=f=2600', 0.01, 1.4);

score.write(total);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, ${total.toFixed(2)} s with the outro) in public/episodes/${ID}`);
