/**
 * jam-siklus: "Bear market Bitcoin terpanjang 410 hari, yang sekarang 419." Whiteboard / marker-on-the-chart style
 * (user, 29 Nov 2026). One sheet of grid paper slides between pages: the four bear markets overlaid from their tops
 * (real daily data), two hand-drawn bar charts (halving → bottom, bottom → bottom), the Fear & Greed gauge with a
 * tally of extreme-fear days, and the real weekly chart for the "exactly four years" twist and the two-way payoff.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import captionsJson from '../../../episodes/jam-siklus/captions.json';
import {Card, CaptionBox, draw, handCircle, Highlighter, Item, Mk, MK, Note, Paper, ramp, roughLine, SeriesTag, smooth, type P} from '../../components/marker';
import {BrandLogo} from '../../components/BrandLogo';
import type {Captions} from '../../lib/types';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import data from './data.json';

const FPS = 30;
const cap = captionsJson as Captions;
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const W = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`jam-siklus: word "${t}" #${n} not in captions`);
  return Math.round(hits[n].start * FPS);
};
const Cu = (k: string) => Math.round(cap.cues[k] * FPS);

export const T = {
  setahun: W('setahun'), d363: W('tiga'), d376: W('tujuh'), d410: W('empat'), paling: W('paling'), sekarang0: W('sekarang'), udah0: W('udah'), belas: W('belas'),
  rehook: Cu('rehook'), jam0: W('jam'), lewat0: W('lewat'), rekor0: W('rekor'),
  halving: Cu('halving'), d924: W('sembilan', 1), sekarang1: W('sekarang', 1), d953: W('sembilan', 2),
  bottoms: Cu('bottoms'), d1437: W('seribu'), sekarang2: W('sekarang', 2), d1469: W('seribu', 1),
  fear: Cu('fear'), greed: W('greed'), sepuluhan: W('sepuluhan'), tujuhBelas: W('tujuh', 2), ekstrem: W('ekstrem'),
  twist: Cu('twist'), terendah: W('terendah'), lima1: W('lima', 1), november: W('november'), tepat: W('tepat'), tahun: W('tahun'),
  payoff: Cu('payoff'), dasarnya: W('dasarnya'), mecahin: W('mecahin'), jam1: W('jam', 1), telat: W('telat'), pola: W('pola'),
  end: Math.round(cap.durationSec * FPS),
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const fmt = (n: number) => Math.round(n).toLocaleString('id-ID');
const PAST = '#8A97AB';

// ---------------------------------------------------------------------------------------------------------------
// Page 1: the four bear markets overlaid from their tops (x: days since the top, y: % below the top)

const OX = (d: number) => 140 + (d / 440) * 800;
const OY = (dd: number) => 700 + (-dd / 0.9) * 560;
type Bear = {id: string; days: number; pts: number[][]};
const BEARS = data.bears as Bear[];
const bear = (id: string) => BEARS.find((b) => b.id === id)!;
const curvePath = (b: Bear, upto = 1e9) => smooth(b.pts.filter(([x]) => x <= upto).map(([x, y]) => [OX(x), OY(y)] as P));

const PAST_STYLE: Record<string, {color: string; label: string}> = {
  '2018': {color: '#14B8A6', label: '2017–18'},
  '2022': {color: '#22C55E', label: '2021–22'},
  '2015': {color: '#8B5CF6', label: '2013–15'},
};
/** The curve's point at a fractional day (linear between data points). */
const tipAt = (b: Bear, day: number): [number, number] => {
  const i = b.pts.findIndex(([x]) => x >= day);
  if (i <= 0) return [b.pts[0][0], b.pts[0][1]];
  const [x0, y0] = b.pts[i - 1];
  const [x1, y1] = b.pts[i];
  const u = (day - x0) / Math.max(1e-6, x1 - x0);
  return [day, y0 + (y1 - y0) * u];
};
const Overlay = ({f}: {f: number}) => {
  const past: Array<[string, number]> = [
    ['2018', T.d363],
    ['2022', T.d376],
    ['2015', T.d410],
  ];
  const now = bear('now');
  // the current bear market is on screen from frame 0 (to day 380); it runs to 419 on "udah empat ratus sembilan belas"
  // the clock keeps running: the current line creeps from day 300 at frame 0 to day 419 on "sembilan belas"
  // eased (not a constant crawl) and interpolated between data points, so the tip glides instead of stepping
  const dayF = mix(300, 419, ramp(f, 0, T.belas + 10, ease.inOut));
  const nowDays = Math.round(dayF);
  const tip = tipAt(now, dayF);
  const counting = f >= T.udah0;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {/* axes */}
      <path d={roughLine([OX(0), 680], [OX(0), OY(-0.92)], 3, 1.2, 4)} fill="none" stroke={MK.ink} strokeWidth={4} strokeLinecap="round" />
      <path d={roughLine([OX(0), OY(0)], [OX(440), OY(0)], 4, 1.2, 6)} fill="none" stroke={MK.ink} strokeWidth={4} strokeLinecap="round" />
      {[-0.5, -0.9].map((v) => (
        <text key={v} x={OX(0) - 14} y={OY(v) + 8} textAnchor="end" fontFamily={fonts.body} fontWeight={600} fontSize={24} fill={MK.ink} fillOpacity={0.55}>
          {Math.round(v * 100)}%
        </text>
      ))}
      <text x={OX(0) + 10} y={OY(0) - 16} fontFamily={fonts.body} fontWeight={600} fontSize={24} fill={MK.ink} fillOpacity={0.55}>
        Puncak
      </text>
      <text x={OX(440)} y={OY(-0.92) + 46} textAnchor="end" fontFamily={fonts.body} fontWeight={600} fontSize={24} fill={MK.ink} fillOpacity={0.55}>
        hari sejak puncak
      </text>
      {/* past bear markets, each drawn on its spoken number; a legend in the empty corner carries the days */}
      {past.map(([id, at], k) => {
        const b = bear(id);
        const st = PAST_STYLE[id];
        const end = b.pts.at(-1)!;
        const ly = OY(-0.775) + k * 46;
        return (
          <g key={id}>
            <Mk d={curvePath(b)} t={draw(f, at - 6, 14)} color={st.color} w={5} o={0.85} />
            <circle cx={OX(end[0])} cy={OY(end[1])} r={10 * ramp(f, at + 6, at + 10)} fill={st.color} />
            <g opacity={ramp(f, at, at + 8)}>
              <path d={roughLine([OX(8), ly - 10], [OX(40), ly - 10], 7 + k, 1, 2)} stroke={st.color} strokeWidth={9} strokeLinecap="round" fill="none" />
              <text x={OX(48)} y={ly} fontFamily={fonts.heading} fontWeight={800} fontSize={34} fill={MK.ink} stroke={MK.paper} strokeWidth={10} strokeLinejoin="round" paintOrder="stroke">
                {st.label}: {b.days} hari
              </text>
            </g>
          </g>
        );
      })}
      {/* the record line */}
      <Mk d={roughLine([OX(410), 690], [OX(410), OY(-0.92)], 41, 1.2, 8)} t={draw(f, T.paling, 12)} color={MK.red} w={6} dash="14 12" span={[OX(410) - 4, OX(410) + 4]} />
      <Note x={OX(410) - 10} y={686} f={f} at={T.paling + 4} size={36} rot={-4} color={MK.red} anchor="end">
        REKOR 410
      </Note>
      {/* now: the line runs past the record */}
      <Mk d={smooth([...now.pts.filter(([x]) => x < dayF).map(([x, y]) => [OX(x), OY(y)] as P), [OX(tip[0]), OY(tip[1])]])} t={1} color={MK.blue} w={9} />
      <circle cx={OX(tip[0])} cy={OY(tip[1])} r={13} fill={MK.blue} stroke={MK.paper} strokeWidth={5} />
      {f >= T.sekarang0 && (
        <g transform={`translate(${OX(tip[0]) - 18} ${OY(tip[1]) - 150}) rotate(-3)`}>
          <text textAnchor="end" fontFamily={fonts.heading} fontWeight={800} fontSize={68} fill={MK.blue} stroke={MK.paper} strokeWidth={18} strokeLinejoin="round" paintOrder="stroke">
            {counting ? `${nowDays} hari` : '?'}
          </text>
          <text textAnchor="end" y={36} fontFamily={fonts.heading} fontWeight={700} fontSize={24} fill={MK.blue} stroke={MK.paper} strokeWidth={8} strokeLinejoin="round" paintOrder="stroke">
            sekarang, per 29 Nov 2026
          </text>
        </g>
      )}
      <text x={90} y={1392} fontFamily={fonts.body} fontWeight={500} fontSize={24} fill={MK.ink} fillOpacity={0.6}>
        Data: Bitstamp (2013–15), Yahoo Finance (2017–26), harga harian
      </text>
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Pages 2–3: hand-drawn bar charts with a record line and the "now" bar running past it

type Row = {label: string; value: number; at: number};
const Bars = ({f, title, rows, max, record, now, nowAt, nowEnd}: {f: number; title: string; rows: Row[]; max: number; record: number; now: number; nowAt: number; nowEnd: number}) => {
  const x0 = 250;
  const x1 = 860;
  const X = (v: number) => x0 + (v / max) * (x1 - x0);
  const rowY = (i: number) => 760 + i * 150;
  const nowT = ramp(f, nowAt, nowEnd, ease.inOut);
  const nowV = mix(0, now, nowT);
  const bar = (i: number, v: number, t: number, color: string, seed: number) => {
    const y = rowY(i);
    const xe = mix(x0, X(v), t);
    if (t <= 0.001) return null;
    return (
      <g>
        <Highlighter x0={x0} x1={xe} y0={y - 34} y1={y + 34} t={1} seed={seed} color={color} o={1.3} />
        <Mk d={roughLine([x0, y - 36], [xe, y - 36], seed, 1.2, 5)} t={1} color={MK.ink} w={4} />
        <Mk d={roughLine([x0, y + 36], [xe, y + 36], seed + 9, 1.2, 5)} t={1} color={MK.ink} w={4} />
        <Mk d={roughLine([xe, y - 36], [xe, y + 36], seed + 17, 1, 2)} t={1} color={MK.ink} w={4} />
      </g>
    );
  };
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <text x={90} y={664} fontFamily={fonts.heading} fontWeight={800} fontSize={44} fill={MK.ink}>
        {title}
      </text>
      <Mk d={roughLine([x0, 700], [x0, rowY(rows.length) + 60], 7, 1.2, 6)} t={1} color={MK.ink} w={4} />
      {rows.map((r, i) => (
        <g key={r.label}>
          <text x={x0 - 18} y={rowY(i) + 12} textAnchor="end" fontFamily={fonts.heading} fontWeight={800} fontSize={34} fill={MK.grey}>
            {r.label}
          </text>
          {bar(i, r.value, ramp(f, r.at, r.at + 10, ease.inOut), '#CBD5E1', 11 + i * 7)}
          <Note x={X(r.value) + 14} y={rowY(i) + 14} f={f} at={r.at + 8} size={40} rot={-2} color={MK.ink}>
            {fmt(r.value)}
          </Note>
        </g>
      ))}
      <text x={x0 - 18} y={rowY(rows.length) + 12} textAnchor="end" fontFamily={fonts.heading} fontWeight={800} fontSize={34} fill={MK.blue}>
        SEKARANG
      </text>
      {bar(rows.length, nowV, nowT > 0 ? 1 : 0, '#9CC8FF', 91)}
      {nowT > 0.001 && (
        <text x={Math.max(x0 + 150, X(nowV))} y={rowY(rows.length) - 48} textAnchor="end" fontFamily={fonts.heading} fontWeight={800} fontSize={58} fill={MK.blue} stroke={MK.paper} strokeWidth={16} strokeLinejoin="round" paintOrder="stroke" transform={`rotate(-2 ${X(nowV)} ${rowY(rows.length)})`}>
          {fmt(nowV)}
        </text>
      )}
      <Mk d={roughLine([X(record), 700], [X(record), rowY(rows.length) + 60], 51, 1.2, 8)} t={draw(f, rows.at(-1)!.at + 4, 12)} color={MK.red} w={6} dash="14 12" span={[X(record) - 4, X(record) + 4]} />
      <Note x={X(record) - 10} y={698} f={f} at={rows.at(-1)!.at + 6} size={34} rot={-4} color={MK.red} anchor="end">
        REKOR
      </Note>
      <text x={90} y={1392} fontFamily={fonts.body} fontWeight={500} fontSize={24} fill={MK.ink} fillOpacity={0.6}>
        Hari, dihitung dari harga harian tertinggi/terendah · sekarang per 29 Nov 2026
      </text>
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Page 4: the Fear & Greed gauge and a tally of extreme-fear days

const Gauge = ({f}: {f: number}) => {
  const cx = 540;
  const cy = 930;
  const R = 300;
  const ang = (v: number) => Math.PI * (1 - v / 100);
  const pt = (v: number, r: number): P => [cx + Math.cos(ang(v)) * r, cy - Math.sin(ang(v)) * r];
  const zones: Array<[number, number, string]> = [
    [0, 25, MK.red],
    [25, 45, '#F59E0B'],
    [45, 55, '#CBD5E1'],
    [55, 75, '#86EFAC'],
    [75, 100, MK.green],
  ];
  const arc = (a: number, b: number, r: number) => smooth(Array.from({length: 9}, (_, k) => pt(a + ((b - a) * k) / 8, r)));
  const v = mix(50, 11, ramp(f, T.greed, T.sepuluhan + 6, ease.inOut));
  const tallies = 17;
  const tallyT = (i: number) => draw(f, T.tujuhBelas + i * 1.2, 3);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <text x={540} y={560} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={52} fill={MK.ink}>
        Fear & Greed Index
      </text>
      {zones.map(([a, b, c], i) => (
        <Mk key={i} d={arc(a + 0.8, b - 0.8, R)} t={draw(f, T.fear + i * 3, 10)} color={c} w={44} />
      ))}
      <text x={cx - R} y={cy + 62} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={28} fill={MK.red}>
        TAKUT
      </text>
      <text x={cx + R} y={cy + 62} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={28} fill={MK.greenInk}>
        SERAKAH
      </text>
      <Mk d={roughLine([cx, cy], pt(v, R - 50), 61, 0.6, 2)} t={draw(f, T.fear + 6, 8)} color={MK.ink} w={12} />
      <circle cx={cx} cy={cy} r={22} fill={MK.ink} />
      <text x={cx} y={cy + 110} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={110} fill={MK.red} opacity={ramp(f, T.greed, T.greed + 8)}>
        {Math.round(v)}
      </text>
      <Note x={cx} y={cy + 160} f={f} at={T.sepuluhan + 4} size={34} rot={-2} color={MK.red} anchor="middle">
        KETAKUTAN EKSTREM
      </Note>
      {/* tally: 17 days */}
      <g transform="translate(250 1180)">
        {Array.from({length: tallies}, (_, i) => {
          const g = Math.floor(i / 5);
          const k = i % 5;
          const gx = g * 130;
          const d = k < 4 ? roughLine([gx + k * 22, 0], [gx + k * 22 + 3, 70], 100 + i, 1.5, 2) : roughLine([gx - 12, 56], [gx + 80, 12], 100 + i, 1.5, 2);
          return <Mk key={i} d={d} t={tallyT(i)} color={MK.ink} w={7} />;
        })}
      </g>
      <Note x={860} y={1240} f={f} at={T.ekstrem} size={46} rot={-4} color={MK.red} anchor="middle">
        17 HARI
      </Note>
      <text x={90} y={1392} fontFamily={fonts.body} fontWeight={500} fontSize={24} fill={MK.ink} fillOpacity={0.6}>
        Data: alternative.me, 13–29 Nov 2026 di bawah 25
      </text>
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Page 5: the real weekly chart, the two lows four years apart, and the two possible paths

type Wk = {d: string; c: number; l: number};
const WEEKLY = data.weekly as Wk[];
const yr = (d: string) => {
  const t = new Date(d + 'T00:00:00Z');
  return t.getUTCFullYear() + (t.getUTCMonth() + t.getUTCDate() / 31) / 12;
};
const CX = (d: string | number) => 110 + (((typeof d === 'number' ? d : yr(d)) - 2021.4) / (2027.6 - 2021.4)) * 820;
const CY = (p: number) => 1300 - ((Math.log10(p) - Math.log10(12000)) / (Math.log10(150000) - Math.log10(12000))) * 600;

const Weekly = ({f}: {f: number}) => {
  const line = smooth(WEEKLY.map((w) => [CX(w.d), CY(w.c)] as P));
  const low22 = WEEKLY.find((w) => w.d === '2022-11-21')!;
  const low26 = WEEKLY.find((w) => w.d === '2026-11-21')!;
  const last = WEEKLY.at(-1)!;
  const a: P = [CX(low22.d), CY(low22.l)];
  const b: P = [CX(low26.d), CY(low26.l)];
  const end: P = [CX(last.d), CY(last.c)];
  const pathA = smooth([end, [CX(2027.1), CY(72000)], [CX(2027.55), CY(95000)]]);
  const pathB = smooth([end, [CX(2027.1), CY(50000)], [CX(2027.55), CY(41000)]]);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {[20000, 50000, 100000].map((p) => (
        <g key={p}>
          <line x1={110} x2={930} y1={CY(p)} y2={CY(p)} stroke={MK.ink} strokeOpacity={0.12} strokeWidth={2} />
          <text x={940} y={CY(p) + 8} fontFamily={fonts.body} fontWeight={600} fontSize={22} fill={MK.ink} fillOpacity={0.5}>
            ${p / 1000}rb
          </text>
        </g>
      ))}
      <Mk d={line} t={draw(f, T.twist - 4, 22)} color={MK.ink} w={5} />
      <Mk d={handCircle(a, 38, 38, 21)} t={draw(f, T.terendah, 10)} color={MK.red} w={7} />
      <Mk d={handCircle(b, 38, 38, 23)} t={draw(f, T.lima1, 10)} color={MK.red} w={7} />
      <Note x={a[0] + 48} y={a[1] + 30} f={f} at={T.terendah + 4} size={30} rot={-2} color={MK.ink}>
        21 Nov 2022 · $15,6rb
      </Note>
      <Note x={b[0] - 10} y={b[1] + 82} f={f} at={T.november} size={30} rot={-2} color={MK.ink} anchor="middle">
        21 Nov 2026 · $55rb
      </Note>
      {/* a measuring line under the chart: four years to the day */}
      <Mk d={roughLine([a[0], a[1] + 44], [a[0], 1342], 31, 1, 2)} t={draw(f, T.tepat, 6)} color={MK.blue} w={5} />
      <Mk d={roughLine([b[0], b[1] + 44], [b[0], 1342], 33, 1, 4)} t={draw(f, T.tepat, 8)} color={MK.blue} w={5} />
      <Mk d={roughLine([a[0], 1330], [b[0], 1330], 35, 1.2, 8)} t={draw(f, T.tepat + 4, 14)} color={MK.blue} w={8} />
      <Mk d={smooth([[a[0] + 22, 1316], [a[0], 1330], [a[0] + 22, 1344]])} t={draw(f, T.tepat + 4, 4)} color={MK.blue} w={8} />
      <Mk d={smooth([[b[0] - 22, 1316], [b[0], 1330], [b[0] - 22, 1344]])} t={draw(f, T.tepat + 16, 4)} color={MK.blue} w={8} />
      <Note x={(a[0] + b[0]) / 2} y={1384} f={f} at={T.tahun} size={42} rot={-2} color={MK.blue} anchor="middle">
        TEPAT 4 TAHUN · 1.461 HARI
      </Note>
      {/* payoff: two possible paths from today */}
      <Mk d={pathA} t={draw(f, T.dasarnya, 14)} color={MK.greenInk} w={7} dash="16 12" span={[end[0], CX(2027.55)]} />
      <Mk d={pathB} t={draw(f, T.mecahin, 14)} color={MK.red} w={7} dash="16 12" span={[end[0], CX(2027.55)]} />
      <Note x={CX(2027.55) + 4} y={CY(95000) - 18} f={f} at={T.dasarnya + 8} size={40} rot={-3} color={MK.greenInk} anchor="end">
        A
      </Note>
      <Note x={CX(2027.55) + 4} y={CY(41000) + 50} f={f} at={T.mecahin + 8} size={40} rot={-3} color={MK.red} anchor="end">
        B
      </Note>
      <Note x={CX(2027.55)} y={CY(150000) + 30} f={f} at={T.dasarnya} size={26} rot={0} color={MK.grey} anchor="end" weight={700}>
        ILUSTRASI
      </Note>
      <text x={90} y={650} fontFamily={fonts.body} fontWeight={500} fontSize={22} fill={MK.ink} fillOpacity={0.6 * (1 - ramp(f, T.telat - 8, T.telat))}>
        Data: Yahoo Finance BTC-USD mingguan; titik terendah dari harga harian
      </text>
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Headline zone

const HookHeadline = ({f}: {f: number}) => {
  const out = ramp(f, T.jam0 - 6, T.jam0 + 2, ease.in);
  if (out >= 1) return null;
  const rise = ramp(f, 0, 8);
  const now = ramp(f, T.sekarang0 - 2, T.sekarang0 + 8);
  const n = Math.round(mix(400, 419, ramp(f, T.udah0, T.belas + 6, ease.inOut)));
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 280, opacity: 1 - out, transform: `translateY(${(1 - rise) * 24 - out * 60}px)`, fontFamily: fonts.heading, fontWeight: 800, color: MK.ink, letterSpacing: '-0.025em'}}>
      <div style={{fontSize: 62, lineHeight: 1.05}}>BEAR MARKET BITCOIN</div>
      <div style={{fontSize: 96, lineHeight: 1.05}}>
        REKOR:{' '}
        <span style={{position: 'relative', display: 'inline-block'}}>
          <span style={{position: 'absolute', left: -8, right: -8, top: '18%', bottom: '4%', background: MK.yellow, opacity: 0.8, transform: 'rotate(-1.5deg)', borderRadius: 6}} />
          <span style={{position: 'relative'}}>410 HARI</span>
        </span>
      </div>
      {now > 0.01 && (
        <div style={{fontSize: 76, color: MK.red, marginTop: 6, opacity: now, transform: `rotate(-3deg) scale(${0.6 + 0.4 * now + Math.sin(now * Math.PI) * 0.12})`, transformOrigin: 'left center'}}>
          SEKARANG: {now >= 1 && f >= T.udah0 ? n : '?'}
        </div>
      )}
    </div>
  );
};

const ClockCard = ({f}: {f: number}) => (
  <Card f={f} at={T.jam0 - 2} out={T.fear - 4}>
    <div style={{fontSize: 40, letterSpacing: '0.02em', color: MK.blue}}>3 JAM SIKLUS, SEMUA LEWAT REKOR?</div>
    <Item f={f} at={T.jam0} tick={T.lewat0} text="Puncak ke dasar: 419 / 410" mark="check" color={MK.red} />
    <Item f={f} at={T.jam0 + 4} tick={T.d953 + 24} text="Halving ke dasar: 953 / 924" mark="check" color={MK.red} />
    <Item f={f} at={T.jam0 + 8} tick={T.d1469 + 30} text="Dasar ke dasar: 1.469 / 1.437" mark="check" color={MK.red} />
  </Card>
);

const TwoWays = ({f}: {f: number}) => (
  <Card f={f} at={T.payoff - 2} out={T.telat - 6}>
    <div style={{fontSize: 40, letterSpacing: '0.02em', color: MK.blue}}>CUMA 2 KEMUNGKINAN:</div>
    <Item f={f} at={T.payoff + 4} tick={T.dasarnya + 4} text={<span><span style={{color: MK.greenInk}}>A.</span> Dasarnya udah lewat di $55rb</span>} color={MK.greenInk} />
    <Item f={f} at={T.payoff + 10} tick={T.mecahin + 4} text={<span><span style={{color: MK.red}}>B.</span> Siklus ini mecahin semua rekor</span>} color={MK.red} />
  </Card>
);

const Thesis = ({f}: {f: number}) => {
  const a = ramp(f, T.telat - 4, T.telat + 6);
  if (a <= 0.01) return null;
  const p = ramp(f, T.pola - 2, T.pola + 6);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 290, fontFamily: fonts.heading, fontWeight: 800, color: MK.ink, letterSpacing: '-0.025em', opacity: a, transform: `translateY(${(1 - a) * 24}px)`}}>
      <div style={{fontSize: 60, lineHeight: 1.05}}>Tiga jam ini bilang:</div>
      <div style={{fontSize: 96, lineHeight: 1.05}}>
        kita udah{' '}
        <span style={{position: 'relative', display: 'inline-block'}}>
          <span style={{position: 'absolute', left: -8, right: -8, top: '18%', bottom: '4%', background: MK.yellow, opacity: 0.8, transform: 'rotate(-1.5deg)', borderRadius: 6}} />
          <span style={{position: 'relative', color: MK.red}}>TELAT</span>
        </span>
      </div>
      <div style={{fontSize: 40, color: MK.grey, marginTop: 10, opacity: p}}>Pola, bukan jaminan.</div>
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------

const PAGES = [0, T.halving, T.bottoms, T.fear, T.twist];
const pageDrift = (f: number, i: number) => {
  const start = PAGES[i];
  const end = PAGES[i + 1] ?? T.end + 60;
  return Math.min(1, Math.max(0, (f - start) / (end - start)));
};
const Page = ({i, px, f, children}: {i: number; px: number; f: number; children: ReactNode}) => {
  const x = i * 1080 + px;
  if (x < -1100 || x > 1100) return null;
  const u = pageDrift(f, i);
  // the last page holds twist and payoff: a second move from the payoff on, toward the two paths
  const u2 = i === PAGES.length - 1 ? Math.min(1, Math.max(0, (f - T.payoff) / (T.end + 60 - T.payoff))) : 0;
  const u1 = i === PAGES.length - 1 ? Math.min(1, Math.max(0, (f - PAGES[i]) / (T.payoff - PAGES[i]))) : u;
  // a steady camera move on every page: a push-in and a lift, so the sheet never parks
  return <AbsoluteFill style={{transform: `translateX(${x - 50 * u2}px) translateY(${-40 * u1 - 20 * u2}px) scale(${1 + 0.05 * u1 + 0.06 * u2})`, transformOrigin: '50% 58%'}}>{children}</AbsoluteFill>;
};

export const Film = ({frame, cover = false}: {frame?: number; cover?: boolean}) => {
  const now = useCurrentFrame();
  const f = frame ?? now;
  // the sheet slides one page to the left on each scene's first word
  const page = PAGES.reduce((acc, at, i) => (i === 0 ? 0 : acc + ramp(f, at - 6, at + 8, ease.inOut)), 0);
  const px = -1080 * page;
  return (
    <AbsoluteFill style={{background: MK.paper}}>
      <Paper ox={px} oy={-40 * pageDrift(f, Math.min(PAGES.length - 1, Math.round(page)))} />
      <AbsoluteFill style={{transform: cover ? 'translateY(100px)' : undefined}}>
      <Page i={0} px={px} f={f}>
        <Overlay f={f} />
      </Page>
      <Page i={1} px={px} f={f}>
        <Bars f={f} title="Halving ke dasar (hari)" rows={[{label: '2015', value: 777, at: T.halving + 2}, {label: '2018', value: 889, at: T.halving + 8}, {label: '2022', value: 924, at: T.d924 - 4}]} max={1000} record={924} now={953} nowAt={T.sekarang1} nowEnd={T.d953 + 24} />
      </Page>
      <Page i={2} px={px} f={f}>
        <Bars f={f} title="Dasar ke dasar (hari)" rows={[{label: '2015–18', value: 1431, at: T.bottoms + 2}, {label: '2018–22', value: 1437, at: T.d1437 - 4}]} max={1500} record={1437} now={1469} nowAt={T.sekarang2} nowEnd={T.d1469 + 30} />
      </Page>
      <Page i={3} px={px} f={f}>
        <Gauge f={f} />
      </Page>
      <Page i={4} px={px} f={f}>
        <Weekly f={f} />
      </Page>
      <HookHeadline f={f} />
      <ClockCard f={f} />
      <TwoWays f={f} />
      <Thesis f={f} />
      </AbsoluteFill>
      {cover ? (
        <div style={{position: 'absolute', left: 90, top: 262, padding: '12px 16px', borderRadius: 12, background: 'rgba(5,11,24,0.92)', lineHeight: 0}}>
          <BrandLogo width={190} style={{opacity: 1}} />
        </div>
      ) : (
        <SeriesTag f={f} at={T.rehook}>
          JAM <span style={{color: MK.yellow}}>SIKLUS</span>
        </SeriesTag>
      )}
      {!cover && <CaptionBox f={f} captions={cap} />}
    </AbsoluteFill>
  );
};

