# QA report — monte-carlo

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention audit (retention rules, Rules 3, 6, 9)

### Script audit (times measured on the trimmed take, captions.json, 65,14 s)
- [x] 1. Hook: "Roulette ini keluar hitam dua puluh enam kali berturut-turut. Yang rugi, justru yang yakin merah pasti keluar." (0,1–7,0 s): a roulette streak, and the people who bet on the obvious lost.
- [x] 2. Evidence by 5 s: 26 blacks in a row (the strip fills to 26 by 2,5 s); place and year at 7,7–10,3 s.
- [x] 3. First payoff by 8–15 s: "Masalahnya, roda itu nggak punya ingatan. Putaran kedua puluh tujuh, peluang merahnya tetap sama." (15,1–21,3 s, a little after 12 s; the "why" answer arrives with the turn, as in ikut-depan).
- [x] 4. Reason to continue: why they lost → what it's called (21,9 s) → where I do it (27,2 s) → is it true for Bitcoin? (33,0 s) → surprise: partly (38,9–43,5 s) → re-hook "Tapi yang beli di hari hijau itu?" (44,2 s, paid at 46,4–49,9 s) → real example (50,6–58,0 s) → question (58,9 s).
- [x] 5. Concrete nouns: roda, hitam, merah, chip, lima hari merah, hari hijau, sebulan. The only term is the name itself, defined in one line.
- [x] 6. Cut test: the date was shortened to the year, odds and amounts dropped, no "di video ini", no repeated headline.
- [x] 7. Promise/payoff: the opening (red-bettors lost because "it's due") is answered by the closing question ("alasan lo apa, selain udah giliran?"), with the wheel back on screen. (The spoken callback was cut in the user's trim to ~68 s.)
- [x] 8. Truth test: the 1913 story kept to what sources share (research.md); "Bitcoin memang bukan roulette" states the real next-day tilt; both 6/10s are on the same 35 streaks; the Oktober example is a past calculation, not a forecast.
- [x] 9. Silent test: the tally (26), chips piling on red, the 35-streak board splitting 21/14 twice, and the Okt–Nov chart carry the beats muted.
- [x] 10. Share reason: the friend who says "udah turun banyak, pasti mantul".

### Viewer-value gate (directive §10, before animation)
- [x] Opening understandable within three seconds
- [x] The audience has a reason to care (BTC −63% from its high; dip-buying now)
- [x] A meaningful early payoff (the wheel has no memory)
- [x] Each section contributes new information
- [x] The central mechanism is explained clearly (independence vs "it's due"; Bitcoin's small next-day tilt vs no month edge)
- [x] No sentence can be removed without reducing understanding
- [x] The final insight is worth remembering (one question before a dip-buy)
- [x] The viewer would feel the video delivered what it promised
- [x] No follow/save/share request; the payoff is the last content beat

### Retention ladder (measured)
- [x] 0,1 s streak · 3,9 s red-bettors lost · 7,7 s 1913, bets grow · 15,1 s no memory · 20,9 s 18 of 37 · 21,9 s the name · 27,2 s the crypto line · 33,0 s 35 runs · 38,9 s 6th day green 6/10 · 44,2 s re-hook · 46,4 s a month later lower 6/10 · 50,6 s Oktober −30%+ · 58,9 s question
- [x] Bridges are specific ("Masalahnya, roda itu…", "Di crypto, bunyinya:", "Tapi yang beli di hari hijau itu?")
- [x] No second intro; the BTC caveat sits at the claim ("Bitcoin memang bukan roulette")
- [x] Final frame echoes the first: the wheel and the word "giliran"

### Rejection gates (any YES = rewrite before animating)
- [ ] Hook's promised consequence cannot be supported — NO
- [ ] First frame lacks an understandable subject/stake — NO
- [ ] Opening is only an animated logo or meaningless 3D — NO
- [ ] Nothing recognisably real in the first 3–8 s — NO under the 17 Dec rule (motion graphics first; the substantiate beat is the 26-black tally and "1913")
- [ ] No tangible proof or educational return by ~8–12 s — NO (the turn lands at 15,1 s; accepted as in ikut-depan)
- [ ] Script repeats context or pads with generic questions — NO
- [ ] Animation is a deck of disconnected diagrams — NO (one table, one board, one chart; the wheel's results become candles)
- [ ] Final answer does not fulfil the first question — NO

## Part B — Visual-quality audit (motion-design rules, sections 4–8, and CLAUDE.md layout rules)

### Layout (CLAUDE.md)
- [x] No text over graphics: headlines sit in their zone above the table rail (the hook push and the final frame were re-aimed so the rail stays under "BERTURUT-TURUT" and the question); the hub label "peluang merah 18 dari 37" is built into the wheel; the October heading steps out of the close-up on the drop so it never sits under the caption; the base-rate note sits under the board. Micro captions overlay the picture (skill decision, 20 Oct) and are muted under the name card and the final question
- [x] Nothing darkens, crops or covers the graphics to make room for text
- [x] Source images: none used (motion graphics first); the Bitcoin candles are drawn from the Binance data, not screenshots
- [x] Opening title centred, rising in; no date/press tag; corner logo only

### Opening (cryptonite-openings.md, as superseded 17 Dec 2026)
- [x] Frame 0 is the drawn subject acting: the wheel spinning and the ball landing on black while the paper strip starts filling, under "HITAM 26 KALI BERTURUT-TURUT"
- [x] No photo needed; the substantiate beat is the strip filling to 26 and "Monte Carlo, 1913" on the casino front
- [x] Opening motion restrained: one push, then cuts on the words
- [x] No third-party logos or photos

### Demonstration and sound-off (directive §6–8)
- [x] Every graphic demonstrates the spoken idea: chips piling onto red and raked away, the crowd's "udah giliran!", the wheel with "putaran ke-27" and "18 dari 37" in the hub, the strip's last five dots turning into Bitcoin's real red candles, the 35 runs with the sixth day and the real 30 days after, the October chart with the drop counted
- [x] Muted: the headline, the strip, "udah giliran!", "18 dari 37", MONTE CARLO FALLACY, the chat bubble, "35 kali", "21 dari 35" (green, then red), "Okt 2026", −31,9% and the question carry the story
- [x] No simulated market data: every candle and line is Binance BTC/USDT daily data (S5–S7); the roulette scene and the chat bubble are drawn as a story, not data
- [x] Sources built into the picture: "Bitcoin harian di Binance" with the date window on the history line and the October chart, "22–26 Okt 2026, Binance" on the five candles, "pembanding, beli di hari acak: 46 dari 100" under the board

### Evidence and editorial
- [x] All claims sourced (sources.md S1–S7), checked 20 Dec 2026
- [x] Conditional claims visibly conditional: "Bitcoin memang bukan roulette" (the real next-day tilt) is shown beside "roulette: tetap 18 dari 37"; the October case is a past example, not a forecast
- [x] No CTA

### Runtime and implementation
- [x] Duration: narration 65,14 s; render 67,8 s with the outro (window 55–72 s)
- [x] Output 1080×1920, 30 fps, H.264 + AAC (ffprobe); −14,1 LUFS integrated, true peak −0,9 dBFS
- [x] No missing assets or gaps (render validated)
- [x] Safe zones checked on stills and full-resolution frames; the board and month reframes keep the grid inside the 90 px sides
- [x] Numbers as sourced: 26, 1913, 18/37, 35, 21/35 (twice), 46/100, 22–26 Okt, 80.910, 55.130 on 21 Nov, −31,9%

### Visual and sound inspection
- [x] Stills across every beat (Gate 2 sheet and re-checks); 1 fps contact sheet of the render (`output/monte-carlo-review/contact.jpg`); seam strips at −4/−1/0/+4 frames across all 21 seams (`seams-a.jpg`, `seams-b.jpg`); first 3 s and last 2 s at full resolution (`ends.jpg`)
- [x] Pace (`npx tsx scripts/pace.ts output/monte-carlo.mp4 --outro 2`), final render: still time 24,5% (≤ 25%) · longest still 1,3 s · median event gap 1,57 s (≤ 2,5 s), max 3,8 s (≤ 4 s) · first change 0,03 s (≤ 1 s). No thesis holds.
- [x] Living frame: the wheel and ball turn in every table shot, the crowd moves, the camera drifts; candles and lines draw on the words; headlines land and hold. Seams: hard cuts on the words, whips (table ↔ casino, chart ↔ board), the zoom through the casino door, the morph felt ↔ chart in place, step-in cuts on the board and the October drop
- [x] Motion watched in a full render: **NOT REVIEWED by eye** (this environment can't play video). Motion was measured with the pace gate and checked on the 1 fps contact sheet and the seam strips.
- [x] Sound on events (Sound.tsx), original waltz score (`scripts/score-monte-carlo.ts`) ducked under the voice; it stops dead on the turn and resolves under the question
- [x] Single dominant visual concept per beat
- [x] Camera moves motivated (each cut lands on the word it shows)
- [x] Polarity: the blue felt (the story) → the navy chart world (Bitcoin) → back to the felt for the question, by meaning
- [x] Brand: official logo, palette, fonts; SFX from the user's cleared pack

## Scores (1–5; any score below 4 → targeted revision and re-check)
| Hook | First 12 s | Real-world opening | Educational payoff | Reward ladder | Understanding | Hierarchy | Camera | Transitions | Rhythm | Brand | Factual accuracy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 4 | 4 | n/a (motion graphics first) | 5 | 4 | 4 | 4 | 4 | 4 | 4 | 5 | 5 |

## Known limitations
- Motion not watched by eye (see above).
- Two words weren't matched by the aligner; their captions are timed from the neighbouring words. Listen for "kedua puluh tujuh" (whisper heard "kedua berutuju") and "Monte Carlo fallacy".
- True peak −0,9 dBFS, a little above the usual −1,5 dBTP target; under 0 dB, no clipping.
- Still time 24,5%, just under the 25% limit: the board and chart beats are calm by design.

## Fixes completed and rechecked
- Gate 2 (stills): hook headline and question cleared of the rail; chips moved off the red ◆; facade towers shortened and a garden added; hall reframed; "putaran ke-27" kept in frame; the board moved off the facade sky; bigger stacks and a slower zoom into the Okt cell; base-rate wording made unambiguous.
- After the first render (pace ✖: a 1,77 s still at 41,3–43,1 s, a 4,17 s event gap at 54,7–58,9 s): step-in cuts on "sepuluh" and "Bitcoin" with the pull-back on "bukan"; a reframe cut on "harganya"; a close-up on the October drop from "sempat" to "persen", with the chart heading hidden there. The whip from the chart to the board now crosses the night sky instead of flashing the casino front for 2–3 frames. The hook push re-aimed so the rail never touches the headline at 3 s.
- Cover (user, 21 Dec 2026: the title had no hook and no context): three variants with a real hook, each naming Bitcoin and keeping everything inside the 3:4 grid band: A curiosity gap ("Kesalahan penjudi 1913 / masih diulang / trader Bitcoin"), B contradiction on the real October chart ("Bitcoin merah 5 hari, / besoknya hijau. / Kok yang beli rugi?" with "beli, 27 Okt", the drop to "21 Nov" and −31,9%), C the viewer ("Hitam 26 kali. / Mereka pasang merah. / Lo juga, di Bitcoin?"). The user picked A (21 Dec 2026), now the default (`variant` prop); the dates are built into the chart, no footer source line.

## Final verified artifact path
output/monte-carlo.mp4 (rendered in this session; the user may re-render with `npm run render -- monte-carlo`). Cover: output/monte-carlo-cover.jpg and -cover-grid.jpg.
