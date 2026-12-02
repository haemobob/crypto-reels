/**
 * buffett-tiga-surat: "Warren Buffett meninggal di usia 96. Bitcoin pernah dia sebut racun tikus kuadrat. Tapi tiga
 * kalimatnya justru pas banget buat crypto hari ini." 0x100x-style editorial: a real photo card with a camera
 * pull-back, a hard flip to off-white for the ₿ coin and the red X, three real letter pages, a 3D coin tower for the
 * scale punch, then each rule on its real letter page and a demonstration (Fear & Greed gauge, ×0 chain, the circle).
 * Seams: polarity flips (cut / flood), handoffs (push / carry), zoom-throughs and a whip.
 * Facts and sources: episodes/buffett-tiga-surat/sources.md.
 */
import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import type * as THREE from 'three';
import {seam} from '../../components/motion';
import {useAssets3D} from '../../three/assets';
import {svgShapes} from '../../three/kit';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {BtcDrop, Tower, type TowerTimes} from './Coins3D';
import data from './data.json';
import {T, track} from './timeline';

const C = {blue: '#1677FF', elec: '#2997FF', light: '#75C7FF', muted: '#A8BDD8', red: '#FF5263', green: '#19D69A', ink: '#101828', off: '#EDEDED', paper: '#FBFBF8', grey: '#4A5568', navy: '#0B1730', bg: '#050B18'};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.inOut) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clamp, easing: e}));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ep = (p: string) => staticFile(`episodes/buffett-tiga-surat/${p}`);
const abs: CSSProperties = {position: 'absolute'};

// ---------------------------------------------------------------------------------------------------------------
// Type: a headline track whose words land on their spoken frames, then hold still.

type Mode = 'rise' | 'punch' | 'blur';
const wordStyle = (mode: Mode, t: number): CSSProperties => {
  if (mode === 'punch') return {opacity: Math.min(1, t * 2.5), transform: `scale(${mix(1.35, 1, t)})`, filter: `blur(${(1 - t) * 6}px)`};
  if (mode === 'blur') return {opacity: t, filter: `blur(${(1 - t) * 10}px)`};
  return {opacity: t, transform: `translateY(${(1 - t) * 34}px)`, filter: `blur(${(1 - t) * 4}px)`};
};

const Words = ({f, words, at, out, left = 90, size = 50, weight = 800, color = '#FFFFFF', accent = {}, mode = 'rise', top, family = fonts.heading, align = 'center', tracking = '-0.02em', lineHeight = 1.08, glue = []}: {f: number; words: string[]; at: number[]; out?: number; left?: number; size?: number; weight?: number; color?: string; accent?: Record<number, string>; mode?: Mode; top: number; family?: string; align?: 'center' | 'left'; tracking?: string; lineHeight?: number; glue?: number[]}) => {
  if (f < at[0] - 2) return null;
  const tout = out === undefined ? 0 : ramp(f, out, out + 7, ease.in);
  if (tout >= 1) return null;
  return (
    <div style={{...abs, left, right: 90, top, textAlign: align, fontFamily: family, fontWeight: weight, fontSize: size, lineHeight, letterSpacing: tracking, color, opacity: 1 - tout, transform: `translateY(${-tout * 26}px)`, filter: tout > 0 ? `blur(${tout * 8}px)` : undefined}}>
      {words.map((w, i) => {
        const t = ramp(f, at[i] - 2, at[i] + 6, ease.out);
        return (
          <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', color: accent[i] ?? color, ...wordStyle(mode, t)}}>
            {w}
            {i < words.length - 1 && !glue.includes(i) ? ' ' : ''}
          </span>
        );
      })}
    </div>
  );
};

const Kicker = ({f, at, out, children, top, color = C.muted, align = 'center', left = 90, size = 26}: {f: number; at: number; out?: number; children: ReactNode; top: number; color?: string; align?: 'center' | 'left'; left?: number; size?: number}) => {
  const t = ramp(f, at, at + 10, ease.out);
  const o = out === undefined ? 0 : ramp(f, out, out + 6, ease.in);
  if (t <= 0 || o >= 1) return null;
  return (
    <div style={{...abs, left, right: 90, top, textAlign: align, fontFamily: fonts.body, fontWeight: 700, fontSize: size, letterSpacing: '0.12em', color, opacity: t * (1 - o), clipPath: `inset(0 ${(1 - t) * 100}% 0 0)`}}>
      {children}
    </div>
  );
};

const Source = ({children, top = 1418, color = C.muted, o = 1}: {children: ReactNode; top?: number; color?: string; o?: number}) => (
  <div style={{...abs, left: 90, right: 90, top, textAlign: 'center', fontFamily: fonts.body, fontWeight: 500, fontSize: 21, lineHeight: 1.35, color, opacity: 0.75 * o}}>{children}</div>
);

// ---------------------------------------------------------------------------------------------------------------
// Ground: a dark studio whose light drifts (the world keeps moving), or the off-white page.

const Studio = ({f}: {f: number}) => {
  const x = 50 + Math.sin(f / 90) * 12;
  const y = 62 + Math.cos(f / 110) * 6;
  return <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 45% at ${x}% ${y}%, #0f2348 0%, ${C.bg} 55%, #000 100%)`}} />;
};

// ---------------------------------------------------------------------------------------------------------------
// S1: the profile card. Camera starts on his face and pulls back; a light dot runs round the card edge.

const CARD = {x: 150, y: 700, w: 780, h: 720};
const Profile = ({f}: {f: number}) => {
  const pull = ramp(f, 0, 42, ease.out);
  const z = mix(2.15, 1, pull) * (1 + 0.035 * ramp(f, 42, T.rat, (t) => t));
  const face: [number, number] = [588, 913];
  const per = 2 * (CARD.w + CARD.h);
  const run = ramp(f, 16, 70, ease.inOut);
  const badge = ramp(f, T.sembilan0 - 2, T.sembilan0 + 8, ease.out);
  return (
    <>
      <div style={{...abs, left: 0, right: 0, top: 664, height: 790, overflow: 'hidden'}}>
        <div style={{...abs, left: 0, top: -664, width: 1080, height: 1920, transformOrigin: `${face[0]}px ${face[1]}px`, transform: `scale(${z})`}}>
          <div style={{...abs, left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 28, overflow: 'hidden', background: 'linear-gradient(180deg, rgba(20,38,72,0.9), rgba(8,16,34,0.95))', boxShadow: '0 40px 90px rgba(0,0,0,0.55), inset 0 0 0 1.5px rgba(117,199,255,0.28)'}}>
            <Img src={ep('buffett-2015.jpg')} style={{...abs, left: 0, top: 0, width: CARD.w, height: 520, objectFit: 'cover', objectPosition: '50% 30%'}} />
            <div style={{...abs, left: 0, right: 0, top: 440, height: 80, background: 'linear-gradient(180deg, rgba(8,16,34,0), rgba(8,16,34,0.9))'}} />
            <div style={{...abs, left: 40, top: 552, fontFamily: fonts.heading, fontWeight: 800, fontSize: 50, color: '#fff', letterSpacing: '-0.02em'}}>Warren E. Buffett</div>
            <div style={{...abs, left: 40, top: 620, fontFamily: fonts.body, fontWeight: 500, fontSize: 28, color: C.muted}}>Berkshire Hathaway, Omaha</div>
            <div style={{...abs, right: 36, top: 560, padding: '10px 18px', borderRadius: 999, background: C.blue, fontFamily: fonts.mono, fontWeight: 700, fontSize: 30, color: '#fff', opacity: badge, transform: `scale(${mix(1.3, 1, badge)})`}}>96 TAHUN</div>
          </div>
          <svg width={1080} height={1920} style={{...abs, inset: 0, overflow: 'visible'}}>
            {run > 0 && run < 1 && (
              <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={28} fill="none" stroke={C.light} strokeWidth={5} strokeDasharray={`150 ${per}`} strokeDashoffset={-run * per} style={{filter: 'drop-shadow(0 0 10px #2997FF) drop-shadow(0 0 22px #1677FF)'}} opacity={Math.sin(run * Math.PI) * 1.2} />
            )}
          </svg>
        </div>
      </div>
      <div style={{...abs, left: 150, right: 150, top: 1470, fontFamily: fonts.body, fontWeight: 500, fontSize: 18, color: C.muted, opacity: 0.6}}>Foto: U.S. International Trade Administration, 2015 (domain publik)</div>
    </>
  );
};

const HookTitle = ({f}: {f: number}) => {
  const t = ramp(f, -4, 9, ease.out);
  return (
    <div style={{...abs, left: 90, right: 90, top: 468, textAlign: 'center', transform: `translateY(${(1 - t) * 40}px)`, filter: `blur(${(1 - t) * 4}px)`}}>
      <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 104, lineHeight: 1, letterSpacing: '-0.035em', color: '#fff'}}>WARREN BUFFETT</div>
      <div style={{marginTop: 16, fontFamily: fonts.mono, fontWeight: 600, fontSize: 44, letterSpacing: '0.04em', color: C.light}}>1930–2026</div>
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// S2: the off-white flip. The ₿ coin drops in; "RACUN TIKUS²" lands word by word; a red X is drawn over the coin.

const COIN_C: [number, number] = [540, 1050];
const RedX = ({f, at, cx = COIN_C[0], cy = COIN_C[1], r = 205, w = 26}: {f: number; at: number; cx?: number; cy?: number; r?: number; w?: number}) => {
  const a = ramp(f, at, at + 6, ease.out);
  const b = ramp(f, at + 4, at + 10, ease.out);
  const L = Math.SQRT2 * 2 * r;
  return (
    <svg width={1080} height={1920} style={{...abs, inset: 0, overflow: 'visible'}}>
      <path d={`M ${cx - r} ${cy - r} L ${cx + r} ${cy + r}`} stroke={C.red} strokeWidth={w} strokeLinecap="round" fill="none" strokeDasharray={L} strokeDashoffset={L * (1 - a)} />
      <path d={`M ${cx + r} ${cy - r} L ${cx - r} ${cy + r}`} stroke={C.red} strokeWidth={w} strokeLinecap="round" fill="none" strokeDasharray={L} strokeDashoffset={L * (1 - b)} />
    </svg>
  );
};

const RatBeat = ({f, symbol}: {f: number; symbol: THREE.Shape[] | null}) => {
  const land = ramp(f, T.rat, T.rat + 12, ease.in);
  return (
    <AbsoluteFill style={{background: C.off}}>
      <div style={{...abs, left: 0, right: 0, top: 0, bottom: 0, transformOrigin: '50% 55%', transform: `scale(${1 + 0.04 * ramp(f, T.rat, T.snap + 10, (t) => t)})`}}>
        <div style={{...abs, left: COIN_C[0] - 190, top: COIN_C[1] + 252, width: 380, height: 50, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(16,24,40,0.28), rgba(16,24,40,0))', opacity: land, transform: `scaleX(${mix(0.4, 1, land)})`}} />
        {symbol && <BtcDrop symbol={symbol} at={T.rat} dimAt={T.kuadrat} style={{left: 0, top: COIN_C[1] - 540}} />}
        <RedX f={f} at={T.kuadrat} />
      </div>
      <Kicker f={f} at={T.rat} top={470} color={C.grey}>BUFFETT SOAL BITCOIN, 2018</Kicker>
      <Words f={f} words={['RACUN', 'TIKUS', '²']} at={[T.racun, T.tikus, T.kuadrat]} glue={[1]} size={124} mode="punch" top={518} color={C.ink} accent={{2: C.red}} />
      <Source top={1404} color={C.grey}>CNBC, 5 Mei 2018: "Bitcoin is probably rat poison squared."</Source>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// S3: the snapback. Flood back to dark from the coin; the coin flips edge-on and three letter pages fan out of it.

const LETTERS = [
  {n: 1, year: '1986', img: 'letters/1986.png', geo: data.letters['1986']},
  {n: 2, year: '2010', img: 'letters/2010.png', geo: data.letters['2010']},
  {n: 3, year: '1996', img: 'letters/1996.png', geo: data.letters['1996']},
];
const CHIP_Y = 1524;
const chipX = (i: number) => 540 + (i - 1) * 300;

export const MiniLetter = ({i, style, stamp = 0}: {i: number; style?: CSSProperties; stamp?: number}) => {
  const L = LETTERS[i];
  return (
    <div style={{...abs, width: 280, height: 370, marginLeft: -140, marginTop: -185, borderRadius: 18, background: C.paper, boxShadow: '0 30px 70px rgba(0,0,0,0.5)', overflow: 'hidden', ...style}}>
      <div style={{...abs, left: 24, top: 22, fontFamily: fonts.body, fontWeight: 700, fontSize: 19, letterSpacing: '0.12em', color: C.grey}}>SURAT BUFFETT</div>
      <div style={{...abs, right: 20, top: 16, width: 46, height: 46, borderRadius: 23, background: C.blue, color: '#fff', fontFamily: fonts.heading, fontWeight: 800, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{L.n}</div>
      <div style={{...abs, left: 22, top: 58, fontFamily: fonts.heading, fontWeight: 800, fontSize: 92, letterSpacing: '-0.04em', color: C.ink}}>{L.year}</div>
      <div style={{...abs, left: 16, right: 16, top: 190, bottom: 16, overflow: 'hidden', borderTop: '1px solid #d9dce2'}}>
        <Img src={ep(L.img)} style={{width: 248 * 1.5, marginLeft: -10, marginTop: 6, opacity: 0.9}} />
      </div>
      {stamp > 0 && (
        <div style={{...abs, right: 18, bottom: 18, width: 92, height: 92, borderRadius: 46, background: C.blue, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(22,119,255,0.45)', opacity: Math.min(1, stamp * 3), transform: `scale(${mix(1.9, 1, stamp)}) rotate(${mix(-24, -8, stamp)}deg)`}}>
          <Img src={ep('bitcoin-symbol.svg')} style={{width: 64, height: 64}} />
        </div>
      )}
    </div>
  );
};

const SnapBeat = ({f}: {f: number}) => {
  const flip = ramp(f, T.snap, T.snap + 8, ease.in);
  const fan = ramp(f, T.snap + 7, T.snap + 22, ease.out);
  const toChips = ramp(f, T.scale - 4, T.scale + 10, ease.inOut);
  return (
    <>
      {flip < 1 && (
        <div style={{...abs, left: COIN_C[0] - 245, top: COIN_C[1] - 245, width: 490, height: 490, borderRadius: '50%', background: 'radial-gradient(circle at 38% 32%, #FFD27A, #F2A33A 55%, #B86E14)', transform: `scaleX(${Math.cos((flip * Math.PI) / 2)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}}>
          <Img src={ep('bitcoin-symbol.svg')} style={{width: 400, height: 400}} />
        </div>
      )}
      {fan > 0 &&
        [0, 1, 2].map((i) => {
          const d = i - 1;
          // After the fan lands the cards keep spreading and lifting (the world never parks).
          const creep = Math.min(1, Math.max(0, (f - T.snap - 22) / Math.max(1, T.scale - T.snap - 26)));
          const x = mix(COIN_C[0], 540 + d * (300 + 34 * creep), fan);
          const y = mix(COIN_C[1], 1040 + Math.abs(d) * 26 - 44 * creep, fan);
          const cx = mix(x, chipX(i), toChips);
          const cy = mix(y, CHIP_Y, toChips);
          const s = mix(mix(0.2, 1, fan), 0.16, toChips);
          return <MiniLetter key={i} i={i} stamp={ramp(f, T.crypto0 + i * 4, T.crypto0 + i * 4 + 7, ease.out)} style={{left: cx, top: cy, transform: `rotate(${d * (7 + 4 * Math.min(1, Math.max(0, (f - T.snap - 22) / 90))) * (1 - toChips)}deg) scale(${s}) scaleX(${Math.min(1, fan * 1.4)})`, opacity: 1 - ramp(f, T.scale + 4, T.scale + 10)}} />;
        })}
      <Words f={f} words={['3', 'KALIMAT']} at={track(['tiga', 'kalimatnya'], T.snap)} out={T.scale - 4} size={128} mode="punch" top={470} accent={{0: C.elec}} />
      <Words f={f} words={['BUAT', 'CRYPTO', 'HARI', 'INI.']} at={track(['buat', 'crypto', 'hari', 'ini'], T.snap)} out={T.scale - 4} size={50} mode="rise" top={612} color={C.muted} accent={{1: '#fff'}} />
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Progress chips: the three letters stay on screen as 1 / 2 / 3 while each rule is told.

const Chips = ({f}: {f: number}) => {
  const born = ramp(f, T.scale + 4, T.scale + 14, ease.out);
  const gone = ramp(f, T.pay - 2, T.pay + 8, ease.in);
  // While the coin column climbs through the bottom of the frame, the chips step down out of its way.
  const away = ramp(f, T.naik - 4, T.naik + 6, ease.in) * (1 - ramp(f, T.kali0 + 22, T.kali0 + 32, ease.out));
  if (born <= 0 || gone >= 1) return null;
  const starts = [T.r1, T.r2, T.r3];
  return (
    <>
      {LETTERS.map((L, i) => {
        const active = f >= starts[i] && (i === 2 || f < starts[i + 1]);
        const done = i < 2 && f >= starts[i + 1];
        const lit = ramp(f, starts[i] - 4, starts[i] + 6, ease.out) * (done ? 0.0 : 1);
        return (
          <div key={i} style={{...abs, left: chipX(i) - 128, top: CHIP_Y - 28, width: 256, height: 56, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontFamily: fonts.body, fontWeight: 700, fontSize: 24, letterSpacing: '0.06em', color: active ? '#fff' : done ? C.light : C.muted, background: `rgba(22,119,255,${0.06 + 0.86 * lit})`, boxShadow: `inset 0 0 0 1.5px rgba(117,199,255,${active ? 0.0 : 0.32})`, opacity: born * (1 - gone) * (1 - away) * (active || done ? 1 : 0.7), transform: `translateY(${away * 90}px) scale(${mix(0.7, 1, born)})`}}>
            {done ? <Check size={22} color={C.light} /> : <span style={{fontFamily: fonts.heading, fontWeight: 800}}>{L.n}</span>}
            <span>SURAT {L.year}</span>
          </div>
        );
      })}
    </>
  );
};

const Check = ({size, color, t = 1, width = 4}: {size: number; color: string; t?: number; width?: number}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
    <path d="M4 12.5 L9.5 18 L20 6" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={26} strokeDashoffset={26 * (1 - t)} />
  </svg>
);

// ---------------------------------------------------------------------------------------------------------------
// S4: the scale punch. 3D tower on the left, the number column on the right.

const towerTimes: TowerTimes = {start: T.scale - 2, grow: T.naik, full: T.kali0 + 2, reveal: T.kali0 + 4, end: T.r1 + 18};

const ScaleText = ({f}: {f: number}) => {
  const t = ramp(f, T.lima0 - 2, T.kali0 + 2, ease.out);
  const land = ramp(f, T.kali0 + 2, T.kali0 + 8, ease.out);
  const shown = Math.round(mix(1, 55024, Math.pow(t, 2.2))).toLocaleString('id-ID');
  return (
    <>
      <Kicker f={f} at={T.berkshire - 2} top={776} left={600} align="left">SAHAM BERKSHIRE</Kicker>
      <Kicker f={f} at={T.berkshire + 4} top={816} left={600} align="left" color={C.light} size={24}>1965–2024</Kicker>
      {f >= T.lima0 - 2 && (
        <div style={{...abs, left: 596, top: 862, fontFamily: fonts.heading, fontWeight: 800, fontSize: 100, lineHeight: 1, letterSpacing: '-0.04em', color: '#fff', fontVariantNumeric: 'tabular-nums', filter: t < 1 ? `blur(${(1 - t) * 3}px)` : undefined, transform: `scale(${mix(1.12, 1, land)})`, transformOrigin: '0% 50%'}}>
          {shown}
          <span style={{color: C.elec}}>×</span>
        </div>
      )}
      <Words f={f} words={['KALI', 'LIPAT']} at={[T.kali0, T.kali0 + 3]} size={46} top={998} left={600} align="left" mode="rise" />
      <Words f={f} words={['DALAM', '60', 'TAHUN']} at={track(['dalam', 'enam', 'tahun'], T.kali0)} size={46} top={1056} left={600} align="left" mode="rise" color={C.light} />
      {f >= T.scale && f < T.naik + 6 && (
        <div style={{...abs, left: 265, top: 1130, width: 160, textAlign: 'center', fontFamily: fonts.mono, fontWeight: 700, fontSize: 32, color: C.light, opacity: ramp(f, T.scale + 2, T.scale + 10) * (1 - ramp(f, T.naik, T.naik + 6))}}>1965</div>
      )}
      <Source o={ramp(f, T.kali0 + 24, T.kali0 + 34)}>Nilai per saham +5.502.284% (1964–2024), surat Berkshire 2024. Koin: ilustrasi.</Source>
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Letter cards: the real page in a fixed window, then a zoom into the narrated sentence and a highlighter sweep.

type Rect = {x: number; y: number; w: number; h: number};
const LCARD = {x: 90, w: 900, head: 72, pad: 30};

const letterGeo = (i: number, top: number) => {
  const L = LETTERS[i];
  const s = (LCARD.w - LCARD.pad * 2) / L.geo.width;
  const h = L.geo.height * s;
  return {L, s, h, top, height: LCARD.head + h + LCARD.pad, img: {x: LCARD.x + LCARD.pad, y: top + LCARD.head}};
};

/** Screen position of an image-space point after the in-window zoom `z` about image-space point `o`. */
const zoomed = (g: ReturnType<typeof letterGeo>, p: [number, number], o: [number, number], z: number): [number, number] => [g.img.x + (o[0] + (p[0] - o[0]) * z) * g.s, g.img.y + (o[1] + (p[1] - o[1]) * z) * g.s];

const LetterCard = ({f, i, top, zoom, origin, sweep, sub}: {f: number; i: number; top: number; zoom: number; origin: [number, number]; sweep: number[]; sub: string}) => {
  const g = letterGeo(i, top);
  const rects = g.L.geo.rects as Rect[];
  return (
    <div style={{...abs, left: LCARD.x, top, width: LCARD.w, height: g.height, borderRadius: 20, background: C.paper, boxShadow: '0 40px 90px rgba(0,0,0,0.55)', overflow: 'hidden'}}>
      <div style={{...abs, left: 28, top: 22, display: 'flex', alignItems: 'center', gap: 14}}>
        <div style={{width: 40, height: 40, borderRadius: 20, background: C.blue, color: '#fff', fontFamily: fonts.heading, fontWeight: 800, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{g.L.n}</div>
        <div style={{fontFamily: fonts.body, fontWeight: 800, fontSize: 24, letterSpacing: '0.08em', color: C.ink}}>SURAT BUFFETT {g.L.year}</div>
      </div>
      <div style={{...abs, right: 28, top: 30, fontFamily: fonts.body, fontWeight: 500, fontSize: 19, color: C.grey}}>{sub}</div>
      <div style={{...abs, left: LCARD.pad, top: LCARD.head, width: LCARD.w - LCARD.pad * 2, height: g.h, overflow: 'hidden', borderTop: '1px solid #e2e4ea'}}>
        <div style={{...abs, left: 0, top: 0, width: g.L.geo.width * g.s, height: g.h, transformOrigin: `${origin[0] * g.s}px ${origin[1] * g.s}px`, transform: `scale(${zoom})`}}>
          <Img src={ep(g.L.img)} style={{...abs, left: 0, top: 0, width: g.L.geo.width * g.s, height: g.h}} />
          {rects.map((r, k) => {
            const p = sweep[k] ?? 0;
            if (p <= 0) return null;
            return <div key={k} style={{...abs, left: r.x * g.s - 3, top: r.y * g.s + 1, width: r.w * g.s * p + 6, height: r.h * g.s, background: 'rgba(22,119,255,0.30)', mixBlendMode: 'multiply', borderRadius: 3}} />;
          })}
        </div>
      </div>
    </div>
  );
};

/** Sweep progress per rect across [a, b], rect by rect in reading order (by width share). */
const sweepAcross = (f: number, a: number, b: number, rects: Rect[], ks = rects.map((_, k) => k)) => {
  const total = ks.reduce((s, k) => s + rects[k].w, 0);
  let acc = 0;
  const out = rects.map(() => 0);
  for (const k of ks) {
    const s0 = a + ((b - a) * acc) / total;
    acc += rects[k].w;
    const s1 = a + ((b - a) * acc) / total;
    out[k] = ramp(f, s0, s1, (t) => t);
  }
  return out;
};

const rectsOf = (i: number) => LETTERS[i].geo.rects as Rect[];
const centerOf = (rs: Rect[]): [number, number] => {
  const x0 = Math.min(...rs.map((r) => r.x));
  const x1 = Math.max(...rs.map((r) => r.x + r.w));
  const y0 = Math.min(...rs.map((r) => r.y));
  const y1 = Math.max(...rs.map((r) => r.y + r.h));
  return [(x0 + x1) / 2, (y0 + y1) / 2];
};

// S5: rule 1 on the 1986 page.
const R1_TOP = 772;
const R1_O = centerOf(rectsOf(0));
const r1Zoom = (f: number) => mix(1, 1.32, ramp(f, T.takut0 - 2, T.takut0 + 12, ease.out));
/** "fearful" in the 1986 crop: rect 0 starts at "be fearful when…" (≈20.8 px per character). */
const FEARFUL: [number, number] = [rectsOf(0)[0].x + 3 * 20.8 + 73, rectsOf(0)[0].y + rectsOf(0)[0].h / 2];

const Rule1 = ({f}: {f: number}) => {
  const rs = rectsOf(0);
  const sweep = [ramp(f, T.takut0, T.serakah1 - 2, (t) => t), ramp(f, T.serakah1 + 2, T.takut1 + 8, (t) => t)];
  void rs;
  return (
    <>
      <div style={{...abs, inset: 0, transformOrigin: '50% 60%', transform: `scale(${1 + 0.03 * ramp(f, T.r1, T.fng, (t) => t)})`}}>
        <LetterCard f={f} i={0} top={R1_TOP} zoom={r1Zoom(f)} origin={R1_O} sweep={sweep} sub="berkshirehathaway.com" />
      </div>
    </>
  );
};
const Rule1Text = ({f}: {f: number}) => (
  <>
    <Words f={f} words={['TAKUT', 'SAAT', 'ORANG', 'LAIN', 'SERAKAH,']} at={track(['takut', 'saat', 'orang', 'lain', 'serakah'], T.r1)} out={T.fng - 6} size={52} top={474} accent={{0: C.elec}} mode="rise" />
    <Words f={f} words={['SERAKAH', 'SAAT', 'ORANG', 'LAIN', 'TAKUT.']} at={track(['serakah', 'saat', 'orang', 'lain', 'takut'], T.serakah1 - 1)} out={T.fng - 6} size={52} top={538} accent={{4: C.elec}} mode="blur" />
  </>
);

// ---------------------------------------------------------------------------------------------------------------
// S6–S7: the real Fear & Greed reading, then "not an automatic buy signal": emotion reaches for BELI and is locked out.

const G = {cx: 540, cy: 1120, r: 330};
const gAng = (v: number) => Math.PI + (v / 100) * Math.PI;
const gPt = (v: number, r: number): [number, number] => [G.cx + Math.cos(gAng(v)) * r, G.cy + Math.sin(gAng(v)) * r];
const arcD = (v0: number, v1: number, r: number) => {
  const [x0, y0] = gPt(v0, r);
  const [x1, y1] = gPt(v1, r);
  return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`;
};
const SEGS: Array<[number, number, string]> = [[0, 25, C.red], [25, 45, '#FF9AA2'], [45, 55, '#5B6B85'], [55, 75, '#7BE3C0'], [75, 100, C.green]];

const needleValue = (f: number) => {
  const a = T.dua0 - 6;
  if (f < a) return 50 + Math.sin(f / 7) * 1.5;
  const t = (f - a) / 18;
  if (t >= 1) return 12 + Math.sin((f - a) / 9) * 0.4;
  // Damped swing 50 → 12 (overshoot to ~6).
  return 12 + 38 * Math.exp(-4.2 * t) * Math.cos(t * Math.PI * 1.6);
};

const Gauge = ({f}: {f: number}) => {
  const draw = ramp(f, T.fng - 2, T.fng + 16, ease.out);
  const v = needleValue(f);
  const [nx, ny] = gPt(v, G.r - 70);
  const num = ramp(f, T.dua0 - 6, T.dua0 + 4, ease.out);
  const ex = ramp(f, T.ekstrem - 2, T.ekstrem + 8, ease.out);
  const L = Math.PI * G.r;
  return (
    <svg width={1080} height={1920} style={{...abs, inset: 0, overflow: 'visible'}}>
      {SEGS.map(([a, b, col], k) => {
        const seg = (b - a) / 100;
        const local = Math.min(1, Math.max(0, (draw - a / 100) / seg));
        return <path key={k} d={arcD(a + 0.6, b - 0.6, G.r)} stroke={col} strokeWidth={46} fill="none" strokeDasharray={L * seg} strokeDashoffset={L * seg * (1 - local)} opacity={0.95} />;
      })}
      {[0, 25, 50, 75, 100].map((t) => {
        const [x, y] = gPt(t, G.r + 52);
        return <text key={t} x={x} y={y + 8} textAnchor="middle" fontFamily={fonts.mono} fontWeight={600} fontSize={24} fill={C.muted} opacity={draw}>{t}</text>;
      })}
      <text x={G.cx - G.r} y={G.cy + 56} textAnchor="middle" fontFamily={fonts.body} fontWeight={700} fontSize={22} letterSpacing="0.08em" fill={C.red} opacity={draw}>TAKUT</text>
      <text x={G.cx + G.r} y={G.cy + 56} textAnchor="middle" fontFamily={fonts.body} fontWeight={700} fontSize={22} letterSpacing="0.08em" fill={C.green} opacity={draw}>SERAKAH</text>
      <line x1={G.cx} y1={G.cy} x2={nx} y2={ny} stroke="#fff" strokeWidth={10} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 8px rgba(117,199,255,0.8))'}} opacity={draw} />
      <circle cx={G.cx} cy={G.cy} r={22} fill="#fff" opacity={draw} />
      <text x={G.cx} y={G.cy + 150} textAnchor="middle" fontFamily={fonts.mono} fontWeight={800} fontSize={150} fill="#fff" opacity={num} style={{filter: `blur(${(1 - num) * 4}px)`}}>
        {num > 0 ? Math.round(mix(50, 12, num)) : ''}
      </text>
      <text x={G.cx} y={G.cy + 222} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={46} letterSpacing="0.02em" fill={C.red} opacity={ex}>TAKUT EKSTREM</text>
    </svg>
  );
};

const Cursor = ({x, y, press}: {x: number; y: number; press: number}) => (
  <div style={{...abs, left: x, top: y, transform: `scale(${1 - 0.12 * press})`, transformOrigin: '0 0'}}>
    <svg width={64} height={80} viewBox="0 0 32 40" style={{display: 'block', filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.6))'}}>
      <path d="M2 2 L2 32 L10 25 L15 37 L20 35 L15 23 L26 23 Z" fill="#fff" stroke="#0B1730" strokeWidth={2} strokeLinejoin="round" />
    </svg>
    <div style={{...abs, left: 52, top: 60, whiteSpace: 'nowrap', padding: '8px 16px', borderRadius: 999, background: C.red, color: '#fff', fontFamily: fonts.body, fontWeight: 800, fontSize: 24, letterSpacing: '0.06em'}}>EMOSI PASAR</div>
  </div>
);

const Lock = ({t}: {t: number}) => (
  <svg width={110} height={110} viewBox="0 0 44 44" style={{display: 'block', transform: `translateY(${(1 - t) * -60}px) scale(${mix(1.4, 1, t)})`, opacity: Math.min(1, t * 2)}}>
    <circle cx={22} cy={22} r={21} fill={C.blue} />
    <rect x={13} y={20} width={18} height={14} rx={3} fill="#fff" />
    <path d="M16 20 V16 a6 6 0 0 1 12 0 V20" fill="none" stroke="#fff" strokeWidth={3} />
  </svg>
);

const BUTTON = {x: 540, y: 1232, w: 440, h: 124};
const GaugeBeat = ({f}: {f: number}) => {
  const shrink = ramp(f, T.r1x - 4, T.r1x + 12, ease.out);
  const gs = mix(1, 0.56, shrink);
  const gy = mix(0, 880 - G.cy, shrink);
  const btn = ramp(f, T.r1x + 4, T.r1x + 16, ease.out);
  const lockAt = T.ngeklik - 2;
  const lock = ramp(f, lockAt, lockAt + 8, ease.out);
  const go = ramp(f, T.emosi0 - 2, lockAt, ease.inOut);
  const back = ramp(f, lockAt + 2, lockAt + 14, ease.out);
  const start: [number, number] = [250, 930];
  const end: [number, number] = [BUTTON.x - 40, BUTTON.y - 10];
  const cx = mix(mix(start[0], end[0], go), 230, back);
  const cy = mix(mix(start[1], end[1], go) - Math.sin(go * Math.PI) * 60, 1010, back);
  const press = f >= lockAt - 2 && f < lockAt + 4 ? 1 : 0;
  return (
    <>
      <div style={{...abs, inset: 0, transformOrigin: `${G.cx}px ${G.cy}px`, transform: `translateY(${gy}px) scale(${gs})`}}>
        <Gauge f={f} />
      </div>
      {btn > 0 && (
        <div style={{...abs, left: BUTTON.x - BUTTON.w / 2, top: BUTTON.y - BUTTON.h / 2, width: BUTTON.w, height: BUTTON.h, borderRadius: BUTTON.h / 2, background: lock > 0.5 ? '#26344d' : C.green, color: lock > 0.5 ? C.muted : '#04130d', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: fonts.heading, fontWeight: 800, fontSize: 60, letterSpacing: '0.04em', opacity: btn, transform: `scale(${mix(0.6, 1, btn)})`, boxShadow: lock > 0.5 ? 'none' : '0 0 60px rgba(25,214,154,0.35)'}}>
          BELI
          <div style={{...abs, right: -34, top: -40}}>{lock > 0 && <Lock t={lock} />}</div>
        </div>
      )}
      {f >= T.emosi0 - 2 && <Cursor x={cx} y={cy} press={press} />}
    </>
  );
};
const GaugeText = ({f}: {f: number}) => (
  <>
    <Kicker f={f} at={T.fng} out={T.r1x - 6} top={474}>INDEKS FEAR &amp; GREED CRYPTO</Kicker>
    <Words f={f} words={['AWAL', 'DESEMBER', '2026']} at={[T.fng, T.fng + 4, T.fng + 8]} out={T.r1x - 6} size={64} top={518} mode="punch" />
    {f >= T.fng && f < T.r1x && <Source o={ramp(f, T.ekstrem, T.ekstrem + 10)}>19 Nov–2 Des 2026: setiap hari di angka 10–19. Sumber: alternative.me, Crypto Fear &amp; Greed Index.</Source>}
    <Words f={f} words={['BUKAN', 'SINYAL', 'BELI', 'OTOMATIS.']} at={track(['bukan', 'sinyal', 'beli', 'otomatis'], T.r1x)} out={T.intinya - 6} size={60} top={500} accent={{0: C.elec}} mode="punch" />
    <Words f={f} words={['JANGAN', 'BIARIN', 'EMOSI', 'PASAR', 'NGEKLIK', 'BUAT', 'LO.']} at={track(['jangan', 'biarin', 'emosi', 'pasar', 'ngeklik', 'buat', 'lo'], T.intinya)} out={T.r2 - 4} size={54} top={474} accent={{2: C.red, 3: C.red}} mode="rise" />
  </>
);

// ---------------------------------------------------------------------------------------------------------------
// S8: rule 2 on the 2010 page (a giant "2" hands off to the card's badge).

const R2_TOP = 840;
const R2_O = centerOf(rectsOf(1));
const Rule2 = ({f}: {f: number}) => {
  const big = ramp(f, T.r2, T.r2 + 10, ease.out);
  const toCard = ramp(f, T.surat1 - 8, T.surat1 + 4, ease.inOut);
  const cardIn = ramp(f, T.surat1 - 4, T.surat1 + 8, ease.out);
  const rs = rectsOf(1);
  const sweep = sweepAcross(f, T.deretan, T.nol0 + 4, rs);
  const zoom = mix(1, 1.18, ramp(f, T.deretan - 4, T.deretan + 14, ease.inOut));
  return (
    <>
      {toCard < 1 && (
        <div style={{...abs, left: mix(240, LCARD.x + 48, toCard), top: mix(1050, R2_TOP + 42, toCard), transform: `translate(-50%, -50%) scale(${mix(1, 0.08, toCard) * mix(0.8, 1, big) * (1 + 0.04 * ramp(f, T.r2, T.surat1, (t) => t))})`, transformOrigin: '50% 50%', fontFamily: fonts.heading, fontWeight: 800, fontSize: 560, lineHeight: 1, color: 'transparent', WebkitTextStroke: `6px ${C.elec}`, opacity: big}}>
          2
        </div>
      )}
      {cardIn > 0 && (
        <div style={{...abs, inset: 0, opacity: cardIn, transform: `translateY(${(1 - cardIn) * 50}px) scale(${1 + 0.03 * ramp(f, T.surat1, T.liq, (t) => t)})`, transformOrigin: '50% 55%'}}>
          <LetterCard f={f} i={1} top={R2_TOP} zoom={zoom} origin={R2_O} sweep={sweep} sub="berkshirehathaway.com · hlm. 21" />
        </div>
      )}
    </>
  );
};
const Rule2Text = ({f}: {f: number}) => (
  <>
    <Words f={f} words={['ATURAN', 'KEDUA:', 'PALING', 'MAHAL', 'KALAU', 'DILANGGAR.']} at={track(['aturan', 'kedua', 'paling', 'mahal', 'kalau', 'dilanggar'], T.r2)} out={T.deretan - 8} size={60} top={480} accent={{3: C.red}} mode="rise" />
    <Words f={f} words={['DERETAN', 'ANGKA', 'POSITIF,', 'SEBAGUS', 'APA', 'PUN,', 'LENYAP', 'KALAU', 'DIKALI', 'SATU', 'NOL.']} at={track(['deretan', 'angka', 'positif', 'sebagus', 'apa', 'pun', 'lenyap', 'kalau', 'dikali', 'satu', 'nol'], T.deretan - 1)} out={T.liq - 6} size={52} top={474} accent={{6: C.elec, 10: C.red}} mode="blur" />
  </>
);

// ---------------------------------------------------------------------------------------------------------------
// S9: the ×0 chain (ILUSTRASI). Ten winning multipliers roll a balance up while the camera tracks along the chain;
// ×0 slams in and everything falls to zero.

const MULTS = [1.2, 1.3, 1.15, 1.25, 1.1, 1.3, 1.2, 1.15, 1.25, 1.2];
const CHAIN_Y = 1150;
const STEP = 196;
const CHAIN_X0 = 300;
const chainTimes = () => {
  const a = T.sepuluh1;
  const b = T.sekali - 6;
  return MULTS.map((_, i) => Math.round(a + ((b - a) * i) / (MULTS.length - 1)));
};
const balanceAt = (f: number, times: number[]) => {
  let v = 100;
  times.forEach((t, i) => {
    v *= mix(1, MULTS[i], ramp(f, t, t + 6, ease.out));
  });
  return v;
};

const Chain = ({f}: {f: number}) => {
  const times = chainTimes();
  const zeroAt = T.sekali;
  const fallAt = T.semuanya - 2;
  const landed = times.filter((t) => f >= t).length;
  const xZero = CHAIN_X0 + MULTS.length * STEP + 30;
  // Camera tracks the newest chip (kept near x 760), then settles on the ×0 (centred at x 760).
  void landed;
  const smoothPan = (k: number) => {
    // Ease toward the target: sample the target a few frames back and average (deterministic smoothing).
    let s = 0;
    for (let d = 0; d < 6; d++) {
      const g = k - d;
      const l = times.filter((t) => g >= t).length;
      const tg = g >= zeroAt - 4 ? 660 - xZero : 760 - (CHAIN_X0 + Math.max(0, l - 1) * STEP);
      s += Math.min(0, tg);
    }
    return s / 6;
  };
  const px = smoothPan(f);
  const shake = f >= zeroAt && f < zeroAt + 8 ? Math.sin(f * 2.3) * 9 * (1 - (f - zeroAt) / 8) : 0;
  const zero = ramp(f, zeroAt - 1, zeroAt + 5, ease.out);
  const open = ramp(f, T.liq + 2, T.liq + 12, ease.out);
  return (
    <div style={{...abs, inset: 0, transform: `translateX(${shake}px)`}}>
      <div style={{...abs, left: 0, top: 0, width: 4000, height: 1920, transform: `translateX(${px}px)`}}>
        <svg width={4000} height={1920} style={{...abs, inset: 0}}>
          <line x1={180} y1={CHAIN_Y} x2={180 + (xZero + 60 - 180) * open} y2={CHAIN_Y} stroke={C.light} strokeOpacity={0.3} strokeWidth={3} strokeDasharray="10 12" />
        </svg>
        <div style={{...abs, left: 100, top: CHAIN_Y - 62, width: 170, height: 124, borderRadius: 22, background: 'rgba(11,23,48,0.9)', boxShadow: 'inset 0 0 0 2px rgba(117,199,255,0.45)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: open}}>
          <div style={{fontFamily: fonts.body, fontWeight: 700, fontSize: 19, letterSpacing: '0.1em', color: C.muted}}>MODAL</div>
          <div style={{fontFamily: fonts.mono, fontWeight: 800, fontSize: 44, color: '#fff'}}>100</div>
        </div>
        {MULTS.map((m, i) => {
          const t = ramp(f, times[i] - 2, times[i] + 6, ease.out);
          if (t <= 0) return null;
          const fall = ramp(f, fallAt + (MULTS.length - 1 - i) * 1.2, fallAt + (MULTS.length - 1 - i) * 1.2 + 14, ease.in);
          return (
            <div key={i} style={{...abs, left: CHAIN_X0 + i * STEP, top: CHAIN_Y - 50 + (1 - t) * -70 + fall * 520, width: 170, height: 100, borderRadius: 20, background: 'rgba(25,214,154,0.14)', boxShadow: `inset 0 0 0 2px ${C.green}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: fonts.mono, fontWeight: 800, fontSize: 40, color: C.green, opacity: t * (1 - fall), transform: `scale(${mix(1.25, 1, t)}) rotate(${fall * (i % 2 ? 24 : -18)}deg)`, filter: fall > 0 ? `grayscale(${fall}) blur(${fall * 3}px)` : undefined}}>
              ×{m.toLocaleString('id-ID')}
            </div>
          );
        })}
        {zero > 0 && (
          <div style={{...abs, left: xZero, top: CHAIN_Y - 66, width: 200, height: 132, borderRadius: 24, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: fonts.mono, fontWeight: 800, fontSize: 64, color: '#fff', opacity: Math.min(1, zero * 2), transform: `scale(${mix(1.8, 1, zero)})`, boxShadow: '0 0 70px rgba(255,82,99,0.55)'}}>×0</div>
        )}
      </div>
    </div>
  );
};

const BAL_C: [number, number] = [540, 830];
const Balance = ({f}: {f: number}) => {
  const times = chainTimes();
  const up = balanceAt(f, times);
  const crash = ramp(f, T.semuanya - 2, T.nol2 + 2, ease.in);
  const v = Math.round(up * (1 - crash));
  const red = f >= T.semuanya - 2;
  const o = ramp(f, T.liq + 2, T.liq + 12, ease.out);
  const stamp = ramp(f, T.nol2 + 2, T.nol2 + 8, ease.out);
  return (
    <>
      <div style={{...abs, left: 0, right: 0, top: 712, textAlign: 'center', fontFamily: fonts.body, fontWeight: 700, fontSize: 24, letterSpacing: '0.12em', color: C.muted, opacity: o}}>SALDO</div>
      <div style={{...abs, left: 0, right: 0, top: BAL_C[1] - 84, textAlign: 'center', fontFamily: fonts.mono, fontWeight: 800, fontSize: 150, lineHeight: 1, color: red ? C.red : '#fff', fontVariantNumeric: 'tabular-nums', opacity: o}}>{v}</div>
      {stamp > 0 && (
        <div style={{...abs, left: 540, top: 1000, transform: `translate(-50%, -50%) rotate(-8deg) scale(${mix(1.6, 1, stamp)})`, opacity: Math.min(1, stamp * 2), padding: '14px 34px', border: `8px solid ${C.red}`, borderRadius: 16, fontFamily: fonts.heading, fontWeight: 800, fontSize: 84, letterSpacing: '0.04em', color: C.red}}>LIKUIDASI</div>
      )}
      <div style={{...abs, right: 90, top: 1300, padding: '6px 14px', borderRadius: 8, boxShadow: `inset 0 0 0 1.5px ${C.muted}`, fontFamily: fonts.body, fontWeight: 700, fontSize: 20, letterSpacing: '0.12em', color: C.muted, opacity: o * 0.9}}>ILUSTRASI</div>
    </>
  );
};
const LiqText = ({f}: {f: number}) => (
  <>
    <Words f={f} words={['DI', 'CRYPTO,', 'NOL', 'ITU', 'NAMANYA']} at={track(['di', 'crypto', 'nol', 'itu', 'namanya'], T.liq)} out={T.sepuluh1 - 6} size={44} top={470} color={C.muted} mode="rise" />
    <Words f={f} words={['LIKUIDASI.']} at={[T.likuidasi]} out={T.sepuluh1 - 6} size={108} top={530} color={C.red} mode="punch" />
    <Words f={f} words={['SEPULUH', 'KALI', 'UNTUNG,']} at={track(['sepuluh', 'kali', 'untung'], T.sepuluh1)} out={T.sekali - 6} size={54} top={474} accent={{2: C.green}} mode="rise" />
    <Words f={f} words={['DIPUTAR', 'TERUS', 'PAKAI', 'LEVERAGE.']} at={track(['diputar', 'terus', 'pakai', 'leverage'], T.sepuluh1)} out={T.sekali - 6} size={54} top={540} mode="blur" />
    <Words f={f} words={['SEKALI', 'KENA,', 'SEMUANYA', 'NOL.']} at={track(['sekali', 'kena', 'semuanya', 'nol'], T.sekali)} out={T.r3 - 4} size={60} top={500} accent={{3: C.red}} mode="punch" />
  </>
);

// ---------------------------------------------------------------------------------------------------------------
// S10–S11: rule 3 on the 1996 page, then the circle: a hype coin bounces off its edge.

const R3_TOP = 790;
const R3_O = centerOf(rectsOf(2));
const RING = {cx: 540, cy: 1060, r: 300};
const ringPt = (deg: number, r = RING.r): [number, number] => [RING.cx + Math.cos((deg * Math.PI) / 180) * r, RING.cy + Math.sin((deg * Math.PI) / 180) * r];

const Token = ({x, y, r = 54, t = 1}: {x: number; y: number; r?: number; t?: number}) => (
  <div style={{...abs, left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, background: 'radial-gradient(circle at 35% 30%, #1b3466, #0B1730)', boxShadow: `inset 0 0 0 3px ${C.light}, 0 12px 30px rgba(0,0,0,0.45)`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: t, transform: `scale(${mix(0.5, 1, t)})`}}>
    <Check size={r} color={C.light} t={t} width={3.4} />
  </div>
);

const Flame = ({size}: {size: number}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
    <path d="M12 2 C13 6 17 8 17 13.5 A5 5 0 0 1 7 13.5 C7 10.5 9 9.5 9.5 7 C11 8.5 11.2 10 11 11.5 C12.8 10 13 6 12 2 Z" fill="#fff" />
  </svg>
);

const Rule3 = ({f}: {f: number}) => {
  const rs = rectsOf(2);
  const cardOut = ramp(f, T.lingkaran0 - 8, T.lingkaran0 + 2, ease.out);
  const sweep = sweepAcross(f, T.nggak0, T.batas + 10, rs);
  const zoom = mix(1, 1.16, ramp(f, T.nggak0 - 4, T.nggak0 + 14, ease.inOut));
  const ringT = ramp(f, T.lingkaran0 + 2, T.lingkaran0 + 18, ease.out);
  const L = 2 * Math.PI * RING.r;
  // The hype coin: flies at the ring, hits its edge, bounces back out.
  const hitAt = T.rame + 4;
  const contact = ringPt(-40, RING.r + 66);
  const startP: [number, number] = [1180, 560];
  const outP: [number, number] = [905, 735];
  const go = ramp(f, T.koin - 4, hitAt, ease.in);
  const back = ramp(f, hitAt, hitAt + 14, ease.out);
  const hx = mix(mix(startP[0], contact[0], go), outP[0], back);
  const hy = mix(mix(startP[1], contact[1], go), outP[1], back);
  const hit = f >= hitAt ? Math.max(0, 1 - (f - hitAt) / 14) : 0;
  const shrink = ramp(f, T.pay - 2, T.pay + 12, ease.inOut);
  return (
    <>
      {cardOut < 1 && (
        <div style={{...abs, inset: 0, transform: `scale(${(1 + 0.03 * ramp(f, T.r3, T.lingkaran0, (t) => t)) * mix(1, 0.86, cardOut)})`, opacity: 1 - cardOut, filter: cardOut > 0 ? `blur(${cardOut * 10}px)` : undefined, transformOrigin: '50% 52%'}}>
          <LetterCard f={f} i={2} top={R3_TOP} zoom={zoom} origin={R3_O} sweep={sweep} sub="berkshirehathaway.com" />
        </div>
      )}
      {ringT > 0 && (
        <div style={{...abs, inset: 0, transformOrigin: `${RING.cx}px ${RING.cy}px`, transform: `translate(${mix(0, 176 - RING.cx, shrink)}px, ${mix(0, 1244 - RING.cy, shrink)}px) scale(${mix(1 + 0.04 * ramp(f, T.lingkaran0, T.pay, (t) => t), 0.16, shrink)})`, opacity: 1 - ramp(f, T.ngerti1 - 8, T.ngerti1 - 2)}}>
          <svg width={1080} height={1920} style={{...abs, inset: 0, overflow: 'visible'}}>
            <circle cx={RING.cx} cy={RING.cy} r={RING.r} fill="rgba(22,119,255,0.06)" stroke={C.elec} strokeWidth={10} strokeDasharray={L} strokeDashoffset={L * (1 - ringT)} transform={`rotate(-90 ${RING.cx} ${RING.cy})`} style={{filter: 'drop-shadow(0 0 14px rgba(41,151,255,0.8))'}} />
            {hit > 0 && <path d={`M ${ringPt(-62)[0]} ${ringPt(-62)[1]} A ${RING.r} ${RING.r} 0 0 1 ${ringPt(-18)[0]} ${ringPt(-18)[1]}`} stroke={C.red} strokeWidth={16} fill="none" strokeLinecap="round" opacity={hit} style={{filter: 'drop-shadow(0 0 16px rgba(255,82,99,0.9))'}} />}
          </svg>
          <div style={{...abs, left: 0, right: 0, top: RING.cy - 200, textAlign: 'center', fontFamily: fonts.body, fontWeight: 700, fontSize: 24, letterSpacing: '0.12em', color: C.muted, opacity: ramp(f, T.lingkaran0 + 8, T.lingkaran0 + 16)}}>YANG LO PAHAMI</div>
          <Token x={430} y={1080} t={ramp(f, T.lingkaran0 + 8, T.lingkaran0 + 16, ease.out)} />
          <Token x={650} y={1080} t={ramp(f, T.lingkaran0 + 11, T.lingkaran0 + 19, ease.out)} />
          <Token x={540} y={1210} t={ramp(f, T.lingkaran0 + 14, T.lingkaran0 + 22, ease.out)} />
          <div style={{...abs, left: 0, right: 0, top: RING.cy + RING.r + 26, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, fontSize: 34, letterSpacing: '0.02em', color: C.light, opacity: ramp(f, T.lingkaran0 + 4, T.lingkaran0 + 14) * (1 - shrink)}}>LINGKARAN PEMAHAMAN</div>
        </div>
      )}
      {f >= T.koin - 4 && f < T.pay + 6 && (
        <div style={{...abs, left: hx - 64, top: hy - 64, width: 128, height: 128, opacity: 1 - ramp(f, T.pay - 4, T.pay + 4)}}>
          <div style={{...abs, inset: 0, borderRadius: 64, background: 'radial-gradient(circle at 35% 30%, #FF9A5A, #FF5263 70%)', boxShadow: '0 0 50px rgba(255,82,99,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${back * 40}deg)`}}>
            <Flame size={70} />
          </div>
          <div style={{...abs, left: -26, top: 140, whiteSpace: 'nowrap', padding: '6px 14px', borderRadius: 999, background: C.red, color: '#fff', fontFamily: fonts.body, fontWeight: 800, fontSize: 22, letterSpacing: '0.08em'}}>LAGI RAME</div>
        </div>
      )}
    </>
  );
};
const Rule3Text = ({f}: {f: number}) => (
  <>
    <Words f={f} words={['LO', 'NGGAK', 'PERLU', 'NGERTI', 'SEMUA.']} at={track(['lo', 'nggak', 'perlu', 'ngerti', 'semua'], T.r3)} out={T.koin - 6} size={56} top={474} accent={{3: C.elec}} mode="rise" />
    <Words f={f} words={['YANG', 'PENTING,', 'TAHU', 'BATASNYA.']} at={track(['yang', 'penting', 'tahu', 'batas'], T.semua)} out={T.koin - 6} size={56} top={540} accent={{3: C.elec}} mode="blur" />
    <Words f={f} words={['KOIN', 'KARENA', 'LAGI', 'RAME?']} at={track(['koin', 'karena', 'lagi', 'rame'], T.koin - 1)} out={T.pay - 4} size={56} top={474} accent={{3: C.red}} mode="rise" />
    <Words f={f} words={['DI', 'LUAR', 'LINGKARAN.']} at={track(['di', 'luar', 'lingkaran'], T.rame)} out={T.pay - 4} size={56} top={540} mode="punch" />
  </>
);

// ---------------------------------------------------------------------------------------------------------------
// S12–S13: the checklist, then the callback: photo card, the ₿ coin with its X, and the coin moving inside the ring.

const ROWS = [
  {y: 760, text: 'Ini keputusan gue, atau emosi pasar?', icon: 'gauge'},
  {y: 960, text: 'Kalau salah, bisa jadi nol?', icon: 'zero'},
  {y: 1160, text: 'Gue ngerti nggak yang gue beli?', icon: 'ring'},
] as const;

const RowIcon = ({kind}: {kind: 'gauge' | 'zero' | 'ring'}) => {
  if (kind === 'zero') return <div style={{fontFamily: fonts.mono, fontWeight: 800, fontSize: 44, color: C.red}}>×0</div>;
  if (kind === 'ring') return <svg width={70} height={70}><circle cx={35} cy={35} r={27} fill="none" stroke={C.elec} strokeWidth={5} /><circle cx={35} cy={35} r={7} fill={C.light} /></svg>;
  return (
    <svg width={80} height={60} viewBox="0 0 80 60">
      <path d="M 8 50 A 32 32 0 0 1 72 50" fill="none" stroke={C.muted} strokeWidth={6} strokeOpacity={0.5} />
      <path d="M 8 50 A 32 32 0 0 1 17.4 27.4" fill="none" stroke={C.red} strokeWidth={6} />
      <line x1={40} y1={50} x2={15} y2={36} stroke="#fff" strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
};

const Checklist = ({f}: {f: number}) => {
  const out = ramp(f, T.end - 8, T.end + 2, ease.in);
  if (out >= 1) return null;
  const rowAt = [T.keputusan - 4, T.salah - 6, T.ngerti1 - 8];
  const tickAt = [T.pasar1 + 6, T.nol3 + 6, T.beli3 + 6];
  return (
    <div style={{...abs, inset: 0, opacity: 1 - out, transform: `translateY(${-out * 60}px)`, filter: out > 0 ? `blur(${out * 6}px)` : undefined}}>
      {ROWS.map((r, i) => {
        const t = ramp(f, rowAt[i], rowAt[i] + 10, ease.out);
        const k = ramp(f, tickAt[i], tickAt[i] + 8, ease.out);
        if (t <= 0) return null;
        return (
          <div key={i} style={{...abs, left: 90, right: 90, top: r.y, height: 168, borderRadius: 26, background: 'rgba(11,23,48,0.82)', boxShadow: `inset 0 0 0 ${mix(1.5, 3, k)}px rgba(41,151,255,${mix(0.25, 0.9, k)})`, opacity: t, transform: `translateX(${(1 - t) * 80}px)`}}>
            <div style={{...abs, left: 26, top: 24, width: 120, height: 120, borderRadius: 60, background: 'rgba(5,11,24,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <RowIcon kind={r.icon} />
            </div>
            <div style={{...abs, left: 172, right: 110, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontFamily: fonts.heading, fontWeight: 800, fontSize: 44, lineHeight: 1.12, letterSpacing: '-0.015em', color: '#fff'}}>{r.text}</div>
            <div style={{...abs, right: 30, top: 54, width: 60, height: 60, borderRadius: 30, background: k > 0 ? C.blue : 'transparent', boxShadow: `inset 0 0 0 2px ${k > 0 ? C.blue : 'rgba(168,189,216,0.4)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              {k > 0 && <Check size={36} color="#fff" t={k} />}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Finale = ({f}: {f: number}) => {
  if (f < T.end - 4) return null;
  const card = ramp(f, T.end + 2, T.end + 14, ease.out);
  const coin = ramp(f, T.nolak - 2, T.nolak + 8, ease.out);
  const xOff = ramp(f, T.tapi1 - 2, T.tapi1 + 8, ease.in);
  const move = ramp(f, T.tapi1, T.tapi1 + 16, ease.inOut);
  const ringT = ramp(f, T.tapi1 + 2, T.tapi1 + 18, ease.out);
  const glow = ramp(f, T.jagain - 2, T.jagain + 10, ease.out);
  const drift = 1 + 0.03 * ramp(f, T.end, T.END, (t) => t);
  const coinX = mix(800, 760, move);
  const coinY = mix(950, 1000, move);
  const RR = 190;
  const L = 2 * Math.PI * RR;
  const guards = [T.aturannya, T.aturannya + 4, T.aturannya + 8];
  return (
    <div style={{...abs, inset: 0, transformOrigin: '50% 60%', transform: `scale(${drift})`}}>
      <div style={{...abs, left: 110, top: 760, width: 360, height: 470, borderRadius: 24, overflow: 'hidden', background: 'linear-gradient(180deg, rgba(20,38,72,0.9), rgba(8,16,34,0.95))', boxShadow: '0 30px 70px rgba(0,0,0,0.5), inset 0 0 0 1.5px rgba(117,199,255,0.28)', opacity: card, transform: `translateX(${(1 - card) * -60}px)`}}>
        <Img src={ep('buffett-2015.jpg')} style={{...abs, left: 0, top: 0, width: 360, height: 340, objectFit: 'cover', objectPosition: '55% 28%'}} />
        <div style={{...abs, left: 22, top: 356, fontFamily: fonts.heading, fontWeight: 800, fontSize: 30, color: '#fff'}}>Warren E. Buffett</div>
        <div style={{...abs, left: 22, top: 400, fontFamily: fonts.mono, fontWeight: 600, fontSize: 26, color: C.light}}>1930–2026</div>
      </div>
      {ringT > 0 && (
        <svg width={1080} height={1920} style={{...abs, inset: 0, overflow: 'visible'}}>
          <circle cx={760} cy={1000} r={RR} fill={`rgba(22,119,255,${0.06 + 0.1 * glow})`} stroke={C.elec} strokeWidth={9} strokeDasharray={L} strokeDashoffset={L * (1 - ringT)} transform="rotate(-90 760 1000)" style={{filter: `drop-shadow(0 0 ${10 + 18 * glow}px rgba(41,151,255,0.9))`}} />
        </svg>
      )}
      {coin > 0 && (
        <div style={{...abs, left: coinX - 90, top: coinY - 90, width: 180, height: 180, borderRadius: 90, background: 'radial-gradient(circle at 38% 32%, #FFD27A, #F2A33A 55%, #B86E14)', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: coin, transform: `scale(${mix(0.6, 1, coin)})`}}>
          <Img src={ep('bitcoin-symbol.svg')} style={{width: 128, height: 128}} />
        </div>
      )}
      {coin > 0 && xOff < 1 && (
        <div style={{...abs, inset: 0, opacity: 1 - xOff, transform: `translateY(${-xOff * 40}px)`}}>
          <RedX f={f} at={T.nolak + 2} cx={800} cy={950} r={82} w={16} />
        </div>
      )}
      {guards.map((g, i) => {
        const t = ramp(f, g, g + 8, ease.out);
        if (t <= 0) return null;
        const a = ((-90 + i * 120) * Math.PI) / 180;
        const x = 760 + Math.cos(a) * RR;
        const y = 1000 + Math.sin(a) * RR;
        return (
          <div key={i} style={{...abs, left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: 34, background: C.blue, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: fonts.heading, fontWeight: 800, fontSize: 34, boxShadow: '0 0 24px rgba(41,151,255,0.7)', opacity: t, transform: `scale(${mix(1.6, 1, t)})`}}>
            {i + 1}
          </div>
        );
      })}
    </div>
  );
};
const PayText = ({f}: {f: number}) => (
  <>
    <Words f={f} words={['SEBELUM', 'BELI,', 'TANYA:']} at={track(['sebelum', 'beli', 'tanya'], T.pay)} out={T.end - 6} size={66} top={500} accent={{2: C.elec}} mode="punch" />
    <Words f={f} words={['BUFFETT', 'NOLAK', 'BITCOIN.']} at={track(['buffett', 'nolak', 'bitcoin'], T.end)} out={T.tapi1 - 5} size={64} top={500} accent={{1: C.red}} mode="punch" />
    <Words f={f} words={['TAPI', 'ATURANNYA', 'JAGAIN', 'APA', 'PUN', 'YANG', 'LO', 'PEGANG.']} at={track(['tapi', 'aturannya', 'jagain', 'apa', 'pun', 'yang', 'lo', 'pegang'], T.tapi1 - 1)} size={54} top={474} accent={{2: C.elec}} mode="rise" />
  </>
);

// ---------------------------------------------------------------------------------------------------------------

/** Continuous camera drift for a graphics layer: a slow pan plus a push, constant speed, never parked. */
const Drift = ({f, from, to, pan = [0, 0], push = 0.04, origin = '50% 57%', children}: {f: number; from: number; to: number; pan?: [number, number]; push?: number; origin?: string; children: ReactNode}) => {
  const p = Math.min(1, Math.max(0, (f - from) / Math.max(1, to - from)));
  return <div style={{...abs, inset: 0, transformOrigin: origin, transform: `translateX(${mix(pan[0], pan[1], p)}px) scale(${1 + push * p})`}}>{children}</div>;
};

const Stage = ({f, from, to, children, style}: {f: number; from: number; to: number; children: ReactNode; style?: CSSProperties}) => (f >= from && f < to ? <div style={{...abs, inset: 0, ...style}}>{children}</div> : null);

/** Image-space "fearful" → screen, for the zoom-through into the gauge. */
const fearfulScreen = (): [number, number] => {
  const g = letterGeo(0, R1_TOP);
  return zoomed(g, FEARFUL, R1_O, 1.32);
};

export const Film = () => {
  const f = useCurrentFrame();
  const symbol = useAssets3D(() => svgShapes(ep('bitcoin-symbol.svg'), '#FFF'), 'btc-symbol');
  const fearO = fearfulScreen();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Studio f={f} />

      {/* S1 hook: photo card (cut to off-white at "Bitcoin") */}
      <Stage f={f} from={0} to={T.rat}>
        <Profile f={f} />
        <HookTitle f={f} />
      </Stage>

      {/* S2 off-white; the dark S3 floods in from the coin at "Tapi" */}
      <Stage f={f} from={T.rat} to={T.snap + 16}>
        <RatBeat f={f} symbol={symbol} />
      </Stage>
      <Stage f={f} from={T.snap} to={T.scale + 12} style={seam('flood', f, T.snap, 'in', {origin: COIN_C, dur: 10})}>
        <Studio f={f} />
        <SnapBeat f={f} />
      </Stage>

      {/* S4 tower (3D) – pushed up and out as the 1986 page pushes in */}
      <Stage f={f} from={T.scale - 2} to={T.r1 + 1} style={f >= T.r1 - 6 ? seam('push', f, T.r1, 'out', {dur: 12}) : {opacity: ramp(f, T.scale - 2, T.scale + 6)}}>
        <Tower t={towerTimes} />
        <ScaleText f={f} />
      </Stage>

      {/* S5 rule 1 – zoom through "fearful" into the gauge */}
      <Stage f={f} from={T.r1} to={T.fng + 1} style={f < T.fng - 8 ? seam('push', f, T.r1, 'in', {dur: 12}) : seam('zoom', f, T.fng, 'out', {dur: 12, origin: fearO})}>
        <Drift f={f} from={T.r1} to={T.fng} pan={[-26, 26]}>
          <Rule1 f={f} />
        </Drift>
      </Stage>

      {/* S6–S7 gauge + locked BELI – whip to rule 2 */}
      <Stage f={f} from={T.fng} to={T.r2 + 1} style={f < T.r2 - 8 ? seam('zoom', f, T.fng, 'in', {dur: 12}) : seam('whip', f, T.r2, 'out', {dur: 10})}>
        <Drift f={f} from={T.fng} to={T.r2} pan={[24, -24]} push={0.05}>
          <GaugeBeat f={f} />
        </Drift>
      </Stage>

      {/* S8 rule 2 – pushed out by the chain */}
      <Stage f={f} from={T.r2} to={T.liq + 1} style={f < T.liq - 8 ? seam('whip', f, T.r2, 'in', {dur: 10}) : seam('push', f, T.liq, 'out', {dur: 12})}>
        <Drift f={f} from={T.r2} to={T.liq} pan={[-26, 26]}>
          <Rule2 f={f} />
        </Drift>
      </Stage>

      {/* S9 the ×0 chain – zoom through the zero into rule 3 */}
      <Stage f={f} from={T.liq} to={T.r3 + 1} style={f < T.r3 - 8 ? seam('push', f, T.liq, 'in', {dur: 12}) : seam('zoom', f, T.r3, 'out', {dur: 12, origin: BAL_C})}>
        <Drift f={f} from={T.liq} to={T.r3} push={0.05} origin="50% 52%">
          <Chain f={f} />
          <Balance f={f} />
        </Drift>
      </Stage>

      {/* S10–S11 rule 3 and the circle (the ring shrinks into the checklist) */}
      <Stage f={f} from={T.r3} to={T.ngerti1} style={seam('zoom', f, T.r3, 'in', {dur: 12})}>
        <Drift f={f} from={T.r3} to={T.pay} pan={[24, -24]}>
          <Rule3 f={f} />
        </Drift>
      </Stage>

      {/* S12–S13 checklist and the callback */}
      <Stage f={f} from={T.pay - 2} to={T.END + 90}>
        <Drift f={f} from={T.pay} to={T.END} pan={[-22, 22]} push={0.05}>
          <Checklist f={f} />
          <Finale f={f} />
        </Drift>
      </Stage>

      <Chips f={f} />

      {/* Fixed text layer: headlines never move with the graphics. */}
      <Stage f={f} from={T.r1} to={T.fng + 2}><Rule1Text f={f} /></Stage>
      <Stage f={f} from={T.fng} to={T.r2 + 2}><GaugeText f={f} /></Stage>
      <Stage f={f} from={T.r2} to={T.liq + 2}><Rule2Text f={f} /></Stage>
      <Stage f={f} from={T.liq} to={T.r3 + 2}><LiqText f={f} /></Stage>
      <Stage f={f} from={T.r3} to={T.pay + 2}><Rule3Text f={f} /></Stage>
      <Stage f={f} from={T.pay - 2} to={T.END + 90}><PayText f={f} /></Stage>
    </AbsoluteFill>
  );
};
