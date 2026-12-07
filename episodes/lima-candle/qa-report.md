# QA report — lima-candle

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PENDING
Visual-quality audit result: PENDING

## Part A — Retention audit

### Script audit (Gate 1 draft, 7 Dec 2026; times estimated at 6.8 syllables/s, to be re-measured on the take)
1. **Hook** ✓ "Lima candle yang katanya wajib lo hafal" (0–1.7 s). Frame 0: "5 candle wajib hafal?" over the five shapes. A stranger can say: the famous patterns are being put to the test.
2. **Evidence by 5 s** ✓ "Kami uji setahun data Bitcoin" (~2–4 s), with the real BTC 1h year on screen and the 8.760 count.
3. **First payoff by 8–12 s** ✓ "sendirian, semuanya lempar koin" (~4.3–6 s), then "Hammer… cuma separuh yang naik" (~6.4–10 s) with 66/131.
4. **Reason to continue** ✓
   - all five? → one number per candle (6–22 s);
   - "Tapi ada satu hal yang ngubah angkanya: tempatnya" (~22.5 s) is a re-hook, paid at ~26–30 s ("enam dari sepuluh");
   - then "is that sure?" ("bukan jaminan");
   - then "so what do I do?" (the check, ~34–39 s).
5. **Concrete nouns** ✓ candles (drawn), a coin, a tally, a line on a real chart. "Titik terendah dua hari" is said plainly.
6. **Cut test** ✓ 98 words, one candle per line. Cut: pattern explanations (the shapes are drawn instead), the reference's "save this video" CTA.
7. **Promise/payoff** ✓ The opening says "wajib lo hafal"; the payoff answers "jangan cuma hafal bentuknya, cek dulu dia muncul di mana".
8. **Truth test** ✓
   - every number is from `evidence/analyze.py`;
   - "lempar koin" means 49–51% (doji 46%, with a smaller median move);
   - "sekitar enam dari sepuluh" with "bukan jaminan" (grid 51–63%);
   - no claim of profit; "right" is defined on screen as the close 6 h later.
9. **Silent test** — pending stills.
10. **Share reason** ✓ The friend who sends candle cheat sheets, or who just bought a hammer in the middle of a range.

### Hook checks (2 Dec 2026 rule)
- **Context:** "Lima candle": the topic noun is in the first two words, as on frame 0 ✓.
- **Lean by ~3 s:** "wajib lo hafal… setahun data Bitcoin" ✓.
- **Snapback by ~5 s:** "sendirian, semuanya lempar koin" at ~4.3 s ✓.

### Viewer-value gate
- [x] Understandable within three seconds.
- [x] A reason to care.
- [x] An early payoff (~5 s).
- [x] Each section adds new information.
- [x] The mechanism (place vs shape) is shown with data.
- [x] No removable sentence.
- [x] Worth remembering: a one-question check.
- [x] Delivers the promise; no follow/save/share request.

### Rejection gates
All NO at script stage.
