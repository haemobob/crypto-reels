/**
 * Original synthesized score for saham-23-jam (no samples), timed from the narration cues and ducked under the voice
 * (scripts/score-lib.ts). A clock tick under the new hours, a thinner bed for the "thin night" (spread, wick), a lift
 * for the rule, an open chord for the payoff.
 *
 *   npx tsx scripts/score-saham-23-jam.ts
 */
import {createScore, harm} from './score-lib';

const score = createScore('saham-23-jam');
const c = score.cues;
const {layer} = score;
const pad = (notes: number[], amp: number, breath = 0.1) => {
  const b = `(0.84+0.16*sin(2*PI*${breath}*t))`;
  const side = (detune: number) => `(${notes.map((f, k) => harm(f + detune, [amp / (k + 1) ** 0.3, amp * 0.4, amp * 0.2])).join('+')})*${b}`;
  return `${side(0)}|${side(0.35)}`;
};
const pluck = (f: number, period: number, decay: number, amp = 0.5) => `${amp}*sin(2*PI*${f}*t)*exp(-mod(t,${period})*${decay})`;
const st = (e: string) => `${e}|${e}`;
const beat = 0.5;

// Hook: A minor, curious plucks.
layer('hook', c.hook, c.why - c.hook + 0.3, pad([110, 220, 261.63, 329.63], 0.04), -32, 'lowpass=f=2600', 0.05, 0.3);
layer('hookPluck', c.hook, c.why - c.hook, st(`${pluck(659.25, beat, 8, 0.16)}+${pluck(880, beat * 2, 7, 0.08)}`), -37, 'lowpass=f=3200', 0.05, 0.2);
// Why + catch: F major with a ticking pulse (the clock).
layer('clocks', c.why, c.spread - c.why + 0.3, pad([87.31, 174.61, 220, 261.63], 0.042), -32, 'lowpass=f=2600', 0.3, 0.3);
layer('tick', c.why, c.spread - c.why, st(pluck(1318.5, beat, 40, 0.12)), -40, 'highpass=f=800', 0.3, 0.2);
// Spread: D minor, thinner (the thin night).
layer('fear', c.spread, c.wick - c.spread + 0.3, pad([73.42, 146.83, 174.61, 220], 0.04, 0.07), -32, 'lowpass=f=1800', 0.3, 0.3);
// Wick + rule: C major lift.
layer('twist', c.wick, c.payoff - c.wick + 0.3, pad([65.41, 130.81, 196, 261.63, 329.63], 0.045), -31, 'lowpass=f=2800', 0.3, 0.3);
layer('twistPluck', c.wick, c.payoff - c.wick, st(pluck(523.25, beat, 7, 0.14)), -38, 'lowpass=f=3000', 0.3, 0.2);
// Payoff: open G sus2, cut after the last word.
const endAt = score.lastWordEnd + 0.08;
layer('payoff', c.payoff, endAt - c.payoff, pad([98, 196, 220, 293.66], 0.05, 0.06), -29, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2600', 0.3, 0.06);

score.write(endAt);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, cut at ${endAt.toFixed(2)} s) in public/episodes/saham-23-jam`);
