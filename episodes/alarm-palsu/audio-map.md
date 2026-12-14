# Audio map — alarm-palsu

## Voice
- **Source:** the user's ElevenLabs take, received 14 Dec 2026: `ElevenLabs_2026-12-14T14_55_03_Ricki_New_ivc_s50_sim75_v4.mp3`.
  - The voice is "Ricki New" (an instant voice clone, stability 50, similarity 75, per the filename), **not** the usual "Ongky Himawan – Calm, Deep". Noted for the user at delivery.
  - The raw take is kept at `public/voice/alarm-palsu.mp3`. No speed change.
- **Duration:** 72.36 s measured (`public/episodes/alarm-palsu/narration.wav`); window 60–75 s: OK. Loudness of the raw take −22.2 LUFS; render normalises the mix to −14 LUFS.
- **Alignment:** whisper.cpp, 174/174 words matched (100%); `refine-captions` re-timed 164/174 words in 46 chunks. The take reads `narration.txt` word for word.
- **Cue times (s):** hook 0 · guard 4.34 · fake 10.21 · steal 15.48 · switch 18.94 · twist 24.02 · name 29.96 · mirror 38.51 · china 40.11 · sec 49.58 · callback 59.86 · question 65.53 · last word ends 72.36.
- **Cold-open timing:** "Cukup satu teriakan" 2.9 s; the guard's job from 4.34 s; the real hawk on "elang" 7.6 s; everyone runs 9.4 s; the fake call from 10.21 s; "Padahal langitnya kosong" 14.0–14.8 s.
- **Pauses > 0.35 s** at about 2.9, 7.3, 10.2, 14.0, 16.6, 18.9, 21.7, 26.9, 33.9, 36.4, 45.1, 48.3, 58.7, 63.1 and 69.8 s; seams sit on them.

## Music
`public/episodes/alarm-palsu/score.mp3`: an original synthesis made by `scripts/score-alarm-palsu.ts` (no samples), 96 BPM, D pentatonic. It is ducked under the voice (sidechain) and cut at 72.16 s.

| From (s) | Layer | Meaning |
|---|---|---|
| 0 | afternoon pad + pentatonic walk | a quiet Kalahari afternoon, the meerkats digging |
| 10.21 | suspended pad | the fake call: something is wrong |
| 14.0 | thin open fifth | "langitnya kosong": the empty sky |
| 15.48 | quick descending walk | the theft |
| 18.94 | B-minor pad + walk | it switches voices |
| 24.02 | G add9 | the twist: the lie works because the calls are often true |
| 29.96 | D minor + one pluck a bar | the name: FUD |
| 38.51 | cold pad | the mirror, the line world |
| 40.11 | clock pulse | the 2014 rumour spreading |
| 47.0 | falling glide | "turun tujuh setengah persen" |
| 49.58 | E pad + pulse, doubling on "buruan", stopping dead on "dibobol" | the 2024 SEC account post |
| 59.86 | dusk pad + slow walk | the callback: meerkats that stop running |
| 65.53 | D sus2 with echo, unresolved | the closing question |

## Drongo calls
`public/episodes/alarm-palsu/calls.mp3`: 13 synthesized calls from the same script (ring = three chucks, zig = a warble, own = two low barks in the victim's voice), not ducked, played at 0.32. Placed on teriakan, teriak (×2), suaranya, ganti, korbannya, sering, beneran, the name, the callback, ditipu, the question and the last "suaranya". Original, no recordings used.

## Sound effects
- **Source:** `public/sfx/newest/` (the user's pack, cleared on the user's confirmation, 21 Oct 2026). Placed in `src/episodes/alarm-palsu/Sound.tsx`.
- **Events:**
  - whooshes (deep-short, deep-light, transition-swoosh, data-whoosh, slow-mo) on camera moves, the swoop, the whips into the cards;
  - pops and reveals on the bubble words, the pie, the FUD letters, the card lines;
  - switch-clicks and click-3 on the notebook labels and the marker;
  - coins-money-drop when the line-world people drop their coins on "stop" and when a new coin pops on "buruan";
  - jail-lock-2 on the DITARIK and DIBOBOL stamps;
  - bass-drop-descend on "turun"; cinematic-boom-soft on the twist and the question; impact-bass-echo on the name;
  - paper-movement and chalk-slide on the notebook.
