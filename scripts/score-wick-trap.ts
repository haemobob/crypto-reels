/**
 * Original synthesized score for wick-trap (no samples), timed from the narration cues and ducked under the voice
 * (scripts/score-lib.ts). Light and playful for the notebook chart: a plucked pulse, a held breath before the sweep,
 * a bouncier figure for the rule and setup, a thinner bed for the honest check, an open chord to end.
 *
 *   npx tsx scripts/score-wick-trap.ts
 */
import {createScore, harm} from './score-lib';

const score = createScore('wick-trap');
const c = score.cues;
const {layer} = score;
const pad = (notes: number[], amp: number, breath = 0.1) => {
  const b = `(0.84+0.16*sin(2*PI*${breath}*t))`;
  const side = (detune: number) => `(${notes.map((f, k) => harm(f + detune, [amp / (k + 1) ** 0.3, amp * 0.4, amp * 0.2])).join('+')})*${b}`;
  return `${side(0)}|${side(0.35)}`;
};
const pluck = (f: number, period: number, decay: number, amp = 0.5) => `${amp}*sin(2*PI*${f}*t)*exp(-mod(t,${period})*${decay})`;
const st = (e: string) => `${e}|${e}`;
const beat = 0.5; // 120 BPM

// Hook + bait: D minor-ish curiosity, plucks.
layer('hook', c.hook, c.sweep - c.hook + 0.3, pad([146.83, 220, 293.66, 349.23], 0.04), -32, 'lowpass=f=2600', 0.05, 0.3);
layer('hookPluck', c.hook, c.sweep - c.hook, st(`${pluck(587.33, beat, 8, 0.18)}+${pluck(880, beat * 2, 7, 0.08)}`), -37, 'lowpass=f=3200', 0.05, 0.2);
// Sweep: the trap springs (lower, tighter).
layer('sweep', c.sweep, c.rule - c.sweep + 0.3, pad([73.42, 146.83, 174.61, 233.08], 0.045), -31, 'lowpass=f=2000', 0.1, 0.3);
// Rule + setup: F major, a bouncy figure (the checklist).
layer('rule', c.rule, c.check - c.rule + 0.3, pad([87.31, 174.61, 220, 261.63], 0.042), -32, 'lowpass=f=2600', 0.3, 0.3);
layer('rulePluck', c.rule, c.check - c.rule, st(`${pluck(698.46, beat / 2, 11, 0.14)}+${pluck(523.25, beat, 9, 0.1)}`), -37, 'lowpass=f=3600', 0.3, 0.2);
// Check: A minor, thinner and honest.
layer('check', c.check, c.payoff - c.check + 0.3, pad([110, 220, 261.63, 329.63], 0.036, 0.07), -33, 'lowpass=f=1900', 0.3, 0.3);
layer('tick', c.check, c.payoff - c.check, st(pluck(1318.5, beat, 40, 0.1)), -42, 'highpass=f=800', 0.3, 0.2);
// Payoff: open D sus2, cut after the last word.
const endAt = score.lastWordEnd + 0.08;
layer('payoff', c.payoff, endAt - c.payoff, pad([73.42, 146.83, 220, 329.63], 0.05, 0.06), -29, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2600', 0.3, 0.06);

score.write(endAt);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, cut at ${endAt.toFixed(2)} s) in public/episodes/wick-trap`);
