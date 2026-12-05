# Sources — candle-pertama (checked 5 Dec 2026)

Topic and rule taken from a reference reel the user shared on 5 Dec 2026 (https://www.instagram.com/reels/Dfx_g74IOVI/, "Never trade the first candle of the day"). It was analysed only and kept outside the repo. Our adaptation (BTC at the US open, 21:30 WIB), data check, example, script and visuals are our own. Not used from the reference: its idealised chart, its "−$100 / +$290" P&L boxes, its "save this video" request and its design.

## Data
- BTC/USDT 15-minute candles, Binance public market data (data-api.binance.vision `/api/v3/klines`), 1 Dec 2025 00:00 → 4 Dec 2026 23:45 UTC, 35,424 candles: `evidence/btcusdt-15m-binance.json` (rows: open time ms UTC, open, high, low, close, base volume). Fetched 5 Dec 2026.
- Every number in the script comes from `evidence/analyze.py` (`python3 analyze.py`).

## Market hours
- NYSE core session 09:30–16:00 New York time: [NYSE Holidays & Trading Hours](https://www.nyse.com/trade/hours-calendars).
- NYSE full-day holidays skipped: 25 Dec 2025, and in 2026: 1 Jan, 19 Jan, 16 Feb, 3 Apr (Good Friday), 25 May, 19 Jun, 3 Jul, 7 Sep, 26 Nov. Sources: [NYSE Group 2026–2028 holiday calendar (ICE release)](https://ir.theice.com/press/news-details/2025/NYSE-Group-Announces-2026-2027-and-2028-Holiday-and-Early-Closings-Calendar/default.aspx), [Kiplinger, Stock Market Holidays in 2026](https://www.kiplinger.com/investing/stock-market-holidays). Early-close days (27 Nov 2026) open normally and are kept.
- US daylight time 2026: 8 Mar → 1 Nov (second Sunday of March to first Sunday of November). The open is 13:30 UTC = **20:30 WIB** in daylight time and 14:30 UTC = **21:30 WIB** in standard time (now, until 14 Mar 2027: [time.is, DST 2027](https://time.is/DST_2027), [timeanddate.com, DST 2027](https://www.timeanddate.com/time/dst/2027a.html)).

## Claims
| # | Claim (script) | Value | Basis |
|---|---|---|---|
| 1 | "lima belas menit paling liar sehari" | the 21:30 WIB slot has the widest average 15-minute range of all 96 slots: 1.040% vs 0.418% average = **2.49×** (medians: 2.98×); volume 2.58× | US trading days in US standard time (1 Dec 2025 – 6 Mar 2026 and 2 Nov – 3 Dec 2026), 90 days. Under daylight time the top slot is 20:30 WIB (2.20×), which is the same open. On screen: "rata-rata" on the dashed line and "90 hari bursa, Binance" handwritten under the bars. |
| 2 | "arahnya lempar koin" (on screen: 136 dari 254 hari) | **136 of 254** trading days (54%) | Direction of the first 15-minute candle after the open (close vs open) compared with the move from its close to the 16:00 New York close. |
| 3 | Example, 25 Nov 2026 (Wed, a normal session) | 21:30 WIB candle: O 58,185 · H 58,296 · L 57,363 · C 57,387 (−1.4%), volume 900 BTC (the 21:00 and 21:15 candles: 282 and 166) | Real candles, evidence file. |
| 3a | The hook's picture: a short at the candle's close, stop above it, hit (on screen, unspoken) | the 22:00 WIB candle reaches 58,725 > 58,296 (between 22:00 and 22:15, i.e. 15–30 min after a short at the 21:45 close) | The trader and the stop are an illustration of the common rule "stop beyond the candle" (labelled "ilustrasi" in marker beside the SHORT note); the chart itself is labelled "Binance, 25 Nov 2026" in marker under its time axis. |
| 3b | Range | high 58,296, low 57,363 | The first candle. |
| 3c | Breakout, retest, entry | the 22:45 candle closes 58,344 (> 58,296); the 23:00 candle dips to 58,278 (≤ 58,296) and closes 58,645 → entry 58,645 at 23:15 WIB; stop at 57,363 | Rule as coded in `analyze.py`. |
| 3d | 04:00 WIB on the chart (on screen, unspoken) | 26 Nov 04:00 WIB (the 16:00 New York close) = close of the 03:45 candle: **60,268** | Real candle. No P&L shown. |
| 4 | "Yang sabar nunggu? Tiga." | **46 of 164** setups (28%) | The same rule over all 254 days; stop at the far side of the range; target 1:2; positions still open at the 16:00 New York close are counted as neither. |
| 5 | "enam dari sepuluh yang ngejar candle pertama, kena stop" | **155 of 254** (61%) | Entry at the first candle's close in its direction, stop at its far end, target 1:2, exit at the close. |
| 6 | On screen at the payoff: "Target 1:2 tetap cuma kena 1 dari 8" (qualifier for "Bukan jaminan cuan") | **21 of 164** (13%) | As 4; the other 97 were still open at the close. |

## Limits (said or shown)
- One market (BTC/USDT, Binance), one year, 15-minute candles; fees and slippage ignored. A historical test, not a promise ("Uji historis setahun: 254 hari bursa AS" on the tally and "Bukan jaminan cuan" at the payoff; "Bukan saran investasi" and the test method (entry, stop, 1:2 target, exit at the US close) in the Instagram caption). No footnote-style source lines on screen (user, 5 Dec 2026): sources are short marker notes on the chart.
- The opening-range rule shows no money edge here: the average result is about +0.1R per setup before fees, and fees of ~0.1% a round trip on a ~0.9% median risk take most of it. The script says "Bukan jaminan cuan", and the 1-in-8 target rate is on screen beside it.
- Chasing any 15-minute candle with its own far end as the stop is stopped even more often (80–90% at other hours), so the script does not claim the open is uniquely a trap: only that it is the widest candle and that its direction is about a coin flip.
- Inside one 15-minute candle the order of high and low is unknown; the test checks the stop before the target in the same candle (conservative).
