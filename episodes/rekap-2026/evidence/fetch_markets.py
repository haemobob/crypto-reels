"""Daily closes for the non-crypto assets, 31 Dec 2025 → latest, from Yahoo Finance's public chart endpoint
(query1.finance.yahoo.com/v8/finance/chart). Cross-checked against official sources in ../sources.md.
Symbols: ^GSPC (S&P 500), ^JKSE (IHSG), GC=F (gold, COMEX front-month futures), IDR=X (USD/IDR).
Run: python3 -I fetch_markets.py"""
import json, os, urllib.request, datetime as dt
HERE = os.path.dirname(os.path.abspath(__file__))
SYMS = {'SPX': '%5EGSPC', 'IHSG': '%5EJKSE', 'GOLD': 'GC%3DF', 'USDIDR': 'IDR%3DX'}
p1 = int(dt.datetime(2025, 12, 30, tzinfo=dt.timezone.utc).timestamp())
p2 = int(dt.datetime.now(dt.timezone.utc).timestamp())
out = {}
for k, s in SYMS.items():
    req = urllib.request.Request(f'https://query1.finance.yahoo.com/v8/finance/chart/{s}?period1={p1}&period2={p2}&interval=1d', headers={'User-Agent': 'Mozilla/5.0'})
    r = json.load(urllib.request.urlopen(req, timeout=30))['chart']['result'][0]
    q = r['indicators']['quote'][0]
    rows = []
    for i, t in enumerate(r['timestamp']):
        if q['close'][i] is None: continue
        rows.append([dt.datetime.fromtimestamp(t + r['meta'].get('gmtoffset', 0), dt.timezone.utc).strftime('%Y-%m-%d'), q['open'][i], q['high'][i], q['low'][i], q['close'][i]])
    out[k] = {'currency': r['meta'].get('currency'), 'tz': r['meta'].get('exchangeTimezoneName'), 'rows': rows}
    print(k, out[k]['currency'], len(rows), rows[0][0], rows[0][4], rows[-1][0], rows[-1][4])
json.dump({'fetched': dt.datetime.now(dt.timezone.utc).isoformat(timespec='minutes'), 'series': out}, open(os.path.join(HERE, 'daily-markets.json'), 'w'))
