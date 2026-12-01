# Audio map — saham-23-jam

- Voice: the user's ElevenLabs take (1 Dec 2026, 05:33), 64.99 s, sped to 1.1× (ffmpeg atempo, pitch kept) → 59.06 s. Original at `public/voice/saham-23-jam.mp3`.
- Read: the voice expanded each "WIB" to "waktu Indonesia Barat" (captions keep "WIB"); "NYSE Arca" came out slurred ("nes-erk" to the transcriber, 0.66 s); the screen spells it.
- Alignment: whisper.cpp small, 139/148 words matched (unmatched: WIB ×3, NYSE, Arca, tiga, kali, wick, ngapa-ngapain).
- Score: original, synthesized (`scripts/score-saham-23-jam.ts`), ducked under the voice.
- Effects (`src/episodes/saham-23-jam/Sound.tsx`): marker squeaks, a clock tick under "23 jam", paper on page slides, a counter on the dots, a hit on "dibanting", a button on the order ticket, ticks on the checklist.
