# QA report — candle-pertama

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PENDING
Visual-quality audit result: PENDING

## Part A — Retention audit (script, estimated timing at the usual 1.1× pace; re-measured on the take)

### Script audit
1. **Hook** ✓
   - "Bitcoin jam setengah sepuluh malam: lima belas menit paling liar dalam sehari." (0–4.4 s), with frame 0 "BITCOIN JAM 21.30 WIB" over the real day ruler.
   - A stranger can say: the 21:30 candle is the wildest, and I'm about to learn whether to trade it.
2. **Evidence by 5 s** ✓ The real day ruler with the 21:30 bar at 2.5× (~3 s) and its source line (Binance, US trading days, Dec 2025 – Dec 2026).
3. **First payoff by 8–12 s** ✓
   - "Itu jam bursa Amerika buka." (~6 s): why that time.
   - "bener cuma separuh hari" (~11 s): 136 of 254 days.
4. **Reason to continue** ✓
   - coin flip → what happens to people who chase it? → the 25 Nov example ("kena", ~18 s);
   - → so what instead? → the rule (19–29 s), the re-hook "Jadi jangan tebak";
   - → did it work? → "di atas enam puluh ribu" (~30 s);
   - → is that always so? → "Cek jujur" (~33 s), the re-hook paid at once;
   - → the limit (40 s) → the payoff (45 s).
5. **Concrete nouns** ✓ A clock time, one fat candle, two marker lines, a coin, a stop, ticks and crosses on a tally. Jargon kept to words this audience uses (candle, short, stop, entry, high/low, 1:2), each drawn on screen when said.
6. **Cut test** ✓
   - The 2.5× figure is on screen only, not spoken.
   - The reference's "big players flood in" is cut (not measurable).
   - No "jadi gini" or "tunggu dulu" bridges.
7. **Promise/payoff** ✓
   - The opening asks what to do with the wildest, coin-flip candle.
   - The ending answers: "Jadi candle pertama itu bukan sinyal. Itu garis. Biarin harga milih arah, dan lo udah tahu di mana lo salah."
   - The spine object, the 21:30 candle, returns as the line.
8. **Truth test** ✓
   - Every number is in `evidence/analyze.py` over real Binance candles (sources.md).
   - The example is introduced as "Contoh" and followed by the year-long "Cek jujur", so it is not passed off as typical.
   - "bukan mesin cuan" and the 1-in-8 target rate stop the rule reading as a profit promise.
   - "Uji historis, bukan jaminan" sits on the tally; the summer-time shift (20:30 WIB from 14 Mar 2027) is on the clock note.
9. **Silent test** (planned) ✓
   - 0–3 s muted: "BITCOIN JAM 21.30 WIB" plus the spike on the day ruler.
   - The rule muted: the two marker lines, the breakout arrow, the "tes" circle, "ENTRY" and "STOP" carry it.
10. **Share reason** ✓ The friend who FOMOs into the 21:30 pump or dump every night.

### Hook checks (2 Dec 2026 rule)
- **Context:** "Bitcoin jam setengah…": the topic noun is the first word, the same as the frame-0 headline and the chart ✓.
- **Lean by ~3 s:** "paling liar dalam sehari", landing with the spike ✓.
- **Snapback by ~5 s:** "Tapi arahnya? Lempar koin." (~4.4 s) ✓.

### Viewer-value gate
- [x] Understandable within three seconds.
- [x] A reason to care: the candle Indonesian traders see every evening.
- [x] An early payoff: the US open and the 54% by ~11 s.
- [x] Each section adds new information: why → trap → rule → result → honest rates → limit → model.
- [x] The mechanism is shown on a real chart, not described.
- [x] No sentence can be removed without losing understanding.
- [x] Worth remembering: a time, a four-step rule, and an honest expectation.
- [x] Delivers the promise; no follow/save/share request.

### Retention ladder (estimated)
| Time | Reward |
|---|---|
| 0.1 s | 21:30 WIB is BTC's widest 15 minutes (2.5×, on screen) |
| 4.4 s | its direction is a coin flip |
| 6.0 s | it's the US stock open |
| 9.5 s | right only 136 of 254 days |
| 12.0 s | real example: the 25 Nov dump |
| 17.5 s | the short with a stop above the candle is stopped in 30 min |
| 19.2 s | rule part 1: wait for the close, mark high and low |
| 23.8 s | rule part 2: breakout, retest, hold, entry, stop on the far line |
| 29.1 s | the example: above $60,000 by 04:00 WIB |
| 33.0 s | a year: stopped 3 in 10 vs 6 in 10 chasing |
| 39.8 s | but the 1:2 target hits only 1 in 8 |
| 45.1 s | the model: a line, not a signal; know where you're wrong |

The longest gap is ~6 s (12.0 → 17.5 s, the example building to "kena"), so nothing goes over the 5–10 s rhythm.

### Rejection gates
All NO: the consequence is supported, the first frame has a subject and a stake, the opening is real data rather than a logo or 3D, there is a return by 12 s, no padding, the story is causal, and the ending answers the opening.

## Part B — Visual-quality audit
(after build)
