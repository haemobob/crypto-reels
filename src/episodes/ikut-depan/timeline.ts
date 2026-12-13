/** Narration-keyed frames for ikut-depan, from captions.json (ESTIMATED until the ElevenLabs take is aligned). */
import captionsJson from '../../../episodes/ikut-depan/captions.json';
import type {Captions} from '../../lib/types';

export const FPS = 30;
export const cap = captionsJson as Captions;
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const fr = (sec: number) => Math.round(sec * FPS);
const W = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`ikut-depan: word "${t}" #${n} not in captions`);
  return fr(hits[n].start);
};
const Cu = (k: string) => {
  const v = cap.cues[k];
  if (v === undefined) throw new Error(`ikut-depan: cue "${k}" missing`);
  return fr(v);
};

export const T = {
  // 1 hook: the real procession, then the ring on the pot and the food a hand away
  hook: Cu('hook'), tujuh: W('tujuh'), hari: W('hari'), padahal0: W('padahal'), makanannya0: W('makanannya'), sejengkal: W('sejengkal'),
  // 2 the thread
  thread: Cu('thread'), pinus: W('pinus'), berbaris: W('berbaris'), ngikutin0: W('ngikutin'), benang: W('benang'), sutra: W('sutra'), depannya: W('depannya'),
  // 3 Fabre's pot: the line closes into a ring
  rim: Cu('rim'), pot: W('pot'), ilmuwan: W('ilmuwan'), fabre0: W('fabre'), barisannya: W('barisannya'), nyambung: W('nyambung'), lingkaran: W('lingkaran'),
  // 4 no leader
  ring: Cu('ring'), pemimpin: W('pemimpin'), kepala: W('kepala'), ngikutin1: W('ngikutin', 1), ekor0: W('ekor'),
  // 5 the laps
  laps: Cu('laps'), tiga0: W('tiga'), ratus: W('ratus'), lima: W('lima'), putaran: W('putaran'), makanannya1: W('makanannya', 1), disentuh: W('disentuh'),
  // 6 the twist
  twist: Cu('twist'), salah: W('salah'), justru: W('justru'), semua: W('semua'), ngikutin2: W('ngikutin', 2), muter1: W('muter', 1),
  // 7 the name
  name: Cu('name'), ekonomi: W('ekonomi'), namanya: W('namanya'), information: W('information'), cascade: W('cascade'), ikut0: W('ikut'), info0: W('info'), sendiri: W('sendiri'),
  // 8 the mirror
  mirror: Cu('mirror'), kira: W('kira'), ulatQ: W('ulat', 3),
  // 9 the queue
  queue: Cu('queue'), sejuta0: W('sejuta'), koin: W('koin'), sama: W('sama'), kelihatannya: W('kelihatannya'), sejuta1: W('sejuta', 1), alasan0: W('alasan'),
  // 10 the information sits at the front
  info: Cu('info'), padahal1: W('padahal', 1), niru: W('niru'), isinya: W('isinya'), info1: W('info', 1), beberapa: W('beberapa'), paling: W('paling'), depan1: W('depan', 1),
  // 11 fragile
  fragile: Cu('fragile'), antrian: W('antrian'), gampang: W('gampang'), bubar0: W('bubar'),
  // 12 the proof (Bappebti)
  proof: Cu('proof'), satu: W('satu'), bitcoin: W('bitcoin'), rekor: W('rekor'), transaksi: W('transaksi'), indonesia: W('indonesia'), belas: W('belas'), lipat: W('lipat'),
  setahun: W('setahun'), anjlok: W('anjlok'), enam: W('enam'), persen: W('persen'),
  // 13 the callback
  callback: Cu('callback'), fabre1: W('fabre', 1), turun: W('turun'), tigaempat: W('tigaempat'), keluar: W('keluar'), jalur: W('jalur'), sisanya: W('sisanya'), pulang: W('pulang'),
  // 14 the question
  question: Cu('question'), tanya: W('tanya'), antriannya: W('antriannya'), bubar1: W('bubar', 1), alasan1: W('alasan', 1), masih: W('masih'), ada: W('ada', 3),
  end: fr(cap.durationSec),
};
