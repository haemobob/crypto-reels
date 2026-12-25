# Research — undur-undur

Checked 25 Dec 2026. Sources in `sources.md`.

## Biology (undur-undur, the antlion larva, family Myrmeleontidae)
| # | Fact | Type | Source |
|---|---|---|---|
| B1 | The pit's slope is about the angle at which avalanches most readily start; one step can set off a small slide | fact | S1, S2 |
| B2 | "the steep, loose sand gives way so the ant slides to the bottom, where the antlion grabs it" | fact | S3 |
| B3 | It waits buried at the bottom with only the tips of its jaws showing, drags the prey under and drinks it | fact | S4 |
| B4 | It throws sand at prey that has fallen in | reported by one source only (S2) | **not said in the script**; may be seen as sand moving |
| B5 | Pits are about 2–5 cm wide; the larva grows to about 1,3 cm | fact | S3, S4 |

Not claimed: that no ant ever gets out (no source gives an escape rate). The script tells the story of this ant.

## Leverage
| # | Fact | Type | Source |
|---|---|---|---|
| L1 | A position is liquidated when its margin falls to the maintenance margin; roughly 1 ÷ leverage minus the maintenance rate: about 1,6% at 50×, 9,6% at 10× on a small BTC long at Binance | fact | S5, S6 |
| L2 | "Seratus dibagi leverage" is the simple version. The real limit comes slightly **sooner**, so every count below is on the low side | calculation | L1 |

## Data test (`evidence/leverage.py`, Binance BTC/USDT daily, 17 Aug 2017 – 22 Dec 2026, 3.415 days)
A long opened at 07.00 WIB every day, no stop loss, no added margin, no fees.
| Leverage | Limit | Hit the same day | Hit within 30 days |
|---|---|---|---|
| 2× | −50% | 0% | 1,4% |
| 5× | −20% | 0,3% | 22,3% |
| 10× | −10% | 2,8% | **46,2%** (47,6% with maintenance margin) |
| 20× | −5% | 12,5% | 69,5% |
| 50× | −2% | **42,2%** (1.440 of 3.415; 49,5% with maintenance margin) | 86,5% |

- Of the 1.440 days a 50× long was wiped out, 303 (21%) closed above the entry price.
- 6 Feb 2026 (15-minute candles): 62.909,87 at 07.00; 60.100 inside the first 15 minutes; low 60.000 (−4,6%) before 07.30; back above the entry before 07.45; closed at 70.580,26 (+12,2%) at 07.00 the next day.

- 1-minute candles, 6 Feb 2026: −1,6% reached at 07.05, −2% at 07.08, the low (−4,63%) at 07.19, back above the open at 07.38. On screen: "dalam 20 menit" (the low) and "kurang dari 10 menit" (the 50× limit).

## Limits said or shown
- The price dune draws every real minute of the day, but its time axis is stretched at the start (t^0.45) so the first 40 minutes are visible; the times are written on screen.
- "46%" beside 13 ants of which 6 fall (6/13 = 46,2%).
- "Empat dari sepuluh" and "hampir separuh" are history, not a forecast.
- Isolated margin: what is lost is the margin put into that position ("modal yang lo pasang").
- Spot prices are used; exchanges liquidate on the mark price, which can differ a little.
- The script doesn't call 10× safe: its month-long result follows at once.
