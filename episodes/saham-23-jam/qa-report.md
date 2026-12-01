# QA report — saham-23-jam

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention
- First frame: "SAHAM AS BUKA / JAM 9 PAGI WIB · Mulai 6 Des 2026 (dijadwalkan) · Nasdaq & NYSE Arca" over the WIB clock.
- Answer by ~4 s: the blue 09.00–16.00 arc draws on "jam sembilan pagi WIB".
- Reward ladder: why (80% Asia, our working day) → catch (<1%) → spread (up to 3×, $99/$101 ILUSTRASI) → wick (real BTC 02.00 WIB) → rule (limit order) → checklist.
- Truth: "dijadwalkan" on screen; Korea share and BTC ETF claims left out; spreads shown as "riset: 1,4 sampai 3 kali"; Nasdaq vs NYSE Arca order rules in the source line.
- Spoken "waktu Indonesia Barat" (instead of WIB) and a slurred "NYSE Arca": noted; screen carries the exact names.

## Part B — Visual
- ffprobe: 1080×1920, 30 fps, H.264 + AAC, 55.0 s (Zephlyn take at 1.1×); −14 LUFS; validate passed.
- Pace: still 6.9% · longest still 0 s · 45.3 events/min, median gap 1.43 s, max 2.6 s · first change 0.03 s. (First full render 34.6% still; fixed with a stronger page drift, a "now" hand sweeping the new session, and titles/sources moved to a fixed layer so they hold still.)
- Stills at estimated and real timing, 2 s contact sheet, end-of-page frames, cover and grid crop. Fixed: titles under the logo, beli/jual labels, wick note over the time axis, LIMIT circle, checklist over the clock, legend crowding, cover logo outside the crop.
- Motion watched in a full render: NOT REVIEWED (stills, contact sheet, pace only).
