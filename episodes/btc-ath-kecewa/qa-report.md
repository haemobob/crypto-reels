# QA report — btc-ath-kecewa

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention audit (times from `captions.json`)

### Script audit
- [x] 1. Hook: "Banyak yang nunggu Bitcoin satu juta dolar. Polanya bilang lain" (0.1–5.1 s): the stake ($1M expectations) and the contradiction in one breath; title boxes carry it muted.
- [x] 2. Evidence by 5 s: the real weekly BTC chart as the ridge and the cliffs at the real cycle lows on screen from 3.2 s.
- [x] 3. First payoff: "tiap siklus, naiknya makin kecil" (5.8 s); the unit "dobel" (10.1 s); first number "sembilan kali" (14.1 s).
- [x] 4. Reason to continue: numbers → rule (22.4 s) → what it means in $ (28.7 s) → when (39.9 s) → the $1M test (52.3 s); each answer opens the next.
- [x] 5. Concrete nouns: a ball that bounces lower each time; "dobel" instead of "logarithmic returns".
- [x] 6. Cut test: no repeated headline, no generic bridge; the "realized price" detail stays because it says why $55K is a meaningful start.
- [x] 7. Promise/payoff: the hook's $1M returns at 54.0 s with the count (4.2 vs 3).
- [x] 8. Truth test: "Kalau polanya sama" (48.3 s), "Pola, bukan jaminan" (60.9 s, also on screen); $110K/$220K labelled SIMULASI and the arcs ILUSTRASI while shown.
- [x] 9. Silent test: title boxes + crowd (0–3 s); bounce heights and n× labels carry the shrinking muted; caption box on screen throughout.
- [x] 10. Share reason: the friend posting $1M targets.

### Viewer-value gate
- [x] Opening understandable within three seconds
- [x] A reason to care ($1M expectations)
- [x] Early payoff (the unit and 9× by 14 s)
- [x] Each section adds new information
- [x] Mechanism explained (doublings shrinking ≈ 70%)
- [x] No removable sentence found
- [x] Final insight worth remembering ("hitung dobelnya")
- [x] Delivers the promise
- [x] No follow/save/share request; the payoff is the last content beat

### Retention ladder
- [x] Facts at 5.8 · 10.1 · 14.1 · 16.5 · 18.9 · 21.8 · 24.0 · 27.4 · 30.6 · 33.0 · 36.1 · 38.4 · 41.1 · 44.7 · 49.7 · 57.0 · 60.1 s
- [x] Specific bridges ("Jadi siklus ini", "Mulai dari titik terendah", "Dasar Bitcoin biasanya")
- [x] No second intro; caveats at the claim
- [x] Final frame (pull-back with the gap to $1M) answers the opening; outro ≤ 2 s
- Re-hooks: "Jadi siklus ini, sisa sekitar dua kali dobel" (25.5 s, paid 28.7–39.2 s) and "Kalau polanya sama, puncaknya…" (48.3 s, paid 52.3–60.4 s).

### Rejection gates: none triggered.

## Part B — Visual-quality audit (final render `output/btc-ath-kecewa.mp4`, 29 Nov 2026)

### Technical
- [x] ffprobe: 1080×1920, 30 fps, H.264 + AAC, 67.9 s (65.0 s voice + tail + 2 s outro); loudnorm −14 LUFS; `validate` passed in `npm run render`.
- [x] Fonts loaded; logo on a navy plate from frame 0; outro signature ≤ 2 s.

### Pace (`npm run pace`, outro excluded, 65.8 s)
- [x] Voice at 1.1× (user, 29 Nov 2026), 62.0 s render: still 20.7% · longest still 0.93 s · 42.1 events/min, median gap 1.47 s, max 3.53 s · first change 0.8 s.
- First final render failed (25.4% still, max gap 4.5 s at 15–19.5 s: continuous glides through bounces 2–4). Fixed with a quick move onto each bounce on its year word plus a linear drift, a hold on bounce 4 until "Tiap siklus", and a push-in during the ×0,7 overview; re-rendered.

### Layout and truth
- [x] Caption box at the bottom (y ≈ 1430) clear of the scene's key objects; title boxes only in the hook.
- [x] SIMULASI on the fifth bounce and $110K/$220K, ILUSTRASI on the arcs, "POLA, BUKAN JAMINAN" on screen at 60.9 s.
- [x] All numbers on screen match `sources.md` (9× · 7× · 4,5× · 3× · ×0,7 · $55rb · ≈ $53rb realized · $110rb · $220rb · ±500 HARI · April 2028 · ±akhir 2029 · 4,2× dobel).

### Visual inspection
- [x] Contact sheet every 2.5 s over the whole render; first frame and last frames at full size; stills across 12–26 s after the camera fix.
- [ ] Motion watched in a full render: NOT REVIEWED (checked with stills, the contact sheet and the pace measurement only).

## Scores (1–5)
| Hook | First 12 s | Real-world opening | Educational payoff | Reward ladder | Understanding | Hierarchy | Camera | Transitions | Rhythm | Brand | Factual accuracy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4 | 4 | 4 | 5 | 5 | 5 | 4 | 4 | 4 | 4 | 4 | 5 |

## Known limitations
- The voice is "Zephlyn – Calm Neutral and Measured", not the house voice "Ongky Himawan – Calm, Deep" (the user supplied this take).
- The local fonts lack "→", so labels like "2026 → ?" and "$2 → $1.163" use a thinner fallback arrow.
- A "×0,7" tag is partly cut at the left edge around 27 s as the camera pushes in (it fades out at 28.7 s).
- The small "n× dobel" counters beside the ball are hard to read at phone size; the big n× labels carry the numbers.

## Final verified artifact path
`output/btc-ath-kecewa.mp4`, cover `output/btc-ath-kecewa-cover.jpg` (grid crop `-cover-grid.jpg`), subtitles `episodes/btc-ath-kecewa/btc-ath-kecewa.srt`.
