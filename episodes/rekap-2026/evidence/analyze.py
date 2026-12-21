"""Year-to-date scoreboard for rekap-2026: change from the last 2025 close to END for BTC, S&P 500, IHSG and gold,
in their own currency and in rupiah (USD assets × USD/IDR). Also highs, lows, max drawdown and the biggest days.
Run: python3 -I analyze.py [END=YYYY-MM-DD]"""
import json, os, sys, datetime as dt
HERE = os.path.dirname(os.path.abspath(__file__))
END = sys.argv[1] if len(sys.argv) > 1 else '2026-12-18'
m = json.load(open(os.path.join(HERE, 'daily-markets.json')))['series']
b = json.load(open(os.path.join(HERE, 'daily-binance.json')))['candles']
D = lambda ms: dt.datetime.fromtimestamp(ms / 1000, dt.timezone.utc).strftime('%Y-%m-%d')
S = {'BTC': [[D(r[0]), r[1], r[2], r[3], r[4]] for r in b['BTC']]}
for k in ('SPX', 'IHSG', 'GOLD', 'USDIDR'):
    S[k] = m[k]['rows']
def upto(rows, d):
    return [r for r in rows if r[0] <= d]
def at(rows, d):
    return upto(rows, d)[-1]
fx = S['USDIDR']
res = {}
for k in ('BTC', 'SPX', 'IHSG', 'GOLD', 'USDIDR'):
    rows = upto(S[k], END)
    base = [r for r in rows if r[0] <= '2025-12-31'][-1]
    yr = [r for r in rows if r[0] >= '2026-01-01']
    last = yr[-1]
    hi = max(yr, key=lambda r: r[2]); lo = min(yr, key=lambda r: r[3])
    hic = max(yr, key=lambda r: r[4]); loc = min(yr, key=lambda r: r[4])
    peak, pk, mdd, w = base[4], base[0], 0, None
    for r in yr:
        if r[4] > peak: peak, pk = r[4], r[0]
        if r[4] / peak - 1 < mdd: mdd, w = r[4] / peak - 1, (pk, r[0])
    days = [(r[0], r[4] / p[4] - 1) for p, r in zip([base] + yr, yr)]
    worst = sorted(days, key=lambda x: x[1])[:4]; best = sorted(days, key=lambda x: -x[1])[:3]
    ytd = last[4] / base[4] - 1
    idr = None
    if k in ('BTC', 'SPX', 'GOLD'):
        idr = (last[4] * at(fx, last[0])[4]) / (base[4] * at(fx, base[0])[4]) - 1
    res[k] = dict(base=[base[0], base[4]], last=[last[0], last[4]], ytd=ytd, ytd_idr=idr, high=[hi[0], hi[2]], low=[lo[0], lo[3]], highClose=[hic[0], hic[4]], lowClose=[loc[0], loc[4]], mdd=mdd, mddWindow=w, worst=worst, best=best)
    print(f"{k:6} {base[0]} {base[4]:>10.2f} → {last[0]} {last[4]:>10.2f}  YTD {100*ytd:+6.1f}%" + (f"  in IDR {100*idr:+6.1f}%" if idr is not None else '') + f"  high {hi[2]:.1f} {hi[0]}  low {lo[3]:.1f} {lo[0]}  maxDD {100*mdd:.1f}% {w}")
    print('        worst', [(d, f'{100*x:+.1f}%') for d, x in worst], ' best', [(d, f'{100*x:+.1f}%') for d, x in best])
json.dump({'end': END, 'assets': res}, open(os.path.join(HERE, 'results.json'), 'w'), indent=1)
