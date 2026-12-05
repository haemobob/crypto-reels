# QA report — candle-pertama

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PENDING
Visual-quality audit result: PENDING

## Part A — Retention audit (script v2 after the user's 5 Dec feedback; estimated at the usual 1.1× pace, re-measured on the take)

### Script audit
1. **Hook** ✓
   - "Bitcoin jam setengah sepuluh malam: enam dari sepuluh yang ngejar candle pertama, kena stop. Yang sabar nunggu? Tiga." (0–6 s), with frame 0 "BITCOIN JAM 21.30 WIB" over the real 25 Nov chart.
   - A stranger can say: if I chase the 21:30 candle I'll probably be stopped; waiting halves that.
2. **Evidence by 5 s** ✓ The real dated chart, with a stop being hit on it, and the 6/10 → 3/10 tally ("Uji historis setahun, 254 hari").
3. **First payoff by 8–12 s** ✓ The rule, from 6 s: "Tunggu candle-nya tutup. High dan low-nya jadi garis. Entry cuma kalau harga tembus, balik nyentuh garis, dan bertahan. Stop di garis seberang." (6–14 s), drawn on the real candles.
4. **Reason to continue** ✓
   - 6 vs 3 → wait for what? → the rule (6–14 s);
   - → why does that candle fool people? → "Soalnya jam segitu bursa Amerika buka … arahnya lempar koin" (14–21 s);
   - → so what is it good for? → the payoff (21–29 s).
5. **Concrete nouns** ✓ A clock time, one candle, two marker lines, a coin, a stop line, a tally of ten. The jargon (candle, stop, entry, high/low) is the audience's own and is drawn when said.
6. **Cut test** ✓
   - Cut in v2: the narrated example, the "$60,000 by 04:00" result, the 2.5× figure and the 1-in-8 line (now on screen), plus "Cek jujur" (the honesty is in the hook's numbers and the payoff's qualifier).
   - Nothing repeats; no bridges.
7. **Promise/payoff** ✓ The hook promises the patient trader's way; the rule pays it at 6–14 s, and the ending names the model: "Candle pertama itu garis, bukan sinyal."
8. **Truth test** ✓
   - 6/10 and 3/10 are real one-year test results (155/254 and 46/164, sources.md), labelled "Uji historis" on screen.
   - "Bukan jaminan cuan" is spoken, with "Target 1:2 tetap cuma kena 1 dari 8" on screen beside it, so "3 of 10 stopped" can't read as "7 of 10 win".
   - The clock note carries the summer shift (20:30 WIB from 14 Mar 2027).
9. **Silent test** (planned) ✓
   - 0–6 s muted: the headline, the stop line hit, 6/10 → 3/10.
   - The rule muted: lines, highlighter band, breakout arrow, retest circle, ENTRY, STOP.
10. **Share reason** ✓ The friend who FOMOs into the 21:30 pump or dump every night.

### Hook checks (2 Dec 2026 rule)
- **Context:** "Bitcoin jam setengah…": the topic noun is the first word, the same as the frame-0 headline and the chart ✓.
- **Lean by ~3 s:** "enam dari sepuluh" (~2.5 s), the viewer's own stop ✓.
- **Snapback by ~5 s:** "Yang sabar nunggu? Tiga." (~5 s) ✓.

### Viewer-value gate
- [x] Understandable within three seconds.
- [x] A reason to care: the viewer's own stop, at the hour they trade.
- [x] An early payoff: the full rule by 14 s.
- [x] Each section adds new information: result → rule → why → model.
- [x] The mechanism is shown on a real chart.
- [x] No sentence can be removed without losing understanding.
- [x] Worth remembering: a time, a four-step rule, an honest expectation.
- [x] Delivers the promise; no follow/save/share request.

### Retention ladder (estimated, 75 words ≈ 29 s)
| Time | Reward |
|---|---|
| 0.1 s | chasing the 21:30 candle: stopped 6 in 10 |
| 5.0 s | waiting: 3 in 10 |
| 6.0 s | the rule, step 1 and 2: wait for the close, mark high and low |
| 9.0 s | step 3 and 4: breakout, retest, hold, entry; stop on the far line |
| 14.5 s | why: it's the US open, the widest 15 minutes of the day |
| 18.5 s | its direction is a coin flip |
| 21.5 s | the model: a line, not a signal; no profit promise; know where you're wrong |

### Rejection gates
All NO: the consequence is supported, the first frame has a subject and a stake, the opening is a real chart rather than a logo or 3D, there is a return by 12 s, no padding, the story is causal, and the ending answers the opening.

## Part B — Visual-quality audit
(after build)
