"""Data the film draws (all from btcusdt-1d-binance.json): the 35 streaks of 5+ red days (length, 6th day colour,
first green day -> 30 days later lower?) and the real daily candles 15 Oct - 26 Nov 2026. Writes
src/episodes/monte-carlo/data.json. Run: python3 film-data.py"""
import json, os, time, datetime as dt
HERE = os.path.dirname(os.path.abspath(__file__))
rows = [r for r in json.load(open(os.path.join(HERE, 'btcusdt-1d-binance.json'))) if r[0] + 86400_000 <= time.time() * 1000]
n = len(rows); runs = []; run = 0
for r in rows:
    run = run + 1 if r[4] < r[1] else 0; runs.append(run)
day = lambda i: dt.datetime.fromtimestamp(rows[i][0] / 1000, dt.timezone.utc).date().isoformat()
streaks = []
for i in range(n - 1):
    if runs[i] >= 5 and runs[i + 1] == 0:
        s = i - runs[i] + 1
        streaks.append({'start': day(s), 'len': runs[i], 'sixthGreen': runs[i] == 5,
                        'lowerAfter30': rows[i + 31][4] < rows[i + 1][4]})
a = next(i for i in range(n) if day(i) == '2026-10-15'); b = next(i for i in range(n) if day(i) == '2026-11-26')
candles = [{'d': day(i), 'o': rows[i][1], 'h': rows[i][2], 'l': rows[i][3], 'c': rows[i][4]} for i in range(a, b + 1)]
out = {'streaks': streaks, 'oct': candles}
p = os.path.join(HERE, '../../../src/episodes/monte-carlo/data.json')
json.dump(out, open(p, 'w'), indent=0)
print(len(streaks), sum(s['sixthGreen'] for s in streaks), sum(s['lowerAfter30'] for s in streaks), len(candles))
