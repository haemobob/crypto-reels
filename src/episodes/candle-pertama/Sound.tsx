import {Audio, staticFile} from 'remotion';
import {Sfx, type SfxName} from '../../components/Sfx';
import {FLY_BACK, NIGHT_A, NIGHT_B} from './Film';
import {T} from './timeline';

/**
 * Sound on events: a soft boom as the 21.30 candle dumps, the SHORT pill and its stop line, the hit on "stop", the
 * whip to the tally and its crosses, the whip back with the candles rewinding, a click per checklist tick and marker
 * strokes for the circles and lines, the breakout, ENTRY and STOP, the fly to the day ruler with the bars counting in,
 * the impact of the 21.30 spike, the coin landing twice, the fly back with the night drawing in, and the marker
 * strokes of the payoff. Generated score underneath (scripts/score-candle-pertama.ts).
 */
const COIN1 = T.lempar + 10;
const COIN2 = Math.min(T.koin + 9, FLY_BACK - 8);

export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    // Cold open: the candle dumps, the chaser shorts it and is stopped.
    ['cinematic-boom-soft', 0, 0.24, 70],
    ['whoosh-deep-light', T.malam - 8, 0.22],
    ['ui-clicks-notification-pop', T.ngejar - 1, 0.3],
    ['chalk-slide-medium', T.ngejar + 4, 0.18, 12],
    ['whoosh-and-hit-2', T.stop0 - 3, 0.42],
    // The tally.
    ['transition-swoosh', T.stop0 + 9, 0.35],
    ['ui-glitchy-counter', T.stop0 + 18, 0.16, 18],
    ['digital-bounce', T.stop0 + 36, 0.28, 24],
    ['ui-glitchy-counter', T.tiga, 0.16, 9],
    ['digital-bounce', T.tiga + 9, 0.3, 24],
    // The rule, drawn on the same chart.
    ['transition-swoosh', T.rule - 9, 0.35],
    ['wheel-spin', T.rule - 6, 0.14, 14],
    ['chalk-slide-medium', T.tutup - 2, 0.2, 12],
    ['switch-click', T.tutup + 2, 0.35],
    ['chalk-slide-medium', T.garis0, 0.22, 20],
    ['switch-click', T.garis0 + 6, 0.35],
    ['data-whoosh', T.tembus, 0.28],
    ['chalk-slide-medium', T.nyentuh + 1, 0.2, 10],
    ['ui-clicks-notification-pop', T.bertahan + 2, 0.3],
    ['switch-click', T.bertahan + 2, 0.3],
    ['digital-button', T.stop1, 0.3],
    ['switch-click', T.seberang + 2, 0.35],
    // Why: fly to the day ruler; the bars count in; the 21.30 spike; the coin.
    ['whoosh-deep-short', T.seberang + 10, 0.38],
    ['ui-reveal', T.why, 0.2],
    ['ui-glitchy-counter', T.why + 4, 0.13, 27],
    ['impact-bass-echo', T.liar - 1, 0.3],
    ['chalk-slide-medium', T.liar + 4, 0.2, 12],
    ['ese-fight-pack-whoosh-slowmo-01', T.lempar - 2, 0.18, 12],
    ['slick-ui-mechanical-button-press', COIN1, 0.38],
    ['slick-ui-mechanical-button-press', COIN2, 0.38],
    // Payoff: fly back to the whole night; the lines re-stroked; "sinyal" struck out; the STOP circled.
    ['transition-swoosh', FLY_BACK, 0.35],
    ['ui-glitchy-counter', NIGHT_A, 0.12, NIGHT_B - NIGHT_A],
    ['chalk-slide-medium', T.garis3, 0.22, 14],
    ['chalk-slide-medium', T.sinyal + 6, 0.24, 8],
    ['ui-reveal', T.jaminan, 0.18],
    ['chalk-slide-medium', T.salah, 0.22, 12],
  ];
  return (
    <>
      <Audio src={staticFile('episodes/candle-pertama/score.mp3')} />
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
