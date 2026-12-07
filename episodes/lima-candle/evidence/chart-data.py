"""Chart data for the lima-candle film (src/episodes/lima-candle/data.json), from the same Binance file as analyze.py.

year:  every 4th hourly close of the year (7 Dec 2025 - 6 Dec 2026), for the year line; month ticks in WIB.
dojiMove: the median 6 h move after a doji vs after every candle (results.json, from analyze.py).
level: the 2-day window before the example hammer of 3 Nov 2026 02:00 WIB (index 7939; its low is the lowest low of
       the previous 48 hours, so it counts as "at a 2-day low" in analyze.py), plus the hammer itself. The window also
       holds a hammer in the middle of the range (index 7918, 21 hours earlier), used for "di tengah jalan".
Run: python3 -I chart-data.py
"""
import json, os, datetime as dt
HERE = os.path.dirname(os.path.abspath(__file__))
K = json.load(open(os.path.join(HERE, 'btcusdt-1h-binance.json')))
WIB = dt.timezone(dt.timedelta(hours=7))
t = lambda i: dt.datetime.fromtimestamp(K[i][0] / 1000, WIB)
year = [round(K[i][4]) for i in range(0, len(K), 4)]
months, last = [], None
for i in range(len(K)):
    d = t(i)
    if d.day == 1 and d.hour == 0 and d.month != last:
        months.append([i, d.strftime('%b')]); last = d.month
HAM, MID, LOOK = 7939, 7918, 48
level = [{'t': t(i).strftime('%d %b %H.%M'), 'o': K[i][1], 'h': K[i][2], 'l': K[i][3], 'c': K[i][4]} for i in range(HAM - LOOK, HAM + 1)]
out = {
    'year': year, 'yearStep': 4, 'yearN': len(K), 'months': months,
    'yearFrom': t(0).strftime('%d %b %Y'), 'yearTo': t(len(K) - 1).strftime('%d %b %Y'),
    'hamIndex': HAM, 'level': level, 'mid': MID - (HAM - LOOK), 'ham': LOOK,
    'low2d': min(K[i][3] for i in range(HAM - LOOK, HAM)), 'high2d': max(K[i][2] for i in range(HAM - LOOK, HAM)),
}
R = json.load(open(os.path.join(HERE, 'results.json')))
out['dojiMove'] = {'doji': R['doji']['median_move'], 'all': R['doji']['median_all']}
dst = os.path.join(HERE, '..', '..', '..', 'src', 'episodes', 'lima-candle', 'data.json')
json.dump(out, open(dst, 'w'))
print(len(year), 'year points;', out['yearFrom'], '-', out['yearTo'], '| level', level[0]['t'], '->', level[-1]['t'], '| low2d', out['low2d'], 'high2d', out['high2d'], '| ham low', level[-1]['l'], '| mid', level[out['mid']])
print('months', months)
print('year min/max', min(year), max(year))
