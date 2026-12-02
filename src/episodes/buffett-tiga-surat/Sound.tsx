import {Audio, staticFile} from 'remotion';
import {Sfx, type SfxName} from '../../components/Sfx';
import {T} from './timeline';

/**
 * Sound on events: a soft boom under the title, a pop for the 96 badge, the coin landing, a marker on each highlight,
 * whooshes on the seams, coins and a riser under the tower, the needle and the lock, a click per multiplier chip, a
 * hit on ×0 and a drop as the balance falls, the stamp, a bounce off the ring, checks on the payoff.
 */
const chainTimes = () => Array.from({length: 10}, (_, i) => Math.round(T.sepuluh1 + ((T.sekali - 6 - T.sepuluh1) * i) / 9));

export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    // Cold open.
    ['cinematic-boom-soft', 0, 0.28, 90],
    ['ui-clicks-notification-pop', T.sembilan0 + 2, 0.3],
    ['whoosh-deep-light', T.rat - 4, 0.3],
    ['coins-money-drop', T.rat + 11, 0.3],
    ['chalk-slide-medium', T.kuadrat, 0.3, 12],
    ['transition-swoosh', T.snap - 6, 0.4],
    ['paper-movement-2', T.tiga0 - 4, 0.45],
    // Tower.
    ['whoosh-deep-short', T.scale - 4, 0.3],
    ['coins-money-drop', T.naik, 0.3],
    ['metalic-riser', T.naik + 2, 0.22, T.kali0 - T.naik + 8],
    ['ui-glitchy-counter', T.lima0, 0.22, 26],
    ['coins-money-drop', T.kali0 + 2, 0.32],
    ['whoosh-deep-light', T.kali0 + 6, 0.25],
    // Rule 1.
    ['paper-movement-2', T.r1 - 6, 0.45],
    ['chalk-slide-medium', T.takut0, 0.24, 14],
    ['chalk-slide-medium', T.serakah1 + 2, 0.24, 14],
    ['whoosh-deep-short', T.fng - 4, 0.35],
    ['ui-glitchy-counter', T.dua0 - 6, 0.22, 18],
    ['digital-bounce', T.dua0 + 2, 0.3, 30],
    ['ui-reveal', T.r1x, 0.28],
    ['click-3', T.emosi0 + 10, 0.35],
    ['jail-lock-2', T.ngeklik - 2, 0.45],
    // Rule 2.
    ['ese-fight-pack-whoosh-slowmo-01', T.r2 - 6, 0.3, 24],
    ['paper-movement-2', T.surat1 - 8, 0.45],
    ['chalk-slide-medium', T.deretan, 0.24, 16],
    ['transition-swoosh', T.liq - 6, 0.35],
    ...chainTimes().map((t): [SfxName, number, number] => ['bright-ui-retro-click', t, 0.2]),
    ['whoosh-and-hit-2', T.sekali - 2, 0.45],
    ['bass-drop-descend', T.semuanya, 0.4],
    ['slick-ui-mechanical-button-press', T.nol2 + 2, 0.5],
    // Rule 3.
    ['whoosh-deep-short', T.r3 - 4, 0.35],
    ['chalk-slide-medium', T.nggak0, 0.24, 16],
    ['ui-reveal', T.lingkaran0 + 2, 0.3],
    ['ui-clicks-notification-pop', T.koin, 0.25],
    ['digital-bounce', T.rame + 4, 0.35, 30],
    // Payoff.
    ['transition-swoosh', T.pay - 4, 0.35],
    ['switch-click', T.pasar1 + 6, 0.45],
    ['switch-click', T.nol3 + 6, 0.45],
    ['switch-click', T.beli3 + 6, 0.45],
    ['paper-movement-2', T.end - 6, 0.4],
    ['chalk-slide-medium', T.nolak, 0.25, 10],
    ['whoosh-deep-light', T.tapi1, 0.28],
    ['ui-clicks-notification-pop', T.aturannya, 0.25],
    ['ui-clicks-notification-pop', T.aturannya + 4, 0.25],
    ['ui-clicks-notification-pop', T.aturannya + 8, 0.25],
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', T.jagain, 0.25],
  ];
  return (
    <>
      <Audio src={staticFile('episodes/buffett-tiga-surat/score.mp3')} />
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
