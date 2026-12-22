# Audio map — rekap-2026 (wordless chart race)

- **Voice: none.** User direction 22 Dec 2026: a simple, non-narrative, fast chart race. The narrated version's ElevenLabs take (73,05 s) and its notes are in git history (ad8c5f5); `narration.wav` was removed and `captions.json` has no words (`captions: "none"`).
- **Music**: original, synthesized, no samples: `scripts/score-rekap-2026.ts` → `public/episodes/rekap-2026/score.mp3` (32,04 s), played by `EpisodeModule.Soundtrack` across the Reel and the outro. 128 BPM on the picture's grid (`race.ts`):
  - 0–26,25 s: Am – F – C – G a bar each; kick on every beat from frame 0, off-beat hats, clap on 2 and 4 from bar 2, sixteenths from bar 3, eighth-note bass.
  - 26,25 s (21 Des): the drums stop; G held, bass on each beat as the values land, a riser.
  - 28,13 s (winner): C add9 with a crash; kick and hats return for the last bar.
  - 30,0 s: a final boom + C add9 chord and a crash ring out under the 2 s outro.
  - Pre-mix integrated −19,8 LUFS; the render normalises the whole mix to −14 LUFS.
- **SFX** (`Sound.tsx`, pack `public/sfx/newest`, user-cleared): data-whoosh at 0; one per incident on its beat (pop / digital-bounce alternating; whoosh-and-hit-2 for the falls: gold −10%, Bitcoin −14%, IHSG −11,6%, S&P −4,4%); deep whoosh into 21 Des; digital-button as each loser's value lands; the positive chord for the S&P 500; data-whoosh under the winner's tracer.
