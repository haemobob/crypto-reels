/**
 * Original synthesized score for cetak-uang (no samples), timed from the narration and ducked under the voice
 * (scripts/score-lib.ts). The idea is the press: a light, curious G major with a question-mark pluck for the hook
 * (it hangs on Gsus2 under "orang?"); an uneasy E minor with a rattling pulse while the press prints, then a rising
 * tone that climbs with the 1966 tower and cuts dead on "persen"; a plain D major for the kampung, one pluck a step,
 * twice as busy once the money is printed ×10; B minor for the rule that resolves to G on "barangnya"; a sparse
 * A minor with a clockwork tick for Bitcoin's locked press; a low C minor under the three red candles; and the
 * kampung's pluck returns over an open D major for the payoff, cut after the last word.
 *
 *   npx tsx scripts/score-cetak-uang.ts
 */
import {readFileSync} from 'node:fs';
import {createScore, harm, n} from './score-lib';

const ID = 'cetak-uang';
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
/** A tone gliding from f0 to f1 over d seconds (linear frequency). */
const glide = (f0: number, f1: number, d: number, amp: number) => `${amp}*sin(2*PI*(${n(f0)}*t+${n((f1 - f0) / (2 * d))}*t*t))`;

const orang = word('orang');
const nyetak = word('nyetak');
const harga0 = word('harga');
const persen0 = word('persen');
const harga1 = word('harga', 1);
const barangnya = word('barangnya');
const turun = word('turun');
const beat = 0.5;

// Hook: curious G major with a light pluck; it hangs on Gsus2 under "orang?".
layer('hook', c.hook, orang - c.hook + 0.1, pad([98, 196, 246.94, 293.66], 0.036, 0.08), -32, 'lowpass=f=2400', 0.2, 0.2);
layer('hookPluck', c.hook + 0.2, orang - c.hook - 0.2, st(pluck(783.99, beat, 9, 0.09)), -41, 'lowpass=f=3400', 0.3, 0.2);
layer('ask', orang, c.snap - orang + 0.1, pad([98, 196, 220, 293.66], 0.034, 0.08), -33, 'lowpass=f=2400', 0.1, 0.12);
// Snap: uneasy E minor; the press rattles from "nyetak" to "harga"; a tone climbs with the tower and cuts on "persen".
layer('snap', c.snap, persen0 - c.snap + 0.15, pad([82.41, 123.47, 164.81, 196], 0.04, 0.1), -31, 'lowpass=f=2000', 0.1, 0.08);
layer('press', nyetak - 0.1, harga0 - nyetak + 0.3, st(pluck(329.63, 0.15, 22, 0.12)), -38, 'lowpass=f=2600', 0.15, 0.3);
layer('rise', harga0, persen0 - harga0 + 0.05, st(glide(110, 330, persen0 - harga0, 0.12)), -36, 'lowpass=f=1800', 0.3, 0.04);
// Kampung: a plain D major, one pluck a step; twice as busy once the money is printed.
layer('kampung', c.kampung, c.rule - c.kampung + 0.3, pad([73.42, 110, 146.83, 185, 220], 0.038, 0.06), -32, 'lowpass=f=2400', 0.4, 0.4);
layer('kampungPluck', c.kampung + 0.1, c.print - c.kampung - 0.1, st(pluck(587.33, beat, 8, 0.1)), -40, 'lowpass=f=3000', 0.3, 0.1);
layer('printPluck', c.print, c.rule - c.print, st(pluck(587.33, beat / 2, 10, 0.1)), -39, 'lowpass=f=3000', 0.1, 0.3);
// Rule: B minor, slow; resolves to G major on "barangnya".
layer('rule', c.rule, barangnya - c.rule + 0.2, pad([61.74, 92.5, 123.47, 146.83, 185], 0.04, 0.05), -31, 'lowpass=f=2200', 0.4, 0.2);
layer('ruleLift', harga1, barangnya - harga1, st(pluck(493.88, beat, 7, 0.08)), -41, 'lowpass=f=3000', 0.3, 0.2);
layer('resolve', barangnya, c.crypto - barangnya + 0.2, pad([98, 146.83, 196, 246.94], 0.04, 0.05), -31, 'lowpass=f=2600', 0.15, 0.25);
// Crypto: sparse A minor with a clockwork tick (the locked press).
layer('crypto', c.crypto, c.limit - c.crypto + 0.2, pad([110, 164.81, 220, 261.63], 0.036, 0.07), -32, 'lowpass=f=2400', 0.3, 0.2);
layer('tick', c.crypto + 0.3, c.limit - c.crypto - 0.3, st(pluck(1318.5, beat, 40, 0.06)), -42, 'highpass=f=600,lowpass=f=5000', 0.3, 0.2);
// Limit: low C minor; it drops to the root as the candles fall.
layer('limit', c.limit, turun - c.limit + 0.1, pad([65.41, 98, 130.81, 155.56], 0.04, 0.06), -31, 'lowpass=f=1800', 0.25, 0.1);
layer('fall', turun, c.payoff - turun + 0.2, pad([65.41, 77.78, 98, 130.81], 0.042, 0.04), -30, 'lowpass=f=1400', 0.08, 0.25);
// Payoff: open D major, the kampung's pluck returns; cut after the last word.
const endAt = score.lastWordEnd + 0.08;
layer('payoff', c.payoff, endAt - c.payoff, pad([73.42, 146.83, 185, 220, 293.66, 369.99], 0.044, 0.05), -29, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2600', 0.3, 0.06);
layer('payoffPluck', c.payoff + 0.3, endAt - c.payoff - 0.3, st(pluck(587.33, beat, 8, 0.1)), -40, 'lowpass=f=3000', 0.4, 0.06);

score.write(endAt);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, cut at ${endAt.toFixed(2)} s) in public/episodes/${ID}`);
