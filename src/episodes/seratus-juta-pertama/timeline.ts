/** Narration-keyed frames for seratus-juta-pertama (from captions.json, aligned to the ElevenLabs take at 1.1×). */
import captionsJson from '../../../episodes/seratus-juta-pertama/captions.json';
import type {Captions} from '../../lib/types';

export const FPS = 30;
const cap = captionsJson as Captions;
export const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const fr = (sec: number) => Math.round(sec * FPS);
const W = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`seratus-juta-pertama: word "${t}" #${n} not in captions`);
  return fr(hits[n].start);
};
const Cu = (k: string) => {
  const v = cap.cues[k];
  if (v === undefined) throw new Error(`seratus-juta-pertama: cue "${k}" missing`);
  return fr(v);
};

export const T = {
  hook: Cu('hook'), enam0: W('enam'), lebih0: W('lebih'),
  snap: Cu('snap'), kesepuluh: W('kesepuluh'), cuma0: W('cuma'), setahun0: W('setahun'), setorannya: W('setorannya'), sama0: W('sama'),
  setup: Cu('setup'), tiga0: W('tiga'), sisihin: W('sisihin'), satu0: W('satu'), sebulan0: W('sebulan'), tumbuh: W('tumbuh'), setahun1: W('setahun', 1),
  why: Cu('why'), tujuh0: W('tujuh'), setoran0: W('setoran'), cuannya0: W('cuannya'), dua0: W('dua'),
  engine: Cu('engine'), kecil0: W('kecil'), kecil1: W('kecil', 1), tapi1: W('tapi', 1), modalnya: W('modalnya'), cuannya1: W('cuannya', 1), nambah1: W('nambah', 1),
  cross: Cu('cross'), tujuh1: W('tujuh', 1), cuannya2: W('cuannya', 2), sejuta: W('sejuta'), sama1: W('sama', 1),
  x10: Cu('x10'), miliar: W('miliar'), tahun1: W('tahun', 1), tiga1: W('tiga', 1), lebih1: W('lebih', 1), cuan0: W('cuan'), bukan0: W('bukan'),
  trap: Cu('trap'), ngebosenin: W('ngebosenin'), makanya: W('makanya'), jalan: W('jalan'), leverage: W('leverage'), koin: W('koin'), rame: W('rame'),
  reset: Cu('reset'), likuidasi: W('likuidasi'), jam: W('jam'), nol: W('nol'),
  pay: Cu('pay'), ngaruh: W('ngaruh'), setoran3: W('setoran', 3), bukan1: W('bukan', 1), naikin: W('naikin'), jaga: W('jaga'),
  end: Cu('end'), lambat: W('lambat'), ngerakit: W('ngerakit'), mesinnya: W('mesinnya'),
  narrationEnd: fr(cap.durationSec),
};
