import {Audio, staticFile} from 'remotion';
import {Sfx, type SfxName} from '../../components/Sfx';
import {T} from './timeline';

/**
 * Sound on events: the amount ticking up to a ka-ching on "miliar" and a pop per person; the whip to the chart, the
 * press's rollers and flying notes, a riser with the 1966 tower into an impact on "persen"; the whip down to the
 * kampung, pops for the sacks and the tag, the press printing ×10, the tag rolling into a hit; the moon, four clicks
 * for four months, the race; the long whip to Bitcoin, the padlock snapping shut, the bar filling, one coin dropping;
 * the candles falling with a bass drop and an impact; the cards, highlighter strokes, and the race again.
 * Marker strokes for circles and notes. Generated score underneath (scripts/score-cetak-uang.ts).
 */
export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    // Hook: the note's amount rolls up to a billion; five people each get one.
    ['paper-movement-2', 2, 0.16],
    ['ui-glitchy-counter', T.satu0 - 16, 0.13, 30],
    ['cash-register-1', T.miliar + 4, 0.26, 36],
    ['ui-clicks-notification-pop', T.semua - 1, 0.2],
    ['ui-clicks-notification-pop', T.semua + 5, 0.18],
    ['ui-clicks-notification-pop', T.semua + 11, 0.18],
    // Snap: whip to the chart; the press prints; the tower climbs to 635%.
    ['transition-swoosh', T.snap - 7, 0.35],
    ['wheel-spin', T.nyetak - 2, 0.13, 70],
    ['paper-movement-2', T.gila - 4, 0.22],
    ['chalk-slide-medium', T.gila, 0.15, 10],
    ['ui-glitchy-counter', T.harga0, 0.11, T.persen0 + 2 - T.harga0],
    ['metalic-riser', T.persen0 - 48, 0.2, 50],
    ['impact-bass-echo', T.persen0 + 1, 0.3],
    ['chalk-slide-medium', T.persen0e - 2, 0.2, 10],
    // Kampung: whip down; the stall draws on, the sacks pop in, the money, the Rp1 jt tag.
    ['whoosh-deep-short', T.kampung - 5, 0.34],
    ['chalk-slide-medium', T.kampung, 0.15, 14],
    ...[0, 1, 2].map((k): [SfxName, number, number] => ['ui-clicks-notification-pop', T.kampung + 22 + k * 4, 0.17]),
    ['ui-clicks-notification-pop', T.sepuluh0 - 2, 0.16],
    ['ui-clicks-notification-pop', T.sepuluh0 + 6, 0.15],
    ['ui-clicks-notification-pop', T.sepuluh0 + 13, 0.15],
    ['paper-movement-2', T.uangnya0, 0.18],
    ['digital-bounce', T.sejuta - 4, 0.26, 24],
    // Print: pan to the press; it prints ×10; the sacks stay; the tag rolls to Rp10 jt.
    ['transition-swoosh', T.print - 5, 0.28],
    ['wheel-spin', T.print - 2, 0.15, 50],
    ['slide-projector-9', T.print + 6, 0.22],
    ['paper-movement-2', T.kali - 4, 0.24],
    ['ui-clicks-notification-pop', T.kali + 4, 0.15],
    ['ui-clicks-notification-pop', T.kali + 10, 0.15],
    ['transition-swoosh', T.tetap - 7, 0.24],
    ['chalk-slide-medium', T.tetap - 2, 0.2, 10],
    ['switch-click', T.tetap + 4, 0.3],
    ['ui-glitchy-counter', T.sepuluh3 - 4, 0.13, T.juta1 + 4 - (T.sepuluh3 - 4)],
    ['whoosh-and-hit-2', T.juta1 - 1, 0.3],
    // Rule: the moon over the press; four months; the race.
    ['transition-swoosh', T.rule - 7, 0.3],
    ['paper-movement-2', T.rule + 2, 0.16],
    ['ui-reveal', T.semalam - 4, 0.18],
    ['whoosh-deep-light', T.padi - 6, 0.22],
    ...[0, 1, 2, 3].map((k): [SfxName, number, number] => ['switch-click', T.empat - 4 + k * 5, 0.22]),
    ['data-whoosh', T.harga1 - 6, 0.28],
    ['chalk-slide-medium', T.harga1 + 2, 0.16, 14],
    ['ui-reveal', T.barangnya, 0.2],
    ['digital-bounce', T.barangnya + 4, 0.22, 24],
    // Crypto: the long whip to Bitcoin's press; the padlock; the supply bar; one coin drops.
    ['whoosh-deep-short', T.crypto - 7, 0.38],
    ['chalk-slide-medium', T.crypto + 2, 0.15, 12],
    ['wheel-spin', T.crypto, 0.1, 40],
    ['ui-glitchy-counter', T.cek0, 0.12, 12],
    ['jail-lock-2', T.dikunci0 - 2, 0.36, 26],
    ['whoosh-deep-light', T.maksimal - 4, 0.22],
    ['chalk-slide-medium', T.maksimal, 0.16, 6],
    ['ui-glitchy-counter', T.maksimal + 2, 0.12, 16],
    ['ui-clicks-notification-pop', T.juta2 - 4, 0.22],
    ['digital-bounce', T.kurang + 2, 0.2, 20],
    ['coins-money-drop', T.kurang + 16, 0.3],
    // Limit: the real candles draw flat under a padlock; three fall.
    ['transition-swoosh', T.limit - 7, 0.3],
    ['ui-glitchy-counter', T.limit - 8, 0.1, 20],
    ['switch-click', T.limit - 2, 0.24],
    ['whoosh-deep-light', T.turun - 6, 0.22],
    ['bass-drop-descend', T.turun - 2, 0.28],
    ['impact-bass-echo', T.persen2, 0.32],
    ['chalk-slide-medium', T.persen2 + 4, 0.2, 10],
    ['cinematic-boom-soft', T.hari - 4, 0.18, 40],
    // Payoff: the two cards, the highlights, "tidak ada" circled, the race again.
    ['transition-swoosh', T.payoff - 7, 0.34],
    ['ui-clicks-notification-pop', T.payoff + 2, 0.24],
    ['ui-clicks-notification-pop', T.payoff + 6, 0.22],
    ['chalk-slide-medium', T.beredar - 2, 0.17, 10],
    ['chalk-slide-medium', T.maksimalnya - 2, 0.17, 10],
    ['data-whoosh', T.maksimalnya + 2, 0.16],
    ['chalk-slide-medium', T.maksimalnya + 6, 0.2, 10],
    ['data-whoosh', T.koinnya - 2, 0.24],
    ['chalk-slide-medium', T.koinnya, 0.15, 14],
    ['ui-reveal', T.pembelinya + 6, 0.2],
    ['digital-bounce', T.ngalah, 0.22, 24],
  ];
  return (
    <>
      <Audio src={staticFile('episodes/cetak-uang/score.mp3')} />
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
