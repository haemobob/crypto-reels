# Research — rekap-2026

## 5W1H
- **Who**: four assets Indonesians hold (Bitcoin, IHSG, gold, S&P 500) plus a deposito baseline.
- **What**: how each finished 2026 from the last 2025 close, the day that defined each, and the same results in rupiah.
- **When**: 31 Dec 2025 (IHSG 30 Dec, its last session) → Fri 18 Dec 2026. Script written 21 Dec 2026; the user asked for "until 22 Dec". 18 Dec is the last close all four share before writing; if the voice is recorded after the 22 Dec closes, re-run `scoreboard.py` and update the rounded numbers.
- **Where**: global markets; IHSG and the rupiah in Indonesia.
- **Why it matters**: Indonesian investors buy and sell in rupiah; the dollar rose 9,8% against the rupiah (JISDOR), a record-weak rupiah on 17 Dec.
- **How**: daily closes from public market data (sources D1–D3), events from reporting (E1–E7), JISDOR (K1–K3), LPS (L1–L4).

## Scoreboard (18 Dec 2026; `evidence/scoreboard.py 2026-12-18 18423`)
| Asset | Own currency | In rupiah | Rp10 juta → | Spoken |
|---|---|---|---|---|
| Bitcoin | −47,8% | −42,7% | Rp5,7 juta | minus 48 → minus 43 |
| IHSG | −40,0% | −40,0% | Rp6,0 juta | minus 40 |
| Emas (spot) | −16,2% | −8,0% | Rp9,2 juta | minus 16 → minus 8 |
| S&P 500 | +6,7% | +17,1% | Rp11,7 juta | plus 7 → plus 17 |
| Deposito (LPS, net) | +2,8% | +2,8% | Rp10,3 juta | sekitar plus 3 |
| USD/IDR (JISDOR) | 16.782 → 18.423 | dollar +9,8% | | hampir 10 persen |

Sensitivity to the end date: Bitcoin closed 47.077 on 19 Dec and 46.443 on 20 Dec (−46,3%, −47,0%); PAXG 3.602 on 21 Dec (−16,9%). The spoken rounding can shift by one point; re-check before the voice.

## Claims
| Claim (as spoken) | Type | Source | Date checked |
|---|---|---|---|
| "Empat aset, cuma satu yang naik. Dan itu bukan emas." | Fact (calculation) | D1–D3; true in USD and in rupiah | 21 Dec 2026 |
| "Januari sempat sembilan puluh tujuh ribu dolar" | Fact | D1 (high 97.924,49 on 14 Jan), E1 | 21 Dec 2026 |
| "Lima Februari, jatuh empat belas persen sehari" | Fact | D1 (−14,02% close-to-close), E2 | 21 Dec 2026 |
| "Nilainya: minus empat puluh delapan" | Calculation | D1 | 21 Dec 2026 |
| "Enam belas Oktober, setelah usulan MSCI, anjlok hampir dua belas persen sehari. Terparah sejak krismon." | Fact (timing, not proven cause: "setelah") | D3 (−11,57%), E4 | 21 Dec 2026 |
| "Nilainya: minus empat puluh" | Calculation | D3, D6, D7 | 21 Dec 2026 |
| "Akhir Januari cetak rekor. Besoknya anjlok sekitar sepuluh persen, setelah Trump pilih calon ketua The Fed." | Fact (timing as reported) | E6, D2 | 21 Dec 2026 |
| "Nilainya: minus enam belas" | Calculation (spot via PAXG) | D2 | 21 Dec 2026 |
| "S&P lima ratus: plus tujuh" | Calculation | D3–D5 | 21 Dec 2026 |
| "Deposito aja, sekitar plus tiga" | Calculation from official rates | L1–L4, C1 | 21 Dec 2026 |
| "Bulan ini, rupiah sempat terlemah sepanjang sejarah. Dolar naik hampir sepuluh persen." | Fact | K1–K3 | 21 Dec 2026 |
| "Dalam rupiah … plus tujuh belas … minus delapan … minus empat puluh tiga" | Calculation | C2 | 21 Dec 2026 |
| "hasil investasi lo: harga aset, plus kurs" | Mental model (exact: (1+r)(1+k)−1; the sum is the approximation) | C2 | 21 Dec 2026 |
| "kurs juga bisa balik arah" | Caveat | — | — |

## Not used, and why
- Bitcoin's December low (40.833, 5 Dec) and the AI-fear selloff: on the chart as a pin, not spoken (time).
- IHSG's January halts (28–29 Jan): a pin, not spoken; the 16 Oct day carries the story.
- Causes for 5 Feb: disputed (hedge-fund blow-up, leverage unwind); the script states no cause.
- Yahoo's USD/IDR series: noisy ±3,5% days in November; JISDOR used instead.
- Stooq and FRED: blocked by anti-bot measures; not used.
