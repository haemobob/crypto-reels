# QA report — dua-sentuhan

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PENDING
Visual-quality audit result: PENDING

## Part A — Retention audit (retention rules, Rules 3, 6, 9)

### Script audit (before voice generation; draft 2, 24 Dec 2026, 106 words, times ESTIMATED at 45 s)
- [x] 1. Hook: "Venus flytrap nggak nutup di sentuhan pertama." with the headline "Bitcoin nembus? Jangan hap dulu." from frame 0.
- [x] 2. Evidence: the drop lands on a hair and the trap stays open (1.8 s); the real August 2026 candles from 7.5 s.
- [x] 3. First payoff: "Bisa aja itu cuma tetes hujan. Sentuhan kedua? Hap!" (3–6.5 s): why it waits, and what it waits for.
- [x] 4. Reason to continue: "lo beli Bitcoin di sentuhan ke berapa?" (7.5 s) → 220 (10.5 s) → 99 back the same day (15 s) → named fakeout (19 s) → the second touch is the 07.00 close (20.5 s) → "Udah aman? Belum." (25.5 s, re-hook, paid in 2 s) → exit rule (30.5–36 s) → its price (36 s) → question (40.5 s).
- [x] 5. Concrete nouns: tetes hujan, sentuhan, buka lagi; the 20-day high is a sheet of glass, a poke is a wick through it.
- [x] 6. Cut test: 128 → 106 words. Cut: "Dia ngitung", the 30-second detail, "banyak yang beli di sentuhan pertama" (now a question to the viewer), "belum tentu mangsa". Added one useful fact: the daily candle closes at 07.00 WIB.
- [x] 7. Promise/payoff: the first touch / second touch of line 1 is the closing question.
- [x] 8. Truth test: 220 and 99 counted from Binance daily data (Oct 2017 – Sep 2026); "empat dari sepuluh" = 51 of 121 (42%); "kira-kira setengah" = −24,0% → −12,7%, with its cost said first ("rugi kecil lebih sering"); the script never says waiting for the close wins more often (it doesn't: 43% lower a week later either way).
- [x] 9. Silent test (checked on stills of the 3D opening): headline, drop on a hair with a "1", fly on a hair with a "2", the snap, the poke through "$81.273", 220 → 99 in red.
- [x] 10. Share reason: the friend who buys every breakout candle.

### Viewer-value gate (directive §10, before animation)
- [ ] Opening understandable within three seconds
- [ ] The audience has a reason to care
- [ ] A meaningful early payoff
- [ ] Each section contributes new information (answers a question, reveals a mechanism, creates the next question)
- [ ] The central mechanism is explained clearly
- [ ] No sentence can be removed without reducing understanding
- [ ] The final insight is worth remembering (practical check / mental model / distinction / warning)
- [ ] The viewer would feel the video delivered what it promised
- [ ] No follow/save/share request; the payoff is the last content beat

### Retention ladder
- [ ] A concrete fact, reveal or causal step about every 5–10 s (list them with times)
- [ ] Generic bridges ("Tapi tunggu dulu", "Dan bukan cuma itu") replaced with specific ones
- [ ] No second intro at 8–15 s; caveats sit at the claim, not only at the end
- [ ] Final frame answers or echoes the first question; CTA and brand ending short

### Rejection gates (any YES = rewrite before animating)
- [ ] Hook's promised consequence cannot be supported
- [ ] First frame lacks an understandable subject/stake
- [ ] Opening is only an animated logo or meaningless 3D
- [ ] Nothing recognisably real (photo, logo, chart, document) in the first 3–8 s
- [ ] No tangible proof or educational return by ~8–12 s
- [ ] Script repeats context or pads with generic questions
- [ ] Animation is a deck of disconnected diagrams, not a causal story
- [ ] Final answer does not fulfil the first question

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
