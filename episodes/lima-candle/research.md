# Research — lima-candle

## 5W1H
- **Who:** traders who use the five textbook candlestick patterns (hammer, shooting star, doji, bullish and bearish engulfing).
- **What:** a test of each pattern's usual promise on Bitcoin, alone and at a key level.
- **When:** data 7 Dec 2025 00:00 UTC – 6 Dec 2026 23:00 UTC (8,760 hourly candles); tested 7 Dec 2026. The reference Reel was supplied by the user on 7 Dec 2026.
- **Where:** Binance BTC/USDT, 1-hour candles.
- **Why:** pattern lists promise direction ("price is about to go up", "a big move is coming"); the reference itself ends with "a candle alone means nothing, it only works at a key level". We checked both halves.
- **How:** `evidence/analyze.py` (definitions, results) and `evidence/robust.py` (other horizons and level windows). The definitions follow Nison's textbook shapes, with fixed thresholds written in the script's header. Candles smaller than half the recent median range are skipped (7,742 candles tested).

## Results (analyze.py)
| Pattern | Promise | Alone | At a 2-day level | Elsewhere |
|---|---|---|---|---|
| Hammer | higher 6 h later | 66/131 (50%) | 21/29 (72%) | 45/102 (44%) |
| Shooting star | lower 6 h later | 56/112 (50%) | 15/27 (56%) | 41/85 (48%) |
| Bullish engulfing | higher 6 h later | 191/388 (49%) | 12/18 (67%) | 179/370 (48%) |
| Bearish engulfing | lower 6 h later | 211/410 (51%) | 11/19 (58%) | 200/391 (51%) |
| All four | — | 524/1,041 (50%) | 59/93 (63%)* | 465/948 (49%) |
| Doji (808) | bigger move than usual over 6 h | 371/808 (46%); median move 0.47% vs 0.54% for all candles | — | — |

Base rate: any readable candle is followed by a higher close 6 h later 49.5% of the time.

\* robust.py counts 58/92 at the same setting because it starts at candle 100 instead of 60. The one key-level hammer it leaves out (11 Dec 2025, 03:00 UTC, candle 99, right) was checked. Both agree on "about 6 in 10". The script quotes neither exact figure aloud; the screen uses analyze.py's 59/93 with "≈ 6/10".

## Robustness (robust.py): at a level vs elsewhere, all four patterns
| Level window | 3 h later | 6 h later | 12 h later | 24 h later |
|---|---|---|---|---|
| 24 h | 56% vs 50% | 58% vs 49% | 51% vs 49% | 55% vs 50% |
| 48 h | 61% vs 50% | 63% vs 49% | 57% vs 48% | 59% vs 50% |
| 96 h | 57% vs 51% | 59% vs 50% | 59% vs 49% | 54% vs 50% |

At a level beats elsewhere in all 12 cells; elsewhere stays at 48–51%. The 48 h / 6 h cell was chosen before the grid was run, and it is also the best cell, so the script says "sekitar enam dari sepuluh", not 63%.

## Claims
| Claim | Type | Source | Date checked |
|---|---|---|---|
| Alone, each of the five is right about half the time | calculation | analyze.py on Binance data | 7 Dec 2026 |
| A doji is followed by a smaller move than usual | calculation | analyze.py | 7 Dec 2026 |
| At a 2-day low/high, about 6 in 10 | calculation | analyze.py, robust.py | 7 Dec 2026 |
| Pattern definitions | textbook | Nison, *Japanese Candlestick Charting Techniques* (1991) | 7 Dec 2026 |

## Limits (said or shown)
- One market (BTC), one timeframe (1h), one year. The patterns could behave differently elsewhere.
- Key-level samples are small: 92 in total.
- "Right" means only the close 6 h later, not a profitable trade after fees and stops.
