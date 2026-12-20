# Research — monte-carlo (checked 20 Dec 2026)

## The fable: Monte Carlo Casino, 18 August 1913
- **What**: on a roulette table at the Monte Carlo Casino the ball fell on black 26 times in a row. Gamblers bet on red (against black), reasoning that the streak had to be "balanced" by red, and lost heavily ("millions of francs").
- **Name**: the gambler's fallacy is "also known as the Monte Carlo fallacy"; "the term Monte Carlo fallacy originates from" this 1913 streak (Wikipedia, Gambler's fallacy, lead).
- **Odds**: a single-zero wheel has 18 red, 18 black, 1 green pocket: P(red) = 18/37 ≈ 48,6% on every spin, whatever came before (fair wheel). 26 of the same colour: 2 × (18/37)^26 ≈ 1 in 68,4 million (Wikipedia). IFLScience's "1 in 67,108,865" is ≈ 2^26, which ignores the zero. **Not used in the script** (not needed).
- **Claim type**: historical anecdote, widely reported (Wikipedia, MacTutor St Andrews "Mathematicians of the day, 18 August", IFLScience citing BBC Future 2015). We found no contemporary 1913 record; older retellings trace it to Darrell Huff & Irving Geis, *How to Take a Chance* (1959) (not seen by us). The script therefore says only what all sources agree on: the year, 26 blacks, more and more bets on red, the red-bettors lost. No loss amount, no "that night", no claim about what the 27th spin showed.

## The concept
- **Gambler's fallacy / Monte Carlo fallacy**: believing that after a run of one outcome the other outcome is "due" in an independent process. Script: "Ngira yang sering keluar, sekarang harus gantian."

## The mirror: our own data test
- **Data**: Binance BTC/USDT daily candles (UTC days), 17 Aug 2017 – 19 Dec 2026, 3.412 complete days (`evidence/fetch.py` → `btcusdt-1d-binance.json`). Red = close < open, green = close > open (no flat days in the set).
- **Streaks**: 35 runs of at least 5 red days (21 of exactly 5, 7 of 6, 5 of 7, 2 of 8). Longest: 8 days, 7–14 Jun 2022 (−29,4%) and 6–13 May 2023.
- **The 6th day**: of the 35 runs that reached 5 days, 21 stopped there, i.e. the 6th day was green (21/35 = 60%). So Bitcoin is not a fair wheel: it has a small short-term tilt. The script says so ("Bitcoin memang bukan roulette").
- **Buying the first green day**: close of the first green day after each run → close 30 days later: lower in 21 of 35 (60%). All days, for comparison: lower after 30 days 46% of the time (1.565/3.382).
- **Robustness** (`evidence/robust.py`, from the first green day, 30 days): runs of 3+ days 95/193 lower (49%), 4+ 45/92 (49%), 5+ 21/35 (60%), 6+ 9/14 (64%), 7+ 4/7 (57%). Never in the buyer's favour versus the 46% base rate; the 5-day case is the one people say ("udah merah lima hari"), not the most extreme.
- **Fresh example**: 22–26 Oct 2026, five red days (84.093,42 → 80.150,56). 27 Oct green (80.150,56 → 80.909,77, +0,9%). Lowest low in the next 30 days: 55.130,00 on 21 Nov 2026, −31,9% from the green day's close (25 days later). Close 30 days after the streak: 60.458,01.
- **Context**: all-time high 126.199,63 USD (6 Oct 2025); last close 47.076,66 USD (19 Dec 2026), −62,7%.
- **Claim types**: all four numbers are our calculations on public market data (reproducible scripts). Past data, no forecast; "Bukan saran investasi" goes in the Instagram caption.

## 5W1H
Who: roulette players in 1913 / Bitcoin dip-buyers now. What: a red streak read as a reason. When: 18 Aug 1913; 2017–2026; Oct–Nov 2026. Where: Monte Carlo Casino, Monaco; Binance BTC/USDT. Why it matters: dip-buys sized on "it's due". How: the wheel's independence vs Bitcoin's small next-day tilt and no month-ahead edge.
