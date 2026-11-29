/** Beat schedule for rugi-sama (wordless): 120 BPM, one beat = 15 frames. Picture and sound read the same numbers. */
export const FPS = 30;
export const BEAT = 15;
export const B = (n: number) => Math.round(n * BEAT);
export const SCENE_FRAMES = B(24); // 12 s

/** Both panels cut on the same beats; within a shot, the top acts and the bottom answers. */
export const SHOT = [0, B(1), B(3), B(5), B(7), B(9), B(10.5), B(12), B(14)];

export const EV = {
  // top: revenge
  angry: B(1) + 5, slam: B(2), addFunds1: B(3) + 6, lever1: B(3) + 12, long1: B(3) + 23, drop1: B(5) + 4,
  marginCall: B(7) + 3, addFunds2: B(7) + 10, lever2: B(7) + 15, long2: B(7) + 22, drop2: B(7) + 26, liq: B(10.5), headDown: B(12),
  // bottom: walk away
  sigh: B(1) + 6, close: B(3) + 10, stand: B(5) + 2, walkRoom: B(5) + 12, outside: B(7), sleep: B(10.5), morning: B(12), alive: B(12) + 10, sip: B(14) + 6, sip2: B(19),
  // final message
  final: B(16), line2: B(17),
  // kept for the score script
  punch1: B(16),
};
export const PL = {start: -5_000_000, after1: -12_000_000, after2: -24_000_000};
