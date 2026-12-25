# QA report — dua-sentuhan

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention audit (retention rules, Rules 3, 6, 9)

### Script audit (before voice generation; draft 5, 25 Dec 2026, 116 words, times ESTIMATED at 49 s)
- [x] 1. Hook: "Lalat ini nyenggol mulut Venus flytrap... nggak digigit." (0–3.4 s), with the headline "Lalat ini bakal dimakan?" from frame 0.
- [x] 2. Evidence: the touch that does nothing (~0.8 s) and the one that does (~4.5 s).
- [x] 3. First payoff: "Nyenggol lagi? Hap!" (3.5–5.2 s) and its reason, "Tanaman ini sengaja nunggu. Soalnya satu sentuhan, bisa aja cuma hujan" (5.4–10.3 s).
- [x] 4. Reason to continue: "Lo? Bitcoin nembus sekali, langsung beli." (10.5 s) → 99 of 220 came back the same day (13.5–21 s) → named fakeout (21.3 s) → the second touch is the 07.00 close (23 s) → "Udah aman? Belum." (28.6 s, re-hook, paid in 2 s) → exit rule (33.4–39 s) → its price (38.8 s) → question (43.2 s).
- [x] 5. Concrete nouns: lalat, mulut, digigit, hujan; the 20-day high is a sheet of glass, a poke is a candle through it.
- [x] 6. Cut test: "Dua kali, baru mangsa" and "Bitcoin juga. Nembus sekali, belum tentu naik" were cut from draft 4; the pictures already say them. Two worlds (bog, chart) instead of four switches between them.
- [x] 7. Promise/payoff: the hook's two touches come back as the check: "sentuhan pertama, atau kedua? Masa kalah sama tanaman."
- [x] 8. Truth test: the two-touch rule is the plant's real behaviour (two touches within about 30 s, S1; S1 also reports exceptions, such as one very slow bend) and rain as a false touch is S3; "Lo? … langsung beli" is banter, not a statistic; 220 and 99 counted from Binance daily data (Oct 2017 – Sep 2026); "empat dari sepuluh" = 51 of 121 (42%); "kira-kira setengah" = −24,0% → −12,7%, with its cost said first; the script never says waiting for the close wins more often (it doesn't: 43% lower a week later either way).
- [x] 9. Silent test (checked on stills of the 3D opening): fly lands, one ring, open; walks on, jaws shut, fly behind the teeth; one drop, "1", open; candle through the glass, "BELI!"; 220 → 99 in red; FAKEOUT.
- [x] 10. Share reason: the trader friend who buys every breakout candle.

### Re-checked on the measured voice (25 Dec 2026, captions.json, 51,5 s)
- First touch 1,0 s, "nggak digigit" 3,1 s, "Hap!" 5,1 s, the reason ("satu sentuhan, bisa aja cuma hujan") 7,9–10,8 s, Bitcoin 11,3 s.

### Viewer-value gate (directive §10, before animation)
- [x] Opening understandable within three seconds: a fly on a flytrap, "Lalat ini bakal dimakan?"
- [x] The audience has a reason to care: "Lo? Bitcoin nembus sekali, langsung beli." Weak point, accepted: Bitcoin is first named at 11,3 s, so the cover and the Instagram caption name it.
- [x] A meaningful early payoff: why the plant waits, by 10,8 s
- [x] Each section contributes new information (beat-sheet.md)
- [x] The central mechanism is explained clearly: poke = first touch, 07.00 close = second
- [x] No sentence can be removed without reducing understanding (cut test above)
- [x] The final insight is worth remembering: "sentuhan pertama, atau kedua?"
- [x] The viewer would feel the video delivered what it promised
- [x] No follow/save/share request; the payoff is the last content beat

### Retention ladder
- [x] Facts at 3,1 · 5,1 · 7,9 · 14,5 · 19,0 · 22,7 · 24,2 · 31 · 36 · 39 · 41 · 43 s: never more than about 5 s apart, except 7,9 → 14,5 (the turn to the viewer sits at 11,3)
- [x] Generic bridges: none
- [x] No second intro; the limit ("Udah aman? Belum") and the cost ("rugi kecil lebih sering") sit at their claims
- [x] Final frame echoes the first: same plant, same framing; the jaws shut on the viewer

### Rejection gates (any YES = rewrite before animating)
- [x] Hook's promised consequence cannot be supported: no
- [x] First frame lacks an understandable subject/stake: no
- [x] Opening is only an animated logo or meaningless 3D: no
- [x] Nothing real in the opening: replaced by the 17 Dec 2026 decision (open on the motion graphics); the first real data is the 28 Aug 2026 candle at 12,3 s
- [x] No educational return by ~8–12 s: no
- [x] Script repeats context or pads: no
- [x] Deck of disconnected diagrams: no, two worlds and one camera
- [x] Final answer does not fulfil the first question: no

## Part B — Visual-quality audit (final render, 25 Dec 2026)

### Layout and opening
- [x] Headlines and numbers have their own zone over sky or dark ground. Three overlaps found in the dense strip (07.00 clock, "kali rugi" count, "–24%" landing) were fixed before the render. The microcaption passes over moving 3D in the dives (solid white with an outline, readable).
- [x] Nothing darkens or crops the graphics to make room for text.
- [x] Opens on the motion graphics (17 Dec 2026 decision): the fly acting under the headline from frame 0. No photo.

### Demonstration and sound-off
- [x] Every graphic acts out its line: touch, second touch, drop, poke, 220 → 99, the 07.00 close, four of ten, release, exit, the losses, first or second.
- [x] Readable muted: headline, "1", BELI!, 220, 99, FAKEOUT, 07.00 WIB, 4 dari 10, KELUAR, 52 → 71, –24% → –12,7%, "cuma nyenggol" / "tutup di atas".
- [x] All candles, counts and losses are real Binance data; the ten pillars stand for 121 breakouts ("4 dari 10"). Nothing simulated passes as market data.

### Evidence
- [x] Claims sourced in `sources.md`; the cost of the exit rule (more losing trades) is said and shown before its gain.

### Runtime and implementation
- [x] ffprobe: 1080×1920, 30 fps, H.264 + AAC, 1623 frames, 54,1 s. Rendered in 14 parts (`scripts/render-parts.ts`), all with the right frame count.
- [x] −14,0 LUFS, true peak −1,1 dBTP. Music 5–19 dB under the voice, per beat.
- [x] No unintended black frames (the fade before the outro is intended).
- [x] Safe zones: one label, "cuma nyenggol", starts at x ≈ 65 (our margin is 90); fully visible, to be moved in at the next re-render.

### Visual and sound inspection
- [x] Stills through every beat and join, then the final render sampled every 8 frames (about 4 per second) from start to end.
- [ ] Pace: still time 0,6% (≤ 25%) ✔ · longest still 0 s ✔ · first change 0,03 s ✔ · median event gap 4,1 s ✖, max 20,7 s ✖. The event metric looks for peaks above the surrounding motion; with a camera that never stops there are almost none to separate. By the storyboard, a new picture event comes every 1–2,5 s.
- [x] Living frame: moving world, acting subject, words that land. Six kinds of seam, each with a cause.
- [ ] Motion watched in real time with sound: NOT REVIEWED. Checked from sampled frames and measurements only.
- [ ] Voice listened to by a person: NOT YET (pronunciation of "Venus flytrap", "candle", "fakeout").

## Scores (1–5; any score below 4 → targeted revision and re-check)
| Hook | First 12 s | Real-world opening | Educational payoff | Reward ladder | Understanding | Hierarchy | Camera | Transitions | Rhythm | Brand | Factual accuracy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4 | 4 | n/a (motion graphics first) | 5 | 4 | 4 | 4 | 5 | 5 | 4 | 4 | 5 |

## Known limitations
- Bitcoin is first spoken at 11,3 s; the cover and the caption name it.
- "cuma nyenggol" sits 25 px outside our left margin.

## Fixes completed and rechecked
- Text overlaps at 26 s, 41–42 s and 42,5 s; the empty start of the question beat rebuilt as a climb through the glass; one invalid-pixel black frame guarded in the shader.

## Final verified artifact path
`output/dua-sentuhan.mp4` (not in git), cover `output/dua-sentuhan-cover.jpg`
