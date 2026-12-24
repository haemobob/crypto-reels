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
  impact: wordIn('hook', 'pertama') + 2, // the raindrop meets the hair
  one: cue('one'),
  two: cue('two'),
  touch2: wordIn('two', 'kedua') + 3, // the fly meets the second hair
  snap: wordIn('two', 'hap'), // the trap shuts
  mirror: cue('mirror'),
  poke: wordIn('mirror', 'berapa') + 2, // 28 Aug 2026 goes through the 20-day high
  data: cue('data'),
  count: wordIn('data', 'dua'),
  wick: cue('wick'),
  fall: wordIn('wick', 'balik') - 26,
  name: cue('name'),
  slam: wordIn('name', 'fakeout'),
  rule1: cue('rule1'),
};
