import {Audio, staticFile} from 'remotion';
import {Sfx, type SfxName} from '../../components/Sfx';
import {T} from './timeline';

/**
 * Sound on events: a low swell under the night, a whoosh per camera move along the rope, a thud on the tug; the
 * coconut landing, the knife carving, the rice pouring (soft clinks: the rice is the money) and glowing; the dive
 * into the hole, the fist closing, four knocks against the shell; dawn, the frantic rustle, the second dive and two
 * more knocks; the twist's reveal and the punch-in on the fist; the name's tag line and its hit, the two bars; the
 * slow-motion whoosh of the mirror; the study card's counter, bars and stamp; the pan to the phone and its falling
 * line; the Bitcoin note; the dive into the well, the coins filling it, the −90% line and the drop to red, the ×10
 * ladder clicking up; out of the phone, the mirror undone, the last dive, the hand opening and the rice spilling,
 * the leap; the question lands quietly. Generated score underneath (scripts/score-genggam-rugi.ts).
 */
const LADDER = Array.from({length: 9}, (_, k) => T.butuh + (k / 9) * (T.lipat - T.butuh));

export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    // 1 hook: the night, the push in, the pan along the rope, the close-up, the tug.
    ['cinematic-boom-soft', 0, 0.16, 60],
    ['whoosh-deep-light', T.nggak0 - 3, 0.13, 30],
    ['transition-swoosh', T.ngiket0 - 1, 0.16],
    ['whoosh-deep-light', T.dia1 - 3, 0.14, 30],
    ['impact-bass-echo', T.lepas - 2, 0.16, 20],
    // 2 trap: the coconut lands, the glove lifts, the knife carves, the pouch pours, the rice glows.
    ['whoosh-deep-short', T.trap + 2, 0.12, 20],
    ['impact-bass-echo', T.kelapa + 2, 0.2, 18],
    ['paper-movement-2', T.kelapa + 5, 0.13],
    ['transition-swoosh', T.berlubang - 10, 0.15],
    ['chalk-slide-medium', T.berlubang, 0.2, 14],
    ['chalk-slide-medium', T.berlubang + 14, 0.18, 12],
    ['click-3', T.kecil + 9, 0.2],
    ['whoosh-deep-short', T.kecil + 10, 0.12, 16],
    ['paper-movement-2', T.segenggam - 9, 0.15],
    ['coins-money-drop', T.segenggam + 5, 0.12],
    ['coins-money-drop', T.segenggam + 20, 0.11],
    ['coins-money-drop', T.segenggam + 34, 0.1],
    ['ui-reveal', T.beras, 0.14],
    ['whoosh-deep-light', T.beras + 7, 0.11, 24],
    // 3 grab: the pull-back, the dive into the hole, the fist closes, four knocks against the shell.
    ['whoosh-deep-light', T.grab, 0.18, 34],
    ['whoosh-deep-short', T.menggenggam - 4, 0.3],
    ['paper-wrapper-rip-2', T.berasnya0, 0.12],
    ['impact-bass-echo', T.muat, 0.24, 22],
    ['impact-bass-echo', T.keluar + 7, 0.16, 14],
    ['impact-bass-echo', T.keluar + 17, 0.14, 14],
    ['impact-bass-echo', T.keluar + 26, 0.12, 14],
    // 4 dawn: the hunter, the frantic rustle, the push in and the second dive, two more knocks.
    ['cinematic-boom-soft', T.hunter, 0.13, 50],
    ['paper-movement-2', T.monyetnya, 0.14],
    ['paper-movement-2', T.monyetnya + 20, 0.13],
    ['whoosh-deep-light', T.tapi0 + 2, 0.16, 30],
    ['whoosh-deep-short', T.digenggam0 - 8, 0.3],
    ['impact-bass-echo', T.digenggam0 + 4, 0.2, 14],
    ['impact-bass-echo', T.digenggam0 + 15, 0.16, 14],
    // 5 twist: the shell clears, then the punch-in on the fist.
    ['ui-reveal', T.kelapanya0 - 2, 0.18],
    ['whoosh-and-hit-2', T.genggamannya - 4, 0.24],
    // 6 the name: the move to the fist, the tag line, the hit, the two bars.
    ['whoosh-deep-light', T.name, 0.15, 30],
    ['chalk-slide-medium', T.name + 30, 0.16, 26],
    ['cinematic-boom-soft', T.loss - 2, 0.2, 50],
    ['ui-clicks-notification-pop', T.rugi0, 0.2],
    ['data-whoosh', T.rugi0 + 2, 0.15],
    ['ui-glitchy-counter', T.dua, 0.12, 14],
    ['ui-clicks-notification-pop', T.dua + 8, 0.22],
    ['ui-clicks-notification-pop', T.untung0 - 2, 0.18],
    ['data-whoosh', T.untung0, 0.12],
    // 7 mirror: back to the first frame, then the slow-motion morph into the city.
    ['transition-swoosh', T.mirror - 4, 0.22],
    ['ese-fight-pack-whoosh-slowmo-01', T.monyetQ - 4, 0.2, 40],
    // 8 study: the tilt up, the counter, two bars, the stamp, the pulse; the pan to the phone, the line, Bitcoin.
    ['whoosh-deep-light', T.study - 1, 0.2, 30],
    ['ui-glitchy-counter', T.sepuluh0 - 2, 0.13, 24],
    ['ui-clicks-notification-pop', T.sepuluh0 + 22, 0.18],
    ['data-whoosh', T.untung1 - 2, 0.16],
    ['ui-clicks-notification-pop', T.untung1 + 12, 0.18],
    ['data-whoosh', T.satu0 - 4, 0.14],
    ['slick-ui-mechanical-button-press', T.satu0 + 18, 0.26],
    ['click-3', T.rugi1, 0.18],
    ['transition-swoosh', T.rugi2 - 5, 0.28],
    ['whoosh-deep-short', T.rugi2 - 3, 0.18, 26],
    ['bass-drop-descend', T.rugi2 + 14, 0.15],
    ['ui-reveal', T.balik0, 0.16],
    ['ui-clicks-notification-pop', T.bitcoin, 0.22],
    ['whoosh-deep-short', T.deeper - 8, 0.32],
    // 9 the well: dug, filled, the −90% line, the drop to red and the count, the column, the ×10 ladder.
    ['whoosh-deep-light', T.kelapanya1, 0.14, 34],
    ['mountain-audio-computer-data-readout-and-counter-bundle-sound-3', T.dalam + 10, 0.12, 30],
    ['ui-glitchy-counter', T.dalam + 32, 0.1, 18],
    ['chalk-slide-medium', T.minus0, 0.14, 30],
    ['bass-drop-descend', T.sembilan0, 0.2],
    ['ui-glitchy-counter', T.sembilan0 + 4, 0.12, 22],
    ['ui-clicks-notification-pop', T.sembilan0 + 26, 0.2],
    ['click-3', T.puncak, 0.16],
    ['ui-reveal', T.minus1 - 2, 0.18],
    ...LADDER.map((at, k): [SfxName, number, number] => ['ui-clicks-notification-pop', at, 0.1 + k * 0.012]),
    ['digital-bounce', T.lipat, 0.14, 24],
    ['click-3', T.balik1, 0.18],
    // 10 callback: out of the phone, the mirror undone, the last dive, the hand opens and the rice spills, the leap.
    ['whoosh-deep-short', T.callback - 2, 0.28],
    ['ese-fight-pack-whoosh-slowmo-01', T.callback + 9, 0.16, 34],
    ['whoosh-deep-short', T.cukup - 10, 0.28],
    ['healing', T.buka, 0.16, 40],
    ['coins-money-drop', T.buka + 3, 0.12],
    ['whoosh-deep-light', T.tangannya - 2, 0.18, 24],
    ['transition-swoosh', T.tangannya + 14, 0.24],
    // 11 the question: two quiet landings.
    ['ui-reveal', T.question + 2, 0.14],
    ['click-3', T.kalau - 2, 0.14],
    ['ui-clicks-notification-pop', T.lo3 - 2, 0.14],
  ];
  return (
    <>
      <Audio src={staticFile('episodes/genggam-rugi/score.mp3')} />
      {s.map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
