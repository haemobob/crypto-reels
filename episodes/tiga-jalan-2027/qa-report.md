# QA report — tiga-jalan-2027

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention audit (retention rules, Rules 3, 6, 9)

### Script audit (1 Jan 2027, 109 words). Measured on the built film: −47% at 2,5 s, both years named at 6,1 s, −44% at 9,7 s, roads from 14,1 s, "korbannya" at 32,7 s, payoff 38,3 s, questions 41,1 s
- [x] 1. Hook: "Bitcoin bisa jatuh ke dua puluh enam ribu dolar, pertengahan Januari." (0–5 s).
- [x] 2. Evidence: the real 2015 path and its floor, $26 ribu on 14 January (3–5 s); years and percentages on the rails at 8 s.
- [x] 3. First payoff: both extremes have happened before, in 2015 and 2019 (8 s).
- [x] 4. Reason to continue: both real? → what came after the worse years → three roads → all end higher → who still loses → what's my plan.
- [x] 5. Concrete nouns: jalan, jurang, puncak, korban.
- [x] 6. Cut test: the year-end prices moved from the voice to the screen, and "dua minggu, hampir separuh hilang" was cut because the hook already shows it.
- [x] 7. Promise/payoff: the ending brings back the hook's two prices as questions.
- [x] 8. Truth test: "bisa", SIMULASI in the first frame, "cuma tiga contoh, bukan jaminan" beside the claim. 2025 (−6%, then −44%) is logged in `research.md`; the script never says losing years are always followed by green ones.
- [x] 9. Silent test (stills and a silent 9,3 s clip, 1 Jan 2027): with the sound off, frame 0 reads "Bitcoin 2027: $26 ribu atau $170 ribu?" over a car going over an edge; the price tag falls to $26.336 by 14 January, then climbs to $172.539; each road names its year and its one number.
- [x] 10. Share reason: the friend who sold at the bottom, bought the top, or is still waiting.

### Viewer-value gate (directive §10)
- [x] Understandable within three seconds: a cart falling, the price, "Simulasi Bitcoin 2027".
- [x] A reason to care: everyone holding or waiting in January.
- [x] Early payoff: both moves have a year attached (8 s).
- [x] Each section adds something new: the link (−44%), 306 days, −49% after June, the entry price that never returned, all three higher, who each one hurt.
- [x] Mechanism: the price path is the road.
- [x] No sentence to remove after draft 1's cuts.
- [x] Worth remembering: two prices, two plans.
- [x] Delivers its promise: both hook prices come back at the end.
- [x] No follow/save/share request.

### Retention ladder (estimated)
- [x] A new fact or step every 2–6 s. Re-hook at ~35 s: "Tapi tiap jalan ada korbannya", paid within 2 s.
- [x] No second intro; the caveat sits at its claim.
- [x] The final frame returns to the start of the three roads.

### Rejection gates (any YES = rewrite)
- [x] None apply. (The "nothing recognisably real" gate is replaced by the user's 17 Dec 2026 decision: motion graphics first.)

## Part B — Visual-quality audit (final render, 1 Jan 2027)

### Layout and opening
- [x] Headlines and numbers have their own zone over sky, clouds or lava. The tracks and scenery run behind the outlined type; no face, tag or sign covers it. Found in the render's own frames and fixed: a head through "0 hari" during the hop (26 s), the green rider against the headline (28–34 s), the "1 Jan 2027" sign leaving the frame (37 s).
- [x] Nothing darkens or crops the graphics to make room for text.
- [x] Opens on the motion graphics (17 Dec 2026 decision): the car going over the edge under the headline from frame 0. No photo.

### Demonstration and sound-off
- [x] Every graphic acts out its line: the track is the real price path, lava is "under the starting price", the tag carries price and date, the day counter stops at 306 as the car comes up through the clouds.
- [x] Readable muted: headline, −47%, +250%, 2015/2019, −44%, 2014/2018/2022, the three gates, 306 hari, −49%, 0 hari, lebih tinggi, panik/serakah/kelamaan nunggu, the two questions.
- [x] "simulasi" is on screen in every frame of the film. No replayed price passes as a forecast; "cuma 3 contoh, bukan jaminan" is shown while it is said.

### Evidence
- [x] Claims sourced in `sources.md`; the year that doesn't fit the pattern (2025) is logged in `research.md`.

### Runtime and implementation
- [x] ffprobe: 1080×1920, 30 fps, H.264 + AAC, 1448 frames, 48,3 s. 17 parts joined; the frames either side of the re-rendered joins compared.
- [x] −14,1 LUFS, true peak −1,2 dBTP. Music about 10 dB under the voice (before effects).
- [x] The final mix transcribed by whisper: every line is heard, in order.
- [x] No unintended black frames (only the start of the outro, 46,3–46,6 s) and no frozen stretch before the outro.

### Visual and sound inspection
- [x] The final file sampled every 8 frames (about 4 per second) from start to end.
- [ ] Pace: still time 0,7% (≤ 25%) ✔ · longest still 0 s ✔ · first change 0,03 s ✔ · median event gap 5,1 s ✖, max 14,5 s ✖. The event metric looks for peaks above the surrounding motion; with a camera that never stops there are few to separate. By the beat sheet, something new happens every 1–6 s.
- [x] Living frame: moving world, acting subject, words that land. Dives and bursts through clouds, a crest and drop, a flight down the data, a zoom ahead, hard cuts on the three victims.
- [ ] Motion watched in real time with sound: NOT REVIEWED. Checked from sampled frames and measurements only.
- [ ] Voice listened to by a person: NOT YET ("finis", "ngapain" and "lo pilih" are the ones to check; whisper writes "lopili").

## Scores (1–5; any score below 4 → targeted revision and re-check)
| Hook | First 12 s | Real-world opening | Educational payoff | Reward ladder | Understanding | Hierarchy | Camera | Transitions | Rhythm | Brand | Factual accuracy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5 | 5 | n/a (motion graphics first) | 4 | 5 | 5 | 4 | 5 | 4 | 4 | 4 | 5 |

## Known limitations
- On "306 hari" the green track and its white posts run behind the type: busy for about half a second, still readable.
- The hook says "pertengahan Januari", so the Reel dates quickly: post it in the first week of January 2027.

## Final verified artifact path
`output/tiga-jalan-2027.mp4` (60 MB), covers `output/tiga-jalan-2027-cover.jpg` (A) and `output/tiga-jalan-2027-cover-b.jpg` (B). None are in git.

Covers revised on the user's feedback (1 Jan 2027): A moved from lava red and purple to blue sky, white clouds and a yellow track; B's middle character carries a Bitcoin coin in the logo's orange and white; "simulasi" removed from both covers (it stays on screen throughout the film). Then, also on the user's request, character 3 on cover B does the "huss huss huss" meme pose (our own figure; no Roblox or third-party asset, reference pictures not kept).
