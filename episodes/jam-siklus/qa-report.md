# QA report — jam-siklus

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention
- First frame: "BEAR MARKET BITCOIN / REKOR: 410 HARI" over the real current bear-market line (creeping toward the record).
- Hook answered by 10 s: "Udah empat ratus sembilan belas" with the blue line past the red REKOR line.
- Re-hook at ~11 s: "bukan satu-satunya jam siklus yang udah lewat rekor", paid at ~18 s and ~25 s (checklist ticks).
- Twist at ~33 s: the two lows four years apart; payoff: two outcomes, "kita udah telat", "Pola, bukan jaminan."
- Truth: all numbers re-measured (sources.md); the reference's 406/366/912/1,431 corrected; "now" values dated "per 29 Nov 2026" on screen (the voice was recorded 30 Nov; the on-screen date carries it); A/B paths labelled ILUSTRASI.

## Part B — Visual
- ffprobe: 1080×1920, 30 fps, H.264 + AAC, 57.6 s; −14 LUFS; validate passed.
- Pace: still 5% · longest still 0 s · 55.1 events/min, median gap 1.03 s, max 2.2 s · first change 0.07 s. (First full render: 68.6% still; fixed with a creeping "now" line, a steady push-in/lift per page and a second move on the last page.)
- Stills at estimated and real timing, 2 s contact sheet, cover and grid crop. Fixed: empty first frame, overlapping day labels (legend), "→" glyphs, bar label overflow, gauge labels, twist arc into the source line, last source line under the thesis, cover logo.
- Motion watched in a full render: NOT REVIEWED (stills, contact sheet, pace only).
