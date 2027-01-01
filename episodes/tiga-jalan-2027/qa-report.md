# QA report — tiga-jalan-2027

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PENDING
Visual-quality audit result: PENDING

## Part A — Retention audit (retention rules, Rules 3, 6, 9)

### Script audit (draft 1, 1 Jan 2027, 109 words; times are estimates until the voice exists)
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
