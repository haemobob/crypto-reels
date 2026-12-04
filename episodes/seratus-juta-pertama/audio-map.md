# Audio map — seratus-juta-pertama

- **Voice:** the user's ElevenLabs take, received 4 Dec 2026.
  - Eleven v3 studio export `…elevenlabs-v4_matter-of-fact_2026-12-04T17_03_44.mp3`, 63.40 s raw.
  - The filename doesn't name the voice. Its pitch matches the earlier Zephlyn takes: median F0 128 Hz, against buffett-tiga-surat 130 Hz, saham-23-jam 128 Hz and jam-siklus 126 Hz, all measured by the same autocorrelation method.
  - The raw take is kept at `public/voice/seratus-juta-pertama.mp3`.
- **Speed:** 1.1× (atempo, pitch kept) → `public/episodes/seratus-juta-pertama/narration.wav`, **57.61 s measured**. Window 45–62 s: OK.
- **Alignment:** whisper.cpp small, 150/151 words matched (99%).
  - The one miss is "lo" in "sama kayak setoran lo", which the take says as "lu".
  - Whisper also writes "model" for "modal" (twice), "storan" for "setoran" and "tembu" for "tembus". These are the usual clipped vowels; worth one listen at 20–25 s.
  - The take reads `narration.txt` word for word.
- **Cue times (s):** hook 0.08 · snap 2.70 · setup 8.17 · why 14.83 · engine 20.19 · cross 26.66 · x10 31.65 · trap 37.46 · reset 44.61 · pay 48.32 · end 54.50 · last word ends 57.70.
- **Timing note:** the take runs straight from "…dua puluh enam." (20.12 s) into "Soalnya" (20.19 s). So the 74/26 split holds until engine + 20 frames, and the rewind starts after it.

## Music
`public/episodes/seratus-juta-pertama/score.mp3` is an original synthesis: `scripts/score-seratus-juta-pertama.ts`, with no samples. It is ducked under the voice (sidechain) and cut at 57.78 s. The idea is a clock whose tick speeds up as the money compounds.

| From | Layer | Meaning |
|---|---|---|
| 0.08 | D minor pad + tick every 0.5 s | the slow first tank |
| 2.70 | F major + tick every 0.25 s | tank 10 fills in a year |
| 8.17 | quiet G minor, slow pluck, no clock | the worker and the wage |
| 14.83 | D minor, sparse | the 74/26 split |
| 20.19 | A minor swell + pulse | the engine builds |
| 26.66 | B-flat major + double-time tick | growth equals the deposit |
| 31.65 | E-flat major swell + fast plucks | the 1 miliar pull-back |
| 37.46 | thin drone + slow tick | the boring phase |
| 41.79 | tritone pulse, **stops dead on "likuidasi" (45.84)** | the shortcut; the reset lands in silence |
| 48.32 | open F major | the rule (off-white) |
| 54.50 | D major + the opening tick returns | the loop: the machine |

## Sound effects (`src/episodes/seratus-juta-pertama/Sound.tsx`)
- **Sources:** all from the project packs: `public/sfx/newest/` (licence basis in its `manifest.json`: user-confirmed free to use, 21 Oct 2026) and the generated originals.
- **Rule:** one effect per visual event, timed from the word frames.
- **Cold open:** soft boom + clock ticking, pop on "6 TAHUN+", swoosh on the whip, a counter while tank 10 fills, a bounce on "12 BULAN".
- **Worker:** whoosh on the cut, paper on the BPS card, reveal on the wage bar, pop as the juta breaks off, a coin drop as it lands.
- **Split:** data whooshes as the dots fly to the blocks.
- **Engine:** wheel spin on the rewind, counters while it speeds up, a bell on "Sama kayak setoran lo".
- **1 miliar:** slow-motion whoosh, riser, impact on "1 MILIAR".
- **Shortcut:** data whoosh on the arrow, button clicks on the two tags.
- **Reset:** whoosh-and-hit + impact on the shatter, bass drop and counter back to "BULAN 0", mechanical press.
- **Payoff:** swoosh on the flood, bounce on "SETORAN > CUAN", a switch click per row, a chime on the shield.
- **End:** swoosh, wheel spin as the gears assemble, bounce on "NGERAKIT MESIN".

Loudness: `npm run render` normalises to −14 LUFS (two-pass) with a true peak of about −1.5 dBTP.
