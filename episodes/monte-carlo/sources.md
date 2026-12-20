# Sources — monte-carlo (checked 20 Dec 2026)

| # | Claim or asset | Source | Published | Checked | Basis |
|---|---|---|---|---|---|
| S1 | 18 Aug 1913, black 26 times in a row at the Monte Carlo Casino; gamblers lost betting against black ("millions of francs"); "Monte Carlo fallacy" as another name for the gambler's fallacy, named after it | [Wikipedia, Gambler's fallacy](https://en.wikipedia.org/wiki/Gambler%27s_fallacy) | — | 20 Dec 2026 | encyclopedia, secondary |
| S2 | "On this day in 1913, at the Monte Carlo casino, black came up 26 times in a row… people betting that the long overdue red had to show up" | [MacTutor, Mathematicians of the day, 18 August](https://mathshistory.st-andrews.ac.uk/OfTheDay/oftheday-08-18/) | — | 20 Dec 2026 | University of St Andrews history of mathematics, secondary |
| S3 | "patrons began to bet heavily on red" (cites BBC Future, 2015) | [IFLScience, J. Felton](https://www.iflscience.com/at-the-monte-carlo-casino-on-august-18-1913-patrons-witnessed-a-1-in-67-million-event-and-lost-millions-in-the-process-84063) | 10 Jul 2026 | 20 Dec 2026 | press, secondary |
| S4 | Single-zero wheel: 18 red, 18 black, 1 zero → 18/37 per spin | standard European roulette layout (S1) | — | 20 Dec 2026 | definition |
| S5 | BTC/USDT daily candles, 17 Aug 2017 – 19 Dec 2026 (3.412) | Binance public market data (data-api.binance.vision `/api/v3/klines`, 1d) → `evidence/btcusdt-1d-binance.json` via `evidence/fetch.py` | — | 20 Dec 2026 | public market data |
| S6 | 35 runs of 5+ red days; 6th day green 21/35; first green day → lower 30 days later 21/35; base rate 46% | `evidence/analyze.py`, `evidence/after.py`, `evidence/robust.py` → `results.json`, `after.json` | — | 20 Dec 2026 | our calculation on S5 |
| S7 | 22–26 Oct 2026 streak, 27 Oct green (80.909,77), low 55.130,00 on 21 Nov 2026 (−31,9%) | S5 via `after.py` | — | 20 Dec 2026 | our calculation on S5 |

## Notes
- The 1913 story has no contemporary record that we found; all three sources are later retellings (research.md). The script keeps to the points they share and adds no amount or time of day.
- On screen (planned, built into the picture, no footnote lines): "Monte Carlo, 1913" on the scene; "Binance, harian" on the tally board's axis; "Okt–Nov 2026" on the real chart, drawn as marker candles with identical values. The 1913 table is a drawing, not a reconstruction of the real table.
- "Bukan saran investasi" and the data window go in the Instagram caption.
