import {Audio, staticFile} from 'remotion';
import {Sfx, type SfxName} from '../../components/Sfx';
import {arrive, DEP_DUR, DEPOSITS, GRID_OUT, PAY_DUR, PAYOUTS, SNAP1} from './Film';
import {T} from './timeline';

/**
 * Sound on events: the deep's low swell, the snap and its bass hit, the next fish drifting in, the pull back and
 * the lure flaring; the push to the bait, the shrimp's sweet chime and the touch, "hap"; the x-ray scan, the teeth
 * tilting, the arrow in, three knocks against the teeth and the lock (it can't get out); the cut to the twist, the
 * shrimp tearing, the rod lighting up and the boom on "pemangsa"; the dive through the light, a 1915 camera
 * shutter for the portrait, the name's hit and a few typed keys for the date; the flood back and the slow-motion
 * morph into people; the push to the phone and its positive chime for the first payout; the factory's "Rp0", money
 * travelling (data whooshes in, pops as each +10% lands), the show-off bubble, members arriving; the carry into the
 * grid, the counter, a riser into the ×30 hit; the red rows dropping, the whip back, the light switching off, the
 * lock again on "Penarikan ditunda", the jaw shutting and the knocks; the stomach filling with coins and the rupiah
 * counter; the question lands quietly as the fish turns away. Generated score underneath
 * (scripts/score-lampu-umpan.ts).
 */
export const Sound = () => {
  const s: Array<[SfxName, number, number, number?]> = [
    // 1 hook: the deep, the snap, the next fish drifts in.
    ['cinematic-boom-soft', 0, 0.16, 60],
    ['whoosh-deep-short', SNAP1 - 5, 0.24],
    ['impact-bass-echo', SNAP1, 0.24, 22],
    ['whoosh-deep-light', 64, 0.1, 30],
    // 2 the lure: the pull back, the bulb flares, the two labels.
    ['whoosh-deep-light', T.lure + 2, 0.18, 36],
    ['ui-reveal', T.lampu - 3, 0.16],
    ['ui-clicks-notification-pop', T.lampu + 2, 0.14],
    ['ui-clicks-notification-pop', T.mulutnya - 4, 0.14],
    // 3 the bait: the push in, the shrimp's chime, the dart, the pull out, "hap".
    ['whoosh-deep-light', T.bait + 1, 0.18, 26],
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', T.makanan0 - 8, 0.12],
    ['whoosh-deep-short', T.begitu0 - 2, 0.16],
    ['whoosh-deep-light', T.disentuh, 0.14, 20],
    ['whoosh-and-hit-2', T.hap - 5, 0.24],
    ['impact-bass-echo', T.hap, 0.22, 22],
    // 4 the teeth (x-ray): the scan, the tilt, the arrow in, three knocks, the lock.
    ['hud-electronic-interface-sfx-pack-1', T.teeth, 0.14, 26],
    ['switch-click', T.miring + 8, 0.16],
    ['data-whoosh', T.masuk0 - 4, 0.14],
    ['impact-bass-echo', T.nggak1 - 2, 0.12, 12],
    ['impact-bass-echo', T.nggak1 + 12, 0.12, 12],
    ['impact-bass-echo', T.keluar0 + 2, 0.13, 12],
    ['jail-lock-2', T.keluar0 + 4, 0.18, 30],
    // 5 the twist: the cut, the shrimp tears, the rod lights, the boom, the pull out.
    ['transition-swoosh', T.twist - 3, 0.2],
    ['ui-reveal', T.lampunya0 + 2, 0.12],
    ['paper-wrapper-rip-2', T.makanan1 + 2, 0.14],
    ['whoosh-deep-light', T.bagian - 6, 0.14, 24],
    ['cinematic-boom-soft', T.pemangsa, 0.2, 50],
    ['whoosh-deep-light', T.pemangsa + 10, 0.12, 24],
    // 6 the name: the dive through the light, the portrait, the hit, the date typed.
    ['transition-swoosh', T.name + 1, 0.24],
    ['cameraman-crispy-camera-shutter', T.namanya - 1, 0.22],
    ['whoosh-and-hit-2', T.skema0 - 5, 0.26],
    ['typewriter-2', T.ponzi + 4, 0.1, 16],
    // 7 the mirror: the flood back, the slow-motion morph, the phone appears.
    ['transition-swoosh', T.mirror - 4, 0.22],
    ['ese-fight-pack-whoosh-slowmo-01', T.ikanQ - 6, 0.18, 40],
    ['ui-reveal', T.ikanQ + 2, 0.14],
    // 8 the light: the push to the phone, the first payout's chime and its +10%.
    ['whoosh-deep-light', T.light + 2, 0.16, 28],
    ['ni-sound-cute-interface-bubble-pop-synth-chord-positive-notification', T.dibayar0 + 1, 0.18],
    ['ui-clicks-notification-pop', T.dibayar0 + 14, 0.16],
    // 9 the source: the pull out, the factory and its Rp0, the labels, the headline.
    ['whoosh-deep-light', T.source + 2, 0.16, 28],
    ['paper-movement-2', T.usaha - 8, 0.12],
    ['impact-bass-echo', T.usaha + 2, 0.16, 16],
    ['click-3', T.lama - 4, 0.14],
    ['click-3', T.baru0 - 4, 0.14],
    ['ui-reveal', T.dibayar1 - 2, 0.12],
    // 10 the feed: the show-off bubble.
    ['ui-clicks-notification-pop', T.pamer - 3, 0.2],
    ['healing', T.nyala - 4, 0.1, 40],
    // 11 the maths (SIMULASI): the carry into the grid, the label, the counter, the riser into ×30.
    ['whoosh-deep-light', T.math + 2, 0.2, 30],
    ['ui-reveal', T.sepuluh0 - 2, 0.14],
    ['ui-glitchy-counter', T.nambah, 0.1, 28],
    ['mountain-audio-computer-data-readout-and-counter-bundle-sound-3', T.tiga0 - 6, 0.1, 40],
    ['metalic-riser', T.lipat - 50, 0.14],
    ['impact-bass-echo', T.lipat, 0.24, 24],
    ['digital-bounce', T.lipat + 1, 0.12, 20],
    // 12 the dark: the red rows, the whip back, the light switches off, the lock, the jaw shuts, the knocks.
    ['bass-drop-descend', T.dark + 8, 0.18],
    ['transition-swoosh', GRID_OUT - 2, 0.24],
    ['switch-click', T.mati - 3, 0.26],
    ['cinematic-boom-soft', T.mati, 0.14, 40],
    ['jail-lock-2', T.nggak2 - 3, 0.18, 30],
    ['whoosh-deep-short', T.masuk1 + 1, 0.18],
    ['impact-bass-echo', T.masuk1 + 6, 0.2, 18],
    ['impact-bass-echo', T.keluar1 - 2, 0.11, 12],
    ['impact-bass-echo', T.keluar1 + 3, 0.1, 12],
    ['impact-bass-echo', T.keluar1 + 8, 0.09, 12],
    // 13 the proof: the push into the stomach, the year, the coins, the counter, the landing.
    ['whoosh-deep-light', T.proof, 0.16, 30],
    ['ui-reveal', T.tahun1 - 2, 0.14],
    ['coins-money-drop', T.kerugian - 4, 0.1],
    ['coins-money-drop', T.kerugian + 16, 0.09],
    ['ui-glitchy-counter', T.seratus - 2, 0.12, Math.max(12, T.rupiah + 4 - T.seratus)],
    ['impact-bass-echo', T.rupiah + 4, 0.2, 22],
    ['click-3', T.skema1 - 2, 0.12],
    // 14 the question: back to the sea; the line lands, the fish turns away.
    ['whoosh-deep-short', T.question - 2, 0.2],
    ['ui-reveal', T.question + 2, 0.12],
    ['ui-clicks-notification-pop', T.duitnya - 2, 0.16],
    ['whoosh-deep-light', T.duitnya + 8, 0.12, 30],
  ];
  // the money machine: deposits travel to the stomach, payouts travel back up the rod and land as +10%
  const flows: Array<[SfxName, number, number, number?]> = [
    ...[1, 2, 3, 4].map((i): [SfxName, number, number] => ['whoosh-deep-short', arrive(i) - 18, 0.08]),
    ...DEPOSITS.map((d): [SfxName, number, number, number] => ['data-whoosh', d.at, 0.08, 24]),
    ...DEPOSITS.map((d): [SfxName, number, number] => ['coins-money-drop', d.at + DEP_DUR - 2, 0.06]),
    ...PAYOUTS.map((p): [SfxName, number, number, number] => ['data-whoosh', p.at + 4, 0.07, 24]),
    ...PAYOUTS.map((p): [SfxName, number, number] => ['ui-clicks-notification-pop', p.at + PAY_DUR, 0.13]),
  ];
  return (
    <>
      <Audio src={staticFile('episodes/lampu-umpan/score.mp3')} />
      {[...s, ...flows].map(([name, at, vol, frames], i) => (
        <Sfx key={i} name={name} at={at} volume={vol} frames={frames} />
      ))}
    </>
  );
};
