# Sources — dua-sentuhan

Checked 23 Dec 2026.

## Biology
| # | Source | Used for |
|---|---|---|
| S1 | Burri, J. T. et al. (2020). "A single touch can provide sufficient mechanical stimulation to trigger Venus flytrap closure." PLOS Biology. https://pmc.ncbi.nlm.nih.gov/articles/PMC7351144/ | Two touches within 30 s is the accepted rule (and its exception) |
| S2 | Böhm, J. et al. (2016). "The Venus Flytrap Dionaea muscipula Counts Prey-Induced Action Potentials to Induce Sodium Uptake." Current Biology. Coverage: https://www.sciencenews.org/blog/wild-things/catch-meal-venus-flytrap-counts-five ; https://www.scientificamerican.com/blog/artful-amoeba/the-venus-flytrap-can-count-past-2/ ; https://depts.washington.edu/plant-behavior/the-venus-flytrap-a-plant-that-can-count/ | Counting: 2 close, more start digestion |
| S3 | NOVA/PBS, "Venus flytraps' ultra-sensitive hairs help determine if an insect is worth trapping." https://www.pbs.org/wgbh/nova/article/venus-flytrap-hairs | Raindrops and debris; reopening's energy cost |
| S4 | Davis, A. L. et al. (2019). The American Naturalist. https://ib.berkeley.edu/labs/martin/papers/Davis2019AmNat.pdf | Closing and reopening has a cost; traps weaken after closures |
| S5 | Volkov, A. G. et al., PMC3115172. https://pmc.ncbi.nlm.nih.gov/articles/PMC3115172 | Non-nutritive catch → the semi-closed trap returns to open |


The page texts of S2's Science News piece (403) and S3 (body not extractable) were not read directly; their claims are taken from search summaries and match S1, S4, S5. Not used: a "reopens in 12 hours" figure (one weak source).

## Assets
| Asset | File | Source and licence |
|---|---|---|
| ₿ symbol on the coin | `public/episodes/dua-sentuhan/bitcoin-symbol.svg` (copied from `public/episodes/jpmorgan-bitcoin/`) | Wikimedia Commons, File:Bitcoin.svg, public domain; the coin around it is our own 3D model |

The hook's coin throw is an illustration of the two-touch rule (S1), not a recorded experiment.

## Market data
| # | Source | Used for |
|---|---|---|
| M1 | Binance public market data, BTC/USDT daily klines, https://data-api.binance.vision/api/v3/klines (fetched 23 Dec 2026, `evidence/fetch.py` → `btcusdt-1d-binance.json`, 3.415 candles, 17 Aug 2017 – 22 Dec 2026) | D1–D5 in research.md |

Method: `evidence/analyze.py` (level = highest high of the previous 20 daily candles; a fresh poke = today's high above it while yesterday's high was not above its own level; confirmed = close above the level; 7-day outcome), `evidence/reopen.py` (exit at the first close back below the level within the window). Results in `evidence/results.json`.

Concept: "fakeout" / false breakout, standard trading usage for a move through a level that quickly reverses; defined on screen by the picture (poke above the line, close below).
