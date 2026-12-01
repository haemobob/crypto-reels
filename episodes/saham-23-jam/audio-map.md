# Audio map — saham-23-jam

- Voice: the user's ElevenLabs take ("Zephlyn – Calm Neutral and Measured", 1 Dec 2026 07:55), 57.55 s, sped to 1.1× (ffmpeg atempo, pitch kept) → 52.32 s. Original at `public/voice/saham-23-jam.mp3`. (An earlier 05:33 take used a different, female voice by mistake and was replaced at the user's request.)
- Read: the voice expanded each "WIB" to "waktu Indonesia Barat" (captions keep "WIB"); "NYSE Arca" came out slurred ("nese-rk" to the transcriber); the screen spells it.
- Alignment: whisper.cpp small, 143/148 words matched (unmatched: WIB ×3, Arca, wick).
- Score: original, synthesized (`scripts/score-saham-23-jam.ts`), ducked under the voice.
- Effects (`src/episodes/saham-23-jam/Sound.tsx`): marker squeaks, a clock tick under "23 jam", paper on page slides, a counter on the dots, a hit on "dibanting", a button on the order ticket, ticks on the checklist.
