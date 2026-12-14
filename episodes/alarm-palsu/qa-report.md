# QA report — alarm-palsu

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PENDING
Visual-quality audit result: PENDING

## Part A — Retention audit (retention rules, Rules 3, 6, 9)

### Script audit (written before voice; times estimated at 2,5 words/s)
- [x] 1. **Hook:** frame 0 is the real drongo photo under "JUAL GARA-GARA KABAR SERAM?", and the narration "Burung ini ngerebut makanan meerkat tanpa nyentuh. Cukup satu teriakan." (0–4 s). The stake: losing what you hold to a sound.
- [x] 2. **Evidence by 5 s:** the real photo (0–2 s); then the guard's real job, shown with a real hawk and its shadow (4–10 s). Numbers come later (format exception): ">1/5" at ~26 s, the 2014 report at ~38 s.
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

### Retention ladder (estimated; re-measured on the take)
- [x] About every 5–10 s:

  | Time | Reveal |
  |---|---|
  | 0 s | real drongo photo + "JUAL GARA-GARA KABAR SERAM?" |
  | 3 s | "Cukup satu teriakan" |
  | 7–10 s | the guard: real hawk, shadow, everyone runs |
  | 12–15 s | scorpion; the fake call, "langitnya kosong" |
  | 16–18 s | food dropped, the drongo eats |
  | 19–22 s | it switches voice, even the victim's own |
  | 23–25 s | twist: the lie works because the calls are often true |
  | 26–28 s | ">1/5" of its food |
  | 29–35 s | FUD |
  | 36 s | mirror |
  | 38–47 s | 2014: −7,5% in 30 min, retracted |
  | 47–57 s | 2024: "buruan", from the real SEC account, hacked |
  | 57–62 s | callback: the meerkats that stop running; the real hawk |
  | 62–70 s | the question |
- [x] Re-hooks: "Kalau suaranya nggak mempan, dia ganti suara" (~19 s, paid ~21 s); "Lo kira ini soal meerkat?" (~36 s, paid 38–47 s); "Suaranya juga bisa ganti" (~47 s, paid by ~55 s).
- [x] Specific bridges ("Tapi kalau ada meerkat dapat kalajengking…", "Suaranya juga bisa ganti…"); no generic ones
- [x] No second intro; caveats at the claim ("kadang", "lebih dari seperlima", "lalu beritanya ditarik", the 10 Jan note)
- [x] Final frame echoes the first: the drongo on its branch, the sky empty, the sand without a shadow

### Rejection gates (any YES = rewrite before animating)
- [ ] Hook's promised consequence cannot be supported — NO
- [ ] First frame lacks an understandable subject/stake — NO
- [ ] Opening is only an animated logo or meaningless 3D — NO
- [ ] Nothing recognisably real (photo, logo, chart, document) in the first 3–8 s — NO (real drongo photo at 0–2 s; real meerkat photo on "Kalahari", pending the user's file)
- [ ] No tangible proof or educational return by ~8–12 s — NO
- [ ] Script repeats context or pads with generic questions — NO ("Lo kira ini soal meerkat?" is the format's mirror turn)
- [ ] Animation is a deck of disconnected diagrams, not a causal story — NO (one tree, one call, one shadow from first frame to last)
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
