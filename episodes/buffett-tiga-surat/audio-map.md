# Audio map — buffett-tiga-surat

- Voice: the user's ElevenLabs take (Eleven v3 studio export `…elevenlabs-v4_respectful_Wa_2026-12-02T17_10_11.mp3`, 75.15 s raw). The filename doesn't name the voice; its pitch matches the earlier Zephlyn takes (median F0 123 Hz vs 125 Hz saham-23-jam, 122 Hz jam-siklus). Raw take kept at `public/voice/buffett-tiga-surat.mp3`.
- Speed: 1.1× (atempo, pitch kept) → `public/episodes/buffett-tiga-surat/narration.wav`, **68.30 s measured**.
- Alignment: whisper.cpp small, 168/180 words matched (93%). The unmatched words were whisper formatting numbers ("1996" for "96", "1-0", "0"), English names ("Hamburgshire", "Grit") and "apapun". Re-transcribed in isolation, they are heard as "usia 96", "Saham Berkshar…" and, with a prompt, "bisa jadi nol?". The take reads `narration.txt` word for word.
- Window: 50–70 s (widened from 66 s: the take is slower than the 64–68 s raw target, and 1.1× is the user's standing speed).
- Cue times (s): hook 0.10 · rat 3.37 · snap 6.38 · scale 10.30 · r1 15.28 · fng 21.17 · r1x 25.98 · r2 31.14 · liq 39.44 · r3 47.18 · r3x 53.24 · pay 56.14 · end 63.62 · last word ends 68.30.

## Music
`public/episodes/buffett-tiga-surat/score.mp3` is an original synthesis (`scripts/score-buffett-tiga-surat.ts`, no samples), ducked under the voice:
- F major tribute bed (0–6.4 s);
- B♭ lift on "Tapi";
- E♭ swell with fast plucks under the tower;
- A minor with a slow tick for rule 1 and Fear & Greed;
- thin D minor with a pulse for rule 2, **cut dead on "Sekali" (45.0 s)**, so "kena, semuanya nol" lands in silence;
- C major for rule 3;
- open G for the checklist;
- the opening F major again under the last line (callback), cut 0.08 s after the last word.

## SFX (`src/episodes/buffett-tiga-surat/Sound.tsx`, all from `public/sfx/newest`, licence basis in its manifest)
| Moment | Sound |
|---|---|
| Title (0 s) | cinematic-boom-soft (0.28, cut at 3 s) |
| 96 TAHUN badge | ui-clicks-notification-pop |
| Off-white flip, coin lands | whoosh-deep-light, coins-money-drop |
| Red X on "kuadrat" | chalk-slide-medium |
| Flood back to dark, letters fan out | transition-swoosh, paper-movement-2 |
| Tower: push in, stacking, climb, number, reveal | whoosh-deep-short, coins-money-drop ×2, metalic-riser, ui-glitchy-counter, whoosh-deep-light |
| Rule 1 page, two highlighter sweeps | paper-movement-2, chalk-slide-medium ×2 |
| Zoom through "fearful" → gauge, needle to 12 | whoosh-deep-short, ui-glitchy-counter, digital-bounce |
| BELI button, cursor, lock | ui-reveal, click-3, jail-lock-2 |
| Whip to "2", 2010 page, sweep | ese-fight-pack-whoosh-slowmo-01, paper-movement-2, chalk-slide-medium |
| Chain: push in, 10 multiplier chips | transition-swoosh, bright-ui-retro-click ×10 |
| ×0 slam, balance falls, LIKUIDASI stamp | whoosh-and-hit-2, bass-drop-descend, slick-ui-mechanical-button-press |
| Zoom to 1996 page, sweep, ring draws, tokens | whoosh-deep-short, chalk-slide-medium, ui-reveal, ui-clicks-notification-pop |
| Hype coin bounces off the ring | digital-bounce |
| Ring → checklist, three ticks | transition-swoosh, switch-click ×3 |
| Finale: card, X, coin into ring, guards, glow | paper-movement-2, chalk-slide-medium, whoosh-deep-light, ui-clicks-notification-pop ×3, ni-sound…positive-notification |

Loudness: `npm run render` normalises to −14 LUFS (two-pass loudnorm), true peak ≈ −1.5 dBTP.
