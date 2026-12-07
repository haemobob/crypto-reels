"""Robustness of lima-candle's finding: does "at a key level" beat "elsewhere" for other horizons and level windows?
Same definitions as analyze.py. Run: python3 robust.py"""
import importlib.util, os
spec = importlib.util.spec_from_file_location('a', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'analyze.py'))
import io, contextlib
with contextlib.redirect_stdout(io.StringIO()):
    a = importlib.util.module_from_spec(spec); spec.loader.exec_module(a)
C, H, L = a.C, a.H, a.L
pats = [(a.hammer, True), (a.star, False), (a.bull_eng, True), (a.bear_eng, False)]
for look in (24, 48, 96):
    for ahead in (3, 6, 12, 24):
        idx = [i for i in range(100, a.N - 24) if a.readable(i)]
        at = [0, 0]; mid = [0, 0]
        for f, want in pats:
            for i in idx:
                if not f(i): continue
                lvl = (L[i] <= min(L[i - look:i])) if want else (H[i] >= max(H[i - look:i]))
                ok = (C[i + ahead] > C[i]) == want
                t = at if lvl else mid
                t[0] += ok; t[1] += 1
        print(f'level {look:2d} h, outcome {ahead:2d} h later: at level {at[0]}/{at[1]} = {at[0]/at[1]:.0%} | elsewhere {mid[0]}/{mid[1]} = {mid[0]/mid[1]:.0%}')
