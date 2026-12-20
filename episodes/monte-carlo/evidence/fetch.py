"""Download Binance BTC/USDT daily candles, from the first day (17 Aug 2017) to 19 Dec 2026 00:00 UTC (public market data).
Rows saved: [open time ms UTC, open, high, low, close, base volume]. Run: python3 fetch.py"""
import json, os, urllib.request, datetime as dt
HERE = os.path.dirname(os.path.abspath(__file__))
start = int(dt.datetime(2017, 8, 1, tzinfo=dt.timezone.utc).timestamp() * 1000)
end = int(dt.datetime(2026, 12, 20, tzinfo=dt.timezone.utc).timestamp() * 1000)
rows, t = [], start
while t < end:
    url = f'https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=1d&startTime={t}&endTime={end - 1}&limit=1000'
    batch = json.load(urllib.request.urlopen(url, timeout=30))
    if not batch: break
    rows += [[k[0], float(k[1]), float(k[2]), float(k[3]), float(k[4]), float(k[5])] for k in batch]
    t = batch[-1][0] + 86400_000
json.dump(rows, open(os.path.join(HERE, 'btcusdt-1d-binance.json'), 'w'))
print(len(rows), dt.datetime.fromtimestamp(rows[0][0] / 1000, dt.timezone.utc).date(), dt.datetime.fromtimestamp(rows[-1][0] / 1000, dt.timezone.utc).date())
