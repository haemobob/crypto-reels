import {Audio, staticFile} from 'remotion';
import {Sfx, type SfxName} from '../../components/Sfx';
import {T} from './timeline';

/**
 * Sound on events: the number tags popping in, the year drawing with a counter, the coin flipping and landing twice,
 * a whip per candle with the marker strokes of its highlight and arrow, the six hour ticks, each result bar filling
 * and its count, the doji bars and the red strike, the pull-back on "Tapi" with the tags, the tilt down to the chart
 * drawing in, the pin on "tempatnya", the level lines, the tally's ticks and crosses, and the payoff's strokes and
 * the X on "Lewatin". Generated score underneath (scripts/score-lima-candle.ts).
 */
const DRAW_A = T.tempatnya - 10;

export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    // Hook: the specimens, the tags 3–5, the pull-back over the row.
    ['cinematic-boom-soft', 0, 0.2, 60],
    ['ui-clicks-notification-pop', T.lima0 + 12, 0.22],
    ['ui-clicks-notification-pop', T.lima0 + 18, 0.2],
    ['ui-clicks-notification-pop', T.lima0 + 24, 0.22],
    // The year.
    ['whoosh-deep-light', T.kami - 7, 0.26],
    ['chalk-slide-medium', T.kami - 4, 0.18, 10],
    ['ui-glitchy-counter', T.setahun - 4, 0.13, Math.min(T.bitcoin + 8, T.sendirian - 10) - T.setahun + 4],
    ['ui-reveal', T.bitcoin, 0.16],
    // The coin.
    ['whoosh-deep-short', T.sendirian - 4, 0.32],
    ['ese-fight-pack-whoosh-slowmo-01', T.lempar - 2, 0.16, 12],
    ['slick-ui-mechanical-button-press', T.lempar + 10, 0.36],
    ['slick-ui-mechanical-button-press', T.koin + 9, 0.36],
    ['chalk-slide-medium', T.koin + 8, 0.2, 10],
    // 1 Hammer.
    ['transition-swoosh', T.hammer - 5, 0.34],
    ['chalk-slide-medium', T.hammer + 2, 0.16, 8],
    ['chalk-slide-medium', T.naik0 - 2, 0.22, 10],
    ['ui-glitchy-counter', T.enam0, 0.12, 9],
    ['data-whoosh', T.separuh0, 0.2],
    ['ui-clicks-notification-pop', T.naik1, 0.26],
    // 2 Shooting star.
    ['whoosh-deep-light', T.star - 8, 0.28],
    ['chalk-slide-medium', T.star + 2, 0.16, 8],
    ['chalk-slide-medium', T.turun - 2, 0.22, 10],
    ['data-whoosh', T.separuh1, 0.2],
    ['ui-clicks-notification-pop', T.juga - 2, 0.26],
    // 3–4 Engulfing.
    ['transition-swoosh', T.engulf - 8, 0.32],
    ['chalk-slide-medium', T.hijau - 2, 0.22, 10],
    ['whoosh-deep-light', T.engulfing1 - 6, 0.24],
    ['chalk-slide-medium', T.merah - 2, 0.22, 10],
    ['whoosh-deep-short', T.lima1 - 9, 0.3],
    ['data-whoosh', T.lima1, 0.2],
    ['digital-bounce', T.lima1 + 8, 0.24, 20],
    ['ui-clicks-notification-pop', T.lima2 + 8, 0.24],
    // 5 Doji.
    ['transition-swoosh', T.doji - 8, 0.32],
    ['chalk-slide-medium', T.besar - 6, 0.22, 10],
    ['digital-button', T.gerakannya, 0.22],
    ['chalk-slide-medium', T.justru, 0.26, 8],
    ['digital-bounce', T.lebih0, 0.26, 20],
    // "Tapi ... tempatnya": the pull-back, then the tilt down to the chart and the pin.
    ['whoosh-deep-light', T.turn - 8, 0.3],
    ['ui-clicks-notification-pop', T.turn + 4, 0.14],
    ['whoosh-deep-short', DRAW_A, 0.34],
    ['ui-glitchy-counter', DRAW_A + 2, 0.12, 18],
    ['impact-bass-echo', T.tempatnya, 0.26],
    // The two-day level.
    ['transition-swoosh', T.level - 6, 0.3],
    ['chalk-slide-medium', T.muncul0, 0.22, 10],
    ['chalk-slide-medium', T.terendah - 2, 0.2, 12],
    ['chalk-slide-medium', T.tertinggi - 2, 0.2, 12],
    ['chalk-slide-medium', T.dua - 2, 0.16, 12],
    // The tally: six ticks, four crosses.
    ['whoosh-deep-light', T.benarnya - 6, 0.24],
    ...Array.from({length: 6}, (_, k): [SfxName, number, number] => [k % 2 ? 'switch-click' : 'slick-ui-mechanical-button-press', Math.round(T.enam1 - 2 + k * 2.5), 0.2]),
    ['ui-clicks-notification-pop', T.sepuluh, 0.26],
    ...Array.from({length: 4}, (_, k): [SfxName, number, number, number] => ['chalk-slide-medium', T.bukan + k * 3, 0.16, 5]),
    // Payoff: back to the chart; the circles; the line re-stroked; the X on "Lewatin".
    ['transition-swoosh', T.payoff - 6, 0.3],
    ['chalk-slide-medium', T.bentuknya - 2, 0.2, 10],
    ['chalk-slide-medium', T.bentuknya + 2, 0.16, 10],
    ['chalk-slide-medium', T.mana, 0.22, 10],
    ['chalk-slide-medium', T.tengah - 2, 0.18, 12],
    ['whoosh-and-hit-2', T.lewatin - 3, 0.3],
    ['chalk-slide-medium', T.lewatin + 3, 0.24, 8],
  ];
  return (
    <>
      <Audio src={staticFile('episodes/lima-candle/score.mp3')} />
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
