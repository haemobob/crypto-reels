"""Every number in candle-pertama, from Binance BTC/USDT 15-minute candles (evidence/btcusdt-15m-binance.json).

Rows: [open time ms UTC, open, high, low, close, base volume]. Run: python3 analyze.py
US cash open = 09:30 New York = 14:30 UTC (21:30 WIB) in winter time, 13:30 UTC (20:30 WIB) under US daylight time
(8 Mar - 1 Nov 2026). NYSE holidays are skipped; weekends are skipped.
"""
import datetime as dt, json, os, statistics as st

HERE = os.path.dirname(os.path.abspath(__file__))
K = json.load(open(os.path.join(HERE, 'btcusdt-15m-binance.json')))
IDX = {k[0]: i for i, k in enumerate(K)}
M15 = 15 * 60 * 1000
HOLIDAYS = {'2025-12-25', '2026-01-01', '2026-01-19', '2026-02-16', '2026-04-03', '2026-05-25', '2026-06-19', '2026-07-03', '2026-09-07', '2026-11-26'}
dst = lambda d: dt.date(2026, 3, 8) <= d < dt.date(2026, 11, 1)
SESSION = 25  # candles after the first one, to the 16:00 New York close (6.5 h = 26 candles in all)

def trading_days():
    out, d = [], dt.date(2025, 12, 1)
    while d <= dt.date(2026, 12, 3):
        if d.weekday() < 5 and d.isoformat() not in HOLIDAYS:
            t0 = int(dt.datetime(d.year, d.month, d.day, 13 if dst(d) else 14, 30, tzinfo=dt.timezone.utc).timestamp() * 1000)
            if t0 in IDX and t0 + SESSION * M15 in IDX:
                out.append((d, IDX[t0]))
        d += dt.timedelta(days=1)
    return out

DAYS = trading_days()
rng = lambda k: (k[2] - k[3]) / k[1] * 100

# 1. The loudest 15 minutes: average range per 15-minute WIB slot, US trading days in winter time.
slots, vols = {}, {}
for k in K:
    t = dt.datetime.fromtimestamp(k[0] / 1000, dt.timezone.utc)
    if t.weekday() >= 5 or t.date().isoformat() in HOLIDAYS or dst(t.date()):
        continue
    w = t + dt.timedelta(hours=7)
    key = f'{w.hour:02d}:{w.minute:02d}'
    slots.setdefault(key, []).append(rng(k))
    vols.setdefault(key, []).append(k[5])
all_r = [x for v in slots.values() for x in v]
all_v = [x for v in vols.values() for x in v]
top = sorted(slots, key=lambda s: -st.mean(slots[s]))[:3]
print(f"[1] winter-time trading days: {len(slots['21:30'])}; widest slots (mean range): {top}")
print(f"    21:30 WIB mean range {st.mean(slots['21:30']):.3f}% vs all slots {st.mean(all_r):.3f}% = x{st.mean(slots['21:30']) / st.mean(all_r):.2f}"
      f" (medians x{st.median(slots['21:30']) / st.median(all_r):.2f}); volume x{st.mean(vols['21:30']) / st.mean(all_v):.2f}")

# 2. Direction: hold the first candle's direction from its close to the 16:00 New York close.
right = sum(1 for _, i in DAYS if (K[i][4] > K[i][1]) == (K[i + SESSION][4] > K[i][4]))
print(f'[2] first-candle direction right by the close: {right} of {len(DAYS)} trading days ({right / len(DAYS):.0%})')

# 3. Chasing it vs the opening-range rule, both with the stop on the far side and a 1:2 target, exit at the close.
def resolve(side, e, stop, j0, end, R=2.0):
    risk = abs(e - stop)
    tgt = e + R * risk if side == 'L' else e - R * risk
    for j in range(j0, end + 1):
        c = K[j]
        if side == 'L':
            if c[3] <= stop: return 'stop'
            if c[2] >= tgt: return 'target'
        else:
            if c[2] >= stop: return 'stop'
            if c[3] <= tgt: return 'target'
    return 'open'

chase = {'stop': 0, 'target': 0, 'open': 0}
for _, i in DAYS:
    k = K[i]
    up = k[4] > k[1]
    chase[resolve('L' if up else 'S', k[4], k[3] if up else k[2], i + 1, i + SESSION)] += 1
print(f'[3] chase the first candle (entry at its close, stop at its far end): {chase}, stopped {chase["stop"] / len(DAYS):.0%}')

orb = {'stop': 0, 'target': 0, 'open': 0}
for _, i in DAYS:
    H, L = K[i][2], K[i][3]
    side = brk = entry = None
    for j in range(i + 1, i + 1 + SESSION):
        c = K[j]
        if side is None:
            if c[4] > H: side, brk = 'L', j
            elif c[4] < L: side, brk = 'S', j
            continue
        if side == 'L' and c[3] <= H and c[4] > H: entry = j
        elif side == 'S' and c[2] >= L and c[4] < L: entry = j
        elif (side == 'L' and c[4] < L) or (side == 'S' and c[4] > H): break  # broke back through the far side: no trade
        if entry: break
    if entry:
        orb[resolve(side, K[entry][4], L if side == 'L' else H, entry + 1, i + SESSION)] += 1
n = sum(orb.values())
print(f'[4] opening range: close beyond it, then a candle that tags the line and closes back outside = entry at that close, stop at the far side:'
      f' {n} setups {orb}, stopped {orb["stop"] / n:.0%}, target {orb["target"] / n:.0%}')
