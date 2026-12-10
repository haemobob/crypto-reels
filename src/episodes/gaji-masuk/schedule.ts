/**
 * Beat schedule for gaji-masuk v3 (wordless): 120 BPM, one beat = 15 frames. Picture and sound read the same numbers.
 * v3 (user, 10 Dec 2026: "too fast, no time to read the message, what is the takeaway"): every headline holds for at
 * least 0.5 s + 0.3 s a word, the two tenants are named, and the film ends on a lesson card that builds line by line.
 */
export const FPS = 30;
export const BEAT = 15;
export const B = (n: number) => Math.round(n * BEAT);
export const SCENE_FRAMES = B(92); // 46 s

/** Shots. `desk` is the top-down view of both desks through the wall; `house` the side cross-section; `door` low angle. */
export const SH = {
  pay: [0, B(8)], // desk: both phones, the salary fans out as six stacks
  cheer: [B(8), B(13)], // house: Raka's fist pump, Bima's smile (names)
  choice: [B(13), B(26)], // desk: Raka puts everything in; Bima sets aside money to live on, one stack in
  drop: [B(26), B(35)], // desk: both, −30%; both lost the same on paper
  door: [B(35), B(44)], // door: TOK TOK, the rent note under the door, pan to Bima's door
  act: [B(44), B(62)], // desk: Raka has to sell at a loss; Bima pays from the envelope, his BTC can wait
  end: [B(62), B(76)], // house: Bima's coffee, Raka's head down, crane out; the first two lesson lines
  lesson: [B(76), B(92)], // the lesson frame: two rules, ticked
} as const;

export const EV = {
  notif: 6, fan: 20,
  aFace: B(9), aFist: B(9.4), bFace: B(10.8),
  boxes: B(13) + 3, aSweep: B(15), bFive: B(19.5), bOne: B(22),
  dropA: B(27) + 2, dropB: B(29) + 2, same: B(31),
  knockA: B(35) + 8, noteA: B(36.5), panB: B(39.5), knockB: B(40.5), noteB: B(41.5),
  shake: B(44) + 8, sell: B(47), sold: B(48.5), payA: B(50), whip: B(53), payB: B(55), paid: B(56.5), wide: B(57.5),
  sip: B(62) + 10, lesson: B(70), l2: B(72.5), l3: B(76), l4: B(77.5), l5: B(80), tick1: B(83), tick2: B(85),
};

/** ILUSTRASI: the same Rp6 jt salary; −30% in three days; rent Rp2 jt due the next day. */
export const SALARY = 6_000_000;
export const DROP = 0.3;
export const RENT = 2_000_000;
