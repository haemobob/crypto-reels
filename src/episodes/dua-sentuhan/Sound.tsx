import {Sfx} from '../../components/Sfx';
import {T} from './timeline';

/** Effects for the opening, each on its picture. The music bed is written once the voice take sets the real timing. */
export const Sound = () => (
  <>
    {/* one touch: a ping, and then nothing */}
    <Sfx name="whoosh-deep-short" at={0} volume={0.5} />
    <Sfx name="ui-clicks-notification-pop" at={T.touch} volume={0.65} />
    <Sfx name="impact-bass-echo" at={T.touch} volume={0.45} frames={45} />
    <Sfx name="digital-bounce" at={T.nope} volume={0.5} frames={24} />
    {/* two: the bite */}
    <Sfx name="data-whoosh" at={T.lob} volume={0.55} />
    <Sfx name="jail-lock-2" at={T.bite} volume={0.8} frames={40} />
    <Sfx name="cinematic-boom-soft" at={T.bite} volume={0.75} frames={55} />
    <Sfx name="data-whoosh" at={T.fomo - 12} volume={0.45} />
    <Sfx name="whoosh-and-hit-2" at={T.shout - 8} volume={0.45} frames={40} />
    <Sfx name="digital-button" at={T.shout} volume={0.6} />
    <Sfx name="bass-drop-descend" at={T.dump} volume={0.55} frames={24} />
    <Sfx name="whoosh-deep-short" at={T.drop - 4} volume={0.35} />
    <Sfx name="impact-bass-echo" at={T.impact} volume={0.5} frames={95} />
    <Sfx name="ui-clicks-notification-pop" at={T.impact + 4} volume={0.45} />
    {/* whip onto the fly */}
    <Sfx name="data-whoosh" at={T.two - 13} volume={0.45} />
    <Sfx name="ui-clicks-notification-pop" at={T.touch2 + 1} volume={0.55} />
    {/* the snap */}
    <Sfx name="jail-lock-2" at={T.snap + 1} volume={0.75} />
    <Sfx name="cinematic-boom-soft" at={T.snap + 1} volume={0.65} frames={60} />
    <Sfx name="metalic-riser" at={T.chart - 24} volume={0.3} frames={26} />
    <Sfx name="deep-whoosh" at={T.chart - 3} volume={0.55} />
    {/* through the glass */}
    <Sfx name="whoosh-and-hit-2" at={T.poke - 10} volume={0.5} />
    <Sfx name="ui-clicks-notification-pop" at={T.poke + 5} volume={0.45} />
    <Sfx name="whoosh-deep-light" at={T.count - 12} volume={0.5} />
    <Sfx name="ui-glitchy-counter" at={T.count - 2} volume={0.3} />
    <Sfx name="ui-glitchy-counter" at={T.wick + 2} volume={0.35} />
    <Sfx name="data-whoosh" at={T.fall - 22} volume={0.4} />
    <Sfx name="bass-drop-descend" at={T.fall} volume={0.6} />
    <Sfx name="deep-whoosh" at={T.name - 8} volume={0.4} />
    <Sfx name="cinematic-boom-long" at={T.slam} volume={0.75} frames={70} />
    <Sfx name="whoosh-deep-short" at={T.rule1 - 12} volume={0.5} />
  </>
);
