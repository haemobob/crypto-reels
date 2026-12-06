# Sources — cetak-uang (checked 6 Dec 2026)

Reference Reel the user uploaded on 6 Dec 2026 (https://www.instagram.com/reels/DgUEGCOBJED/, an Indonesian cartoon explainer on why a country can't print money for everyone). It was analysed only and kept outside the repo (scratchpad). Our crypto angle, numbers, kampung example, script and visuals are our own. Not used from the reference: its island and characters, its Germany/Zimbabwe sequence, its wording and its artwork.

## History and macro
| # | Claim | Source | Published | Checked | Basis |
|---|---|---|---|---|---|
| 1 | 1966 inflation 635% | [Cambridge University Press, *The Indonesian Economy*, "Dynamics of monetary policy"](https://www.cambridge.org/core/books/indonesian-economy/dynamics-of-monetary-policy/E03A7B75916EEC84DA4888506885020B); [Jurnal Ekonomi dan Bisnis Indonesia, UGM](https://journal.ugm.ac.id/jieb/article/download/39941/22514) | book; 1997 | 6 Dec 2026 | fact |
| 2 | Deficits financed by printing money / BI advances | [Van der Eng, ANU working paper (RePEc auu:hpaper:140)](https://econpapers.repec.org/RePEc:auu:hpaper:140); [Tirto, "Morat-marit ekonomi Indonesia akibat cetak uang untuk tutup defisit"](https://tirto.id/morat-marit-ekonomi-indonesia-akibat-cetak-uang-untuk-tutup-defisit-fExx) | — | 6 Dec 2026 | fact |
| 3 | Rp1 baru = Rp1.000 lama, 13 Dec 1965 (context, not spoken) | [Museum Bank Indonesia, "Uang Pemerintahan dan Bank Indonesia"](https://www.bi.go.id/id/layanan/museum-bi/uang-pemerintahan-dan-bank-indonesia.aspx) | — | 6 Dec 2026 | fact |
| 4 | Inflation Nov 2026: 3,01% yoy; target 2,5% ± 1% | BPS release of 1 Dec 2026, via [Bisnis.com](https://ekonomi.bisnis.com/read/20261201/9/2025817/bps-inflasi-tahunan-ri-301-november-2026), [KabarBursa](https://www.kabarbursa.com/makro/inflasi-november-melandai-301-persen-pmi-manufaktur-menguat) | 1 Dec 2026 | 6 Dec 2026 | fact |
| 5 | Rice harvest ~99–122 days after planting (Inpari varieties) | [BRIN Widyariset](https://ejournal.brin.go.id/widyariset/article/download/16555/12690/50050); [UGM Vegetalika](https://jurnal.ugm.ac.id/jbp/article/download/43569/23787) | — | 6 Dec 2026 | fact |

## Crypto data
| # | Claim | Source | Checked | Basis |
|---|---|---|---|---|
| 6 | BTC 20,119,925 in circulation, max 21,000,000; DOGE 157,037,142,859, no max | CoinGecko public API `/coins/markets`, 6 Dec 2026 07:40 UTC → `evidence/coingecko-btc-doge-2026-12-06.json` | 6 Dec 2026 | public market data |
| 7 | 20 millionth BTC mined 9 Mar 2026 | [The Block](https://www.theblock.co/post/392660/bitcoin-mined-supply-hits-20-million-btc) | 6 Dec 2026 | fact |
| 8 | BTC issuance 3.125 BTC a block (since the 20 Apr 2024 halving) → ~450 a day, ~0.82% a year | protocol schedule; calculation in `research.md` #8 | 6 Dec 2026 | calculation |
| 9 | DOGE 10,000 a block, 1-minute blocks → ~3.35% a year | protocol schedule; calculation in `research.md` #10 | 6 Dec 2026 | calculation |
| 10 | BTC/USDT daily closes 2 Dec 58,934.83 → 5 Dec 43,078.71 (−26.9%) | Binance public market data (data-api.binance.vision `/api/v3/klines`, 1d) → `evidence/btcusdt-1d-binance-dec2026.json` | 6 Dec 2026 | public market data |
| 11 | BTC/USDT daily candles 22 Nov – 5 Dec 2026, drawn on screen as marker candles with identical OHLC values | Binance public market data (data-api.binance.vision `/api/v3/klines`, 1d) → `evidence/btcusdt-1d-binance-22nov-5dec-2026.json`, copied to `src/episodes/cetak-uang/data.json` | 6 Dec 2026 | public market data |

## Illustration
- The kampung (10 sacks of rice, Rp10 juta, ×10) is an illustration of the quantity of money vs goods, labelled "ilustrasi" in marker while it is shown. Banknotes in the film are drawn generic notes, never reproductions of real rupiah.

## On screen
- The inflation chart is rebuilt as marker bars with identical values (635% for 1966, 3,01% for Nov 2026), labelled "Jurnal UGM" and "BPS" under the bars.
- The Bitcoin display and coin cards use the CoinGecko values of 6 Dec 2026 (#6), labelled "CoinGecko, 6 Des 2026" beside them; "+0,8% setahun", "≈450 BTC sehari" and "+3,3% setahun" are the calculations #8 and #9.
- The candles carry "Binance, harian" on their axis; the dashed line and "−27%" mark the 2 Dec → 5 Dec closes (#10).
