import {Audio, staticFile} from 'remotion';
import {Sfx, type SfxName} from '../../components/Sfx';
import {T, WINDOWS} from './ValleyFilm';

/** Original score (scripts/score-btc-ath-kecewa.ts, ducked under the voice) and effects on on-screen events. */
export const Sound = () => {
  const pops: SfxName[] = ['ui-clicks-notification-pop', 'digital-bounce', 'click-3'];
  return (
    <>
      <Audio src={staticFile('episodes/btc-ath-kecewa/score.mp3')} />
      <Sfx name="ui-reveal" at={0} volume={0.08} />
      <Sfx name="whoosh-and-hit-2" at={T.polanya0 - 2} volume={0.1} />
      <Sfx name="digital-bounce" at={T.siklus0 + 4} volume={0.12} />
      {WINDOWS.map(([a, b], i) => (
        <span key={i}>
          <Sfx name="whoosh-deep-light" at={a} volume={0.07} />
          <Sfx name="ui-glitchy-counter" at={a + 2} volume={0.025} frames={Math.max(8, Math.round((b - a) * 0.45))} />
          <Sfx name={pops[i % 3]} at={a + Math.round((b - a) * 0.5)} volume={0.1} />
          <Sfx name="digital-bounce" at={b} volume={0.09} />
        </span>
      ))}
      <Sfx name="whoosh-deep-short" at={T.rule + 2} volume={0.08} />
      {[0, 1, 2].map((i) => (
        <Sfx key={`x${i}`} name="click-3" at={T.tujuh1 + i * 8} volume={0.08} />
      ))}
      <Sfx name="bell-ring-idea" at={T.sisa} volume={0.06} />
      <Sfx name="ui-reveal" at={T.mulai} volume={0.07} />
      <Sfx name="digital-bounce" at={T.sekali + 16} volume={0.1} />
      <Sfx name="coins-money-drop" at={T.sekali + 10} volume={0.04} />
      <Sfx name="digital-bounce" at={T.lagi + 18} volume={0.1} />
      <Sfx name="ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification" at={T.lagi + 14} volume={0.07} />
      <Sfx name="whoosh-deep-short" at={T.timing} volume={0.08} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={`h${i}`} name="slick-ui-mechanical-button-press" at={T.halving0 - 8 + i * 5} volume={0.06} />
      ))}
      <Sfx name="clock-ticking-1" at={T.halving0 + 6} volume={0.05} frames={50} />
      <Sfx name="ui-reveal" at={T.puncaknya - 2} volume={0.07} />
      <Sfx name="whoosh-deep-light" at={T.payoff} volume={0.08} />
      <Sfx name="metalic-riser" at={T.juta1 - 10} volume={0.05} />
      <Sfx name="impact-bass-echo" at={T.dobelnya} volume={0.08} />
      <Sfx name={pops[0]} at={T.terakhir - 2} volume={0.08} />
      <Sfx name="whoosh-deep-short" at={T.pola} volume={0.08} />
      <Sfx name="bass-drop-descend" at={T.ekspektasi - 6} volume={0.06} />
    </>
  );
};
