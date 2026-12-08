/**
 * Original synthesized score for lima-candle (no samples), timed from the narration cues and ducked under the voice
 * (scripts/score-lib.ts). The idea is a checklist being tested: a light, curious A minor under the hook and the coin;
 * a brisk pluck pulse through the five candles, one chord per candle (Am, F, C, then G hanging on an unresolved Esus4
 * for the doji); the pulse stops on "Tapi" and a held Dsus4 suspension waits for "tempatnya"; it resolves into D major
 * for the two-day level, and the pluck returns over an open D major for the payoff, cut after "Lewatin."
 *
 *   npx tsx scripts/score-lima-candle.ts
 */
import {readFileSync} from 'node:fs';
import {createScore, harm} from './score-lib';

const ID = 'lima-candle';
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
const st = (e: string) => `${e}|${e}`;

const beat = 0.56; // ~107 BPM
const tempatnya = word('tempatnya');
const doji = c.doji;
const endAt = score.lastWordEnd + 0.08;

// Hook and the year/coin test: curious A minor, a soft pluck every beat.
layer('hook', c.hook, c.hammer - c.hook + 0.2, pad([110, 220, 261.63, 329.63], 0.036, 0.08), -32, 'lowpass=f=2200', 0.25, 0.2);
layer('hookPluck', c.hook + 0.2, c.hammer - c.hook - 0.2, st(pluck(659.25, beat, 9, 0.09)), -41, 'lowpass=f=3200', 0.3, 0.15);
// The five candles: one chord per candle, a brisk half-beat pulse throughout.
layer('hammer', c.hammer, c.star - c.hammer + 0.2, pad([110, 220, 261.63, 329.63], 0.04, 0.1), -31, 'lowpass=f=2600', 0.15, 0.2);
layer('star', c.star, c.engulf - c.star + 0.2, pad([87.31, 174.61, 220, 261.63], 0.04, 0.1), -31, 'lowpass=f=2600', 0.15, 0.2);
layer('engulf', c.engulf, doji - c.engulf + 0.2, pad([65.41, 130.81, 164.81, 196], 0.04, 0.1), -31, 'lowpass=f=2600', 0.15, 0.2);
layer('doji', doji, c.turn - doji + 0.15, pad([82.41, 164.81, 220, 246.94], 0.04, 0.1), -31, 'lowpass=f=2600', 0.15, 0.15);
layer('listPulse', c.hammer, c.turn - c.hammer, st(pluck(440, beat / 2, 11, 0.11)), -38, 'lowpass=f=3400', 0.2, 0.08);
// "Tapi ... tempatnya": the pulse stops; a held suspension, opening on "tempatnya".
layer('wait', c.turn, tempatnya - c.turn + 0.3, pad([73.42, 146.83, 196, 220], 0.032, 0.05), -34, 'lowpass=f=2000', 0.2, 0.3);
// The two-day level: D major resolves, the pluck comes back slower.
layer('level', tempatnya, c.payoff - tempatnya + 0.3, pad([73.42, 146.83, 185, 220, 293.66], 0.04, 0.06), -31, 'lowpass=f=2600', 0.2, 0.4);
layer('levelPluck', c.level, c.payoff - c.level, st(pluck(587.33, beat, 8, 0.1)), -40, 'lowpass=f=3000', 0.4, 0.3);
// Payoff: open D major, the pluck continues; cut after the last word.
layer('payoff', c.payoff, endAt - c.payoff, pad([73.42, 146.83, 185, 220, 293.66, 369.99], 0.046, 0.05), -29, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2600', 0.3, 0.06);
layer('payoffPluck', c.payoff + 0.2, endAt - c.payoff - 0.2, st(pluck(587.33, beat, 8, 0.1)), -40, 'lowpass=f=3000', 0.3, 0.06);

score.write(endAt);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, cut at ${endAt.toFixed(2)} s) in public/episodes/${ID}`);
