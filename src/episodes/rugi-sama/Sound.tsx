import {Sfx, type SfxName} from '../../components/Sfx';
import {EV} from './schedule';

/** Pack effects on the picture's events (the music plays as the episode's Soundtrack, outro included). */
export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    ['whoosh-deep-short', EV.rage, 0.3],
    ['impact-bass-echo', EV.slam, 0.5],
    ['ui-clicks-notification-pop', EV.modal + 1, 0.35],
    ['ui-clicks-notification-pop', EV.close - 8, 0.1],
    ['slick-ui-mechanical-button-press', EV.close, 0.45],
    ['ui-glitchy-counter', EV.drop1, 0.3, 14],
    ['bright-ui-retro-click', EV.lever + 2, 0.35],
    ['transition-swoosh', EV.outside - 2, 0.3],
    ['ui-glitchy-counter', EV.drop2, 0.3, 14],
    ['jail-lock-2', EV.liq, 0.5],
    ['cinematic-boom-soft', EV.liq, 0.35],
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', EV.alive, 0.3],
    ['whoosh-deep-light', EV.punch1 - 2, 0.3],
    ['impact-bass-echo', EV.punch2, 0.3],
  ];
  return (
    <>
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
