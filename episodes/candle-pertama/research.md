# Research — candle-pertama

## Brief
- The user sent a reference reel (5 Dec 2026), "Never trade the first candle of the day", and asked for it in our whiteboard style.
- The reference is about the stock-market open. Its rule:
  - let the first 15-minute candle close;
  - its high and low are the opening range;
  - wait for a breakout and a retest that holds, then enter;
  - put the stop on the other side of the range.
- Crypto trades 24/7, so "the first candle of the day" needs a real equivalent. We test it on BTC rather than assume it.

## 5W1H
- **What:** BTC's 15-minute candle at the US stock-market open, and the opening-range breakout/retest rule applied to it.
- **Who:** Indonesian crypto traders who trade in the evening. 21:30 WIB is prime time.
- **When:**
  - the NYSE opens 09:30 New York time = 21:30 WIB under US standard time (now, until 14 Mar 2027) and 20:30 WIB under daylight time;
  - data: 1 Dec 2025 – 3 Dec 2026, 254 US trading days.
- **Where:** Binance BTC/USDT, the most liquid BTC spot pair.
- **Why it matters:** the open is BTC's widest 15 minutes of a weekday, so it is the most tempting candle to chase, and its direction is close to a coin flip.
- **How:** one script (`evidence/analyze.py`) over 35,424 real candles.

## Candidate anchors considered
| Anchor | Finding | Used? |
|---|---|---|
| 00:00 UTC daily open (07:00 WIB) | not among the widest slots | No |
| US macro data at 08:30 New York (20:30 WIB in winter) | not in winter's top 6 on average (data days only would be a different study) | No |
| **US cash open 09:30 New York** | **widest slot of the day in both seasons**: 21:30 WIB 2.49× (winter), 20:30 WIB 2.20× (summer) | **Yes** |

## Findings (claim types)
- **Measured fact:** the open's candle averages 2.49× the range of an average weekday 15-minute candle (winter time, 90 days), with 2.58× the volume.
- **Measured fact:** following its direction to the 16:00 close was right on 136 of 254 days (54%).
- **Measured fact (one example, chosen to illustrate, and said so):** 25 Nov 2026. The open candle dumps 1.4%; a short with its stop above the candle is stopped within 30 minutes; the range breaks up at 22:45 WIB, the retest at 23:00 holds, entry 58,645; 60,268 at 04:00 WIB.
- **Historical test (one rule, one market, one year):**
  - opening-range rule: 164 setups; stop 46 (28%), 1:2 target 21 (13%), still open at the close 97;
  - chasing the first candle with the same target: stop 155 of 254 (61%).
- **Interpretation:** the rule cuts how often you are stopped and makes you trade less, but it is not a money machine (≈ +0.1R per setup before fees). Its value is that you stop guessing in the widest 15 minutes and you know your invalidation before you enter.
- **Not claimed:**
  - the reference's "big players flood in with orders" (not measurable here);
  - that the open is uniquely a trap: chasing candles at other hours is stopped even more often;
  - any win rate or profit.

## Event vs publication
- Data to 3 Dec 2026 (the last full session); planned posting December 2026, while 21:30 WIB is the open.
- On screen: "20.30 WIB mulai 14 Maret 2027" so the Reel stays correct after the clock change.
