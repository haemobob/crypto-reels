/** Narration-keyed frames for alarm-palsu, from captions.json (ESTIMATED until the ElevenLabs take is aligned). */
import captionsJson from '../../../episodes/alarm-palsu/captions.json';
import type {Captions} from '../../lib/types';

export const FPS = 30;
export const cap = captionsJson as Captions;
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const fr = (sec: number) => Math.round(sec * FPS);
const W = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`alarm-palsu: word "${t}" #${n} not in captions`);
  return fr(hits[n].start);
};
const E = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`alarm-palsu: word "${t}" #${n} not in captions`);
  return fr(hits[n].end);
};
const Cu = (k: string) => {
  const v = cap.cues[k];
  if (v === undefined) throw new Error(`alarm-palsu: cue "${k}" missing`);
  return fr(v);
};

export const T = {
  // 1 hook: the real drongo, then the drawn one calling
  hook: Cu('hook'), ngerebut: W('ngerebut'), makanan0: W('makanan'), meerkat0: W('meerkat'), nyentuh: W('nyentuh'), cukup: W('cukup'), teriakan0: W('teriakan'),
  // 2 the guard: a real hawk, its shadow, everyone runs
  guard: Cu('guard'), kalahari: W('kalahari'), drongo0: W('drongo'), meerkat1: W('meerkat', 1), cari: W('cari'), elang0: W('elang'), datang0: W('datang'), teriak0: W('teriak'), semua: W('semua'), lari0: W('lari'),
  // 3 the fake: a scorpion, a call, an empty sky
  fake: Cu('fake'), kalajengking: W('kalajengking'), teriak1: W('teriak', 1), juga0: W('juga'), padahal0: W('padahal'), langitnya: W('langitnya'), kosong: W('kosong'),
  // 4 the theft
  steal: Cu('steal'), lari1: W('lari', 1), makanannya: W('makanannya'), ditinggal: W('ditinggal'), drongo2: W('drongo', 2), makan1: W('makan', 1),
  // 5 it switches voice
  switch: Cu('switch'), suaranya0: W('suaranya'), mempan: W('mempan'), ganti0: W('ganti'), suara0: W('suara'), kadang0: W('kadang'), alarm: W('alarm'), korbannya: W('korbannya'), sendiri: W('sendiri'),
  // 6 the twist and the number
  twist: Cu('twist'), bohongnya: W('bohongnya'), sering: W('sering'), beneran0: W('beneran'), lebih: W('lebih'), seperlima: W('seperlima'), palsu: W('palsu'), palsuEnd: E('palsu'),
  // 7 the name
  name: Cu('name'), namanya: W('namanya'), fud: W('fud'), fear: W('fear'), uncertainty: W('uncertainty'), doubt: W('doubt'), takut: W('takut'), lepas: W('lepas'), barang: W('barang'),
  // 8 the mirror
  mirror: Cu('mirror'), kira: W('kira'), meerkatQ: W('meerkat', 3),
  // 9 March 2014
  china: Cu('china'), beredar: W('beredar'), bank: W('bank'), stop: W('stop'), transaksi: W('transaksi'), setengah: W('setengah'), harga: W('harga'), turun: W('turun'), tujuh: W('tujuh'), persen: W('persen'), ditarik: W('ditarik'),
  // 10 January 2024
  sec: Cu('sec'), ganti1: W('ganti', 1), bahaya: W('bahaya'), buruan: W('buruan'), januari: W('januari'), etf: W('etf'), disetujui: W('disetujui'), resmi: W('resmi'), secW: W('sec'), dibobol: W('dibobol'),
  // 11 the callback
  callback: Cu('callback'), ditipu: W('ditipu'), berhenti: W('berhenti'), padahal1: W('padahal', 1), elangnya0: W('elangnya'), beneran1: W('beneran', 1), datang1: W('datang', 1),
  // 12 the question
  question: Cu('question'), jual: W('jual'), beli: W('beli'), tanya: W('tanya'), elangnya1: W('elangnya', 1), beneran2: W('beneran', 2), ada3: W('ada', 3), cuma: W('cuma'), suaranya2: W('suaranya', 2),
  end: fr(cap.durationSec),
};
