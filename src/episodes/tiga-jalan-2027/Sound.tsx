import {Sfx} from '../../components/Sfx';
import {T} from './timeline';

/** Effects, each on its picture. Music, the clatter of the rails and the bubbling lava (scripts/score-tiga-jalan-2027.ts) play as the Soundtrack. */
export const Sound = () => (
  <>
    {/* over the edge, through the clouds, 14 January */}
    <Sfx name="whoosh-deep-short" at={2} volume={0.45} />
    <Sfx name="bass-drop-descend" at={T.six - 26} volume={0.45} frames={28} />
    <Sfx name="cinematic-boom-soft" at={T.six + 3} volume={0.8} frames={50} />
    <Sfx name="digital-bounce" at={T.six + 12} volume={0.3} frames={30} />
    <Sfx name="ui-reveal" at={T.mid - 3} volume={0.4} />
    {/* up to the June top; the two years */}
    <Sfx name="deep-whoosh" at={T.flip - 6} volume={0.6} />
    <Sfx name="ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification" at={T.top + 4} volume={0.45} />
    <Sfx name="ui-clicks-notification-pop" at={T.both} volume={0.5} />
    <Sfx name="ui-clicks-notification-pop" at={T.both + 8} volume={0.55} />
    {/* 2026, and three worse years */}
    <Sfx name="deep-whoosh" at={T.why - 5} volume={0.5} />
    <Sfx name="impact-bass-echo" at={T.fell - 10} volume={0.5} frames={34} />
    <Sfx name="digital-button" at={T.worse} volume={0.45} frames={12} />
    <Sfx name="digital-button" at={T.worse + 11} volume={0.5} frames={12} />
    <Sfx name="digital-button" at={T.worse + 22} volume={0.55} frames={24} />
    {/* the split: three gates */}
    <Sfx name="bell-ring-idea" at={T.next - 2} volume={0.32} frames={30} />
    {[0, 4, 8].map((d) => <Sfx key={d} name="island-game-simple-button-clicking" at={T.next - 3 + d} volume={0.5} />)}
    {/* road 1: the days add up */}
    <Sfx name="whoosh-deep-short" at={T.one - 5} volume={0.55} />
    <Sfx name="cinematic-boom-soft" at={T.one + 24} volume={0.5} frames={30} />
    <Sfx name="ui-glitchy-counter" at={T.days - 2} volume={0.35} />
    {/* up through the clouds: 306 */}
    <Sfx name="deep-whoosh" at={T.under - 8} volume={0.55} frames={30} />
    <Sfx name="ui-clicks-notification-pop" at={T.under + 5} volume={0.5} />
    {/* road 2: the summit, the fall */}
    <Sfx name="deep-whoosh" at={T.two - 6} volume={0.6} />
    <Sfx name="ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification" at={T.june} volume={0.4} frames={24} />
    <Sfx name="bass-drop-descend" at={T.dec} volume={0.5} frames={T.half - T.dec} />
    <Sfx name="cinematic-boom-soft" at={T.half} volume={0.7} frames={36} />
    {/* road 3: gone without him */}
    <Sfx name="data-whoosh" at={T.three - 6} volume={0.45} />
    <Sfx name="ui-reveal" at={T.first - 4} volume={0.4} />
    {/* a hop, and the one left behind looks at us */}
    <Sfx name="digital-bounce" at={T.never - 1} volume={0.4} frames={30} />
    {/* three finishes; only three examples */}
    <Sfx name="whoosh-and-hit-2" at={T.turn - 8} volume={0.45} frames={50} />
    {[0, 1, 2].map((r) => <Sfx key={r} name="coins-money-drop" at={T.turn + 14 + r * 6} volume={0.45} />)}
    <Sfx name="switch-click" at={T.only - 2} volume={0.5} />
    <Sfx name="whoosh-deep-light" at={T.but - 2} volume={0.45} frames={54} />
    {/* the three who got hurt */}
    <Sfx name="bass-drop-descend" at={T.panic} volume={0.55} frames={26} />
    <Sfx name="digital-bounce" at={T.panic + 4} volume={0.35} frames={26} />
    <Sfx name="cash-register-1" at={T.greed + 2} volume={0.4} frames={34} />
    <Sfx name="transition-swoosh" at={T.wait - 3} volume={0.5} />
    <Sfx name="clock-ticking-1" at={T.wait + 4} volume={0.55} frames={T.payoff - T.wait - 8} />
    {/* the plan */}
    <Sfx name="deep-whoosh" at={T.payoff - 5} volume={0.5} />
    <Sfx name="bell-ring-idea" at={T.plan - 2} volume={0.45} frames={50} />
    {/* the edge again: two blanks */}
    <Sfx name="whoosh-deep-short" at={T.last - 3} volume={0.4} />
    <Sfx name="ui-reveal" at={T.last + 2} volume={0.35} />
    <Sfx name="typing" at={T.do1 - 8} volume={0.5} frames={14} />
    <Sfx name="ui-reveal" at={T.up - 4} volume={0.4} />
    <Sfx name="typing" at={T.do2 - 8} volume={0.5} frames={14} />
    <Sfx name="ui-clicks-notification-pop" at={T.do2} volume={0.55} />
  </>
);
