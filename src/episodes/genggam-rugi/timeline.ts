/** Narration-keyed frames for genggam-rugi, from captions.json (aligned to the 11 Dec 2026 take, 1.1×). */
import captionsJson from '../../../episodes/genggam-rugi/captions.json';
import type {Captions} from '../../lib/types';

export const FPS = 30;
export const cap = captionsJson as Captions;
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const fr = (sec: number) => Math.round(sec * FPS);
const W = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`genggam-rugi: word "${t}" #${n} not in captions`);
  return fr(hits[n].start);
};
const Cu = (k: string) => {
  const v = cap.cues[k];
  if (v === undefined) throw new Error(`genggam-rugi: cue "${k}" missing`);
  return fr(v);
};

export const T = {
  // 1 hook: the monkey already caught
  hook: Cu('hook'), ketangkep: W('ketangkep'), nggak0: W('nggak'), ngiket0: W('ngiket'), dia1: W('dia', 1), lepas: W('lepas'),
  // 2 trap: the hunter's hands, the hole, the rice
  trap: Cu('trap'), kelapa: W('kelapa'), berlubang: W('berlubang'), kecil: W('kecil'), segenggam: W('segenggam'), beras: W('beras'),
  // 3 grab: the monkey comes, the fist jams (x-ray)
  grab: Cu('grab'), menggenggam: W('menggenggam'), berasnya0: W('berasnya'), kepalannya: W('kepalannya'), muat: W('muat'), keluar: W('keluar'),
  // 4 hunter at dawn, panic, still gripping
  hunter: Cu('hunter'), monyetnya: W('monyetnya'), panik: W('panik'), tapi0: W('tapi'), digenggam0: W('digenggam'),
  // 5 twist
  twist: Cu('twist'), kelapanya0: W('kelapanya'), tapi1: W('tapi', 1), genggamannya: W('genggamannya'),
  // 6 name it
  name: Cu('name'), loss: W('loss'), rugi0: W('rugi'), dua: W('dua'), untung0: W('untung'),
  // 7 mirror
  mirror: Cu('mirror'), monyetQ: W('monyet', 3),
  // 8 the study, the stuck hand, Bitcoin
  study: Cu('study'), sepuluh0: W('sepuluh'), untung1: W('untung', 1), satu0: W('satu'), rugi1: W('rugi', 1), rugi2: W('rugi', 2),
  digenggam1: W('digenggam', 1), balik0: W('balik'), bitcoin: W('bitcoin'), ketemu: W('ketemu'),
  // 9 deeper: the 100-coin well, the x10 climb
  deeper: Cu('deeper'), kelapanya1: W('kelapanya', 1), dalam: W('dalam'), separuh: W('separuh'), seratus: W('seratus'),
  minus0: W('minus'), sembilan0: W('sembilan'), puncak: W('puncak'), minus1: W('minus', 1), butuh: W('butuh', 1),
  sepuluh1: W('sepuluh', 1), lipat: W('lipat'), balik1: W('balik', 1),
  // 10 callback: the hand opens
  callback: Cu('callback'), cukup: W('cukup'), buka: W('buka'), tangannya: W('tangannya'),
  // 11 the question
  question: Cu('question'), tiap: W('tiap'), tanya: W('tanya'), kalau: W('kalau'), lo3: W('lo', 3), beli: W('beli'),
  end: fr(cap.durationSec),
};
