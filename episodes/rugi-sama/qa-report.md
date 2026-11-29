# QA report — rugi-sama

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention (wordless)
- First frame: "RUGI PERTAMANYA SAMA / −Rp5 JUTA" over two identical traders at red laptops.
- Every beat on a 120 BPM grid; the top acts and the bottom answers (slam → sigh, +TAMBAH MODAL → laptop closed, LEVERAGE 10× → stands, hands on head → walks out, LIKUIDASI → BESOK PAGI, head on desk → MODAL MASIH ADA).
- Mechanism shown, not just the outcome: revenge = more capital + leverage.
- Payoff at 6.5–7 s: "Yang ngabisin akun / balas dendamnya."; held to 11 s while the morning plays.
- Truth: amounts labelled Ilustrasi; no profit implied for walking away.

## Part B — Visual
- ffprobe: 1080×1920, 30 fps, H.264 + AAC, 13.0 s (11 s + 2 s outro); −14 LUFS; validate passed.
- Pace: still 3.3% · longest still 0 s · 38.2 events/min, median gap 1.47 s, max 2.9 s · first change 0.47 s.
- First render failed pace (62.9% still: locked panels). Fixed with a slow push per panel, punch-ins on the slam and the liquidation, scrolling wall charts (red falling / grey fading / calm blue), night parallax and a rising sun.
- Stills across every beat and a 2 fps contact sheet. Fixed: torso lean direction, closed laptop lid, pills and counters moved off the figures' paths, stamp clear of the counter.
- Motion watched in a full render: NOT REVIEWED (stills, contact sheet, pace only).
