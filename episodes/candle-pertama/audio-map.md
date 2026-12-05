# Audio map — candle-pertama

## Voice
- **Source:** the user's ElevenLabs take, received 5 Dec 2026.
  - Eleven v3 studio export `…elevenlabs-v4_matter-of-fact_2026-12-05T12_47_27.mp3`, 33.07 s raw.
  - The filename doesn't name the voice. Its pitch matches the earlier Zephlyn takes: median F0 126 Hz, against seratus-juta-pertama 128 Hz, measured by the same autocorrelation method.
  - The raw take is kept at `public/voice/candle-pertama.mp3`.
- **Speed:** 1.1× (atempo, pitch kept) → `public/episodes/candle-pertama/narration.wav`, **30.04 s measured**. Window 25–40 s: OK.
- **Alignment:** whisper.cpp small, 74/75 words matched (99%).
  - The one miss is "di" in "di mana", which whisper writes as one word ("dimana"); its timing is interpolated.
  - Whisper also writes "coin" for "koin" and "sebrang" for "seberang", both normal for the take.
  - The take reads `narration.txt` word for word.
- **Cue times (s):** hook 0.04 · snap 6.00 · rule 8.14 · why 16.72 · payoff 23.78 · last word ends 29.96.
- **Cold-open timing:**
  - "enam dari sepuluh" at 2.43 s;
  - "kena stop" 4.70–5.6 s;
  - "Yang sabar nunggu?" 6.00 s;
  - "Tiga." 7.18 s;
  - the rule from 8.14 s.

## Music
- `public/episodes/candle-pertama/score.mp3` is an original synthesis made by `scripts/score-candle-pertama.ts`, with no samples.
- It is ducked under the voice (sidechain) and cut at 30.04 s.

| From | Layer | Meaning |
|---|---|---|
| 0.04 | C minor pad + heartbeat | the 21.30 candle dumps, the chaser shorts it |
| 5.23 | (cut on "stop") | the stop hit lands dry |
| 5.8 | Dsus4, then D on "Tiga" | the question, then the answer |
| 8.14 | D major + one pluck per beat | the rule, step by step |
| 16.72 | A minor + double-time pulse | the US open, the busiest 15 minutes |
| 22.64 | Asus2, unresolved | "lempar koin": no direction |
| 23.78 | open D major + the rule's pluck, echo | the payoff resolves; cut after the last word |

## Sound effects
- **Source:** `public/sfx/newest/` (the user's pack, cleared on the user's confirmation, 21 Oct 2026). Placed in `src/episodes/candle-pertama/Sound.tsx`.
- **Events:**
  - the boom at 0, the whoosh on the dump, a pop on SHORT, a marker stroke on the stop line, whoosh-and-hit on "stop";
  - the whip swoosh, counter ticks for the crosses, a bounce on 6/10 and on 3/10;
  - swoosh + rewind spin, marker strokes for the circles and lines, a click per checklist tick, a data whoosh on "tembus", a pop on ENTRY, a button on STOP;
  - a deep whoosh for the fly, counter ticks while the bars sweep, an impact on "liar", two clicks for the coin landings;
  - a swoosh + counter as the night draws in, marker strokes for the re-stroke, the strike-out and the STOP circle.
- **Loudness:** the render normalises to −14 LUFS (two-pass loudnorm), true peak ≈ −1.5 dBTP; see `qa-report.md`.
