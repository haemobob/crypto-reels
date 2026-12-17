/** Narration-keyed frames for penguin-pertama, from captions.json (ESTIMATED until the ElevenLabs take is aligned). */
import captionsJson from '../../../episodes/penguin-pertama/captions.json';
import type {Captions} from '../../lib/types';

export const FPS = 30;
export const cap = captionsJson as Captions;
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const fr = (sec: number) => Math.round(sec * FPS);
const W = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`penguin-pertama: word "${t}" #${n} not in captions`);
  return fr(hits[n].start);
};
const E = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`penguin-pertama: word "${t}" #${n} not in captions`);
  return fr(hits[n].end);
};
const Cu = (k: string) => {
  const v = cap.cues[k];
  if (v === undefined) throw new Error(`penguin-pertama: cue "${k}" missing`);
  return fr(v);
};


export const T = {
  // 1 hook: the crowd at the ice edge
  hook: Cu('hook'), duluan: W('duluan'), penakut: W('penakut'), strategi: W('strategi'),
  // 2 under the ice: the seal; the wait; one slips or is pushed
  edge: Cu('edge'), bawah: W('bawah'), anjing: W('anjing'), pinggir: W('pinggir'), nunggu0: W('nunggu'), kepeleset: W('kepeleset'), kedorong: W('kedorong'),
  // 3 the first one swims away safe; everyone follows
  safe: Cu('safe'), berenang0: W('berenang'), selamat0: W('selamat'), semuanya: W('semuanya'), lompat0: W('lompat'), biarin: W('biarin'), ngetes: W('ngetes'),
  // 4 the mirror: you are the first penguin
  mirror: Cu('mirror'), crypto: W('crypto'), lo0: W('lo'), koin0: W('koin'), lahir: W('lahir'), lima: W('lima'),
  // 5 the data
  data: Cu('data'), tujuh: W('tujuh'), token: W('token'), kurang: W('kurang'), seratus: W('seratus'), likuiditasnya: W('likuiditasnya'), dolar: W('dolar'),
  // 6 the re-hook
  rehook: Cu('rehook'), liciknya: W('liciknya'),
  // 7 the decoy
  decoy: Cu('decoy'), laut1: W('laut', 1), berenang1: W('berenang', 1), aman: W('aman'), koin1: W('koin', 1), untung: W('untung'), dibiayai: W('dibiayai'), pembuatnya: W('pembuatnya'), beli1: W('beli', 1), detik: W('detik'), jual: W('jual'), lo2: W('lo', 2),
  // 8 the name
  name: Cu('name'), exit: W('exit'), nyebur1: W('nyebur', 1), keluar: W('keluar'),
  // 9 the question
  question: Cu('question'), tanya: W('tanya'), penguin3: W('penguin', 3), berenang2: W('berenang', 2), nunggu1: W('nunggu', 1), nyebur2: W('nyebur', 2),
  end: fr(cap.durationSec),
};
