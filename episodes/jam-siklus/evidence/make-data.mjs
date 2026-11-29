// Builds src/episodes/jam-siklus/data.json from the evidence files (run from the repo root).
import fs from 'node:fs';
const E = 'episodes/jam-siklus/evidence/';
const y = JSON.parse(fs.readFileSync(E + 'yahoo-btc-daily.json')).chart.result[0];
const q = y.indicators.quote[0];
const yahoo = y.timestamp.map((t, i) => ({d: new Date(t * 1000).toISOString().slice(0, 10), h: q.high[i], l: q.low[i], c: q.close[i]})).filter((r) => r.c != null);
const bs = [...JSON.parse(fs.readFileSync(E + 'bitstamp-daily-2013-2016.json')).data.ohlc, ...JSON.parse(fs.readFileSync(E + 'bitstamp-daily-2014-2015.json')).data.ohlc]
  .map((r) => ({d: new Date(+r.timestamp * 1000).toISOString().slice(0, 10), h: +r.high, l: +r.low, c: +r.close}))
  .filter((r, i, a) => a.findIndex((x) => x.d === r.d) === i)
  .sort((a, b) => a.d.localeCompare(b.d));
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const curve = (rows, top, low, end) => {
  const t = rows.find((r) => r.d === top);
  const out = rows.filter((r) => r.d >= top && r.d <= end).map((r) => ({x: days(top, r.d), y: (r.d === low ? r.l : r.c) / t.h - 1}));
  out[0].y = 0;
  return {top, low, end, days: days(top, low), topPrice: t.h, lowPrice: rows.find((r) => r.d === low).l, pts: out.filter((p, i) => i % 2 === 0 || i === out.length - 1 || p.x === days(top, low)).map((p) => [p.x, +p.y.toFixed(4)])};
};
const bears = [
  {id: '2015', ...curve(bs, '2013-11-30', '2015-01-14', '2015-01-14')},
  {id: '2018', ...curve(yahoo, '2017-12-17', '2018-12-15', '2018-12-15')},
  {id: '2022', ...curve(yahoo, '2021-11-10', '2022-11-21', '2022-11-21')},
  {id: 'now', ...curve(yahoo, '2025-10-06', '2026-11-21', '2026-11-29')},
];
const weekly = yahoo.filter((r) => r.d >= '2021-06-01').filter((r, i) => i % 7 === 0 || r.d === '2022-11-21' || r.d === '2026-11-21' || r.d === '2021-11-10' || r.d === '2025-10-06' || r.d === yahoo.at(-1).d).map((r) => ({d: r.d, c: Math.round(r.c), l: Math.round(r.l)}));
const fng = JSON.parse(fs.readFileSync(E + 'fear-greed-alternative-me.json')).data.map((x) => ({d: new Date(+x.timestamp * 1000).toISOString().slice(0, 10), v: +x.value})).reverse().slice(-30);
fs.writeFileSync('src/episodes/jam-siklus/data.json', JSON.stringify({bears, weekly, fng}));
for (const b of bears) console.log(b.id, b.top, '→', b.low, b.days, 'days', b.topPrice, '→', b.lowPrice, (b.lowPrice / b.topPrice - 1).toFixed(3), b.pts.length, 'pts, last x', b.pts.at(-1)[0]);
console.log('weekly', weekly.length, weekly[0].d, weekly.at(-1).d, '| fng', fng.length, fng.at(-1));
