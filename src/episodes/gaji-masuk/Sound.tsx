import {Sfx, type SfxName} from '../../components/Sfx';
import {EV, SHOT} from './schedule';

/** Pack effects on the picture's events (the music plays as the episode's Soundtrack, outro included). */
export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', EV.notif, 0.4],
    ['cash-register-1', EV.react, 0.3],
    ['whoosh-deep-light', SHOT[1], 0.22],
    ['button-click', EV.chip, 0.45],
    ['ui-glitchy-counter', EV.chip + 1, 0.22, 8],
    ['digital-button', EV.buy, 0.5],
    ['coins-money-drop', EV.buy + 2, 0.25],
    ['slide-projector-9', SHOT[2], 0.3],
    ['bass-drop-descend', EV.redScreen, 0.35],
    ['ui-glitchy-counter', EV.dropA, 0.28, EV.dropB - EV.dropA],
    ['slide-projector-9', SHOT[4], 0.3],
    ['hud-electronic-interface-sfx-pack-4', EV.kos, 0.4, 18],
    ['whoosh-deep-short', EV.panic, 0.3],
    ['button-click', EV.chip2, 0.45],
    ['digital-button', EV.act, 0.5],
    ['jail-lock-2', EV.act + 2, 0.35],
    ['impact-bass-echo', EV.head, 0.35],
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', EV.safe, 0.28],
    ['whoosh-and-hit-2', EV.final + 4, 0.35],
    ['impact-bass-echo', EV.line2, 0.35],
  ];
  return (
    <>
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
