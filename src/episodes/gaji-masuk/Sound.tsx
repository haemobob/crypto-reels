import {Sfx, type SfxName} from '../../components/Sfx';
import {EV, SH} from './schedule';

/** Pack effects on the picture's events (the music, and the door knocks, play in the episode's Soundtrack). */
export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', EV.notif, 0.4],
    ['cash-register-1', EV.fan, 0.3],
    ['whoosh-deep-light', SH.cheer[0], 0.22],
    ['bright-ui-retro-click', EV.aFist, 0.35],
    ['whoosh-deep-short', SH.choice[0], 0.22],
    ['digital-bounce', EV.boxes, 0.35],
    ['paper-movement-2', EV.aSweep, 0.45],
    ['coins-money-drop', EV.aSweep + 10, 0.25],
    ['transition-swoosh', EV.bOne - 6, 0.25],
    ['paper-movement-2', EV.bOne, 0.4],
    ['paper-movement-2', EV.bFive, 0.4],
    ['slide-projector-9', SH.drop[0], 0.3],
    ['bass-drop-descend', EV.dropA, 0.4],
    ['paper-wrapper-rip-2', EV.dropA + 2, 0.3],
    ['ui-glitchy-counter', EV.dropA + 2, 0.25, EV.dropB - EV.dropA],
    ['whoosh-deep-light', SH.door[0], 0.22],
    ['paper-movement-2', EV.noteA, 0.4],
    ['data-whoosh', EV.panB, 0.25],
    ['paper-movement-2', EV.noteB, 0.4],
    ['whoosh-deep-short', SH.act[0], 0.22],
    ['paper-wrapper-rip-2', EV.shake, 0.2],
    ['digital-button', EV.sell, 0.5],
    ['jail-lock-2', EV.sold, 0.35],
    ['paper-movement-2', EV.payA, 0.35],
    ['transition-swoosh', EV.whip, 0.3],
    ['paper-movement-2', EV.payB, 0.35],
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', EV.paid, 0.28],
    ['whoosh-deep-light', SH.end[0], 0.2],
    ['ui-reveal', EV.aFace + 2, 0.25],
    ['ui-reveal', EV.bFace + 4, 0.25],
    ['ui-clicks-notification-pop', EV.same + 2, 0.3],
    ['whoosh-and-hit-2', EV.lesson, 0.3],
    ['impact-bass-echo', EV.l2, 0.3],
    ['whoosh-deep-light', SH.lesson[0], 0.3],
    ['paper-movement-2', EV.l4 + 6, 0.35],
    ['coins-money-drop', EV.l5 + 8, 0.2],
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', EV.tick1, 0.3],
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', EV.tick2, 0.3],
  ];
  return (
    <>
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
