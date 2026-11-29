import fs from 'node:fs';
const y = JSON.parse(fs.readFileSync('episodes/jam-siklus/evidence/yahoo-btc-daily.json')).chart.result[0];
const q = y.indicators.quote[0];
const rows = y.timestamp.map((t, i) => ({d: new Date(t * 1000).toISOString().slice(0, 10), h: q.high[i], l: q.low[i], c: q.close[i]})).filter((r) => r.c != null);
console.log('range', rows[0].d, '→', rows.at(-1).d, rows.length);
const day = (s) => Date.parse(s + 'T00:00:00Z') / 864e5;
const between = (a, b) => Math.round(day(b) - day(a));
const ext = (from, to, key, max) => rows.filter((r) => r.d >= from && r.d <= to).reduce((m, r) => (max ? (r[key] > m[key] ? r : m) : (r[key] < m[key] ? r : m)));
const cyc = [
  ['2017', '2017-06-01', '2018-03-01', '2018-03-01', '2019-06-01'],
  ['2021', '2021-09-01', '2021-12-31', '2022-01-01', '2023-03-01'],
  ['2025', '2025-08-01', '2025-12-31', '2026-01-01', '2026-12-31'],
];
for (const [n, a, b, c, e] of cyc) {
  const th = ext(a, b, 'h', true), tc = ext(a, b, 'c', true), bl = ext(c, e, 'l', false), bc = ext(c, e, 'c', false);
  console.log(n, 'top intraday', th.d, th.h.toFixed(0), '| top close', tc.d, tc.c.toFixed(0), '| low intraday', bl.d, bl.l.toFixed(0), '| low close', bc.d, bc.c.toFixed(0), '| days hi→lo', between(th.d, bl.d), 'close→close', between(tc.d, bc.d));
}
for (const d of ['2022-11-09', '2022-11-21', '2026-11-14', '2026-11-21']) { const r = rows.find((x) => x.d === d); console.log(d, r && [r.h, r.l, r.c].map((v) => v.toFixed(0)).join(' ')); }
console.log('last rows', rows.slice(-10).map((r) => `${r.d} L${r.l.toFixed(0)} C${r.c.toFixed(0)}`).join(' | '));
const D = (a, b) => console.log(a, '→', b, between(a, b));
console.log('--- 2013-2015 cycle (pre-Yahoo):');
D('2013-11-30', '2015-01-14'); D('2013-12-04', '2015-01-14');
console.log('--- halving → bottom');
D('2012-11-28', '2015-01-14'); D('2016-07-09', '2018-12-15'); D('2020-05-11', '2022-11-21'); D('2020-05-11', '2022-11-09'); D('2024-04-20', '2026-11-14'); D('2024-04-20', '2026-11-21'); D('2024-04-20', '2026-11-29');
console.log('--- bottom → bottom');
D('2015-01-14', '2018-12-15'); D('2018-12-15', '2022-11-21'); D('2018-12-15', '2022-11-09'); D('2022-11-21', '2026-11-21'); D('2022-11-09', '2026-11-14'); D('2022-11-21', '2026-11-29');
console.log('--- top → now');
D('2025-10-06', '2026-11-14'); D('2025-10-06', '2026-11-21'); D('2025-10-06', '2026-11-29');
