# QA report — rekap-2026

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PENDING
Visual-quality audit result: PENDING

## Part A — Retention audit (retention rules, Rules 3, 6, 9)

### Script audit (before voice generation; draft 21 Dec 2026, times estimated at ~4,6 syllables/s)
- [x] 1. Hook: "Rapor investasi dua ribu dua puluh enam. Empat aset, cuma satu yang naik. Dan itu bukan emas." (0–7 s). Stake: three of four popular assets lost money this year, including gold.
- [x] 2. Evidence by 5 s: the four named rows with their real lines drawing; "cuma satu yang naik" (3 s).
- [x] 3. First payoff by 8–12 s: Bitcoin's year, "Januari sempat sembilan puluh tujuh ribu dolar. Lima Februari, jatuh empat belas persen sehari" (8–15 s), "minus empat puluh delapan" (16 s).
- [x] 4. Reason to continue: elimination (BTC no → IHSG no → "Tinggal dua. Salah satunya emas" 29 s → gold no → "Jadi yang naik cuma saham Amerika" 42 s), then "Tapi rapor ini belum adil. Lo belanja pakai rupiah." (51 s) re-opens it, paid at 61–68 s.
- [x] 5. Concrete nouns: rapor, nilai, sehari, rekor, deposito, rupiah, dolar. "MSCI" and "The Fed" are named as the trigger only; the pins say what they did ("usulan MSCI turunkan status pasar", "calon ketua The Fed").
- [x] 6. Cut test: no greeting, no "di video ini"; each asset gets one number and one day. Dropped: BTC's December low and IHSG's January halts (pins only), "Bulan ini" before the rupiah record.
- [x] 7. Promise/payoff: the hook asks which one rose (answered 42 s); the rapor returns at the end recalculated in rupiah, and the last line gives the rule.
- [x] 8. Truth test: causes are worded as timing ("setelah usulan MSCI", "setelah Trump pilih calon ketua The Fed"); the 5 Feb crash gets no cause (disputed); "sekitar" on gold's −9,5 to −10,8% day and on the deposito; the deposito is labelled "bunga LPS, setelah pajak" on screen; rounded numbers match `evidence/scoreboard.json`.
- [x] 9. Silent test (Gate 2 stills, sound off, 21 Dec 2026): frame 0 reads "RAPOR INVESTASI 2026" over a report card with four rows and empty "?" grades; by 4 s "cuma 1 dari 4 yang naik". Each chart carries its dated pins (97 ribu dolar 14 Jan; −14% sehari 5 Feb; −11,6% sehari 16 Okt + "terparah sejak 1998"; rekor 5.595 dolar 29 Jan; sekitar −10% sehari 30 Jan + the Trump line) and its grade in the headline. "Belum adil / nilainya masih dalam dolar" with "$"/"Rp" pills, the kurs ruler ($1: Rp16.782 → Rp18.423, "+9,8% dolar naik"), the re-graded card, and "Hasil = harga aset + kurs" carry the twist and payoff without the voice. Motion NOT REVIEWED (stills only).
- [x] 10. Share reason: the friend who says "harusnya taruh di emas" or who compares their crypto loss with a dollar chart.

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
