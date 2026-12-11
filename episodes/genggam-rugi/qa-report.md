# QA report — genggam-rugi

Both audits are done **before final rendering** (the user renders the final MP4). Update the two result lines; `npm run audit -- <id>` reads them and warns at render time while either is not PASS.

Retention audit result: PASS
Visual-quality audit result: PASS

## Part A — Retention audit

### Script audit (Gate 1, 11 Dec 2026; times then estimated at 150 wpm)
- [x] 1. **Hook:** a stranger can say what is at stake. "Monyet ini ketangkep. Nggak ada yang ngiket dia. Dia sendiri yang nggak mau lepas.": a free animal caught by its own grip.
- [x] 2. **Evidence by second 5:** for this format, the hook's evidence is the picture itself (the arm in the coconut, no rope on the monkey).
  - **Format exception (accepted at Gate 1):** the real evidence (Odean, CoinGecko) arrives at the mirror.
- [x] 3. **First payoff by 8–12 s:** "…kepalannya nggak muat keluar." An open hand fits, a fist doesn't: the trap is the grip.
- [x] 4. **Reason to continue:** a chain of answers that each raise the next question:
  - why won't it let go? → the twist → the name;
  - "Lo kira ini soal monyet?" → does it happen to real investors? → the study;
  - how bad is it in crypto? → the coin well;
  - what can I do? → the question.
- [x] 5. **Concrete nouns:**
  - monyet, kelapa, beras, kepalan, pemburu; then akun, koin, puncak, "sepuluh kali lipat";
  - the only term, *loss aversion*, is defined in the next sentence.
- [x] 6. **Cut test:** the "kita rela ambil risiko lebih besar" line, "Ada cerita lama", the "Jadi" bridges and the cost line were cut (197 → 168 words). Nothing repeats the hook.
- [x] 7. **Promise/payoff:** the opening's "dia sendiri yang nggak mau lepas" is answered by "Cukup buka tangannya", then the viewer's own version, the question.
- [x] 8. **Truth test:**
  - the fable is told as a story (no claim about real hunting);
  - 1,5× is US stocks 1987–1993, and the card says so;
  - Bitcoin: "polanya juga ketemu", not "selalu";
  - 47/100 is dated 11 Des 2026 on the well;
  - the close says "bukan soal jual atau tahan" (no advice).
- [x] 9. **Silent test:** checked on the built film below.
- [x] 10. **Share reason:** the friend still holding a 2021 coin, "nunggu balik modal".

### Re-measured on the take (11 Dec 2026; captions.json, 71.78 s)
- **Hook:** "Monyet" at 0.00 s. Frame 0 shows "MONYET INI KETANGKEP SENDIRI" over the caught monkey.
- **Lean:** "Nggak ada yang ngiket dia" 2.17–3.21 s; the camera pans along the rope to the stake.
- **Snapback:** "Dia sendiri yang nggak mau lepas" 3.64–4.95 s, with a tug on "lepas".
- **First answer:**
  - the trap is set from 5.59 s: the hole is carved on "berlubang", the rice pours on "segenggam" (8.45 s);
  - the fist jams on "muat" at 14.24 s.
  - That is about 2 s later than the 12 s target, because the take reads slower than estimated. The mechanism itself is on screen by 9.9 s, and each beat on the way is an answer, not a teaser.
- **No second intro:** the twist "Yang ngiket monyet itu bukan kelapanya" (20.80 s) carries the story forward.
- **Ladder:**
  - hunter and panic 15.60 s;
  - twist 20.80 s, "Tapi genggamannya sendiri" 23.42 s;
  - name 25.54 s ("loss aversion" 27.56 s), "dua kali" 30.36 s;
  - re-hook "Lo kira ini soal monyet?" 33.36 s, paid by the study at 35.22 s (10.000 akun) and 38.94 s (1,5×);
  - "Yang rugi digenggam, nunggu balik modal" 41.74–43.94 s;
  - Bitcoin 44.77 s;
  - re-hook "Di crypto, kelapanya lebih dalam" 46.97 s, paid at 49.51 s ("separuh") and 53.43 s ("puncak");
  - ×10 at 57.11 s;
  - the callback "Monyet itu bisa pergi kapan aja" 59.76 s, the hand opens at 62.1 s;
  - the question 63.50–71.78 s.
- **Re-hooks:** about every 13 s (20.8, 33.4, 47.0, 59.8 s). Each is paid within 2–7 s.
- **Payoff timing:** the question starts at 88% of the runtime and is the last content beat. The final frame is the empty coconut with the bait lit again, under the question. It echoes the opening close-up of the arm in the hole, so the end loops into the first frame.
- **Length:** 71.78 s of narration + 0.6 s tail + 2 s outro = 74.4 s, inside the 60–75 s window. That's longer than the 35–60 s default, as accepted at Gate 1: the fable needs its 25 s.

### Hook checks (2 Dec 2026 rule)
- **Context:** "Monyet" is the first word and the frame-0 headline's first word. For this format the fable's subject counts as the topic (Gate 1).
- **Lean by ~3 s:** "Nggak ada yang ngiket dia" at 2.17 s.
- **Snapback by ~5 s:** "Dia sendiri yang nggak mau lepas" at 3.64 s.

### Viewer-value gate
- [x] Understandable within three seconds.
- [x] A reason to care (the mirror turns it on the viewer at 33 s).
- [x] An early payoff (the trap's mechanism, 5.6–14.4 s).
- [x] Each section adds new information.
- [x] The mechanism is shown (the x-ray: an open hand passes the hole, a fist can't).
- [x] No removable sentence.
- [x] Worth remembering (the fresh-money question).
- [x] Delivers the promise; no follow/save/share request.

### Rejection gates
- All NO on the built film (11 Dec 2026), except "nothing recognisably real in the first 3–8 s".
- That one is YES by design: the format exception the user accepted at Gate 1. The real anchor is the Odean card at 35 s.

## Part B — Visual-quality audit (built film, 11 Dec 2026)

Checked on the full render `output/genggam-rugi.mp4` (pass 10, the final one, after the Gate 3 fixes below):
- contact sheets at 2 fps (`output/genggam-rugi-review/sheet-1..3.jpg`);
- a strip before, during and after each of the 14 seams (`seams.jpg`);
- the first 3 s and last 2 s (`ends.jpg`);
- 25 full-resolution stills at the cue words.

**Motion:** measured by the pace gate on the full render and sampled at 2 fps. It was NOT watched in real time; the user's playback at Gate 3 is the first real-time watch.

### Pace gate (`npx tsx scripts/pace.ts output/genggam-rugi.mp4 --outro 2`)
Final render (pass 10), 72.4 s measured (outro excluded):

| Measure | Result | Target |
|---|---|---|
| Longest still stretch | 1.2 s | ≤ 1.5 s |
| Still stretches over 1.5 s | none | none (≤ 2 marked thesis holds) |
| Still time | 22.4% | ≤ 25% |
| Visual events | 30.7/min, median gap 1.87 s, max 3.73 s | median ≤ 2.5 s, max ≤ 4 s |
| First picture change | 0.6 s | ≤ 1 s |
| Hard changes (info) | 100.3/min (the dives, morphs, blur swaps and the trap's hand actions) | — |
| Mean activity (info) | 2.32 | — |

No thesis holds were needed.

The first render failed four measures:
- first change at 2.17 s;
- still time 29.6%;
- event gaps of 7.8 s (the well) and 5.7 s (the question);
- two still stretches of 1.7–1.8 s at the end.

Fixes, each an action on a word, not decoration:
- a tug on "ketangkep" (0.6 s), with the camera drifting from frame 0;
- the monkey freezes on "Tapi" before the push and the dive (it stops pulling but keeps holding);
- the shallow half of the well fills as it's dug, and the deep 47 plunge on "separuh";
- the −90% bars snap red on "sembilan";
- a push toward the ×10 column while the first block waits;
- the fist squeezes once as "loss aversion" lands;
- the ending moves closer to the empty trap three times ("Tiap koin lo merah", "kalau", "lo mau beli"), and the bait in the hole lights again on "beli".

### Gate 3 fixes (user feedback, 11 Dec 2026; passes 9–10)
The user's notes on pass 8: the coconut didn't look like a coconut; the trap didn't show the coconut being cut or the rice being poured; the hand holding the rice looked off. Fixes:
- **Coconut, redrawn everywhere** (the fable, the morph, the x-ray, the cover):
  - a brown husk with fibre strokes running from the three dark "eyes", shading, shell ridges and edge hairs;
  - the opened hole shows a dark shell rim, white flesh and the cavity;
  - the x-ray cross-section now has husk, shell and white flesh.
- **The cut:** a knife held in a fist cuts a circle around the top on "berlubang … kecil"; the cut line is drawn as it goes, then the plug pops out and tumbles away (a click and a short whoosh).
- **The pour:** a burlap rice sack (tie, rolled rim, a heap of rice in its mouth) comes in, tips on "segenggam", and pours a stream of grains into the hole; the heap in the sack goes down while the rice in the cavity lights up.
- **Hands:** the hunter's gloves are replaced by bare skin hands with a sleeve and cuff, drawn in two poses (open to press the coconut down, a fist around the knife and the sack). The monkey's fist now has knuckles and a thumb.
- **Framing:** the trap camera sits lower, so the hands stay clear of the micro captions ("kelapa", "kecil") in every checked frame.
- **Pass 10:** pass 9's push into the hole on "di dalamnya" blurred the pour for about half a second (the camera motion blur scales with speed). That one move now carries 15% of the blur; the push still happens, the grains stay sharp.

Pass 6 (after the overlap fixes) passed everything except one gap: 5.17 s without a new event while the trap is set (5.60–10.77 s), because the knife's new entrance from the right eases in. Two more actions on words fixed it for pass 7:
- the coconut lands with a thud on "kelapa" (a short camera jolt, on the bass hit already there);
- a quick push into the hole, onto the rice, on "di dalamnya".

### Layout rules
- **Text vs graphics:** no headline or label overlaps a graphic in any checked frame.
  - Headlines sit in the top zone (452–640).
  - The pass-5 review found five brief overlaps, all fixed for pass 6:
    - the knife's glove entered through the caption; it now comes in from the right;
    - the coconut started its drop behind the "Pemburu" caption; it now drops from lower;
    - the monkey's arm crossed the "Riset Tversky & Kahneman" bar title; it now leaves before the bars arrive;
    - the cream study card slid under the caption and logo during the tilt up and the pan down; it now fades in after the tilt and out before the pan;
    - the ×10 headline lingered over the exit from the phone; it now clears on "Monyet".
  - Pass 8 had the hunter's sleeve behind the caption "Pemburu … kelapa" for about a second; since the Gate 3 redraw the hand comes in from the upper right and clears it.
  - The well's rim stays below 630 whenever a headline is up. A first pass had the "47 dari 100" sub-line touching the rim; the well's framing was lowered.
  - The name card's bars sit at 960–1440, under the LOSS AVERSION headline (560–640).
- **Full frame:** no scrims, vignettes or crops over the graphics. Edge crops happen only while the camera is close on the fable world, which continues past the frame.
- **Labels and sources:**
  - "ilustrasi" is on the phone's screen for as long as its red line is shown;
  - sources are built in: the card headings "Studi Odean (1998)", "Riset Tversky & Kahneman (1992)", "Riset Bitcoin, 2023", and the well's axis label "jarak dari harga puncak, data CoinGecko 11 Des 2026";
  - no footnote lines, no mono or dot-separated labels.
- **Safe zones:** key visuals stay inside 90 px sides and out of the top 250 and bottom 350, except the corner logo (from frame 0, as decided 21 Oct 2026).
- **Captions:** the micro caption is muted under the name card (it would spell "loss aversion" under the headline) and under the final question, from "Kalau". (Pass 7 muted it from "tanya", which left 1.4 s with no text on screen while "tanya satu hal" was spoken; fixed in pass 8.)

### Opening
- Statement (the headline) → the fable picture → the trap's mechanism → the x-ray. The real anchor comes at the mirror (format exception, accepted at Gate 1).
- Opening motion is restrained: a push, a pan along the rope, a close-up. The hero moves (the x-ray dive, the morph) wait for 11.8 s and 34 s.

### Demonstration and sound-off
- **Muted read:**
  - the caught monkey;
  - the knife cutting the circle, the plug popping out, the sack pouring rice into the hole;
  - the fist that can't pass the hole (red marks at the rim);
  - "Bukan kelapanya. Tapi genggamannya." with the ring on the fist;
  - LOSS AVERSION with the ≈2× bars;
  - the monkey becoming a person with a phone;
  - the study card (10.000 akun, 14,8% vs 9,8%, 1,5×);
  - the well with 47 red bars under −90%;
  - ×10 stacked;
  - the hand opening;
  - the question.
- Every graphic demonstrates the spoken step. The city and the forest are the two worlds, not decoration.
- **Simulation:** the phone's falling line is labelled "ilustrasi". The well and the study are real data with their sources built in.

### Technical (ffprobe on `output/genggam-rugi.mp4`)
- 1080×1920, 30 fps, H.264 + AAC 48 kHz stereo, 74.40 s (71.78 s narration + 0.6 s tail + 2 s outro).
- Integrated loudness −14.1 LUFS, true peak −1.2 dBFS, LRA 2.3 LU (two-pass loudnorm in `npm run render`, which also validated the file). Pass 9 peaked at −0.6 dBFS on the bounce under "lipat" (57.2 s); the bounce was lowered for pass 10.
- `blackdetect` flags only 72.37–74.33 s: the outro (a small logo and the brand line on navy). There are no unintended black frames.

### Sound
- **Narration:** the user's Zephlyn take at 1.1×.
- **Score:** original, `scripts/score-genggam-rugi.ts`, ducked under the voice. It follows the story:
  - A minor with a music-box figure for the fable, stopping dead on "muat";
  - E sus over the jammed fist; a climbing pulse at dawn;
  - an F suspension that resolves to C on "genggamannya";
  - a held A for the mirror; D minor in the city;
  - low C minor in the well, with a falling tone and a ×10 climb;
  - the fable's figure again, opening to A major on "buka";
  - open D major under the question.
- **Effects:** 90 events from the house pack (`public/sfx/newest`), on the picture: whooshes on moves and dives, thuds on the tug and the knocks, a click as the cut piece pops out, clinks on the rice, pops and counters on the cards.
- **Master:** two-pass loudnorm to −14 LUFS, validated by `npm run render`.

## Scores (1–5; any score below 4 → targeted revision and re-check)
| Hook | First 12 s | Real-world opening | Educational payoff | Reward ladder | Understanding | Hierarchy | Camera | Transitions | Rhythm | Brand | Factual accuracy |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 5 | 4 | 3 (format exception, accepted) | 5 | 4 | 5 | 4 | 4 | 4 | 4 | 5 | 5 |

## Known limitations
- Motion was measured and sampled, not watched in real time.
- The first real-world anchor comes at 35 s (the format's exception).
- The fist jams at 14.2 s, about 2 s after the 12 s first-payoff target, though the mechanism is set up by 9.9 s.
- The hunter and the outline person are simple pictograms (polished once: coat, staff, sack; the hunter's hands redrawn at Gate 3).
- The morph is a quick fade-and-draw swap, with no shape-to-shape interpolation of the figures.

## Final verified artifact path
`output/genggam-rugi.mp4` (rendered in the cloud for checking; the user renders the final MP4).
