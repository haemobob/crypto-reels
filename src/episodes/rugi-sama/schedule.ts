/** Beat schedule for rugi-sama (wordless): 120 BPM, one beat = 15 frames. Picture and sound read the same numbers. */
export const FPS = 30;
export const BEAT = 15;
export const B = (n: number) => Math.round(n * BEAT);
export const SCENE_FRAMES = B(22); // 11 s

/** Top panel (revenge) and bottom panel (walk away) answer each other: top acts, bottom answers. */
export const EV = {
  // top: revenge
  rage: B(1), slam: B(2), modal: B(2), lever: B(4), drop1: B(4), hands: B(7), drop2: B(7.3), liq: B(9), headDown: B(11),
  // bottom: walk away
  exhale: B(2.5), close: B(3), stand: B(5), walk: B(6), outside: B(7), morning: B(10), alive: B(11),
  // headline
  punch1: B(13), punch2: B(14), sip: B(16), chart: B(18),
};
export const PL = {start: -5_000_000, after1: -12_000_000, after2: -24_000_000};
