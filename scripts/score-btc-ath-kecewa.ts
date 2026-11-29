/**
 * Original synthesized score for btc-ath-kecewa (no samples), timed from the narration cues and ducked under the voice
 * (scripts/score-lib.ts). Bright and playful for the low-poly valley: a plucked major pulse, a bouncy figure under the
 * cycles, a lighter bed for the rule, a warm build for the math, a ticking clock for the timing, an open chord to end.
 *
 *   npx tsx scripts/score-btc-ath-kecewa.ts
 */
import {createScore, harm} from './score-lib';

const score = createScore('btc-ath-kecewa');
const c = score.cues;
const {layer} = score;
const pad = (notes: number[], amp: number, breath = 0.1) => {
  const b = `(0.84+0.16*sin(2*PI*${breath}*t))`;
  const side = (detune: number) => `(${notes.map((f, k) => harm(f + detune, [amp / (k + 1) ** 0.3, amp * 0.4, amp * 0.2])).join('+')})*${b}`;
  return `${side(0)}|${side(0.35)}`;
};
const pluck = (f: number, period: number, decay: number, amp = 0.5) => `${amp}*sin(2*PI*${f}*t)*exp(-mod(t,${period})*${decay})`;
const st = (e: string) => `${e}|${e}`;
const beat = 0.56; // ~107 BPM

// Hook: C major, curious plucks.
layer('hook', c.hook, c.cycles - c.hook + 0.4, pad([130.81, 196, 261.63, 329.63], 0.042), -32, 'lowpass=f=2600', 0.05, 0.4);
layer('hookPluck', c.hook, c.cycles - c.hook, st(`${pluck(523.25, beat, 8, 0.2)}+${pluck(659.25, beat * 2, 7, 0.1)}`), -37, 'lowpass=f=3200', 0.05, 0.3);
// Cycles: G major, a bouncy pluck figure (each bounce gets lighter).
layer('cycles', c.cycles, c.rule - c.cycles + 0.4, pad([98, 196, 246.94, 293.66], 0.04), -32, 'lowpass=f=2400', 0.3, 0.4);
layer('bounce', c.cycles, c.rule - c.cycles, st(`${pluck(783.99, beat / 2, 11, 0.16)}+${pluck(392, beat, 9, 0.12)}`), -37, 'lowpass=f=3600', 0.3, 0.3);
// Rule: A minor, thinner (the pattern shrinking).
layer('rule', c.rule, c.math - c.rule + 0.4, pad([110, 220, 261.63, 329.63], 0.038, 0.07), -33, 'lowpass=f=2000', 0.3, 0.4);
// Math: F major, warm build.
layer('math', c.math, c.timing - c.math + 0.4, pad([87.31, 174.61, 220, 261.63, 349.23], 0.045), -31, 'lowpass=f=2600', 0.4, 0.4);
layer('mathPluck', c.math, c.timing - c.math, st(pluck(523.25, beat, 7, 0.14)), -38, 'lowpass=f=3000', 0.4, 0.3);
// Timing: D minor with a ticking clock.
layer('timing', c.timing, c.payoff - c.timing + 0.4, pad([73.42, 146.83, 174.61, 220], 0.04), -32, 'lowpass=f=1800', 0.3, 0.4);
layer('tick', c.timing, c.payoff - c.timing, st(pluck(1318.5, beat, 40, 0.12)), -41, 'highpass=f=800', 0.3, 0.3);
// Payoff: open C sus2, cut after the last word.
const endAt = score.lastWordEnd + 0.08;
layer('payoff', c.payoff, endAt - c.payoff, pad([65.41, 130.81, 196, 293.66], 0.05, 0.06), -29, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2600', 0.4, 0.06);

score.write(endAt);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, cut at ${endAt.toFixed(2)} s) in public/episodes/btc-ath-kecewa`);
