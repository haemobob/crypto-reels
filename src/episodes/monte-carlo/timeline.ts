/** Narration-keyed frames for monte-carlo, from the aligned ElevenLabs take (captions.json, 65,14 s). */
import captionsJson from '../../../episodes/monte-carlo/captions.json';
import type {Captions} from '../../lib/types';

export const FPS = 30;
export const cap = captionsJson as Captions;
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const fr = (sec: number) => Math.round(sec * FPS);
const hits = (t: string, n: number) => {
  const h = cap.words.filter((w) => norm(w.text) === t);
  if (!h[n]) throw new Error(`monte-carlo: word "${t}" #${n} not in captions`);
  return h[n];
};
const W = (t: string, n = 0) => fr(hits(t, n).start);
const E = (t: string, n = 0) => fr(hits(t, n).end);
const Cu = (k: string) => {
  const v = cap.cues[k];
  if (v === undefined) throw new Error(`monte-carlo: cue "${k}" missing`);
  return fr(v);
};

export const T = {
  // 1 hook: the wheel, 26 blacks; the red bettors lose
  hook: Cu('hook'), hitam0: W('hitam'), dua0: W('dua'), enam0: W('enam'), berturut: W('berturutturut'), berturutE: E('berturutturut'),
  yang0: W('yang'), rugi: W('rugi'), justru: W('justru'), yakin: W('yakin'), merah0: W('merah'), pasti0: W('pasti'), keluar1: W('keluar', 1),
  // 2 the place: the casino at night, into the hall
  place: Cu('place'), sembilan: W('sembilan'), belas1: W('belas', 1), tiap: W('tiap'), hitam1: W('hitam', 1), makin: W('makin'), banyak: W('banyak'), pasang: W('pasang'), merah1: W('merah', 1), udah0: W('udah'), giliran0: W('giliran'),
  // 3 the twist: no memory, 18 of 37
  twist: Cu('twist'), roda: W('roda'), nggak: W('nggak'), ingatan: W('ingatan'), putaran: W('putaran'), tujuh0: W('tujuh'), peluang: W('peluang'), merahnya: W('merahnya'), tetap: W('tetap'), sama: W('sama'),
  // 4 the name
  name: Cu('name'), dinamai: W('dinamai'), tempat: W('tempat'), monte1: W('monte', 1), fallacy: W('fallacy'), fallacyE: E('fallacy'),
  // 5 the mirror
  mirror: Cu('mirror'), crypto: W('crypto'), bunyinya: W('bunyinya'), bitcoin0: W('bitcoin'), merah2: W('merah', 2), lima0: W('lima'), hari0: W('hari'), besok: W('besok'), pasti1: W('pasti', 1), hijau0: W('hijau'),
  // 6 the data
  data: Cu('data'), binance: W('binance'), dua1: W('dua', 1), belas2: W('belas', 2), merah3: W('merah', 3), beruntun: W('beruntun'), tiga1: W('tiga', 1), kali1: W('kali', 1),
  // 7 the next day
  next: Cu('next'), hijau1: W('hijau', 1), enam1: W('enam', 1), sepuluh0: W('sepuluh'), bitcoin1: W('bitcoin', 1), bukan: W('bukan'), roulette1: W('roulette', 1),
  // 8 the re-hook
  rehook: Cu('rehook'), beli0: W('beli'), hijau2: W('hijau', 2),
  // 9 a month later
  month: Cu('month'), enam2: W('enam', 2), harganya: W('harganya'), rendah: W('rendah'),
  // 10 October
  oct: Cu('oct'), lima3: W('lima', 3), merah4: W('merah', 4), hijau3: W('hijau', 3), dalam: W('dalam'), minggu: W('minggu'), sempat: W('sempat'), turun: W('turun'), tiga2: W('tiga', 2), persen: W('persen'),
  // 11 the question
  question: Cu('question'), merah5: W('merah', 5), tanya: W('tanya'), alasan: W('alasan'), selain: W('selain'), giliran1: W('giliran', 1),
  end: fr(cap.durationSec),
};
