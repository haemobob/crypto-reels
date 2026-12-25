/**
 * Original synthesized score for dua-sentuhan (no samples), timed from the narration and ducked under the voice
 * (scripts/score-lib.ts). 128 BPM, A minor, high energy; every section starts its grid on its own cue, so a downbeat
 * lands on each cut.
 *
 * The hunt: a tight sixteenth pulse and a tick; on the first touch everything stops (nothing happens), the pulse comes
 * back with a riser and HAP is a hit into silence. The bog: soft drops of notes, half time. The chart: the beat drops
 * on the climb and runs through the 220; the fall is a long glide. Morning: the only major key (F – C), an arpeggio
 * climbing to 07.00, a hit when the trap shuts. "Belum": back to minor, a low pulse, glide down with the four. The
 * bog again, a small rise as it opens. January: the beat returns, a hit on KELUAR. Under the glass: the same beat
 * heard through water, a long glide to -24 %, a fast one up on "setengah". The question: a pad that opens to major on
 * the second touch; a stop; and the jaws shut on the last chord, which rings out under the 2 s outro.
 *
 *   npx tsx scripts/score-dua-sentuhan.ts
 */
import path from 'node:path';
import {T} from '../src/episodes/dua-sentuhan/timeline';
import {createScore, harm, n, noise} from './score-lib';

const ID = 'dua-sentuhan';
const score = createScore(ID);
const {layer} = score;
const s = (fr: number) => fr / 30;
const BEAT = 60 / 128;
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
const [A1, E2, G2, A2, C3, D3, E3, F3, G3, A3, C4, E4, F4, G4, A4, C5, E5, G5] = [55, 82.41, 98, 110, 130.81, 146.83, 164.81, 174.61, 196, 220, 261.63, 329.63, 349.23, 392, 440, 523.25, 659.26, 783.99];
const F2 = 87.31;

let id = 0;
/** The beat: kick on every beat, eighth-note bass, hats off the beat, a clap on 2 and 4. `lp` puts it under water. */
const beat = (from: number, to: number, roots: number[], lift = 0, lp?: number, clap = true) => {
  const d = to - from;
  const k = id++;
  const under = lp ? `,lowpass=f=${lp}` : '';
  layer(`kick${k}`, from, d, st(`sin(2*PI*(50+95*exp(-mod(t,${n(BEAT)})*30))*mod(t,${n(BEAT)}))*exp(-mod(t,${n(BEAT)})*9)*0.9`), -28 + lift, `lowpass=f=${lp ? 260 : 420}`, 0.003, 0.04);
  layer(`bass${k}`, from, d, st(seq(roots.flatMap((r) => Array(8).fill(r) as number[]), BEAT / 2, 7, 0.4)), -29 + lift, `lowpass=f=${lp ?? 620}`, 0.005, 0.04);
  if (lp) return;
  layer(`hat${k}`, from, d, st(`(random(0)*2-1)*exp(-mod(t+${n(BEAT / 2)},${n(BEAT)})*55)*0.5`), -37 + lift, `highpass=f=6500${under}`, 0.01, 0.04);
  if (clap && d > BEAT * 3) layer(`clap${k}`, from, d, st(`(random(0)*2-1)*exp(-mod(t+${n(BEAT)},${n(2 * BEAT)})*26)*0.8`), -34 + lift, 'bandpass=f=1500:w=1300', 0.003, 0.04);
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

const [touch, nope, bite, wait, chart, poke, fall, slam] = [T.touch, T.nope, T.bite + 1, T.wait, T.chart, T.poke, T.fall, T.slam].map(s);
// 1 the hunt: a pulse, a stop on the touch, the pulse again
layer('hunt', 0, touch, st(seq([A2, A2, E3, A2, C3, A2, E3, G3], BEAT / 4, 12, 0.3)), -27, 'lowpass=f=2400', 0.01, 0.02);
layer('huntPad', 0, touch, pad([A1, A2, E3], 0.05), -30, 'lowpass=f=1200', 0.05, 0.02);
layer('nothing', touch + 0.1, nope - touch, pad([A3 * 2, E4 * 2], 0.02, 0.7), -41, 'lowpass=f=3000', 0.3, 0.3);
layer('walk', nope, bite - nope, st(seq([A2, A2, E3, A2, C3, A2, E3, G3], BEAT / 4, 12, 0.3)), -28, 'lowpass=f=2600', 0.15, 0.01);
riser(nope + 0.4, bite, -31);
hit(bite, [A1, A2, E3, C4], -22);
// 2 the bog: drops of notes, half time
layer('bogPad', wait, chart - wait, pad([A1, A2, E3, C4], 0.036, 0.1), -31, 'lowpass=f=1500', 0.2, 0.05);
layer('drops', wait + 0.1, s(T.impact) - wait - 0.1, st(seq([E5, C5, A4, E4, G4, C5], BEAT, 5, 0.16)), -36, 'aecho=0.8:0.6:234|468:0.35|0.2,lowpass=f=4500', 0.05, 0.1);
layer('ring', s(T.impact) + 0.05, 1.8, st(`(${tone(A4)}+0.6*${tone(E5)})*exp(-t*2)*0.2`), -35, 'aecho=0.8:0.6:234|468:0.4|0.25', 0.003, 0.4);
riser(chart - 1.1, chart, -30);
// 3 the chart: the drop, through the shout and the 220
beat(chart, fall, [A1, A1, F2 / 2 * 1, G2 / 2], 2);
layer('chartPad', chart, fall - chart, pad([A2, E3, A3, C4], 0.036, 0.5), -31, 'lowpass=f=2200', 0.05, 0.1);
layer('climb', chart, poke - chart, st(seq([A3, C4, E4, G4, A4, C5, E5, G5], BEAT / 4, 9, 0.2)), -33, 'lowpass=f=5000', 0.02, 0.05);
hit(poke, [A2, E3, A3, E4], -26, 1.2);
layer('count', s(T.count), 1.4, st(seq([A4, C5, E5, C5], BEAT / 4, 14, 0.2)), -36, 'lowpass=f=6000', 0.02, 0.3);
layer('fall', fall, slam - fall, st(glide(E4, A1, slam - fall, 0.2)), -29, 'lowpass=f=2400', 0.02, 0.03);
hit(slam, [A1, A2, C3, E3], -21, 1.4);
// 4 morning: F – C, climbing to seven o'clock; the trap shuts
const [dawn, seven, second, rehook, four, drop4, rule2] = [T.rule1, T.seven, T.second + 1, T.rehook, T.four, T.drop4, T.rule2].map(s);
layer('dawnPad', dawn, second - dawn, pad([F2, C3, F3, A3, C4], 0.04, 0.2), -29, 'lowpass=f=2600', 0.15, 0.04);
layer('dawnArp', dawn, seven - dawn, st(seq([F3, A3, C4, F4, A4, C5], BEAT / 4, 8, 0.2)), -31, 'lowpass=f=5000', 0.05, 0.03);
layer('clock', seven, second - seven, st(seq([C5, G4], BEAT, 16, 0.2)), -37, 'lowpass=f=5000', 0.01, 0.05);
hit(seven, [F2, C3, A3, F4], -27, 1.2);
riser(s(T.second) - 1.0, second, -32);
hit(second, [F2 / 2, F2, C3, A3, C4], -21, 1.8);
layer('safe', second + 0.3, s(T.belum) - second - 0.3, pad([F2, C3, A3], 0.03, 0.3), -34, 'lowpass=f=1600', 0.2, 0.05);
// 5 not yet: minor again, a low pulse, down with the four
layer('belumPad', s(T.belum), rule2 - s(T.belum), pad([A1, A2, E3, F3], 0.045, 0.25), -29, 'lowpass=f=1500', 0.02, 0.1);
beat(s(T.belum), drop4, [A1, A1], 1, undefined, false);
hit(four, [A2, F3, A3], -28, 0.8);
layer('down4', drop4, rule2 - drop4, st(glide(A4, A1, rule2 - drop4, 0.2)), -30, 'lowpass=f=2600', 0.02, 0.05);
// 6 it opens again
const [reopen, exit, leave, cost, worst, half, question, first, close2, plant, snap] = [T.reopen, T.exit, T.leave, T.cost, T.worst, T.half, T.question, T.first, T.close2, T.plant, T.snap + 6].map(s);
layer('bog2', rule2, exit - rule2, pad([A1, A2, E3], 0.04, 0.1), -31, 'lowpass=f=1300', 0.05, 0.05);
layer('open', reopen - 0.1, exit - reopen + 0.1, st(seq([A3, C4, E4, G4, A4, C5], BEAT / 3, 8, 0.2)), -33, 'aecho=0.8:0.5:156:0.3,lowpass=f=5000', 0.02, 0.05);
// 7 January, and out
beat(exit, leave, [A1, G2 / 2], 2);
layer('janPad', exit, leave - exit, pad([A2, E3, A3, D3], 0.035, 0.5), -32, 'lowpass=f=2000', 0.03, 0.05);
hit(leave, [G2, D3, G3, G4], -22, 1.2);
// 8 under the glass
beat(cost, worst - 0.4, [A1, F2 / 2], 4, 300);
layer('deep', cost, question - cost, pad([A1, A2, C3, E3], 0.045, 0.15), -30, 'lowpass=f=700', 0.1, 0.05);
layer('dive', worst - 0.5, 0.75, st(glide(A3, A1, 0.75, 0.2)), -28, 'lowpass=f=1800', 0.02, 0.05);
hit(worst + 0.2, [A1, A2, C3], -23, 1.6);
layer('up', half - 0.25, 0.55, st(glide(A2, A4, 0.55, 0.2)), -29, 'lowpass=f=4000', 0.02, 0.05);
hit(half + 0.3, [C3, G3, C4, E4], -25, 1.0);
// 9 first, or second?
beat(question, first, [A1, F2 / 2], 0, undefined, false);
layer('qPad', question, close2 - question, pad([A2, E3, A3, C4], 0.036, 0.25), -30, 'lowpass=f=2000', 0.05, 0.05);
hit(first, [A2, C3, A3], -27, 0.8);
riser(first + 0.35, close2, -33);
hit(close2, [F2, C3, F3, A3, C4], -22, 1.0);
// 10 a stop, a breath, and the jaws; the last chord rings under the outro
layer('breath', plant, snap - plant, st(seq([A2, A2, E3, A2, C3, A2, E3, G3], BEAT / 4, 12, 0.3)), -29, 'lowpass=f=2400', 0.02, 0.01);
const total = s(T.end) + 0.6 + 2;
hit(snap, [A1, A2, E3, A3, C4, E4], -19, total - snap);
layer('last', snap, total - snap, pad([A1, A2, E3, A3, C4], 0.04, 0.1), -29, 'lowpass=f=2200', 0.01, 1.6);

score.write(total);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, ${total.toFixed(2)} s with the outro) in public/episodes/${ID}`);
