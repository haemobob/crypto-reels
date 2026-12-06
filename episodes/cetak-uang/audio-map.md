# Audio map — cetak-uang

## Voice
- **Take:** the user's ElevenLabs take (Eleven v3, "Zephlyn – Calm Neutral and Measured", Stability Natural), supplied 6 Dec 2026. Raw file `public/voice/cetak-uang.mp3`, 54.67 s.
- **Speed:** sped up 1.1× with ffmpeg `atempo=1.1` (pitch kept) → `public/episodes/cetak-uang/narration.wav`, **49.68 s** measured (ffprobe).
- **Identity check:** median F0 130.1 Hz, inside Zephlyn's measured 126–130 Hz range: it is the house voice.
- **Read check:** 124/124 words of `narration.txt` heard. Whisper wrote "sekarang" for "sekarung"; a formant and spectrogram check of that word (vowel /u/: low F1, F2 about 800 Hz) shows the take says "sekarung" correctly, so no re-record is needed.

## Timing
- **Alignment:** whisper.cpp 1.7.5 (small model) against `narration.txt`, then corrected. Whisper's word times were off by up to 0.45 s on this take (e.g. "Bayangin" heard at 12.05 s, spoken at 11.6 s), and the `-dtw` timestamps were no better.
- **Method used instead:** the phrase boundaries come from measured pauses (ffmpeg silencedetect at −38 dB, minimum 0.09 s), each matched to the script's punctuation after a spectrogram check. Words inside a phrase are spread by syllable count, with extra weight on the phrase-final word. One breath (7.21–7.58 s, before "Tahun") is treated as a pause; a dip at 41.70 s is a consonant and was not used.
- **Note:** re-running `npm run voice -- cetak-uang` would overwrite these refined times with raw whisper times. Don't, unless the take changes.

| Cue | Starts (s) | First words |
|---|---|---|
| hook | 0.06 | "Rupiah kan dicetak sendiri." |
| snap | 4.90 | "Tapi Indonesia pernah nyetak…" |
| kampung | 11.63 | "Bayangin satu kampung." |
| print | 17.27 | "Uangnya dicetak sepuluh kali…" |
| rule | 22.19 | "Uang bisa dicetak semalam…" |
| crypto | 28.44 | "Di crypto, mesin cetaknya bisa lo cek." |
| limit | 36.13 | "Tapi dikunci bukan berarti naik terus." |
| payoff | 42.69 | "Jadi sebelum beli koin…" |

Last word ("ngalah.") ends at 49.56 s, then a 0.6 s tail and the 2 s outro.

## Score (original, generated)
`scripts/score-cetak-uang.ts` → `public/episodes/cetak-uang/score.mp3`: 18 synthesised layers (sine pads and plucks via ffmpeg, no samples), ducked under the voice by `score-lib`, and cut at 49.64 s (last word + 0.08 s).

| Section | Chord / texture | Event |
|---|---|---|
| hook 0.06–4.9 | G major pad, light pluck every 0.5 s | hangs on Gsus2 under "orang?" |
| snap 4.9–11.0 | E minor pad; fast "press" pluck from "nyetak" to "harga" | a tone glides 110 → 330 Hz with the 1966 tower and stops on "persen" |
| kampung 11.6–17.3 | D major pad, one pluck a step | — |
| print 17.3–22.2 | the same pluck at double speed | ×10 money |
| rule 22.2–28.4 | B minor pad, a lifting pluck from "Harga naik" | resolves to G major on "barangnya" |
| crypto 28.4–36.1 | sparse A minor, a high clockwork tick | the locked press |
| limit 36.1–42.7 | low C minor, drops to C–E♭ on "turun" | the three red candles |
| payoff 42.7–49.6 | open D major with echo; the kampung pluck returns | cut after "ngalah" |

## Sound effects
All from the user's pack `public/sfx/newest/` (imported 21 Oct 2026, cleared as free to use on the user's confirmation; per-sound sources in its `manifest.json`). Placed in `src/episodes/cetak-uang/Sound.tsx` on the frame of each visual event:
- **Hook:** paper rustle on frame 2; counter ticks into a cash register on "miliar" (f99); three pops for the people (f115–127).
- **Snap:** swoosh on the whip (f140); rollers (wheel-spin, cut to 70 frames) and paper for the printing press; counter ticks with the tower; a metallic riser into an impact on "persen" (f331); a marker stroke on the circle.
- **Kampung:** deep whoosh down (f344); a marker stroke as the stall draws; pops for the sacks; paper for the money; a bounce on the Rp1 jt tag (f485).
- **Print:** swoosh, rollers and a projector clatter for the press; paper and pops for the piles; a marker stroke and a click on "tetap ✓"; counter ticks into a whoosh-and-hit as the tag reaches Rp10 jt (f642).
- **Rule:** swoosh; a reveal for the moon; a light whoosh to the plant; four clicks for the four months (f731–746); a data whoosh for the race; a reveal and a bounce on "barangnya".
- **Crypto:** a long deep whoosh (f846); a short counter on the supply; the padlock (jail-lock-2, cut to 26 frames) on "dikunci" (f937); a light whoosh into the display; a pop on "21 juta"; a bounce and one coin drop on "kurang".
- **Limit:** swoosh, counter and click as the candles draw; a light whoosh, a descending bass drop on "turun" (f1195), an impact on "persen" (f1233), a soft boom on "hari".
- **Payoff:** swoosh (f1274); pops for the two cards; marker strokes for the highlights and the circle; a data whoosh for the race; a reveal and a bounce on "ngalah" (f1474).

## Mix
Render normalises to −14 LUFS integrated, true peak ≈ −1.5 dBTP (two-pass loudnorm in `npm run render`). Measured values are in `qa-report.md` Part B.
