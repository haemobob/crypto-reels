import {Audio, staticFile} from 'remotion';
import {Sfx, type SfxName} from '../../components/Sfx';
import {BUBBLE_POPS} from './Film';
import {T} from './timeline';

/**
 * Sound on events: a tick per day in the hook's time-lapse and a hit on "tujuh", the cut into the drawn garden and the span appearing; a click
 * into the thread close-up and its tag; the swoosh into the flashback, a camera shutter for Fabre's portrait and a hit
 * as the ring closes; the push to the head and a pop per tag; the counter running under the 335 laps; the green checks
 * bouncing in, the loop arrow drawn and a hit on "muter"; the dive into the pot and a boom on the name; the slow-motion
 * morph into people; the queue's counter; the copies spreading back; the news card and the scatter; the whip to the
 * board, a riser into ×13 and a drop on −64%; the leaders leaving and the way home; the question lands quietly.
 * Generated score underneath (scripts/score-ikut-depan.ts).
 */
export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    // 1 hook: the ring's time-lapse with a tick per day, a hit as the counter lands on 7, the cut into the garden, the span.
    ...Array.from({length: 6}, (_, d): [SfxName, number, number] => ['tick', Math.round(((d + 1) / 6) * T.tujuh), 0.16]),
    ['cinematic-boom-soft', T.tujuh, 0.14, 50],
    ['whoosh-deep-short', T.padahal0 - 7, 0.18],
    ['ui-reveal', T.sejengkal - 4, 0.14],
    // 2 the real procession, then the thread close-up and its tag.
    ['click-3', T.thread - 1, 0.14],
    ['cameraman-crispy-camera-shutter', T.thread, 0.12],
    ['click-3', T.ngikutin0 - 3, 0.14],
    ['ui-clicks-notification-pop', T.benang - 2, 0.14],
    // 3 the flashback: the swoosh, Fabre's portrait, the ring closing.
    ['transition-swoosh', T.rim - 3, 0.2],
    ['cameraman-crispy-camera-shutter', T.ilmuwan - 3, 0.18],
    ['impact-bass-echo', T.lingkaran, 0.2, 22],
    // 4 no leader: the push, the tags.
    ['whoosh-deep-light', T.ring + 2, 0.14, 26],
    ['ui-clicks-notification-pop', T.pemimpin - 3, 0.14],
    ['ui-clicks-notification-pop', T.kepala - 1, 0.14],
    ['ui-clicks-notification-pop', T.ekor0 - 1, 0.14],
    // 5 the laps: the cut, the counter, the push to the food.
    ['whoosh-deep-short', T.laps - 3, 0.18],
    ['ui-glitchy-counter', T.tiga0 - 4, 0.1, Math.max(14, T.putaran + 6 - T.tiga0)],
    ['impact-bass-echo', T.putaran + 6, 0.16, 18],
    ['whoosh-deep-light', T.makanannya1 - 4, 0.12, 24],
    ['ui-reveal', T.makanannya1 + 2, 0.12],
    // 6 the twist: the cut, the checks, the loop arrow, the hit.
    ['transition-swoosh', T.twist - 3, 0.18],
    ['digital-bounce', T.salah - 4, 0.12, 20],
    ['data-whoosh', T.semua - 3, 0.12, 24],
    ['impact-bass-echo', T.muter1, 0.18, 20],
    // 7 the name: the dive into the pot, the boom, a few keys for the definition.
    ['deep-whoosh', T.name + 2, 0.22],
    ['cinematic-boom-soft', T.information - 2, 0.2, 50],
    ['typewriter-2', T.ikut0 - 2, 0.08, 16],
    // 8 the mirror: out of the dark, the slow-motion morph.
    ['transition-swoosh', T.mirror - 3, 0.2],
    ['ese-fight-pack-whoosh-slowmo-01', T.ulatQ - 6, 0.16, 40],
    ['ui-reveal', T.ulatQ + 4, 0.12],
    // 9 the queue: the pull back, the counter, "sejuta alasan".
    ['whoosh-deep-light', T.queue + 2, 0.16, 30],
    ['mountain-audio-computer-data-readout-and-counter-bundle-sound-3', T.sejuta0 - 2, 0.09, 40],
    // the chat bubbles popping above the buyers, the hot one last; they shrink into dots on "sejuta alasan"
    ...BUBBLE_POPS.map((at, i): [SfxName, number, number] => [i === BUBBLE_POPS.length - 1 ? 'ui-glitchy-counter' : i % 2 ? 'ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification' : 'ui-clicks-notification-pop', at, i === BUBBLE_POPS.length - 1 ? 0.14 : 0.13]),
    ['ui-clicks-notification-pop', T.sejuta1 - 2, 0.14],
    // 10 the information: the push to the front, the copies spreading back, the front three.
    ['whoosh-deep-light', T.info, 0.12, 24],
    ['data-whoosh', T.niru - 4, 0.12, 30],
    ['ui-reveal', T.beberapa - 3, 0.14],
    // 11 fragile: the news card, the scatter.
    ['paper-movement-2', T.antrian - 6, 0.14],
    ['bass-drop-descend', T.bubar0 - 2, 0.16],
    // 12 the proof: the whip, the record, the riser into ×13, the drop on −64%.
    ['transition-swoosh', T.proof - 6, 0.24],
    ['ui-reveal', T.rekor - 3, 0.12],
    ['metalic-riser', T.lipat - 50, 0.12],
    ['impact-bass-echo', T.lipat, 0.22, 24],
    ['bass-drop-descend', T.anjlok - 2, 0.18],
    // 13 the callback: the cut to the garden at dusk, the leaders leave, the way home.
    ['whoosh-deep-short', T.callback - 3, 0.18],
    ['ui-reveal', T.keluar - 2, 0.14],
    ['whoosh-deep-light', T.pulang - 4, 0.12, 30],
    // 14 the question: the cut, the "?" lands.
    ['whoosh-deep-short', T.question - 3, 0.16],
    ['ui-clicks-notification-pop', T.alasan1 - 2, 0.14],
  ];
  return (
    <>
      <Audio src={staticFile('episodes/ikut-depan/score.mp3')} />
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
