# QA report — cetak-uang

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PENDING
Visual-quality audit result: PENDING

## Part A — Retention audit

### Script audit (Gate 1 draft, 6 Dec 2026; times estimated at ~2.5 words/s, to be re-measured on the take)
1. **Hook** ✓
   - "Rupiah kan dicetak sendiri. Kenapa nggak bagi satu miliar ke semua orang?" (0–4.6 s).
   - Frame 0: "Rupiah 1 miliar per orang?".
   - A stranger can say: why can't the country print everyone rich?
2. **Evidence by 5 s** ✓
   - "Tapi Indonesia pernah nyetak gila-gilaan" from ~4.6 s, with the real inflation bars (Nov 2026: 3,01%, BPS) on screen.
   - The 635% tower lands on its word at ~8–10 s.
3. **First payoff by 8–12 s** ✓
   - The answer to the question: prices exploded, 635% in 1966 (~10 s).
   - The why starts at ~10.6 s (the kampung) and lands at ~19 s ("Sekarung jadi sepuluh juta").
4. **Reason to continue** ✓
   - why can't we? → 635% → why do prices rise? → the kampung (10.6–19.6 s);
   - → the rule (19.6–26.6 s);
   - → re-hook "Di crypto, mesin cetaknya bisa lo cek" (~26.6 s), paid at once by Bitcoin's lock and fully by the check (~42–50 s);
   - → is locked good? → the limit (−27%);
   - → so what do I do? → the check.
5. **Concrete nouns** ✓
   - Rice sacks, banknotes, a price tag, a kampung, a printing press with a lock, two coin cards.
   - "Beredar" and "maksimal" are the two words a coin page actually shows.
6. **Cut test** ✓
   - 124 words; each sentence adds a step.
   - Cut: the reason for 1960s printing ("buat bayar belanja negara", now a marker note), Germany/Zimbabwe, the rupiah's 11.5% cash growth (misleading alone).
7. **Promise/payoff** ✓
   - The opening asks why printing doesn't make everyone rich.
   - The rule answers it, and the ending applies the same rule to coins ("nambah lebih cepat dari pembelinya, harganya yang ngalah").
   - The final frame repeats the rule's race under the two coin cards: uang vs barang becomes koin vs pembeli, "harga ngalah ↓" (a visual callback).
8. **Truth test** ✓
   - The 1966 figure is the standard annual one.
   - The kampung is labelled ilustrasi.
   - "Dikunci bukan berarti naik terus", with a dated −26.9% (Binance closes 2 → 5 Dec 2026).
   - No prediction for any coin; Dogecoin is shown factually (no maximum, ~3.3% a year), not as a sell call.
   - "Bukan saran investasi" goes in the caption.
9. **Silent test** ✓ on the Gate 2 stills (`previews/cetak-uang/`, 6 Dec 2026); motion NOT REVIEWED
   - 0–5 s: the headline and the rolling 1 miliar.
   - The tower (635%) beside the sliver (3,01%).
   - Tags 1 jt → 10 jt over the same 10 sacks.
   - A lock on Bitcoin's press with 20,12 jt / 21 jt.
   - Red candles −27%.
   - Two cards, beredar vs maksimal, and the race koin vs pembeli.
   - Added after the first sheet: the kampung title "10 karung, uang Rp10 juta / Sekarung Rp1 juta", so the kampung reads without sound.
10. **Share reason** ✓ The friend who says "cetak aja uangnya", or the one who says Bitcoin can only go up because it's limited.

### Hook checks (2 Dec 2026 rule)
- **Context:** "Rupiah kan dicetak": the topic noun is the first word, the same as the frame-0 headline ✓.
- **Lean by ~3 s:** "satu miliar" at ~2.6 s ✓.
- **Snapback by ~5 s:** "Tapi Indonesia pernah…" at ~4.6 s ✓.

### Viewer-value gate
- [x] Understandable within three seconds.
- [x] A reason to care.
- [x] An early payoff by ~10 s.
- [x] Each section adds new information.
- [x] The mechanism is shown.
- [x] No removable sentence.
- [x] Worth remembering (a rule and a check).
- [x] Delivers the promise; no follow/save/share request.

### Rejection gates
All NO at script stage.
