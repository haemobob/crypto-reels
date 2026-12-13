# Audio map — lampu-umpan

## Voice
- **Take:** the user's ElevenLabs take, supplied 13 Dec 2026. Model Eleven v3, voice "Zephlyn – Calm Neutral and Measured", Stability Natural. The studio export is `…elevenlabs-v3_hushed_Ikan_i_2026-12-13T14_36_44.mp3`, 78.68 s raw (44.1 kHz mono). The raw take is kept at `public/voice/lampu-umpan.mp3`.
- **Identity check:** median F0 is 115 Hz, measured with the same autocorrelation method as earlier takes. Measured the same way today, the genggam-rugi take reads 119 Hz. Both are "hushed" v3 deliveries, which sit at the low end of the earlier Zephlyn takes (122–139 Hz). It is the house voice.
- **Speed:** sped up 1.1× with ffmpeg `atempo=1.1` (pitch kept), giving `public/episodes/lampu-umpan/narration.wav`. Measured length is **71.49 s**, inside the 60–75 s window. The last word ends at 71.32 s.
- **Read check:**
  - Whisper.cpp (small) matched 162 of 164 script words.
  - The 2 misses were "ngira" (heard "mirai") and the second "skema" (heard "scheme").
  - Each was checked on its own clip:
    - 8.0–9.9 s with the script as a hint: "Ikan lain ngira itu makanan." Without the hint whisper writes "mirah".
    - 61.9–63.5 s, with and without the hint: "Salah satunya skema ini."
  - Those are spelling problems, not misreads. The take reads `narration.txt` word for word.

## Timing method
- `npm run voice -- lampu-umpan --audio <take-1.1.wav>` (whisper alignment), then `scripts/refine-captions.ts` (phrase re-timing between measured pauses, as in genggam-rugi).
- Result: 42 chunks, 159/164 words heard in the right chunk. Every phrase start sits on a measured pause edge; times inside a phrase are spread by syllable count.

## Cues (seconds, after the speed-up)
| Cue | Words | Time |
|---|---|---|
| hook | Ikan ini nggak | 0.14 |
| lure | Di laut dalam | 4.07 |
| bait | Ikan lain ngira | 8.06 |
| teeth | Giginya miring ke | 12.16 |
| twist | Lampunya bukan makanan | 16.29 |
| name | Di keuangan, jebakan | 20.54 |
| mirror | Lo kira ini | 24.85 |
| light | Lampunya: janji untung | 26.58 |
| source | Tapi bukan dari | 32.22 |
| feed | Yang dibayar pamer | 37.22 |
| math | Masalahnya, buat bayar | 42.99 |
| dark | Begitu member baru | 52.38 |
| proof | Tahun dua ribu | 58.34 |
| question | Kalau ada yang | 66.47 |
| (last word) | mana? | 71.32 |

Key words: "hap" 11.17, "Ponzi" 23.48, "lipat" 51.35, "mati" 54.41, "seratus" 63.53, "duitnya" 70.31.

Cold-open checkpoints (real timing):
- The headline "UNTUNG 10% TIAP BULAN?" and the anglerfish with its lit lure are on screen from frame 0; the snap comes at 0.6 s.
- The lure is explained from 4.1 s ("dia gantung lampu kecil di depan mulutnya").
- The bite lands on "hap" at 11.2 s; the teeth answer ("yang udah masuk nggak bisa keluar") follows at 12.2 s.
- The twist ("Lampunya bukan makanan") is at 16.3 s and the name "Skema Ponzi" lands at 23.5 s, with the 1915 portrait as the real anchor.

## Music and SFX
- See `src/episodes/lampu-umpan/Sound.tsx` (effects on picture events, from the house pack `public/sfx/newest`, licence basis in its `manifest.json`).
- **Master:** `npm run render` normalises to −14 LUFS (two-pass loudnorm), true peak ≈ −1.5 dBTP.
