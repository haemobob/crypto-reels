import {Audio, staticFile} from 'remotion';
import {Sfx, type SfxName} from '../../components/Sfx';
import {T} from './timeline';

/**
 * Sound on events: a soft boom under the opening and a click on each hook cut; the drongo's calls come from
 * calls.mp3 (scripts/score-alarm-palsu.ts), one per blue ring. A whoosh for each real hawk, scurry-clicks for the dives,
 * a pop for the scorpion, the swoop's wing whoosh; a page for the notebook and a pop on 22%; the zoom into the beak and
 * a boom on FUD, three ticks for its words; the slow-motion morph into the line world; notification pops for the
 * bubble, coins dropping on "stop", the whip to the chart, a drop on "turun" and a stamp on "ditarik"; the "BAHAYA" →
 * "BURUAN" pops, coins on "buruan", the whip to the SEC card and a stamp on "dibobol"; the dusk cut, the real hawk's
 * whoosh; the question lands quietly. Generated score underneath.
 */
export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    // 1 hook: the drongo, the cut down to the meerkat and its food, the cut back up.
    ['cinematic-boom-soft', 0, 0.14, 50],
    ['click-3', T.makanan0 - 2, 0.14],
    ['click-3', T.cukup - 1, 0.14],
    // 2 the guard: the cut, the real hawk, the dive.
    ['whoosh-deep-short', T.guard - 3, 0.16],
    ['whoosh-deep-light', T.elang0 - 8, 0.18, 40],
    ['switch-click', T.lari0 - 6, 0.12],
    ['switch-click', T.lari0 + 2, 0.1],
    // 3 the fake: the scorpion, the dashed hawk dissolving, the tilt.
    ['ui-clicks-notification-pop', T.kalajengking - 2, 0.14],
    ['data-whoosh', T.langitnya - 4, 0.1, 20],
    ['whoosh-deep-light', T.kosong + 2, 0.12, 24],
    // 4 the theft: the run, the drop, the swoop, the snap.
    ['switch-click', T.lari1 - 2, 0.12],
    ['digital-bounce', T.ditinggal - 2, 0.1, 16],
    ['transition-swoosh', T.drongo2 - 8, 0.16],
    ['click-3', T.drongo2 + 8, 0.14],
    // 5 the switch: the dive on the new call; the close-up.
    ['switch-click', T.ganti0 + 10, 0.12],
    ['whoosh-deep-short', T.kadang0 - 3, 0.14],
    // 6 the twist and the notebook.
    ['whoosh-deep-short', T.twist - 3, 0.16],
    ['whoosh-deep-light', T.sering - 12, 0.14, 30],
    ['whoosh-deep-light', T.beneran0 - 2, 0.14, 30],
    ['paper-movement-2', T.lebih - 4, 0.16],
    ['ui-reveal', T.seperlima + 2, 0.14],
    ['chalk-slide-medium', T.palsu - 6, 0.12, 16],
    // 7 the name: the zoom into the beak, the boom, the three words.
    ['deep-whoosh', T.namanya - 2, 0.2],
    ['cinematic-boom-soft', T.fud - 4, 0.2, 50],
    ['ui-clicks-notification-pop', T.fear - 3, 0.1],
    ['ui-clicks-notification-pop', T.uncertainty - 3, 0.1],
    ['ui-clicks-notification-pop', T.doubt - 3, 0.1],
    // 8 the mirror: out of the dark, the morph.
    ['transition-swoosh', T.mirror - 3, 0.18],
    ['ese-fight-pack-whoosh-slowmo-01', T.meerkatQ - 6, 0.16, 40],
    // 9 2014: the bubble, the coins, the whip, the fall, the stamp.
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', T.beredar - 3, 0.12],
    ['coins-money-drop', T.stop, 0.12, 30],
    ['transition-swoosh', T.harga - 6, 0.22],
    ['bass-drop-descend', T.turun - 2, 0.16],
    ['jail-lock-2', T.ditarik - 2, 0.16],
    // 10 2024: the bubbles, the coins, the whip, the stamp.
    ['whoosh-deep-short', T.sec - 3, 0.14],
    ['ui-clicks-notification-pop', T.ganti1 - 2, 0.14],
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', T.buruan - 2, 0.12],
    ['coins-money-drop', T.buruan + 4, 0.1, 30],
    ['transition-swoosh', T.etf - 10, 0.22],
    ['ui-reveal', T.resmi - 4, 0.12],
    ['jail-lock-2', T.dibobol - 2, 0.16],
    // 11 the callback: dusk, the real hawk.
    ['whoosh-deep-short', T.callback - 3, 0.16],
    ['whoosh-deep-light', T.datang1 - 24, 0.2, 50],
    ['impact-bass-echo', T.datang1 + 4, 0.14, 20],
    // 12 the question: the cut.
    ['whoosh-deep-short', T.question - 3, 0.14],
    ['ui-reveal', T.cuma - 2, 0.1],
  ];
  return (
    <>
      <Audio src={staticFile('episodes/alarm-palsu/score.mp3')} />
      <Audio src={staticFile('episodes/alarm-palsu/calls.mp3')} volume={0.32} />
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
