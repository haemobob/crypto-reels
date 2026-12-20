"""Robustness grid: for maximal red streaks of at least K days (K = 3..7), how often was BTC lower 7, 14 and 30 days
after the streak's last red close, measured from that close and from the next (green) day's close. Run: python3 robust.py"""
import json, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
rows = [r for r in json.load(open(os.path.join(HERE, 'btcusdt-1d-binance.json'))) if r[0] + 86400_000 <= time.time() * 1000]
n = len(rows); runs = []; run = 0
for r in rows:
    run = run + 1 if r[4] < r[1] else 0; runs.append(run)
print('K  streaks  | lower after 7d / 14d / 30d (from last red close) | 30d from the green day')
for K in range(3, 8):
    ends = [i for i in range(n - 1) if runs[i] >= K and runs[i + 1] == 0]
    cells = []
    for h in (7, 14, 30):
        ok = [i for i in ends if i + h < n]
        cells.append(f"{sum(rows[i + h][4] < rows[i][4] for i in ok)}/{len(ok)}")
    ok = [i for i in ends if i + 31 < n]
    g = f"{sum(rows[i + 31][4] < rows[i + 1][4] for i in ok)}/{len(ok)}"
    print(K, len(ends), ' | ', ' / '.join(cells), ' | ', g)
base = [rows[i + 30][4] < rows[i][4] for i in range(n - 30)]
print('all days, lower after 30d:', f"{sum(base)}/{len(base)} = {sum(base)/len(base):.0%}")
