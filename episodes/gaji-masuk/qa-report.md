# QA report — gaji-masuk (9 Dec 2026)

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention (wordless)
- First frame: "GAJINYA SAMA / Rp6 JUTA" (Ilustrasi) over two identical payday rooms; the notification lands at 0.5 s.
- The split is clear by 2 s (SEMUA vs Rp1 jt), the drop by 3 s, the bill by 4 s, the outcome by 5.5 s; the message card from 8.4 s, held to 12.5 s.
- Truth: every amount is labelled Ilustrasi; the calm side also loses (−Rp300 rb, unsold), so the film doesn't promise a recovery or a profit; it only shows who was forced to sell.
- Silent test: it's wordless by design; the cards ("Uang buat hidup Rp0" vs "Rp5.000.000"), the reminder and the stamps carry it.

## Part B — Visual
- ffprobe: 1080×1920, 30 fps, H.264 + AAC, 14.6 s (12.5 s + 2 s outro); −14.1 LUFS, peak −1.3 dBFS; validate passed.
- Pace: still 5.6% · longest still 0 s · 33.6 events/min, median gap 1.43 s, max 3.7 s · first change 0.3 s.
- Frames checked: a 14-frame sheet across every shot, a 2-fps contact sheet of the render, the end states and the cover at full resolution. Fixed: toasts over the corner pills, the rent card over the P/L, close-ups cutting off the calendar, a still ending (camera drift, two more sips, the top trader lifting his head), the green tag's width, the doubled "RUGI DIKUNCI".
- Motion watched in a full render: NOT REVIEWED (stills, contact sheet, pace only).
