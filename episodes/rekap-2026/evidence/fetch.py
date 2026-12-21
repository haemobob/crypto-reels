"""Download Binance daily candles (USDT pairs) from 31 Dec 2025 to the latest complete UTC day (public market data).
Rows saved per symbol: [open time ms UTC, open, high, low, close, quote volume]. Run: python3 -I fetch.py"""
import json, os, urllib.request, datetime as dt
HERE = os.path.dirname(os.path.abspath(__file__))
SYMBOLS = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'DOGE', 'ADA', 'TRX', 'LINK', 'AVAX', 'SUI', 'TON', 'HYPE', 'PEPE', 'SHIB', 'DOT', 'LTC', 'BCH']
start = int(dt.datetime(2025, 12, 31, tzinfo=dt.timezone.utc).timestamp() * 1000)
today = dt.datetime.now(dt.timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
end = int(today.timestamp() * 1000)  # exclude today's unfinished candle
out = {}
for s in SYMBOLS:
    url = f'https://data-api.binance.vision/api/v3/klines?symbol={s}USDT&interval=1d&startTime={start}&endTime={end - 1}&limit=1000'
    try:
        batch = json.load(urllib.request.urlopen(url, timeout=30))
    except Exception as e:
        print(s, 'failed', e); continue
    out[s] = [[k[0], float(k[1]), float(k[2]), float(k[3]), float(k[4]), float(k[7])] for k in batch]
    d0 = dt.datetime.fromtimestamp(batch[0][0] / 1000, dt.timezone.utc).date() if batch else None
    d1 = dt.datetime.fromtimestamp(batch[-1][0] / 1000, dt.timezone.utc).date() if batch else None
    print(s, len(batch), d0, d1)
json.dump({'fetched': dt.datetime.now(dt.timezone.utc).isoformat(timespec='minutes'), 'candles': out}, open(os.path.join(HERE, 'daily-binance.json'), 'w'))
