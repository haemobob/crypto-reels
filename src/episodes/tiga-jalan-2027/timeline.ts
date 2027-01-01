/** Narration-keyed frames for tiga-jalan-2027, from captions.json. */
import captions from '../../../episodes/tiga-jalan-2027/captions.json';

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
  six: wordIn('hook', 'enam'), // the floor of road one: 14 January
  mid: wordIn('hook', 'pertengahan'),
  flip: cue('flip') - 5, // up out of the storm, along road two
  top: wordIn('flip', 'tujuh'),
  both: wordIn('flip', 'dua-duanya'), // the two years that did it
  why: cue('why') - 5, // down the slope of 2026
  fell: wordIn('why', 'empat'),
  worse: wordIn('why', 'tiga'),
  next: wordIn('why', 'lanjutannya'), // the rail splits in three
  one: cue('one') - 5, // under the clouds
  days: wordIn('one', 'tiga'),
  under: wordIn('one', 'bawah'),
  two: cue('two') - 5, // the summit
  june: wordIn('two', 'juni'),
  dec: wordIn('two', 'desember'),
  half: wordIn('two', 'hampir'),
  three: cue('three') - 5, // the platform
  first: wordIn('three', 'hari'),
  never: wordIn('three', 'harga'),
  turn: cue('turn') - 5, // three finishes
  higher: wordIn('turn', 'lebih'),
  only: wordIn('turn', 'cuma'),
  but: wordIn('turn', 'tapi'),
  panic: cue('victims') - 4,
  greed: wordIn('victims', 'serakah') - 9,
  wait: wordIn('victims', 'kelamaan') - 9,
  payoff: cue('payoff') - 4, // back at the split
  plan: wordIn('payoff', 'rencananya'),
  last: cue('end') - 4, // the first frame again
  do1: wordIn('end', 'ngapain'),
  up: wordIn('end', 'naik'),
  do2: wordIn('end', 'ngapain', 1),
  end: F(captions.durationSec),
};
