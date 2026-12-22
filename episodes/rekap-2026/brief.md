# Visual brief — rekap-2026

**Format (user, 22 Dec 2026):** a wordless, fast chart race with **all four assets on one chart at once** ("show the movement of all at once"). This replaces the narrated rapor (73 s, ElevenLabs take, git ad8c5f5) and the one-asset-at-a-time race (git 9956308).

- **Framework**: Remotion; one SVG chart on a 128 BPM grid (`src/episodes/rekap-2026/race.ts` holds the schedule for picture, SFX and score).
- **Visual subject**: the data itself: four real 2026 price lines, as % from each one's last 2025 close (Binance BTC/USDT and PAXG/USDT for spot gold; Yahoo ^GSPC and ^JKSE), to the 21 Des close (IHSG's 21 Des close from the press, sources.md D8). No person, no metaphor.
- **Visual concept**: **a four-line race with a growing time axis**. The lines start together at 0% on 1 Jan and race to 21 Des; each head carries its name and live %. The time axis grows with the race, so the past compresses as the year runs; the % axis widens as the lines spread. Each dated incident slows the race for 2,5 beats, rings its point on the line, spotlights that line and writes itself under the date ticker. At 21 Des the values land worst first, the losers dim and the one line above 0% answers the opening.
- **Line colours**: identity only (Bitcoin orange, gold yellow, S&P 500 brand blue, IHSG white). Green/red stay for the numbers and the faint gain/loss tint above/below 0%.
- **Different from recent episodes**: no voice, no character, no analogy; data in motion on a single continuous stage, with the time axis itself as the camera.
- **Opening**: frame 0 is the four lines already moving under "Cuma 1 dari 4 yang naik" (motion graphics first, 17 Dec 2026 rule).
- **Hero move**: the overtake on 13 Mei (S&P 500 passes gold for good), then the final tracer along the S&P 500 line.
- **Ending**: "Cuma 1 yang naik / S&P 500 +7,4%", the board of four values on the line heads.
