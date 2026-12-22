"""Daily % change from the last 2025 close for the film's lines (src/episodes/rekap-2026/data.json).
x = calendar day from 31 Dec 2025 (day 0). Closes as in scoreboard.py. Each series runs to its last close on or before
END (plus the manual sessions below). Run: python3 -I film_data.py 2026-12-21"""
import json, os, sys, datetime as dt
HERE = os.path.dirname(os.path.abspath(__file__))
END = sys.argv[1]
D0 = dt.date(2025, 12, 31)
day = lambda s: (dt.date.fromisoformat(s) - D0).days
U = lambda ms: dt.datetime.fromtimestamp(ms / 1000, dt.timezone.utc).strftime('%Y-%m-%d')
b = json.load(open(os.path.join(HERE, 'daily-binance.json')))['candles']['BTC']
m = json.load(open(os.path.join(HERE, 'daily-markets.json')))['series']
px = json.load(open(os.path.join(HERE, 'paxg.json')))
rows = {
    'BTC': [(U(r[0]), r[4], r[2], r[3]) for r in b],
    'IHSG': [(r[0], r[4], r[2], r[3]) for r in m['IHSG']['rows']],
    'GOLD': [(U(r[0]), float(r[4]), float(r[2]), float(r[3])) for r in px],
    'SPX': [(r[0], r[4], r[2], r[3]) for r in m['SPX']['rows']],
}
# Yahoo had no 21 Dec 2026 IHSG bar when fetched; the session is in the press (sources.md D8):
# close 5.191,83 (+0,01%), open 5.198,04, high 5.205,34, low 5.161,71
MANUAL = {'IHSG': [('2026-12-21', 5191.83, 5205.34, 5161.71)]}
for k, extra in MANUAL.items():
    have = {x[0] for x in rows[k]}
    rows[k] = sorted(rows[k] + [x for x in extra if x[0] not in have])
out = {'end': END, 'endDay': day(END), 'series': {}}
for k, rr in rows.items():
    base = [x for x in rr if x[0] <= '2025-12-31'][-1]
    pts = [x for x in rr if base[0] <= x[0] <= END]
    out['series'][k] = {
        'base': base[1],
        'endDate': pts[-1][0],
        'endDay': day(pts[-1][0]),
        'low': min(pts[1:], key=lambda x: x[3])[0],
        'high': max(pts[1:], key=lambda x: x[2])[0],
        # [day, close %, high %, low %]; the base row sits at day 0 even when it was 30 Dec (IHSG)
        'pts': [[max(0, day(x[0])), round(100 * (x[1] / base[1] - 1), 2), round(100 * (x[2] / base[1] - 1), 2), round(100 * (x[3] / base[1] - 1), 2)] for x in pts],
    }
    print(k, len(pts), pts[0][0], pts[-1][0], out['series'][k]['pts'][-1], 'base', base[1], 'last', pts[-1][1], 'low', out['series'][k]['low'], 'high', out['series'][k]['high'])
json.dump(out, open(os.path.join(HERE, '..', '..', '..', 'src', 'episodes', 'rekap-2026', 'data.json'), 'w'))
