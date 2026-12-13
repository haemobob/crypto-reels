# Audio map — ikut-depan

- **Voice:** the user's ElevenLabs take (Eleven v3, "Zephlyn – Calm Neutral and Measured", Stability Natural), supplied 13 Dec 2026.
  - Raw take: `public/voice/ikut-depan.mp3`, 77,95 s, mono 44,1 kHz, −18,4 LUFS (in line with lampu-umpan at −18,6 and genggam-rugi at −18,2).
  - Sped up 1.1× with ffmpeg `atempo=1.1` → `public/episodes/ikut-depan/narration.wav`, **70,84 s** (window 60–75 s: OK).
  - The file name says the take was generated from the first voice text (the one that still had the `[hushed]` tag). Voiced share 0,77 against 0,81–0,83 for the last two takes: possibly a softer opening, not a whisper. The user decides whether to keep it.
- **Alignment:** whisper.cpp (small) aligned to `narration.txt`: 151/154 words matched (98%). `scripts/refine-captions.ts` re-timed by chunk: 149/154 matched per chunk, across 36 chunks.
  - Not matched: "Di" (heard "Dipot"), "Jean-Henri" (heard "Jen Henry": check the French reading by ear), "tiga-empat" (heard "3-4").
  - Heard text: `episodes/ikut-depan/voice-cache/heard.txt`.
- **Cue times (s):** hook 0,13 · thread 5,15 · rim 9,45 · ring 14,50 · laps 17,81 · twist 22,10 · name 27,00 · mirror 33,57 · queue 35,49 · info 40,01 · fragile 45,60 · proof 48,52 · callback 59,07 · question 65,59. Estimated cues were within 0,3 s of these.
- **Key words (s):** sejengkal 3,71 · lingkaran 13,01 · putaran 19,06 · information 28,91 · ulat (mirror) 34,33 · sejuta 35,49 / 38,37 · bubar 47,24 · lipat 54,26 · anjlok 56,70 · keluar 62,05 · ada (last) 70,47.

## Music
`public/episodes/ikut-depan/score.mp3` is an original synthesis made by `scripts/score-ikut-depan.ts`, with no samples. It is 22 layers, ducked under the voice (sidechain) and cut at 70,92 s.

The idea is the ring: a four-note figure (A, C, E, D) that goes round and never resolves.
- **Fable:** it enters on "lingkaran" and runs at time-lapse speed between "tiga" and "putaran".
- **Twist and name:** an F suspension for the twist, a sparse A minor under the name card, one held E for the mirror.
- **Queue:** a pulse that thins under the copying and stops dead on "bubar" (a falling tone).
- **Proof:** low D minor, a tone climbing to "lipat" and falling on "anjlok".
- **Callback:** the ring figure stops on "keluar", and a warm C major opens at dusk.
- **Question:** an open A sus2.

## SFX
`src/episodes/ikut-depan/Sound.tsx`. Every sound is from `public/sfx/newest` (the user's pack, licence basis in its manifest). Each plays on a visual event, 1–3 frames before its picture:
- **Cuts and pushes:** whooshes on every cut, push and seam.
- **Pops:** on each tag (pemimpin, kepala, ekor, benang sutra) and on "sejuta alasan".
- **Fable:** a camera shutter for Fabre's portrait; a hit when the ring closes; a counter under 335.
- **Twist and name:** a bounce for the green checks, a data whoosh for the loop arrow, a boom on the name.
- **Mirror:** a slow-motion whoosh for the morph.
- **Queue:** a counter for the queue, a data whoosh for the copies spreading back, paper for the news card, a bass drop on "bubar".
- **Proof:** a whip to the board, a riser into ×13, a bass drop on −64%.
- **Ending:** a reveal as the leaders leave, a pop for the final "?".
