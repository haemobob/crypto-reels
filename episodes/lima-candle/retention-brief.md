# Retention brief — lima-candle

Written before the voice (viewer-value directive §1 and retention rules, Rule 1). The idea comes from a reference Reel the user supplied on 7 Dec 2026 ("5 candles you must know"). We kept its list, then tested every claim on a year of real Bitcoin data, and the numbers make the story.

## Viewer reward
- **Who it is for:** Indonesian crypto traders who learned candlestick patterns from a list, and newer ones about to.
- **Problem / misconception:** the five patterns predict the next move. "Hammer = naik", "shooting star = turun", "doji = gerakan besar".
- **What exactly they learn:**
  - on a year of BTC 1h candles, each of the five on its own is right about half the time, the same as any random hour (49.5%);
  - a doji is followed by a *smaller* move than usual, not a bigger one;
  - the same candles at a 2-day low or high are right about 6 times in 10, and elsewhere still about 5 in 10.
- **Why it matters to an Indonesian crypto investor:** pattern lists are the first thing new traders memorise, and they enter on them in the middle of nowhere.
- **What they keep:** a one-question check before acting on any candle: "dia muncul di mana?" In the middle of the range, skip it; at a key level, it counts (still no guarantee).

## Discovery sequence
- **Early useful insight (≤ 6 s):** alone, the five are a coin flip.
- **Visual demonstration:** each candle drawn on the sheet with its tally (heads/tails), then the real BTC chart with a 2-day low line, where the same hammer lights up.
- **Final takeaway:** don't memorise the shape; check where it appears.
- **Real assets the mechanism needs:** Binance BTC/USDT 1h data only (public market data, already downloaded). Nothing needed from the user.

## Concept scorecard
| Criterion | Score | Why |
|---|---|---|
| Viewer relevance | 5 | Every new trader meets these five; the reference itself shows the format travels. |
| Educational payoff | 4 | A concrete check with real numbers; it's a filter, not a strategy. |
| Retention structure | 5 | A fast list where each item pays at once, a twist at ~20 s, a payoff that answers "wajib hafal". |
| Credibility | 4 | Real data, textbook definitions written out in `analyze.py`, robustness grid. The key-level samples are small (18–29 per pattern, 92 together), so the script says "sekitar enam dari sepuluh" and "bukan jaminan". |
| Visual explanation | 5 | Candles are already visual; the coin, the tallies and the level line show the result directly. |

Concept score: **92/100**

## Retention brief (V3)
- **Audience:** Indonesian crypto traders who use candlestick patterns.
- **Consequence:** entering on a pattern in the middle of nowhere is a coin flip with fees.
- **Counterintuitive fact:** all five, alone, score about 50%. A doji is followed by a smaller move than usual (median 0.47% vs 0.54% over 6 h).
- **Evidence:** 8,760 BTC/USDT 1h candles (Binance, 7 Dec 2025 – 6 Dec 2026). Each pattern's promise is checked 6 h later:
  - hammer 66/131 rose;
  - shooting star 56/112 fell;
  - bullish engulfing 191/388 right; bearish engulfing 211/410 right;
  - doji: a bigger move than usual 371/808.
  At a 2-day low/high: 59/93 right; elsewhere: 465/948. Across 12 measure combinations, at a level 51–63% vs elsewhere 48–51%.
- **Payoff:** the place matters more than the shape.
- **Misconception:** "the pattern is the signal" and "a key level makes it sure" (6 in 10 is not sure).
- **Share trigger:** the friend who sends candle-pattern cheat sheets, or who bought a hammer mid-range.
- **Emotional shape:** surprise (coin flip) → quick confirmations → curiosity (what changes it?) → clarity.
- **Chosen length:** about 36 s of voice (90 words at the usual pace) + tail + outro. Window 30–45 s. Slightly faster than cetak-uang (49.7 s), close to candle-pertama (30 s), as the user asked.
