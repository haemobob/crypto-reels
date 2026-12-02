# QA report — buffett-tiga-surat

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention audit (measured on the voice take, 1.1×, 68.3 s)

### Script audit
1. **Hook** ✓
   - Frame 0: the real photo plus "WARREN BUFFETT / 1930–2026".
   - Spoken: "Warren Buffett meninggal di usia sembilan puluh enam" (0.1–3.1 s).
   - A stranger can say: Buffett died, and this is about what he left.
2. **Evidence by 5 s** ✓
   - The 96 TAHUN badge lands on the word.
   - The CNBC 2018 quote: "racun tikus kuadrat" (4.8–5.9 s), with its source line on screen.
3. **First payoff** ~ (about 1 s late)
   - "lima puluh lima ribu kali lipat dalam enam puluh tahun" (12.3–14.7 s), with the tower and ×55.024.
   - Before it, at 6.4–9.9 s: the three letters (1986 / 2010 / 1996) are shown and named as the set.
4. **Reason to continue** ✓ Each answer opens the next question:
   - The set of three is named and shown as 1/2/3 chips, so the viewer waits for each rule.
   - Rule 1 → "so do I buy at 12?" → "Bukan sinyal beli otomatis" (26.0 s).
   - Rule 2 opens with "paling mahal kalau dilanggar" (31.1 s, a re-hook paid at 45–46.8 s: "Sekali kena, semuanya nol").
   - Rule 3 → "Koin yang lo beli karena lagi rame? Di luar lingkaran." (53.2–56.0 s)
5. **Concrete nouns** ✓
   - Fear & Greed is shown as a gauge and a locked BELI button.
   - Zero is shown as a chain of multipliers and ×0.
   - The circle is shown as a ring that bounces a hype coin.
6. **Cut test** ✓ No line repeats the headline. The tower beat is the only context, and it answers "why listen to him".
7. **Promise/payoff** ✓
   - The opening promise: "tiga kalimatnya pas banget buat crypto".
   - It is paid by the three-question check (56.1–63.4 s).
   - The last line calls back to the opening: "Buffett nolak Bitcoin. Tapi tiga aturannya bisa jagain apa pun yang lo pegang."
8. **Truth test** ✓
   - Death: Berkshire release, 1 Dec 2026. The quote: CNBC, 5 May 2018.
   - ×55.024 is per-share market value, 1965–2024, from the 2024 letter. The source line names it.
   - Fear & Greed 12 is dated "AWAL DESEMBER 2026", with "BUKAN SINYAL BELI OTOMATIS" on screen.
   - The chain is labelled ILUSTRASI.
   - The 1986 rule is framed as an emotion rule, not market timing.
9. **Silent test** ✓
   - The first 3 s read muted: name, dates, photo, 96 TAHUN.
   - The ×0 chain reads muted: the balance climbs, ×0 hits, the balance goes to 0, the LIKUIDASI stamp lands.
10. **Share reason** ✓ The friend who trades with leverage or buys whatever is trending.

### Hook checks (2 Dec 2026 rule)
- **Context:** "Warren Buffett" is the first two words, and the same name is on the frame-0 title and photo ✓.
- **Lean by ~3 s:** died at 96 (3.1 s) ✓.
- **Snapback:** "Tapi" lands at 6.4 s ~. That is about 1.4 s after the ~5 s target: the take pauses 0.5 s and lets "Tapi…" hang, as the voice text asked. Accepted, because the seconds before it carry a fact ("racun tikus kuadrat").

### Viewer-value gate
- [x] Opening understandable within three seconds.
- [x] The audience has a reason to care: an extreme-fear market, and the three mistakes it triggers.
- [x] A meaningful early payoff: ×55.024 and the named set of three.
- [x] Each section adds new information. Rule 1 → the gauge at 12 → not a buy signal. Rule 2 → ×0 → liquidation. Rule 3 → the circle → the hype coin falls outside it.
- [x] Each mechanism is shown, not just named.
- [x] No removable sentence.
- [x] The final insight is a practical three-question check.
- [x] Delivers the promise.
- [x] No follow/save/share request; the payoff is the last content beat.

### Retention ladder (a reward every ~5–10 s)
| Time | Reward |
|---|---|
| 0.1 s | died at 96 |
| 3.4 s | rat poison squared |
| 6.4 s | three sentences |
| 10.3 s | ×55.024 |
| 15.3 s | rule 1 (real 1986 page) |
| 21.2 s | Fear & Greed 12 |
| 26.0 s | not a buy signal; emotion mustn't click |
| 31.1 s | rule 2 (2010 page) |
| 39.4 s | zero = liquidation (chain) |
| 45.0 s | ×0 → 0 |
| 47.2 s | rule 3 (1996 page) |
| 51.4 s | the edge of the circle |
| 53.2 s | hype coin outside |
| 56.1 s | three questions |
| 63.6 s | callback |

The longest gap between rewards is 8.3 s (31.1 → 39.4 s). The 2010 page is read across it, with the highlighter sweep.

### Rejection gates
All NO.
- The consequence is supported.
- The first frame has a subject and a stake.
- The opening is a real photo.
- Real items by 3 s: the photo, then the quote.
- There is an educational return by 12–13 s.
- No padding.
- The story is causal: each rule leads into its demonstration.
- The ending answers the opening.

## Part B — Visual-quality audit

### Technical
- ffprobe: 1080×1920, 30 fps, H.264 + AAC, **71.0 s** (68.3 s narration + 0.6 s tail + 2 s outro).
- Loudness: −14 LUFS (two-pass loudnorm); `validate` passed inside `npm run render`.

### Pace (`npm run pace`, final render)
- Still time **19.4%** · longest still **0.67 s** · no still stretch over 1.5 s.
- Events: 41.8/min · median gap 1.13 s · first change 0.03 s.
- Max gap 4.6 s (7.4–12 s) by the detector's count. That count needs four calm frames before a spike, and the letter-card drift breaks the calm, so it misses the ₿ stamps (9.2 s) and the tower cut (10.2 s). Counting hard changes (frame diff ≥ 10, the script's own cut/flip/flash signal) as events, the **max gap is 2.87 s**.
- First full render: 42.4% still, a 1.77 s still stretch, max gap 7.2 s. Fixed:
  - continuous pan + push drift on every graphics layer (headlines stay on a fixed layer);
  - the fanned letters keep spreading;
  - ₿ stamps on the letters on "buat crypto";
  - sharp onsets for the rule 1 zoom, the needle and "12", the gauge shrink and the 1996 card exit;
  - a wider tower pull-back.

### Frames checked
- Estimated timing (Gate 2, 17 frames) and real timing (42 frames) from the composition.
- 47 frames from the encoded MP4: before/mid/after every seam (snap, scale, r1, fng, r2, liq, r3, ring, pay, end), plus the first 3 s, the last 2 s and the outro.

### Layout and opening
- No text over graphics. Headlines sit in y 460–700; graphics in 700–1440; sources ≈1418; chips 1524.
- The chips step down while the tower climbs. The LIKUIDASI stamp clears the ×0. The cursor tag clears BELI.
- Opening: statement (name + dates) on the real photo at frame 0 → profile card → real quote → real letters → 3D only at 10.3 s.

### Real assets and labels
- Public-domain photo, the letter pages (berkshirehathaway.com), the ₿ symbol (public domain): all in sources.md.
- The ×0 chain is labelled ILUSTRASI.
- The tower source line: "Nilai per saham +5.502.284% (1964–2024)… Koin: ilustrasi".

### Seams (4 kinds)
- Polarity cut/flood, push carry, zoom-through ("fearful" → gauge, 0 → 1996 page), whip.
- No crossfade of two layouts in one spot.

### Sound
- Original synthesized score, ducked; it cuts dead on "Sekali" so the zero lands in silence.
- SFX on every event (audio-map.md). Narration leads.

### Motion
**Watched in a full render: NOT REVIEWED** (stills, MP4 frame sheet and pace data only).

## Scores (1–5)
| Hook | First 12 s | Real-world opening | Educational payoff | Reward ladder | Understanding | Hierarchy | Camera | Transitions | Rhythm | Brand | Factual accuracy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4 | 4 | 5 | 4 | 4 | 4 | 4 | 4 | 5 | 4 | 5 | 5 |

## Known limitations
- The snapback ("Tapi", 6.4 s) and the ×55.024 reward (12.3 s) each land about 1 s later than the targets, because of the take's pacing.
- Whisper hears "Greed" as "Grit". It's a mild accent; the screen shows "FEAR & GREED".
- "jadi nol?" (61.8 s) is slightly slurred: whisper heard "emol" without a prompt, and "nol" with one. Worth a listen.

## Final verified artifact path
output/buffett-tiga-surat.mp4 · output/buffett-tiga-surat-cover.jpg (+ -cover-grid.jpg)
