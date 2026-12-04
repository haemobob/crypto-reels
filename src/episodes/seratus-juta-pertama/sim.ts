/**
 * The savings simulation behind every number on screen (episodes/seratus-juta-pertama/research.md): Rp1 juta deposited
 * at the end of each month, 10% a year compounded monthly, no fees. Units are juta rupiah. SIMULASI, not a promise.
 */
export const I = 1.1 ** (1 / 12) - 1;

const simulate = (deposit: number, months: number) => {
  const bal = [0];
  for (let m = 1; m <= months; m++) bal.push(bal[m - 1] * (1 + I) + deposit);
  return bal;
};

export const BAL = simulate(1, 320);

/** Balance at a fractional month (linear between month ends). */
export const balAt = (m: number) => {
  const c = Math.max(0, Math.min(BAL.length - 1, m));
  const a = Math.floor(c);
  const b = Math.min(BAL.length - 1, a + 1);
  return BAL[a] + (BAL[b] - BAL[a]) * (c - a);
};

/** The fractional month the balance first reaches `target` juta. */
export const monthOf = (target: number) => {
  for (let m = 1; m < BAL.length; m++) if (BAL[m] >= target) return m - 1 + (target - BAL[m - 1]) / (BAL[m] - BAL[m - 1]);
  return BAL.length - 1;
};

/** Ten tanks of 100 juta: when each fills, and how many of its 100 dots are deposits (blue) vs growth (green). */
export const TANKS = Array.from({length: 10}, (_, i) => {
  const m0 = monthOf(100 * i);
  const m1 = monthOf(100 * (i + 1));
  return {k: i + 1, m0, m1, months: Math.ceil(m1) - Math.ceil(m0), blue: Math.round(m1 - m0)};
});

/**
 * What tank k (1-based) holds at month m: `lit` dots (1 dot = 1 juta) of which `blue` are deposits.
 * Deposits are the months spent inside this tank's range; the rest of the rise is growth.
 */
export const tankAt = (k: number, m: number) => {
  const t = TANKS[k - 1];
  const lit = Math.max(0, Math.min(100, balAt(m) - 100 * (k - 1)));
  const blue = Math.max(0, Math.min(lit, Math.min(m, t.m1) - t.m0));
  return {lit, blue};
};

/** Growth per month (juta) at a balance. */
export const growthPerMonth = (m: number) => balAt(m) * I;

/** Cumulative growth (juta) by month m: what the engine has produced so far (drives the gear angle). */
export const grownBy = (m: number) => balAt(m) - Math.max(0, m);

export const CROSS_MONTH = (() => {
  for (let m = 0; m < BAL.length; m++) if (BAL[m] * I >= 1) return m + 1;
  return 0;
})();

/** Months to the first 100 juta at other deposits (research.md sensitivity): payoff lines. */
export const firstHundredAt = (deposit: number) => {
  const bal = simulate(deposit, 200);
  return bal.findIndex((b) => b >= 100);
};
