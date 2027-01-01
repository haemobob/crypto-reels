# Audio map — tiga-jalan-2027

- Voice: ElevenLabs Eleven v3, "Ongky Himawan – Calm, Deep" (voice.json, stability Natural 0.5, seed 1), generated through the API from `voice/tiga-jalan-2027.txt` (the approved script, 109 words). One take: 59,25 s (`voice-cache/eleven-e07b411848ace9b3.mp3`).
- Tightened: pauses cut to 0,22 s, fifteen kept longer, read sped up ×1,07 with the pitch kept → `voice-cache/jalan-tight.wav`. Command: `npx tsx scripts/tighten.ts <take> <out> --gap 0.22 --tempo 1.07 --hold 0:0.34,2:0.34,5:0.4,7:0.34,9:0.3,11:0.36,12:0.36,15:0.34,17:0.3,18:0.38,19:0.46,20:0.44,21:0.5,23:0.5,24:0.42`.
- Duration (measured): narration.wav 45,68 s; window 42–58 s OK. With the tail and the outro: 1448 frames, 48,27 s.
- Alignment: whisper.cpp small, 108 of 109 words matched ("lo pilih" is heard as one word). Word times then refined from the take's own pauses (`scripts/refine-captions.ts`): phrase starts are measured, times inside a phrase are an estimate.
- Listen check: nobody has listened to the take yet. "finis", "ngapain" and "lo pilih" are for the user to confirm at Gate 3.
- Cue times (s): hook 0,00 · flip 4,02 · why 8,15 · one 14,11 · two 19,24 · three 23,81 · turn 28,21 · victims 34,48 · payoff 38,33 · end 41,25.
- Music: original, synthesised (`scripts/score-tiga-jalan-2027.ts` → `public/episodes/tiga-jalan-2027/score.mp3`, 114 layers, no samples, no third-party audio). 140 BPM: marimba and a bounce beat in C major over the clouds, C minor with bubbling over the lava. The air clears when road one comes up through the clouds (306 hari). The last chord rings out under the outro (`Soundtrack`). Wind and rail clatter are synthesised in the same file.
- Effects: `Sound.tsx`, on the picture events, from `public/sfx/newest` (cleared on the user's confirmation, 21 Oct 2026).
