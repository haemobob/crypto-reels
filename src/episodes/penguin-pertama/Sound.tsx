import {Audio, staticFile} from 'remotion';
import {Sfx, type SfxName} from '../../components/Sfx';
import {T} from './timeline';

/**
 * Sound on events: a soft boom under the opening, clicks on the front penguins leaning out; a deep whoosh for the tilt
 * under the ice and a low swoosh for the seal; the cut back up, the slip, the shove and the splash; the swim's whoosh
 * and a pop when it surfaces; a run of light clicks for the jumps. The mirror's slow-motion morph; a pop for the new
 * coin; the whip to the board, the counter's data readout, the dots going out; the re-hook's dive. The decoy: a
 * notification pop on "+untung", coins on "dibiayai", a tick for "00:01", the token passing; the name's boom and LO's
 * splash; the dusk cut and the dashed seal on "nunggu". Generated score underneath.
 */
export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    // 1 hook
    ['cinematic-boom-soft', 0, 0.14, 50],
    ['click-3', T.duluan - 4, 0.1],
    ['click-3', T.strategi - 2, 0.12],
    // 2 under the ice, the seal, back up, the slip and the push
    ['deep-whoosh', T.bawah - 4, 0.16],
    ['whoosh-deep-light', T.anjing - 6, 0.16, 40],
    ['whoosh-deep-short', T.pinggir - 9, 0.14],
    ['switch-click', T.kepeleset, 0.12],
    ['whoosh-and-hit-2', T.kedorong, 0.14, 24],
    ['digital-bounce', T.kedorong + 14, 0.12, 20],
    // 3 the swim, the surfacing, the jumps
    ['whoosh-deep-light', T.kedorong + 18, 0.14, 30],
    ['ui-clicks-notification-pop', T.selamat0 + 2, 0.12],
    ['transition-swoosh', T.lompat0 - 20, 0.14],
    ['digital-bounce', T.lompat0 - 4, 0.08, 14],
    ['digital-bounce', T.lompat0 + 6, 0.08, 14],
    ['digital-bounce', T.lompat0 + 16, 0.08, 14],
    ['ui-reveal', T.biarin - 2, 0.12],
    // 4 the mirror
    ['ese-fight-pack-whoosh-slowmo-01', T.crypto - 4, 0.14, 40],
    ['ui-clicks-notification-pop', T.lo0 - 2, 0.1],
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', T.koin0 - 2, 0.1],
    ['ui-reveal', T.lima - 2, 0.1],
    // 5 the board
    ['transition-swoosh', T.data - 6, 0.2],
    ['mountain-audio-computer-data-readout-and-counter-bundle-sound-3', T.tujuh - 2, 0.08, 40],
    ['ui-reveal', T.kurang - 2, 0.12],
    ['data-whoosh', T.seratus - 2, 0.1, 30],
    // 6 the re-hook: whip back and the dive under the line
    ['transition-swoosh', T.rehook - 2, 0.2],
    ['deep-whoosh', T.liciknya - 4, 0.14],
    // 7 the decoy
    ['whoosh-deep-short', T.decoy - 3, 0.14],
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', T.untung - 2, 0.12],
    ['whoosh-deep-light', T.dibiayai - 10, 0.12, 24],
    ['coins-money-drop', T.dibiayai + 2, 0.1, 30],
    ['click-3', T.detik - 2, 0.12],
    ['whoosh-deep-short', T.jual - 2, 0.12],
    ['digital-bounce', T.lo2 + 16, 0.12, 20],
    // 8 the name
    ['cinematic-boom-soft', T.exit - 4, 0.18, 50],
    ['ui-clicks-notification-pop', T.keluar - 2, 0.1],
    // 9 the question
    ['whoosh-deep-short', T.question - 3, 0.14],
    ['whoosh-deep-light', T.nunggu1 - 8, 0.12, 30],
  ];
  return (
    <>
      <Audio src={staticFile('episodes/penguin-pertama/score.mp3')} />
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
