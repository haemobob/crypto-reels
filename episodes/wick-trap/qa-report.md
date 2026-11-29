# QA report — wick-trap

Retention audit result: PENDING
Visual-quality audit result: PASS

## Part A — Retention audit
- Hook (0–4.6 s): "Lihat wick panjang di atas, banyak yang langsung jual. Padahal sering itu cuma pancingan." Headline "WICK PANJANG = JUAL?" from frame 0; "JUAL?" struck at "Padahal", "PANCINGAN!" at 4.6 s.
- Evidence by 5–8 s: "CONTOH NYATA · BITCOIN · 1 JAM · 29 JUNI 2026" and the real candles.
- First answer by 10–16 s: stops above the swing high = the bait; the wick sweeps them.
- Re-hooks: "Tunggu dua hal" (20.7 s, paid 23.0 and 26.0 s); "Tapi cek jujur dulu" (37.4 s, paid 42–46 s).
- Payoff answers the hook: the wick isn't the signal; wait for the sweep and the break; don't chase.
- **Truth test: FAIL until the line is re-recorded.** Spoken "Enam kali, harga nggak pernah balik ke zona" is only true within 24 h (6/10); within 10 days 2/10. On screen: "6× NGGAK BALIK DALAM 24 JAM". Fix: the user's re-record "Enam kali, dalam sehari harga nggak balik ke zona."
- Simulated elements: the stop-crowd's exact level is illustrative (stops aren't public); everything else is real data.
- No follow/comment request; the checklist is the last content beat.

## Part B — Visual-quality audit (`output/wick-trap.mp4`, 29 Nov 2026)
- ffprobe: 1080×1920, 30 fps, H.264 + AAC, 51.0 s; −14 LUFS; validate passed.
- Pace (voice at 1.21×, 51.0 s render): still 15.3% · longest still 0.6 s · 46 events/min, median gap 1.3 s, max 3.03 s · first change 0.03 s.
- Stills: 24-frame review sheet across every beat, 1 fps contact sheet of the render, cover and grid crop. Fixed: "SETENGAH WICK" clipped at the edge, "SWING LOW" over candles, empty payoff card, "= UMPAN" over the stop label, crowd sway loop.
- Motion watched in a full render: NOT REVIEWED (stills, contact sheet, pace only).

## Known limitations
- The spoken "nggak pernah" line (above) until re-recorded.
- The stop crowd's level (≈ 60,420) is illustrative.

## Final verified artifact path
`output/wick-trap.mp4`, cover `output/wick-trap-cover.jpg`, subtitles `episodes/wick-trap/wick-trap.srt`.
