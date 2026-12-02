/** Narration-keyed frames for buffett-tiga-surat (from captions.json: an estimate until the voice is aligned). */
import captionsJson from '../../../episodes/buffett-tiga-surat/captions.json';
import type {Captions} from '../../lib/types';

export const FPS = 30;
const cap = captionsJson as Captions;
export const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const fr = (sec: number) => Math.round(sec * FPS);
const W = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`buffett-tiga-surat: word "${t}" #${n} not in captions`);
  return fr(hits[n].start);
};
const Cu = (k: string) => {
  const v = cap.cues[k];
  if (v === undefined) throw new Error(`buffett-tiga-surat: cue "${k}" missing`);
  return fr(v);
};

/**
 * Frames for display words, in order: each display word lands when the next matching spoken word (at or after the
 * previous one) starts. Display words may skip spoken ones ("BATAS LINGKARAN LO" over "batas lingkaran pemahaman
 * lo"); a word with no spoken match lands 3 frames after the previous one.
 */
export const track = (display: string[], from: number) => {
  let cursor = from;
  return display.map((d) => {
    const n = norm(d);
    const hit = cap.words.find((w) => fr(w.start) >= cursor && norm(w.text) === n);
    const at = hit ? fr(hit.start) : cursor + 3;
    cursor = at + 1;
    return at;
  });
};

export const T = {
  hook: Cu('hook'), meninggal: W('meninggal'), sembilan0: W('sembilan'),
  rat: Cu('rat'), racun: W('racun'), tikus: W('tikus'), kuadrat: W('kuadrat'),
  snap: Cu('snap'), tiga0: W('tiga'), crypto0: W('crypto'),
  scale: Cu('scale'), berkshire: W('berkshire'), naik: W('naik'), lima0: W('lima'), ribu0: W('ribu'), kali0: W('kali'), enam1: W('enam', 1), tahun: W('tahun'),
  r1: Cu('r1'), takut0: W('takut'), serakah1: W('serakah', 1), takut1: W('takut', 1),
  fng: Cu('fng'), fear: W('fear'), dua0: W('dua'), ekstrem: W('ekstrem'),
  r1x: Cu('r1x'), intinya: W('intinya'), emosi0: W('emosi'), ngeklik: W('ngeklik'),
  r2: Cu('r2'), surat1: W('surat', 1), deretan: W('deretan'), lenyap: W('lenyap'), dikali: W('dikali'), nol0: W('nol'),
  liq: Cu('liq'), likuidasi: W('likuidasi'), sepuluh1: W('sepuluh', 1), leverage: W('leverage'), sekali: W('sekali'), semuanya: W('semuanya'), nol2: W('nol', 2),
  r3: Cu('r3'), surat2: W('surat', 2), nggak0: W('nggak'), semua: W('semua'), penting: W('penting'), batas: W('batas'), lingkaran0: W('lingkaran'),
  r3x: Cu('r3x'), koin: W('koin'), rame: W('rame'), luar: W('luar'),
  pay: Cu('pay'), keputusan: W('keputusan'), pasar1: W('pasar', 1), salah: W('salah'), nol3: W('nol', 3), ngerti1: W('ngerti', 1), beli3: W('beli', 3),
  end: Cu('end'), nolak: W('nolak'), tapi1: W('tapi', 1), aturannya: W('aturannya'), jagain: W('jagain'), pegang: W('pegang'),
  END: fr(cap.durationSec),
};
