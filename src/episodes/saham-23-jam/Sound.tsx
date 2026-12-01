import {Audio, staticFile} from 'remotion';
import {Sfx, type SfxName} from '../../components/Sfx';
import {T} from './Film';

/** Marker squeaks on draw-ons, paper on page slides, ticks on dots, a click on the order ticket, checks on the payoff. */
export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    ['chalk-slide-medium', T.sembilan0 - 4, 0.3, 18],
    ['ui-clicks-notification-pop', T.sembilan0 + 10, 0.35],
    ['clock-ticking-1', T.dua0 - 4, 0.25, 30],
    ['paper-movement-2', T.why - 6, 0.45],
    ['ui-glitchy-counter', T.delapan, 0.25, 26],
    ['ui-clicks-notification-pop', T.kita, 0.3],
    ['chalk-slide-medium', T.sembilan1, 0.25, 14],
    ['paper-movement-2', T.catch - 6, 0.45],
    ['chalk-slide-medium', T.satu0, 0.3, 10],
    ['paper-movement-2', T.spread - 6, 0.45],
    ['chalk-slide-medium', T.melebar, 0.28, 12],
    ['whoosh-deep-short', T.tiga1, 0.3],
    ['paper-movement-2', T.wick - 6, 0.45],
    ['whoosh-and-hit-2', T.dibanting - 2, 0.35],
    ['chalk-slide-medium', T.wickW, 0.3, 10],
    ['paper-movement-2', T.rule - 6, 0.45],
    ['slick-ui-mechanical-button-press', T.limit0, 0.45],
    ['chalk-slide-medium', T.tentuin, 0.25, 10],
    ['transition-swoosh', T.payoff - 8, 0.4],
    ['switch-click', T.investor + 8, 0.45],
    ['switch-click', T.aplikasi + 8, 0.45],
    ['switch-click', T.limit1 + 8, 0.45],
    ['button-click', T.loncat, 0.45],
  ];
  return (
    <>
      <Audio src={staticFile('episodes/saham-23-jam/score.mp3')} />
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
