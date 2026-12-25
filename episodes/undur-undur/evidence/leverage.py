"""How often a leveraged Bitcoin long opened at 07.00 WIB (the daily open) would have been liquidated.
Data: Binance BTC/USDT daily candles, 17 Aug 2017 - 22 Dec 2026 (the file fetched for dua-sentuhan). Python -I."""
import json, os
from datetime import datetime, timezone
HERE = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(HERE, '../../dua-sentuhan/evidence/btcusdt-1d-binance.json')))
N = len(d); day = lambda r: datetime.fromtimestamp(r[0] / 1000, timezone.utc).strftime('%Y-%m-%d')
def test(x, hold):
    n = dead = right = 0
    for i in range(N - hold + 1):
        n += 1
        if min(r[3] for r in d[i:i + hold]) <= d[i][1] * (1 - x):
            dead += 1; right += d[i + hold - 1][4] > d[i][1]
    return {'days': n, 'wiped': dead, 'pct': round(100 * dead / n, 1), 'ended_higher': right, 'pct_of_wiped': round(100 * right / max(dead, 1), 1)}
out = {'range': [day(d[0]), day(d[-1])], 'simple rule 100/leverage': {}, 'with 0.4% maintenance margin': {}}
for lev in (2, 5, 10, 20, 50):
    out['simple rule 100/leverage'][f'{lev}x'] = {f'{h}d': test(1 / lev, h) for h in (1, 30)}
    out['with 0.4% maintenance margin'][f'{lev}x'] = {f'{h}d': test(1 / lev - .004, h) for h in (1, 30)}
feb = next(r for r in d if day(r) == '2026-02-06')
out['6 Feb 2026'] = {'open': feb[1], 'high': feb[2], 'low': feb[3], 'close': feb[4], 'low_pct': round((feb[3] / feb[1] - 1) * 100, 2), 'close_pct': round((feb[4] / feb[1] - 1) * 100, 2)}
json.dump(out, open(os.path.join(HERE, 'leverage.json'), 'w'), indent=1)
print(json.dumps(out, indent=1).replace('\n    ', ' '))
