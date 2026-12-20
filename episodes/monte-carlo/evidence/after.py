"""What happened AFTER each red streak of at least K days ended (Binance BTC/USDT daily, UTC).
For each maximal streak: the last red close C; the next day's colour; the lowest low in the next 7 and 30 days vs C;
the close 7 and 30 days later vs C. Compared with all days. Writes after.json. Run: python3 after.py"""
import json, os, datetime as dt, time, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__))
rows = json.load(open(os.path.join(HERE, 'btcusdt-1d-binance.json')))
rows = [r for r in rows if r[0] + 86400_000 <= time.time() * 1000]
n = len(rows)
col = ['G' if r[4] > r[1] else 'R' if r[4] < r[1] else 'F' for r in rows]
day = lambda i: dt.datetime.fromtimestamp(rows[i][0] / 1000, dt.timezone.utc).date().isoformat()
runs, run = [], 0
for c in col:
    run = run + 1 if c == 'R' else 0
    runs.append(run)
def fwd(i, h):
    if i + h >= n: return None
    C = rows[i][4]
    return {'close': 100 * (rows[i + h][4] / C - 1), 'low': 100 * (min(r[3] for r in rows[i + 1:i + h + 1]) / C - 1)}
out = {}
for K in (4, 5, 6):
    eps = []
    for i in range(n - 1):
        if runs[i] >= K and runs[i + 1] == 0:
            s = i - runs[i] + 1
            e = {'len': runs[i], 'start': day(s), 'end': day(i), 'streak_pct': 100 * (rows[i][4] / rows[s][1] - 1), 'next': col[i + 1],
                 'next_pct': 100 * (rows[i + 1][4] / rows[i + 1][1] - 1), 'd7': fwd(i, 7), 'd30': fwd(i, 30)}
            eps.append(e)
    full = [e for e in eps if e['d30']]
    out[K] = {'episodes': len(eps), 'with_30d': len(full),
              'next_green': sum(e['next'] == 'G' for e in eps),
              'lower_low_within_30d': sum(e['d30']['low'] < 0 for e in full),
              'close_30d_lower': sum(e['d30']['close'] < 0 for e in full),
              'median_low_30d_pct': st.median(e['d30']['low'] for e in full),
              'median_close_30d_pct': st.median(e['d30']['close'] for e in full),
              'lower_low_within_7d': sum(e['d7']['low'] < 0 for e in eps if e['d7']),
              'list': eps}
# baseline: all days
base = [fwd(i, 30) for i in range(n)]
base = [b for b in base if b]
out['baseline_all_days'] = {'days': len(base), 'close_30d_lower_share': sum(b['close'] < 0 for b in base) / len(base),
                            'lower_low_within_30d_share': sum(b['low'] < 0 for b in base) / len(base),
                            'median_close_30d_pct': st.median(b['close'] for b in base)}
json.dump(out, open(os.path.join(HERE, 'after.json'), 'w'), indent=1)
for K in (4, 5, 6):
    o = out[K]
    print(K, {k: v for k, v in o.items() if k != 'list'})
print(out['baseline_all_days'])
for e in out[5]['list']:
    d30 = e['d30']
    print(e['len'], e['start'], e['end'], f"{e['streak_pct']:.1f}%", e['next'], f"{e['next_pct']:+.1f}%", 'low30', f"{d30['low']:.1f}" if d30 else '-', 'close30', f"{d30['close']:.1f}" if d30 else '-')
