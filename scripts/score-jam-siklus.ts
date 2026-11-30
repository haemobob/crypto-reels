/**
 * Original synthesized score for jam-siklus (no samples), timed from the narration cues and ducked under the voice
 * (scripts/score-lib.ts). A ticking-clock pulse under the three "clocks", a tense bed for the sentiment, a lift on the
 * four-years twist, an open chord for the payoff.
 *
 *   npx tsx scripts/score-jam-siklus.ts
 */
import {createScore, harm} from './score-lib';

const score = createScore('jam-siklus');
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
layer('hook', c.hook, c.rehook - c.hook + 0.3, pad([110, 220, 261.63, 329.63], 0.04), -32, 'lowpass=f=2600', 0.05, 0.3);
layer('hookPluck', c.hook, c.rehook - c.hook, st(`${pluck(659.25, beat, 8, 0.16)}+${pluck(880, beat * 2, 7, 0.08)}`), -37, 'lowpass=f=3200', 0.05, 0.2);
// The clocks: F major with a ticking pulse.
layer('clocks', c.rehook, c.fear - c.rehook + 0.3, pad([87.31, 174.61, 220, 261.63], 0.042), -32, 'lowpass=f=2600', 0.3, 0.3);
layer('tick', c.rehook, c.fear - c.rehook, st(pluck(1318.5, beat, 40, 0.12)), -40, 'highpass=f=800', 0.3, 0.2);
// Sentiment: D minor, thinner.
layer('fear', c.fear, c.twist - c.fear + 0.3, pad([73.42, 146.83, 174.61, 220], 0.04, 0.07), -32, 'lowpass=f=1800', 0.3, 0.3);
// Twist: C major lift.
layer('twist', c.twist, c.payoff - c.twist + 0.3, pad([65.41, 130.81, 196, 261.63, 329.63], 0.045), -31, 'lowpass=f=2800', 0.3, 0.3);
layer('twistPluck', c.twist, c.payoff - c.twist, st(pluck(523.25, beat, 7, 0.14)), -38, 'lowpass=f=3000', 0.3, 0.2);
// Payoff: open G sus2, cut after the last word.
const endAt = score.lastWordEnd + 0.08;
layer('payoff', c.payoff, endAt - c.payoff, pad([98, 196, 220, 293.66], 0.05, 0.06), -29, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2600', 0.3, 0.06);

score.write(endAt);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, cut at ${endAt.toFixed(2)} s) in public/episodes/jam-siklus`);
