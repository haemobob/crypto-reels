# QA report — ikut-depan

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention audit (retention rules, Rules 3, 6, 9)

### Script audit (written before voice; times re-checked on the user's second take, 61,81 s)
- [x] 1. **Hook:** (opening rebuilt 15 Dec 2026 after Gate 3) frame 0 shows a ring of buyers rushing round a coin under "BELI KARENA SEMUA BELI?", a green arrow climbing and phone notifications flooding in ("Semua udah beli. Lo kapan?", "BURUAN, sebelum telat!!"); on "tujuh hari" the buyers become the caterpillars on the same rim. The narration "Ulat-ulat ini muter tujuh hari. Padahal makanannya cuma sejengkal." (0–3,7 s). The stake is following the one in front until you go nowhere, with food in reach.
- [x] 2. **Evidence by 5 s:** the drawn ring and the food a hand's breadth below (1,8–4,5 s), then the real procession photo at 4,5 s. Fabre's portrait (card "percobaan 30 Januari 1896") follows at 10,1 s. Real money data comes later (the format's exception).
- [x] 3. **First payoff by 8–12 s:** "ngikutin benang sutra ulat di depannya" (4,5–8 s) explains the procession. "barisannya nyambung jadi lingkaran" → "nggak ada pemimpin" (8,4–13,6 s) explains why they can't stop.
- [x] 4. **Reason to continue:** each beat answers the last and opens the next:
  - laps (do they ever stop?) → the twist "Nggak ada ulat yang salah" (so what went wrong?);
  - → name (what is this called?) → mirror → "sejuta alasan" (isn't a crowd evidence?);
  - → "isinya bisa cuma info beberapa orang paling depan" (so what?) → "gampang bubar" (show me);
  - → ×13 then −64% → how did the caterpillars get out? → the check.
- [x] 5. **Concrete nouns:** caterpillar, thread, pot, ring, food, head, tail, queue, buyers, coin. There is only one term, "information cascade", defined on the spot ("Ikut yang di depan, nggak pakai info sendiri").
- [x] 6. **Cut test:** trimmed from 209 to 154 words. Removed:
  - the year spoken aloud (it's on Fabre's card);
  - Fabre brushing the threads (shown, not said);
  - "Daun pinus di kaki pot" (the hook already says sejengkal);
  - a second study (Kristoufek) and the investor counts (caption only);
  - the "Bagian yang jarang dibahas" lead-in to the re-hook.
- [x] 7. **Promise/payoff:**
  - The headline asks "beli karena semua beli?".
  - The ending answers it: a crowd of buyers can carry the information of only a few, it breaks easily, and the check is "kalau antriannya bubar, alasan lo masih ada?".
  - The callback answers the hook's "padahal makanannya cuma sejengkal": they got out only when three or four left the track.
- [x] 8. **Truth test:**
  - "isinya bisa cuma info beberapa orang paling depan" is the paper's own result ("even if millions subsequently imitated"), said with "bisa" and shown as ILUSTRASI.
  - The 2021–2022 figures are presented as what happened, not as proof of the cause.
  - "Tahun Bitcoin cetak rekor" is used, not "puncak".
  - "Tujuh hari" and "335 putaran" are Fabre's own figures.
  - Nobody is said to have died.
- [x] 9. **Silent test:** each beat reads muted, in this order:
  - buyers and notifications become caterpillars → ring and food → real photo → blue thread mouth-to-tail → the circle closes on Fabre's pot → no head → counter to 335 and untouched food;
  - → term card → caterpillars become people → a million dots, only the first few blue → the queue thins → ×13 then −64% bars;
  - → three or four step off on a new blue thread and the ring follows → one person, no queue.
- [x] 10. **Share reason:** the friend who bought a coin because every group was talking about it; the group chat itself.

### Viewer-value gate (directive §10, before animation)
- [x] Opening understandable within three seconds (everyone buying, the phone pushing "buruan", the headline's question; then the same ring as caterpillars with food in reach)
- [x] The audience has a reason to care (their own way of choosing coins; Indonesia's 2021 crowd)
- [x] A meaningful early payoff (the thread, and why the ring can't stop, by ~16 s)
- [x] Each section contributes new information
- [x] The central mechanism is explained clearly (copying instead of using your own information, and why it adds nothing and breaks)
- [x] No sentence can be removed without reducing understanding
- [x] The final insight is worth remembering ("kalau antriannya bubar, alasan lo masih ada?")
- [x] The viewer would feel the video delivered what it promised
- [x] No follow/save/share request; the payoff is the last content beat

### Retention ladder (measured from captions.json on the user's second take, 13 Dec 2026)
- [x] The beats and their measured times:

  | Time | Reveal |
  |---|---|
  | 0–1,2 s | buyers round a coin, the arrow climbs, four notifications pop in + "BELI KARENA SEMUA BELI?" |
  | 1,2–1,8 s | "tujuh hari": the buyers morph into caterpillars on the same rim |
  | 2,3 s | hard cut into the rim and the pine branch |
  | 3,7 s | "sejengkal" (the span appears) |
  | 4,5 s | the real procession photo |
  | 5,9–7,5 s | the thread close-up ("benang sutra") |
  | 8,4–11,9 s | the flashback: Fabre's portrait (10,1 s), the ring closes ("lingkaran") |
  | 13,6 s | "nggak ada pemimpin" |
  | 16,0–17,4 s | 335 laps (counter) |
  | 18,9 s | food untouched |
  | 20,6 s | twist "Nggak ada ulat yang salah" |
  | 26,1 s | INFORMATION CASCADE |
  | 30,0 s | mirror |
  | 31,6–34,6 s | the queue, "sejuta alasan" |
  | 38,9 s | "beberapa orang paling depan" |
  | 42,4 s | "gampang bubar" |
  | 48,0 s | ×13 |
  | 50,0 s | −64% |
  | 54,6 s | three or four step off |
  | 56,4 s | "ikut pulang" |
  | 57,0–61,5 s | the question |

  The longest gap between reveals is ~4 s: the name card (26,1 s), then its definition demonstrated by a row of buyers copying the front one's blue dot (27,7–29,5 s).
- [x] Re-hooks:
  - "Di ekonomi, ini ada namanya" at 23,9 s, paid at 26,1 s;
  - "Lo kira ini soal ulat?" at 30,0 s, paid at 31,6–42 s;
  - "Makanya antrian kayak gini gampang bubar" at 40,6 s, paid at 50,0 s (−64%) and 54–56 s (the callback).
- [x] Specific bridges ("Padahal begitu orang mulai niru…", "Makanya…"); no generic ones
- [x] No second intro; caveats at the claim (ILUSTRASI and "bisa" on the million; "cetak rekor", not "puncak")
- [x] Final frame echoes the first (a line of followers, now one figure standing alone with a "?")

### Rejection gates (any YES = rewrite before animating)
- [ ] Hook's promised consequence cannot be supported — NO
- [ ] First frame lacks an understandable subject/stake — NO
- [ ] Opening is only an animated logo or meaningless 3D — NO
- [ ] Nothing recognisably real (photo, logo, chart, document) in the first 3–8 s — NO. The real procession photo is on screen at 4,5–5,9 s, and Fabre's portrait at 10,1 s. (Deviation, by the user's Gate 3 brief: the first 4,5 s are a designed FOMO scene rather than the real photo, because the photo-first open read as static and unrelatable.)
- [ ] No tangible proof or educational return by ~8–12 s — NO
- [ ] Script repeats context or pads with generic questions — NO. "Lo kira ini soal ulat?" is the format's mirror turn, not an empty question.
- [ ] Animation is a deck of disconnected diagrams, not a causal story — NO. One ring runs from the first frame to the last.
- [ ] Final answer does not fulfil the first question — NO

## Part B — Visual-quality audit (motion-design rules, sections 4–8, and CLAUDE.md layout rules)

Checked on the render of 15 Dec 2026 (`output/ikut-depan.mp4`): a 2 fps contact sheet of the whole film, frames pulled from the MP4 at 0–6 s and at every new seam, and stills (`npm run still`) across the changed beats.

### Layout (CLAUDE.md)
- [x] No text over graphics in any frame, including camera moves and crossfades. The notifications sit below the coin (y 1176+) and clear before the morph; the moon was moved low-left in the hook and the time-lapse (it had sat beside the micro caption and the lap counter).
- [x] Nothing darkens, crops or covers the graphics to make room for text
- [x] Source images shown whole first: the procession photo in a fixed window with a 10% Ken Burns
- [x] Opening title centred, rising in; no date/press tag above it; no logo before the hook (corner bug only)

### Opening (cryptonite-openings.md)
- [x] Statement → real anchor → designed diagram → abstract graphics. Deviation noted: the statement now sits on a designed FOMO scene (user's Gate 3 brief), and the real photo lands at 4,5 s, inside the 3–5 s window.
- [x] Highest available level of the asset hierarchy: real photo of the procession, Fabre's real portrait
- [x] Opening motion: a small push, card pops, one slow-motion morph; no hero move
- [x] Real assets in `sources.md` (S9 photo CC BY-SA 3.0, S10 portrait public domain). The notifications are generic fictional chats with no real names, prices or figures.

### Demonstration and sound-off (directive §6–8)
- [x] Every graphic demonstrates the spoken mechanism: the buyers becoming caterpillars, the thread, the ring with no head, the cascade row copying the front dot, the queue scattering
- [x] Main idea understandable muted
- [x] The million and the queue are labelled ILUSTRASI; the arrow in the hook is a symbol with no axis or values
- [x] Real assets used where they add credibility

### Evidence and editorial
- [x] All claims sourced in `sources.md`
- [x] "bisa" on the few-informed claim; "cetak rekor", not "puncak"
- [x] No CTA

### Runtime and implementation
- [x] Duration: narration 61,8 s; render 64,5 s with the 2 s outro
- [x] 1080×1920, 30 fps, H.264 + AAC 48 kHz stereo (ffprobe)
- [x] Loudness −14,4 LUFS integrated, LRA 2,8 LU, peak −1,3 dBFS
- [x] No missing assets; `npm run render` validated
- [x] Safe zones and fonts checked on the contact sheet
- [x] Numbers and labels verified

### Visual and sound inspection
- [x] Stills across every beat; frames before/mid/after the new seams (morph f37–56, cut f70, photo in/out f135/f176); first 3 s and the outro checked at full resolution
- [x] Pace (`npm run pace`): still time 19,6% · longest still 1,47 s · median event gap 1,8 s, max 3,5 s (checked by hand from eventTimes) · first change 0,03 s. Fixes for this pass: a punch and a carry on "Kepala ngikutin ekor" (the 5,2 s gap at 12–17 s), the cascade row and the title carry on the name card (4,1 s at 26–30 s), and a hold before the question cut (3,5 s).
- [x] Living frame: the world moves in every shot; seams use hard cut, match morph, zoom through, pull-back and whip
- [ ] Motion watched in a full render: NOT REVIEWED. Measured by the pace tool and checked on frames from the MP4, not watched in real time.
- [x] Sound: notification pops on each card, a glitch on the red card, a slow-motion whoosh into the morph, a shutter on the photo; the score has a bright pulse that cuts out into the night pad at the morph
- [x] Single dominant visual per beat
- [x] Camera moves motivated (each lands on a spoken word)
- [x] Polarity: the name card is the only dark void, at the argument turn
- [x] Brand consistency and licensed assets checked

## Scores (1–5; any score below 4 → targeted revision and re-check)
| Hook | First 12 s | Real-world opening | Educational payoff | Reward ladder | Understanding | Hierarchy | Camera | Transitions | Rhythm | Brand | Factual accuracy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4 | 4 | 4 | 5 | 4 | 5 | 4 | 4 | 4 | 4 | 5 | 5 |

## Known limitations
- The voice take is fixed, so "Ulat-ulat ini" is heard over the buyers for about 1,2 s before they become caterpillars.
- Motion is measured and checked on frames, not watched in real time.
- Motion blur now starts only on fast camera moves (threshold in `cam.tsx`, as in alarm-palsu).

## Fixes completed and rechecked
- 15 Dec 2026 (Gate 3: "start off with just that image… no relatable scene… no emergency effect"; "thumbnail is so weak"): the FOMO cold open, the notification flood, the morph, new opening SFX and score pulse; the cascade row on the name card; the moon moved clear of text; a new two-panel cover with five title options.

## Final verified artifact path
`output/ikut-depan.mp4` (rendered 15 Dec 2026), covers `output/ikut-depan-cover.png/.jpg`.
