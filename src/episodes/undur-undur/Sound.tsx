import {Sfx} from '../../components/Sfx';
import {EAT} from './Dune';
import {T} from './timeline';

/** Effects, each on its picture. Music and the running sand (scripts/score-undur-undur.ts) play as the Soundtrack. */
export const Sound = () => (
  <>
    {/* one wrong step, the slide, the jaws */}
    <Sfx name="chalk-slide-medium" at={T.step + 2} volume={0.4} frames={16} />
    <Sfx name="whoosh-deep-short" at={T.slide} volume={0.5} />
    <Sfx name="jail-lock-2" at={T.eat + 1} volume={0.85} frames={40} />
    <Sfx name="cinematic-boom-soft" at={T.eat + 1} volume={0.8} frames={60} />
    {/* out through the wall */}
    <Sfx name="deep-whoosh" at={T.pit - 7} volume={0.55} />
    <Sfx name="ui-reveal" at={T.name - 2} volume={0.35} />
    <Sfx name="data-whoosh" at={T.edge - 8} volume={0.35} />
    <Sfx name="impact-bass-echo" at={T.done} volume={0.55} frames={24} />
    {/* 2x, 10x, 50x: the wall rises */}
    <Sfx name="whoosh-deep-light" at={T.rule - 2} volume={0.5} />
    <Sfx name="digital-button" at={T.rule + 6} volume={0.45} frames={30} />
    <Sfx name="digital-button" at={T.sum + 10} volume={0.5} frames={30} />
    <Sfx name="whoosh-deep-short" at={T.fifty - 5} volume={0.4} />
    <Sfx name="digital-button" at={T.fifty + 1} volume={0.6} frames={30} />
    <Sfx name="bass-drop-descend" at={T.two + 2} volume={0.45} frames={T.gone - T.two} />
    <Sfx name="jail-lock-2" at={T.gone + 1} volume={0.8} frames={36} />
    <Sfx name="cinematic-boom-soft" at={T.gone + 1} volume={0.7} frames={40} />
    {/* every day a stone; four in ten go in */}
    <Sfx name="deep-whoosh" at={T.data - 7} volume={0.6} />
    <Sfx name="ui-glitchy-counter" at={T.count - 6} volume={0.4} />
    <Sfx name="ui-clicks-notification-pop" at={T.count + 26} volume={0.5} />
    <Sfx name="impact-bass-echo" at={T.four} volume={0.5} frames={40} />
    <Sfx name="coins-money-drop" at={T.four + 6} volume={0.3} />
    <Sfx name="coins-money-drop" at={T.four + 15} volume={0.25} />
    {/* the guess was right */}
    <Sfx name="deep-whoosh" at={T.rehook - 7} volume={0.6} />
    <Sfx name="melodic-linear-2" at={T.right - 6} volume={0.35} frames={34} />
    <Sfx name="whoosh-and-hit-2" at={T.feb - 14} volume={0.4} frames={44} />
    {/* 6 February */}
    <Sfx name="clock-ticking-1" at={T.feb + 6} volume={0.45} frames={T.plunge - T.feb - 8} />
    <Sfx name="bass-drop-descend" at={T.plunge - 2} volume={0.6} frames={16} />
    <Sfx name="jail-lock-2" at={EAT + 1} volume={0.85} frames={40} />
    <Sfx name="cinematic-boom-long" at={EAT + 1} volume={0.7} frames={60} />
    <Sfx name="metalic-riser" at={T.close - 18} volume={0.3} frames={46} />
    <Sfx name="whoosh-and-hit-2" at={T.up - 6} volume={0.6} />
    <Sfx name="ui-reveal" at={T.up + 3} volume={0.4} />
    <Sfx name="deep-whoosh" at={T.back - 3} volume={0.6} />
    <Sfx name="jail-lock-2" at={T.first + 2} volume={0.6} frames={24} />
    {/* ten times, a month */}
    <Sfx name="deep-whoosh" at={T.ten - 7} volume={0.55} />
    <Sfx name="digital-button" at={T.ten + 21} volume={0.45} frames={30} />
    <Sfx name="clock-ticking-1" at={T.month - 4} volume={0.4} frames={T.payoff - T.month - 4} />
    <Sfx name="impact-bass-echo" at={T.half - 2} volume={0.55} frames={50} />
    {/* from under the jaws */}
    <Sfx name="cinematic-boom-soft" at={T.payoff} volume={0.55} frames={50} />
    <Sfx name="data-whoosh" at={T.divide - 12} volume={0.45} />
    <Sfx name="jail-lock-2" at={T.jaws + 3} volume={0.55} frames={16} />
    <Sfx name="deep-whoosh" at={T.again - 8} volume={0.6} />
    {[0, 6, 12].map((d) => <Sfx key={d} name="ui-clicks-notification-pop" at={T.again + 9 + d} volume={0.4} />)}
    <Sfx name="cinematic-boom-long" at={T.end + 2} volume={0.8} />
  </>
);
