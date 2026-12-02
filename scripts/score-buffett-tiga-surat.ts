/**
 * Original synthesized score for buffett-tiga-surat (no samples), timed from the narration cues and ducked under the
 * voice (scripts/score-lib.ts). A low, warm F major for the tribute; a lift on "Tapi"; a swell under the coin tower;
 * calm A minor for rule 1; a thinner D minor for rule 2 that cuts out on "Sekali kena, semuanya nol" (the zero lands
 * in silence); C major for rule 3; open G for the checklist; and the opening F major again under the last line.
 *
 *   npx tsx scripts/score-buffett-tiga-surat.ts
 */
import {readFileSync} from 'node:fs';
import {createScore, harm, swell} from './score-lib';

const ID = 'buffett-tiga-surat';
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
const beat = 0.5;
const F_MAJ = [87.31, 174.61, 220, 261.63];

// Tribute: low, warm F major, no rhythm.
layer('tribute', c.hook, c.snap - c.hook + 0.3, pad(F_MAJ, 0.042, 0.06), -31, 'lowpass=f=2200', 0.4, 0.3);
// "Tapi": B-flat major lift with a quiet pluck (the turn toward crypto).
layer('turn', c.snap, c.scale - c.snap + 0.3, pad([116.54, 233.08, 293.66, 349.23], 0.042), -32, 'lowpass=f=2600', 0.25, 0.3);
layer('turnPluck', c.snap, c.scale - c.snap, st(pluck(698.46, beat, 8, 0.14)), -38, 'lowpass=f=3200', 0.2, 0.2);
// The tower: E-flat major swelling as the column climbs, faster plucks like stacking coins.
const towerDur = c.r1 - c.scale;
layer('tower', c.scale, towerDur + 0.3, `(${pad([77.78, 155.56, 196, 233.08, 311.13], 0.045).split('|')[0]})*${swell(towerDur, 0.35)}|(${pad([77.78, 155.56, 196, 233.08, 311.13], 0.045).split('|')[1]})*${swell(towerDur, 0.35)}`, -30, 'lowpass=f=3000', 0.2, 0.4);
layer('towerPluck', c.scale, towerDur, st(pluck(932.33, beat / 2, 14, 0.1)), -39, 'lowpass=f=3600', 0.2, 0.3);
// Rule 1 + Fear & Greed: calm A minor with a slow tick (the gauge).
layer('rule1', c.r1, c.r2 - c.r1 + 0.3, pad([110, 220, 261.63, 329.63], 0.04, 0.08), -32, 'lowpass=f=2400', 0.4, 0.3);
layer('rule1Tick', c.fng, c.r2 - c.fng, st(pluck(1318.5, beat * 2, 30, 0.1)), -41, 'highpass=f=800', 0.3, 0.2);
// Rule 2 + liquidation: thinner D minor with a pulse that stops dead on "Sekali" (silence under "kena, semuanya nol").
const sekali = word('sekali');
layer('rule2', c.r2, sekali - c.r2, pad([73.42, 146.83, 174.61, 220], 0.04, 0.07), -32, 'lowpass=f=1800', 0.4, 0.12);
layer('rule2Pulse', c.liq, sekali - c.liq, st(pluck(587.33, beat / 2, 10, 0.12)), -38, 'lowpass=f=2600', 0.3, 0.08);
// Rule 3: C major, opens after the silence.
layer('rule3', c.r3, c.pay - c.r3 + 0.3, pad([65.41, 130.81, 196, 261.63, 329.63], 0.044), -31, 'lowpass=f=2800', 0.5, 0.3);
layer('rule3Pluck', c.r3, c.pay - c.r3, st(pluck(523.25, beat, 7, 0.12)), -39, 'lowpass=f=3000', 0.5, 0.2);
// Checklist: open G sus2.
layer('checklist', c.pay, c.end - c.pay + 0.3, pad([98, 196, 220, 293.66], 0.046, 0.06), -31, 'lowpass=f=2600', 0.3, 0.3);
// Last line: the opening F major returns (callback), with an echo; cut after the last word.
const endAt = score.lastWordEnd + 0.08;
layer('resolve', c.end, endAt - c.end, pad([...F_MAJ, 349.23], 0.05, 0.05), -29, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2600', 0.3, 0.06);

score.write(endAt);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, cut at ${endAt.toFixed(2)} s) in public/episodes/${ID}`);
