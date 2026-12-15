/**
 * Original synthesized score for ikut-depan (no samples), timed from the narration and ducked under the voice
 * (scripts/score-lib.ts). The idea is the ring: a four-note figure that goes round and round (A, C, E, D) and never
 * resolves. A soft A minor night under the garden; the figure enters when the line closes into a ring and speeds up
 * under the 335 laps (the time-lapse), slowing back as the food is named; an F suspension for the twist; a sparse A
 * minor under the name card and one held E for the mirror. The queue brings a steady pulse that thins as the
 * information turns out to be only the front's, and stops dead on "bubar". The proof sits on a low D minor with a tone
 * climbing to "lipat" and falling on "anjlok". The callback is the way home: the ring figure stops when the leaders
 * leave the track and a warm C major opens at dusk. The question is an open A sus2, cut after the last word.
 *
 *   npx tsx scripts/score-ikut-depan.ts
 */
import {readFileSync} from 'node:fs';
import {createScore, harm, n} from './score-lib';

const ID = 'ikut-depan';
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
const st = (e: string) => `${e}|${e}`;
/** The ring: four notes in turn, one per period, each plucked and decaying. */
const ring4 = (notes: [number, number, number, number], period: number, decay: number, amp = 0.5) => {
  const m = `mod(t,${4 * period})`;
  const s = (f: number) => `sin(2*PI*${n(f)}*t)`;
  return `${amp}*(if(lt(${m},${period}),${s(notes[0])},if(lt(${m},${2 * period}),${s(notes[1])},if(lt(${m},${3 * period}),${s(notes[2])},${s(notes[3])}))))*exp(-mod(t,${period})*${decay})`;
};
const pluck = (f: number, period: number, decay: number, amp = 0.5) =>
  `${amp}*(sin(2*PI*${n(f)}*t)+0.3*sin(2*PI*${n(f * 2)}*t))*exp(-mod(t,${period})*${decay})`;
/** A tone gliding from f0 to f1 over d seconds (linear frequency), with two overtones for phone speakers. */
const glide = (f0: number, f1: number, d: number, amp: number) => {
  const ph = (k: number) => `2*PI*${k}*(${n(f0)}*t+${n((f1 - f0) / (2 * d))}*t*t)`;
  return `${amp}*(sin(${ph(1)})+0.4*sin(${ph(2)})+0.2*sin(${ph(3)}))`;
};

const beat = 0.6; // 100 BPM
const RING: [number, number, number, number] = [440, 523.25, 659.25, 587.33];
const lingkaran = word('lingkaran');
const tiga = word('tiga');
const putaran = word('putaran');
const makanannya1 = word('makanannya', 1);
const bubar = word('bubar');
const lipat = word('lipat');
const anjlok = word('anjlok');
const keluar = word('keluar');
const endAt = score.lastWordEnd + 0.08;

const Am = [110, 220, 261.63, 329.63];
// 1–2 The garden at night: soft A minor.
// the opening rush (15 Dec 2026): everyone buying, notifications flooding; a fast bright pulse and a rising glide
// that cut off as the buyers turn into caterpillars ("tujuh hari"), where the night pad takes over
const tujuh = word('tujuh');
layer('rush', c.hook, tujuh + 0.1, st(ring4([659.25, 783.99, 880, 987.77], beat / 4, 12, 0.09)), -38, 'lowpass=f=4200', 0.01, 0.12);
layer('rushRise', c.hook, tujuh + 0.1, st(glide(220, 660, tujuh + 0.1, 0.05)), -40, 'lowpass=f=3000', 0.05, 0.12);
layer('night', tujuh - 0.1, c.ring - tujuh + 0.3, pad(Am, 0.034, 0.06), -32, 'lowpass=f=1800', 0.3, 0.2);
// 3–4 The ring closes: the four-note figure starts on "lingkaran" and goes round.
layer('ring', lingkaran - 0.05, c.laps - lingkaran + 0.1, st(ring4(RING, beat, 4, 0.08)), -40, 'lowpass=f=3600', 0.3, 0.05);
layer('noLeader', c.ring, c.laps - c.ring + 0.2, pad([110, 164.81, 220, 329.63], 0.036, 0.05), -32, 'lowpass=f=1800', 0.3, 0.2);
// 5 The laps: the figure at time-lapse speed from "tiga" to "putaran", then back to the slow ring for the food.
layer('lapsPad', c.laps, c.twist - c.laps + 0.2, pad(Am, 0.036, 0.08), -31, 'lowpass=f=2000', 0.1, 0.2);
layer('lapsFast', tiga - 0.1, putaran - tiga + 0.4, st(ring4(RING, beat / 4, 14, 0.08)), -40, 'lowpass=f=3800', 0.2, 0.15);
layer('lapsSlow', putaran + 0.3, c.twist - putaran - 0.2, st(ring4(RING, beat, 4, 0.08)), -41, 'lowpass=f=3400', 0.3, 0.1);
// 6 The twist: an F suspension; the ring keeps going under it.
layer('twist', c.twist, c.name - c.twist + 0.15, pad([87.31, 174.61, 233.08, 261.63], 0.038, 0.06), -32, 'lowpass=f=2200', 0.3, 0.15);
layer('twistRing', c.twist + 0.2, c.name - c.twist - 0.2, st(ring4(RING, beat, 4, 0.07)), -42, 'lowpass=f=3400', 0.3, 0.1);
// 7 The name: sparse A minor, one pluck a bar.
layer('name', c.name, c.mirror - c.name + 0.1, pad(Am, 0.034, 0.05), -32, 'lowpass=f=2200', 0.3, 0.15);
layer('namePluck', c.name + 0.3, c.mirror - c.name - 0.4, st(pluck(659.25, beat * 4, 3, 0.08)), -42, 'lowpass=f=3000', 0.4, 0.2);
// 8 The mirror: one held E.
layer('mirror', c.mirror, c.queue - c.mirror + 0.3, pad([82.41, 164.81], 0.04, 0.04), -34, 'lowpass=f=1600', 0.05, 0.3);
// 9–11 The queue: a steady pulse over A minor; thinner under the copying; everything stops on "bubar".
layer('queue', c.queue, bubar - c.queue + 0.05, pad(Am, 0.038, 0.08), -31, 'lowpass=f=2400', 0.2, 0.04);
layer('queuePulse', c.queue + 0.1, c.info - c.queue, st(pluck(440, beat / 2, 11, 0.09)), -40, 'lowpass=f=3200', 0.3, 0.2);
layer('copyPulse', c.info, bubar - c.info + 0.02, st(pluck(220, beat, 8, 0.08)), -41, 'lowpass=f=2600', 0.2, 0.03);
layer('scatter', bubar, 1.6, st(glide(330, 110, 1.6, 0.08)), -38, 'lowpass=f=1500', 0.02, 0.5);
// 12 The proof: low D minor; a tone climbs to "lipat" and falls on "anjlok".
layer('proof', c.proof, c.callback - c.proof + 0.3, pad([73.42, 110, 146.83, 174.61], 0.04, 0.05), -31, 'lowpass=f=1800', 0.3, 0.3);
layer('climb', c.proof + 0.5, lipat - c.proof - 0.25, st(glide(146.83, 440, lipat - c.proof - 0.25, 0.08)), -38, 'lowpass=f=2200', 0.4, 0.05);
layer('fall', anjlok, 1.6, st(glide(440, 110, 1.6, 0.08)), -38, 'lowpass=f=1600', 0.02, 0.5);
// 13 The callback: the ring once more until the leaders leave the track, then a warm C major at dusk.
layer('callbackRing', c.callback, keluar - c.callback + 0.1, st(ring4(RING, beat, 4, 0.08)), -41, 'lowpass=f=3400', 0.2, 0.05);
layer('dusk', c.callback, c.question - c.callback + 0.3, pad([130.81, 196, 261.63, 329.63], 0.038, 0.06), -31, 'lowpass=f=2400', 0.4, 0.3);
layer('home', keluar, c.question - keluar + 0.2, st(pluck(523.25, beat * 2, 3, 0.07)), -42, 'lowpass=f=3000', 0.3, 0.2);
// 14 The question: open A sus2; cut after the last word.
layer('question', c.question, endAt - c.question, pad([110, 220, 246.94, 329.63, 440], 0.038, 0.05), -31, 'aecho=0.8:0.6:180|260:0.2|0.15,lowpass=f=2600', 0.3, 0.06);

score.write(endAt);
console.log(`✔ score.mp3 (${score.layers.length} layers, ducked under the voice, cut at ${endAt.toFixed(2)} s) in public/episodes/${ID}`);
