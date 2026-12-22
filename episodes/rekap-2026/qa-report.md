# QA report — rekap-2026 (wordless chart race, four lines at once)

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PASS
Visual-quality audit result: PASS

Format (user, 22 Dec 2026): no narration, music + SFX only; Bitcoin, S&P 500, IHSG and gold race together on one chart from 1 Jan to 21 Des 2026. The narrated version's audit is in git history (ad8c5f5 and the silent-test commit after it).

## Part A — Retention audit (built piece; there is no script, so the on-screen words are the script)

- [x] 1. Hook (0–1,9 s): "Cuma 1 dari 4 yang naik" under the kicker "RAPOR INVESTASI 2026", over four labelled lines already moving. Stake: which of four familiar assets survived 2026.
- [x] 2. Evidence by 5 s: real dated events on the real lines: 2,3 s "Bitcoin sempat 97 ribu dolar, 14 Jan, tertinggi 2026"; 4,7 s "Perdagangan IHSG dihentikan, 28–29 Jan, setelah peringatan MSCI".
- [x] 3. First payoff by 8–12 s: gold's record (6,1 s) and its ~−10% day (7,5 s, "Trump pilih calon ketua The Fed"), Bitcoin −14% in a day (9,4 s); by 12 s gold leads at about +10% and Bitcoin is near −25%.
- [x] 4. Reason to continue: the live ranking (labels swap as lines cross); 13,1 s "S&P 500 salip emas, naik ke posisi 1" re-hooks (will it hold?), paid at 26–28 s; one incident about every 2–4 s.
- [x] 5. Concrete nouns: harga, rekor, sehari, dihentikan, terendah; % from each asset's last 2025 close, with a 0% line and green/red tint for gain/loss.
- [x] 6. Cut test: no intro, no outro talk; 11 incidents, each one line on its beat; the rupiah twist and deposito were dropped with the voice (a wordless race can't carry the conversion honestly).
- [x] 7. Promise/payoff: the hook's "1 dari 4" is answered on screen at 28,1 s: "Cuma 1 yang naik / S&P 500 +7,4%", with the three others' values beside their lines.
- [x] 8. Truth test: every incident is sourced (sources.md E1–E7) or read from the data (13 Mei overtake, 5 Jun gold under its 2025 close: D1–D3); causes worded as timing ("setelah …"); gold's day "sekitar −10%" (spot −9,5%, PAXG −10,1%); the 5 Feb Bitcoin crash gets no cause; IHSG's 21 Des close from the press (D8). Values: Bitcoin −48,6%, IHSG −40,0% (−39,96%), emas −16,8% (PAXG spot proxy), S&P 500 +7,4%.
- [x] 9. Silent test: the piece is wordless by design; every beat reads from the picture (date ticker, the incident line under it with its own date, rings on the line, the live labels).
- [x] 10. Share reason: the friend who says "harusnya taruh di emas aja".

### Rejection gates (any YES = fix)
- [x] none: the hook's claim is true (only the S&P 500 ends above 0%); frame 0 has the subject and stake; the first real events land by 2–5 s; no repeated context; one causal stage, not a deck; the ending answers the hook.

## Part B — Visual-quality audit

### Layout
- [x] Text never sits on the graphics: kicker, ticker and incident line above the chart card; labels in the right gutter beside the heads (riding just right of the heads before they reach it); axis labels in their own gutter.
- [x] Nothing darkens or covers the chart; the losers dim by opacity at the end (meaning: graded, not the winner).
- [x] Headline/incident swaps: the outgoing line is gone before the next rises into the same place (no crossfade in one spot).
- [x] Logo bug from frame 0, no logo intro; outro 2 s after the last frame.

### Opening
- [x] Motion graphics first (17 Dec 2026 rule): the drawn subject (the four real lines) acting from frame 0 under the focal headline.

### Living frame and pace (`npm run pace` on the final render)
- [x] Final render, outro excluded (22 Dec 2026): still time 8,9% (≤ 25%); longest still stretch 0,8 s, none over 1,5 s; 30 visual events/min, median gap 1,87 s, max 3,73 s (≤ 4 s); first picture change 0,17 s.
- First render failed (still 33,6%, max gap 4,37 s): each incident paused the race for 2,5 beats. Fixed by a 1,25-beat pause that keeps more speed later in the year, the incident text held on its own (52 frames, with its own date since the ticker keeps running), the line in focus flashing on arrival, and the losers dimming one by one as their values land.

### Inspection
- [x] Stills across every incident and the ending (Gate 2 sheets, `previews/rekap-2026/race-gate2.jpg`), plus the contact sheet of the final render (`output/rekap-2026-review/`).
- [x] Motion: measured by the pace gate and reviewed on the 2 fps contact sheet (`output/rekap-2026-review/contact-2fps.jpg`) and full-resolution frames 0, 45, 880 and 899 (`ends-full.jpg`). The encoded video was not played back in real time here: watch it once on a phone before posting.
- [x] Audio: −14,1 LUFS integrated, true peak −1,0 dBTP. The first final render had a +4,6 dBFS click at 5,86 s from Remotion's chunked AAC encode (the WAV mix of the same film was clean); `scripts/render.ts` now renders PCM and encodes AAC once in the loudness pass.
- [x] Technical: 1080×1920, 30 fps, H.264 + AAC, normalised to −14 LUFS by the render; numbers on screen match `src/episodes/rekap-2026/data.json` (from `evidence/film_data.py 2026-12-21`).

## Scores (1–5)
Hook 4 · Understanding 4 · Hierarchy 4 · Camera/axis motion 4 · Transitions 4 · Rhythm 5 · Brand 4 · Truthfulness 5.

## Known limitations
- Gold is the PAXG/USDT spot proxy (tracks spot within ~0,5%); COMEX futures give −15,3%.
- Each % is in the asset's own quote currency (USD for Bitcoin, gold and the S&P 500; rupiah for IHSG); a rupiah investor's US results would be higher (the dollar rose ~9,8% vs the rupiah to 18 Dec).
- Daily closes; intraday highs/lows appear only in the incident text (97 ribu, 5.595 and 40.833 dolar).

## Final verified artifact path
`output/rekap-2026.mp4` (rendered in the cloud session; the user may re-render on their PC with `npm run render -- rekap-2026`).
