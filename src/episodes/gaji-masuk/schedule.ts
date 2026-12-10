/**
 * Beat schedule for gaji-masuk (wordless): ~133 BPM, one beat = 13.5 frames. Picture and sound read the same numbers.
 * v3 (user, 10 Dec 2026: "too fast, no time to read the message, what is the takeaway"): every headline holds long
 * enough to read, the two tenants are named, and the film ends on a lesson frame that builds line by line.
 * v3.1 (user, 10 Dec 2026: "pick up the speed about 10%, only the important"): the beat went from 15 to 13.5 frames
 * and Bima's door is shortened (it repeats Raka's): 46 s → 41 s.
 */
export const FPS = 30;
export const BEAT = 13.5;
export const B = (n: number) => Math.round(n * BEAT);
export const SCENE_FRAMES = B(91); // ~41 s

/** Shots. `desk` is the top-down view of both desks through the wall; `house` the side cross-section; `door` low angle. */
export const SH = {
  pay: [0, B(7.5)], // desk: both phones, the salary fans out as six stacks
  cheer: [B(7.5), B(12.5)], // house: Raka's fist pump, Bima's smile (names)
  choice: [B(12.5), B(25.5)], // desk: Raka puts everything in; Bima sets aside money to live on, one stack in
  drop: [B(25.5), B(34.5)], // desk: both, −30%; both lost the same on paper
  door: [B(34.5), B(42.5)], // door: TOK TOK, the rent note under Raka's door, a pan to Bima's (same note)
  act: [B(42.5), B(61)], // desk: Raka has to sell at a loss; Bima pays from the envelope, his BTC can wait
  end: [B(61), B(75)], // house: Bima's coffee, Raka crying, crane out; the first two lesson lines
  lesson: [B(75), B(91)], // the lesson frame: two rules, ticked
} as const;

export const EV = {
  notif: 6, fan: 20,
  aFace: B(8.5), aFist: B(8.9), bFace: B(10.3),
  boxes: B(12.5) + 3, aSweep: B(14.5), bFive: B(19), bOne: B(21.5),
  dropA: B(26.5) + 2, dropB: B(28.5) + 2, same: B(30.2),
  knockA: B(34.5) + 8, noteA: B(34.5) + 16, panB: B(39.7), knockB: B(39.7) + 4, noteB: B(39.7) + 10,
  shake: B(42.5) + 8, sell: B(45.5), sold: B(47), payA: B(48.5), whip: B(51.5), payB: B(53.5), paid: B(55), wide: B(56),
  sip: B(61) + 10, lesson: B(68.5), l2: B(70.5), l3: B(75), l4: B(76.5), l5: B(79), tick1: B(82), tick2: B(84),
};

/** ILUSTRASI: the same Rp6 jt salary; −30% in three days; rent Rp2 jt due the next day. */
export const SALARY = 6_000_000;
export const DROP = 0.3;
export const RENT = 2_000_000;
