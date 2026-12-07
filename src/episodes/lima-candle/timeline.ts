/** Narration-keyed frames for lima-candle (from captions.json: an estimate until the voice take is aligned). */
import captionsJson from '../../../episodes/lima-candle/captions.json';
import type {Captions} from '../../lib/types';

export const FPS = 30;
export const cap = captionsJson as Captions;
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const fr = (sec: number) => Math.round(sec * FPS);
const W = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`lima-candle: word "${t}" #${n} not in captions`);
  return fr(hits[n].start);
};
const Cu = (k: string) => {
  const v = cap.cues[k];
  if (v === undefined) throw new Error(`lima-candle: cue "${k}" missing`);
  return fr(v);
};

export const T = {
  hook: Cu('hook'), lima0: W('lima'), wajib: W('wajib'), hafal0: W('hafal'), kami: W('kami'), setahun: W('setahun'), bitcoin: W('bitcoin'),
  sendirian: W('sendirian'), semuanya: W('semuanya'), lempar: W('lempar'), koin: W('koin'),
  hammer: Cu('hammer'), naik0: W('naik'), enam0: W('enam'), separuh0: W('separuh'), naik1: W('naik', 1),
  star: Cu('star'), turun: W('turun'), separuh1: W('separuh', 1), juga: W('juga'),
  engulf: Cu('engulf'), hijau: W('hijau'), engulfing1: W('engulfing', 1), merah: W('merah'), lima1: W('lima', 1), lima2: W('lima', 2),
  doji: Cu('doji'), besar: W('besar'), justru: W('justru'), gerakannya: W('gerakannya'), lebih0: W('lebih'), kecil: W('kecil'),
  turn: Cu('turn'), angkanya: W('angkanya'), tempatnya: W('tempatnya'),
  level: Cu('level'), muncul0: W('muncul'), terendah: W('terendah'), tertinggi: W('tertinggi'), dua: W('dua'), benarnya: W('benarnya'),
  enam1: W('enam', 1), sepuluh: W('sepuluh'), lebih1: W('lebih', 1), bukan: W('bukan'), jaminan: W('jaminan'),
  payoff: Cu('payoff'), bentuknya: W('bentuknya'), cek: W('cek'), mana: W('mana'), tengah: W('tengah'), lewatin: W('lewatin'),
  end: fr(cap.durationSec),
};
