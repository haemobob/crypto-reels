/** Narration-keyed frames for lampu-umpan, from captions.json (aligned to the user's ElevenLabs take, 13 Dec 2026). */
import captionsJson from '../../../episodes/lampu-umpan/captions.json';
import type {Captions} from '../../lib/types';

export const FPS = 30;
export const cap = captionsJson as Captions;
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const fr = (sec: number) => Math.round(sec * FPS);
const W = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`lampu-umpan: word "${t}" #${n} not in captions`);
  return fr(hits[n].start);
};
const Cu = (k: string) => {
  const v = cap.cues[k];
  if (v === undefined) throw new Error(`lampu-umpan: cue "${k}" missing`);
  return fr(v);
};

export const T = {
  // 1 hook: the snap, then the next fish already coming
  hook: Cu('hook'), mangsa: W('mangsa'), mangsanya0: W('mangsanya'), datang0: W('datang'), sendiri0: W('sendiri'),
  // 2 the lure: pull back to the whole fish
  lure: Cu('lure'), gelap: W('gelap'), gantung: W('gantung'), lampu: W('lampu'), depan: W('depan'), mulutnya: W('mulutnya'),
  // 3 the bait: the prey's eye, the touch, the second snap
  bait: Cu('bait'), ikan1: W('ikan', 1), makanan0: W('makanan'), begitu0: W('begitu'), disentuh: W('disentuh'), hap: W('hap'),
  // 4 the teeth (x-ray)
  teeth: Cu('teeth'), miring: W('miring'), dalam1: W('dalam', 1), masuk0: W('masuk'), nggak1: W('nggak', 1), keluar0: W('keluar'),
  // 5 the twist
  twist: Cu('twist'), lampunya0: W('lampunya'), makanan1: W('makanan', 1), lampunya1: W('lampunya', 1), bagian: W('bagian'), pemangsa: W('pemangsa'),
  // 6 the name
  name: Cu('name'), keuangan: W('keuangan'), jebakan: W('jebakan'), skema0: W('skema'), ponzi: W('ponzi'), namanya: W('namanya'),
  // 7 the mirror
  mirror: Cu('mirror'), kira: W('kira'), ikanQ: W('ikan', 2),
  // 8 the light: the promise, and the first payouts are real
  light: Cu('light'), janji: W('janji'), untung0: W('untung'), tetap0: W('tetap'), awalnya: W('awalnya'), untungnya: W('untungnya'), beneran: W('beneran'), dibayar0: W('dibayar'),
  // 9 the source: not from business; old members paid with new members' deposits
  source: Cu('source'), usaha: W('usaha'), untung1: W('untung', 1), member0: W('member'), lama: W('lama'), dibayar1: W('dibayar', 1),
  setoran: W('setoran'), member1: W('member', 1), baru0: W('baru'),
  // 10 the feed: showing off brings new members; the light runs on its prey's money
  feed: Cu('feed'), pamer: W('pamer'), member2: W('member', 2), datang1: W('datang', 1), lampunya3: W('lampunya', 3), nyala: W('nyala'), duit0: W('duit'), mangsanya1: W('mangsanya', 1),
  // 11 the maths (SIMULASI)
  math: Cu('math'), sepuluh0: W('sepuluh'), sebulan: W('sebulan'), setorannya: W('setorannya'), nambah: W('nambah'), sepuluh1: W('sepuluh', 1), tiap1: W('tiap', 1),
  tiga0: W('tiga'), tahun0: W('tahun'), lebih0: W('lebih'), tiga1: W('tiga', 1), puluh0: W('puluh'), lipat: W('lipat'),
  // 12 the dark: inflow thins, the light dies, the money can't get out
  dark: Cu('dark'), berkurang: W('berkurang'), lampunya4: W('lampunya', 4), mati: W('mati'), duit1: W('duit', 1), masuk1: W('masuk', 1), nggak2: W('nggak', 2), keluar1: W('keluar', 1),
  // 13 the proof (OJK)
  proof: Cu('proof'), tahun1: W('tahun', 1), kerugian: W('kerugian'), ilegal: W('ilegal'), skema1: W('skema', 1), seratus: W('seratus'), triliun: W('triliun'), rupiah: W('rupiah'),
  // 14 the question
  question: Cu('question'), janjiin: W('janjiin'), tanya: W('tanya'), duitnya: W('duitnya'), mana: W('mana'),
  end: fr(cap.durationSec),
};
