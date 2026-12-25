"""Numbers for the second half of the film, from the same Binance candles and events as analyze.py / reopen.py.
exit:   the 13 Jan 2026 confirmed poke, day by day, to the first close back below its level (18 Jan 2026).
trades: all 121 confirmed pokes; result (%) of holding 7 days vs selling at the first close back below the level.
Run after analyze.py: python3 -I film_data.py  -> src/episodes/dua-sentuhan/data2.json"""
import json, os, datetime as dt
HERE = os.path.dirname(os.path.abspath(__file__))
rows = json.load(open(os.path.join(HERE, 'btcusdt-1d-binance.json')))
ev = [e for e in json.load(open(os.path.join(HERE, 'results.json')))['events'] if e['confirmed']]
day = lambda r: dt.datetime.fromtimestamp(r[0] / 1000, dt.timezone.utc).date().isoformat()
idx = {day(r): i for i, r in enumerate(rows)}
candle = lambda i: {'d': day(rows[i]), 'o': rows[i][1], 'h': rows[i][2], 'l': rows[i][3], 'c': rows[i][4]}
trades = []
for e in ev:
    i = idx[e['date']]
    entry = rows[i][4]
    hold = rule = rows[i + 7][4]
    for k in range(1, 8):
        if rows[i + k][4] < e['level']:
            rule = rows[i + k][4]
            break
    trades.append({'d': e['date'], 'hold': round(100 * (hold / entry - 1), 2), 'rule': round(100 * (rule / entry - 1), 2)})
jan = next(e for e in ev if e['date'] == '2026-01-13')
aug = next(e for e in ev if e['date'] == '2026-08-19')
a, b = idx['2026-01-04'], idx['2026-01-18']
out = {'close': {'date': aug['date'], 'level': aug['level']},
       'exit': {'level': jan['level'], 'buy': '2026-01-13', 'out': '2026-01-18', 'candles': [candle(i) for i in range(a, b + 1)]},
       'trades': trades}
json.dump(out, open(os.path.join(HERE, '../../../src/episodes/dua-sentuhan/data2.json'), 'w'))
print(len(trades), 'trades; lower:', sum(t['hold'] < 0 for t in trades), '->', sum(t['rule'] < 0 for t in trades), '; worst:', min(t['hold'] for t in trades), '->', min(t['rule'] for t in trades))
print([(c['d'][5:], round(c['c']), c['c'] > jan['level']) for c in out['exit']['candles']])
