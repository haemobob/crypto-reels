/** Narration-keyed frames for rekap-2026, from the aligned ElevenLabs take (captions.json, 73,05 s). */
import captionsJson from '../../../episodes/rekap-2026/captions.json';
import type {Captions} from '../../lib/types';

export const FPS = 30;
export const cap = captionsJson as Captions;
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}&]/gu, '');
const fr = (sec: number) => Math.round(sec * FPS);
const hits = (t: string, n: number) => {
  const h = cap.words.filter((w) => norm(w.text) === t);
  if (!h[n]) throw new Error(`rekap-2026: word "${t}" #${n} not in captions`);
  return h[n];
};
const W = (t: string, n = 0) => fr(hits(t, n).start);
const E = (t: string, n = 0) => fr(hits(t, n).end);
const Cu = (k: string) => {
  const v = cap.cues[k];
  if (v === undefined) throw new Error(`rekap-2026: cue "${k}" missing`);
  return fr(v);
};

export const T = {
  // 1 hook: the rapor, four rows, one went up, not gold
  hook: Cu('hook'), empat0: W('empat'), satu0: W('satu'), naik0: W('naik'), dan0: W('dan'), bukan: W('bukan'), emas0: W('emas'), emas0E: E('emas'),
  // 2 Bitcoin
  btc: Cu('btc'), januari0: W('januari'), sembilan: W('sembilan'), dolar0: W('dolar'), lima0: W('lima'), jatuh: W('jatuh'), empat1: W('empat', 1), sehari0: W('sehari'),
  nilai0: W('nilainya'), minus0: W('minus'), minus0E: E('delapan'),
  // 3 IHSG
  ihsg: Cu('ihsg'), mirip: W('mirip'), enam0: W('enam', 1), oktober: W('oktober'), usulan: W('usulan'), msci: W('msci'), anjlok0: W('anjlok'), dua0: W('dua', 2),
  terparah: W('terparah'), krismon: W('krismon'), nilai1: W('nilainya', 1), minus1: W('minus', 1),
  // 4 re-hook
  rehook: Cu('rehook'), emas1: W('emas', 1), katanya: W('katanya'), aman: W('aman'),
  // 5 gold
  gold: Cu('gold'), cetak: W('cetak'), rekor: W('rekor'), besoknya: W('besoknya'), anjlok1: W('anjlok', 1), sepuluh0: W('sepuluh'), trump: W('trump'), fed: W('fed'),
  nilai2: W('nilainya', 2), minus2: W('minus', 2),
  // 6 S&P 500
  spx: Cu('spx'), saham0: W('saham'), sp: W('s&p'), plus0: W('plus'),
  // 7 deposito
  depo: Cu('depo'), plus1: W('plus', 1), ngalahin: W('ngalahin'), aset2: W('aset', 1),
  // 8 not fair yet
  unfair: Cu('unfair'), belum: W('belum'), lo0: W('lo'), rupiah0: W('rupiah'),
  // 9 the kurs
  kurs: Cu('kurs'), sempat1: W('sempat', 1), terlemah: W('terlemah'), sejarah: W('sejarah'), dolarNaik: W('dolar', 1), sepuluh1: W('sepuluh', 1),
  // 10 recounted in rupiah
  twist: Cu('twist'), rupiah2: W('rupiah', 2), saham2: W('saham', 1), plus2: W('plus', 2), emas2: W('emas', 2), minus3: W('minus', 3), bitcoin2: W('bitcoin', 1), minus4: W('minus', 4),
  // 11 payoff
  payoff: Cu('payoff'), harga: W('harga'), plus3: W('plus', 3), kurs1: W('kurs', 0), hitung: W('hitung'), rupiah3: W('rupiah', 3), dan1: W('dan', 1), balik: W('balik'), arah: W('arah'),
  end: fr(cap.durationSec),
};
