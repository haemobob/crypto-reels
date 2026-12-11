# Audio map — genggam-rugi

## Voice
- **Take:** the user's ElevenLabs take, supplied 11 Dec 2026. Model Eleven v3, voice "Zephlyn – Calm Neutral and Measured", Stability Natural. The studio export is `…elevenlabs-v3_hushed_Monyet_2026-12-11T16_45_45.mp3`, 78.99 s raw. The raw take is kept at `public/voice/genggam-rugi.mp3`.
- **Identity check:** median F0 is 122 Hz, measured with the same autocorrelation method as earlier takes. That sits inside the spread of earlier Zephlyn takes: jam-siklus 122 Hz, candle-pertama 126 Hz, seratus-juta-pertama 128 Hz, cetak-uang 130 Hz, lima-candle 139 Hz. The take's "hushed" delivery accounts for the low end. It is the house voice.
- **Speed:** sped up 1.1× with ffmpeg `atempo=1.1` (pitch kept), giving `public/episodes/genggam-rugi/narration.wav`. Measured length is **71.78 s**, inside the 60–75 s window. With the 0.6 s tail and the 2 s outro, the film runs about 74.4 s.
- **Read check:**
  - Whisper.cpp (small) matched 164 of 168 script words.
  - The 4 misses were slang and a number: "ngiket" twice, "muat" and "setengah".
  - Each was checked on its own clip with the script as a hint. Whisper hears "Nggak ada yang ngiket dia", "kepalannya nggak muat keluar", "Yang ngiket monyet itu" and "Satu setengah kali".
  - Without the hint it writes "ikut/ngikat", "mode" and "1,5". Those are spelling problems, not misreads.
  - The take reads `narration.txt` word for word.

## Timing method
- The first whisper pass drifted in a few places. For example, it put "Pemburu" at 6.13 s. The level profile shows true silence from 4.95 to 5.55 s, with the word starting at 5.56 s.
- New script `scripts/refine-captions.ts` re-times by phrase:
  - It finds the speech chunks between measured pauses (silencedetect at −38 dB, pauses of at least 0.12 s; shorter gaps are p/t/k closures inside words).
  - Whisper hears each chunk on its own, without a prompt. A full-script prompt made it write words that weren't in the chunk.
  - Script words are assigned to chunks in order.
  - Inside each chunk, words are spread by syllable count.
- Result: 39 chunks, with 161/168 words heard in the right chunk. Every phrase start sits on a measured pause edge. The whisper-only timings are kept in `voice-cache/captions-whisper.json`.
- Checked by hand on clips:
  - 3.64–4.95 s is "Dia sendiri yang nggak mau lepas".
  - 49.18–51.01 s is "hampir separuh koin top seratus".
  - 51.31–53.75 s is "masih minus lebih dari sembilan puluh persen dari puncak".

## Cues (seconds, after the speed-up)
| Cue | Word | Time |
|---|---|---|
| hook | Monyet | 0.00 |
| trap | Pemburu | 5.59 |
| grab | Monyet datang | 10.68 |
| hunter | Pemburu datang | 15.60 |
| twist | Yang ngiket | 20.80 |
| name | Di psikologi | 25.54 |
| mirror | Lo kira | 33.36 |
| study | Peneliti | 35.22 |
| deeper | Di crypto | 46.97 |
| callback | Monyet itu | 59.76 |
| question | Ini bukan soal | 63.50 |
| (last word) | ini? | 71.78 |

Cold-open checkpoints:
- The headline and the caught monkey are on screen from frame 0.
- The first answer comes at 3.6 s ("Dia sendiri yang nggak mau lepas").
- The trap mechanism runs from 5.6 s and the jam is shown at 14.4 s.
- The first real-world anchor (the Odean study card) arrives at 35 s, as accepted at Gate 1.

## Music and SFX
- To come (task #32): an original score from `scripts/score-genggam-rugi.ts`, plus effects from `public/sfx` on the visual events.
