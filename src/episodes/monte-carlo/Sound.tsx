import {Audio, staticFile} from 'remotion';
import {Sfx, type SfxName} from '../../components/Sfx';
import {T} from './timeline';

/**
 * Sound on events: the wheel spinning under the hook, the ball dropping on "hitam", ticks as the strip fills; chips on
 * "yakin", the ball again on "keluar", the rake's swish; the whip to the casino and the deep whoosh through the door;
 * pops for the "udah giliran!" bubbles. The hard hit on "Masalahnya", a chalk wipe for the memory, the wheel again on
 * spin 27 and a counter for 18 of 37. The whip and the boom for the name. The slow-motion morph into the chart, a pop
 * for the chat bubble. The board: a swoosh in, the data readout as the line draws, ticks, the fly-in, pops for the
 * sixth day; coins for the chips, whooshes for the zoom and the lines. October: the whip back, clicks for the five
 * red days, a coin on the green day, the bass drop on "turun" and a counter to −31,9%. The morph back and the wheel.
 * Generated score underneath.
 */
export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    // 1 hook
    ['wheel-spin', 0, 0.16, 110],
    ['switch-click', T.hitam0, 0.14],
    ['ui-glitchy-counter', T.hitam0 + 10, 0.07],
    ['coins-money-drop', T.yang0 - 1, 0.1],
    ['coins-money-drop', T.yakin - 2, 0.12],
    ['click-3', T.pasti0 - 1, 0.1],
    ['switch-click', T.keluar1, 0.14],
    ['whoosh-deep-short', T.keluar1 + 8, 0.12],
    // 2 the place
    ['transition-swoosh', T.place - 4, 0.16],
    ['deep-whoosh', T.belas1 - 2, 0.16],
    ['switch-click', T.hitam1, 0.1],
    ['coins-money-drop', T.pasang - 6, 0.08],
    ['ui-clicks-notification-pop', T.udah0 - 4, 0.1],
    ['ui-clicks-notification-pop', T.udah0 + 3, 0.08],
    ['ui-clicks-notification-pop', T.udah0 + 9, 0.07],
    // 3 the twist
    ['whoosh-and-hit-2', T.twist - 3, 0.14, 24],
    ['click-3', T.roda - 1, 0.1],
    ['chalk-slide-medium', T.nggak, 0.12, 40],
    ['wheel-spin', T.putaran - 2, 0.12, 60],
    ['mountain-audio-computer-data-readout-and-counter-bundle-sound-3', T.peluang - 2, 0.07, 32],
    ['ui-reveal', T.tetap - 2, 0.1],
    // 4 the name
    ['transition-swoosh', T.name - 2, 0.16],
    ['cinematic-boom-soft', T.monte1 - 4, 0.18, 50],
    // 5 the mirror
    ['ese-fight-pack-whoosh-slowmo-01', T.crypto - 2, 0.14, 40],
    ['click-3', T.bitcoin0 - 1, 0.08],
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', T.besok - 3, 0.1],
    // 6 the data
    ['transition-swoosh', T.data - 4, 0.18],
    ['mountain-audio-computer-data-readout-and-counter-bundle-sound-3', T.binance, 0.07, 50],
    ['ui-glitchy-counter', T.merah3, 0.07],
    ['data-whoosh', T.tiga1 - 4, 0.12, 30],
    // 7 the next day
    ['ui-clicks-notification-pop', T.next, 0.08],
    ['ui-reveal', T.enam1 - 2, 0.1],
    ['switch-click', T.bukan, 0.1],
    // 8 the re-hook
    ['coins-money-drop', T.beli0, 0.12],
    ['whoosh-deep-light', T.beli0 + 10, 0.12, 30],
    // 9 a month later
    ['data-whoosh', T.month + 4, 0.1, 30],
    ['ui-reveal', T.enam2 - 2, 0.1],
    // 10 October
    ['transition-swoosh', T.oct - 4, 0.18],
    ['click-3', T.lima3, 0.07],
    ['click-3', T.lima3 + 10, 0.07],
    ['click-3', T.lima3 + 20, 0.07],
    ['click-3', T.lima3 + 30, 0.07],
    ['click-3', T.lima3 + 40, 0.07],
    ['coins-money-drop', T.hijau3 + 4, 0.12],
    ['whoosh-deep-light', T.dalam - 2, 0.12, 30],
    ['bass-drop-descend', T.turun - 2, 0.14],
    ['ui-glitchy-counter', T.tiga2 - 8, 0.08],
    // 11 the question
    ['ese-fight-pack-whoosh-slowmo-01', T.question - 2, 0.12, 40],
    ['wheel-spin', T.question + 40, 0.1, 110],
  ];
  return (
    <>
      <Audio src={staticFile('episodes/monte-carlo/score.mp3')} />
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
