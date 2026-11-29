# Audio map — btc-ath-kecewa

## Voice (29 Nov 2026)
- Take: the user's ElevenLabs MP3 ("Zephlyn – Calm Neutral and Measured", file `ElevenLabs_2026-11-29T11_32_48_Zephlyn_-_Calm_Neutral_and_Measured_pvc_s50_sim75_v4.mp3`), read from `voice/btc-ath-kecewa.txt`. Not the house voice ("Ongky Himawan – Calm, Deep"); the user chose it for this episode.
- Duration: 64.99 s as recorded; sped to 1.1× (ffmpeg atempo, pitch kept) at the user's request (29 Nov 2026) → 59.09 s, 152/154 words matched.
- Alignment: whisper.cpp small, 150/154 words matched (97%); unmatched (placed between neighbours): ke, setengah, Dobel ×2.
- Cues: hook 0.08 · cycles 8.48 · rule 22.39 · math 28.69 · timing 39.86 · payoff 52.31 s.

## Music and effects
- Score: original, synthesized (`scripts/score-btc-ath-kecewa.ts` → `public/episodes/btc-ath-kecewa/score.mp3`): bright C / G / A-minor / F / D-minor layers by cue, a clock tick under the timing beat, an open C sus2 for the payoff; ducked under the voice.
- Effects (`src/episodes/btc-ath-kecewa/Sound.tsx`, the 52-sound pack in `public/sfx/newest`, licence basis in its manifest): whoosh at the hook cut, a bounce + counter + pop per cycle, clicks on the ×0,7 tags, a bell on "sisa", presses for the halving arches, a riser and impact on the $1M gap, a bass drop on "ekspektasi".
- Master: loudnorm to −14 LUFS in `npm run render`.
