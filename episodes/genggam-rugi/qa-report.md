# QA report — genggam-rugi

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PENDING
Visual-quality audit result: PENDING

## Part A — Retention audit (retention rules, Rules 3, 6, 9)

### Script audit (before voice; times estimated at 150 wpm until the take is aligned)
- [x] 1. Hook: a stranger can say what is at stake. "Monyet ini ketangkep. Nggak ada yang ngiket dia. Dia sendiri yang nggak mau lepas." (0–5 s): a free animal caught by its own grip.
- [x] 2. Evidence by second 5: for this format the evidence of the hook is the picture itself (arm in the coconut, no rope on the monkey). **Format exception:** the real evidence (Odean, CoinGecko) arrives at the mirror (~31 s).
- [x] 3. First payoff by 8–12 s: "…kepalannya nggak muat keluar." (~10–13 s): an open hand fits, a fist doesn't; the trap is the grip.
- [x] 4. Reason to continue: why won't it let go? → twist (~17 s) → name (~22 s) → "Lo kira ini soal monyet?" (~29 s) → does it happen to real investors? → study (~31 s) → how bad is it in crypto? → coin wall (~43 s) → what can I do? → the question (~59 s).
- [x] 5. Concrete nouns: monyet, kelapa, beras, kepalan, pemburu; then akun, koin, puncak, "sepuluh kali lipat". The only term, *loss aversion*, is defined in the next sentence.
- [x] 6. Cut test: the "kita rela ambil risiko lebih besar" line, "Ada cerita lama", "Jadi" bridges and the cost line were cut (197 → 168 words). Nothing repeats the hook.
- [x] 7. Promise/payoff: the opening "dia sendiri yang nggak mau lepas" is answered by "Cukup buka tangannya" and the viewer's own version, the question.
- [x] 8. Truth test: the fable is told as a story (no claim about real hunting); 1.5× is US stocks 1987–1993 (the card says so); Bitcoin: "polanya juga ketemu", not "selalu"; 47/100 dated 11 Des 2026 on the card; the close says "bukan soal jual atau tahan" (no advice).
- [ ] 9. Silent test: planned (the fist in the coconut, the 1.5× bars, the coin wall, the 10× climb carry the beats muted). Checked at Gate 2 stills.
- [x] 10. Share reason: the friend still holding a 2021 coin "nunggu balik modal".

### Viewer-value gate (directive §10, before animation)
- [x] Opening understandable within three seconds
- [x] The audience has a reason to care (revealed at the mirror; variant A headline gives it at frame 0)
- [x] A meaningful early payoff (how the trap works, ~12 s)
- [x] Each section contributes new information
- [x] The central mechanism is explained clearly (fable = mechanism; the study and the coin wall = it is real and deep)
- [x] No sentence can be removed without reducing understanding
- [x] The final insight is worth remembering (the fresh-money question)
- [x] The viewer would feel the video delivered what it promised
- [x] No follow/save/share request; the payoff is the last content beat

### Retention ladder (estimated)
- [x] 0 s caught with no rope · 6 s the trap · 10 s fist ≠ hole · 14 s hunter, still gripping · 17 s twist · 22 s the name + "dua kali" · 29 s mirror · 31 s 10.000 akun, 1,5× · 39 s Bitcoin too · 43 s 47/100 under −90% · 50 s ×10 to break even · 55 s callback · 59 s the question
- [x] Specific bridges ("Lo kira ini soal monyet?", "Di crypto, kelapanya lebih dalam")
- [x] No second intro; caveats at the claim (study scope and data date on the cards)
- [x] Final frame (the open hand, rice falling, back to the coconut) echoes the first

### Rejection gates (any YES = rewrite before animating)
- [ ] Hook's promised consequence cannot be supported — NO
- [ ] First frame lacks an understandable subject/stake — NO
- [ ] Opening is only an animated logo or meaningless 3D — NO
- [ ] Nothing recognisably real in the first 3–8 s — **YES by design (format exception, needs the user's OK at Gate 1)**
- [ ] No tangible proof or educational return by ~8–12 s — NO (the trap mechanism)
- [ ] Script repeats context or pads with generic questions — NO
- [ ] Animation is a deck of disconnected diagrams — NO (one fable world, one mirror world, one spine object: the fist)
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
