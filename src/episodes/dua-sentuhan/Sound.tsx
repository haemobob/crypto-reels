import {Sfx} from '../../components/Sfx';
import {T} from './timeline';

/** Effects, each on its picture. The music (scripts/score-dua-sentuhan.ts) plays as the episode's Soundtrack, outro included. */
export const Sound = () => (
  <>
    {/* one touch: a ping, and then nothing */}
    <Sfx name="ui-clicks-notification-pop" at={T.touch} volume={0.65} />
    <Sfx name="impact-bass-echo" at={T.touch} volume={0.45} frames={50} />
    {/* two: the bite */}
    <Sfx name="ui-clicks-notification-pop" at={T.bite - 3} volume={0.5} frames={5} />
    <Sfx name="jail-lock-2" at={T.bite + 1} volume={0.8} frames={40} />
    <Sfx name="cinematic-boom-soft" at={T.bite + 1} volume={0.75} frames={55} />
    <Sfx name="whoosh-deep-short" at={T.wait - 4} volume={0.35} />
    <Sfx name="impact-bass-echo" at={T.impact} volume={0.5} frames={70} />
    <Sfx name="ui-clicks-notification-pop" at={T.impact + 4} volume={0.45} />
    <Sfx name="metalic-riser" at={T.chart - 24} volume={0.3} frames={26} />
    <Sfx name="deep-whoosh" at={T.chart - 5} volume={0.55} />
    {/* through the glass */}
    <Sfx name="whoosh-and-hit-2" at={T.poke - 10} volume={0.5} />
    <Sfx name="digital-button" at={T.shout} volume={0.6} />
    <Sfx name="bass-drop-descend" at={T.data + 2} volume={0.5} frames={24} />
    <Sfx name="whoosh-deep-light" at={T.count - 12} volume={0.5} />
    <Sfx name="ui-glitchy-counter" at={T.count - 2} volume={0.3} />
    <Sfx name="ui-glitchy-counter" at={T.wick + 2} volume={0.35} />
    <Sfx name="data-whoosh" at={T.fall - 22} volume={0.4} />
    <Sfx name="bass-drop-descend" at={T.fall} volume={0.6} />
    <Sfx name="deep-whoosh" at={T.name - 8} volume={0.4} />
    <Sfx name="cinematic-boom-long" at={T.slam} volume={0.75} frames={70} />
    <Sfx name="whoosh-deep-short" at={T.rule1 - 12} volume={0.5} />
    {/* the last hours of the day; 07.00; the trap shuts round it */}
    <Sfx name="clock-ticking-1" at={T.rule1 + 10} volume={0.4} frames={T.seven - T.rule1 - 10} />
    <Sfx name="switch-click" at={T.seven} volume={0.7} />
    <Sfx name="ui-reveal" at={T.seven + 1} volume={0.35} />
    <Sfx name="whoosh-deep-light" at={T.above - 4} volume={0.35} />
    <Sfx name="jail-lock-2" at={T.second + 1} volume={0.8} frames={40} />
    <Sfx name="cinematic-boom-soft" at={T.second + 1} volume={0.75} frames={50} />
    {/* one of ten; four go */}
    <Sfx name="deep-whoosh" at={T.belum - 8} volume={0.6} />
    {[0, 1, 2, 3].map((i) => <Sfx key={i} name="digital-button" at={T.four - 8 + i * 4} volume={0.4} />)}
    <Sfx name="bass-drop-descend" at={T.drop4} volume={0.55} frames={34} />
    {[0, 4, 18, 27].map((d) => <Sfx key={d} name="impact-bass-echo" at={T.drop4 + d + 7} volume={0.32} frames={24} />)}
    <Sfx name="whoosh-deep-short" at={T.rule2 - 10} volume={0.5} />
    {/* the bog: it lets go */}
    <Sfx name="paper-wrapper-rip-2" at={T.reopen - 3} volume={0.45} />
    <Sfx name="whoosh-deep-light" at={T.reopen + 2} volume={0.4} />
    <Sfx name="deep-whoosh" at={T.exit - 9} volume={0.5} />
    {/* January, under the line, out */}
    <Sfx name="transition-swoosh" at={T.exit + 8} volume={0.35} />
    <Sfx name="bass-drop-descend" at={T.under - 6} volume={0.45} frames={20} />
    <Sfx name="whoosh-and-hit-2" at={T.leave - 8} volume={0.6} />
    <Sfx name="deep-whoosh" at={T.cost - 8} volume={0.55} />
    <Sfx name="ui-glitchy-counter" at={T.more - 2} volume={0.35} />
    <Sfx name="data-whoosh" at={T.worst - 22} volume={0.5} />
    <Sfx name="cinematic-boom-long" at={T.worst + 5} volume={0.65} frames={44} />
    <Sfx name="digital-bounce" at={T.half - 5} volume={0.3} frames={30} />
    <Sfx name="whoosh-and-hit-2" at={T.half - 3} volume={0.5} />
    <Sfx name="deep-whoosh" at={T.question - 8} volume={0.55} />
    {/* first, or second */}
    <Sfx name="whoosh-and-hit-2" at={T.pierce - 8} volume={0.5} />
    <Sfx name="impact-bass-echo" at={T.first} volume={0.55} frames={40} />
    <Sfx name="ui-reveal" at={T.close2 - 12} volume={0.35} />
    <Sfx name="ui-clicks-notification-pop" at={T.close2 + 2} volume={0.6} />
    <Sfx name="cinematic-boom-soft" at={T.close2 + 2} volume={0.5} frames={24} />
    {/* the last bite is ours */}
    <Sfx name="whoosh-deep-light" at={T.snap - 10} volume={0.45} />
    <Sfx name="jail-lock-2" at={T.snap + 5} volume={0.9} />
    <Sfx name="cinematic-boom-long" at={T.snap + 6} volume={0.8} />
  </>
);
