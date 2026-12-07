# Hook Lab — lima-candle

## Opening archetype
- **Archetype:** Asset/Market. The story is a pattern list tested on Bitcoin's own chart.
- **Real-world anchor:** a year of real BTC/USDT 1h candles (Binance), drawn as one long marker chart, with the count of candles tested. On screen from the word "setahun" (~2.5 s).
- **Designed form it turns into:** the five pattern candles as marker drawings with their tallies, then the real chart with a 2-day low line.
- **Asset hierarchy level used:** 3 (real chart data).

## Three hook checks
| # | Context in the first 3 words | Lean by ~3 s | Snapback by ~5 s |
|---|---|---|---|
| A | "Lima candle yang" ✓ | "wajib lo hafal… setahun data Bitcoin" ✓ | "sendirian, semuanya lempar koin" (~4.0 s) ✓ |
| B | "Hammer: enam puluh…" ✓ | 66/131 ✓ | "lempar koin" (~5.5 s) borderline |
| C | "Lima candle ini" ✓ | "nggak cukup buat entry" ✓ | "kecuali muncul di satu tempat" ✓ |
| D | "Dari lima puluh…" ✗ (a number before the topic) | — | — |
| E | "Doji katanya…" ✓ | "tanda gerakan besar" ✓ | "gerakannya malah lebih kecil" ✓ |

D fails check 1, so it was rewritten as C.

## Candidates
Scoring 0–5: **C** consequence · **N** novelty · **S** specificity · **E** evidence · **V** visual.

| # | Entry point | Stay-board row → viewer waits for | Cold open (as spoken) | Frame-0 headline | C | N | S | E | V | Total |
|---|---|---|---|---|---|---|---|---|---|---|
| A | contradiction | 3 belief → contradiction → *why* (and which ones) | "Lima candle yang katanya wajib lo hafal. Kami uji setahun data Bitcoin: sendirian, semuanya lempar koin." | 5 candle wajib hafal? | 4 | 4 | 4 | 5 | 5 | **22** |
| B | evidence | 1 result first → *the steps* | "Hammer: enam puluh enam dari seratus tiga puluh satu naik. Shooting star: separuh turun. Setahun data Bitcoin bilang: lempar koin." | Hammer = 50:50 | 3 | 4 | 5 | 5 | 4 | 21 |
| C | problem | 5 won't work → unless → *how* | "Lima candle ini nggak cukup buat entry… kecuali muncul di satu tempat." | 5 candle ini nggak cukup | 4 | 4 | 3 | 3 | 4 | 18 |
| D | simulation | 2 A → B in C → *how* | "Dari lima puluh persen jadi enam dari sepuluh, tanpa ganti candle." | 50% → 60% | 4 | 5 | 4 | 4 | 3 | (fails check 1) |
| E | question | 3 belief → contradiction → *why* | "Doji katanya tanda gerakan besar. Setelah 808 doji Bitcoin, gerakannya malah lebih kecil." | Doji = gerakan besar? | 3 | 5 | 5 | 5 | 4 | 22 |

## Selected: A
It sets up the whole list (the viewer wants all five) and turns against it within 4 s. The re-hook at ~20 s ("Tapi ada satu hal yang ngubah angkanya: tempatnya") is paid at once by the level line. E ties on score but covers only one candle.

- **Broad alternative:** C ("nggak cukup… kecuali"). No numbers at the top, a plain promise.
- **Niche alternative:** B. It opens on the raw tally for viewers who already trade hammers.
- **A/B variants (0–8 s):**
  - **A (consequence):** the selected line.
  - **B (evidence/scale):** "Delapan ribu tujuh ratus enam puluh candle Bitcoin. Lima pola yang katanya wajib hafal. Hasilnya: lempar koin."

## Truth limits checked
- "Semuanya lempar koin": the four directional patterns score 49–51%; the doji's "bigger move" claim holds 46% of the time, with a smaller median move.
- "Sekitar enam dari sepuluh": 59/93 on the first-chosen measure (2-day level, 6 h later; analyze.py). The 12-combination grid gives 51–63%, median about 58%. It's said with "bukan jaminan".
- "Lewatin" (skip it mid-range): elsewhere the patterns score 48–51%. It's a filter, not a trade recommendation.
