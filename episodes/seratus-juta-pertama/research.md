# Research — seratus-juta-pertama

Concept source: a reference reel the user shared (instagram.com/reel/DgQgY20ILT6, mindyourmindset0, "Why is $10K harder than $100K?", ~27 Nov 2026). Only its caption was visible (no login). The idea is reused, translated to rupiah; its words, numbers and visuals are not.

## The real anchor: what an Indonesian worker earns
The monthly saving is pinned to official wage data, so the example is realistic rather than picked for drama.
- **BPS, Agustus 2026: Rp3,42 juta/bulan** average wage of employees ("rata-rata gaji karyawan atau upah buruh"). Read on Databoks/Katadata, "Rata-Rata Upah Buruh Indonesia Agustus 2026, Terendah di Jawa Tengah" (Nabilah Muhamad, 6 Nov 2026): "Menurut data Badan Pusat Statistik (BPS), rata-rata gaji karyawan atau upah buruh di Indonesia mencapai Rp3,42 juta per bulan pada Agustus 2026." Its source section is paywalled. Same page: DKI Jakarta highest at Rp5,91 juta, Jawa Tengah lowest at Rp2,54 juta.
- **BPS release, 5 Aug 2026**: its own title reads "Tingkat Pengangguran Terbuka (TPT) sebesar 4,65 persen, rata-rata upah buruh sebesar 3,39 juta rupiah" (from the bps.go.id URL and search listing). The earlier survey round; search snippets place it at Mei 2026.
- **Not read directly**: bps.go.id answers automated requests with a Cloudflare challenge (403, 4 Dec 2026). It was not bypassed. A screenshot taken in a normal browser would upgrade the on-screen anchor (asked of the user, optional).
- **Spoken**: "tiga koma empat juta", true for both rounds (3,39 and 3,42). **On screen**: Rp3,42 juta · Agustus 2026 · BPS.
- Rp1 juta = 29% of Rp3,42 juta ("hampir sepertiga"; not spoken, may sit on screen).

## The claim and how it is checked
"The first Rp100 juta takes the longest, even when you save the same amount every month." This is arithmetic, not a market claim, so every number is a calculation under stated assumptions and is labelled SIMULASI on screen.

Assumptions (on screen whenever a number is shown):
- Deposit Rp1.000.000 at the end of every month.
- Growth 10% per year, compounded monthly at the equivalent rate i = 1,10^(1/12) − 1 = 0,7974% per month.
- No fees, taxes or withdrawals.
- Not a promise of returns: crypto has no fixed return, and 10% is a round example.

Balance after n months: B(n) = 1 jt × ((1+i)^n − 1) / i (computed month by month in Python, 4 Dec 2026; reproducible with any compound-interest calculator).

| Milestone | Month reached | Months for this 100 jt | Deposits so far | Growth so far | Growth share |
|---|---|---|---|---|---|
| 100 jt | 74 (6 th 2 bl) | **74** | 74 jt | 26 jt | 26% |
| 200 jt | 121 | 47 | 121 jt | 82 jt | 40% |
| 300 jt | 154 | 33 | 154 jt | 147 jt | 49% |
| 400 jt | 181 | 27 | 181 jt | 222 jt | 55% |
| 500 jt | 203 | 22 | 203 jt | 300 jt | 60% |
| 600 jt | 221 | 18 | 221 jt | 379 jt | 63% |
| 700 jt | 238 | 17 | 238 jt | 467 jt | 66% |
| 800 jt | 252 | 14 | 252 jt | 551 jt | 69% |
| 900 jt | 265 | 13 | 265 jt | 639 jt | 71% |
| 1 M | 277 (23 th 1 bl) | **12** | 277 jt | 730 jt | **72%** |

- Spoken: "enam tahun lebih" (74 months), "setahun" (12 months), "tujuh puluh empat juta… dua puluh enam" (74 + 26,3), "lebih dari tujuh puluh persen" (72,5%), "tahun kedua puluh tiga" (month 277).
- Crossover (the month's growth ≥ the Rp1 jt deposit): month 89, balance ≈ Rp126,9 juta. Spoken as "di sekitar seratus dua puluh tujuh juta".
- Sensitivity, so the shape isn't an artefact of the inputs: Rp2 jt/month → 43 vs 11 months; Rp1,5 jt → 54 vs 12; 8%/year at Rp2 jt → 44 vs 12. The first 100 jt is always the slowest; only the size of the gap changes.

## Crypto link (no numbers claimed)
- Leverage and hype coins as a "shortcut" through the slow phase: framed as what many people do, not as a statistic.
- "Kalau seluruh modal kena likuidasi, jam lo balik ke bulan nol" is conditional: a liquidation loses the margin, and it resets the clock only if the whole balance was put at risk.
