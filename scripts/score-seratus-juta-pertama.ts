/**
 * Original synthesized score for seratus-juta-pertama (no samples), timed from the narration cues and ducked under
 * the voice (scripts/score-lib.ts). The idea is a clock: a tick runs the time-lapse and gets faster as the money
 * compounds. D minor under the slow first tank; an F major lift on "Tapi" with a double-time tick; a quiet G minor for
 * the worker; the engine's pulse in A minor; B-flat major where growth equals the deposit; a big E-flat major swell
 * under the 1 miliar pull-back; a thin drone for the boring phase and a tense tritone on the shortcut, which stops
 * dead on "likuidasi" (the reset lands in silence); an open F major for the rule; and the opening tick returns under
 * the last line, resolving to D major.
 *
 *   npx tsx scripts/score-seratus-juta-pertama.ts
 */
import {readFileSync} from 'node:fs';
import {createScore, harm, swell} from './score-lib';

const ID = 'seratus-juta-pertama';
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
const swelled = (notes: number[], amp: number, d: number, floor: number) => {
  const [l, r] = pad(notes, amp).split('|');
  return `(${l})*${swell(d, floor)}|(${r})*${swell(d, floor)}`;
};
const pluck = (f: number, period: number, decay: number, amp = 0.5) => `${amp}*sin(2*PI*${f}*t)*exp(-mod(t,${period})*${decay})`;
/** A clock tick: a short, bright click with a little body, once per period. */
const tick = (period: number, amp = 0.5) => `${amp}*(sin(2*PI*2093*t)+0.5*sin(2*PI*3136*t))*exp(-mod(t,${period})*90)`;
const st = (e: string) => `${e}|${e}`;
const beat = 0.5;
const D_MIN = [73.42, 146.83, 174.61, 220];

// Hook: the first tank fills slowly; a steady clock.
layer('first', c.hook, c.snap - c.hook + 0.3, pad(D_MIN, 0.042, 0.06), -31, 'lowpass=f=2200', 0.3, 0.3);
layer('firstTick', c.hook, c.snap - c.hook, st(tick(beat, 0.16)), -40, 'highpass=f=900', 0.1, 0.2);
// "Tapi": tank 10 fills in a year; F major and a double-time tick.
layer('tenth', c.snap, c.setup - c.snap + 0.2, pad([87.31, 174.61, 220, 261.63], 0.042), -31, 'lowpass=f=2600', 0.2, 0.25);
layer('tenthTick', c.snap, c.setup - c.snap - 0.2, st(tick(beat / 2, 0.16)), -39, 'highpass=f=900', 0.1, 0.2);
// The worker and the wage: quiet G minor, no clock.
layer('worker', c.setup, c.why - c.setup + 0.3, pad([98, 196, 233.08, 293.66], 0.038, 0.07), -33, 'lowpass=f=2000', 0.3, 0.3);
layer('workerPluck', c.setup, c.why - c.setup, st(pluck(587.33, beat * 2, 6, 0.1)), -41, 'lowpass=f=2600', 0.4, 0.3);
// The split: D minor again, sparse.
layer('split', c.why, c.engine - c.why + 0.6, pad(D_MIN, 0.04, 0.08), -32, 'lowpass=f=2200', 0.3, 0.4);
// The engine: A minor, a pulse that builds as the capital grows.
const engDur = c.cross - c.engine;
layer('engine', c.engine, engDur + 0.3, swelled([110, 220, 261.63, 329.63], 0.042, engDur, 0.5), -31, 'lowpass=f=2600', 0.4, 0.3);
layer('enginePulse', c.engine, engDur, st(pluck(440, beat, 9, 0.12)), -39, 'lowpass=f=3000', 0.4, 0.2);
// Growth = deposit: B-flat major, the tick in double time.
layer('cross', c.cross, c.x10 - c.cross + 0.3, pad([116.54, 233.08, 293.66, 349.23], 0.043), -31, 'lowpass=f=2800', 0.2, 0.3);
layer('crossTick', c.cross, c.x10 - c.cross, st(tick(beat / 2, 0.15)), -40, 'highpass=f=900', 0.2, 0.2);
// 1 miliar: the hero pull-back; E-flat major swells, plucks stack like the tanks.
const bigDur = c.trap - c.x10;
layer('miliar', c.x10, bigDur + 0.3, swelled([77.78, 155.56, 196, 233.08, 311.13], 0.046, bigDur, 0.4), -29, 'lowpass=f=3200', 0.2, 0.4);
layer('miliarPluck', c.x10, bigDur, st(pluck(932.33, beat / 4, 16, 0.1)), -39, 'lowpass=f=3600', 0.2, 0.3);
// The boring phase: a thin drone and a slow tick; the shortcut turns it into a tritone pulse that stops dead on
// "likuidasi" (silence under the shatter and "jam lo balik ke bulan nol").
const jalan = word('jalan');
const likuidasi = word('likuidasi');
layer('boring', c.trap, jalan - c.trap + 0.2, pad([110, 164.81], 0.036, 0.05), -34, 'lowpass=f=1600', 0.3, 0.2);
layer('boringTick', c.trap, jalan - c.trap, st(tick(beat * 2, 0.14)), -42, 'highpass=f=900', 0.2, 0.2);
layer('shortcut', jalan, likuidasi - jalan, pad([116.54, 164.81, 233.08], 0.04, 0.3), -32, 'lowpass=f=2400', 0.15, 0.06);
layer('shortcutPulse', jalan, likuidasi - jalan, st(pluck(466.16, beat / 4, 12, 0.12)), -38, 'lowpass=f=3000', 0.1, 0.06);
// The rule: open F major on the off-white ground.
layer('rule', c.pay, c.end - c.pay + 0.3, pad([87.31, 174.61, 220, 261.63, 349.23], 0.045, 0.06), -31, 'lowpass=f=2600', 0.6, 0.3);
// Last line: the opening clock returns (the loop), resolving to D major; cut after the last word.
const endAt = score.lastWordEnd + 0.08;
layer('resolve', c.end, endAt - c.end, pad([73.42, 146.83, 185, 220, 293.66], 0.05, 0.05), -29, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2600', 0.3, 0.06);
layer('resolveTick', c.end, endAt - c.end, st(tick(beat, 0.15)), -40, 'highpass=f=900', 0.3, 0.06);

score.write(endAt);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, cut at ${endAt.toFixed(2)} s) in public/episodes/${ID}`);
