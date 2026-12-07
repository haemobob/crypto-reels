"""Download Binance BTC/USDT 1h candles, 7 Dec 2025 00:00 UTC -> 7 Dec 2026 00:00 UTC (public market data).
Rows saved: [open time ms UTC, open, high, low, close, base volume]. Run: python3 fetch.py"""
import json, os, urllib.request, datetime as dt
HERE = os.path.dirname(os.path.abspath(__file__))
start = int(dt.datetime(2025, 12, 7, tzinfo=dt.timezone.utc).timestamp() * 1000)
end = int(dt.datetime(2026, 12, 7, tzinfo=dt.timezone.utc).timestamp() * 1000)
rows, t = [], start
while t < end:
    url = f'https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=1h&startTime={t}&endTime={end - 1}&limit=1000'
    batch = json.load(urllib.request.urlopen(url, timeout=30))
    if not batch: break
    rows += [[k[0], float(k[1]), float(k[2]), float(k[3]), float(k[4]), float(k[5])] for k in batch]
    t = batch[-1][0] + 3600_000
json.dump(rows, open(os.path.join(HERE, 'btcusdt-1h-binance.json'), 'w'))
print(len(rows), dt.datetime.fromtimestamp(rows[0][0] / 1000, dt.timezone.utc), dt.datetime.fromtimestamp(rows[-1][0] / 1000, dt.timezone.utc))
