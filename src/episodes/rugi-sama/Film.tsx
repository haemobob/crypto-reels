/**
 * rugi-sama v2 (user feedback 29 Nov 2026: more expressive, show the revenge trading, a real walk, a final message).
 * Two traders, the same first loss. Each panel cuts on the beat between a wide shot, a face close-up and (top) the
 * trading screen itself, where the revenge happens: add funds, push leverage, LONG, margin call, liquidated.
 * The bottom trader breathes, closes the laptop, walks out, sleeps, and is back in the morning with capital left.
 * At the end the panels part and the message lands between them. All numbers are ILUSTRASI.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {BOT_LOOK, type Expr, FLOOR, joints, type Key, poseAt, SEAT, TOP_LOOK, Trader, walkPose, WALK_RATE, WALK_SPEED, type Pose} from './Character';
import {EV, PL, SCENE_FRAMES, SHOT} from './schedule';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.out) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clamp, easing: e}));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const RED = colors.negative;
const GREEN = colors.positive;
const W = 900;
const H = 540;
const shotOf = (f: number) => {
  let i = 0;
  while (i + 1 < SHOT.length && SHOT[i + 1] <= f) i++;
  return i;
};

// ---------------------------------------------------------------------------------------------------------------
// Camera inside a panel: a wide frame or a close-up on a point, always pushing in a little.

const Cam = ({x = W / 2, y = H / 2, z = 1, t = 0, shake = 0, f, children}: {x?: number; y?: number; z?: number; t?: number; shake?: number; f: number; children: ReactNode}) => {
  const zz = z * (1 + 0.05 * t);
  const sx = Math.sin(f * 2.9) * shake;
  const sy = Math.cos(f * 3.3) * shake * 0.7;
  return <g transform={`translate(${W / 2 + sx} ${H / 2 + sy}) scale(${zz}) translate(${-x} ${-y})`}>{children}</g>;
};

// ---------------------------------------------------------------------------------------------------------------
// Rooms and props

const Wall = ({color = '#101B33'}: {color?: string}) => (
  <>
    <rect x={-400} y={-200} width={W + 800} height={FLOOR + 200} fill={color} />
    <rect x={-400} y={FLOOR} width={W + 800} height={H} fill="#0A1326" />
    <rect x={-400} y={FLOOR - 6} width={W + 800} height={6} fill="#1A2744" />
  </>
);
const Window = ({kind, f}: {kind: 'night' | 'morning'; f: number}) => (
  <g>
    <rect x={40} y={70} width={190} height={200} rx={8} fill={kind === 'night' ? '#08122A' : '#9FD0FF'} />
    {kind === 'night' ? (
      <>
        <circle cx={180} cy={110} r={18} fill="#E8EEF8" />
        <circle cx={188} cy={104} r={16} fill="#08122A" />
        {[[50, 200, 40], [92, 175, 36], [130, 210, 44], [176, 190, 50]].map(([x, y, w], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={270 - y} fill="#13213F" />
            {Array.from({length: 4}, (_, k) => (
              <rect key={k} x={x + 6 + (k % 2) * 16} y={y + 10 + Math.floor(k / 2) * 18} width={8} height={8} fill="#FFD98A" opacity={(i + k) % 3 === 0 ? 0.9 : 0.25} />
            ))}
          </g>
        ))}
      </>
    ) : (
      <>
        <circle cx={168} cy={150 - Math.min(40, Math.max(0, f - EV.morning) * 0.25)} r={30} fill="#FFD166" />
        <path d="M 40 240 Q 90 220 130 236 Q 170 250 230 232 L 230 270 L 40 270 Z" fill="#7DB3E8" />
      </>
    )}
    <path d="M 135 70 L 135 270 M 40 170 L 230 170" stroke="#2C3A58" strokeWidth={8} />
    <rect x={40} y={70} width={190} height={200} rx={8} fill="none" stroke="#2C3A58" strokeWidth={10} />
  </g>
);
const Clock = ({time, x = 360, y = 92}: {time: string; x?: number; y?: number}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={130} height={54} rx={10} fill="#0A0F1A" stroke="#2C3A58" strokeWidth={4} />
    <text x={65} y={38} textAnchor="middle" fontFamily={fonts.mono} fontWeight={700} fontSize={30} fill="#FF6B6B">
      {time}
    </text>
  </g>
);
const Chair = ({x}: {x: number}) => (
  <g>
    <rect x={x - 62} y={SEAT - 116} width={26} height={128} rx={12} fill="#232F48" />
    <rect x={x - 44} y={SEAT + 6} width={92} height={16} rx={8} fill="#2B3854" />
    <rect x={x - 3} y={SEAT + 22} width={8} height={FLOOR - SEAT - 34} fill="#2B3854" />
    <path d={`M ${x - 38} ${FLOOR - 4} L ${x + 44} ${FLOOR - 4} M ${x + 1} ${FLOOR - 14} L ${x + 1} ${FLOOR - 4}`} stroke="#2B3854" strokeWidth={8} strokeLinecap="round" />
  </g>
);
const DESK = {x: 440, y: 330};
const Desk = () => (
  <g>
    <rect x={DESK.x} y={DESK.y} width={360} height={14} rx={5} fill="#7A5A42" />
    <rect x={DESK.x + 20} y={DESK.y + 14} width={12} height={FLOOR - DESK.y - 14} fill="#5E4533" />
    <rect x={DESK.x + 328} y={DESK.y + 14} width={12} height={FLOOR - DESK.y - 14} fill="#5E4533" />
  </g>
);
const Laptop = ({lid = 1, jump = 0, children}: {lid?: number; jump?: number; children?: ReactNode}) => {
  const x = DESK.x + 70;
  const y = DESK.y - jump;
  return (
    <g>
      <rect x={x} y={y - 10} width={180} height={10} rx={3} fill="#6B7A96" />
      {lid > 0.04 ? (
        <g transform={`translate(${x + 24} ${y - 10}) skewX(-10) scale(1 ${lid})`}>
          <rect x={0} y={-118} width={156} height={118} rx={8} fill="#0A1222" stroke="#6B7A96" strokeWidth={6} />
          <g transform="translate(14 -106)">{children}</g>
        </g>
      ) : (
        <rect x={x + 10} y={y - 18} width={164} height={8} rx={3} fill="#56647E" />
      )}
    </g>
  );
};
const MiniChart = ({kind, f}: {kind: 'red' | 'calm' | 'dead'; f: number}) => {
  if (kind === 'dead') {
    return (
      <g>
        <rect x={-6} y={-6} width={140} height={106} fill="#2A0A12" />
        <path d="M 40 22 L 88 70 M 88 22 L 40 70" stroke={RED} strokeWidth={10} strokeLinecap="round" />
      </g>
    );
  }
  const pts = Array.from({length: 9}, (_, i) => {
    const k = i + Math.floor(f / 4);
    const base = kind === 'red' ? 14 + i * 8.5 : 50 - i * 1.5;
    return `${i ? 'L' : 'M'} ${i * 16} ${base + Math.sin(k * 1.9) * 5}`;
  });
  return <path d={pts.join(' ')} fill="none" stroke={kind === 'red' ? RED : colors.light} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />;
};
const Lamp = () => (
  <g>
    <path d="M 770 330 L 770 250 L 730 210" stroke="#3A4A66" strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M 700 196 L 752 196 L 742 222 L 710 222 Z" fill="#46587A" />
    <path d="M 712 222 L 740 222 L 800 330 L 640 330 Z" fill="#FFD98A" opacity={0.12} />
  </g>
);
const Cans = ({n}: {n: number}) => (
  <g>
    {Array.from({length: n}, (_, i) => (
      <g key={i} transform={`translate(${698 + (i % 3) * 26 - Math.floor(i / 3) * 10} ${DESK.y - (i >= 3 ? 0 : 0)}) rotate(${i >= 3 ? 80 : 0} 0 -16)`}>
        <rect x={-9} y={-34} width={18} height={34} rx={4} fill={i % 2 ? '#22C55E' : '#E11D48'} />
        <rect x={-9} y={-24} width={18} height={8} fill="#0A1222" opacity={0.6} />
      </g>
    ))}
  </g>
);
const Door = ({open = 0}: {open?: number}) => (
  <g>
    <rect x={820} y={160} width={100} height={FLOOR - 160} fill="#060B16" />
    <rect x={820} y={160} width={100 * (1 - open * 0.8)} height={FLOOR - 160} fill="#3A2C22" stroke="#2A2018" strokeWidth={4} />
    <circle cx={820 + 100 * (1 - open * 0.8) - 14} cy={310} r={6} fill="#C9A877" />
  </g>
);

// ---------------------------------------------------------------------------------------------------------------
// The trading screen (generic app, ILUSTRASI): where the revenge happens.

const CANDLES = Array.from({length: 60}, (_, i) => {
  const drift = -i * 7;
  const o = 380 - drift + Math.sin(i * 1.7) * 14;
  const c = o + 10 + Math.sin(i * 2.3) * 14 + (i % 4 === 0 ? -16 : 6);
  return {o, c, h: Math.min(o, c) - 6 - Math.abs(Math.sin(i * 3.1)) * 12, l: Math.max(o, c) + 6 + Math.abs(Math.cos(i * 2.7)) * 12};
});
const Cursor = ({x, y, press}: {x: number; y: number; press: number}) => (
  <g transform={`translate(${x} ${y}) scale(${1 - press * 0.18})`}>
    {press > 0.01 && <circle r={18 + press * 22} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={press} />}
    <path d="M 0 0 L 0 34 L 9 26 L 15 40 L 21 37 L 15 24 L 27 24 Z" fill="#FFFFFF" stroke="#0A0F1A" strokeWidth={3} strokeLinejoin="round" />
  </g>
);
type CurKey = {f: number; x: number; y: number; click?: boolean};
const cursorAt = (f: number, keys: CurKey[]) => {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].f <= f) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const t = b ? interpolate(f, [a.f, b.f], [0, 1], {...clamp, easing: ease.inOut}) : 0;
  const press = keys.filter((k) => k.click).reduce((m, k) => Math.max(m, ramp(f, k.f, k.f + 2) * (1 - ramp(f, k.f + 3, k.f + 10))), 0);
  return {x: b ? mix(a.x, b.x, t) : a.x, y: b ? mix(a.y, b.y, t) : a.y, press};
};
const BTN = {funds: {x: 600, y: 386, w: 260, h: 50}, long: {x: 600, y: 300, w: 124, h: 64}, short: {x: 736, y: 300, w: 124, h: 64}, slider: {x0: 612, x1: 848, y: 236}};
const levX = (lev: number) => BTN.slider.x0 + (Math.log(lev) / Math.log(25)) * (BTN.slider.x1 - BTN.slider.x0);

const Toast = ({f, at, text, color, y = 96}: {f: number; at: number; text: string; color: string; y?: number}) => {
  const a = ramp(f, at, at + 6);
  const o = a * (1 - ramp(f, at + 22, at + 28));
  if (o <= 0.01) return null;
  return (
    <g transform={`translate(295 ${y - (1 - a) * 20})`} opacity={o}>
      <rect x={-200} y={-30} width={400} height={60} rx={14} fill={color} />
      <text textAnchor="middle" y={11} fontFamily={fonts.heading} fontWeight={800} fontSize={30} fill="#06101F">
        {text}
      </text>
    </g>
  );
};

const TradeUI = ({f, phase}: {f: number; phase: 1 | 2 | 3}) => {
  const start = phase === 1 ? SHOT[2] : phase === 2 ? SHOT[4] : SHOT[6];
  const local = f - start;
  const shown = Math.min(CANDLES.length, (phase === 1 ? 18 : 30) + Math.floor(local / 2.5));
  const first = Math.max(0, shown - 22);
  const visible = CANDLES.slice(first, shown);
  const lo = Math.min(...visible.map((c) => c.h));
  const hi = Math.max(...visible.map((c) => c.l));
  const sy = (v: number) => 80 + ((v - lo) / Math.max(1, hi - lo)) * 380;
  const cw = 530 / 22;
  const lev = phase === 1 ? mix(1, 10, ramp(f, EV.lever1, EV.lever1 + 8, ease.inOut)) : mix(10, 20, ramp(f, EV.lever2, EV.lever2 + 6, ease.inOut));
  const pl = phase === 1 ? PL.start : mix(PL.after1, PL.after2, ramp(f, EV.drop2, EV.drop2 + 6));
  const cur = cursorAt(
    f,
    phase === 1
      ? [{f: start, x: 420, y: 300}, {f: EV.addFunds1, x: 730, y: 410, click: true}, {f: EV.lever1, x: levX(1), y: BTN.slider.y}, {f: EV.lever1 + 8, x: levX(10), y: BTN.slider.y}, {f: EV.long1, x: 662, y: 332, click: true}]
      : phase === 2
        ? [{f: start, x: 662, y: 332}, {f: EV.addFunds2, x: 730, y: 410, click: true}, {f: EV.lever2, x: levX(10), y: BTN.slider.y}, {f: EV.lever2 + 6, x: levX(20), y: BTN.slider.y}, {f: EV.long2, x: 662, y: 332, click: true}]
        : [{f: start, x: 662, y: 332}],
  );
  const liqA = phase === 3 ? ramp(f, start, start + 6) : 0;
  const longPressed = (at: number) => ramp(f, at, at + 2) * (1 - ramp(f, at + 3, at + 8));
  const fmt = (n: number) => `−Rp${Math.round(Math.abs(n) / 1e6)} jt`;
  return (
    <g>
      <rect width={W} height={H} fill="#090E18" />
      <text x={30} y={46} fontFamily={fonts.heading} fontWeight={800} fontSize={28} fill="#E6EBF5">
        BTC/USDT Perpetual
      </text>
      <text x={W - 30} y={46} textAnchor="end" fontFamily={fonts.body} fontWeight={600} fontSize={20} fill="#6B7A96">
        Ilustrasi
      </text>
      {/* chart */}
      {[0, 1, 2, 3].map((k) => (
        <line key={k} x1={30} x2={560} y1={100 + k * 110} y2={100 + k * 110} stroke="#1A2438" strokeWidth={2} />
      ))}
      {phase >= 2 && (
        <g>
          <line x1={30} x2={560} y1={470} y2={470} stroke={RED} strokeWidth={3} strokeDasharray="12 10" />
          <text x={34} y={500} fontFamily={fonts.body} fontWeight={600} fontSize={20} fill={RED}>
            Harga likuidasi
          </text>
        </g>
      )}
      {visible.map((c, i) => {
        const x = 40 + i * cw;
        const up = c.c < c.o;
        return (
          <g key={first + i}>
            <line x1={x + cw / 2} x2={x + cw / 2} y1={sy(c.h)} y2={sy(c.l)} stroke={up ? GREEN : RED} strokeWidth={3} />
            <rect x={x + 3} y={sy(Math.min(c.o, c.c))} width={cw - 6} height={Math.max(4, Math.abs(sy(c.c) - sy(c.o)))} fill={up ? GREEN : RED} rx={2} />
          </g>
        );
      })}
      {/* order panel */}
      <rect x={580} y={70} width={300} height={440} rx={16} fill="#0F1626" />
      <text x={600} y={112} fontFamily={fonts.body} fontWeight={600} fontSize={20} fill="#8A97B0">
        P/L
      </text>
      <text x={600} y={160} fontFamily={fonts.heading} fontWeight={800} fontSize={46} fill={RED}>
        {fmt(pl)}
      </text>
      <text x={600} y={212} fontFamily={fonts.body} fontWeight={600} fontSize={20} fill="#8A97B0">
        Leverage
      </text>
      <text x={860} y={212} textAnchor="end" fontFamily={fonts.heading} fontWeight={800} fontSize={26} fill={lev > 5 ? RED : '#E6EBF5'}>
        {Math.round(lev)}×
      </text>
      <rect x={BTN.slider.x0} y={BTN.slider.y - 4} width={BTN.slider.x1 - BTN.slider.x0} height={8} rx={4} fill="#26324A" />
      <rect x={BTN.slider.x0} y={BTN.slider.y - 4} width={levX(lev) - BTN.slider.x0} height={8} rx={4} fill={lev > 5 ? RED : colors.blue} />
      <circle cx={levX(lev)} cy={BTN.slider.y} r={14} fill="#FFFFFF" />
      {(['long', 'short'] as const).map((k) => {
        const b = BTN[k];
        const pr = k === 'long' ? Math.max(longPressed(phase === 1 ? EV.long1 : EV.long2), 0) : 0;
        return (
          <g key={k} transform={`translate(${b.x + b.w / 2} ${b.y + b.h / 2}) scale(${1 - pr * 0.08}) translate(${-(b.x + b.w / 2)} ${-(b.y + b.h / 2)})`}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={12} fill={k === 'long' ? GREEN : RED} />
            <text x={b.x + b.w / 2} y={b.y + 42} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={30} fill="#06101F">
              {k === 'long' ? 'LONG' : 'SHORT'}
            </text>
          </g>
        );
      })}
      <rect x={BTN.funds.x} y={BTN.funds.y} width={BTN.funds.w} height={BTN.funds.h} rx={12} fill="none" stroke={colors.light} strokeWidth={3} />
      <text x={BTN.funds.x + BTN.funds.w / 2} y={BTN.funds.y + 34} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={26} fill={colors.light}>
        + Tambah Saldo
      </text>
      {/* toasts */}
      {phase === 1 && (
        <>
          <Toast f={f} at={EV.addFunds1 + 1} text="Saldo +Rp10 jt" color={colors.light} />
          <Toast f={f} at={EV.long1 + 1} text="LONG 10× dibuka" color={GREEN} y={170} />
        </>
      )}
      {phase === 2 && (
        <>
          <Toast f={f} at={EV.marginCall} text="⚠ MARGIN CALL" color="#FFD166" />
          <Toast f={f} at={EV.long2 + 1} text="LONG 20× dibuka" color={GREEN} y={170} />
        </>
      )}
      {phase < 3 && <Cursor x={cur.x} y={cur.y} press={cur.press} />}
      {phase === 3 && (
        <g opacity={liqA}>
          <rect width={W} height={H} fill="#3A0610" opacity={0.92} />
          <text x={W / 2} y={250} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={96} fill={RED} letterSpacing="-0.02em" transform={`translate(${W / 2} 230) scale(${1 + (1 - liqA) * 0.6}) translate(${-W / 2} -230)`}>
            TERLIKUIDASI
          </text>
          <text x={W / 2} y={320} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={40} fill="#FFFFFF">
            Saldo: Rp0
          </text>
          <text x={W / 2} y={366} textAnchor="middle" fontFamily={fonts.body} fontWeight={600} fontSize={24} fill="#F3B5BE">
            Posisi ditutup paksa
          </text>
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Top panel: revenge

const Chrome = ({choice, color, value, label, valueColor}: {choice: string; color: string; value: string; label: string; valueColor: string}) => (
  <>
    <g transform={`translate(24 ${H - 62})`}>
      <rect width={choice.length * 19 + 40} height={46} rx={23} fill={color} />
      <text x={20} y={32} fontFamily={fonts.heading} fontWeight={800} fontSize={28} fill="#06101F">
        {choice}
      </text>
    </g>
    <g transform={`translate(${W - 26} ${H - 22})`}>
      <text textAnchor="end" y={-44} fontFamily={fonts.body} fontWeight={600} fontSize={20} fill={colors.muted}>
        {label}
      </text>
      <text textAnchor="end" y={0} fontFamily={fonts.heading} fontWeight={800} fontSize={46} fill={valueColor}>
        {value}
      </text>
    </g>
  </>
);

const TOP_SEAT_X = 320;
const topPose = (f: number): Pose => {
  const keys: Key[] = [
    {f: 0, p: 'sit', x: TOP_SEAT_X},
    {f: EV.angry - 2, p: 'sit', x: TOP_SEAT_X},
    {f: EV.angry + 6, p: 'fist', x: TOP_SEAT_X, e: ease.out},
    {f: EV.slam, p: 'slam', x: TOP_SEAT_X, e: ease.in},
    {f: EV.slam + 10, p: 'hunch', x: TOP_SEAT_X + 6},
    {f: SHOT[5] - 1, p: 'hunch', x: TOP_SEAT_X + 6},
    {f: SHOT[5] + 6, p: 'hands', x: TOP_SEAT_X, e: ease.out},
    {f: EV.headDown - 1, p: 'hands', x: TOP_SEAT_X},
    {f: EV.headDown + 8, p: 'cry', x: TOP_SEAT_X + 40, e: ease.inOut},
  ];
  const p = poseAt(f, keys);
  if (f >= SHOT[3] && f < SHOT[4]) {
    // frantic typing
    p.fN += Math.sin(f * 2.2) * 9;
    p.fF += Math.cos(f * 2.5) * 9;
  }
  if (f >= EV.headDown + 8) {
    // sobbing: the shoulders hitch in short bursts, the head bobs with them
    const sob = Math.max(0, Math.sin(f * 0.21)) * Math.abs(Math.sin(f * 1.3));
    p.lean += sob * 2.2;
    p.head += sob * 2.5;
    p.y += sob * 1.5;
  }
  return p;
};
const topExpr = (f: number): Expr => {
  const glow = RED;
  if (f < EV.angry) return {brow: 0, eye: 'wide', mouth: 'o', glow, glowA: 0.3};
  if (f < SHOT[2]) return {brow: 1, eye: 'squint', mouth: f >= EV.slam && f < EV.slam + 10 ? 'shout' : 'grit', vein: ramp(f, EV.angry + 4, EV.angry + 10), glow, glowA: 0.36};
  if (f < SHOT[5]) return {brow: 1, eye: 'squint', mouth: 'grit', vein: 1, sweat: 0.7, glow, glowA: 0.4, look: 3};
  if (f < EV.headDown) return {brow: -1, eye: 'wide', mouth: 'wobble', sweat: 1, glow, glowA: 0.5};
  return {brow: -1, eye: 'closed', mouth: 'frown', glow, glowA: 0.15};
};

const Top = ({f}: {f: number}) => {
  const i = shotOf(f);
  const t = (f - SHOT[i]) / 40;
  const p = topPose(f);
  const e = topExpr(f);
  const hit = ramp(f, EV.slam - 1, EV.slam + 1) * (1 - ramp(f, EV.slam + 2, EV.slam + 12));
  const liqHit = ramp(f, EV.liq, EV.liq + 1) * (1 - ramp(f, EV.liq + 2, EV.liq + 14));
  const pl = f < EV.drop1 ? PL.start : f < EV.drop2 ? mix(PL.start, PL.after1, ramp(f, EV.drop1, EV.drop1 + 10)) : mix(PL.after1, PL.after2, ramp(f, EV.drop2, EV.drop2 + 6));
  const dead = f >= EV.liq;
  const time = f < SHOT[3] ? '23:41' : f < SHOT[5] ? '00:58' : f < SHOT[7] ? '02:13' : '03:47';
  const cans = f < SHOT[3] ? 1 : f < SHOT[7] ? 3 : 5;
  const head = joints(p).head;
  const room = (
    <>
      <Wall />
      <Window kind="night" f={f} />
      <Clock time={time} />
      <Chair x={TOP_SEAT_X} />
      <Desk />
      <Lamp />
      <Cans n={cans} />
      <Laptop jump={hit * 16}>
        <MiniChart kind={dead ? 'dead' : 'red'} f={f} />
      </Laptop>
      <Trader p={p} e={e} look={TOP_LOOK} f={f} farOver={f >= EV.headDown + 4} />
      {f >= EV.headDown + 10 &&
        [0, 1, 2].map((k) => {
          const hd = joints(p).armN.h;
          const u = (((f - EV.headDown) / 22 + k / 3) % 1);
          const x0 = hd[0] + (k - 1) * 8;
          const y0 = hd[1] + 14;
          const y = y0 + u * u * (DESK.y - 4 - y0);
          return (
            <g key={k} opacity={u < 0.95 ? 1 : 0}>
              <path d={`M ${x0} ${y - 7} Q ${x0 + 5} ${y + 1} ${x0} ${y + 5} Q ${x0 - 5} ${y + 1} ${x0} ${y - 7} Z`} fill="#8FD3FF" />
            </g>
          );
        })}
      {f >= EV.angry && f < SHOT[2] && (
        <g stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={0.9}>
          <path d={`M ${head[0] - 56} ${head[1] - 34} l -16 -14 M ${head[0] - 42} ${head[1] - 50} l -8 -18 M ${head[0] - 22} ${head[1] - 56} l 0 -18`} />
        </g>
      )}
    </>
  );
  let body: ReactNode;
  if (i === 2) body = <TradeUI f={f} phase={1} />;
  else if (i === 4) body = <TradeUI f={f} phase={2} />;
  else if (i === 6) body = <Cam f={f} shake={liqHit * 10}><TradeUI f={f} phase={3} /></Cam>;
  else if (i === 1) body = <Cam f={f} x={head[0] + 60} y={head[1] + 40} z={1.9} t={t} shake={hit * 10}>{room}</Cam>;
  else if (i === 5) body = <Cam f={f} x={head[0] + 20} y={head[1] + 10} z={2.4} t={t}>{room}</Cam>;
  else if (i >= 8) body = <Cam f={f} x={head[0] + 10} y={head[1] + 6} z={2.2} t={(f - SHOT[8]) / 120}>{room}</Cam>;
  else body = <Cam f={f} t={t} shake={hit * 8}>{room}</Cam>;
  return (
    <>
      {body}
      <Chrome choice="BALAS DENDAM" color={RED} label={dead ? 'SALDO' : 'P/L'} value={dead ? 'Rp0' : `−Rp${Math.round(Math.abs(pl) / 1e6)} jt`} valueColor={RED} />
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Bottom panel: walk away

const BOT_SEAT_X = 320;
const botPose = (f: number): Pose => {
  if (f >= SHOT[3] + 12 && f < SHOT[4]) {
    const t0 = SHOT[3] + 12;
    return walkPose(300 + (f - t0) * WALK_SPEED, (f - t0) * WALK_RATE);
  }
  if (f >= SHOT[4] && f < SHOT[6]) return walkPose(420, (f - SHOT[4]) * WALK_RATE + 1);
  const keys: Key[] = [
    {f: 0, p: 'sit', x: BOT_SEAT_X},
    {f: EV.sigh - 2, p: 'sit', x: BOT_SEAT_X},
    {f: EV.sigh + 10, p: 'calm', x: BOT_SEAT_X - 4},
    {f: EV.close - 8, p: 'reach', x: BOT_SEAT_X + 4},
    {f: EV.close + 4, p: 'reach', x: BOT_SEAT_X + 4},
    {f: EV.close + 12, p: 'calm', x: BOT_SEAT_X - 4},
    {f: EV.stand, p: 'calm', x: BOT_SEAT_X - 4},
    {f: EV.stand + 10, p: 'stand', x: 300, e: ease.out},
    {f: SHOT[7], p: 'mug', x: BOT_SEAT_X},
    {f: EV.sip - 2, p: 'mug', x: BOT_SEAT_X},
    {f: EV.sip + 8, p: 'sip', x: BOT_SEAT_X, e: ease.out},
    {f: EV.sip + 24, p: 'sip', x: BOT_SEAT_X},
    {f: EV.sip + 34, p: 'mug', x: BOT_SEAT_X},
    {f: EV.sip2 - 2, p: 'mug', x: BOT_SEAT_X},
    {f: EV.sip2 + 8, p: 'sip', x: BOT_SEAT_X, e: ease.out},
    {f: EV.sip2 + 22, p: 'sip', x: BOT_SEAT_X},
    {f: EV.sip2 + 32, p: 'mug', x: BOT_SEAT_X},
  ];
  return poseAt(f, keys);
};
const botExpr = (f: number): Expr => {
  if (f < EV.sigh - 2) return {brow: 0, eye: 'wide', mouth: 'o', glow: RED, glowA: 0.3};
  if (f < SHOT[2]) return {brow: -0.4, eye: 'closed', mouth: f < EV.sigh + 16 ? 'sigh' : 'flat', glow: RED, glowA: 0.22};
  if (f < SHOT[3]) return {brow: -0.2, eye: f < EV.close ? 'down' : 'open', mouth: f < EV.close + 6 ? 'flat' : 'smile', glow: f < EV.close ? RED : undefined, glowA: 0.2};
  if (f < SHOT[5]) return {brow: 0, eye: 'open', mouth: 'smile', look: 1};
  if (f < SHOT[6]) return {brow: -0.2, eye: 'happy', mouth: 'smile'};
  if (f < SHOT[7]) return {brow: 0, eye: 'closed', mouth: 'smile'};
  if ((f >= EV.sip && f < EV.sip + 30) || (f >= EV.sip2 && f < EV.sip2 + 28)) return {brow: -0.2, eye: 'closed', mouth: 'sip'};
  return {brow: -0.2, eye: 'happy', mouth: 'smile'};
};

const Street = ({f}: {f: number}) => {
  const travel = (f - SHOT[4]) * WALK_SPEED;
  return (
    <g>
      <rect x={-400} y={-200} width={W + 800} height={FLOOR + 200} fill="#071026" />
      {Array.from({length: 22}, (_, i) => (
        <circle key={i} cx={((i * 211) % 1000) - 50} cy={30 + ((i * 97) % 180)} r={i % 3 === 0 ? 3 : 2} fill="#FFFFFF" opacity={0.5} />
      ))}
      <circle cx={700} cy={90} r={34} fill="#E8EEF8" />
      <circle cx={714} cy={80} r={30} fill="#071026" />
      {/* far skyline (slow) */}
      {Array.from({length: 12}, (_, i) => {
        const x = ((i * 150 - travel * 0.35) % 1800 + 1800) % 1800 - 300;
        const hgt = 120 + ((i * 53) % 110);
        return <rect key={i} x={x} y={FLOOR - hgt} width={110} height={hgt} fill="#0E1A35" />;
      })}
      {/* street lamps (ground speed) */}
      {Array.from({length: 6}, (_, i) => {
        const x = ((i * 380 - travel) % 2280 + 2280) % 2280 - 300;
        return (
          <g key={i}>
            <path d={`M ${x - 220} ${FLOOR} L ${x + 220} ${FLOOR} L ${x} 170 Z`} fill="#FFE8A3" opacity={0.06} />
            <rect x={x - 4} y={170} width={8} height={FLOOR - 170} fill="#3A4A66" />
            <circle cx={x} cy={166} r={12} fill="#FFE8A3" />
          </g>
        );
      })}
      <rect x={-400} y={FLOOR} width={W + 800} height={H} fill="#0B1730" />
      {Array.from({length: 8}, (_, i) => {
        const x = ((i * 160 - travel) % 1280 + 1280) % 1280 - 200;
        return <rect key={i} x={x} y={FLOOR + 40} width={70} height={6} rx={3} fill="#1E2D4D" />;
      })}
    </g>
  );
};

const Bed = ({f}: {f: number}) => {
  const p: Pose = {x: 0, y: 0, lean: 0, head: -4, uN: 6, fN: 10, uF: -6, fF: -2, thN: 4, shN: 0, thF: -4, shF: 0};
  return (
    <g>
      <Wall color="#0C1630" />
      <Window kind="night" f={f} />
      <Clock time="00:12" x={560} y={140} />
      <rect x={140} y={340} width={560} height={60} rx={12} fill="#3B2F2A" />
      <rect x={140} y={300} width={30} height={100} rx={8} fill="#2E241F" />
      <rect x={180} y={300} width={110} height={44} rx={20} fill="#E5E9F0" />
      <g transform="translate(372 324) rotate(-90)">
        <Trader p={p} e={{brow: 0, eye: 'closed', mouth: 'smile'}} look={BOT_LOOK} f={f} />
      </g>
      <rect x={262} y={298} width={420} height={58} rx={20} fill="#2A6BE0" />
      {[0, 1, 2].map((k) => {
        const u = ((f - SHOT[6]) / 30 + k / 3) % 1;
        return (
          <text key={k} x={250 + u * 70 + k * 8} y={250 - u * 110} fontFamily={fonts.heading} fontWeight={800} fontSize={30 + k * 8} fill="#CFE0FF" opacity={Math.sin(u * Math.PI)}>
            z
          </text>
        );
      })}
    </g>
  );
};

const Bottom = ({f}: {f: number}) => {
  const i = shotOf(f);
  const t = (f - SHOT[i]) / 40;
  const p = botPose(f);
  const e = botExpr(f);
  const lid = 1 - ramp(f, EV.close - 2, EV.close + 4, ease.in);
  const head = joints(p).head;
  const morning = i >= 7;
  const time = i < 3 ? '23:41' : morning ? '07:30' : '23:52';
  const room = (
    <>
      <Wall color={morning ? '#16274A' : '#101B33'} />
      <Window kind={morning ? 'morning' : 'night'} f={f} />
      {morning && <path d="M 230 90 L 560 330 L 440 330 L 230 250 Z" fill="#FFE8A3" opacity={0.08} />}
      {i < 8 && <Clock time={time} />}
      {!morning && <Door open={ramp(f, SHOT[3] + 20, SHOT[3] + 28)} />}
      <Chair x={BOT_SEAT_X} />
      <Desk />
      <Laptop lid={morning ? 1 : i >= 2 ? lid : 1}>
        <MiniChart kind={morning ? 'calm' : 'red'} f={f} />
      </Laptop>
      <Trader p={p} e={e} look={BOT_LOOK} f={f} prop={morning ? 'mug' : undefined} />
      {f >= EV.sigh && f < EV.sigh + 22 && (
        <g opacity={ramp(f, EV.sigh, EV.sigh + 4) * (1 - ramp(f, EV.sigh + 14, EV.sigh + 22))} transform={`translate(${(f - EV.sigh) * 1.4} 0)`}>
          <path d={`M ${head[0] + 46} ${head[1] + 22} q 14 -10 28 0 q 14 10 28 0 q 14 -10 28 0`} fill="none" stroke="#CFE0FF" strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
    </>
  );
  const alive = ramp(f, EV.alive, EV.alive + 8);
  const aliveS = alive < 1 ? 0.55 + 0.45 * alive + Math.sin(alive * Math.PI) * 0.16 : 1;
  let body: ReactNode;
  if (i === 4 || i === 5) {
    const scene = (
      <>
        <Street f={f} />
        <Trader p={p} e={e} look={BOT_LOOK} f={f} />
        {i === 5 && (
          <g opacity={0.7}>
            {[0, 1].map((k) => {
              const u = ((f - SHOT[5]) / 24 + k / 2) % 1;
              return <circle key={k} cx={head[0] + 50 + u * 40} cy={head[1] + 22 - u * 10} r={6 + u * 10} fill="#CFE0FF" opacity={(1 - u) * 0.5} />;
            })}
          </g>
        )}
      </>
    );
    body = i === 4 ? <Cam f={f} t={t}>{scene}</Cam> : <Cam f={f} x={head[0] + 20} y={head[1] + 20} z={2.2} t={t}>{scene}</Cam>;
  } else if (i === 6) body = <Cam f={f} t={t} x={430} y={300} z={1.1}><Bed f={f} /></Cam>;
  else if (i === 1) body = <Cam f={f} x={head[0] + 40} y={head[1] + 20} z={2.2} t={t}>{room}</Cam>;
  else if (i >= 8) body = <Cam f={f} x={head[0] + 30} y={head[1] + 20} z={2.0} t={(f - SHOT[8]) / 120}>{room}</Cam>;
  else body = <Cam f={f} t={t}>{room}</Cam>;
  return (
    <>
      {body}
      {alive > 0.01 && (
        <g transform={`translate(${W - 190} 70) rotate(3) scale(${aliveS})`} opacity={alive}>
          <rect x={-160} y={-30} width={320} height={60} rx={14} fill={GREEN} />
          <text textAnchor="middle" y={12} fontFamily={fonts.heading} fontWeight={800} fontSize={32} fill="#06101F">
            MODAL MASIH ADA
          </text>
        </g>
      )}
      <Chrome choice="TUTUP LAPTOP" color={GREEN} label="P/L" value={`−Rp${Math.abs(PL.start) / 1e6} jt`} valueColor={RED} />
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------

const Panel = ({y, color, children}: {y: number; color: string; children: ReactNode}) => (
  <div style={{position: 'absolute', left: 90, top: y, width: W, height: H, borderRadius: 26, overflow: 'hidden', background: '#0B1730', boxShadow: `inset 0 0 0 5px ${color}`}}>
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {children}
    </svg>
    <div style={{position: 'absolute', inset: 0, borderRadius: 26, boxShadow: `inset 0 0 0 5px ${color}`, pointerEvents: 'none'}} />
  </div>
);

export const Film = ({frame}: {frame?: number}) => {
  const now = useCurrentFrame();
  const f = frame ?? now;
  const fin = ramp(f, EV.final, EV.final + 12, ease.inOut);
  const head = 1 - ramp(f, EV.final - 6, EV.final + 2, ease.in);
  const card = ramp(f, EV.final + 12, EV.final + 20);
  const line2 = ramp(f, EV.line2, EV.line2 + 8);
  const cardS = card < 1 ? 0.7 + 0.3 * card + Math.sin(card * Math.PI) * 0.06 : 1;
  return (
    <AbsoluteFill style={{background: colors.bg}}>
      {head > 0.01 && (
        <div style={{position: 'absolute', left: 90, right: 90, top: 262, textAlign: 'center', opacity: head, transform: `translateY(${-(1 - head) * 40}px)`}}>
          <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 50, color: colors.text}}>RUGI PERTAMANYA SAMA</div>
          <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 124, color: RED, lineHeight: 1.02, letterSpacing: '-0.03em'}}>−Rp5 JUTA</div>
          <div style={{position: 'absolute', right: 0, top: 168, fontFamily: fonts.body, fontWeight: 600, fontSize: 20, color: colors.muted}}>Ilustrasi</div>
        </div>
      )}
      <Panel y={mix(450, 262, fin)} color={RED}>
        <Top f={f} />
      </Panel>
      <Panel y={1010} color={GREEN}>
        <Bottom f={f} />
      </Panel>
      {card > 0.01 && (
        <div style={{position: 'absolute', left: 90, width: W, top: 818, height: 176, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: card, transform: `scale(${cardS})`}}>
          <div style={{width: '100%', height: '100%', background: '#FFFFFF', borderRadius: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.25)'}}>
            <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 44, color: '#0B1220', letterSpacing: '-0.01em'}}>Yang bikin habis bukan rugi pertamanya.</div>
            <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 64, color: '#0B1220', letterSpacing: '-0.02em', opacity: line2, transform: `translateY(${(1 - line2) * 16}px)`}}>
              Tapi <span style={{color: RED}}>balas dendamnya.</span>
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const FILM_FRAMES = SCENE_FRAMES;
