# QA report — penguin-pertama

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention audit (retention rules, Rules 3, 6, 9)

Script audit on estimated timings (2,4 words/s, 146 words ≈ 61 s); re-measured on the aligned take (17 Dec 2026): 68,4 s. The seal ("anjing laut") lands at 8,6 s, the rule ("selamat… lompat") at 19–21 s, the mirror at 24,6 s, the data at 31–38 s, the name at 55,2 s, the last word at 68,0 s.

### Script audit (before voice generation; quote exact lines and timestamps)
- [x] 1. Hook: a stranger can say what is at stake — frame 0: the penguin crowd frozen at the ice edge under "BELI KOIN YANG BARU LAHIR?"; "Penguin-penguin ini nggak ada yang mau nyebur duluan. Itu bukan penakut. Itu strategi." (0–5 s, estimated)
- [x] 2. Evidence: the proof that appears by second 5 — the reason, shown: the seal's shadow under the ice, "Di bawah es, bisa ada anjing laut" (~5–7 s). Numbers come in the mirror (format exception, as in the earlier analogy Reels): 7 juta / <100 ribu at ~27 s.
- [x] 3. First payoff: the useful answer delivered by second 8–12 — the rule: they wait, and follow only once the first one swims away safely (~9–20 s).
- [x] 4. Reason to continue: each answer leads to a genuine next question — why wait? (seal) → who goes first? (one slips or is pushed) → what's the crypto version? (you, on a 5-minute-old coin) → how bad? (7 million → <100,000) → what's worse? (re-hook) → the decoy → its name → the check.
- [x] 5. Concrete nouns: a 12-year-old can picture the mechanism without jargon — ice edge, seal, the first jump, the one who swims away, a coin born five minutes ago, the creator buying first. "Likuiditas" and "exit liquidity" are the only terms; the second is defined in the next sentence.
- [x] 6. Cut test — no line repeats the headline; the edge beat explains the waiting; no generic bridge (the re-hook names what comes).
- [x] 7. Promise/payoff: the ending answers the opening — "Beli koin yang baru lahir?" → "penguin di depan lo beneran berenang, atau lagi nunggu lo nyebur?"
- [x] 8. Truth test — "bisa ada", "kadang", "bisa dibiayai": nothing claims every coin is a trap or every penguin is pushed (S3 caveat). The disputed 98,7% fraud label is not spoken. The data window (Jan 2024 – Mar 2025) and sources sit on screen with the numbers.
- [x] 9. Silent test — muted, the headline and the frozen crowd carry the hook; the decoy beat is a picture (a "swimming" penguin on a line held from below).
- [x] 10. Share reason — the friend who buys every new launch from a Telegram call.

### Viewer-value gate (directive §10, before animation)
- [x] Opening understandable within three seconds: the crowd frozen at the edge under "BELI KOIN YANG BARU LAHIR?"
- [x] The audience has a reason to care: buying a token minutes after launch
- [x] A meaningful early payoff: the reason (seal, 8,6 s) and the rule (19–24 s)
- [x] Each section contributes new information (see the beat sheet's stay-reason column)
- [x] The central mechanism is explained clearly: the visible winner can be funded by the maker and sells to you
- [x] No sentence can be removed without reducing understanding
- [x] The final insight is worth remembering: the check "beneran berenang, atau nunggu lo nyebur?"
- [x] The viewer would feel the video delivered what it promised
- [x] No follow/save/share request; the payoff is the last content beat

### Retention ladder
- [x] A concrete fact, reveal or causal step about every 5–10 s: strategy 5,6 s · seal 8,6 s · slip/push 15–16 s · safe swim 19 s · everyone jumps 21 s · you are the first penguin 26,9 s · 5-minute coin 29,3 s · 7 million 31 s · <100,000 33,8 s · re-hook 38,7 s · the decoy is funded 49,2 s · buy first second, sell to you 51,4–53,8 s · the name 55,2 s · the check 62–68 s
- [x] Specific bridges ("Tapi bagian paling liciknya bukan itu" is paid at 47–54 s)
- [x] No second intro; caveats at the claim ("bisa ada", "kadang", "bisa dibiayai")
- [x] Final frame answers the first question; brand ending 2 s

### Rejection gates (any YES = rewrite before animating)
- [ ] Hook's promised consequence cannot be supported — NO
- [ ] First frame lacks an understandable subject/stake — NO
- [ ] Opening is only an animated logo or meaningless 3D — NO
- [ ] Nothing recognisably real in the first 3–8 s — superseded (17 Dec 2026: motion graphics first); the substantiate beat is the seal under the ice at 8,6 s
- [ ] No tangible proof or educational return by ~8–12 s — NO
- [ ] Script repeats context or pads with generic questions — NO
- [ ] Animation is a deck of disconnected diagrams — NO (one ice edge throughout)
- [ ] Final answer does not fulfil the first question — NO

## Part B — Visual-quality audit (motion-design rules, sections 4–8, and CLAUDE.md layout rules)

### Layout (CLAUDE.md)
- [x] No text over graphics in any frame: headlines sit in the sky band; the board heading steps out of the close-up on the dots so it never sits under the caption; the crowd is kept out of the caption zone under the ice (cameras moved, 17 Dec)
- [x] Nothing darkens, crops or covers the graphics to make room for text
- [x] Source images: none used (motion graphics first)
- [x] Opening title centred; no date/press tag; corner logo only

### Opening (cryptonite-openings.md, as superseded 17 Dec 2026)
- [x] Frame 0 is the drawn subject acting (the crowd, the front two hop back in the first second) under the focal headline
- [x] No photo needed; the numbers are shown in the designed world with their source
- [x] Opening motion restrained: push, two cuts on the words
- [x] No third-party logos or photos

### Demonstration and sound-off (directive §6–8)
- [x] Every graphic demonstrates the spoken idea: the seal under the ice, the push, the wake, the school, the dot board, the funding line with coins, LO going in red, the decoy climbing out
- [x] Muted: headline, "LO", "baru 5 menit", the board, "+untung", "pembuat koin", "00:01", EXIT LIQUIDITY and the question carry the story
- [x] No simulated market data: the board shows the sourced counts; the fable is drawn
- [x] The decoy claim carries its source in the picture ("15.000+ token begini (Pine Analytics)")

### Evidence and editorial
- [x] All claims sourced (sources.md S1–S8), checked 17 Dec 2026
- [x] Conditional claims visibly conditional ("bisa", "kadang")
- [x] No CTA

### Runtime and implementation
- [x] Duration: narration 68,41 s; render 71,1 s with the outro (window 50–72 s)
- [x] Output 1080×1920, 30 fps, H.264 + AAC (ffprobe); −14,0 LUFS, peak −1,4 dBFS
- [x] No missing assets or gaps (render validated)
- [x] Safe zones checked on stills; captions muted under the name card and the final question
- [x] Numbers as sourced: 7.000.000+, kurang dari 100.000, $1.000, 15.000+

### Visual and sound inspection
- [x] Stills across every beat (Gate 2 sheet and re-checks), 1 fps contact sheet of the render (`output/penguin-pertama-review/contact.jpg`), seam strips ±4 frames at every cut (`seams.jpg`); first 3 s and last 2 s checked
- [x] Pace (`npx tsx scripts/pace.ts output/penguin-pertama.mp4 --outro 2`), final render: still time 9,5% (≤ 25%) · longest still 0,6 s · median event gap 1,8 s (≤ 2,5 s), max 3,1 s (≤ 4 s) · first change 0,3 s (≤ 1 s). No thesis holds.
- [x] Living frame: the water and light shafts move in every fable shot, the crowd shuffles, the camera drifts; words land and hold. Seams: hard cuts on the words, the morph in place, whips, the dive.
- [x] Motion watched in a full render: **NOT REVIEWED by eye** (this environment can't play video). Motion was measured with the pace gate and checked on the 1 fps contact sheet and the seam strips.
- [x] Sound on events (Sound.tsx), original score ducked under the voice
- [x] Single dominant visual concept per beat
- [x] Camera moves motivated (each cut lands on the word it shows)
- [x] Polarity: day ice → navy line world → dusk ice, by meaning
- [x] Brand: official logo, palette, fonts; SFX from the user's cleared pack

## Scores (1–5; any score below 4 → targeted revision and re-check)
| Hook | First 12 s | Real-world opening | Educational payoff | Reward ladder | Understanding | Hierarchy | Camera | Transitions | Rhythm | Brand | Factual accuracy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4 | 4 | n/a (motion graphics first) | 5 | 4 | 4 | 4 | 4 | 4 | 4 | 5 | 5 |

## Known limitations
- Motion not watched by eye (see above).
- Two words weren't matched by the aligner ("nggak", "Pump.fun"); their captions are timed from the neighbouring words.
- The take's pauses were shortened (17 pauses of 0,6–1,25 s → 0,48 s) to fit the 72 s window; no words were cut.
- The voice says "Pump dot fun"; that is how the site is usually read aloud.

## Fixes completed and rechecked
- Gate 2: the seal brought into frame on "anjing laut"; the crowd kept out of the caption zone; the rule beat filled with the school diving in; the coin no longer shows a Bitcoin symbol; the board, the decoy's seal and the final swimmer moved into frame.
- After the take: pace (median gap 2,97 → 1,8 s; max 8 → 3,1 s; first change 2,0 → 0,3 s) by cuts on the words; the board heading hidden in the close-up; the Pine Analytics marker added beside the decoy claim (sources.md S6).
- Gate 3 (user, 18 Dec 2026: "the seal looks so odd", "the penguin flies… doesn't look like swimming", "brown subtitle barely visible"):
  - Seal redrawn as a leopard seal: long snout and gape, domed head, whiskers, long fore flipper, fanned hind flippers, pale spotted belly (spots clipped to the body).
  - Swimming penguins now use a separate swim pose (SwimPenguin): a level torpedo with a sweeping flipper and trailing feet, sitting in the water, nose along the direction of travel. The ones at the back hop to the edge and plunge, instead of sailing flat over the ice; the first swimmer porpoises in low arcs.
  - Micro captions: solid white with a navy outline (`captionHalo`), instead of the difference blend that turned brown on the blue sky. Headlines got the same navy outline; their highlight is light blue (#75C7FF) on the sky.
  - Rechecked: stills f30–f2060 and a 6 fps strip of the dive (20.4–22.8 s) from the render. Pace after the fix: still 7.7%, longest 0.6 s, median gap 1.8 s, max 3.1 s, first change 0.3 s. Audits PASS.

## Final verified artifact path
output/penguin-pertama.mp4 (rendered in this session; the user may re-render with `npm run render -- penguin-pertama`)
