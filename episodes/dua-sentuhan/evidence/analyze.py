"""Breakouts on Binance BTC/USDT daily candles: the first poke above the 20-day high vs waiting for the close.

Definitions (daily candles, UTC):
- level  = the highest high of the previous L candles (default 20), not counting today.
- poke   = a day whose high goes above its level while the day before did not go above its own level (a fresh breakout).
- first-touch buyer: buys the moment price crosses the level (a buy-stop at the level; at the open if the day opens above).
- the poke's close decides it: closed above the level = confirmed; closed back below = a wick only.
- close buyer: buys only confirmed pokes, at that day's close.
- outcome: the close H days later (default 7) against the entry price; "lower" = below entry.
Run: python3 -I analyze.py [L] [H]"""
import json, os, sys, statistics as st, datetime as dt

HERE = os.path.dirname(os.path.abspath(__file__))
rows = json.load(open(os.path.join(HERE, 'btcusdt-1d-binance.json')))
L = int(sys.argv[1]) if len(sys.argv) > 1 else 20
H = int(sys.argv[2]) if len(sys.argv) > 2 else 7
day = lambda i: dt.datetime.fromtimestamp(rows[i][0] / 1000, dt.timezone.utc).date().isoformat()
O, Hi, Lo, C = ([r[k] for r in rows] for k in (1, 2, 3, 4))
lev = [None] * len(rows)
for i in range(L, len(rows)):
    lev[i] = max(Hi[i - L:i])

events = []
for i in range(L + 1, len(rows) - H):
    if Hi[i] <= lev[i]:
        continue
    if Hi[i - 1] > lev[i - 1]:
        continue  # yesterday already broke out: not a fresh poke
    entry1 = max(O[i], lev[i])
    confirmed = C[i] > lev[i]
    events.append({
        'date': day(i), 'level': lev[i], 'high': Hi[i], 'close': C[i], 'confirmed': confirmed,
        'first_ret': C[i + H] / entry1 - 1,
        'first_same_day': C[i] / entry1 - 1,
        'close_ret': (C[i + H] / C[i] - 1) if confirmed else None,
        'poke_pct': Hi[i] / lev[i] - 1,
    })

def summary(evs, key):
    r = [e[key] for e in evs if e[key] is not None]
    if not r:
        return {}
    return {'n': len(r), 'lower': sum(x < 0 for x in r), 'lower_pct': round(100 * sum(x < 0 for x in r) / len(r), 1),
            'median_pct': round(100 * st.median(r), 2), 'mean_pct': round(100 * st.mean(r), 2)}

conf = [e for e in events if e['confirmed']]
wick = [e for e in events if not e['confirmed']]
out = {
    'window': f'{day(0)} .. {day(len(rows) - 1)}', 'L': L, 'H': H, 'pokes': len(events),
    'closed_back_below': len(wick), 'closed_back_below_pct': round(100 * len(wick) / len(events), 1),
    'first_touch_all': summary(events, 'first_ret'),
    'first_touch_on_wicks': summary(wick, 'first_ret'),
    'first_touch_on_confirmed': summary(conf, 'first_ret'),
    'close_buyer': summary(conf, 'close_ret'),
    'wick_same_day_loss_median_pct': round(100 * st.median([e['first_same_day'] for e in wick]), 2) if wick else None,
    'poke_size_median_pct_on_wicks': round(100 * st.median([e['poke_pct'] for e in wick]), 2) if wick else None,
}
for y in sorted({e['date'][:4] for e in events}):
    ev = [e for e in events if e['date'][:4] == y]
    out[f'year_{y}'] = f"{len(ev)} pokes, {sum(not e['confirmed'] for e in ev)} closed back below"
print(json.dumps(out, indent=1))
if len(sys.argv) <= 1:
    json.dump({'summary': out, 'events': events}, open(os.path.join(HERE, 'results.json'), 'w'), indent=1)
