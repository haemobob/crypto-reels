import {Sfx, type SfxName} from '../../components/Sfx';
import {EV, SHOT} from './schedule';

/** Pack effects on the picture's events (the music plays as the episode's Soundtrack, outro included). */
export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    ['whoosh-deep-short', EV.angry + 2, 0.3],
    ['impact-bass-echo', EV.slam, 0.55],
    ['button-click', EV.addFunds1, 0.5],
    ['coins-money-drop', EV.addFunds1 + 2, 0.25],
    ['ui-glitchy-counter', EV.lever1, 0.3, 10],
    ['digital-button', EV.long1, 0.5],
    ['typing', SHOT[3], 0.35, 30],
    ['ui-glitchy-counter', EV.drop1, 0.25, 12],
    ['hud-electronic-interface-sfx-pack-4', EV.marginCall, 0.45, 20],
    ['button-click', EV.addFunds2, 0.5],
    ['ui-glitchy-counter', EV.lever2, 0.3, 8],
    ['digital-button', EV.long2, 0.5],
    ['ui-glitchy-counter', EV.drop2, 0.3, 10],
    ['jail-lock-2', EV.liq, 0.5],
    ['cinematic-boom-soft', EV.liq, 0.4],
    ['slick-ui-mechanical-button-press', EV.close, 0.45],
    ['whoosh-deep-light', SHOT[3] + 20, 0.25],
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', EV.alive, 0.3],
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
