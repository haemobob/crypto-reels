/** Beat schedule for gaji-masuk v2 (wordless): 120 BPM, one beat = 15 frames. Picture and sound read the same numbers. */
export const FPS = 30;
export const BEAT = 15;
export const B = (n: number) => Math.round(n * BEAT);
export const SCENE_FRAMES = B(33); // 16,5 s

/** Shots. `desk` is the top-down view of both desks through the wall; `house` the side cross-section; `door` low angle. */
export const SH = {
  pay: [0, B(4)], // desk: both phones, the salary fans out as six stacks
  cheer: [B(4), B(7)], // house: wide, then both faces
  choice: [B(7), B(12)], // desk: push to A (all in), whip to B (one in, five kept)
  drop: [B(12), B(16)], // desk: both, −30%
  door: [B(16), B(20)], // door: TOK TOK, the rent note under the door, pan to B's door
  act: [B(20), B(26)], // desk: A sells everything, B pays from the envelope
  end: [B(26), B(33)], // house: B's coffee, A's head down, crane out; the message
} as const;

export const EV = {
  notif: 6, fan: 14,
  aFist: B(5), aFace: B(4.8), bFace: B(5.9),
  boxes: B(7) + 3, aSweep: B(7.5) + 4, bOne: B(9.5) + 6, bFive: B(10.6) + 2,
  dropA: B(13) + 2, dropB: B(15) + 2,
  knockA: B(16) + 8, noteA: B(16.8) + 4, panB: B(18), knockB: B(18.6), noteB: B(19),
  shake: B(20) + 6, sell: B(21) + 2, sold: B(22) + 2, payA: B(22) + 6, whip: B(23) + 6, payB: B(24), paid: B(25),
  sip: B(26) + 10, final: B(30) + 2, line2: B(31) + 1,
};

/** ILUSTRASI: the same Rp6 jt salary; −30% in three days; rent Rp2 jt due the next day. */
export const SALARY = 6_000_000;
export const DROP = 0.3;
export const RENT = 2_000_000;
