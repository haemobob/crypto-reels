/** Narration-keyed frames for dua-sentuhan, from captions.json (ESTIMATED until the voice take is aligned). */
import captions from '../../../episodes/dua-sentuhan/captions.json';

const F = (s: number) => Math.round(s * 30);
const cues = captions.cues as Record<string, number>;
export const cue = (n: string) => {
  if (cues[n] === undefined) throw new Error(`Unknown cue ${n}`);
  return F(cues[n]);
};
const clean = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
/** Start frame of a word inside a beat. */
export const wordIn = (beat: string, text: string, nth = 0) => {
  const order = Object.keys(cues).sort((a, b) => cues[a] - cues[b]);
  const to = cues[order[order.indexOf(beat) + 1]] ?? captions.durationSec;
  const hit = captions.words.filter((w) => w.start >= cues[beat] - 0.02 && w.start < to - 0.02 && clean(w.text) === clean(text))[nth];
  if (!hit) throw new Error(`Word "${text}" #${nth} not in beat ${beat}`);
  return F(hit.start);
};

export const T = {
  touch: wordIn('hook', 'mulut'), // the coin taps one trigger hair
  nope: wordIn('hook', 'nggak'), // and is thrown back at the lens, unbitten
  lob: cue('again') - 3, // the second coin
  bite: wordIn('again', 'hap'), // second touch: the jaws shut
  fomo: cue('mirror') - 2, // cut to the chart
  burst: wordIn('mirror', 'nyamber'), // through the glass
  shout: wordIn('mirror', 'pertama'), // BELI!
  dump: wordIn('mirror', 'lo'), // and straight back down
  drop: cue('one') - 5, // back to the bog: the raindrop is on its way
  impact: wordIn('one', 'sekali') + 8, // it meets the hair
  two: cue('two'),
  touch2: wordIn('two', 'kali') + 3, // the fly meets the second hair
  snap: wordIn('two', 'mangsa'), // the trap shuts
  chart: cue('poke'), // out between the teeth, into the August rally
  poke: wordIn('poke', 'nembus') + 4, // 28 Aug 2026 goes through the 20-day high
  doubt: wordIn('poke', 'belum'),
  data: cue('data'),
  count: wordIn('data', 'dua'),
  wick: cue('wick'),
  fall: wordIn('wick', 'balik') - 26,
  name: cue('name'),
  slam: wordIn('name', 'fakeout'),
  rule1: cue('rule1'),
};
