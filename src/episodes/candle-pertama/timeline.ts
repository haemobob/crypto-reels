/** Narration-keyed frames for candle-pertama (from captions.json: an estimate until the voice take is aligned). */
import captionsJson from '../../../episodes/candle-pertama/captions.json';
import type {Captions} from '../../lib/types';

export const FPS = 30;
export const cap = captionsJson as Captions;
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const fr = (sec: number) => Math.round(sec * FPS);
const W = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`candle-pertama: word "${t}" #${n} not in captions`);
  return fr(hits[n].start);
};
const Cu = (k: string) => {
  const v = cap.cues[k];
  if (v === undefined) throw new Error(`candle-pertama: cue "${k}" missing`);
  return fr(v);
};

export const T = {
  hook: Cu('hook'), malam: W('malam'), enam: W('enam'), ngejar: W('ngejar'), kena: W('kena'), stop0: W('stop'),
  snap: Cu('snap'), sabar: W('sabar'), tiga: W('tiga'),
  rule: Cu('rule'), tutup: W('tutup'), high: W('high'), garis0: W('garis'), entry: W('entry'), tembus: W('tembus'), nyentuh: W('nyentuh'), bertahan: W('bertahan'), stop1: W('stop', 1), seberang: W('seberang'),
  why: Cu('why'), bursa: W('bursa'), buka: W('buka'), lima: W('lima'), liar: W('liar'), arahnya: W('arahnya'), lempar: W('lempar'), koin: W('koin'),
  payoff: Cu('payoff'), garis3: W('garis', 3), sinyal: W('sinyal'), jaminan: W('jaminan'), awal: W('awal'), salah: W('salah'),
  end: fr(cap.durationSec),
};
