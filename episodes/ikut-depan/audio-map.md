# Audio map — ikut-depan

- **Voice:** the user's second ElevenLabs take, supplied 13 Dec 2026 and chosen by the user for the film. File `ElevenLabs_2026-12-13T16_31_16_bil_indo_ivc_s50_sim75_v4.mp3`: the name suggests a voice called "bil indo" (an instant voice clone), stability 50, similarity 75. That is a different voice from the Zephlyn take, at the user's choice. It was generated from the re-tagged voice text (no hushed/quiet tags).
  - Raw take: `public/voice/ikut-depan.mp3`, 61,81 s, mono 44,1 kHz, −19,5 LUFS. Only three pauses longer than 0,35 s.
  - **Not sped up** (unlike the earlier takes at 1.1×): at 1.1× it would run 56,2 s, under the 60–75 s window, and the read is already brisk. `public/episodes/ikut-depan/narration.wav` = the take at 1.0×, **61,81 s** (window 60–75 s: OK).
  - The first take (Zephlyn, 77,95 s, "hushed" in its file name) was replaced; it stays in git history.
- **Alignment:** whisper.cpp (small) aligned to `narration.txt`: 151/154 words matched (98%). `scripts/refine-captions.ts` re-timed by chunk: 145/154 matched per chunk, across 30 chunks.
  - Not matched: "Di" (heard "Dipot"), "Jean-Henri" (heard "John Hong Kee", close to the French "zhang ong-ri"), "tiga-empat" (heard "3-4").
  - Heard text: `episodes/ikut-depan/voice-cache/heard.txt`. "Lo kira ini soal ulat" was heard without a question mark: listen for whether the turn still reads as a question.
- **Cue times (s):** hook 0,00 · thread 4,51 · rim 8,41 · ring 12,77 · laps 15,95 · twist 19,74 · name 23,94 · mirror 30,04 · queue 31,60 · info 35,80 · fragile 40,56 · proof 43,06 · callback 51,62 · question 56,96. Every scene keys off its words, so the film re-timed itself; the camera keys stay in order.
- **Key words (s):** sejengkal 3,68 · lingkaran 11,88 · putaran 17,38 · information 26,05 · ulat (mirror) 30,97 · sejuta 31,60 / 34,55 · bubar 42,42 · lipat 48,04 · anjlok 50,02 · keluar 54,59 · ada (last) 61,21, ends 61,52.

## Music
`public/episodes/ikut-depan/score.mp3` is an original synthesis made by `scripts/score-ikut-depan.ts`, with no samples. It is 22 layers, ducked under the voice (sidechain) and cut at 61,60 s.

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
