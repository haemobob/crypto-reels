# Sources — undur-undur

Checked 25 Dec 2026.

| # | Source | Used for |
|---|---|---|
| S1 | Physics World (15 Aug 2017), "Why being average is bad news for ants". https://physicsworld.com/a/why-being-average-is-bad-news-for-ants/ | Pit slope near the avalanche angle; ants that slide are eaten |
| S2 | Mongabay Indonesia (14 Oct 2025), "Bisa berjalan maju, mengapa undur-undur memilih berjalan mundur". https://mongabay.co.id/2025/10/14/bisa-berjalan-maju-mengapa-undur-undur-memilih-berjalan-mundur/ | The critical slope; the Indonesian name |
| S3 | Mitton, J., CU Boulder (2 Jun 2017), "Ingenious predator digs pit traps". https://www.colorado.edu/asmagazine/2017/06/02/ingenious-predator-digs-pit-traps | Sand gives way, the ant slides, is grabbed |
| S4 | Missouri Department of Conservation, "Antlion larvae (doodlebug larvae)". https://mdc.mo.gov/discover-nature/field-guide/antlion-larvae-doodlebug-larvae | Waits with the jaws' tips showing; drags prey under |
| S5 | Binance, "Liquidation protocols". https://www.binance.com/en-AE/support/faq/360033525271 | When a position is liquidated |
| S6 | Bitsgap, "Liquidation price calculator". https://bitsgap.com/tools/liquidation-calculator | 1 ÷ leverage minus the maintenance rate; 1,6% at 50×, 9,6% at 10× |
| M1 | Binance public market data, BTC/USDT, https://data-api.binance.vision/api/v3/klines: daily (3.415 candles to 22 Dec 2026, fetched 23 Dec) and 15-minute and 1-minute for 6 Feb 2026 (fetched 25 Dec; what the scenes draw is in `evidence/scene-data.json`) | All counts; the 6 Feb example |

Refused automated reading, so not used: PMC6452065, bioRxiv 2020.11.25.398073, Discover, APS Physics.

## Method
A long opened at each daily open (07.00 WIB), no stop loss; counted as wiped out when the low falls 100 ÷ leverage percent below the open (same day for 50×, within 30 days for 10×). The maintenance margin is left out, so real liquidation comes slightly sooner (with it: 49,5% at 50×, 47,6% at 10×). Script and results: `evidence/leverage.py`, `evidence/leverage.json`.

## Assets
No third-party images: ant, undur-undur, sand and charts are our own 3D models.
