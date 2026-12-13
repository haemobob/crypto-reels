# QA report — lampu-umpan

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PENDING
Visual-quality audit result: PENDING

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

### Layout (CLAUDE.md)
- [ ] No text over graphics in any frame, including camera moves and crossfades
- [ ] Nothing darkens, crops or covers the graphics to make room for text
- [ ] Source images shown whole first, then zoomed only on the narrated part
- [ ] Opening title centred, rising in; no date/press tag above it; no logo before the hook

### Opening (cryptonite-openings.md)
- [ ] Statement → real anchor → designed card/diagram → abstract graphics, in that order
- [ ] Highest available level of the asset hierarchy used (real photo/logo/document over abstract)
- [ ] Opening motion restrained: push-ins, card reveals, light sweeps, reframing; no hero move or spectacle
- [ ] Each real asset sourced in `sources.md` (origin, date, licence basis); third-party logos/photos unaltered, no implied endorsement; news-style panels don't imitate a publisher's masthead

### Demonstration and sound-off (directive §6–8)
- [ ] Every important graphic demonstrates the spoken mechanism; decorative animation removed
- [ ] Main idea understandable muted: headlines, progressive labels, visible cause and effect, uncrowded
- [ ] Simulations labelled SIMULASI/ILUSTRASI on screen while shown; nothing simulated passes as real market data
- [ ] Real assets used where they add credibility; missing ones were requested, not faked

### Evidence and editorial
- [ ] All claims sourced; event dates and date checked recorded
- [ ] Conditional claims are visibly conditional
- [ ] CTA factually represents an existing asset or offer

### Runtime and implementation
- [ ] Duration measured from audio and render
- [ ] Output 1080×1920, 30fps, intended codecs (verified by ffprobe)
- [ ] No missing assets, 0-frame/negative-length clips, scene gaps, or audio tails
- [ ] Safe zones and fonts checked at mobile preview size
- [ ] Numbers and labels verified, including qualifiers

### Visual and sound inspection
- [ ] Stills across every beat; every transition before/mid/after; first 3 s and last 2 s at full resolution
- [ ] Pace (`npm run pace -- <id>`): still time __% (≤ 25%) · longest still __ s (≤ 1.5 s; thesis holds listed) · median event gap __ s (≤ 2.5 s), max __ s (≤ 4 s) · first change __ s (≤ 1 s)
- [ ] Living frame: every shot has a moving world, a subject acting, and words that land and hold. Seams have causes, using 3–5 kinds. No void with floating cards, no fade-in-and-park, no breathing loops (`reel-motion` skill).
- [ ] Motion watched in a full render: YES / NOT REVIEWED (never claim motion was checked from stills alone)
- [ ] Sound synchronized to emphasis and narration intelligible
- [ ] Single dominant visual concept per beat
- [ ] Camera move meaningfully motivated
- [ ] Polarity switches have semantic purpose
- [ ] Brand consistency and licensed assets checked

## Scores (1–5; any score below 4 → targeted revision and re-check)
| Hook | First 12 s | Real-world opening | Educational payoff | Reward ladder | Understanding | Hierarchy | Camera | Transitions | Rhythm | Brand | Factual accuracy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | | |

## Known limitations

## Fixes completed and rechecked

## Final verified artifact path
