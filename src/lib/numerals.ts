/**
 * Spoken Indonesian numbers → digits for on-screen captions and SRT (user decision, 30 Nov 2026: subtitles show "410",
 * not "empat ratus sepuluh"). The voice keeps the words; only the displayed text changes. A run of number words merges
 * into one caption word spanning their timings, so the karaoke highlight covers the whole number while it is spoken.
 * Years (dua ribu …) print plainly ("2022"); other numbers from 1.000 up get Indonesian thousands dots ("1.437").
 * A lone "satu" stays a word ("satu hal"); "satu-satunya", "sepuluhan" and other forms are left alone.
 */
import type {CaptionWord} from './types';

const UNIT: Record<string, number> = {nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9};
const WHOLE: Record<string, number> = {sepuluh: 10, sebelas: 11, seratus: 100};
const SCALE = new Set(['belas', 'puluh', 'ratus', 'ribu', 'juta', 'miliar', 'triliun']);
const BIG: Record<string, number> = {ribu: 1e3, juta: 1e6, miliar: 1e9, triliun: 1e12};

const bare = (t: string) => t.toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
const isNum = (t: string) => {
  const b = bare(t);
  return b in UNIT || b in WHOLE || SCALE.has(b) || b === 'seribu';
};
/** The word ends a phrase (punctuation after it), so a number run stops there. */
const ends = (t: string) => /[.,:;!?…]$/.test(t.replace(/\*+$/, ''));

const parse = (toks: string[]) => {
  let total = 0;
  let group = 0;
  let cur = 0;
  for (const t of toks) {
    const b = bare(t);
    if (b in UNIT) cur = UNIT[b];
    else if (b in WHOLE) group += WHOLE[b];
    else if (b === 'seribu') total += 1000;
    else if (b === 'belas') {
      group += cur + 10;
      cur = 0;
    } else if (b === 'puluh') {
      group += cur * 10;
      cur = 0;
    } else if (b === 'ratus') {
      group += cur * 100;
      cur = 0;
    } else if (b in BIG) {
      total += (group + cur || 1) * BIG[b];
      group = 0;
      cur = 0;
    }
  }
  return total + group + cur;
};

/**
 * "setengah sepuluh malam" → "21.30" (user, 5 Dec 2026: captions show clock times as digits). "setengah X" is X−1
 * and a half; the period word picks the 24-hour clock: pagi as is, siang/sore/malam in the afternoon or evening
 * (malam before 06.00 stays early morning, "setengah tiga malam" → "02.30"). Returns the merged word and the index
 * after it, or null when the words aren't a clock time.
 */
const PERIOD = new Set(['pagi', 'siang', 'sore', 'malam']);
const clockTime = (words: CaptionWord[], i: number): [CaptionWord, number] | null => {
  if (bare(words[i].text) !== 'setengah' || ends(words[i].text)) return null;
  let j = i + 1;
  const run: string[] = [];
  while (j < words.length && run.length < 2 && isNum(words[j].text)) {
    run.push(words[j].text);
    if (ends(words[j].text)) break;
    j++;
  }
  const p = words[j];
  if (!run.length || !p || ends(words[j - 1].text) || !PERIOD.has(bare(p.text))) return null;
  const x = parse(run);
  if (x < 1 || x > 12) return null;
  let h = x - 1;
  const period = bare(p.text);
  if ((period === 'siang' && h < 11) || (period === 'sore' && h < 12) || (period === 'malam' && h >= 6 && h < 12)) h += 12;
  const trail = p.text.match(/[^\p{L}\p{N}*]+$/u)?.[0] ?? '';
  const merged = words.slice(i, j + 1);
  return [{...words[i], text: `${String(h).padStart(2, '0')}.30${trail}`, end: p.end, highlight: merged.some((m) => m.highlight)}, j + 1];
};

/**
 * `scaleWords`: a round number of juta / miliar / triliun keeps its scale as a word ("1 miliar", "21 juta") instead of
 * a long run of zeros ("1.000.000.000"). Opt-in per episode; the default output is unchanged.
 */
export const numeralize = (words: CaptionWord[], opts: {scaleWords?: boolean} = {}): CaptionWord[] => {
  const out: CaptionWord[] = [];
  for (let i = 0; i < words.length; ) {
    const w = words[i];
    const b = bare(w.text);
    const clock = clockTime(words, i);
    if (clock) {
      out.push(clock[0]);
      i = clock[1];
      continue;
    }
    // a run starts on a unit word or a whole word (sepuluh, seratus, seribu), never on a scale word
    if (!(b in UNIT || b in WHOLE || b === 'seribu') || /-/.test(w.text)) {
      out.push(w);
      i++;
      continue;
    }
    let j = i;
    while (j + 1 < words.length && !ends(words[j].text) && isNum(words[j + 1].text) && !/-/.test(words[j + 1].text)) j++;
    const run = words.slice(i, j + 1);
    if (run.length === 1 && bare(run[0].text) === 'satu') {
      out.push(w);
      i++;
      continue;
    }
    const v = parse(run.map((r) => r.text));
    const year = bare(run[0].text) === 'dua' && run[1] && bare(run[1].text) === 'ribu' && v >= 2000 && v < 2100;
    const lastBare = bare(run[run.length - 1].text);
    const scaled = opts.scaleWords && lastBare in BIG && v % BIG[lastBare] === 0 && v / BIG[lastBare] < 1000;
    const digits = scaled ? `${v / BIG[lastBare]} ${lastBare}` : year || v < 1000 ? String(v) : v.toLocaleString('id-ID');
    const last = run[run.length - 1].text;
    const trail = last.match(/[^\p{L}\p{N}*]+$/u)?.[0] ?? '';
    const lead = run[0].text.match(/^[^\p{L}\p{N}]+/u)?.[0] ?? '';
    out.push({...run[0], text: `${lead}${digits}${trail}`, end: run[run.length - 1].end, highlight: run.some((r) => r.highlight)});
    i = j + 1;
  }
  return out;
};
