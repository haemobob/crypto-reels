"""The Reel's scoreboard: change from the last 2025 close to END, in own currency and in rupiah.
BTC: Binance BTC/USDT daily close (UTC). S&P 500, IHSG: Yahoo daily closes (cross-checked: sources.md).
Gold: spot, via Binance PAXG/USDT daily close (1 PAXG = 1 troy oz; cross-checked against reported spot quotes).
Rupiah: Bank Indonesia JISDOR at both ends (passed in; 30 Dec 2025 = 16.782). Deposito: LPS guarantee rate,
3,50% (Jan–Jun), 3,75% (Jul–Nov), 4,25% (Dec), simple interest by days, minus 20% tax.
Run: python3 -I scoreboard.py END JISDOR_END   e.g. python3 -I scoreboard.py 2026-12-18 18423"""
import json, os, sys, datetime as dt
HERE = os.path.dirname(os.path.abspath(__file__))
END, J1 = sys.argv[1], float(sys.argv[2])
J0 = 16782.0
D = lambda ms: dt.datetime.fromtimestamp(ms / 1000, dt.timezone.utc).strftime('%Y-%m-%d')
b = json.load(open(os.path.join(HERE, 'daily-binance.json')))['candles']
m = json.load(open(os.path.join(HERE, 'daily-markets.json')))['series']
px = json.load(open(os.path.join(HERE, 'paxg.json')))
closes = {
    'BTC': [(D(r[0]), r[4]) for r in b['BTC']],
    'SPX': [(r[0], r[4]) for r in m['SPX']['rows']],
    'IHSG': [(r[0], r[4]) for r in m['IHSG']['rows']],
    'GOLD': [(D(r[0]), float(r[4])) for r in px],
}
def last_on(rows, d): return [x for x in rows if x[0] <= d][-1]
out = {'end': END, 'jisdor': [J0, J1], 'usdUp': J1 / J0 - 1, 'assets': {}}
for k, rows in closes.items():
    base, last = last_on(rows, '2025-12-31'), last_on(rows, END)
    own = last[1] / base[1] - 1
    idr = own if k == 'IHSG' else (1 + own) * (J1 / J0) - 1
    out['assets'][k] = {'base': base, 'last': last, 'own': own, 'idr': idr, 'rp10jt': 10 * (1 + idr)}
d0, d1 = dt.date(2025, 12, 31), dt.date.fromisoformat(END)
def days(a, b): return max(0, (min(b, d1) - max(a, d0)).days)
gross = 0.035 * days(d0, dt.date(2026, 6, 30)) / 365 + 0.0375 * days(dt.date(2026, 6, 30), dt.date(2026, 11, 30)) / 365 + 0.0425 * days(dt.date(2026, 11, 30), d1) / 365
out['assets']['DEPOSITO'] = {'own': gross * 0.8, 'idr': gross * 0.8, 'gross': gross, 'rp10jt': 10 * (1 + gross * 0.8)}
for k, a in out['assets'].items():
    print(f"{k:9} own {100*a['own']:+6.1f}%   in rupiah {100*a['idr']:+6.1f}%   Rp10 juta → Rp{a['rp10jt']:.2f} juta" + (f"   ({a['base'][0]} {a['base'][1]:.2f} → {a['last'][0]} {a['last'][1]:.2f})" if 'base' in a else f"   (gross {100*a['gross']:.2f}%)"))
print(f"USD/IDR (JISDOR) {J0:.0f} → {J1:.0f}: dollar {100*out['usdUp']:+.1f}%, rupiah {100*(J0/J1-1):+.1f}%")
json.dump(out, open(os.path.join(HERE, 'scoreboard.json'), 'w'), indent=1)
