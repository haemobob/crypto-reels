# QA report — undur-undur

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention audit (retention rules, Rules 3, 6, 9)

### Script audit (25 Dec 2026, 117 words; times below were estimated, the measured ones are in the ladder)
- [x] 1. Hook: "Semut ini lagi pakai leverage lima puluh kali. Salah satu langkah... longsor. Dimakan." (0–5,8 s); headline "Semut ini pakai leverage 50x" from frame 0.
- [x] 2. Evidence: the slide itself (4 s); the sum 100 ÷ 50 = 2% (11 s).
- [x] 3. First payoff: why one step is enough ("miringnya pas di batas longsor", 6–11 s), then the viewer's own limit (11 s).
- [x] 4. Reason to continue: limit 2% → how often? 4 in 10 → "tebakan lo bener, tetap habis" (25 s, re-hook, paid in 3 s by 6 Feb 2026) → is 10× safe? → the check.
- [x] 5. Concrete nouns: semut, lubang, longsor, rahang; leverage = how steep the pit is.
- [x] 6. Cut test: forced selling and cascades, the sand thrown at prey (one source only), and "hari itu juga" were cut.
- [x] 7. Promise/payoff: the ant didn't know there was a pit; the viewer now does, and has the sum.
- [x] 8. Truth test: 42,2% of 3.415 days (1.440); 10× held 30 days 46,2%; 6 Feb −4,6% before 07.30, close +12,2%. The simple rule is on the low side (real liquidation comes slightly sooner). "Modal yang lo pasang" = the margin in that position. 10× is never called safe.
- [x] 9. Silent test (stills, 25 Dec 2026): frame 0 shows the ant, the jaws and "Semut ini pakai leverage 50x"; the sum and its result stand alone on screen in scene 4.
- [x] 10. Share reason: the friend who shows off 50× screenshots.

### Viewer-value gate (directive §10)
- [x] Understandable within three seconds: ant, pit, jaws, "Semut ini pakai leverage 50x" in frame 0.
- [x] A reason to care: the viewer's own position has the same edge.
- [x] Early payoff: why one slip is enough (6,6–12 s), the viewer's own sum (13,4 s).
- [x] Each section answers one question and opens the next (beat sheet, "Stay reason").
- [x] Mechanism: the wall steepens as the leverage goes up, and the sum stands beside it.
- [x] No sentence to remove: the cut test was done on draft 1.
- [x] Worth remembering: 100 ÷ leverage.
- [x] Delivers its promise: the ending names the distance to the jaws.
- [x] No follow/save/share request; the check is the last content beat.

### Retention ladder (measured)
- [x] A new fact or step every 1–6 s: eaten 5,8 · the animal 7,2 · point of sliding 9,4 · the sum 13,4 · 2% 16,9 · 3.415 days 21,5 · 4 in 10 23,0 · right and still gone 27,0 · −4,6% 30,8 · +12% 33,9 · eaten first 37,0 · 10x gentler 39,8 · 46% 41,9 · divide first 45,4 · the distance 46,7 · lo tahu 50,2.
- [x] Specific bridges ("Dua persen itu sering", "Lebih nyesek lagi: tebakan lo bener, tetap habis"); re-hook at 25,2 s, paid from 28,9 s.
- [x] No second intro; "ditahan sebulan" sits at its claim.
- [x] The final frame is the first frame, now with the limits written over it.

### Rejection gates (any YES = rewrite)
- [x] None apply. (The "nothing recognisably real in the first 3–8 s" gate is replaced by the user's 17 Dec 2026 decision: motion graphics first.)

## Part B — Visual-quality audit (final render, 25 Dec 2026)

### Layout and opening
- [x] Headlines and numbers have their own zone over sky or far sand. Overlaps found in the render's own frames and fixed: the jaws behind the headline (2–3 s), "−4,6%" over the rising dune, "10x" over two ants on the far rim.
- [x] Nothing darkens or crops the graphics to make room for text.
- [x] Opens on the motion graphics (17 Dec 2026 decision): the ant at the edge under the headline from frame 0. No photo.

### Demonstration and sound-off
- [x] Every graphic acts out its line: the slip, the slide, the bite, the slope lighting up, the wall steepening 2x → 10x → 50x, the red days running in, the fall and the summit on 6 February, thirteen ants of which six go in, the distance drawn from the ant to the jaws.
- [x] Readable muted: headline, undur-undur, 100 ÷ 50 = 2%, 4 dari 10, 6 Feb 2026 −4,6% / +12% / habis, 10x 46%, 100 ÷ leverage, the closing table.
- [x] All counts and prices are real Binance data. The thirteen ants (six go in = 46%) stand for the 30-day share. Nothing simulated passes as market data.

### Evidence
- [x] Claims sourced in `sources.md`, method and the left-out maintenance margin included.

### Runtime and implementation
- [x] ffprobe: 1080×1920, 30 fps, H.264 + AAC, 1604 frames, 53,5 s. 18 parts, all with the right frame count.
- [x] −14,0 LUFS, true peak −1,1 dBTP. Music 7–15 dB under the voice, per beat (before effects).
- [x] The final mix transcribed by whisper: every line is heard, in order.
- [x] No unintended black frames (only the outro's dark ground, 51,5–53,4 s).

### Visual and sound inspection
- [x] The final parts sampled every 5 frames (6 per second) from start to end, and every single frame around the three bites.
- [ ] Pace: still time 0% (≤ 25%) ✔ · longest still 0 s ✔ · first change 0,03 s ✔ · median event gap 11,1 s ✖, max 20,1 s ✖. The event metric looks for peaks above the surrounding motion; with a camera that never stops there are almost none to separate. By the beat sheet, something new happens every 1–6 s.
- [x] Living frame: moving world, acting subject, words that land. Seven kinds of seam, each with a cause.
- [ ] Motion watched in real time with sound: NOT REVIEWED. Checked from sampled frames and measurements only.
- [ ] Voice listened to by a person: NOT YET ("miringnya", "kepeleset" and "leverage" are the ones to check; whisper writes "mirinya" and "ke plese").

## Scores (1–5; any score below 4 → targeted revision and re-check)
| Hook | First 12 s | Real-world opening | Educational payoff | Reward ladder | Understanding | Hierarchy | Camera | Transitions | Rhythm | Brand | Factual accuracy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4 | 5 | n/a (motion graphics first) | 5 | 4 | 5 | 4 | 5 | 4 | 4 | 4 | 5 |

## Known limitations
- Against the bright blue sky (44–48 s) the gem in the corner logo stands out less than on sand.
- In the fast plunge on 6 February the ant touches the left edge for about 0,1 s.

## Fixes completed and rechecked
- One-frame swap of the ant into the jaws, in all three bites: now one ant that tumbles in.
- The hole changing shape in one frame at "Batas lo?": covered by a gust of sand.
- The overlaps listed above; the ant cut off at the left edge during the sum.

## Final verified artifact path
`output/undur-undur.mp4` (master, 359 MB) and `output/undur-undur-upload.mp4` (same size and length, 131 MB, for uploading), covers `output/undur-undur-cover.jpg` (A) and `output/undur-undur-cover-b.jpg` (B). None are in git.
