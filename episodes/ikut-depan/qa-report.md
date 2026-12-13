# QA report — ikut-depan

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PENDING
Visual-quality audit result: PENDING

## Part A — Retention audit (retention rules, Rules 3, 6, 9)

### Script audit (written before voice; times re-checked on the user's second take, 61,81 s)
- [x] 1. **Hook:** frame 0 shows the real procession photo with "BELI KARENA SEMUA BELI?", and the narration "Ulat-ulat ini muter tujuh hari. Padahal makanannya cuma sejengkal." (0–3,7 s). The stake is following the one in front until you go nowhere, with food in reach.
- [x] 2. **Evidence by 5 s:** the real photo (0–2 s), then the drawn ring and the food a hand's breadth below (2–4 s). Fabre's portrait (card "percobaan 30 Januari 1896") follows at 10,1 s. Real money data comes later (the format's exception).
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
  - photo → ring and food → blue thread mouth-to-tail → the circle closes on Fabre's pot → no head → counter to 335 and untouched food;
  - → term card → caterpillars become people → a million dots, only the first few blue → the queue thins → ×13 then −64% bars;
  - → three or four step off on a new blue thread and the ring follows → one person, no queue.
- [x] 10. **Share reason:** the friend who bought a coin because every group was talking about it; the group chat itself.

### Viewer-value gate (directive §10, before animation)
- [x] Opening understandable within three seconds (a line of followers, food in reach, and the headline's question)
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
  | 0 s | real procession photo + "BELI KARENA SEMUA BELI?" |
  | 1,3 s | "tujuh hari" |
  | 2,3 s | hard cut into the drawn ring and the pine branch |
  | 3,7 s | "sejengkal" (the span appears) |
  | 4,5–7,5 s | the thread close-up ("benang sutra") |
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

  The longest gap between reveals is ~5,5 s: the name card and its definition (24,0–30,0 s), held for reading.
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
- [ ] Nothing recognisably real (photo, logo, chart, document) in the first 3–8 s — NO. A real procession photo is on screen at 0–2,3 s, and Fabre's portrait at 10,1 s.
- [ ] No tangible proof or educational return by ~8–12 s — NO
- [ ] Script repeats context or pads with generic questions — NO. "Lo kira ini soal ulat?" is the format's mirror turn, not an empty question.
- [ ] Animation is a deck of disconnected diagrams, not a causal story — NO. One ring runs from the first frame to the last.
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
