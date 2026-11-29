# Sources — wick-trap (checked 29 Nov 2026)

Format inspired by a reference reel the user shared (https://www.instagram.com/reels/DeqGOi9x8SF/, analysed only, kept outside the repo). Our metaphor (a fishing hook, "pancingan"), visuals, data check and script are our own; the reference's mousetrap, idealised chart and A/B comment request are not used.

## Data
- BTC/USDT 1-hour candles, Binance public market data (data-api.binance.vision), 15 Jun 2026 22:00 → 29 Nov 2026 13:00 UTC, 4,000 candles: `evidence/btcusdt-1h-binance.json`. Times are UTC.
- Scan: `evidence/find-setups.mjs` (`WIN=<hours> node find-setups.mjs`).

## The example (29 Jun 2026, UTC)
| Point | Candle | Value |
|---|---|---|
| Swing high (highest of ±5 candles) | 29 Jun 06:00 | high 60,346 |
| Stops "above it" (illustrative level for the crowd) | — | drawn at ≈ 60,420 (ILUSTRASI: stop placement is not public data) |
| Sweep candle | 29 Jun 12:00 | high 60,781, close 59,949 (back below the swing high) |
| Swing low before the sweep | 29 Jun 08:00 | low 59,745 |
| Close below the swing low (structure shift) | 29 Jun 13:00 | close 59,580 |
| Half the wick (zone bottom / entry) | — | 59,956 + (60,781 − 59,956) / 2 = 60,368 |
| Back into the zone | 29 Jun 17:00 | high 60,684 (≥ 60,368, < 60,781: stop not hit) |
| Target (swing low) reached | 30 Jun 00:00 | low 59,700 (≤ 59,745) |

## Honest check (Jun–Nov 2026, 1h)
Setup = first candle above a 5-candle swing high that closes back below it with an upper wick > 1.2× its body and > 0.3% of price, then a close below the lowest low between the swing high and the sweep within 12 candles.
| Window after the shift | Setups that had not come back to the half-wick zone |
|---|---|
| 12 h | 7 of 10 |
| 24 h | **6 of 10** (on screen: "6× NGGAK BALIK DALAM 24 JAM") |
| 48 h | 4 of 10 |
| 72 h | 4 of 10 |
| 10 days | 2 of 10 |
- The take says "Enam kali, harga nggak pernah balik ke zona." That is only true within 24 hours; the user was asked to re-record the line as "Enam kali, dalam sehari harga nggak balik ke zona." The on-screen label carries the 24-hour qualifier meanwhile.
- No win rate is claimed: two of the entries reach the zone and the target inside the same hour, so their order needs 5-minute data.
- Ten setups is a small sample; one timeframe, one market, one period. Not investment advice.
