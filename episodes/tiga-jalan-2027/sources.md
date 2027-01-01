# Sources — tiga-jalan-2027

Checked 1 Jan 2027.

| # | Source | Used for |
|---|---|---|
| M1 | Bitstamp BTC/USD daily OHLC (UTC days), https://www.bitstamp.net/api/v2/ohlc/btcusd/ | Every figure on screen and the three replayed paths. Saved in `evidence/bitstamp-daily.json` |
| M2 | Binance BTC/USDT daily, https://data-api.binance.vision/api/v3/klines | Cross-check of 2019, 2023 and 2026 |
| M3 | Yahoo Finance BTC-USD daily (`episodes/btc-ath-kecewa/evidence/yahoo-btc-daily.json`) | Cross-check of 2015, 2019 and 2023 |

## Method
Each year's daily closes are divided by the previous year's last close, then multiplied by the 2026 close ($49.319,82). Script: `evidence/replay.py`. The 2027 prices are a simulation, not a forecast.

## Assets
No third-party images planned.
