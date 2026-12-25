/** Narration-keyed frames for dua-sentuhan, from captions.json (aligned to the voice take). */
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
  touch: wordIn('hook', 'nyenggol') + 6, // the fly lands and bumps one trigger hair
  nope: wordIn('hook', 'nggak'), // and nothing happens
  walk: cue('again') - 4, // it walks on
  bite: wordIn('again', 'hap'), // second hair: the trap shuts
  wait: cue('wait') - 5, // cut to the plant itself, open in the rain, waiting
  drop: cue('one') - 5, // a raindrop is on its way to it
  impact: wordIn('one', 'sentuhan'), // it meets one hair
  chart: cue('mirror') - 4, // straight up, into the August rally
  poke: wordIn('mirror', 'nembus') + 3, // 28 Aug 2026 goes through the 20-day high
  shout: wordIn('mirror', 'beli'), // BELI!
  data: cue('data'),
  count: wordIn('data', 'dua'),
  wick: cue('wick'),
  fall: wordIn('wick', 'balik') - 18,
  name: cue('name'),
  slam: wordIn('name', 'fakeout'),
  rule1: cue('rule1'), // through the O, into the last hours of a day
  seven: wordIn('rule1', 'tujuh'), // 07.00: the candle closes
  above: wordIn('rule1', 'masih'), // is it still above the glass?
  second: wordIn('rule1', 'kedua'), // the second touch: the giant trap shuts round it
  rehook: cue('rehook'),
  belum: wordIn('rehook', 'belum'), // back and up: it is one of ten
  four: wordIn('rehook', 'empat'), // four turn red
  drop4: wordIn('rehook', 'jatuh'), // and go through the glass, day 1, 2, 3
  rule2: cue('rule2'), // the bog: shut on a twig
  reopen: wordIn('rule2', 'buka'),
  exit: cue('exit'), // January 2026, day by day
  under: wordIn('exit', 'bawah'), // the first close under the line
  leave: wordIn('exit', 'keluar'), // KELUAR
  cost: cue('cost'), // under the glass: what each of the 121 trades lost
  more: wordIn('cost', 'lebih'), // 52 -> 71 losing trades
  worst: wordIn('cost', 'terburuknya'), // down to -24%
  half: wordIn('cost', 'setengah'), // up to -12,7%
  question: cue('question'),
  pierce: wordIn('question', 'nembus'),
  first: wordIn('question', 'pertama'),
  close2: wordIn('question', 'kedua'),
  plant: wordIn('question', 'masa'), // the plant again
  snap: wordIn('question', 'tanaman'), // and it takes the camera
  end: Math.round(captions.durationSec * 30),
};
