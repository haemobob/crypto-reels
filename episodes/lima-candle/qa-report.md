# QA report — lima-candle

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention audit

### Script audit (Gate 1 draft, 7 Dec 2026; times estimated at 6.8 syllables/s, to be re-measured on the take)
1. **Hook** ✓ "Lima candle yang katanya wajib lo hafal" (0–1.7 s). Frame 0: "5 candle wajib hafal?" over the five shapes. A stranger can say: the famous patterns are being put to the test.
2. **Evidence by 5 s** ✓ "Kami uji setahun data Bitcoin" (~2–4 s), with the real BTC 1h year on screen and the 8.760 count.
3. **First payoff by 8–12 s** ✓ "sendirian, semuanya lempar koin" (~4.3–6 s), then "Hammer… cuma separuh yang naik" (~6.4–10 s) with 66/131.
4. **Reason to continue** ✓
   - all five? → one number per candle (6–22 s);
   - "Tapi ada satu hal yang ngubah angkanya: tempatnya" (~22.5 s) is a re-hook, paid at ~26–30 s ("enam dari sepuluh");
   - then "is that sure?" ("bukan jaminan");
   - then "so what do I do?" (the check, ~34–39 s).
5. **Concrete nouns** ✓ candles (drawn), a coin, a tally, a line on a real chart. "Titik terendah dua hari" is said plainly.
6. **Cut test** ✓ 98 words, one candle per line. Cut: pattern explanations (the shapes are drawn instead), the reference's "save this video" CTA.
7. **Promise/payoff** ✓ The opening says "wajib lo hafal"; the payoff answers "jangan cuma hafal bentuknya, cek dulu dia muncul di mana".
8. **Truth test** ✓
   - every number is from `evidence/analyze.py`;
   - "lempar koin" means 49–51% (doji 46%, with a smaller median move);
   - "sekitar enam dari sepuluh" with "bukan jaminan" (grid 51–63%);
   - no claim of profit; "right" is defined on screen as the close 6 h later.
9. **Silent test** ✓ (re-checked on the render, below).
10. **Share reason** ✓ The friend who sends candle cheat sheets, or who just bought a hammer in the middle of a range.

### Hook checks (2 Dec 2026 rule)
- **Context:** "Lima candle": the topic noun is in the first two words, as on frame 0 ✓.
- **Lean by ~3 s:** "wajib lo hafal… setahun data Bitcoin" ✓.
- **Snapback by ~5 s:** "sendirian, semuanya lempar koin" at ~4.3 s ✓.

### Viewer-value gate
- [x] Understandable within three seconds.
- [x] A reason to care.
- [x] An early payoff (~5 s).
- [x] Each section adds new information.
- [x] The mechanism (place vs shape) is shown with data.
- [x] No removable sentence.
- [x] Worth remembering: a one-question check.
- [x] Delivers the promise; no follow/save/share request.

### Rejection gates
All NO at script stage.

### Built piece, real timing (Zephlyn take, 1.1×, 39.49 s; `captions.json`)
- **First frame:** "5 candle wajib hafal?" with specimens 1 and 2 large; "Lima candle" spoken from 0.08 s ✓.
- **Evidence:** "setahun data Bitcoin" at 3.16–3.82 s; the year chart counts to "8.760 candle", "1 jam, Binance" ✓.
- **Snapback / first answer:** "sendirian, semuanya lempar koin" at 4.50–6.22 s; the coin lands NAIK, then TURUN, "≈ 50:50" ✓.
- **Ladder:** hammer 66/131 (10.6 s), star 56/112 (13.7 s), engulfing 191/388 and 211/410 (16.7–17.8 s), doji 0,47% vs 0,54% (21.3–22.6 s): one result every 3–4 s ✓.
- **Re-hook:** "Tapi ada satu hal yang ngubah angkanya: tempatnya" at 23.3–25.7 s, paid at 30.7–31.2 s ("enam dari sepuluh", tally ≈6/10) ✓.
- **Caveat at the claim:** "Lebih baik, tapi bukan jaminan" at 32.0–33.4 s, with four crosses and "bukan jaminan" on screen ✓.
- **Payoff:** 34.2–39.4 s, "Cek dulu dia muncul di mana. Di tengah jalan? Lewatin." on the same real chart; the final frame answers the opening ("wajib hafal?" → "Bukan cuma bentuk: tempatnya") ✓.
- **Silent test:** titles carry the idea per beat (each candle's claim, "Yang ngubah angkanya: tempatnya", "Di titik 2 hari", "Bukan cuma bentuk: tempatnya"); result bars, tally and the X on the mid-range hammer read without sound ✓.
- **Words heard:** 95/98 aligned. Whisper wrote "lu", "ngebahangkanya", "kritik", "mewatin": alignment mishearings of "lo", "ngubah angkanya", "tertinggi", "lewatin"; the take reads the script word for word on listening to the segments.

## Part B — Visual-quality audit

### Technical
- ffprobe: 1080×1920, 30 fps, H.264 + AAC, **42.2 s** (39.49 s narration + 0.6 s tail + 2 s outro), inside the 30–45 s window.
- Loudness: −14.2 LUFS integrated, LRA 2.0 LU, peak −1.4 dBFS. `validate` passed inside `npm run render`.

### Pace (`npm run pace`, render, outro excluded)
- Still time **9.3%** · longest still 0 s · no still stretch over 1.5 s · first change 0.03 s.
- Events: 47.9/min · median gap 1 s · max gap 2.9 s.

### Frames checked
- **Estimated timing:** the Gate 2 frames and a 2-fps sheet of the silent draft.
- **Real timing:** a frame sheet at every cue and key word (hook, kami, bitcoin, sendirian, koin, each candle's claim/fill/count, gerakannya, lebih, Tapi, tempatnya, level, terendah, tertinggi, dua, enam, sepuluh, bukan, jaminan, bentuknya, mana, tengah, lewatin, end).
- **The encoded MP4:** two 2-fps contact sheets (`output/lima-candle-review/sheet-a.jpg`, `sheet-b.jpg`), frame 0 and 39.4 s at full resolution (`ends.jpg`).

### Layout and opening
- **No text over graphics:** titles in y 300–520; specimens, year chart, coin and level chart in the visual band; CaptionBox at 1450. The tally sits below the chart, never on it.
- **Marker notes** are in-world labels beside the graphic ("6 jam", "50%", counts, "terendah", "tertinggi", "2 hari", "di garis", "lewatin").
- **Titles** clear before the next one arrives (each `to` ends 8 frames before the next cue).
- **Opening:** statement + the five shapes at frame 0 → the real year of BTC 1h closes by 3.2 s → the designed specimen system → the real 2-day chart for the mechanism.
- **Asset level:** 3 (real market data), the subject itself.

### Real assets and labels
- Year chart: Binance BTCUSDT 1h, labelled "1 jam, Binance"; level chart: "Binance, 1–3 Nov 2026" (built-in marker note). Method and window in `sources.md`.
- No simulated data on screen; the coin is a metaphor for a 50:50 result, not a trade.
- No footnote lines or dot-separated labels (5 Dec 2026 rule).
- Logo: the official logo on a dark plate, top left, from frame 0.

### Seams (4 kinds)
- pull-back/push (overview → year → coin; tilt down to the chart);
- whip along the specimen row (one per candle);
- reframe within the same sheet (pair pull-back for engulfing, the level push, the tally reveal);
- carry (the same chart returns for the payoff with new marks).

No hard cuts and no crossfade of two layouts in one spot (`transition-map.md`).

### Sound
- **Score:** original synthesized (`scripts/score-lima-candle.ts`), ducked under the voice: curious A minor for the hook; a ~107 BPM pluck pulse with one chord per candle; the pulse stops on "Tapi" for a Dsus4 suspension; D major from "tempatnya"; open D major for the payoff, cut after "Lewatin."
- **Effects:** one on every visual event (audio-map.md). Narration leads.

### Motion
**Watched in a full render: NOT REVIEWED.** Checked only from stills, MP4 frame sheets and pace data. Whips and the tilt show strong motion blur by design at their midpoints; every word's key frame is sharp.

## Scores (1–5)
| Hook | First 12 s | Real-world opening | Educational payoff | Reward ladder | Understanding | Hierarchy | Camera | Transitions | Rhythm | Brand | Factual accuracy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5 | 5 | 4 | 5 | 5 | 5 | 4 | 4 | 4 | 4 | 4 | 5 |

## Known limitations
- The voice's median F0 measures 139 Hz over the whole take (Zephlyn reference 126–130 Hz); neutral sections sit in range, so the rise is most likely the v3 tone tags. The user should confirm it sounds like the usual voice.
- Motion not watched in playback (see above).
