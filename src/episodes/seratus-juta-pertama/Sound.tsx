import {Audio, staticFile} from 'remotion';
import {Sfx, type SfxName} from '../../components/Sfx';
import {T} from './timeline';

/**
 * Sound on events: a soft boom and a ticking clock under the first tank, a whoosh for the whip to tank 10 and a counter
 * as it fills, the cut to the worker, the wage bar, the juta breaking off and dropping in, the dots flying to the two
 * blocks, the rewind, counters as the engine speeds up, a bell where growth equals the deposit, the riser and impact
 * of 1 miliar, the shortcut tags, the shatter and the clock running back to zero, the flood and the payoff rows, and
 * the gears assembling at the end. Generated score underneath (scripts/score-seratus-juta-pertama.ts).
 */
const DROP_LAND = T.tumbuh + 22;
const SPLIT_END = T.engine + 20;

export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    // Cold open.
    ['cinematic-boom-soft', 0, 0.26, 80],
    ['clock-ticking-1', 2, 0.16, T.snap - 4],
    ['ui-clicks-notification-pop', T.enam0 + 1, 0.3],
    ['transition-swoosh', T.snap + 3, 0.4],
    ['ui-glitchy-counter', T.cuma0 - 4, 0.2, T.setahun0 + 8 - (T.cuma0 - 4)],
    ['digital-bounce', T.cuma0 + 6, 0.3, 24],
    ['chalk-slide-medium', T.sama0, 0.22, 12],
    // The worker and the wage.
    ['whoosh-deep-short', T.setup - 4, 0.35],
    ['paper-movement-2', T.setup + 3, 0.35],
    ['ui-reveal', T.tiga0 - 2, 0.25],
    ['ui-clicks-notification-pop', T.sisihin - 2, 0.3],
    ['whoosh-deep-light', T.sisihin + 4, 0.25],
    ['coins-money-drop', DROP_LAND, 0.3],
    ['digital-bounce', T.tumbuh + 4, 0.26, 24],
    // The split.
    ['ui-glitchy-counter', T.why - 4, 0.18, T.tujuh0 - T.why],
    ['data-whoosh', T.tujuh0, 0.3],
    ['ui-clicks-notification-pop', T.tujuh0 + 6, 0.25],
    ['data-whoosh', T.cuannya0, 0.25],
    ['ui-clicks-notification-pop', T.dua0 + 2, 0.25],
    // The engine.
    ['whoosh-deep-short', T.engine + 4, 0.3],
    ['wheel-spin', SPLIT_END, 0.18, 20],
    ['ui-reveal', T.kecil0, 0.22],
    ['ui-glitchy-counter', T.tapi1 + 6, 0.18, T.nambah1 + 8 - (T.tapi1 + 6)],
    // Growth = deposit.
    ['transition-swoosh', T.cross - 2, 0.35],
    ['ui-glitchy-counter', T.cross + 4, 0.16, T.sejuta - T.cross - 4],
    ['bell-ring-idea', T.sama1, 0.28],
    // 1 miliar.
    ['ese-fight-pack-whoosh-slowmo-01', T.x10 - 4, 0.3, 30],
    ['metalic-riser', T.x10 + 2, 0.2, T.miliar - T.x10 + 4],
    ['impact-bass-echo', T.miliar, 0.32],
    ['chalk-slide-medium', T.tahun1, 0.22, 12],
    ['ui-reveal', T.lebih1 - 4, 0.25],
    // The shortcut.
    ['whoosh-deep-short', T.trap - 4, 0.35],
    ['data-whoosh', T.jalan - 2, 0.32],
    ['digital-button', T.leverage, 0.3],
    ['digital-button', T.koin, 0.3],
    // The reset.
    ['transition-swoosh', T.reset - 4, 0.35],
    ['whoosh-and-hit-2', T.likuidasi - 2, 0.45],
    ['impact-bass-echo', T.likuidasi, 0.4],
    ['bass-drop-descend', T.jam, 0.32],
    ['ui-glitchy-counter', T.jam, 0.18, T.nol - T.jam],
    ['slick-ui-mechanical-button-press', T.nol, 0.45],
    // The rule (off-white).
    ['transition-swoosh', T.pay - 4, 0.35],
    ['ui-reveal', T.pay + 8, 0.25],
    ['digital-bounce', T.setoran3, 0.28, 24],
    ['switch-click', T.naikin + 2, 0.4],
    ['switch-click', T.naikin + 9, 0.4],
    ['switch-click', T.naikin + 16, 0.4],
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', T.jaga, 0.25],
    // The machine again (the loop).
    ['transition-swoosh', T.end - 4, 0.3],
    ['chalk-slide-medium', T.lambat, 0.22, 12],
    ['wheel-spin', T.ngerakit - 4, 0.2, 22],
    ['digital-bounce', T.ngerakit + 2, 0.26, 24],
  ];
  return (
    <>
      <Audio src={staticFile('episodes/seratus-juta-pertama/score.mp3')} />
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
