# Audio map — dua-sentuhan

- Voice: ElevenLabs Eleven v3, "Ongky Himawan – Calm, Deep" (voice.json, stability Natural 0.5, seed 1), generated through the API from `voice/dua-sentuhan.txt` (the approved script, 116 words). One take: 64,21 s (`voice-cache/eleven-eb8efe588168a120.mp3`).
- Tightened: every pause over 0,3 s cut to 0,3 s, a few dramatic ones kept longer (before "nggak digigit" 0,5, "Hap!" 0,38, "Padahal" 0,4, "Belum" and "Masa kalah sama tanaman" 0,45–0,5), read sped up ×1,08 with the pitch kept → `voice-cache/dua-tight.wav` 51,49 s. Command: `npx tsx scripts/tighten.ts <take> <out> --gap 0.3 --tempo 1.08 --hold 0:0.5,2:0.38,8:0.4,14:0.36,20:0.45,22:0.5`.
- Duration (measured): narration.wav 51,49 s; window 45–60 s OK.
- Alignment: whisper.cpp small, 110 of 116 words matched; the rest are "dua ratus dua puluh kali" (whisper writes "220x") and "fakeout" ("fake out"), both heard correctly. Word times then refined from the take's own pauses (`scripts/refine-captions.ts`): phrase starts are measured, times inside a phrase are an estimate.
- Listen check: whisper hears every script word in order; nobody has listened to the take yet, so the pronunciation of "Venus flytrap", "candle" and "fakeout" is for the user to confirm at Gate 3.
- Cue times (s): hook 0,00 · again 4,11 · wait 5,75 · one 7,85 · mirror 11,27 · data 14,48 · wick 19,02 · name 22,65 · rule1 24,17 · rehook 29,82 · rule2 34,66 · exit 37,24 · cost 40,02 · question 44,84.
- Music: original, synthesised (`scripts/score-dua-sentuhan.ts` → `public/episodes/dua-sentuhan/score.mp3`, 70 layers, no samples, no third-party audio). 128 BPM, A minor; every section starts on its own cue, so a downbeat lands on each cut. Silence after HAP and after FAKEOUT; F major only at sunrise; under water in the loss scene; the last chord rings out under the outro (`Soundtrack`).
- Balance (measured per beat): voice −18 to −20 LUFS, music 5–19 dB under it (closest on "Hap!" and "fakeout", the two hits).
- Effects: `Sound.tsx`, one on every picture event, from `public/sfx/newest` (cleared on the user's confirmation, 21 Oct 2026).
