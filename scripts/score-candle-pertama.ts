/**
 * Original synthesized score for candle-pertama (no samples), timed from the narration cues and ducked under the voice
 * (scripts/score-lib.ts). The idea is the 21.30 open: a low, uneasy C minor with a heartbeat pulse while the first
 * candle dumps and the chaser is stopped (it stops dead on "stop"); a held suspension for "Yang sabar nunggu? Tiga.";
 * a calm, methodical D major for the rule, one pluck per step; a busier A minor pulse for the US open, which hangs on
 * an unresolved suspended chord under "lempar koin"; and the rule's pluck returns over an open D major for the payoff,
 * cut after the last word.
 *
 *   npx tsx scripts/score-candle-pertama.ts
 */
import {readFileSync} from 'node:fs';
import {createScore, harm} from './score-lib';

const ID = 'candle-pertama';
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
const pluck = (f: number, period: number, decay: number, amp = 0.5) => `${amp}*sin(2*PI*${f}*t)*exp(-mod(t,${period})*${decay})`;
/** A soft heartbeat: two low thumps per period. */
const heart = (period: number, amp = 0.5) =>
  `${amp}*sin(2*PI*55*t)*(exp(-mod(t,${period})*18)+0.6*exp(-mod(t+${period}*0.72,${period})*18))`;
const st = (e: string) => `${e}|${e}`;

const stop = word('stop');
const tiga = word('tiga');
const lempar = word('lempar');
const beat = 0.6;

// Hook: the 21.30 candle dumps, the chaser shorts it; uneasy C minor and a heartbeat, cut on "stop".
layer('hook', c.hook, stop - c.hook + 0.05, pad([65.41, 130.81, 155.56, 196], 0.04, 0.07), -31, 'lowpass=f=1900', 0.4, 0.05);
layer('hookHeart', c.hook + 0.3, stop - c.hook - 0.25, st(heart(beat * 1.5, 0.3)), -37, 'lowpass=f=400', 0.4, 0.05);
// "Yang sabar nunggu? Tiga.": a held suspension (Dsus4), quiet; it opens out on "Tiga".
layer('wait', c.snap - 0.2, tiga - c.snap + 0.4, pad([73.42, 146.83, 196, 220], 0.034, 0.05), -34, 'lowpass=f=2200', 0.4, 0.3);
layer('three', tiga, c.rule - tiga + 0.3, pad([73.42, 146.83, 185, 220], 0.038, 0.05), -32, 'lowpass=f=2400', 0.15, 0.3);
// The rule: calm D major; one pluck per step, in time with the checklist.
const ruleDur = c.why - c.rule;
layer('rule', c.rule, ruleDur + 0.3, pad([73.42, 146.83, 185, 220, 293.66], 0.04, 0.06), -31, 'lowpass=f=2600', 0.4, 0.4);
layer('rulePluck', c.rule, ruleDur, st(pluck(587.33, beat, 8, 0.1)), -40, 'lowpass=f=3000', 0.4, 0.3);
// The US open: A minor, a busier pulse; it hangs on Asus2 (no resolution) under "lempar koin".
layer('open', c.why, lempar - c.why + 0.3, pad([110, 220, 261.63, 329.63], 0.042, 0.12), -30, 'lowpass=f=2800', 0.3, 0.3);
layer('openPulse', c.why, lempar - c.why, st(pluck(440, beat / 2, 10, 0.12)), -38, 'lowpass=f=3200', 0.3, 0.2);
layer('coin', lempar, c.payoff - lempar + 0.25, pad([110, 220, 246.94, 329.63], 0.04, 0.2), -31, 'lowpass=f=2800', 0.15, 0.2);
// Payoff: open D major, the rule's pluck returns; cut after the last word.
const endAt = score.lastWordEnd + 0.08;
layer('payoff', c.payoff, endAt - c.payoff, pad([73.42, 146.83, 185, 220, 293.66, 369.99], 0.046, 0.05), -29, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2600', 0.3, 0.06);
layer('payoffPluck', c.payoff + 0.3, endAt - c.payoff - 0.3, st(pluck(587.33, beat, 8, 0.1)), -40, 'lowpass=f=3000', 0.4, 0.06);

score.write(endAt);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, cut at ${endAt.toFixed(2)} s) in public/episodes/${ID}`);
