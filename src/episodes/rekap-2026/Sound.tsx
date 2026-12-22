import {Fragment} from 'react';
import {Sfx} from '../../components/Sfx';
import {BOARD, BOARD_ORDER, ORDER, SLAM, boardLand, pinFrames, segStart} from './race';

/** Pack effects on the picture's events (the music plays as the episode's Soundtrack, outro included). */
export const Sound = () => (
  <>
    {ORDER.map((k, i) => {
      const s = segStart(i);
      return (
        <Fragment key={k}>
          {i > 0 && <Sfx name={k === 'IHSG' ? 'whoosh-deep-short' : 'transition-swoosh'} at={s - 6} volume={0.22} />}
          {pinFrames(k).map((at, j) => (
            <Sfx key={j} name="ui-clicks-notification-pop" at={at + 1} volume={0.2} />
          ))}
          <Sfx name="whoosh-and-hit-2" at={s + SLAM - 3} volume={0.2} />
        </Fragment>
      );
    })}
    <Sfx name="whoosh-deep-light" at={BOARD - 2} volume={0.18} />
    {BOARD_ORDER.map((k, j) => (
      <Sfx key={k} name={j === 0 ? 'ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification' : 'digital-button'} at={boardLand(k) + 1} volume={j === 0 ? 0.26 : 0.16} />
    ))}
  </>
);
