# Sources — jam-siklus (checked 29 Nov 2026)

Content source (user's choice): a reference reel, 14 Nov 2026, https://www.instagram.com/reel/Dftd0N0oG0l/ (analysed only, kept outside the repo; no credit on screen per the user). Every number re-measured below; several of the reference's figures were off and are corrected here.

Method: tops and bottoms are the daily intraday high and low. 2013–2015 from Bitstamp daily OHLC (`evidence/bitstamp-daily-*.json`), 2014 onward from Yahoo Finance BTC-USD daily (`evidence/yahoo-btc-daily.json`). Calculation script: `evidence/cycles.mjs`; chart data: `evidence/make-data.mjs` → `src/episodes/jam-siklus/data.json`.

| Claim | Value | Note |
|---|---|---|
| Bear markets (top → bottom) | 30 Nov 2013 ($1,163) → 14 Jan 2015: **410 days**; 17 Dec 2017 ($20,089) → 15 Dec 2018 ($3,191): **363**; 10 Nov 2021 ($68,790) → 21 Nov 2022 ($15,599): **376** | Reference said 406 / 364 / 366 (closing prices, and 9 Nov 2022 instead of the 21 Nov 2022 low). Close-to-close for 2013–15 is 406. |
| This cycle | Top 6 Oct 2025 ($126,198) → 29 Nov 2026 = **419 days**; low so far 21 Nov 2026 ($55,150) = day 411 | "now" numbers grow by one per day after 29 Nov 2026 |
| Halving → bottom | 28 Nov 2012 → 14 Jan 2015: 777; 9 Jul 2016 → 15 Dec 2018: 889; 11 May 2020 → 21 Nov 2022: **924**; 20 Apr 2024 → 29 Nov 2026: **953** | Reference said "within 912" (9 Nov 2022) |
| Bottom → bottom | 14 Jan 2015 → 15 Dec 2018: 1,431; 15 Dec 2018 → 21 Nov 2022: **1,437**; 21 Nov 2022 → 29 Nov 2026: **1,469** | Reference said longest 1,431 |
| Four years to the day | 21 Nov 2022 → 21 Nov 2026 = 1,461 days | both are the cycle's lowest intraday price (so far, for 2026) |
| Fear & Greed | 20 on 13 Nov; 10–13 every day 14–29 Nov 2026; below 25 for 17 straight days (13–29 Nov) | alternative.me API, `evidence/fear-greed-alternative-me.json` |
| Two paths in the payoff | dashed A/B lines | ILUSTRASI, not a forecast |

Caveats said or shown: the clocks say "late in the cycle", not that the bottom is in ("Pola, bukan jaminan"); four cycles is a small sample; not investment advice.
