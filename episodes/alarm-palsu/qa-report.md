# QA report — alarm-palsu

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention audit (retention rules, Rules 3, 6, 9)

### Script audit (written before voice at estimated times; re-measured on the take below)
- [x] 1. **Hook:** frame 0 is the drawn drongo over the meerkats under "JUAL GARA-GARA KABAR SERAM?", and the narration "Burung ini ngerebut makanan meerkat tanpa nyentuh. Cukup satu teriakan." (0–4 s). The stake: losing what you hold to a sound.
- [x] 2. **Evidence by 5 s:** the bird and its target (the meerkat's scorpion, 1,0 s); then the guard's real job, shown with a real hawk and its shadow (4–10 s). Numbers come later (format exception): ">1/5" at ~26 s, the 2014 report at ~38 s.
- [x] 3. **First payoff by 8–12 s:** "Kalau elang datang, dia teriak, semua lari" (~7–10 s) explains why meerkats obey the call; "Padahal langitnya kosong" (~14 s) shows the lie.
- [x] 4. **Reason to continue:** guard (why obey?) → fake call (what happens to the food?) → theft (why does it keep working?) → switching voices → twist "bohongnya laku karena sering beneran" (how much?) → ">1/5" → name (FUD) → mirror (where in crypto?) → 2014 (does it only say "bahaya"?) → 2024 "buruan" from the real account → callback (so ignore every alarm?) → the check.
- [x] 5. **Concrete nouns:** bird, meerkat, hawk, shadow, scorpion, hole, sky, bank, price, account. One term, FUD, spelled out and defined on the spot.
- [x] 6. **Cut test:** 203 → 174 words. Removed "Peneliti menghitung", "ke lubang", "Itu juga bahaya", "Gurun", "burung" (already said), the BTC +$1.000 (kept on screen only).
- [x] 7. **Promise/payoff:** the headline asks "jual gara-gara kabar seram?"; the ending gives the check for exactly that moment: "elangnya beneran ada, atau cuma suaranya?", and widens it to "jual atau beli".
- [x] 8. **Truth test:**
  - every fable line is from the field study (S1–S3); "kadang" for the victim's own call; "lebih dari seperlima" = 22%;
  - "elangnya kadang beneran datang" is framed as risk, not as an observed event;
  - 2014: "beredar kabar… lalu beritanya ditarik" (CoinDesk: false report, retracted);
  - 2024: "keluar dari akun resmi SEC. Akunnya dibobol." The card adds "persetujuan resmi: 10 Jan" so nobody thinks the ETF was never approved;
  - nobody is accused of profiting from either hoax.
- [x] 9. **Silent test:** the shadow carries the logic muted: hawk + shadow = run (true); dashed hawk + no shadow = run anyway, food dropped, drongo eats (false). In the mirror, the headline bubble has no shadow under it.
- [x] 10. **Share reason:** the friend who forwards every scary screenshot; the group chat that panics on headlines.

### Viewer-value gate (directive §10, before animation)
- [x] Opening understandable within three seconds (a bird, a theft without touching, a crypto question about scary news)
- [x] The audience has a reason to care (their own selling and buying on headlines)
- [x] A meaningful early payoff (the guard's honest job, then its lie, by ~15 s)
- [x] Each section contributes new information
- [x] The central mechanism is explained clearly (a fake alarm works because it sounds exactly like the real ones, and it comes when you are holding something)
- [x] No sentence can be removed without reducing understanding
- [x] The final insight is worth remembering ("elangnya beneran ada, atau cuma suaranya?")
- [x] The viewer would feel the video delivered what it promised
- [x] No follow/save/share request; the payoff is the last content beat

### Re-measured on the take (captions.json, 14 Dec 2026)
- **Hook:** frame 0 is the drawn drongo on its perch over the meerkats under "JUAL GARA-GARA KABAR SERAM?", narration from frame 0; a hard cut in to the meerkat's scorpion on "makanan" (1,0 s); "Cukup satu teriakan" 2,9 s, cut back to the drongo, which calls.
- **Evidence by 5 s:** the bird and the food it takes (0–2,9 s); the guard's job from 4,3 s.
- **First payoff by 8–12 s:** "kalau elang datang, dia teriak, semua lari" 7,6–9,4 s (why they trust the call); the fake call from 10,2 s; "Padahal langitnya kosong" 14,0–14,8 s.
- **Payoff:** the question 65,5–72,4 s; the final frame is the drongo calling, the sky empty (the dashed hawk dissolves on "cuma suaranya"), the sand without a shadow and the meerkat still holding its food. It answers the opening frame.

### Retention ladder (measured)
- [x] About every 5–10 s:

  | Time (s) | Reveal |
  |---|---|
  | 0 | the drongo over the meerkats + "JUAL GARA-GARA KABAR SERAM?"; the scorpion at 1,0 s |
  | 2,9 | "Cukup satu teriakan": the drawn drongo calls |
  | 4,3–10,2 | the guard: real hawk and its shadow, everyone dives |
  | 10,2–15,5 | the scorpion; the fake call, "langitnya kosong" |
  | 15,5–18,9 | food dropped, the drongo swoops and eats |
  | 18,9–24,0 | it switches voice, even the victim's own |
  | 24,0–26,9 | twist: the lie works because the calls are often true |
  | 26,9–30,0 | "lebih dari seperlima" (22%) on the notebook |
  | 30,0–38,5 | FUD: name and definition |
  | 38,5–40,1 | mirror: the desert turns to line, meerkats into people |
  | 40,1–49,6 | 2014: "China stop Bitcoin!", coins fall, −7,5% in ~30 min, DITARIK |
  | 49,6–59,9 | 2024: "BURUAN!", from the real SEC account, DIBOBOL, real approval 10 Jan |
  | 59,9–65,5 | callback: the meerkats that stop running; a real hawk |
  | 65,5–72,4 | the question |
- [x] Re-hooks: "Kalau suaranya nggak mempan, dia ganti suara" (18,9 s, paid 20,6–24,0 s); "Lo kira ini soal meerkat?" (38,5 s, paid 40,1–49,6 s); "Suaranya juga bisa ganti" (49,6 s, paid by 59,1 s).
- [x] Specific bridges ("Tapi kalau ada meerkat dapat kalajengking…", "Suaranya juga bisa ganti…"); no generic ones.
- [x] No second intro; caveats at the claim ("kadang", "lebih dari seperlima", "lalu beritanya ditarik", the 10 Jan note).
- [x] Final frame echoes the first: the drongo on its branch, the sky empty, the sand without a shadow.

### Rejection gates (any YES = rewrite before animating)
- [ ] Hook's promised consequence cannot be supported — NO
- [ ] First frame lacks an understandable subject/stake — NO
- [ ] Opening is only an animated logo or meaningless 3D — NO
- [ ] Nothing recognisably real (photo, logo, chart, document) in the first 3–8 s — waived by the user (17 Dec 2026): open on the motion graphics, no images unless necessary. The opening shows the real species and behaviour from the field study (S1), drawn; the real evidence (the 2014 prices, the SEC post) arrives in the mirror
- [ ] No tangible proof or educational return by ~8–12 s — NO
- [ ] Script repeats context or pads with generic questions — NO ("Lo kira ini soal meerkat?" is the format's mirror turn)
- [ ] Animation is a deck of disconnected diagrams, not a causal story — NO (one tree, one call, one shadow from first frame to last)
- [ ] Final answer does not fulfil the first question — NO

## Part B — Visual-quality audit (motion-design rules, sections 4–8, and CLAUDE.md layout rules)

### Layout (CLAUDE.md)
- [x] No text over graphics in any frame, including camera moves and crossfades. Two overlaps found on the seam strips and fixed: the hook headline sat over the tree crown (the hook is now framed with the crown below the headline, and the headline leaves on "Cukup"), and the twist headline started a frame before its cut, over the close-up's crown (it now starts on the cut). The question beat's push was dropped because it brought the crown against the headline; it became a cut-in.
- [x] Nothing darkens, crops or covers the graphics to make room for text.
- [x] Source images shown whole: no photos; the cards (chart, SEC) are shown whole, and the SEC push to the account line comes after the whole card and returns to it for the stamp.
- [x] Opening title centred, rising in; no date/press tag above it; no logo before the hook (corner bug from frame 0 per the 21 Oct decision).

### Opening (cryptonite-openings.md)
- [x] Statement → designed world → mechanism (headline + drawn drongo → cut-in to the food → the call → the desert). The real-anchor step is waived by the user's decision of 17 Dec 2026: no photos in the opening.
- [x] Asset hierarchy: drawn animals by the user's choice; real documents (the 2014 report, the SEC post) carry the evidence later.
- [x] Opening motion restrained: a small push on the perch, one cut-in, the cut back and one pull-back.
- [x] No third-party assets in the film; `sources.md` S7 notes the dropped photos.

### Demonstration and sound-off (directive §6–8)
- [x] Every important graphic demonstrates the mechanism: call → run → food dropped → theft; real hawk = shadow, fake hawk = dashed outline, no shadow; the pie for 22%; coins falling on "stop"; people grabbing on "buruan"; the stamps.
- [x] Main idea understandable muted: the shadow logic carries it; headlines on the hook, the twist and the question.
- [x] Simulations: none. The fable is drawn from the field study; the 2014 card shows only the two reported prices (no invented path); the SEC card states the real approval date.
- [x] Real assets: none in the fable (user decision); the mirror's evidence is real and sourced (S5, S6).

### Evidence and editorial
- [x] All claims sourced (S1–S6), event dates and the date checked recorded.
- [x] Conditional claims visibly conditional ("kadang", "rata-rata", "±30 menit kemudian").
- [x] No CTA.

### Runtime and implementation
- [x] Narration 72,36 s (audio measured); render 75,0 s including the 2 s outro and the tail.
- [x] ffprobe: 1080×1920, 30 fps, H.264 + AAC 48 kHz stereo.
- [x] Loudness −14,3 LUFS integrated, LRA 2,9 LU, true peak −1,2 dBFS (render target ≈ −1,5; slightly hotter after the AAC encode, as in earlier episodes).
- [x] blackdetect: only the planned dip into the FUD card (32,13–32,30 s) and the outro. `npm run validate` passed inside the render.
- [x] Safe zones: micro caption at y 384, headlines 452–640, key visuals inside y 250–1570; checked on stills and seam strips.
- [x] Numbers verified: 22% (22 ± 4%, average), 3.568 → 3.301 = −7,5%, retraction 86 min after the report, ">$1.000", 9 and 10 Jan 2024.

### Visual and sound inspection
- [x] Stills across every beat and every seam (before/mid/after, 52 frames from the MP4); first 3 s and last 2 s checked; 1 fps contact sheet of the MP4.
- [x] Pace (`npx tsx scripts/pace.ts output/alarm-palsu.mp4 --outro 2`), final render:

| Measure | Result | Target |
|---|---|---|
| Longest still stretch | 0,83 s | ≤ 1,5 s |
| Still stretches over 1,5 s | none | none (≤ 2 marked thesis holds) |
| Still time | 22,1% | ≤ 25% |
| Visual events | 31,2/min, median gap 1,83 s, max 3,8 s | median ≤ 2,5 s, max ≤ 4 s |
| First picture change | 0,40 s | ≤ 1 s |
| Hard changes (info) | 59,2/min | — |

  The first render failed: still time 26,8%, first change 2,9 s, gaps of 4,2 s (8,7–12,9) and 4,9 s (65,1–70,0). Fixes, each on a spoken word:
  - a push toward the beak on "ngerebut" (since 17 Dec: the cut-in to the scorpion on "makanan", with no photos);
  - a push onto the scorpion on "kalajengking";
  - stronger drifts on the twist, the notebook, the chart and the SEC card;
  - a move to the bubble on "beredar", then down to the crowd on "stop";
  - a push to the account line on "resmi", back to the whole card for DIBOBOL;
  - a cut-in to the meerkat holding its food on "tanya satu hal", back wide on "ada"; the dashed hawk dissolves on "cuma suaranya".
  Motion blur on the new pushes was lowered after the seam check (the pull-back at 3,4 s had 5 frames of heavy blur). No thesis holds were needed.
- [x] The dive (user request, 17 Dec 2026): each meerkat freezes upright for 3 frames, sprints low and bounding to the edge of its burrow, then goes in head first, rump and tail last, one at a time per hole, clipped to the hole's mouth with a puff of sand; on the guard and the theft the last one in pushes its head back out to watch. In the twist the group dives on the first hawk and stays down while the second passes (it used to pop out between the two).
- [x] Living frame: the desert drifts in every shot; the subject acts on the words (calls, dives, the drop, the swoop, the switch, the pie, the coins, the stamps); the headlines land and hold. Seams have causes, in 5 kinds: hard cuts on sentences, tilt (sky → sand), zoom through the beak into the name card, morph in place (desert → line world), whips to the cards.
- [x] Motion watched in a full render: **NOT REVIEWED by eye** (this environment can't play video). Motion was measured with the pace gate and checked on the 1 fps contact sheet and the seam strips.
- [x] Sound: an original synthesised score (`scripts/score-alarm-palsu.ts`), 13 synthesised drongo calls, about 45 effects from the house pack on picture events (`Sound.tsx`). Narration intelligible in the mix (ducked bed).
- [x] Single dominant visual per beat.
- [x] Camera moves motivated by the words (see the fixes above).
- [x] Polarity: day desert → dark name card → navy line world → dusk desert, each at an argument turn.
- [x] Brand: official logo, house fonts, blue for calls and rings; red only for the false alarms and the stamps.

## Scores (1–5; any score below 4 → targeted revision and re-check)
| Hook | First 12 s | Real-world opening | Educational payoff | Reward ladder | Understanding | Hierarchy | Camera | Transitions | Rhythm | Brand | Factual accuracy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4 | 5 | 4 | 5 | 4 | 5 | 4 | 4 | 4 | 4 | 5 | 5 |

## Known limitations
- The voice is "Ricki New" (the user's take), not the usual "Ongky Himawan – Calm, Deep".
- The two photos were dropped (17 Dec 2026), so no photo credit is needed.
- Motion not watched by eye (see above).

## Fixes completed and rechecked
- Pace fixes and blur reduction (above); the two headline overlaps (above).
- Camera keys out of order on the real take (two keys clamped with Math.min).

## Final verified artifact path
`output/alarm-palsu.mp4` (75,0 s), cover `output/alarm-palsu-cover.jpg` / `-cover-grid.jpg`.
