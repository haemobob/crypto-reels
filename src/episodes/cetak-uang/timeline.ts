/** Narration-keyed frames for cetak-uang (from captions.json: an estimate until the voice take is aligned). */
import captionsJson from '../../../episodes/cetak-uang/captions.json';
import type {Captions} from '../../lib/types';

export const FPS = 30;
export const cap = captionsJson as Captions;
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const fr = (sec: number) => Math.round(sec * FPS);
const W = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`cetak-uang: word "${t}" #${n} not in captions`);
  return fr(hits[n].start);
};
const E = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`cetak-uang: word "${t}" #${n} not in captions`);
  return fr(hits[n].end);
};
const Cu = (k: string) => {
  const v = cap.cues[k];
  if (v === undefined) throw new Error(`cetak-uang: cue "${k}" missing`);
  return fr(v);
};

export const T = {
  // hook
  hook: Cu('hook'), satu0: W('satu'), miliar: W('miliar'), semua: W('semua'), orang: E('orang'),
  // snap: 1966
  snap: Cu('snap'), nyetak: W('nyetak'), gila: W('gilagilaan'), tahun: W('tahun'), harga0: W('harga'), ratus: W('ratus'), persen0: W('persen'), persen0e: E('persen'),
  // kampung
  kampung: Cu('kampung'), sepuluh0: W('sepuluh'), karung: W('karung'), uangnya0: W('uangnya'), juta0: W('juta'), sejuta: W('sejuta'),
  print: Cu('print'), kali: W('kali'), berasnya: W('berasnya'), tetap: W('tetap'), jadi0: W('jadi'), sepuluh3: W('sepuluh', 3), juta1: W('juta', 1),
  // rule
  rule: Cu('rule'), semalam: W('semalam'), padi: W('padi'), empat: W('empat'), bulan: W('bulan'), harga1: W('harga', 1), lebih0: W('lebih'), barangnya: W('barangnya'),
  // crypto
  crypto: Cu('crypto'), cek0: W('cek'), bitcoin0: W('bitcoin'), dikunci0: W('dikunci'), maksimal: W('maksimal'), juta2: W('juta', 2), kurang: W('kurang'), setahun: W('setahun'),
  // limit
  limit: Cu('limit'), terus: W('terus'), awal: W('awal'), turun: W('turun'), persen2: W('persen', 2), hari: W('hari'),
  // payoff
  payoff: Cu('payoff'), cek1: W('cek', 1), beredar: W('beredar'), maksimalnya: W('maksimalnya'), kalau1: W('kalau', 1), koinnya: W('koinnya'), pembelinya: W('pembelinya'), ngalah: W('ngalah'),
  end: fr(cap.durationSec),
};
