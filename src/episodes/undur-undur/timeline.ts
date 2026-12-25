/** Narration-keyed frames for undur-undur, from captions.json. */
import captions from '../../../episodes/undur-undur/captions.json';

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
  slip: cue('slip'),
  step: wordIn('slip', 'langkah'), // the front feet go over
  slide: wordIn('slip', 'longsor') - 5, // the wall gives way
  eat: wordIn('slip', 'dimakan') + 2, // the jaws shut
  pit: cue('pit') - 5, // up out of the sand, and the front half of the pit drops away
  name: wordIn('pit', 'undur-undur'),
  edge: wordIn('pit', 'batas'), // the slope lights up: at the point of sliding
  done: wordIn('pit', 'tamat'),
  rule: cue('rule') - 4, // an ant on a wide, gentle bowl: 2x
  sum: wordIn('rule', 'seratus'), // 100 / leverage: the wall tilts up, 10x
  fifty: wordIn('rule', 'lima'), // 50x: as steep as sand can stand
  two: wordIn('rule', 'dua'), // two percent, and it slides
  gone: wordIn('rule', 'habis'),
  data: cue('data') - 5, // up over the pit: every day since 2017 is a stone on the rim
  count: wordIn('data', 'tiga'),
  four: wordIn('data', 'empat', 1), // four in ten turn red and roll in
  rehook: cue('rehook') - 5, // an ant on the crest of a dune: the real price of 6 February
  right: wordIn('rehook', 'bener'),
  feb: cue('feb') - 2,
  plunge: wordIn('feb', 'jatuh'),
  close: wordIn('feb', 'tutupnya'),
  up: wordIn('feb', 'naik'),
  back: wordIn('feb', 'yang'), // back down to the hole
  first: wordIn('feb', 'dimakan'),
  ten: cue('ten') - 5, // a gentler pit, a month in fast-forward
  gentle: wordIn('ten', 'landai'),
  month: wordIn('ten', 'ditahan'),
  half: wordIn('ten', 'hampir'),
  payoff: cue('payoff') - 5,
  divide: wordIn('payoff', 'bagi'),
  dist: wordIn('payoff', 'jarak'),
  jaws: wordIn('payoff', 'rahangnya'),
  again: cue('end') - 5, // a new ant walks up to the edge, as in the first frame
  know: wordIn('end', 'lo'),
  end: F(captions.durationSec),
};
