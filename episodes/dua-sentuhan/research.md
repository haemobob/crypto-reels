# Research — dua-sentuhan

## 5W1H
- **What:** the Venus flytrap (Dionaea muscipula) closes only after a second touch of its trigger hairs, so a raindrop or a speck of debris doesn't waste a closure; if what it caught isn't food, it opens again. Mirror: Bitcoin "breakouts" above the 20-day high that close back below on the same day (a fakeout), and the exit rule that mirrors the reopening.
- **Who:** Bitcoin buyers who buy the moment price pokes above a recent high.
- **When:** biology is general (studies 2016–2022); the data window is Binance BTC/USDT daily candles, 17 Aug 2017 – 22 Dec 2026 (pokes from 1 Oct 2017 to 21 Sep 2026, the last fresh poke; there was none from then to 22 Dec).
- **Where:** Binance spot BTC/USDT, daily candles (UTC close = 07.00 WIB).
- **Why it matters:** nearly half of the pokes were raindrops; and even a close above isn't a sure thing.
- **How:** `evidence/analyze.py` (pokes, closes, 7-day outcomes), `evidence/reopen.py` (exit at the first close back below the level). Rules fixed before looking; robustness across lookbacks 10/20/50 and horizons 3/7/14/30.

## Claims
| # | Claim (as spoken) | Type | Evidence |
|---|---|---|---|
| B1 | The flytrap doesn't close on one touch; two touches within ~30 s close it | Fact (biology) | Burri et al. 2020, PLOS Biology: "generally accepted that two touches … within 30 seconds are required"; the same paper shows that a single, strong or slow touch can sometimes produce two signals, so it's the rule, not an absolute |
| B2 | The first touch could be a raindrop; the wait filters false alarms | Fact (stated purpose in coverage) | NOVA/PBS on the trigger hairs: safeguards against debris and intermittent raindrops; Science News: the trap needs to close only when prey is inside |
| B3 | Closing is costly | Fact | Davis et al. 2019, Am. Nat.: traps that closed and reopened close more slowly afterwards; reopening costs much of the leaf's energy (PBS quote); traps fall off after several closures |
| B4 | If it isn't prey, it opens again | Fact | PMC3115172: if the prey escapes or non-nutritive material is captured, the semi-closed trap returns to fully open; further touches (3–5, Böhm et al. 2016, Current Biology) start digestion |
| D1 | Since 2017, Bitcoin poked above its 20-day high 220 times | Calculation | `analyze.py` 20 7: fresh pokes (yesterday was not above its own level), 1 Oct 2017 – 21 Sep 2026 |
| D2 | 99 of them closed back below that day ("hampir separuh", 45,0%) | Calculation | same; 42,3% with a 10-day high, 46,4% with a 50-day high; by year 26% (2020) to 60% (2023) |
| D3 | Of the 121 that closed above, 51 closed back below the level within 3 days ("empat dari sepuluh", 42%) | Calculation | `analyze.py` results + 3-day check |
| D4 | Exit at the first close back below the level: more small losses, worst loss about half | Calculation | `reopen.py` 7: worst −24,0% (hold a week) vs −12,7% (rule); trades ending lower 52 → 71 of 121; average loss −5,89% → −3,55%; mean result +2,81% → +2,69%. At 30 days the rule also gives up upside (+11,9% → +7,1% mean): said as "rugi kecil lebih sering", shown on screen |
| D5 | Example: 28 Aug 2026, 20-day high 81.272,62 dolar, high 81.478,87, close 77.845,87 | Data | Binance daily candle (on screen only) |

## What the data does not say (kept out of the script)
- Waiting for the close does not raise the win rate: buying every poke at the level, 43,6% were lower a week later; buying only confirmed pokes at the close, 43,0%. What the close does is skip the 99 raindrops (bought at the poke, 56,6% of those were lower a week later, median −1,3% that same day). The script says the close filters, not that it wins more.
- Daily candles only; intraday traders' breakouts (1h, 4h) aren't tested.
- A historical test, not a forecast or a strategy recommendation. "Bukan saran investasi." in the caption.
