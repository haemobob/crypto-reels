import {Sfx} from '../../components/Sfx';
import {END, EVENTS, RANKED, WIN_AT, evFrame, landAt} from './race';

/** Pack effects on the picture's events (the music plays as the episode's Soundtrack, outro included). */
export const Sound = () => (
  <>
    <Sfx name="data-whoosh" at={0} volume={0.16} />
    {EVENTS.map((e, i) => {
      const crash = /−\d/.test(e.t);
      return <Sfx key={i} name={crash ? 'whoosh-and-hit-2' : i % 2 ? 'digital-bounce' : 'ui-clicks-notification-pop'} at={evFrame(e) + (crash ? -2 : 1)} volume={crash ? 0.17 : 0.2} />;
    })}
    <Sfx name="whoosh-deep-short" at={END - 4} volume={0.2} />
    {RANKED.map((k, j) => (
      <Sfx key={k} name={j === 0 ? 'ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification' : 'digital-button'} at={landAt(k) + 1} volume={j === 0 ? 0.26 : 0.16} />
    ))}
    <Sfx name="data-whoosh" at={WIN_AT + 4} volume={0.14} />
  </>
);
