# QA report — candle-pertama

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention audit (measured on the voice take, 1.1×, 30.04 s)

### Script audit
1. **Hook** ✓
   - "Bitcoin jam setengah sepuluh malam: enam dari sepuluh yang ngejar candle pertama, kena stop. Yang sabar nunggu? Tiga." (0.04–7.6 s).
   - Frame 0 shows "Bitcoin jam 21.30 WIB" over the real 25 Nov chart.
   - A stranger can say: if I chase the 21.30 candle I'll probably be stopped; waiting halves that.
2. **Evidence by 5 s** ✓
   - The real dated chart from frame 0 ("Binance, 25 Nov 2026").
   - The stop is hit on it at 5.23 s; the 6/10 tally lands at 6.4 s ("Uji historis setahun: 254 hari bursa AS").
3. **First payoff by 8–12 s** ✓
   - The rule from 8.14 s: "Tunggu candle-nya tutup" (9.0), "jadi garis" (10.7), "Entry … tembus" (11.3–12.6).
   - Drawn on the real candles.
4. **Reason to continue** ✓
   - 6 vs 3 → wait for what? → the rule (8.1–16.4 s);
   - → why does that candle fool people? → "Soalnya jam segitu bursa Amerika buka … lempar koin" (16.7–23.6 s);
   - → so what is it good for? → the payoff (23.8–30.0 s).
5. **Concrete nouns** ✓ A clock time, one candle, two marker lines, a coin, a stop line, a tally of ten. The jargon (candle, stop, entry, high/low) is the audience's own and is drawn as it is said.
6. **Cut test** ✓ Nothing repeats; no bridges; 75 words.
7. **Promise/payoff** ✓
   - The hook promises the patient trader's way, and the rule pays it from 8.1 s.
   - The ending names the model: "Candle pertama itu garis, bukan sinyal."
   - The final frame is the same real chart with the STOP circled.
8. **Truth test** ✓
   - 6/10 and 3/10 are real one-year test results (155/254 and 46/164, sources.md), labelled "Uji historis setahun" on screen.
   - The hook's SHORT is marked "ilustrasi".
   - "Bukan jaminan cuan" is spoken, with "target 1:2 cuma kena 1 dari 8" on screen beside it.
   - The clock note carries the summer shift (20.30 WIB from 14 Mar 2027).
   - "Bukan saran investasi" and the method go in the Instagram caption.
9. **Silent test** ✓ (checked on stills with the captions covered)
   - 0–8 s muted: the headline, the SHORT and stop line hit, 6/10 → 3/10.
   - The rule muted: lines, band, arrow, retest circle, ENTRY, STOP, and the checklist card.
   - The ruler muted: the 21.30 bar towers over the day ("2,5× rata-rata").
10. **Share reason** ✓ The friend who FOMOs into the 21.30 pump or dump every night.

### Hook checks (2 Dec 2026 rule)
- **Context:** "Bitcoin jam setengah…": the topic noun is the first word, the same as the frame-0 headline and the chart ✓.
- **Lean by ~3 s:** "enam dari sepuluh" at 2.43 s, the viewer's own stop ✓.
- **Snapback by ~5 s:** "Yang sabar nunggu?" at **6.00 s**, about 1 s later than the ~5 s target.
  - "kena stop" (4.70–5.6 s) lands the consequence first, and the take gives it a beat.
  - Borderline, recorded rather than hidden; trimming the pause would cut the beat the voice notes asked for.

### Viewer-value gate
- [x] Understandable within three seconds.
- [x] A reason to care: the viewer's own stop, at the hour they trade.
- [x] An early payoff: the rule from 8.1 s, complete by 16.4 s.
- [x] Each section adds new information: result → rule → why → model.
- [x] The mechanism is shown on a real chart.
- [x] No sentence can be removed without losing understanding.
- [x] Worth remembering: a time, a four-step rule, an honest expectation.
- [x] Delivers the promise; no follow/save/share request.

### Retention ladder (measured)
| Time | Reward |
|---|---|
| 0.04 s | Bitcoin at 21.30 WIB, a real chart |
| 2.4–5.2 s | chasing that candle: stopped 6 in 10 (the stop is hit on screen) |
| 7.2 s | waiting: 3 in 10 |
| 8.1–10.7 s | the rule, steps 1–2: wait for the close, mark high and low |
| 11.3–16.1 s | steps 3–4: break, retest, hold → entry; stop on the far line |
| 16.7–21.0 s | why: the US open, the widest 15 minutes of the day |
| 22.0–23.2 s | its direction is a coin flip |
| 23.8–30.0 s | the model: a line, not a signal; no profit promise; know where you're wrong |

Payoff at 23.8 s = 79% of the narration (the playbook asks for 60–80%).

### Rejection gates
All NO:
- the consequence is supported;
- the first frame has a subject and a stake;
- the opening is a real chart rather than a logo or 3D;
- there is a return by 12 s;
- no padding;
- the story is causal;
- the ending answers the opening.

## Part B — Visual-quality audit

### Technical
- ffprobe: 1080×1920, 30 fps, H.264 + AAC, **32.7 s** (30.04 s narration + 0.6 s tail + 2 s outro).
- Loudness: −14.0 LUFS integrated, LRA 1.7 LU, true peak −1.4 dBFS. `validate` passed inside `npm run render`.

### Pace (`npm run pace`, render, outro excluded)
- Still time **8.9%** · longest still 0 s · no still stretch over 1.5 s · first change 0.03 s.
- Events: 39.2/min · median gap 1.3 s · max gap 3.0 s.

### Frames checked
- **Estimated timing:** the 13 Gate 2 frames and a 2-fps contact sheet of the silent draft.
- **Real timing:**
  - a 23-frame sheet at the key words (0, malam, ngejar, stop, the tally, Tiga, tutup, garis, tembus, nyentuh, Stop, the fly, the ruler, buka, liar, NAIK, TURUN, the fly back, the night, sinyal, jaminan, salah, the last frame);
  - re-checks after each fix (the tally framing, the garis move, the price labels, the card/title seam: f486–512).
- **The encoded MP4:**
  - a 2-fps contact sheet (`output/candle-pertama-review/contact-2fps.jpg`);
  - the first 3 s and the last 2 s plus the outro at full resolution (0, 1.5, 3.0, 29.0, 29.95, 31.0, 32.6 s).

### Layout and opening
- **No text over graphics:**
  - titles sit in y 300–520;
  - the checklist card sits at y 290–620, during the rule only, with the chart framed below it;
  - graphics stay in y 650–1440;
  - the caption box sits at 1450.
- **Marker notes:** in-world labels on the chart, never over a title or caption. The price labels are anchored so they stay inside the frame in every rule framing.
- **Titles:** each clears before the next arrives:
  - hook → tally;
  - card out at 16.3 s → "bursa AS buka" from 16.9 s;
  - coin → payoff.
- **Opening:** statement ("Bitcoin jam 21.30 WIB") and the real chart together from frame 0 → the stop hit (5.2 s) → the designed system (lines on the same candle, 8.1 s).
- **Asset level:** 3 (real market data), the subject itself.

### Real assets and labels
- **Real data:** the chart is Binance BTC/USDT 15-minute data for 25 Nov 2026 (evidence file), labelled "Binance, 25 Nov 2026" in marker. The day ruler is labelled "90 hari bursa, Binance".
- **Illustration:** the hook's trade is labelled "ilustrasi".
- **No footnote lines** on screen (5 Dec 2026 rule).
- **Logo:** the official logo on a dark plate, top left, from frame 0.

### Seams (4 kinds)
- whip (down to the tally and back up);
- rewind (the chart runs back to the first candle);
- push/reframe within the chart;
- fly across the sheet (to the ruler and back).

No hard cuts and no crossfade of two layouts in one spot (`transition-map.md`).

### Sound
- **Score:** an original synthesized score, ducked under the voice: C minor + heartbeat cut on "stop", the rule in D major with one pluck per beat, an unresolved chord on "lempar koin", resolving to D at the payoff.
- **Effects:** an SFX on every event (audio-map.md). Narration leads.

### Motion
**Watched in a full render: NOT REVIEWED.** Checked only from stills, MP4 frame sheets and pace data. The fast moves (the whips, the "garis" lean, the flies) show strong motion blur by design at their midpoints; every word's key frame is sharp.

## Scores (1–5)
| Hook | First 12 s | Real-world opening | Educational payoff | Reward ladder | Understanding | Hierarchy | Camera | Transitions | Rhythm | Brand | Factual accuracy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5 | 4 | 5 | 5 | 5 | 5 | 4 | 4 | 4 | 4 | 4 | 5 |

## Known limitations
- **Snapback at 6.0 s,** not ~5 s (see Hook checks).
- **Small text:** the price and source notes are small in the wide shots (the ruler overview at zoom 0.36, the payoff at 0.52). They are readable in the close-ups.
- **The take:** whisper heard "lempar coin" and "sebrang"; normal for the voice, worth one listen.

## Fixes completed and rechecked
- **User feedback, 5 Dec 2026:**
  - numbers show as digits in the captions ("21.30", "6 dari 10", "3", "15 menit");
  - a dynamic camera instead of a static angle;
  - the footnote-style source lines were removed and replaced by marker notes;
  - the hook's trade is labelled "ilustrasi".
- **Gate 2 review:**
  - titles crossfading in one spot;
  - the chart sliver at the coin;
  - the circle crossing the 21.30 label;
  - the wick crossing "tembus";
  - the blurred end frame.
- **Real timing:**
  - the tally was lowered (the chart's axis showed at the top);
  - the "garis" lean is slower (34 frames);
  - the price labels stay inside the frame;
  - the rest pull-back was dropped (only 19 frames between "seberang" and "Soalnya"); the rest of the night now draws in during the payoff fly-back;
  - the coin's two landings finish before the fly-back;
  - the card clears before the "bursa AS buka" title.

## Final verified artifact path
output/candle-pertama.mp4 · output/candle-pertama-cover.jpg (+ -cover-grid.jpg)
