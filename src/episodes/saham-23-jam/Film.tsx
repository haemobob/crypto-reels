/**
 * saham-23-jam: "Mulai 6 Desember, saham Amerika bisa lo beli jam 9 pagi WIB." Whiteboard style (shared kit).
 * Pages on one sheet: a 24-hour WIB clock with the new night session drawn in, who trades at night (80 of 100 dots),
 * how small night volume is, the spread gap day vs night, a real BTC wick at 02.00 WIB, a limit-order ticket; the
 * sheet slides back to the clock for the checklist payoff. Facts and sources: episodes/saham-23-jam/sources.md.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import captionsJson from '../../../episodes/saham-23-jam/captions.json';
import {BrandLogo} from '../../components/BrandLogo';
import {Card, CaptionBox, draw, handCircle, Highlighter, Item, Mk, MK, Note, Paper, ramp, roughLine, SeriesTag, smooth, type P} from '../../components/marker';
import type {Captions} from '../../lib/types';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import nightWick from './night-wick.json';

const FPS = 30;
const cap = captionsJson as Captions;
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const W = (t: string, n = 0) => {
  const hits = cap.words.filter((w) => norm(w.text) === t);
  if (!hits[n]) throw new Error(`saham-23-jam: word "${t}" #${n} not in captions`);
  return Math.round(hits[n].start * FPS);
};
const Cu = (k: string) => Math.round(cap.cues[k] * FPS);

export const T = {
  sembilan0: W('sembilan'), nasdaq: W('nasdaq'), malam0: W('malam'), dua0: W('dua'), lima0: W('lima'),
  why: Cu('why'), delapan: W('delapan'), asia: W('asia'), kita: W('kita'), kerja: W('kerja'), sembilan1: W('sembilan', 1), empat: W('empat'),
  catch: Cu('catch'), tapi: W('tapi'), sekarang: W('sekarang'), satu0: W('satu'), total: W('total'),
  spread: Cu('spread'), selisih: W('selisih'), melebar: W('melebar'), tiga1: W('tiga', 1), seratus: W('seratus'), sembilan2: W('sembilan', 2), dijual: W('dijual'),
  wick: Cu('wick'), dibanting: W('dibanting'), crypto: W('crypto'), wickW: W('wick'), tengah: W('tengah'),
  rule: Cu('rule'), limit0: W('limit'), tentuin: W('tentuin'),
  payoff: Cu('payoff'), investor: W('investor'), cek: W('cek'), aplikasi: W('aplikasi'), limit1: W('limit', 1), kejar: W('kejar'), loncat: W('loncat'),
  end: Math.round(cap.durationSec * FPS),
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const Source = ({children, y = 1392}: {children: ReactNode; y?: number}) => (
  <text x={90} y={y} fontFamily={fonts.body} fontWeight={500} fontSize={24} fill={MK.ink} fillOpacity={0.6}>
    {children}
  </text>
);
const Title = ({children, sub}: {children: ReactNode; sub?: ReactNode}) => (
  <div style={{position: 'absolute', left: 90, right: 90, top: 310, fontFamily: fonts.heading, fontWeight: 800, color: MK.ink, letterSpacing: '-0.025em'}}>
    <div style={{fontSize: 74, lineHeight: 1.05}}>{children}</div>
    {sub && <div style={{fontSize: 34, color: MK.grey, marginTop: 8, letterSpacing: '-0.01em'}}>{sub}</div>}
  </div>
);
const Hl = ({children, color = MK.yellow}: {children: ReactNode; color?: string}) => (
  <span style={{position: 'relative', display: 'inline-block'}}>
    <span style={{position: 'absolute', left: -8, right: -8, top: '18%', bottom: '4%', background: color, opacity: 0.8, transform: 'rotate(-1.5deg)', borderRadius: 6}} />
    <span style={{position: 'relative'}}>{children}</span>
  </span>
);

// ---------------------------------------------------------------------------------------------------------------
// Page 0: the 24-hour WIB clock (hook; the payoff returns to it)

const CX = 540;
const CY = 1010;
const R = 290;
const ang = (h: number) => ((-90 + h * 15) * Math.PI) / 180;
const at = (h: number, r: number): P => [CX + Math.cos(ang(h)) * r, CY + Math.sin(ang(h)) * r];
const arc = (h0: number, h1: number, r: number) => {
  const n = Math.max(3, Math.round((h1 - h0) * 3));
  return smooth(Array.from({length: n + 1}, (_, k) => at(h0 + ((h1 - h0) * k) / n, r)));
};

const Dial = ({f, legend = true}: {f: number; legend?: boolean}) => {
  const newT = draw(f, T.sembilan0 - 4, 18);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <Mk d={handCircle([CX, CY], R + 60, R + 60, 5)} t={1} color={MK.ink} w={4} o={0.5} />
      {Array.from({length: 24}, (_, h) => {
        const [x1, y1] = at(h, R + 44);
        const [x2, y2] = at(h, R + (h % 3 === 0 ? 24 : 34));
        return <line key={h} x1={x1} y1={y1} x2={x2} y2={y2} stroke={MK.ink} strokeOpacity={0.5} strokeWidth={h % 3 === 0 ? 4 : 2} strokeLinecap="round" />;
      })}
      {[0, 3, 6, 9, 12, 15, 18, 21].map((h) => {
        const [x, y] = at(h, R + 96);
        return (
          <text key={h} x={x} y={y + 12} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={34} fill={MK.ink} fillOpacity={0.7}>
            {String(h).padStart(2, '0')}.00
          </text>
        );
      })}
      {/* today's US hours in WIB: pre-market 16.00–21.30, regular 21.30–04.00, after-hours 04.00–08.00 */}
      <Mk d={arc(16, 21.5, R)} t={1} color="#94A3B8" w={30} />
      <Mk d={arc(21.5, 28, R)} t={1} color={MK.ink} w={30} />
      <Mk d={arc(28, 32, R)} t={1} color="#94A3B8" w={30} />
      {/* the new night session: 09.00–16.00 WIB */}
      <Mk d={arc(9, 16, R)} t={newT} color={MK.blue} w={38} />
      <Mk d={arc(8.08, 8.92, R)} t={draw(f, T.sembilan0 + 14, 6)} color={MK.red} w={10} />
      <Note x={at(8.5, R - 70)[0]} y={at(8.5, R - 70)[1] + 10} f={f} at={T.sembilan0 + 16} size={30} rot={-4} color={MK.red} anchor="middle">
        JEDA
      </Note>
      <Note x={at(12.5, R - 120)[0]} y={at(12.5, R - 120)[1]} f={f} at={T.sembilan0 + 10} size={40} rot={-3} color={MK.blue} anchor="middle">
        BARU
      </Note>
      {/* the "now" hand sweeps through the new session: trading during our working day */}
      {f >= T.sembilan0 + 14 && (() => {
        const run = f < T.why ? ramp(f, T.sembilan0 + 14, T.why, (x) => x) : ramp(f, T.payoff, T.end + 60, (x) => x);
        const h = 9 + 7 * run;
        const [hx, hy] = at(h, R - 60);
        return (
          <g>
            <line x1={CX} y1={CY} x2={hx} y2={hy} stroke={MK.blue} strokeWidth={8} strokeLinecap="round" opacity={0.85} />
            <circle cx={at(h, R)[0]} cy={at(h, R)[1]} r={18} fill={MK.paper} stroke={MK.blue} strokeWidth={7} />
            <circle cx={CX} cy={CY} r={12} fill={MK.blue} />
          </g>
        );
      })()}
      <text x={CX} y={CY - 20} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={52} fill={MK.ink}>
        WIB
      </text>
      <text x={CX} y={CY + 26} textAnchor="middle" fontFamily={fonts.body} fontWeight={600} fontSize={26} fill={MK.ink} fillOpacity={0.6}>
        jam saham AS
      </text>
      <Note x={CX} y={CY + 84} f={f} at={T.dua0} size={44} rot={-3} color={MK.blue} anchor="middle">
        23 JAM · 5 HARI
      </Note>
      {/* legend */}
      <g opacity={legend ? ramp(f, 4, 14) * (1 - ramp(f, T.payoff - 10, T.payoff)) : 0}>
        <rect x={110} y={1420 - 60} width={34} height={14} rx={7} fill={MK.ink} />
        <text x={154} y={1420 - 48} fontFamily={fonts.body} fontWeight={600} fontSize={24} fill={MK.ink} fillOpacity={0.7}>
          reguler
        </text>
        <rect x={290} y={1420 - 60} width={34} height={14} rx={7} fill="#94A3B8" />
        <text x={334} y={1420 - 48} fontFamily={fonts.body} fontWeight={600} fontSize={24} fill={MK.ink} fillOpacity={0.7}>
          pra/pasca
        </text>
        <rect x={510} y={1420 - 60} width={34} height={14} rx={7} fill={MK.blue} opacity={newT > 0.1 ? 1 : 0.25} />
        <text x={554} y={1420 - 48} fontFamily={fonts.body} fontWeight={600} fontSize={24} fill={MK.ink} fillOpacity={newT > 0.1 ? 0.8 : 0.3}>
          sesi malam baru
        </text>
      </g>
    </svg>
  );
};

const HookTitle = ({f, cover = false}: {f: number; cover?: boolean}) => {
  const out = ramp(f, T.why - 8, T.why, ease.in);
  if (out >= 1) return null;
  const rise = ramp(f, 0, 8);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 280, opacity: 1 - out, transform: `translateY(${(1 - rise) * 24 - out * 60}px)`, fontFamily: fonts.heading, fontWeight: 800, color: MK.ink, letterSpacing: '-0.025em'}}>
      <div style={{fontSize: cover ? 84 : 70, lineHeight: 1.05}}>{cover ? <><span style={{color: MK.blue}}>NASDAQ</span> BUKA</> : 'SAHAM AS BUKA'}</div>
      <div style={{fontSize: 96, lineHeight: 1.05}}>
        <Hl>JAM 9 PAGI WIB</Hl>
      </div>
      <div style={{fontSize: 34, color: MK.grey, marginTop: 12, letterSpacing: '-0.01em'}}>{cover ? 'Mulai 6 Des 2026 (dijadwalkan) · juga NYSE Arca' : <>Mulai 6 Des 2026 (dijadwalkan) · Nasdaq &amp; NYSE Arca</>}</div>
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Page 1: who trades at night, and what time that is for us

const Clock = ({x, y, h, label, f, at: a, color}: {x: number; y: number; h: number; label: string; f: number; at: number; color: string}) => {
  const t = ramp(f, a, a + 10);
  if (t <= 0.01) return null;
  const hr = ((h % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * t})`} opacity={t}>
      <Mk d={handCircle([0, 0], 92, 92, 7 + x)} t={1} color={MK.ink} w={7} />
      <line x1={0} y1={0} x2={Math.cos(hr) * 50} y2={Math.sin(hr) * 50} stroke={color} strokeWidth={10} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={-74} stroke={MK.ink} strokeWidth={6} strokeLinecap="round" />
      <circle r={9} fill={MK.ink} />
      <text y={150} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={40} fill={color}>
        {label}
      </text>
    </g>
  );
};

const WhyPage = ({f}: {f: number}) => (
  <>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {Array.from({length: 100}, (_, k) => {
        const x = 170 + (k % 20) * 37;
        const y = 610 + Math.floor(k / 20) * 40;
        const lit = k < 80 ? ramp(f, T.delapan + k * 0.3, T.delapan + k * 0.3 + 4) : 0;
        return <circle key={k} cx={x} cy={y} r={13} fill={lit > 0.5 ? MK.blue : '#E2E8F0'} stroke={MK.ink} strokeOpacity={0.25} strokeWidth={2} />;
      })}
      <Note x={540} y={880} f={f} at={T.asia} size={50} rot={-2} color={MK.blue} anchor="middle">
        80% DARI ASIA-PASIFIK
      </Note>
      <g opacity={ramp(f, T.kita, T.kita + 10)}>
        <circle cx={330 + 120} cy={960} r={28} fill="#334155" />
        <circle cx={330 + 134} cy={950} r={26} fill={MK.paper} />
      </g>
      <g opacity={ramp(f, T.kita + 6, T.kita + 16)}>
        <circle cx={750 + 120} cy={960} r={22} fill={MK.yellow} />
        {Array.from({length: 8}, (_, k) => {
          const a = (k / 8) * Math.PI * 2;
          return <line key={k} x1={870 + Math.cos(a) * 30} y1={960 + Math.sin(a) * 30} x2={870 + Math.cos(a) * 42} y2={960 + Math.sin(a) * 42} stroke="#E0A100" strokeWidth={5} strokeLinecap="round" />;
        })}
      </g>
      <Clock x={330} y={1090} h={21} label="New York 21.00" f={f} at={T.kita} color={MK.ink} />
      <Clock x={750} y={1090} h={9} label="Jakarta 09.00" f={f} at={T.kita + 6} color={MK.blue} />
      <Highlighter x0={200} x1={880} y0={1300} y1={1352} t={draw(f, T.sembilan1, 14)} seed={3} />
      <Note x={540} y={1340} f={f} at={T.kerja} size={40} rot={0} color={MK.ink} anchor="middle">
        09.00–16.00 WIB = jam kerja kita
      </Note>
    </svg>
  </>
);

// ---------------------------------------------------------------------------------------------------------------
// Page 2: night volume is tiny

const CatchPage = ({f}: {f: number}) => {
  const day = draw(f, T.catch, 16);
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <text x={110} y={700} fontFamily={fonts.heading} fontWeight={800} fontSize={40} fill={MK.ink}>
          Siang (semua sesi lain)
        </text>
        <Highlighter x0={110} x1={mix(110, 960, day)} y0={730} y1={830} t={1} seed={11} color="#CBD5E1" o={1.4} />
        <Mk d={roughLine([110, 730], [mix(110, 960, day), 730], 4, 1, 6)} t={1} color={MK.ink} w={4} />
        <Mk d={roughLine([110, 830], [mix(110, 960, day), 830], 5, 1, 6)} t={1} color={MK.ink} w={4} />
        <text x={110} y={990} fontFamily={fonts.heading} fontWeight={800} fontSize={40} fill={MK.blue}>
          Sesi malam
        </text>
        <Highlighter x0={110} x1={118} y0={1020} y1={1120} t={ramp(f, T.sekarang, T.sekarang + 4)} seed={13} color="#9CC8FF" o={1.6} />
        <Mk d={handCircle([116, 1070], 46, 70, 17)} t={draw(f, T.satu0, 10)} color={MK.red} w={6} />
        <Note x={190} y={1094} f={f} at={T.satu0 + 2} size={84} rot={-4} color={MK.red}>
          {'< 1%'}
        </Note>
        <Note x={190} y={1150} f={f} at={T.total} size={30} rot={-3} color={MK.grey} weight={700}>
          dari total transaksi saham AS
        </Note>
      </svg>
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Page 3: the spread, day vs night (ILUSTRASI)

const Spread = ({f}: {f: number}) => {
  const X = (p: number) => 160 + ((p - 97) / 6) * 760;
  const line = (y: number, seed: number) => <Mk d={roughLine([X(97), y], [X(103), y], seed, 1.2, 8)} t={1} color={MK.ink} w={4} />;
  const tick = (p: number, y: number, label: string, color: string, a: number, side: 'start' | 'middle' | 'end' = 'middle') => (
    <g opacity={ramp(f, a, a + 6)}>
      <circle cx={X(p)} cy={y} r={14} fill={color} stroke={MK.paper} strokeWidth={4} />
      <text x={X(p) + (side === 'end' ? -10 : side === 'start' ? 10 : 0)} y={y + 62} textAnchor={side} fontFamily={fonts.heading} fontWeight={800} fontSize={34} fill={color}>
        {label}
      </text>
    </g>
  );
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <text x={110} y={690} fontFamily={fonts.heading} fontWeight={800} fontSize={40} fill={MK.ink}>
          Siang
        </text>
        {line(780, 3)}
        {tick(99.95, 780, 'beli', MK.greenInk, T.spread, 'end')}
        {tick(100.05, 780, 'jual', MK.red, T.spread + 2, 'start')}
        <text x={110} y={1000} fontFamily={fonts.heading} fontWeight={800} fontSize={40} fill={MK.blue}>
          Malam
        </text>
        {line(1090, 7)}
        <Highlighter x0={X(99)} x1={X(101)} y0={1060} y1={1120} t={draw(f, T.melebar, 12)} seed={21} />
        {tick(99, 1090, '$99', MK.greenInk, T.sembilan2)}
        {tick(101, 1090, '$101', MK.red, T.dijual)}
        <Note x={X(100)} y={1040} f={f} at={T.melebar + 6} size={34} rot={-2} color={MK.ink} anchor="middle">
          selisih
        </Note>
        <Note x={540} y={1260} f={f} at={T.tiga1} size={60} rot={-3} color={MK.red} anchor="middle">
          sampai 3× lebih lebar
        </Note>
        <Note x={540} y={1310} f={f} at={T.tiga1 + 6} size={28} rot={-3} color={MK.grey} anchor="middle" weight={700}>
          riset: 1,4 sampai 3 kali spread siang
        </Note>
        <Note x={X(103)} y={650} f={f} at={T.seratus} size={26} rot={0} color={MK.grey} anchor="end" weight={700}>
          ILUSTRASI · saham $100
        </Note>
      </svg>
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Page 4: a real BTC wick at 02.00 WIB

type Cd = {t: string; o: number; h: number; l: number; c: number};
const NW = (nightWick as Cd[]).slice(8, 21); // 20.00 → 08.00 WIB
const WickPage = ({f}: {f: number}) => {
  const lo = 57400;
  const hi = 62400;
  const X = (i: number) => 150 + i * 62;
  const Y = (p: number) => 1290 - ((p - lo) / (hi - lo)) * 560;
  const shown = Math.min(NW.length, Math.floor(ramp(f, T.wick - 6, T.dibanting + 6, (x) => x) * NW.length) + 1);
  const wi = NW.findIndex((c) => c.t === '2026-11-20T19:00');
  const wc = NW[wi];
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <Highlighter x0={X(4) - 30} x1={X(10) + 30} y0={690} y1={1300} t={ramp(f, T.crypto - 6, T.crypto + 6)} seed={31} color="#C7D2FE" o={0.8} />
        <Note x={X(7)} y={680} f={f} at={T.crypto} size={30} rot={0} color="#4F46E5" anchor="middle">
          00.00–06.00 WIB
        </Note>
        {NW.slice(0, shown).map((c, i) => {
          const up = c.c >= c.o;
          return (
            <g key={c.t}>
              <line x1={X(i)} x2={X(i)} y1={Y(c.h)} y2={Y(c.l)} stroke={MK.ink} strokeWidth={4.5} strokeLinecap="round" />
              <rect x={X(i) - 20} y={Y(Math.max(c.o, c.c))} width={40} height={Math.max(6, Math.abs(Y(c.o) - Y(c.c)))} rx={6} fill={up ? MK.green : MK.red} stroke={MK.ink} strokeWidth={3.5} />
            </g>
          );
        })}
        {NW.map((c, i) =>
          i % 2 === 0 ? (
            <text key={c.t} x={X(i)} y={1340} textAnchor="middle" fontFamily={fonts.body} fontWeight={600} fontSize={22} fill={MK.ink} fillOpacity={0.55}>
              {String((+c.t.slice(11, 13) + 7) % 24).padStart(2, '0')}.00
            </text>
          ) : null,
        )}
        <Mk d={handCircle([X(wi), (Y(wc.l) + Y(Math.min(wc.o, wc.c))) / 2], 40, (Y(wc.l) - Y(Math.min(wc.o, wc.c))) / 2 + 30, 41)} t={draw(f, T.wickW, 10)} color={MK.blue} w={7} />
        <Note x={X(wi) + 56} y={Y(wc.l) + 20} f={f} at={T.wickW + 4} size={40} rot={-3} color={MK.blue}>
          WICK
        </Note>

      </svg>
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Page 5: the order ticket

const RulePage = ({f}: {f: number}) => {
  const a = ramp(f, T.rule - 4, T.rule + 8);
  return (
    <>
      <div style={{position: 'absolute', left: 190, top: 700, width: 700, padding: '34px 40px 40px', background: '#FFFFFF', border: `5px solid ${MK.ink}`, borderRadius: 22, boxShadow: '0 10px 0 rgba(15,23,42,0.15)', transform: `rotate(-1.5deg) scale(${0.7 + 0.3 * a})`, opacity: a, fontFamily: fonts.heading, fontWeight: 800, color: MK.ink}}>
        <div style={{fontSize: 34, color: MK.grey, letterSpacing: '0.04em'}}>ORDER BELI · SESI MALAM</div>
        {[
          ['Jenis order', null],
          ['Harga', '$100,00'],
          ['Jumlah', '10 lembar'],
        ].map(([k, v]) => (
          <div key={k as string} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 40, marginTop: 26}}>
            <span style={{color: MK.grey, fontWeight: 700}}>{k}</span>
            {v ? (
              <span style={{border: `3px solid ${MK.ink}`, borderRadius: 10, padding: '4px 16px', background: ramp(f, T.tentuin, T.tentuin + 6) > 0.5 && k === 'Harga' ? '#FFF4C2' : '#F8FAFC'}}>{v}</span>
            ) : (
              <span style={{display: 'flex', gap: 22}}>
                <span style={{color: MK.blue}}>LIMIT</span>
                <span style={{color: MK.red, textDecoration: ramp(f, T.limit0 + 6, T.limit0 + 10) > 0.5 ? 'line-through' : 'none', textDecorationThickness: 6}}>MARKET</span>
              </span>
            )}
          </div>
        ))}
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <Mk d={handCircle([610, 816], 72, 32, 51)} t={draw(f, T.limit0, 10)} color={MK.blue} w={7} />
        <Note x={760} y={1200} f={f} at={T.tentuin} size={44} rot={-4} color={MK.blue} anchor="middle">
          lo yang tentuin harga
        </Note>
      </svg>
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------

const Checklist = ({f}: {f: number}) => (
  <Card f={f} at={T.payoff - 2}>
    <div style={{fontSize: 34, letterSpacing: '0.02em', color: MK.blue}}>SEBELUM TRADING PAGI WIB:</div>
    <Item f={f} at={T.payoff + 2} tick={T.investor + 8} text="Investor jangka panjang? Santai aja" size={36} />
    <Item f={f} at={T.cek - 4} tick={T.aplikasi + 8} text="Cek aplikasi lo ikut sesi malam" size={36} />
    <Item f={f} at={T.limit1 - 6} tick={T.limit1 + 8} text="Pakai limit order" size={36} />
    <Item f={f} at={T.kejar - 6} tick={T.loncat} text="Jangan kejar harga yang loncat" size={36} mark="cross" />
  </Card>
);

// the sheet: page 0 … 5, then back to page 0 for the payoff
const PAGES = [0, T.why, T.catch, T.spread, T.wick, T.rule];
const pageAt = (f: number) => {
  let p = 0;
  for (let i = 1; i < PAGES.length; i++) p += ramp(f, PAGES[i] - 6, PAGES[i] + 8, ease.inOut);
  return p - 5 * ramp(f, T.payoff - 8, T.payoff + 10, ease.inOut);
};
const drift = (f: number, i: number) => {
  const start = i === 0 && f >= T.payoff ? T.payoff : PAGES[i];
  const end = i === 0 ? (f >= T.payoff ? T.end + 60 : PAGES[1]) : (PAGES[i + 1] ?? T.payoff);
  return Math.min(1, Math.max(0, (f - start) / (end - start)));
};

export const Film = ({frame, cover = false}: {frame?: number; cover?: boolean}) => {
  const now = useCurrentFrame();
  const f = frame ?? now;
  const page = pageAt(f);
  const px = -1080 * page;
  // titles and source lines hold still (they only slide with the page); the graphics drift
  const fixed: ReactNode[] = [
    <>{f < T.payoff - 10 && <HookTitle f={f} cover={cover} />}</>,
    <>
      <Title sub="Siapa yang trading saham AS waktu New York tidur?">Transaksi malam</Title>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Source y={1410}>Data: riset Iowa State (Chakrabarty) via pemberitaan Nov 2026</Source>
      </svg>
    </>,
    <>
      <Title sub="Lebih lama buka, bukan berarti lebih ramai">Seberapa ramai malamnya?</Title>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Source>Data: SEC / riset industri, 2026: volume malam 0,2–0,9% dari total</Source>
      </svg>
    </>,
    <>
      <Title sub="Selisih harga beli dan jual (spread)">Malam = selisih melebar</Title>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Source>Riset Iowa State (Chakrabarty); ringkasan riset Nasdaq: 40–144% lebih lebar</Source>
      </svg>
    </>,
    <>
      <Title sub="Pasar tipis gampang dibanting">Wick tengah malam</Title>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Source>Contoh nyata: Binance BTC/USDT 1 jam, 20–21 Nov 2026 (WIB)</Source>
        <Note x={90} y={560} f={f} at={T.tengah} size={34} rot={-2} color={MK.blue} weight={800}>
          02.00 WIB: BTC turun ke $57.778, lalu balik lagi
        </Note>
      </svg>
    </>,
    <>
      <Title sub="Di sesi malam, market order dibatasi">Pakai limit order</Title>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Source>NYSE Arca: limit order saja, batas harga ±20% · Nasdaq: jenis order terbatas</Source>
      </svg>
    </>,
  ];
  const pages: ReactNode[] = [
    <>
      {/* in the payoff the clock shrinks into the space under the checklist card */}
      <AbsoluteFill style={{transform: `translateY(${110 * ramp(f, T.payoff - 10, T.payoff + 6, ease.inOut)}px) scale(${1 - 0.2 * ramp(f, T.payoff - 10, T.payoff + 6, ease.inOut)})`, transformOrigin: '540px 1010px'}}>
        <Dial f={f} legend={!cover} />
      </AbsoluteFill>
    </>,
    <WhyPage f={f} />,
    <CatchPage f={f} />,
    <Spread f={f} />,
    <WickPage f={f} />,
    <RulePage f={f} />,
  ];
  return (
    <AbsoluteFill style={{background: MK.paper}}>
      <Paper ox={px} oy={-70 * drift(f, Math.min(5, Math.max(0, Math.round(page))))} />
      <AbsoluteFill style={{transform: cover ? 'translateY(100px)' : undefined}}>
      {pages.map((node, i) => {
        const x = i * 1080 + px;
        if (x < -1100 || x > 1100) return null;
        const u = drift(f, i);
        return (
          <AbsoluteFill key={i} style={{transform: `translateX(${x}px) translateY(${-70 * u}px) scale(${1 + 0.09 * u})`, transformOrigin: '50% 20%'}}>
            {node}
          </AbsoluteFill>
        );
      })}
      {fixed.map((node, i) => {
        const x = i * 1080 + px;
        if (x < -1100 || x > 1100) return null;
        return (
          <AbsoluteFill key={`fx${i}`} style={{transform: `translateX(${x}px)`}}>
            {node}
          </AbsoluteFill>
        );
      })}
      <Checklist f={f} />
      </AbsoluteFill>
      {cover ? (
        <div style={{position: 'absolute', left: 90, top: 262, padding: '12px 16px', borderRadius: 12, background: 'rgba(5,11,24,0.92)', lineHeight: 0}}>
          <BrandLogo width={190} style={{opacity: 1}} />
        </div>
      ) : (
        <SeriesTag f={f} at={T.why}>
          SAHAM <span style={{color: MK.yellow}}>23 JAM</span>
        </SeriesTag>
      )}
      {!cover && <CaptionBox f={f} captions={cap} />}
    </AbsoluteFill>
  );
};
