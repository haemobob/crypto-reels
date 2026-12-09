/** Beat schedule for gaji-masuk (wordless): 120 BPM, one beat = 15 frames. Picture and sound read the same numbers. */
export const FPS = 30;
export const BEAT = 15;
export const B = (n: number) => Math.round(n * BEAT);
export const SCENE_FRAMES = B(25); // 12.5 s

/**
 * Both panels cut on the same beats:
 *   0 payday (room) · 1 the buy (app) · 2 the drop starts (faces) · 3 −30% (app) · 4 rent due tomorrow (room)
 *   5 sell vs pay (app) · 6 faces · 7 end states (room); the message lands at `final`.
 */
export const SHOT = [0, B(2), B(4), B(5.5), B(7.5), B(9), B(11), B(12.5), B(14)];

export const EV = {
  notif: B(0.5), react: B(1) + 2,
  chip: B(2) + 10, buy: B(3) + 4,
  redScreen: B(4) + 6, dropA: B(5.5) + 3, dropB: B(7) + 3,
  kos: B(7.5) + 3, panic: B(8) + 2,
  chip2: B(9) + 9, act: B(10) + 4,
  sip: B(11) + 8, head: B(12.5) + 2, safe: B(12.5) + 10, sip2: B(17.5), lift: B(19), sip3: B(21.5),
  final: B(16), line2: B(17),
};

/** ILUSTRASI: the same Rp6 jt salary; a −30% drop; rent Rp2 jt due the next day. */
export const SALARY = 6_000_000;
export const TOP_IN = 6_000_000;
export const BOT_IN = 1_000_000;
export const DROP = 0.3;
export const RENT = 2_000_000;
