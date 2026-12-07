# Sources — lima-candle (checked 7 Dec 2026)

Reference Reel supplied by the user on 7 Dec 2026 (https://www.instagram.com/reels/DfnxjLkoLLj/, an English "5 candles you must know" listicle). It was analysed only and kept outside the repo (scratchpad).
- **Kept:** the list of five patterns and its closing idea (a candle only works at a key level).
- **Not used:** its wording, visuals, music or the save/comment CTA.
- **Ours:** the data test, script and visuals. Its claims "price is about to go up / drop" and "a big move is coming" were tested, and the film says what the data showed.

| # | Claim or asset | Source | Published | Checked | Basis |
|---|---|---|---|---|---|
| 1 | BTC/USDT 1h candles, 7 Dec 2025 – 6 Dec 2026 (8,760) | Binance public market data (data-api.binance.vision `/api/v3/klines`, 1h) → `evidence/btcusdt-1h-binance.json` via `evidence/fetch.py` | — | 7 Dec 2026 | public market data |
| 2 | Pattern results, alone and at a 2-day level; the doji move | `evidence/analyze.py` → `evidence/results.json` | — | 7 Dec 2026 | calculation |
| 3 | Robustness grid (3/6/12/24 h, 24/48/96 h levels) | `evidence/robust.py` | — | 7 Dec 2026 | calculation |
| 4 | Year line (every 4th hourly close) and the real chart of 1–3 Nov 2026 (49 hourly candles, WIB), its 2-day high 78.878,01 and low 76.850,00, the hammer at 03 Nov 02.00 WIB (index 7939) and the hammer mid-range at 02 Nov 05.00 WIB (index 7918) | #1 via `evidence/chart-data.py` → `src/episodes/lima-candle/data.json` | — | 7 Dec 2026 | public market data |
| 5 | Pattern shapes (hammer, shooting star, doji, engulfing) | Steve Nison, *Japanese Candlestick Charting Techniques* (1991); thresholds fixed in `analyze.py` | 1991 | 7 Dec 2026 | textbook definition |

## Choice of the example window
The window was picked because it shows the same shape twice in one picture: one hammer in the middle of the range and one at the 2-day low (found with a scan over all at-level hammers). Both rose 6 h later, so it doesn't stage a winner against a loser. The chart ends at the level hammer, so its outcome isn't shown. The odds come from the tally (59/93), not from the example.

## On screen (planned)
- The chart is the real BTC/USDT 1h data, drawn as marker candles with identical values, labelled "Binance, 1 jam" beside its axis.
- Tallies "66/131", "56/112", "191/388", "211/410", "371/808" and "59/93 ≈ 6/10" come from #2.
- The real chart in the second half is labelled "Binance, 1–3 Nov 2026" under its axis; the year line "1 jam, Binance".
- Pattern sketches in the list are drawings of the shapes, not real candles, so they carry no data label.
- "Bukan saran investasi" and the data window go in the Instagram caption.
