# Audio map — jam-siklus

- Voice: the user's ElevenLabs take ("Zephlyn – Calm Neutral and Measured", 30 Nov 2026 14:54), 60.45 s, read word for word; sped to 1.1× (ffmpeg atempo, pitch kept) at the user's request → 54.96 s. Original kept at `public/voice/jam-siklus.mp3`.
- Alignment: whisper.cpp small, 151/156 words matched (unmatched: ke, dasar ×2, sepuluhan; the transcriber wrote "kedasar", "10-an").
- Cues: from `captions.json` (hook, rehook, halving, bottoms, fear, twist, payoff).
- Score: original, synthesized (`scripts/score-jam-siklus.ts`), ducked under the voice.
- Effects (`src/episodes/jam-siklus/Sound.tsx`): marker squeaks on draw-ons, counter ticks on the "now" numbers, paper on page slides, clicks on checklist ticks, a bell on "tepat empat tahun", a low hit on "telat".
