# Project Analogy Storytelling: study of five fable-to-concept Reels (11 Dec 2026)

The user supplied five Reels (same channel by look and voice) and asked how their delivery can work for Cryptonite: **a visual story or analogy first, the real education after**. The user likes the visuals. Each file was measured with `npm run pace`, read at 1 fps plus key frames, and transcribed with whisper. The files stay outside the repo (third-party videos). This is a study of technique: we don't reuse their fables, scripts or drawings.

## Measurements

| | 1 chicken + red dot | 2 snake + saw | 3 guard dogs + sheep | 4 wolf + blade | 5 snake in a well of mice |
|---|---|---|---|---|---|
| Length (720×1280, 30 fps) | 66.4 s | 77.1 s | 78.4 s | 80.8 s | 99.1 s |
| Words / rate (English) | 184 · 166 wpm | 212 · 165 wpm | 225 · 172 wpm | 214 · 159 wpm | 260 · 157 wpm |
| Narrator | first person (the farmer) | third person | first person (the farmer) | first person (the hunter) | third person |
| Concept named | Stigma | Hostile attribution bias | Moral disengagement | Social trap | Identification with the aggressor |
| Name on screen at | 34 s (51%) | 35 s (45%) | 44 s (56%) | 41 s (51%) | 55 s (56%) |
| Pivot to the real world at | 40 s (60%) | 41 s (53%) | 49 s (63%) | 48 s (59%) | 70 s (71%) |
| Last line | "Who put the dot there?" | "Who put the saw there?" | "Who gave them the job?" | "Who put the blade there?" | a maxim, no question |
| Still time · median event gap | 6.8% · 1.9 s | 8.5% · 1.4 s | 6.0% · 1.1 s | 2.4% · 3.1 s* | 1.0% · 1.1 s |
| Sound | −14.5 LUFS, continuous bed | −14.4 LUFS, sparse (drops to silence between lines) | −14.5 LUFS, bed | −14.6 LUFS, bed | −14.3 LUFS, bed |

\*Reel 4 holds slow drifting shots on the wolf, which the event detector reads as one long gap (max 17.7 s); the frame is never still (2.4%).

The bed in four of the five sits only about 8–10 dB under the voice (quietest tenth of the film ≈ −23 to −27 dBFS vs a voice median ≈ −18 dBFS): the music is part of the mood, not a background hum. Our own narration runs about **150 words a minute** (lima-candle 149, cetak-uang 150, seratus-juta-pertama 157), so a 60 s Reel holds about 150 words.

## The skeleton: fable → twist → name → mirror → callback → one question

All five use the same eight beats, in the same order. A labelled strip of two of them is kept with the reference files (`skeleton-strip.jpg`, outside the repo).

| # | Beat | Where | What it does | Example |
|---|---|---|---|---|
| 1 | **Hook** | 0–4 s | The whole fable in one sentence, outcome included, with a hole in it. Then a snapback. | "Yesterday, I put one red dot on a chicken. By morning, the others had killed it." → "I never touched it." / "A snake died fighting a saw **that never moved**." |
| 2 | **Fable** | 4 s → ~40% | 6–10 short sentences, one visible action each, cause → effect. Animals act on instinct, so nobody needs prior knowledge. Time words carry it: *last night… then… by morning*. | "It sees a red mark and it attacks. Then all the others join in." |
| 3 | **Twist** | ~35–45% | One ironic line that *is* the lesson, still inside the fable. | "It wasn't the saw that killed him. It was his own reaction." / "He never knew it was his own." / "He has a dot, I don't. So I am safe." |
| 4 | **Name it** | ~45–56% | "Psychologists have a name for this." The world darkens and the term appears alone in big tracked capitals. Then one plain definition that says *we*. | STIGMA → "It's when a label turns someone into a person everyone is taught to reject." |
| 5 | **Mirror** | ~55–65% | "You think I am talking about chickens." The animal world turns into the human world **in the same composition**; the meaning object stays. | The farmer's hand with the red marker now hovers over a crowd of outline people. |
| 6 | **Real world** | ~60–90% | Three concrete examples (a list of three), each its own mini-scene. Numbers appear as objects in the world. | A notice board: fuel 1529 → 1749 ↑, bread 24 → 31 ↑, pay 1200 = 1200. |
| 7 | **Callback** | ~85–95% | Back to the fable for one new fact that hits harder, or its last image with a new meaning. | "And the chicken that attacked the hardest last night? I marked it this morning." / "And the blade stays spotless. It always does." |
| 8 | **One question** | last ~5 s | "So when [real trigger], ask yourself one thing: Who put the [fable object] there?" The fable object becomes the tool the viewer keeps. The last frame is back in the fable, so it loops. | "Who put the dot there?" over the crowd; the hunter's blade alone in the snow. |

### The writing devices
- **The hook is a complete mini-story with a missing step.** That's stay-board row 2 (A → B without C): dot → dead chicken, "I never touched it". Reels 2 and 3 open on the outcome (row 1: result first, then the steps).
- **A first-person manipulator** (farmer, hunter) in three of five. The calm "I" who set the trap is unsettling and makes the viewer ask *why* from the first line.
- **Every sentence is a picture.** No sentence is abstract until the name card.
- **The name is a reward.** "There's a word for this" feels like learning a secret, and gives the viewer a term to search and repeat.
- **The mirror line re-uses everything already watched.** "You think I'm talking about chickens" turns 30 seconds of fable into a second payoff. It's a re-hook at ~60% that costs no new setup.
- **Lists of three** in the real-world part ("a traitor, an enemy"; "police, judge, media"; "fuel, food, pay").
- **One spine object** travels the whole film: the red dot, the saw, the blade. It starts as a prop, becomes the concept, and ends as the question.

## The visual system (what the user likes)
- **Flat 2D illustration, night, muted.**
  - Charcoal, slate-blue sky with a soft moon, desaturated fills: beige chickens, olive snake, rust dogs, grey wolf.
  - Every shape has a thin off-white hand-drawn outline over a flat fill. No gradients except the sky and light pools.
- **One saturated accent carries the meaning:** red (the dot, the marker tip, blood, paws). Everything else is grey-scale. The eye goes where the meaning is.
- **Two render modes:**
  - the fable world is *filled* (warm, tactile);
  - the human world is *line only* (white outline figures, faceless, "everyone").
  - The switch of mode *is* the pivot.
- **The narrator is a faceless presence:**
  - a man in a hat and long coat, seen from low angles or only as gloved hands with the marker;
  - his hand crosses from the fable into the human world.
- **Time of day tells the story.** Night while the trap works, dawn on "by morning" (the snake's forest turns gold), night again for the callback.
- **Crowds as scale:** dozens to hundreds of repeated animals or outline people. Our pictogram study's "crowds are data", without the numbers.
- **Data as objects in the world:** price cards pinned to a notice board, a TV news frame, a phone in a hand, a courthouse, a cell door.
- **A cinematic 2D camera.**
  - Each sentence gets its own framing: wide establishing, low angle on the predator, close-up on the object, an overhead crowd.
  - Slow parallax pushes inside the shot; cuts on the sentence's first word.
  - The frame is almost never still (1–8.5%).
- **Type:**
  - a one-word caption, small white bold sans, centre of the frame;
  - the concept name in big tracked capitals in the same spot, on a darkened, near-empty frame;
  - no other text at all.
- **Sound:** a slow, deep, intimate voice and a dark ambient bed that never stops (except in Reel 2). The name card gets the most space around it.

## Why it holds attention (in our rule terms)
1. **The hook passes the stay board on its own:** A → B without C (row 2) or the result first (row 1). The viewer waits for *how*.
2. **Zero entry cost.** Animals and instinct need no finance knowledge, so non-followers stay. The topic is hidden, so nobody skips because "this isn't for me".
3. **A ladder of rewards without a single number in the first half:** each fable sentence answers the last one's "and then?"
4. **Three re-hooks are built into the form:** the twist (~40%), the name (~50%), the mirror (~60%), plus the callback near the end. That's one every 10–15 s.
5. **The ending loops.** The question names the fable object and the last frame returns to the fable.
6. **Share trigger:** the term plus the question are something to send ("this is what happened to you").

## What we don't borrow
- **The hidden villain.**
  - Their mirror is always "the government knows this trick too": unfalsifiable and political.
  - Ours has to be a **real mechanism or our own bias, shown with real data**.
  - A named culprit appears only with a verdict or an official source (OJK, a court, a regulator).
- **Gore.** Blood, killing, licking a blade. We keep the tension (a trap closing, a light going out, a shadow arriving) without violence. Red stays semantic: loss only.
- **Their fables.** The five stories, the red dot, the saw and the blade are theirs. We write our own fables.
- **Folklore told as fact.**
  - A fable is told as a story.
  - Only a real experiment or a real biology fact may be told as fact, and it gets a source in `sources.md`.
- **Length.** 66–99 s with half spent in the fable is too long for our viewers (the gaji-masuk notes: readable, but don't make people wait). Our fable gets 35–40% of a 60–70 s Reel. The crypto mechanism needs the time for real data.
- **The centre-frame caption.** We keep the top micro caption (house style). The name card takes the centre.

## The Cryptonite version

### Beat map for a ~65 s Reel (~160 words)
| Time | Beat | Line pattern (Indonesian) | Picture |
|---|---|---|---|
| 0–4 s | Hook | "[Hewan] ini [hasil]. Padahal [yang dikira penyebab] nggak [terjadi]." | The fable's strongest frame: the outcome, or the trap being set |
| 4–20 s | Fable | 5–7 sentences, one action each | Fable world at night, one framing per sentence |
| 20–24 s | Twist | "Yang [menjebak] dia bukan [benda]. Tapi [perilakunya sendiri]." | Close-up on the meaning object |
| 24–30 s | Name it | "Di psikologi, ini ada namanya." → TERM + a one-line plain definition | The world darkens; the term card (thesis hold ≤ 1.5 s) |
| 30–33 s | Mirror | "Lo kira ini soal [hewan]?" | Fill → outline morph; the meaning object becomes the phone, chart or wallet |
| 33–52 s | Real world | A real study, a real chart, a real dated number; re-hook at ~35 s, paid by ~50 s | Outline traders in a night city; data on in-world screens, boards, price tags |
| 52–58 s | Callback | Back to the fable: how the animal could have got out | Fable world at dawn |
| 58–65 s | One question | "Jadi tiap [pemicu nyata], tanya satu hal: [pertanyaan dengan benda fabel]?" | The fable object alone, then the loop to frame 0 |

### Truth rules for the format
- The fable is plainly a story. Folklore is told as a story ("Ada cerita lama…"). A real experiment or animal fact can be told as fact, with its source.
- **No market numbers in the fable.** Numbers live in the mirror, real and dated, or labelled SIMULASI/ILUSTRASI.
- **The named term is real.** It has a source (paper or book) and a correct definition. The spoken English term goes in `pronunciations.json`.
- **The question is a practical check** the viewer can run on their own money, not cynicism.

### Style sheet: their look in Cryptonite colours
| Element | Cryptonite version |
|---|---|
| Sky | Brand navy `#050B18` → `#0B1730`, soft moon `#E6EDF7` with a glow; a short, muted dawn band only for "pagi-pagi" (the end of the fable) |
| Fable fills | Desaturated: bone `#CFC3A8`, moss `#5F6E55`, bark `#3A2E26`, slate ground `#121C2E` |
| Outline | `#E6EDF7`, 3 px at 1080 wide, one weight everywhere |
| Meaning object | **Electric blue `#2997FF` with a soft glow** (the bait, the lure, the light): blue is our accent where theirs is red |
| Loss / cost | Risk red `#FF5263`, only where something is lost |
| Human (mirror) world | Line-only pictograms, `#A8BDD8` outlines on `#0B1730` (the `rugi-sama` Character rig, for continuity with rugi-sama and gaji-masuk) |
| Data in the world | Cream cards `#EDE6D6`, ink `#101828`, numbers in JetBrains Mono: notice boards, phone screens, price tags |
| Captions | Top micro caption as usual, muted during the name card |
| Name card | Inter Tight 700 in tracked caps (+12%), white, 84–96 px, centred; one plain line under it in Inter 500 `#A8BDD8` |
| Camera | A new framing per sentence (wide, low angle on the predator, close-up on the object, overhead crowd); 3–4 parallax layers; a slow push in every shot; cuts on the sentence's first word; one hero move, at the mirror |
| Seams | Hard cuts on sentences (most); darken-and-blur into the name card; **the fill → outline morph at the mirror** (the object stays put); a dawn wipe at the end of the fable; a loop cut at the end |
| Sound | A dark ambient bed with a slow pulse, 8–10 dB under the voice; a low swell into the name card and near-silence on it; one low hit on the mirror line; the bed drops out before the final question |

## Fable library (our own pairings)
Scored with the concept scorecard (relevance, payoff, retention, credibility, visual; each 1–5, ×4). Every fact here still has to be verified at Stage 1.

| Fable | Concept named | Crypto mirror (real data to find) | The one question | Score |
|---|---|---|---|---|
| **The monkey and the coconut**: a hole just big enough for an open hand, rice inside; the fist can't come out, and the monkey won't let go (the old "South Indian monkey trap", told in Pirsig 1974) | **Loss aversion** (Kahneman & Tversky 1979; losses weigh about twice as much as gains in Tversky & Kahneman 1992); the disposition effect (Shefrin & Statman 1985) | Odean 1998: 10,000 brokerage accounts sold winners about 1.5× as readily as losers; a real coin's drawdown from its ATH; "nunggu balik modal" | "Kalau hari ini lo belum punya koin ini, lo mau beli di harga segini?" | 5,4,4,5,5 → **92** |
| **The anglerfish's light**: in the deep sea, every light means food; the light is part of the predator's mouth (real biology) | **Ponzi scheme** (Charles Ponzi, 1920): old investors paid with new investors' money | Indonesian "robot trading" cases of 2022 (court or police figures); OJK's illegal-investment list; how it collapses when new money slows | "Kalau ada yang janjiin untung tetap tiap bulan, tanya satu hal: duitnya dari mana?" | 5,5,4,4,5 → **92** |
| **The turkey fed for 1,000 days**: every day the evidence says the farmer loves it (Russell's chicken, 1912; Taleb's turkey, 2007) | **The problem of induction / the turkey problem** | Anchor's ~19.5% on UST until the May 2022 collapse; who funded the yield (reserve top-ups); fits the pending *yakin-bukan-aman* | "Siapa yang bayar bunganya?" | 4,4,4,5,4 → **84** |
| **Fabre's caterpillars**: pine processionary caterpillars follow each other round a vase rim for days (a real experiment, Fabre) | **Herd behaviour / information cascade** (Bikhchandani, Hirshleifer & Welch 1992) | Search interest peaking with price tops; meme-coin rushes | "Lo beli karena datanya, atau karena yang di depan lo beli?" | 4,3,4,4,5 → **80** |
| **The Hanoi rat bounty (1902)**: paid per tail, so people cut tails and let the rats breed (documented history) | **Perverse incentives** (the cobra effect, Goodhart's law) | Points and airdrop farming; reward emissions paid in a freshly printed token | "Hadiahnya dibayar pakai apa?" | 3,3,4,4,4 → **72** |

**Recommended pilot: the monkey and the coconut.** It has the most solid data, the most usable check, no legal risk, and a simple world to draw: one tree, one coconut, one monkey, one hunter. **Second: the anglerfish.** It's the strongest match for the look (one blue light in the dark is our brand) and very relevant in Indonesia, but it needs carefully sourced case figures.

### Worked example: the monkey pilot (draft; numbers marked [cek] are verified at Stage 1)
> **[hook]** Monyet ini ketangkep. Nggak ada yang ngiket dia. Dia sendiri yang nggak mau lepas.
> **[fable]** Pemburu ngelubangi kelapa. Lubangnya pas buat tangan monyet yang terbuka. Di dalamnya, segenggam beras. Malamnya, monyet datang, masukin tangan, dan menggenggam berasnya. Tapi kepalan tangan lebih besar dari lubangnya. Pagi-pagi, pemburu datang. Monyetnya panik, narik sekuat tenaga. Berasnya tetap digenggam.
> **[twist]** Yang ngiket monyet itu bukan kelapanya. Tapi genggamannya sendiri.
> **[name]** Di psikologi, ini ada namanya: *loss aversion*. Rugi kerasa kira-kira dua kali lebih sakit daripada untung yang sama besar. [cek]
> **[mirror]** Lo kira ini soal monyet?
> **[real]** Peneliti ngecek sepuluh ribu akun investor. Yang lagi untung, dijual satu setengah kali lebih gampang daripada yang lagi rugi. [cek] Yang untung dilepas. Yang rugi digenggam, nunggu balik modal.
> **[rehook]** Di crypto, kelapanya lebih dalam: [a real coin, its drop from the peak, dated]. [cek]
> **[cost]** Dan selama tangan lo nyangkut, duitnya nggak bisa dipakai buat apa pun.
> **[callback]** Monyet itu sebenarnya bisa pergi kapan aja. Cukup buka tangannya.
> **[question]** Jadi tiap lo megang koin yang lagi merah, tanya satu hal: kalau hari ini lo belum punya, lo mau beli di harga ini?

About 160 words, about 65 s. The spine object is the rice in the fist. It turns into the red coin on the phone in the mirror, and back into an open hand at the end.

## Where the format meets our rules (decisions for the user)
| Rule | What the format does | Recommendation |
|---|---|---|
| Frame-0 headline and "context in the first three words" (triple hook) | The topic stays hidden until the name card | Build both hook variants (Rule 7). **A:** a crypto question over the fable ("KENAPA KOIN RUGI SUSAH DILEPAS?"). **B:** the fable's own line as the headline ("MONYET INI KETANGKEP SENDIRI"). Choose from stills. |
| A real anchor by second 3–5 (opening rules) | No real asset until the mirror | For this format only, the real anchor arrives at the mirror (~45%) as the proof. The fable must teach the mechanism itself, so the first useful answer still comes by ~12 s. |
| Length 35–60 s | 66–99 s | 60–70 s, with the fable at no more than 40% |
| Captions | One word, centre frame | Keep our top micro caption; the centre belongs to the name card |

If the pilot works, record the format and these exceptions in `CLAUDE.md` (as was done for the pictogram direction), with the fable library as a running list.

## Production notes (if approved)
- **New:**
  - `FableStage` (a parallax night world: sky, moon, dawn shift, ground layers);
  - one animal rig per fable (the monkey: an arm that reaches, a hand that opens and closes);
  - the faceless hunter (hat, coat, low angle, hands);
  - `NameCard`;
  - a fill → outline morph seam.
- **Reuse:**
  - the outline traders from `src/episodes/rugi-sama/Character.tsx`;
  - `MicroCaptions`;
  - the motion kit (`Shot`/`Layer`/`KenBurns`, `RollNumber`);
  - `cameraAt`;
  - the score scripts (an original dark bed, like `scripts/score-gaji-masuk.ts`).
- **Voice:** Zephlyn as usual. Try ×1.0 instead of ×1.1 for the storyteller part; the format lives on a calm read.
- **Pace gate as usual:** the references pass easily (1–8.5% still), and a new framing per sentence keeps us there.
- **Series potential:** every episode ends in a term and a question. Over time it builds a glossary of the traps ("Ada namanya"), which gives people a reason to save it. The cover can show the fable frame plus the term.
