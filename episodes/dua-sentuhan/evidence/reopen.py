"""The flytrap's second rule: if what it caught isn't prey, it opens again.
Close buyer (confirmed pokes from analyze.py, bought at the day's close) with one exit rule, fixed before looking:
sell at the first daily close back below the breakout level within H days; otherwise sell at the close H days later.
Compared with holding H days regardless. Run after analyze.py: python3 -I reopen.py [H]"""
import json, os, sys, statistics as st, datetime as dt

HERE = os.path.dirname(os.path.abspath(__file__))
rows = json.load(open(os.path.join(HERE, 'btcusdt-1d-binance.json')))
ev = [e for e in json.load(open(os.path.join(HERE, 'results.json')))['events'] if e['confirmed']]
H = int(sys.argv[1]) if len(sys.argv) > 1 else 7
idx = {dt.datetime.fromtimestamp(r[0] / 1000, dt.timezone.utc).date().isoformat(): i for i, r in enumerate(rows)}
hold, reopen, exits = [], [], 0
for e in ev:
    i = idx[e['date']]
    entry = rows[i][4]
    hold.append(rows[i + H][4] / entry - 1)
    out = rows[i + H][4]
    for k in range(1, H + 1):
        if rows[i + k][4] < e['level']:
            out = rows[i + k][4]
            exits += 1
            break
    reopen.append(out / entry - 1)

def s(r):
    r2 = sorted(r)
    return {'n': len(r), 'lower': sum(x < 0 for x in r), 'mean_pct': round(100 * st.mean(r), 2), 'median_pct': round(100 * st.median(r), 2),
            'worst_pct': round(100 * r2[0], 1), 'worst5_mean_pct': round(100 * st.mean(r2[:5]), 1),
            'losses_mean_pct': round(100 * st.mean([x for x in r if x < 0]), 2)}
print(json.dumps({'H': H, 'hold': s(hold), 'reopen_rule': s(reopen), 'exited_early': exits}, indent=1))
