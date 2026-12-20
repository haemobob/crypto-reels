"""Gambler's fallacy test on Binance BTC/USDT daily candles (UTC days).
A day is red when close < open, green when close > open (equal = flat, counted as neither).
For each streak length k: every day that ends a run of at least k red days in a row, and what the NEXT day did.
Writes results.json. Run: python3 analyze.py"""
import json, os, datetime as dt, time
HERE = os.path.dirname(os.path.abspath(__file__))
rows = json.load(open(os.path.join(HERE, 'btcusdt-1d-binance.json')))
now_ms = time.time() * 1000
rows = [r for r in rows if r[0] + 86400_000 <= now_ms]  # complete days only
col = ['G' if r[4] > r[1] else 'R' if r[4] < r[1] else 'F' for r in rows]
ret = [r[4] / r[1] - 1 for r in rows]
day = lambda i: dt.datetime.fromtimestamp(rows[i][0] / 1000, dt.timezone.utc).date().isoformat()
n = len(rows)
out = {'days': n, 'from': day(0), 'to': day(n - 1),
       'green_share_all': sum(c == 'G' for c in col) / n, 'red_share_all': sum(c == 'R' for c in col) / n, 'by_k': {}}
run = 0
runs = []
for i, c in enumerate(col):
    run = run + 1 if c == 'R' else 0
    runs.append(run)
for k in range(1, 11):
    idx = [i for i in range(n - 1) if runs[i] >= k]
    g = sum(col[i + 1] == 'G' for i in idx)
    r = sum(col[i + 1] == 'R' for i in idx)
    out['by_k'][k] = {'cases': len(idx), 'next_green': g, 'next_red': r,
                      'next_green_share': g / len(idx) if idx else None,
                      'next_mean_return_pct': 100 * sum(ret[i + 1] for i in idx) / len(idx) if idx else None}
# exactly-k version (streak ends at exactly k, i.e. "after k red, does day k+1 break it")
# longest red streak
best = max(range(n), key=lambda i: runs[i])
out['longest_red'] = {'length': runs[best], 'ends': day(best), 'starts': day(best - runs[best] + 1),
                      'first_open': rows[best - runs[best] + 1][1], 'last_close': rows[best][4]}
# all red streaks of length >= 6
streaks = []
for i in range(n):
    if runs[i] >= 6 and (i + 1 == n or runs[i + 1] == 0):
        s = i - runs[i] + 1
        streaks.append({'len': runs[i], 'start': day(s), 'end': day(i), 'drop_pct': 100 * (rows[i][4] / rows[s][1] - 1),
                        'next': col[i + 1] if i + 1 < n else None})
out['streaks_6plus'] = streaks
# the most recent days
out['last_14'] = [(day(i), col[i], round(rows[i][4], 2)) for i in range(n - 14, n)]
json.dump(out, open(os.path.join(HERE, 'results.json'), 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k != 'last_14'}, indent=1))
print(out['last_14'])
