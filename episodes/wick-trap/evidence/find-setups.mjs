import fs from 'node:fs';
const C = JSON.parse(fs.readFileSync(new URL('./btcusdt-1h-binance.json', import.meta.url)));
const P = 5, res = [];
const iso = (t) => new Date(t).toISOString().slice(0, 16).replace('T', ' ');
for (let i = P; i < C.length - P; i++) {
  const H = C[i].h;
  if (!C.slice(i - P, i + P + 1).every((c, k) => k === P || c.h < H)) continue;
  // first candle that trades above H
  let s = -1;
  for (let j = i + P + 1; j < Math.min(C.length, i + 60); j++) if (C[j].h > H) { s = j; break; }
  if (s < 0) continue;
  const c = C[s], top = Math.max(c.o, c.c), wick = c.h - top, body = Math.abs(c.c - c.o);
  if (!(c.c < H && wick > 1.2 * body && wick / c.c > 0.003)) continue;
  const L = Math.min(...C.slice(i + 1, s).map((x) => x.l));
  let m = -1;
  for (let j = s + 1; j < Math.min(C.length, s + 13); j++) { if (C[j].h > c.h) break; if (C[j].c < L) { m = j; break; } }
  if (m < 0) continue;
  const mid = top + wick / 2;
  // retest of the zone [mid, c.h] after the shift, then SL (> c.h) or TP (<= L)
  let r = -1, out = 'none', e = -1;
  for (let j = m + 1; j < Math.min(C.length, m + (+process.env.WIN || 30)); j++) { if (C[j].h > c.h) { out = "SL before retest"; e = j; break; } if (C[j].h >= mid) { r = j; break; } }
  if (r >= 0) {
    if (C[r].h > c.h) { out = 'SL'; e = r; }
    else for (let j = r; j < Math.min(C.length, r + 60); j++) { if (C[j].h > c.h) { out = 'SL'; e = j; break; } if (C[j].l <= L) { out = 'TP'; e = j; break; } }
  } else if (out === 'none') out = 'no retest';
  res.push({sh: iso(C[i].t), H, sweep: iso(c.t), wickHigh: c.h, L, mss: iso(C[m].t), retest: r >= 0 ? iso(C[r].t) : '-', out, end: e >= 0 ? iso(C[e].t) : '-', span: (e >= 0 ? e : m) - i + 25, wickPct: (wick / c.c * 100).toFixed(2), riskPct: ((c.h - mid) / mid * 100).toFixed(2), rewardPct: ((mid - L) / mid * 100).toFixed(2)});
}
console.table(res);
const t = {};
res.forEach((x) => (t[x.out] = (t[x.out] || 0) + 1));
console.log(t);
