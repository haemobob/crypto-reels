/**
 * rekap-2026: "Rapor investasi 2026". Opens on the motion graphics (17 Dec 2026 rule): a report card on a navy desk,
 * four rows (Bitcoin, IHSG, Emas, S&P 500) whose lines start drawing from 1 Jan on frame 0, an empty "Nilai" column.
 *
 * The card is the overview. For each asset its little lane grows into a full chart (the object becomes the world):
 * real daily closes as % from the last 2025 close, the line drawing to its dated incident, the chart's own viewport
 * cutting in on the words. Bitcoin pushes to IHSG, which shrinks back into its row for the re-hook; Emas pushes to
 * S&P 500, which shrinks back as the deposito row joins and the card re-sorts. The rupiah chapter whips to a kurs ruler
 * (JISDOR: 16.782 → record 18.448 → 18.423) and back; a "+kurs" chip lifts each dollar grade into rupiah. The payoff
 * holds on the re-graded card.
 *
 * Seams (5 kinds): lane → chart (grow) and back (shrink), chart → chart (push), whips to and from the kurs ruler, hard
 * cuts on words (camera and chart viewport); the kurs chip carries across.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {camAt, type CK, World} from '../penguin-pertama/cam';
import data from './data.json';
import {T} from './timeline';

const clampX = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.out) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clampX, easing: e}));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const hit = (f: number, at: number, d: number) => (f >= at && f < at + d ? 1 - (f - at) / d : 0);
const shadow = '0 2px 14px rgba(5,11,24,0.6)';

// ---------------------------------------------------------------------------------------------------------------
// Data

type Key = 'BTC' | 'IHSG' | 'GOLD' | 'SPX' | 'DEPO';
type Asset = Exclude<Key, 'DEPO'>;
const KEYS_ALL: Key[] = ['BTC', 'IHSG', 'GOLD', 'SPX', 'DEPO'];
const NAME: Record<Key, string> = {BTC: 'Bitcoin', IHSG: 'IHSG', GOLD: 'Emas', SPX: 'S&P 500', DEPO: 'Deposito'};
const END_DAY = data.endDay as number;
type Pt = number[]; // [day, close %, high %, low %]
const S = data.series as Record<Asset, {base: number; pts: Pt[]}>;
// Deposito at the LPS guarantee rate in force each day, simple interest, after the 20% tax (evidence/scoreboard.py).
const DEPO_PTS: Pt[] = (() => {
  let g = 0;
  return Array.from({length: END_DAY + 1}, (_, d) => {
    if (d > 0) g += (d <= 181 ? 3.5 : d <= 334 ? 3.75 : 4.25) / 365;
    return [d, +(g * 0.8).toFixed(3), 0, 0];
  });
})();
const PTS = {BTC: S.BTC.pts, IHSG: S.IHSG.pts, GOLD: S.GOLD.pts, SPX: S.SPX.pts, DEPO: DEPO_PTS} as Record<Key, Pt[]>;
const valAt = (k: Key, d: number) => {
  const p = PTS[k];
  let i = 0;
  while (i + 1 < p.length && p[i + 1][0] <= d) i++;
  const a = p[i];
  const b = p[i + 1];
  if (!b || d <= a[0]) return a[1];
  return mix(a[1], b[1], (d - a[0]) / (b[0] - a[0]));
};

/** How far each line has drawn (in days), keyed to the words. */
const sched = (keys: Array<[number, number]>) => (f: number) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i + 1 < keys.length; i++) {
    const [fa, da] = keys[i];
    const [fb, db] = keys[i + 1];
    if (f < fb) return mix(da, db, ease.inOut(Math.max(0, Math.min(1, (f - fa) / (fb - fa)))));
  }
  return keys[keys.length - 1][1];
};
const HOOK_DAY = 27; // the hook draws January up to the day before gold's record
const DRAW: Record<Key, (f: number) => number> = {
  BTC: sched([[6, 0], [T.bukan, HOOK_DAY], [T.sembilan + 8, HOOK_DAY], [T.lima0, 35], [T.jatuh, 35], [T.jatuh + 7, 36], [T.sehari0 + 8, 36], [T.minus0 - 3, END_DAY]]),
  IHSG: sched([[6, 0], [T.bukan, HOOK_DAY], [T.ihsg + 8, HOOK_DAY], [T.enam0 - 2, 286], [T.anjlok0, 288], [T.anjlok0 + 7, 289], [T.nilai1, 289], [T.minus1 - 3, END_DAY]]),
  GOLD: sched([[6, 0], [T.bukan, HOOK_DAY], [T.gold + 10, HOOK_DAY], [T.rekor, 29], [T.anjlok1, 29], [T.anjlok1 + 7, 30], [T.nilai2, 30], [T.minus2 - 3, END_DAY]]),
  SPX: sched([[6, 0], [T.bukan, HOOK_DAY], [T.spx + 10, HOOK_DAY], [T.plus0 - 4, END_DAY]]),
  DEPO: sched([[T.depo + 4, 0], [T.plus1 - 2, END_DAY]]),
};
/** Grades: [frame, from, to], rolling over 14 frames. The dollar grades are lifted into rupiah in the twist (scoreboard.json). */
const GRADES: Record<Key, Array<[number, number, number]>> = {
  BTC: [[T.minus0, 0, -47.81], [T.minus4, -47.81, -42.7]],
  IHSG: [[T.minus1, 0, -39.96]],
  GOLD: [[T.minus2, 0, -16.21], [T.minus3, -16.21, -8.03]],
  SPX: [[T.plus0, 0, 6.66], [T.plus2, 6.66, 17.07]],
  DEPO: [[T.plus1, 0, 2.82]],
};
const gradeAt = (k: Key, f: number): number | null => {
  let v: number | null = null;
  for (const [at, a, b] of GRADES[k]) if (f >= at) v = mix(a, b, ease.out(Math.min(1, (f - at) / 14)));
  return v;
};
const fmt = (v: number) => `${v < -0.5 ? '−' : v > 0.5 ? '+' : ''}${Math.abs(Math.round(v))}%`;
const toneOf = (v: number) => (v >= 0 ? colors.positive : colors.negative);

// ---------------------------------------------------------------------------------------------------------------
// The card (world units)

const CX0 = 40;
const CX1 = 1040;
const CY0 = 600;
const ROW0 = 750;
const RH = 180;
const LX0 = 280;
const LX1 = 830;
const NX = 940;
const L_TOP = 32;
const L_BOT = -58;
const top0 = (slot: number) => ROW0 + slot * RH;
const laneY = (top: number, v: number) => top + 14 + ((L_TOP - v) / (L_TOP - L_BOT)) * 152;
const dayX = (d: number) => LX0 + (d / 365) * (LX1 - LX0);

/** Row order: the card re-sorts by grade when the deposito "beats three". */
const SLOT0: Record<Key, number> = {BTC: 0, IHSG: 1, GOLD: 2, SPX: 3, DEPO: 4};
const SLOT1: Record<Key, number> = {SPX: 0, DEPO: 1, GOLD: 2, IHSG: 3, BTC: 4};
const SORT = [T.ngalahin, T.ngalahin + 22] as const;
const slotAt = (k: Key, f: number) => mix(SLOT0[k], SLOT1[k], ramp(f, SORT[0], SORT[1], ease.inOut));
/** In the twist, the row being re-graded stays bright and the others step back. */
const TWIST_ROWS: Array<[Key, number]> = [['SPX', T.plus2], ['GOLD', T.minus3], ['BTC', T.minus4]];
const twistDim = (k: Key, f: number) => {
  let d = 0;
  TWIST_ROWS.forEach(([key, at], i) => {
    const end = i + 1 < TWIST_ROWS.length ? TWIST_ROWS[i + 1][1] - 4 : T.payoff;
    if (key !== k) d = Math.max(d, ramp(f, at - 6, at + 2) * (1 - ramp(f, end, end + 8)));
  });
  return 1 - 0.6 * d;
};
const headPass = (k: Key, d: number) => {
  for (let f = 0; f < T.end; f++) if (DRAW[k](f) >= d) return f;
  return T.end;
};

const lanePath = (k: Key, top: number, upTo: number) => {
  const out: string[] = [];
  for (const q of PTS[k]) {
    if (q[0] > upTo) break;
    out.push(`${out.length ? 'L' : 'M'} ${dayX(q[0]).toFixed(1)} ${laneY(top, q[1]).toFixed(1)}`);
  }
  if (upTo > 0) out.push(`L ${dayX(upTo).toFixed(1)} ${laneY(top, valAt(k, upTo)).toFixed(1)}`);
  return out.join(' ');
};

const Row = ({k, f, z}: {k: Key; f: number; z: number}) => {
  const top = top0(slotAt(k, f));
  const appear = k === 'DEPO' ? ramp(f, T.depo + 2, T.depo + 16) : 1;
  if (appear <= 0) return null;
  const upTo = DRAW[k](f);
  const zero = laneY(top, 0);
  const headX = dayX(upTo);
  const headY = laneY(top, valAt(k, upTo));
  const path = lanePath(k, top, upTo);
  const g = gradeAt(k, f);
  const qIn = ramp(f, T.satu0 + 3 * SLOT0[k], T.satu0 + 3 * SLOT0[k] + 8);
  const stampGold = k === 'GOLD' && g === null ? ramp(f, T.bukan, T.bukan + 8) : 0;
  const gradeHit = Math.max(...GRADES[k].map(([at]) => hit(f, at, 12)));
  const usd = k === 'BTC' || k === 'GOLD' || k === 'SPX';
  const unitIn = ramp(f, T.belum, T.belum + 10);
  const liftAt = GRADES[k][1]?.[0];
  const lifted = usd && liftAt !== undefined && f >= liftAt ? 1 : 0;
  const amanIn = k === 'GOLD' ? ramp(f, T.aman, T.aman + 8) * (1 - ramp(f, T.minus2, T.minus2 + 10)) : 0;
  // "Empat aset": the four labels light up in turn; "bukan emas": the Emas row shakes
  const sweep = k === 'DEPO' ? 0 : hit(f, T.empat0 + 4 * SLOT0[k], 12);
  const shake = k === 'GOLD' ? hit(f, T.bukan, 12) * 7 * Math.sin(f * 2.4) : 0;
  const goldRing = k === 'GOLD' ? ramp(f, T.emas1, T.emas1 + 8) * (1 - ramp(f, T.gold - 4, T.gold + 4)) : 0;
  const dim = twistDim(k, f);
  return (
    <g opacity={appear * dim} transform={`translate(${shake} ${(1 - appear) * 60})`}>
      {sweep > 0 && <rect x={CX0 + 10} y={top + 8} width={230} height={RH - 16} rx={14} fill={colors.blue} opacity={0.45 * sweep} />}
      {goldRing > 0 && <rect x={CX0 + 8} y={top + 4} width={CX1 - CX0 - 16} height={RH - 8} rx={16} fill="none" stroke={colors.light} strokeWidth={4} opacity={goldRing} />}
      <line x1={CX0 + 20} x2={CX1 - 20} y1={top + RH} y2={top + RH} stroke={colors.light} strokeOpacity={0.12} strokeWidth={2} />
      <text x={64} y={top + (k === 'DEPO' ? 84 : 104 - 20 * amanIn)} fontFamily={fonts.heading} fontWeight={700} fontSize={46} fill={colors.text}>
        {NAME[k]}
      </text>
      {k === 'DEPO' && (
        <text x={64} y={top + 118} fontFamily={fonts.body} fontWeight={500} fontSize={27} fill={colors.muted}>
          <tspan>bunga LPS,</tspan>
          <tspan x={64} dy={30}>
            setelah pajak
          </tspan>
        </text>
      )}
      {amanIn > 0 && (
        <g opacity={amanIn} transform={`translate(64 ${top + 118}) scale(${mix(1.4, 1, amanIn)})`}>
          <rect x={0} y={0} width={136} height={44} rx={22} fill={colors.blue} />
          <text x={68} y={31} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={29} fill={colors.text}>
            aman?
          </text>
        </g>
      )}
      {/* lane */}
      <rect x={LX0} y={top + 12} width={LX1 - LX0} height={156} rx={10} fill={colors.text} fillOpacity={0.03} />
      <line x1={LX0} x2={LX1} y1={zero} y2={zero} stroke={colors.muted} strokeOpacity={0.45} strokeWidth={1.5} strokeDasharray="6 6" vectorEffect="non-scaling-stroke" />
      {upTo > 0.3 && (
        <>
          <clipPath id={`up-${k}`}>
            <rect x={LX0 - 10} y={top - 300} width={700} height={zero - top + 300} />
          </clipPath>
          <clipPath id={`dn-${k}`}>
            <rect x={LX0 - 10} y={zero} width={700} height={500} />
          </clipPath>
          <path d={`${path} L ${headX} ${zero} L ${dayX(0)} ${zero} Z`} fill={colors.positive} fillOpacity={0.22} clipPath={`url(#up-${k})`} />
          <path d={`${path} L ${headX} ${zero} L ${dayX(0)} ${zero} Z`} fill={colors.negative} fillOpacity={0.2} clipPath={`url(#dn-${k})`} />
          <path d={path} fill="none" stroke={colors.light} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <circle cx={headX} cy={headY} r={7 / z} fill={colors.text} />
        </>
      )}
      {/* Nilai cell */}
      <rect x={862} y={top + 18} width={156} height={144} rx={16} fill={colors.bg} fillOpacity={0.6} stroke={colors.light} strokeOpacity={0.2} strokeWidth={2} />
      {g === null ? (
        <g opacity={qIn} transform={`translate(${NX} ${top + 116}) scale(${mix(1.5, 1, qIn)})`}>
          <text textAnchor="middle" fontFamily={fonts.mono} fontWeight={700} fontSize={72} fill={colors.muted}>
            ?
          </text>
          {stampGold > 0 && (
            <g opacity={stampGold} transform={`scale(${mix(1.7, 1, stampGold)})`}>
              <circle cx={0} cy={-24} r={46} fill="none" stroke={colors.negative} strokeWidth={7} />
              <line x1={-33} y1={9} x2={33} y2={-57} stroke={colors.negative} strokeWidth={7} strokeLinecap="round" />
            </g>
          )}
        </g>
      ) : (
        <text x={NX} y={top + (unitIn > 0 ? 100 : 114)} textAnchor="middle" fontFamily={fonts.mono} fontWeight={800} fontSize={58 * (1 + 0.2 * gradeHit)} fill={toneOf(g)}>
          {fmt(g)}
        </text>
      )}
      {g !== null && unitIn > 0 && (
        <g opacity={unitIn} transform={`translate(${NX} ${top + 137}) scale(${mix(1.4, 1, unitIn) * (1 + 0.3 * hit(f, liftAt ?? -99, 10))})`}>
          <rect x={-38} y={-20} width={76} height={40} rx={20} fill={usd && lifted < 0.5 ? colors.blue : 'none'} stroke={colors.light} strokeOpacity={usd && lifted < 0.5 ? 0 : 0.7} strokeWidth={2.5} />
          <text y={11} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={30} fill={colors.text}>
            {usd && lifted < 0.5 ? '$' : 'Rp'}
          </text>
        </g>
      )}
      {liftAt !== undefined && hit(f, liftAt, 14) > 0 && (
        <rect x={858} y={top + 14} width={164} height={152} rx={18} fill="none" stroke={colors.electric} strokeWidth={5} opacity={hit(f, liftAt, 14)} />
      )}
    </g>
  );
};

const Card = ({f}: {f: number}) => {
  const h = mix(150 + 4 * RH + 22, 150 + 5 * RH + 22, ramp(f, T.depo + 2, T.depo + 16));
  const rupiahHead = ramp(f, T.rupiah2, T.rupiah2 + 10);
  const tick = ramp(f, T.hitung, T.hitung + 8);
  const chipIn = ramp(f, T.twist + 2, T.twist + 14);
  return (
    <g>
      <rect x={CX0} y={CY0} width={CX1 - CX0} height={h} rx={30} fill={colors.bg2} stroke={colors.light} strokeOpacity={0.22} strokeWidth={2} />
      <text x={64} y={660} fontFamily={fonts.body} fontWeight={500} fontSize={28} fill={colors.muted}>
        Nama: <tspan fill={colors.text}>Investor Indonesia</tspan>
      </text>
      <text x={1016} y={660} textAnchor="end" fontFamily={fonts.body} fontWeight={500} fontSize={28} fill={colors.muted} opacity={1 - chipIn}>
        Tahun: <tspan fill={colors.text}>2026</tspan>
      </text>
      <text x={64} y={724} fontFamily={fonts.heading} fontWeight={600} fontSize={26} fill={colors.muted}>
        Aset
      </text>
      <text x={LX0} y={724} fontFamily={fonts.heading} fontWeight={600} fontSize={26} fill={colors.muted}>
        Jan
      </text>
      <text x={LX1} y={724} textAnchor="end" fontFamily={fonts.heading} fontWeight={600} fontSize={26} fill={colors.muted}>
        Des
      </text>
      <text x={NX} y={724} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={26} fill={rupiahHead > 0.5 ? colors.light : colors.muted}>
        {rupiahHead > 0.5 ? 'Nilai (Rp)' : 'Nilai'}
      </text>
      {tick > 0 && <path d={`M ${NX + 76} 712 l 10 10 l 20 -24`} fill="none" stroke={colors.positive} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={tick} />}
      <line x1={CX0 + 20} x2={CX1 - 20} y1={746} y2={746} stroke={colors.light} strokeOpacity={0.3} strokeWidth={2} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The kurs ruler (its own place, to the right of the card): 1 dolar = Rp…, JISDOR

const KX = 2700;
const kY = (k: number) => 1500 - (k - 16400) * 0.32;
const K0 = 16782;
const KREC = 18448;
const K1 = 18423;
const kursAt = (f: number) => mix(mix(K0, KREC, ramp(f, T.sempat1, T.sejarah + 4, ease.inOut)), K1, ramp(f, T.dolarNaik, T.dolarNaik + 14, ease.inOut));
const rp = (v: number) => `Rp${Math.round(v).toLocaleString('de-DE')}`;
/** The dollar's price in rupiah on a ruler: the $1 tag rises from the last 2025 fixing to the record, leaving a trail that becomes the +9,8%. */
const Kurs = ({f}: {f: number}) => {
  const k = kursAt(f);
  const y = kY(k);
  const rx = KX - 300;
  const bx = rx + 115;
  const left = interpolate(kY(K0) - y, [110, 150], [0, 1], clampX);
  const rec = ramp(f, T.terlemah + 4, T.terlemah + 14);
  const br = ramp(f, T.sepuluh1 - 4, T.sepuluh1 + 8);
  const date = kY(K0) - y < 110 ? '30 Des 2025' : f >= T.dolarNaik + 10 ? '18 Des 2026' : rec > 0 ? '17 Des 2026, rekor' : '';
  const dateC = date.includes('rekor') ? colors.negative : colors.muted;
  const trailTop = y + 44;
  return (
    <g>
      <line x1={rx} x2={rx} y1={kY(16400)} y2={kY(18600)} stroke={colors.light} strokeOpacity={0.5} strokeWidth={4} />
      {[16500, 17000, 17500, 18000, 18500].map((v) => (
        <g key={v}>
          <line x1={rx - 22} x2={rx} y1={kY(v)} y2={kY(v)} stroke={colors.light} strokeOpacity={0.5} strokeWidth={3} />
          <text x={rx - 34} y={kY(v) + 9} textAnchor="end" fontFamily={fonts.mono} fontWeight={600} fontSize={28} fill={colors.muted}>
            {v.toLocaleString('de-DE')}
          </text>
        </g>
      ))}
      <text x={rx - 30} y={kY(16400) + 62} fontFamily={fonts.body} fontWeight={500} fontSize={27} fill={colors.muted}>
        harga 1 dolar, kurs JISDOR Bank Indonesia
      </text>
      {/* the start: last fixing of 2025 */}
      <line x1={rx} x2={rx + 600} y1={kY(K0)} y2={kY(K0)} stroke={colors.muted} strokeOpacity={0.55} strokeWidth={2.5} strokeDasharray="10 8" />
      <text x={rx + 600} y={kY(K0) + 40} textAnchor="end" fontFamily={fonts.body} fontWeight={500} fontSize={28} fill={colors.muted} opacity={left}>
        awal tahun: {rp(K0)}
      </text>
      {/* the record line */}
      <line x1={rx} x2={rx + 600} y1={kY(KREC)} y2={kY(KREC)} stroke={colors.negative} strokeOpacity={0.8 * rec} strokeWidth={2.5} strokeDasharray="10 8" />
      {/* the trail: how far the dollar climbed */}
      {trailTop < kY(K0) && (
        <g>
          <circle cx={bx} cy={kY(K0)} r={8} fill={colors.electric} />
          <line x1={bx} x2={bx} y1={kY(K0)} y2={trailTop} stroke={colors.electric} strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
      {br > 0 && (
        <g opacity={br} transform={`translate(${bx + 40} ${(kY(K0) + kY(K1)) / 2 + 30}) scale(${mix(1.3, 1, br)})`}>
          <text fontFamily={fonts.mono} fontWeight={800} fontSize={84} fill={colors.electric}>
            +9,8%
          </text>
          <text y={46} fontFamily={fonts.heading} fontWeight={700} fontSize={36} fill={colors.text}>
            dolar naik
          </text>
        </g>
      )}
      <g transform={`translate(${rx} ${y})`}>
        <path d="M 6 0 L 34 -18 L 34 18 Z" fill={colors.text} />
        <rect x={40} y={-44} width={150} height={88} rx={12} fill={colors.blue} />
        <text x={115} y={15} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={46} fill={colors.text}>
          $1
        </text>
        <text x={214} y={23} fontFamily={fonts.mono} fontWeight={800} fontSize={68} fill={colors.text}>
          {rp(k)}
        </text>
        {date && (
          <text x={216} y={66} fontFamily={fonts.body} fontWeight={600} fontSize={30} fill={dateC}>
            {date}
          </text>
        )}
      </g>
    </g>
  );
};

/** "+kurs" chips: each lifts off the header chip and lands in the row being converted, as its grade rolls into rupiah. */
const Flights = ({f}: {f: number}) => (
  <g>
    {TWIST_ROWS.map(([k, at]) => {
      const t = ramp(f, at - 12, at, ease.inOut);
      const a = ramp(f, at - 14, at - 10) * (1 - ramp(f, at, at + 5));
      if (a <= 0) return null;
      const ty = top0(slotAt(k, f)) + 70;
      return (
        <g key={k} opacity={a} transform={`translate(${mix(901, NX, t)} ${mix(649, ty, t) - Math.sin(Math.PI * t) * 50}) scale(${mix(1, 0.85, t)})`}>
          <rect x={-80} y={-26} width={160} height={52} rx={26} fill={colors.blue} />
          <text y={10} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={30} fill={colors.text}>
            +kurs
          </text>
        </g>
      );
    })}
  </g>
);

/** The kurs chip in the card's header from the twist on: it carries the ruler's +9,8% across; its arrow flips on "balik arah". */
const KursChip = ({f}: {f: number}) => {
  const a = ramp(f, T.twist + 2, T.twist + 14);
  if (a <= 0) return null;
  const flip = ramp(f, T.balik, T.balik + 10, ease.inOut);
  return (
    <g transform={`translate(${mix(1700, 786, a)} 622)`}>
      <rect x={0} y={0} width={230} height={54} rx={27} fill={colors.blue} />
      <g transform={`translate(32 27) rotate(${180 * flip})`}>
        <path d="M 0 -14 L 11 2 L 4 2 L 4 14 L -4 14 L -4 2 L -11 2 Z" fill={colors.text} />
      </g>
      <text x={134} y={37} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={27} fill={colors.text}>
        {flip > 0.5 ? 'bisa balik' : 'kurs +9,8%'}
      </text>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Card camera (world)

const O4 = {x: 540, y: 911, z: 0.9};
const O4b = {x: 540, y: 889, z: 0.95};
const O5 = {x: 540, y: 959, z: 0.78};
const O5b = {x: 540, y: 975, z: 0.8};
const KEYS: CK[] = [
  // hook: the card; small punches on the words keep the card under the headline
  {f: 0, ...O4},
  {f: 54, x: 540, y: 906, z: 0.91},
  {f: 55, ...O4b, cut: true},
  {f: T.empat0 - 1, x: 540, y: 887, z: 0.955},
  {f: T.empat0, ...O4, cut: true},
  {f: T.bukan - 1, x: 540, y: 905, z: 0.912},
  {f: T.bukan, ...O4b, cut: true},
  {f: T.rehook - 1, x: 540, y: 880, z: 0.97},
  // re-hook: the card again
  {f: T.rehook, ...O4, cut: true},
  {f: T.emas1 - 1, x: 540, y: 906, z: 0.91},
  {f: T.emas1, ...O4b, cut: true},
  {f: T.depo - 1, x: 540, y: 884, z: 0.96},
  // deposito joins (wider), the card re-sorts
  {f: T.depo + 18, ...O5},
  {f: T.unfair - 1, x: 540, y: 962, z: 0.785},
  {f: T.unfair, ...O5b, cut: true},
  {f: T.lo0 - 1, x: 540, y: 972, z: 0.805},
  {f: T.lo0, x: 540, y: 963, z: 0.82, cut: true},
  {f: T.kurs - 1, x: 540, y: 962, z: 0.825},
  // whip to the kurs ruler; push in slowly as the dollar climbs; a wider cut when it lands
  {f: T.kurs + 7, x: KX - 40, y: 1060, z: 0.92, mb: 0.9},
  {f: T.dolarNaik - 1, x: KX - 40, y: 1032, z: 0.98},
  {f: T.dolarNaik, x: KX - 40, y: 1050, z: 0.93, cut: true},
  {f: T.twist - 1, x: KX - 40, y: 1040, z: 0.96},
  // whip back to the card; small punches on each re-graded row
  {f: T.twist + 7, ...O5, mb: 0.9},
  {f: T.plus2 - 1, x: 540, y: 962, z: 0.785},
  {f: T.plus2, ...O5b, cut: true},
  {f: T.emas2 - 1, x: 540, y: 972, z: 0.803},
  {f: T.emas2, ...O5, cut: true},
  {f: T.bitcoin2 - 1, x: 540, y: 962, z: 0.784},
  {f: T.bitcoin2, ...O5b, cut: true},
  {f: T.payoff - 1, x: 540, y: 972, z: 0.805},
  {f: T.payoff, ...O5, cut: true},
  {f: T.hitung - 1, x: 540, y: 962, z: 0.785},
  {f: T.hitung, ...O5b, cut: true},
  {f: T.end + 60, x: 540, y: 970, z: 0.81},
];
const toScreen = (f: number, wx: number, wy: number) => {
  const c = camAt(KEYS, f);
  return [540 + (wx - c.x) * c.z, 960 + (wy - c.y) * c.z, c.z] as const;
};

// ---------------------------------------------------------------------------------------------------------------
// The big chart (screen space): a lane grown to the visual band, with its own viewport keyed to the words

type R = {x0: number; y0: number; x1: number; y1: number};
type V = {d0: number; d1: number; vt: number; vb: number};
type VK = V & {f: number; cut?: boolean};
const BIG: R = {x0: 60, y0: 700, x1: 1020, y1: 1430};
const LANE_V: V = {d0: 0, d1: 365, vt: L_TOP, vb: L_BOT};
const lerpR = (a: R, b: R, t: number): R => ({x0: mix(a.x0, b.x0, t), y0: mix(a.y0, b.y0, t), x1: mix(a.x1, b.x1, t), y1: mix(a.y1, b.y1, t)});
const lerpV = (a: V, b: V, t: number): V => ({d0: mix(a.d0, b.d0, t), d1: mix(a.d1, b.d1, t), vt: mix(a.vt, b.vt, t), vb: mix(a.vb, b.vb, t)});
const vAt = (keys: VK[], f: number): V => {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].f <= f) i++;
  const a = keys[i];
  const b = keys[i + 1];
  if (!b || f <= a.f || b.cut) return a;
  return lerpV(a, b, ease.inOut(Math.min(1, (f - a.f) / (b.f - a.f))));
};
const laneRect = (k: Key, f: number): R => {
  const top = top0(slotAt(k, f));
  const [x0, y0] = toScreen(f, LX0, top + 12);
  const [x1, y1] = toScreen(f, LX1, top + 168);
  return {x0, y0, x1, y1};
};

/** A dive: how the chart enters (grow from its lane, or push up from below) and leaves (push up, or shrink into its lane). */
type Dive = {k: Asset; a: number; b: number; enter: 'grow' | 'push'; leave: 'push' | 'shrink'; v: VK[]};
const FULL: Record<Asset, V> = {
  BTC: {d0: 0, d1: 365, vt: 22, vb: -60},
  IHSG: {d0: 0, d1: 365, vt: 14, vb: -52},
  GOLD: {d0: 0, d1: 365, vt: 36, vb: -26},
  SPX: {d0: 0, d1: 365, vt: 20, vb: -12},
};
const DIVES: Dive[] = [
  {
    k: 'BTC', a: T.btc, b: T.ihsg, enter: 'grow', leave: 'push',
    v: [
      {f: T.btc, ...FULL.BTC},
      {f: T.januari0 - 1, ...FULL.BTC, vt: 21, vb: -58},
      {f: T.januari0, d0: 0, d1: 52, vt: 18, vb: -14, cut: true},
      {f: T.lima0 - 1, d0: 1, d1: 52, vt: 17.5, vb: -14},
      {f: T.lima0, d0: 8, d1: 58, vt: 16, vb: -46, cut: true},
      {f: T.sehari0 + 6, d0: 9, d1: 58, vt: 15.5, vb: -46},
      {f: T.minus0 - 4, ...FULL.BTC},
      {f: T.ihsg + 12, ...FULL.BTC, vt: 21, vb: -59},
    ],
  },
  {
    k: 'IHSG', a: T.ihsg, b: T.rehook, enter: 'push', leave: 'shrink',
    v: [
      {f: T.ihsg, ...FULL.IHSG},
      {f: T.enam0 - 1, ...FULL.IHSG, vt: 13, vb: -51},
      {f: T.enam0, d0: 236, d1: 318, vt: -14, vb: -50, cut: true},
      {f: T.terparah - 1, d0: 238, d1: 318, vt: -14.5, vb: -50},
      {f: T.terparah, d0: 210, d1: 340, vt: -6, vb: -60, cut: true},
      {f: T.nilai1, d0: 212, d1: 340, vt: -6.5, vb: -60},
      {f: T.minus1 - 4, ...FULL.IHSG},
      {f: T.rehook, ...FULL.IHSG, vt: 13, vb: -51},
    ],
  },
  {
    k: 'GOLD', a: T.gold, b: T.spx, enter: 'grow', leave: 'push',
    v: [
      {f: T.gold, d0: 0, d1: 70, vt: 36, vb: -6},
      {f: T.besoknya - 1, d0: 1, d1: 70, vt: 35.5, vb: -6},
      {f: T.besoknya, d0: 14, d1: 52, vt: 33, vb: 4, cut: true},
      {f: T.trump - 1, d0: 15, d1: 52, vt: 32.5, vb: 4},
      {f: T.trump, d0: 0, d1: 90, vt: 36, vb: -8, cut: true},
      {f: T.nilai2, d0: 1, d1: 90, vt: 35.5, vb: -8},
      {f: T.minus2 - 4, ...FULL.GOLD},
      {f: T.spx + 12, ...FULL.GOLD, vt: 35, vb: -25},
    ],
  },
  {
    k: 'SPX', a: T.spx, b: T.depo, enter: 'push', leave: 'shrink',
    v: [
      {f: T.spx, ...FULL.SPX},
      {f: T.sp - 1, ...FULL.SPX, vt: 19.5, vb: -11.5},
      {f: T.sp, d0: 150, d1: 365, vt: 19, vb: -6, cut: true},
      {f: T.plus0 + 8, d0: 152, d1: 365, vt: 18.5, vb: -6},
      {f: T.depo - 6, ...FULL.SPX},
    ],
  },
];
const MORPH = 12;
/** Where the chart is on screen and which viewport it shows, or null when it is not on screen. */
const diveState = (dv: Dive, f: number): {r: R; v: V; detail: number} | null => {
  if (f < dv.a || f >= dv.b + MORPH) return null;
  let r = BIG;
  let v = vAt(dv.v, f);
  let detail = 1;
  const tin = ramp(f, dv.a, dv.a + MORPH, ease.inOut);
  if (dv.enter === 'grow') {
    r = lerpR(laneRect(dv.k, f), BIG, tin);
    v = lerpV(LANE_V, v, tin);
  } else {
    r = {...BIG, y0: BIG.y0 + 860 * (1 - tin), y1: BIG.y1 + 860 * (1 - tin)};
  }
  detail = tin;
  if (f >= dv.b) {
    const tout = ramp(f, dv.b, dv.b + MORPH, ease.inOut);
    if (dv.leave === 'shrink') {
      r = lerpR(BIG, laneRect(dv.k, f), tout);
      v = lerpV(v, LANE_V, tout);
    } else {
      r = {...BIG, y0: BIG.y0 - 860 * tout, y1: BIG.y1 - 860 * tout};
    }
    detail = 1 - tout;
  }
  return {r, v, detail};
};
const diveCover = (f: number) => {
  // how much the card steps back (it dims while a chart fills the band)
  let c = 0;
  for (const dv of DIVES) {
    if (f < dv.a || f >= dv.b + MORPH) continue;
    const tin = dv.enter === 'grow' ? ramp(f, dv.a, dv.a + MORPH, ease.inOut) : 1;
    const tout = dv.leave === 'shrink' ? ramp(f, dv.b, dv.b + MORPH, ease.inOut) : 0;
    c = Math.max(c, tin * (1 - tout));
  }
  return c;
};

/** A dated incident on the chart. `dy` overrides the label offset; `off` is when the label clears (the dot stays) as the chart returns to the full year. */
type Pin = {k: Asset; d: number; t1: string; t2?: string; t3?: string; at: number; at3?: number; up: boolean; tone?: 'neg' | 'pos'; dy?: number; off?: number};
const PINS: Pin[] = [
  {k: 'BTC', d: 14, t1: '97 ribu dolar', t2: '14 Jan', at: T.sembilan, up: true},
  {k: 'BTC', d: 36, t1: '−14% sehari', t2: '5 Feb', at: T.empat1, up: false, tone: 'neg'},
  {k: 'IHSG', d: 28, t1: 'perdagangan dihentikan', t2: '28–29 Jan', at: headPass('IHSG', 28) + 2, up: true, dy: -80, off: T.minus1 - 8},
  {k: 'IHSG', d: 288, t1: 'usulan MSCI', t2: 'status pasar turun?', at: T.usulan, up: true, dy: -170, off: T.minus1 - 8},
  {k: 'IHSG', d: 289, t1: '−11,6% sehari', t2: '16 Okt', at: T.dua0, up: false, tone: 'neg', off: T.minus1 - 8},
  {k: 'GOLD', d: 29, t1: 'rekor 5.595 dolar', t2: '29 Jan', at: T.rekor, up: true, off: T.minus2 - 8},
  {k: 'GOLD', d: 30, t1: 'sekitar −10% sehari', t2: '30 Jan', t3: 'Trump umumkan calon ketua The Fed', at: T.sepuluh0, at3: T.trump, up: false, tone: 'neg', off: T.minus2 - 8},
  {k: 'SPX', d: 279, t1: 'rekor', t2: '6 Okt', at: headPass('SPX', 279) + 2, up: true, tone: 'pos'},
  {k: 'SPX', d: 309, t1: '−4,4% sehari', t2: '5 Nov', at: headPass('SPX', 309) + 2, up: false, tone: 'neg'},
];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const Chart = ({dv, f}: {dv: Dive; f: number}) => {
  const st = diveState(dv, f);
  if (!st) return null;
  const {r, v, detail} = st;
  const k = dv.k;
  const W = r.x1 - r.x0;
  const H = r.y1 - r.y0;
  const X = (d: number) => r.x0 + ((d - v.d0) / (v.d1 - v.d0)) * W;
  const Y = (val: number) => r.y0 + ((v.vt - val) / (v.vt - v.vb)) * H;
  const upTo = DRAW[k](f);
  const pts: string[] = [];
  for (const q of PTS[k]) {
    if (q[0] > upTo) break;
    pts.push(`${pts.length ? 'L' : 'M'} ${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`);
  }
  if (upTo > 0) pts.push(`L ${X(upTo).toFixed(1)} ${Y(valAt(k, upTo)).toFixed(1)}`);
  const path = pts.join(' ');
  const zero = Y(0);
  const span = v.vt - v.vb;
  const step = span > 60 ? 20 : span > 28 ? 10 : 5;
  const grid: number[] = [];
  for (let g = Math.ceil(v.vb / step) * step; g <= v.vt; g += step) grid.push(g);
  const id = `ch-${k}`;
  // pin labels: where each sits, so the % labels can step aside
  const pinBoxes = PINS.filter((p) => p.k === k).map((p) => {
    const x = X(p.d);
    const y = Y(valAt(k, p.d));
    const right = x > (r.x0 + r.x1) / 2 + 60;
    const tx = right ? x + 10 : x - 10;
    const ly = Math.max(r.y0 + 46, Math.min(r.y1 - 110, y + (p.dy ?? (p.up ? -70 : 66))));
    const w = Math.max(p.t1.length * 21, (p.t2 ?? '').length * 14);
    const vis = ramp(f, p.at, p.at + 10) * (1 - ramp(f, p.off ?? 1e9, (p.off ?? 1e9) + 8));
    return {p, x, y, right, tx, ly, x0: right ? tx - w : tx, x1: right ? tx : tx + w, y0: ly - 40, y1: ly + 40, vis};
  });
  const labelFree = (gy: number) =>
    gy > r.y0 + 36 && gy < r.y1 - 56 && !pinBoxes.some((b) => b.vis > 0.05 && b.x0 < r.x0 + 110 && gy - 26 < b.y1 && gy > b.y0);
  const det = ramp(detail, 0.6, 1, (x) => x);
  const jolt = hit(f, T.jatuh + 6, 8) + hit(f, T.anjlok0 + 6, 8) + hit(f, T.anjlok1 + 6, 8);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <clipPath id={id}>
          <rect x={r.x0} y={r.y0} width={W} height={H} rx={mix(10, 26, detail)} />
        </clipPath>
        <clipPath id={`${id}-up`}>
          <rect x={r.x0} y={r.y0} width={W} height={Math.max(0, zero - r.y0)} />
        </clipPath>
        <clipPath id={`${id}-dn`}>
          <rect x={r.x0} y={zero} width={W} height={Math.max(0, r.y1 - zero)} />
        </clipPath>
        <linearGradient id={`${id}-gu`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={zero} y2={Math.min(zero - 1, Y(v.vt))}>
          <stop offset={0} stopColor={colors.positive} stopOpacity={0.05} />
          <stop offset={1} stopColor={colors.positive} stopOpacity={0.32} />
        </linearGradient>
        <linearGradient id={`${id}-gd`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={zero} y2={Math.max(zero + 1, Y(v.vb))}>
          <stop offset={0} stopColor={colors.negative} stopOpacity={0.04} />
          <stop offset={1} stopColor={colors.negative} stopOpacity={0.3} />
        </linearGradient>
      </defs>
      <g transform={`translate(${Math.sin(f * 2.7) * 5 * jolt} ${Math.cos(f * 3.1) * 4 * jolt})`}>
        <rect x={r.x0} y={r.y0} width={W} height={H} rx={mix(10, 26, detail)} fill={colors.bg2} stroke={colors.light} strokeOpacity={0.22} strokeWidth={2} />
        <g clipPath={`url(#${id})`}>
          {/* month grid and labels */}
          {MONTHS.map((m, i) => {
            const x = X((i * 365) / 12);
            const endIn = upTo >= END_DAY - 0.5;
            const end = i === 11 && endIn;
            const xm = end ? Math.min(X(END_DAY) + 6, r.x1 - 12) : X((i * 365) / 12 + 15);
            if (i === 10 && endIn && Math.min(X(END_DAY) + 6, r.x1 - 12) - 86 < xm + 30) return null;
            return (
              <g key={m}>
                <line x1={x} x2={x} y1={r.y0} y2={r.y1} stroke={colors.light} strokeOpacity={0.07} strokeWidth={1.5} />
                <text x={xm} y={r.y1 - 20} textAnchor={end ? 'end' : 'middle'} fontFamily={fonts.heading} fontWeight={end ? 700 : 600} fontSize={24} fill={end ? colors.text : colors.muted} opacity={det * ((W / (v.d1 - v.d0)) * 30 > 60 ? 1 : 0)}>
                  {end ? '18 Des' : m}
                </text>
              </g>
            );
          })}
          {/* % grid */}
          {grid.map((g) => (
            <g key={g} opacity={det}>
              <line x1={r.x0} x2={r.x1} y1={Y(g)} y2={Y(g)} stroke={colors.light} strokeOpacity={g === 0 ? 0 : 0.07} strokeWidth={1.5} />
              {labelFree(Y(g)) && (
                <text x={r.x0 + 16} y={Y(g) - 8} fontFamily={fonts.mono} fontWeight={600} fontSize={22} fill={colors.muted} opacity={0.85}>
                  {g > 0 ? `+${g}%` : g < 0 ? `−${-g}%` : '0%'}
                </text>
              )}
            </g>
          ))}
          <line x1={r.x0} x2={r.x1} y1={zero} y2={zero} stroke={colors.muted} strokeOpacity={0.6} strokeWidth={2} strokeDasharray="10 8" />
          {upTo > 0.3 && (
            <>
              <path d={`${path} L ${X(upTo)} ${zero} L ${X(0)} ${zero} Z`} fill={`url(#${id}-gu)`} clipPath={`url(#${id}-up)`} />
              <path d={`${path} L ${X(upTo)} ${zero} L ${X(0)} ${zero} Z`} fill={`url(#${id}-gd)`} clipPath={`url(#${id}-dn)`} />
              <path d={path} fill="none" stroke={colors.light} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
              <circle cx={X(upTo)} cy={Y(valAt(k, upTo))} r={10} fill={colors.text} />
            </>
          )}
          {pinBoxes.map(({p, x, y, right, tx, ly}, i) => {
            const dotA = ramp(f, p.at, p.at + 10) * det;
            if (dotA <= 0) return null;
            const a = dotA * (1 - ramp(f, p.off ?? 1e9, (p.off ?? 1e9) + 8));
            const c = p.tone === 'neg' ? colors.negative : p.tone === 'pos' ? colors.positive : colors.text;
            const anchor = right ? 'end' : 'start';
            const above = ly < y;
            const pop = 1 + 0.35 * hit(f, p.at, 10);
            return (
              <g key={i} opacity={dotA}>
                <circle cx={x} cy={y} r={11 * pop} fill={c} />
                <g opacity={dotA > 0 ? a / dotA : 0}>
                <line x1={x} y1={y} x2={x} y2={above ? ly + (p.t2 ? 44 : 12) : ly - 34} stroke={c} strokeWidth={2.5} opacity={0.85} />
                <g transform={`translate(${tx} ${ly})`}>
                  <text textAnchor={anchor} fontFamily={fonts.heading} fontWeight={800} fontSize={36} fill={c} stroke={colors.bg2} strokeWidth={8} paintOrder="stroke">
                    {p.t1}
                  </text>
                  {p.t2 && (
                    <text y={32} textAnchor={anchor} fontFamily={fonts.body} fontWeight={500} fontSize={26} fill={colors.muted} stroke={colors.bg2} strokeWidth={6} paintOrder="stroke">
                      {p.t2}
                    </text>
                  )}
                  {p.t3 && p.at3 !== undefined && (
                    <text y={72} textAnchor={anchor} fontFamily={fonts.heading} fontWeight={700} fontSize={30} fill={colors.text} stroke={colors.bg2} strokeWidth={7} paintOrder="stroke" opacity={ramp(f, p.at3, p.at3 + 8)}>
                      {p.t3}
                    </text>
                  )}
                </g>
                </g>
              </g>
            );
          })}
          {k === 'IHSG' && f >= T.terparah && (
            <g opacity={ramp(f, T.terparah, T.terparah + 6) * det} transform={`translate(${X(289) - 14} ${Y(-40) + 168}) rotate(-5) scale(${1 + 0.4 * hit(f, T.terparah, 8)})`}>
              <rect x={-352} y={-44} width={352} height={60} rx={10} fill={colors.bg2} stroke={colors.negative} strokeWidth={4} />
              <text x={-176} y={-3} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={32} fill={colors.negative}>
                terparah sejak 1998
              </text>
            </g>
          )}
        </g>
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Headlines (their own zone, y ≈ 450–680)

const Head = ({f, a, b, top = 470, children}: {f: number; a: number; b: number; top?: number; children: ReactNode}) => {
  const t = ramp(f, a, a + 10);
  const o = t * (1 - ramp(f, b - 6, b, ease.in));
  if (o <= 0.01) return null;
  return <div style={{position: 'absolute', left: 90, right: 90, top, textAlign: 'center', opacity: o, transform: `translateY(${(1 - t) * 34}px)`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined}}>{children}</div>;
};
const outline = (w: number) => ({WebkitTextStroke: `${w}px rgba(5,11,24,0.85)`, paintOrder: 'stroke fill'}) as const;
const hookType = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 800, fontSize: 84, color, lineHeight: 1.04, letterSpacing: '-0.01em', textShadow: shadow, ...outline(12)}) as const;
const lineType = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 700, fontSize: 64, color, lineHeight: 1.08, letterSpacing: '-0.01em', textShadow: shadow, ...outline(10)}) as const;
const subType = (color: string = colors.text) => ({...lineType(color), fontWeight: 600, fontSize: 42, marginTop: 8}) as const;
const fade = (f: number, at: number) => ({opacity: ramp(f, at - 2, at + 8)});
/** The asset's name, then its grade beside it when the narrator reads it out. */
const NameGrade = ({f, k}: {f: number; k: Key}) => {
  const g = gradeAt(k, f);
  const at = GRADES[k][0][0];
  return (
    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 28}}>
      <span style={lineType()}>{NAME[k]}</span>
      {g !== null && (
        <span style={{...lineType(toneOf(g)), fontFamily: fonts.mono, fontWeight: 800, fontSize: 76, display: 'inline-block', transform: `scale(${1 + 0.25 * hit(f, at, 12)})`}}>{fmt(g)}</span>
      )}
    </div>
  );
};

export const Film = () => {
  const f = useCurrentFrame();
  const z = camAt(KEYS, f).z;
  const cover = diveCover(f);
  return (
    <AbsoluteFill style={{backgroundColor: colors.bg}}>
      <AbsoluteFill style={{opacity: 1 - 0.95 * cover, filter: cover > 0.02 ? `blur(${(cover * 10).toFixed(1)}px)` : undefined}}>
        <World keys={KEYS} f={f} id="rk">
          <rect x={-3000} y={-2500} width={9000} height={7500} fill={colors.bg} />
          {/* the desk: a faint ruled surface so the card sits in a place */}
          {Array.from({length: 40}, (_, i) => (
            <line key={i} x1={-2000} x2={5000} y1={-400 + i * 90} y2={-400 + i * 90} stroke={colors.light} strokeOpacity={0.035} strokeWidth={2} />
          ))}
          <Card f={f} />
          {KEYS_ALL.map((k) => (
            <Row key={k} k={k} f={f} z={z} />
          ))}
          <KursChip f={f} />
          <Flights f={f} />
          <Kurs f={f} />
        </World>
      </AbsoluteFill>
      {DIVES.map((dv) => (
        <Chart key={dv.k} dv={dv} f={f} />
      ))}
      {/* hook */}
      <Head f={f} a={-10} b={T.btc} top={450}>
        <div style={hookType()}>RAPOR INVESTASI</div>
        <div style={hookType(colors.light)}>2026</div>
        <div style={{...subType(), fontSize: 40, ...fade(f, T.satu0)}}>
          cuma <span style={{color: colors.positive}}>1</span> dari 4 yang naik
        </div>
      </Head>
      {/* the four */}
      <Head f={f} a={T.btc + 4} b={T.ihsg}>
        <NameGrade f={f} k="BTC" />
      </Head>
      <Head f={f} a={T.ihsg + 4} b={T.rehook}>
        <NameGrade f={f} k="IHSG" />
      </Head>
      <Head f={f} a={T.rehook + 4} b={T.gold}>
        <div style={lineType()}>Sisa dua</div>
        <div style={{...subType(colors.light), ...fade(f, T.emas1)}}>emas, si aset aman?</div>
      </Head>
      <Head f={f} a={T.gold + 4} b={T.spx}>
        <NameGrade f={f} k="GOLD" />
      </Head>
      <Head f={f} a={T.spx + 4} b={T.depo}>
        <NameGrade f={f} k="SPX" />
        <div style={subType(colors.light)}>saham Amerika</div>
      </Head>
      <Head f={f} a={T.depo + 6} b={T.unfair}>
        <div style={lineType()}>Deposito</div>
        <div style={{...subType(colors.positive), ...fade(f, T.ngalahin)}}>di atas 3 aset</div>
      </Head>
      <Head f={f} a={T.unfair + 4} b={T.kurs}>
        <div style={lineType()}>Belum adil</div>
        <div style={{...subType(colors.light), ...fade(f, T.belum)}}>nilainya masih dalam dolar</div>
      </Head>
      <Head f={f} a={T.kurs + 6} b={T.twist}>
        <div style={lineType()}>Rupiah</div>
        <div style={{...subType(colors.negative), ...fade(f, T.terlemah)}}>rekor terlemah</div>
      </Head>
      <Head f={f} a={T.twist + 6} b={T.harga - 4}>
        <div style={lineType()}>Dihitung dalam rupiah</div>
      </Head>
      <Head f={f} a={T.harga - 4} b={T.end + 120}>
        <div style={lineType()}>
          Hasil = harga aset <span style={{color: colors.electric, opacity: ramp(f, T.plus3 - 2, T.plus3 + 6)}}>+ kurs</span>
        </div>
        <div style={{...subType(colors.light), ...fade(f, T.hitung)}}>hitung dalam rupiah</div>
      </Head>
    </AbsoluteFill>
  );
};
