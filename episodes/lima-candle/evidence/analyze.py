"""Every number in lima-candle, from Binance BTC/USDT 1h candles (evidence/btcusdt-1h-binance.json, 7 Dec 2025 - 6 Dec 2026).

Rows: [open time ms UTC, open, high, low, close, base volume]. Run: python3 analyze.py

Textbook definitions (Nison-style), measured on each closed 1h candle i:
  body = |close - open|, range = high - low, upper/lower = wicks. Candles with range < half the median range of the
  previous 50 are skipped (too small to read). Trend before = close[i-1] vs close[i-7] (6 hours).
  hammer            lower >= 2 x body, upper <= 10% of range, body >= 5% of range, after a fall
  shooting star     the mirror: upper >= 2 x body, lower <= 10% of range, body >= 5% of range, after a rise
  doji              body <= 10% of range
  bullish engulfing previous red, this green, opens <= previous close, closes >= previous open, bigger body, after a fall
  bearish engulfing the mirror, after a rise
Promise tested (what the reference says): hammer / bullish engulfing -> price higher 6 h later (close[i+6] > close[i]);
shooting star / bearish engulfing -> lower 6 h later; doji -> a bigger move than usual over the next 6 h.
Key level: a bullish pattern whose low is the lowest low of the last 48 h (it tests the 2-day low); a bearish pattern
whose high is the highest high of the last 48 h. Base rate: every candle, price higher 6 h later.
"""
import json, os, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__))
K = json.load(open(os.path.join(HERE, 'btcusdt-1h-binance.json')))
O, H, L, C = ([k[j] for k in K] for j in (1, 2, 3, 4))
N, AHEAD, LOOK = len(K), 6, 48

def parts(i):
    body = abs(C[i] - O[i]); rng = H[i] - L[i]
    return body, rng, H[i] - max(O[i], C[i]), min(O[i], C[i]) - L[i]

def readable(i):
    rngs = sorted(H[j] - L[j] for j in range(i - 50, i))
    return (H[i] - L[i]) >= 0.5 * rngs[25]

fall = lambda i: C[i - 1] < C[i - 7]
rise = lambda i: C[i - 1] > C[i - 7]
low2d = lambda i: L[i] <= min(L[i - LOOK:i])
high2d = lambda i: H[i] >= max(H[i - LOOK:i])

def hammer(i):
    b, r, u, lo = parts(i); return lo >= 2 * b and u <= 0.1 * r and b >= 0.05 * r and fall(i)
def star(i):
    b, r, u, lo = parts(i); return u >= 2 * b and lo <= 0.1 * r and b >= 0.05 * r and rise(i)
def doji(i):
    b, r, u, lo = parts(i); return b <= 0.1 * r
def bull_eng(i):
    return C[i - 1] < O[i - 1] and C[i] > O[i] and O[i] <= C[i - 1] and C[i] >= O[i - 1] and (C[i] - O[i]) > (O[i - 1] - C[i - 1]) and fall(i - 1)
def bear_eng(i):
    return C[i - 1] > O[i - 1] and C[i] < O[i] and O[i] >= C[i - 1] and C[i] <= O[i - 1] and (O[i] - C[i]) > (C[i - 1] - O[i - 1]) and rise(i - 1)

idx = [i for i in range(60, N - AHEAD) if readable(i)]
up = lambda i: C[i + AHEAD] > C[i]
move = lambda i: abs(C[i + AHEAD] / C[i] - 1) * 100
base = sum(up(i) for i in idx) / len(idx)
print(f'candles tested: {len(idx)}; base rate: higher 6 h later {base:.1%}; median |6 h move| {st.median(move(i) for i in idx):.2f}%')

res = {}
for name, f, want_up, lvl in [('hammer', hammer, True, low2d), ('shooting star', star, False, high2d),
                              ('bullish engulfing', bull_eng, True, low2d), ('bearish engulfing', bear_eng, False, high2d)]:
    hits = [i for i in idx if f(i)]
    ok = lambda i: up(i) == want_up
    at = [i for i in hits if lvl(i)]
    mid = [i for i in hits if not lvl(i)]
    r = {'n': len(hits), 'right': sum(map(ok, hits)), 'at_n': len(at), 'at_right': sum(map(ok, at)), 'mid_n': len(mid), 'mid_right': sum(map(ok, mid))}
    res[name] = r
    print(f"{name:18s} all {r['right']}/{r['n']} = {r['right']/r['n']:.0%} | at 2-day level {r['at_right']}/{r['at_n']} = {r['at_right']/max(1,r['at_n']):.0%} | elsewhere {r['mid_right']}/{r['mid_n']} = {r['mid_right']/max(1,r['mid_n']):.0%}")

d = [i for i in idx if doji(i)]
md, ma = st.median(move(i) for i in d), st.median(move(i) for i in idx)
bigger = sum(move(i) > ma for i in d)
print(f"doji               n={len(d)}; median |6 h move| after a doji {md:.2f}% vs all candles {ma:.2f}% (x{md/ma:.2f}); bigger than the usual move {bigger}/{len(d)} = {bigger/len(d):.0%}")
res['doji'] = {'n': len(d), 'median_move': md, 'median_all': ma, 'bigger': bigger}
json.dump(res, open(os.path.join(HERE, 'results.json'), 'w'), indent=1)
