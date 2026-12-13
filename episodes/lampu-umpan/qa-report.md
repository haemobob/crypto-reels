# QA report — lampu-umpan

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention audit (retention rules, Rules 3, 6, 9)

### Script audit (before voice; times estimated at the pilot's 2.34 words/s, re-measured at Stage 4)
- [x] 1. **Hook:** frame 0 "UNTUNG 10% TIAP BULAN?" over a glowing lure and a jaw; the snap at ~0.6 s and "Ikan ini nggak ngejar mangsa. Mangsanya yang datang sendiri" (0–4 s). Stake: the light that attracts you is part of the mouth.
- [x] 2. **Evidence by 5 s:** the snap itself (the light is bait) and the pull-back showing the rod and bulb growing from the fish's head (~4–6 s). Real data comes later (format exception, as approved for the pilot).
- [x] 3. **First payoff by 8–12 s:** "Ikan lain ngira itu makanan. Begitu disentuh, hap" (~9.5–12 s): how the trap works.
- [x] 4. **Reason to continue:** teeth (can it get out?) → twist (the light is part of the predator) → name (what is this in money?) → mirror → "awalnya untungnya beneran dibayar" (so where's the trap?) → "dari setoran member baru" → "Masalahnya…" (why it must end) → the collapse → the proof → the question. Each beat answers the last and opens the next.
- [x] 5. **Concrete nouns:** fish, light, mouth, teeth, phone, member, setoran, untung. Only one term ("skema Ponzi"), defined on the spot by the picture and the next line.
- [x] 6. **Cut test:** dropped BitConnect and the named robot-trading cases (a second example), the depth in metres, and "OJK nyatat" (the source is built into the card). Trimmed from 170 to 164 words.
- [x] 7. **Promise/payoff:** the headline asks "untung 10% tiap bulan?"; the ending answers it: such a profit is paid from new members, it must collapse, and the check is "duitnya dari mana?". The final picture (a small fish stopping before the light and turning away) answers "mangsanya datang sendiri".
- [x] 8. **Truth test:** the 10% figure is labelled SIMULASI; "salah satunya skema ini" keeps the Rp120 T from being read as Ponzi-only; "nggak ngejar mangsa" is general (ambush predator), not "never"; no named company is accused.
- [x] 9. **Silent test:** snap → rod and bulb → fish bites → inward teeth → light becomes a phone → dots flow from new members into the mouth and out to old members → crowd ×3, ×31 → the light dies → two bars. Each beat reads muted.
- [x] 10. **Share reason:** the friend or relative in a "profit tetap" group; the family chat that forwards these offers.

### Viewer-value gate (directive §10, before animation)
- [x] Opening understandable within three seconds (bait + jaw + the headline's question)
- [x] The audience has a reason to care (the offer in their own chats; Rp120 T in one year)
- [x] A meaningful early payoff (how the trap works, by ~12 s)
- [x] Each section contributes new information
- [x] The central mechanism is explained clearly (who pays whom, shown as dots)
- [x] No sentence can be removed without reducing understanding
- [x] The final insight is worth remembering ("duitnya dari mana?")
- [x] The viewer would feel the video delivered what it promised
- [x] No follow/save/share request; the payoff is the last content beat

### Retention ladder (measured from captions.json, real take)
- [x] 0.6 s the snap · 4.1 s the lure explained · 11.2 s "hap" · 12.2 s the inward teeth (x-ray) · 16.3 s the twist "Lampunya bukan makanan" · 20.5 s the dive into the light, 23.5 s "Skema Ponzi" (1915 portrait, 1920 promise) · 24.9 s the mirror (fish → people, bulb → phone) · 30.3 s "untungnya beneran dibayar" · 32.2 s "bukan dari usaha" (Rp0) · 34.9 s old members paid from new members' deposits · 37.2 s showing off brings more; 40.9 s the light runs on its prey's money · 43.0 s "Masalahnya" + ×1 → ×3,1 at 49.1 s → ×30,9 at 51.3 s · 54.4 s the light dies · 56.6 s "nggak bisa keluar" · 58.3 s 2022 → Rp120,79 T at 63.5–65.0 s · 66.5 s the question → 70.3 s "duitnya dari mana?". The longest gap between reveals is 5.4 s (24.9 → 30.3 s, which carries the morph and the push to the phone).
- [x] Re-hooks: "Masalahnya, …" at 43.0 s (paid at 51.3 s, ×30) and "Di keuangan, jebakan ini ada namanya" at 20.5 s (paid at 23.5 s).
- [x] Cold-open checkpoints on the real timing: headline and lit lure at frame 0, the snap at 0.6 s; the trap explained 4.1–11.2 s; the inward teeth answer at 12.2 s; the real anchor (1915 portrait) at 21 s, as accepted at Gate 1.
- [x] Specific bridges ("Masalahnya, buat bayar sepuluh persen sebulan…"), no generic ones
- [x] No second intro; caveats at the claim (SIMULASI on the maths, "salah satunya" on the OJK figure)
- [x] Final frame echoes the first (the light in the dark, now refused)

### Rejection gates (any YES = rewrite before animating)
- [ ] Hook's promised consequence cannot be supported — NO
- [ ] First frame lacks an understandable subject/stake — NO
- [ ] Opening is only an animated logo or meaningless 3D — NO
- [ ] Nothing recognisably real (photo, logo, chart, document) in the first 3–8 s — **YES by design**: the format exception the user accepted for the pilot; the first real asset is the 1915 Ponzi portrait (Library of Congress) at 21 s
- [ ] No tangible proof or educational return by ~8–12 s — NO
- [ ] Script repeats context or pads with generic questions — NO
- [ ] Animation is a deck of disconnected diagrams, not a causal story — NO (one light, one mouth, from the first frame to the last)
- [ ] Final answer does not fulfil the first question — NO

## Part B — Visual-quality audit (motion-design rules, sections 4–8, and CLAUDE.md layout rules)

Checked on the final render `output/lampu-umpan.mp4` (pass 3, 13 Dec 2026): a 1 fps contact sheet of the whole film, strips across every seam (−0.2 s / on / +0.2 s), and full-resolution stills of every beat on the real cues.

### Layout (CLAUDE.md)
- [x] No text over graphics in any frame. Fixed on the way:
  - the "makanan?" label sat on the rod; it now sits below-left of the lure;
  - "member baru" collided with the "+10%!" bubble; the label now clears before the bubble;
  - a deposit dot crossed "member lama"; the money path now runs between that label and "setoran";
  - the "hasil usaha" label was cut by the frame edge during a punch-in; the punch was eased.
  The rod and the fish's crown stay below the headline zone in the hook, the twist, the machine, the proof and the ending (camera y chosen per beat).
- [x] Nothing darkens, crops or covers the graphics to make room for text. The name card's blue backdrop is the light the camera dives into, not a scrim.
- [x] The source image (the 1915 portrait) is shown whole on its card, with a slow push.
- [x] Opening title centred, rising in; no date or press tag above it; the corner logo is on from frame 0 (user decision, 21 Oct 2026), with no logo intro.

### Opening (cryptonite-openings.md)
- [x] The opening is statement → fable picture → mechanism. The real anchor (the Library of Congress portrait) arrives at 21 s. This is the analogy format's exception, accepted at Gate 1 as for the pilot.
- [x] Highest available asset level for the anchor: a real public-domain photograph of Charles Ponzi (LoC LCCN 2014711137), logged in `sources.md`.
- [x] Opening motion: the snap on 0.6 s is the hook's subject acting on the word; the camera pulls back once at 4 s.
- [x] Real asset sourced (origin, date, public-domain basis). No third-party logos; no news-style panel.

### Demonstration and sound-off (directive §6–8)
- [x] Every graphic demonstrates the spoken mechanism:
  - the lure pulls the prey in; the teeth point inward (x-ray, in yes, out no);
  - the light is part of the fish; the light becomes a phone;
  - the money moves as dots: deposits travel into the stomach, payouts climb the rod to the phone and land on the old members as +10%;
  - the business behind it is a dashed factory at Rp0;
  - the needed members fill a grid ×1 → ×3,1 → ×30,9; the top rows empty out red;
  - the light dies, the phone shows "Penarikan ditunda", and the stomach fills for the OJK figure.
- [x] Muted: the headlines say the idea (UNTUNG 10% TIAP BULAN? · Bukan makanan / Bagian dari pemangsa · SKEMA PONZI · Untung = setoran member baru · ×30,9 · Rp120,79 triliun · Duitnya dari mana?). Cause and effect is visible as moving dots.
- [x] Simulated data labelled on screen while shown:
  - the SIMULASI pill over the counter for the whole maths beat;
  - "ilustrasi" under the phone.
- [x] Real assets used where they add credibility (the portrait). The OJK figure is a number with its source built into the sub line, not a fake document.

### Evidence and editorial
- [x] All claims sourced in `sources.md`:
  - Ponzi's "50 percent interest in 45 days" (Smithsonian, read in full 13 Dec 2026; Boston Post headline 24 Jul 1920);
  - OJK's Rp120,79 T for 2022, corroborated by Databoks and Bisnis.com, with the earlier task-force counts logged;
  - the anglerfish's lure and inward-pointing teeth.
- [x] Conditional claims are visibly conditional: "salah satunya" / "skema Ponzi salah satunya" on the OJK figure; SIMULASI on the ×30.
- [x] No CTA. The payoff is the last content beat; the outro is the brand line only.

### Runtime and implementation
- [x] Narration 71.49 s (audio measured); render 74.2 s including the 2 s outro and the tail.
- [x] ffprobe: 1080×1920, 30 fps, H.264 + AAC 48 kHz stereo.
- [x] Loudness −14.2 LUFS integrated, LRA 3.2 LU, peak −1.1 dBFS. Score before the master −34.6 LUFS.
- [x] blackdetect: no black frames. No missing assets; `npm run validate` passed inside the render.
- [x] Safe zones: micro caption at y 384, headlines 452–640, key visuals inside y 250–1570; checked on stills.
- [x] Numbers verified: 10% → ×1,1 a month gives ×3,14 at month 12 and ×30,9 at month 36; Rp120,79 T; 1920: 50% in 45 days.

### Visual and sound inspection
- [x] Stills across every beat and every seam (before/mid/after); first 3 s and last 2 s checked at full resolution.
- [x] Pace (`npx tsx scripts/pace.ts output/lampu-umpan.mp4 --outro 2`), final render:

| Measure | Result | Target |
|---|---|---|
| Longest still stretch | 0.73 s | ≤ 1.5 s |
| Still stretches over 1.5 s | none | none (≤ 2 marked thesis holds) |
| Still time | 6.1% | ≤ 25% |
| Visual events | 29.1/min, median gap 1.97 s, max 3.8 s | median ≤ 2.5 s, max ≤ 4 s |
| First picture change | 0.03 s | ≤ 1 s |
| Hard changes (info) | 54.9/min | — |

  The first render failed on three counts:
  - two still stretches: the portrait at 21.2–23 s and the grid at ×1,0 at 44.5–46.4 s;
  - a median event gap of 2.97 s;
  - a longest gap of 6.8 s.

  The second still had a 6.8 s gap at the end and a 4.9 s gap at 35–40 s. Fixes, each on a spoken word:
  - a small push on "lampu";
  - jolts as the trapped fish hits the teeth;
  - a punch to the rod on "bagian dari pemangsa" and a fast pull-out on "pemangsa";
  - a faster Ken Burns on the portrait and a flash on "namanya";
  - a reframe to the paid member on "awalnya";
  - a punch toward the members on "Yang dibayar pamer", then back to the light on "Lampunya";
  - a punch onto the ten people on "sepuluh persen" and a fast zoom-out on "nambah";
  - a push into the stomach on "kerugian";
  - the OJK headline now leaves on the hard cut to the question instead of fading just before it.
  No thesis holds were needed.
- [x] Living frame: the sea drifts (parallax ridges, specks) in every shot and the fish bobs; the subject acts on the words (snap, bite, teeth tilt, rod lights, morph, payouts, grid growth, light off, jaw shut, stomach fill); the headlines land and hold. Seams have causes, in 5 kinds:
  - hard cuts on beats (x-ray, twist, question);
  - a zoom-through flood into and out of the name card;
  - carry across (the first members into the grid);
  - a whip (the red rows back to the fish);
  - pushes and pull-backs inside the one world.
- [x] Motion watched in a full render: **NOT REVIEWED by eye** (this environment can't play video). Motion was measured with the pace gate and checked on the 1 fps contact sheet and the seam strips.
- [x] Sound:
  - 80+ effects on picture events (`Sound.tsx`, house pack `public/sfx/newest`);
  - an original synthesised score (`scripts/score-lampu-umpan.ts`): the glint stops on "hap", F major under the promise, a climb to ×30, silence on "mati";
  - the score is sidechain-ducked under the voice.
- [x] One dominant visual per beat. Each camera move answers a word (what is connected, what is compared, where attention goes).
- [x] Polarity: one dark deep-sea world throughout. The flood of light is the only bright beat, used as the gate into and out of the name.
- [x] Brand: palette, fonts, logo bug, outro line. Assets: a public-domain photo, the house SFX pack and an original score.

## Scores (1–5; any score below 4 → targeted revision and re-check)
| Hook | First 12 s | Real-world opening | Educational payoff | Reward ladder | Understanding | Hierarchy | Camera | Transitions | Rhythm | Brand | Factual accuracy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5 | 5 | 4 (format exception, anchor at 21 s) | 5 | 5 | 5 | 4 | 4 | 4 | 5 | 5 | 5 |

## Known limitations
- Motion has not been watched by eye. The user should watch the MP4 at Gate 3.
- The real anchor arrives at 21 s by design (analogy format, accepted at Gate 1).
- The OJK 2022 total comes via national media quoting OJK and Databoks citing OJK; no standalone OJK PDF with the 2022 total was found.
- Some members on the right sit just outside the 90 px side margin for about 3 s during the push on "Lampunya" (inside the frame, not under text).

## Fixes completed and rechecked
- Gate 2 → real timing: the grid-to-fish whip got 12 frames; the lost members became red outlines; three label collisions were fixed.
- Pace: see the table above (three renders).

## Final verified artifact path
`output/lampu-umpan.mp4` (74.2 s) · cover `output/lampu-umpan-cover.jpg` / `-cover-grid.jpg`
