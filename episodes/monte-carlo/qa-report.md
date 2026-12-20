# QA report — monte-carlo

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PENDING
Visual-quality audit result: PENDING

## Part A — Retention audit (retention rules, Rules 3, 6, 9)

### Script audit (times measured on the trimmed take, captions.json, 65,14 s)
- [x] 1. Hook: "Roulette ini keluar hitam dua puluh enam kali berturut-turut. Yang rugi, justru yang yakin merah pasti keluar." (0,1–7,0 s): a roulette streak, and the people who bet on the obvious lost.
- [x] 2. Evidence by 5 s: 26 blacks in a row (the strip fills to 26 by 2,5 s); place and year at 7,7–10,3 s.
- [x] 3. First payoff by 8–15 s: "Masalahnya, roda itu nggak punya ingatan. Putaran kedua puluh tujuh, peluang merahnya tetap sama." (15,1–21,3 s, a little after 12 s; the "why" answer arrives with the turn, as in ikut-depan).
- [x] 4. Reason to continue: why they lost → what it's called (21,9 s) → where I do it (27,2 s) → is it true for Bitcoin? (33,0 s) → surprise: partly (38,9–43,5 s) → re-hook "Tapi yang beli di hari hijau itu?" (44,2 s, paid at 46,4–49,9 s) → real example (50,6–58,0 s) → question (58,9 s).
- [x] 5. Concrete nouns: roda, hitam, merah, chip, lima hari merah, hari hijau, sebulan. The only term is the name itself, defined in one line.
- [x] 6. Cut test: the date was shortened to the year, odds and amounts dropped, no "di video ini", no repeated headline.
- [x] 7. Promise/payoff: the opening (red-bettors lost because "it's due") is answered by the closing question ("alasan lo apa, selain udah giliran?"), with the wheel back on screen. (The spoken callback was cut in the user's trim to ~68 s.)
- [x] 8. Truth test: the 1913 story kept to what sources share (research.md); "Bitcoin memang bukan roulette" states the real next-day tilt; both 6/10s are on the same 35 streaks; the Oktober example is a past calculation, not a forecast.
- [x] 9. Silent test: the tally (26), chips piling on red, the 35-streak board splitting 21/14 twice, and the Okt–Nov chart carry the beats muted.
- [x] 10. Share reason: the friend who says "udah turun banyak, pasti mantul".

### Viewer-value gate (directive §10, before animation)
- [x] Opening understandable within three seconds
- [x] The audience has a reason to care (BTC −63% from its high; dip-buying now)
- [x] A meaningful early payoff (the wheel has no memory)
- [x] Each section contributes new information
- [x] The central mechanism is explained clearly (independence vs "it's due"; Bitcoin's small next-day tilt vs no month edge)
- [x] No sentence can be removed without reducing understanding
- [x] The final insight is worth remembering (one question before a dip-buy)
- [x] The viewer would feel the video delivered what it promised
- [x] No follow/save/share request; the payoff is the last content beat

### Retention ladder (measured)
- [x] 0,1 s streak · 3,9 s red-bettors lost · 7,7 s 1913, bets grow · 15,1 s no memory · 20,9 s 18 of 37 · 21,9 s the name · 27,2 s the crypto line · 33,0 s 35 runs · 38,9 s 6th day green 6/10 · 44,2 s re-hook · 46,4 s a month later lower 6/10 · 50,6 s Oktober −30%+ · 58,9 s question
- [x] Bridges are specific ("Masalahnya, roda itu…", "Di crypto, bunyinya:", "Tapi yang beli di hari hijau itu?")
- [x] No second intro; the BTC caveat sits at the claim ("Bitcoin memang bukan roulette")
- [x] Final frame echoes the first: the wheel and the word "giliran"

### Rejection gates (any YES = rewrite before animating)
- [ ] Hook's promised consequence cannot be supported — NO
- [ ] First frame lacks an understandable subject/stake — NO
- [ ] Opening is only an animated logo or meaningless 3D — NO
- [ ] Nothing recognisably real in the first 3–8 s — NO under the 17 Dec rule (motion graphics first; the substantiate beat is the 26-black tally and "1913")
- [ ] No tangible proof or educational return by ~8–12 s — NO (the turn lands at 15,1 s; accepted as in ikut-depan)
- [ ] Script repeats context or pads with generic questions — NO
- [ ] Animation is a deck of disconnected diagrams — NO (one table, one board, one chart; the wheel's results become candles)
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
