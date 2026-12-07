# Beat sheet — lima-candle

Topic: the five "must-know" candlestick patterns, tested on a year of BTC 1h data.
Viewer payoff: on their own, the five are a coin flip; at a 2-day high/low they are right about 6 in 10 (not a guarantee), so check where a candle appears before acting on its shape.
Narrative question: do the patterns everyone memorises actually work?
Runtime target: 30–45 s (estimate 43 s at 6.8 syll/s; real take pending).
Date checked / source links: 7 Dec 2026, `sources.md`.

Times are estimates until the take is aligned.

| Beat / time | Spoken thought | New info | Stay reason (waiting for → paid at) | Visual noun | Reveal word | Source and qualifier | Main on-screen text |
|---|---|---|---|---|---|---|---|
| 01 · 0–2.6 | Lima candle yang katanya wajib lo hafal. | The list everyone teaches | Do they work? → 6 s | specimen row, numbers 1–5 pop | "Lima" | sketches, no data label | 5 candle wajib hafal? |
| 02 · 2.6–4.5 | Kami uji setahun data Bitcoin: | A real year was tested | The result → 6 s | year line draws, counter 8.760 candle | "setahun" | Binance 1h, "1 jam, Binance" | Diuji: setahun Bitcoin |
| 03 · 4.5–6.6 | sendirian, semuanya lempar koin. | Alone, all five ≈ 50% | Even the hammer? → 7–11 s | coin flips NAIK then TURUN, "≈ 50:50" | "lempar koin" | analyze.py (49–51%; doji 46%) | Sendirian? lempar koin |
| 04 · 6.9–11.3 | Hammer … cuma separuh yang naik. | 66/131 rose 6 h later | The others → 11–18 s | hammer sketch, ↑ arrow, 6 hourly ticks, bar to 50% | "separuh" | analyze.py | 1 Hammer, katanya mau naik |
| 05 · 11.4–14.7 | Shooting star … separuh juga. | 56/112 fell | — | star sketch, ↓ arrow, bar | "separuh" | analyze.py | 2 Shooting star |
| 06 · 14.8–18.9 | Engulfing hijau, engulfing merah: lima puluh, lima puluh. | 191/388 and 211/410 | — | both sketches, pull back, two bars | "lima puluh" | analyze.py | 3 4 Engulfing |
| 07 · 19–24.3 | Doji … justru gerakannya lebih kecil dari biasa. | Median 6 h move 0,47% vs 0,54% | Is anything better than 50%? → 28–34 s | doji sketch, ↕ crossed out, two bars | "lebih kecil" | analyze.py medians | 5 Doji, gerak 6 jam: justru lebih kecil |
| 08 · 24.4–27.8 | Tapi ada satu hal yang ngubah angkanya: tempatnya. | Re-hook: the place | What place? → 28–31 s | pull back over five 50% bars; tilt down to the real chart; pin drops | "tempatnya" | — | Yang ngubah angkanya: tempatnya |
| 09 · 27.9–31.4 | Kalau muncul di titik terendah atau tertinggi dua hari terakhir, | Definition of the key level | How much better? → 32 s | real 1–3 Nov 2026 chart, hammer circled, low and high lines, 2-day bracket | "terendah" | Binance, 1–3 Nov 2026 | Di titik 2 hari |
| 10 · 31.4–36.5 | benarnya jadi sekitar enam dari sepuluh. Lebih baik, tapi bukan jaminan. | 59/93 ≈ 6/10; 4 in 10 still fail | So what do I do? → 37 s | 10-box tally: 6 ticks, 4 crosses | "enam dari sepuluh" | analyze.py; grid 51–63% | ≈6/10, bukan jaminan |
| 11 · 36.7–43 | Jadi jangan cuma hafal bentuknya. Cek dulu dia muncul di mana. Di tengah jalan? Lewatin. | The check: the same shape, two places | — (payoff) | both real hammers circled; "di garis ✓"; middle band; mid hammer crossed "lewatin" | "Lewatin" | window chosen for showing both hammers, outcome of the level one not shown | Bukan cuma bentuk: tempatnya |

## Argument integrity
- **Fact:** the counts and medians from `analyze.py`, on the stated definitions.
- **Conditional:** "≈ 6/10" is one measure (2-day level, 6 h later). Across 12 measure combinations it ranges 51–63%. Small samples (93 at a level), so the narration says "sekitar" and "bukan jaminan".
- **Units:** counts are candles; the doji move is the median absolute 6 h change, in %.
- **Thesis interruption:** "tempatnya" (beat 08) is the one held turn.
- **Ending vs hook:** yes. "Wajib hafal?" → don't memorise the shape alone; check the place.
