import {Audio, staticFile} from 'remotion';
import {Sfx, type SfxName} from '../../components/Sfx';
import {T} from './Film';

/** Marker squeaks on draw-ons, counter ticks on the "now" numbers, paper on page slides, pops on notes and ticks. */
export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    ['chalk-slide-medium', T.d363 - 6, 0.22, 12],
    ['chalk-slide-medium', T.d376 - 6, 0.22, 12],
    ['chalk-slide-medium', T.d410 - 6, 0.22, 12],
    ['chalk-slide-medium', T.paling, 0.3, 10],
    ['ui-glitchy-counter', T.udah0, 0.3, Math.max(8, T.belas + 10 - T.udah0)],
    ['ui-clicks-notification-pop', T.belas + 8, 0.35],
    ['paper-movement-2', T.jam0 - 2, 0.4],
    ['switch-click', T.lewat0, 0.5],
    ['paper-movement-2', T.halving - 6, 0.45],
    ['chalk-slide-medium', T.d924, 0.25, 10],
    ['ui-glitchy-counter', T.sekarang1, 0.28, Math.max(8, T.d953 + 24 - T.sekarang1)],
    ['switch-click', T.d953 + 24, 0.5],
    ['paper-movement-2', T.bottoms - 6, 0.45],
    ['chalk-slide-medium', T.d1437, 0.25, 10],
    ['ui-glitchy-counter', T.sekarang2, 0.28, Math.max(8, T.d1469 + 30 - T.sekarang2)],
    ['switch-click', T.d1469 + 30, 0.5],
    ['paper-movement-2', T.fear - 6, 0.45],
    ['whoosh-deep-short', T.greed, 0.3],
    ['chalk-slide-medium', T.tujuhBelas, 0.3, 22],
    ['paper-movement-2', T.twist - 6, 0.45],
    ['chalk-slide-medium', T.twist - 4, 0.22, 20],
    ['chalk-slide-medium', T.terendah, 0.3, 10],
    ['chalk-slide-medium', T.lima1, 0.3, 10],
    ['chalk-slide-medium', T.tepat + 4, 0.3, 14],
    ['bell-ring-idea', T.tahun, 0.3],
    ['paper-movement-2', T.payoff - 2, 0.4],
    ['switch-click', T.dasarnya + 4, 0.45],
    ['switch-click', T.mecahin + 4, 0.45],
    ['whoosh-deep-light', T.telat - 4, 0.3],
    ['impact-bass-echo', T.telat, 0.3],
  ];
  return (
    <>
      <Audio src={staticFile('episodes/jam-siklus/score.mp3')} />
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
