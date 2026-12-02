# Research — seratus-juta-pertama

Concept source: a reference reel the user shared (instagram.com/reel/DgQgY20ILT6, mindyourmindset0, "Why is $10K harder than $100K?", ~27 Nov 2026). Only its caption was visible (no login); the idea is reused, not its words, numbers or visuals.

## The claim and how it is checked
"The first Rp100 juta takes the longest, even when you save the same amount every month." This is arithmetic, not a market claim, so every number is a calculation under stated assumptions and is labelled ILUSTRASI on screen.

Assumptions (on screen whenever a number is shown):
- Deposit Rp2.000.000 at the end of every month.
- Growth 10% per year, compounded monthly at the equivalent rate i = 1,10^(1/12) − 1 = 0,7974% per month.
- No fees, taxes or withdrawals.
- Not a promise of returns: crypto has no fixed return. 10% is a round example.

Balance after n months: B(n) = 2 jt × ((1+i)^n − 1) / i (computed month by month in `scripts`-free Python, 2 Dec 2026; reproducible with any compound-interest calculator).

| Milestone | Month reached | Months for this 100 jt | Deposits so far | Growth so far | Growth share |
|---|---|---|---|---|---|
| 100 jt | 43 | **43** | 86 jt | 16 jt | 16% |
| 200 jt | 74 | 31 | 148 jt | 53 jt | 26% |
| 300 jt | 100 | 26 | 200 jt | 104 jt | 34% |
| 400 jt | 121 | 21 | 242 jt | 163 jt | 40% |
| 500 jt | 139 | 18 | 278 jt | 228 jt | 45% |
| 600 jt | 154 | 15 | 308 jt | 293 jt | 49% |
| 700 jt | 168 | 14 | 336 jt | 366 jt | 52% |
| 800 jt | 181 | 13 | 362 jt | 443 jt | 55% |
| 900 jt | 192 | 11 | 384 jt | 518 jt | 57% |
| 1 M | 203 | **11** | 406 jt | 601 jt | **60%** |

- Crossover (the month's growth ≥ the Rp2 jt deposit): month 88, balance ≈ Rp254 jt. Spoken as "di sekitar dua ratus lima puluh juta".
- Sensitivity check, so the shape isn't an artefact of 10%: at 8%/year the first 100 jt takes 44 months and the tenth 12; at Rp3 jt/month and 10%, 30 vs 10. The first step is always the slowest; only the size of the gap changes.

## Crypto link (no numbers claimed)
- Leverage and hype coins as a "shortcut" through the slow phase: framed as what many people do, not as a statistic.
- "Kalau seluruh modal kena likuidasi, jam lo balik ke bulan nol" is conditional: a liquidation loses the margin, and it resets the clock only if the whole balance was put at risk.
