/**
 * gaji-masuk: the sequel to rugi-sama, same two traders, same split screen, wordless (user, 9 Dec 2026: "the style
 * from what we did back then", relatable, show a person instead of explaining).
 * The same Rp6 jt salary lands for both. Top puts all of it into BTC; bottom puts in Rp1 jt and keeps the rest to live
 * on. Three days later BTC is −30%. Then: "kos jatuh tempo besok, Rp2 jt". Top has nothing else, so he sells at the
 * bottom and locks the loss; bottom pays the rent from what he kept and his BTC stays where it is. Nobody wins big:
 * the only difference is the money each needed tomorrow. At the end the panels part and the message lands between them.
 * All numbers are ILUSTRASI.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {BOT_LOOK, type Expr, FLOOR, joints, type Key, poseAt, SEAT, TOP_LOOK, Trader, type Pose} from '../rugi-sama/Character';
import {BOT_IN, DROP, EV, RENT, SALARY, SCENE_FRAMES, SHOT, TOP_IN} from './scheduleV1';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.out) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clamp, easing: e}));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const RED = colors.negative;
const GREEN = colors.positive;
const YELLOW = '#FFD166';
const W = 900;
const H = 540;
const shotOf = (f: number) => {
  let i = 0;
  while (i + 1 < SHOT.length && SHOT[i + 1] <= f) i++;
  return i;
};
const rp = (n: number) => `Rp${Math.round(n).toLocaleString('id-ID')}`;
const short = (n: number) => {
  const a = Math.abs(n);
  const s = n < 0 ? '−' : '';
  if (a < 1) return 'Rp0';
  if (a >= 1e6) return `${s}Rp${(a / 1e6).toLocaleString('id-ID', {maximumFractionDigits: 1})} jt`;
  return `${s}Rp${Math.round(a / 1e3)} rb`;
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
// The room (the same flat set as rugi-sama, plus a wall calendar and a phone)

const Wall = ({color = '#101B33'}: {color?: string}) => (
  <>
    <rect x={-400} y={-200} width={W + 800} height={FLOOR + 200} fill={color} />
    <rect x={-400} y={FLOOR} width={W + 800} height={H} fill="#0A1326" />
    <rect x={-400} y={FLOOR - 6} width={W + 800} height={6} fill="#1A2744" />
  </>
);
const Window = () => (
  <g>
    <rect x={40} y={70} width={190} height={200} rx={8} fill="#08122A" />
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
    <path d="M 135 70 L 135 270 M 40 170 L 230 170" stroke="#2C3A58" strokeWidth={8} />
    <rect x={40} y={70} width={190} height={200} rx={8} fill="none" stroke="#2C3A58" strokeWidth={10} />
  </g>
);
/** A tear-off wall calendar: the date says how much time has passed (25 = payday). */
const Calendar = ({day, flip}: {day: number; flip: number}) => (
  <g transform="translate(372 70)">
    <rect width={120} height={130} rx={10} fill="#F4F6FA" />
    <rect width={120} height={36} rx={10} fill={RED} />
    <rect y={22} width={120} height={14} fill={RED} />
    <text x={60} y={27} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={20} fill="#FFFFFF">
      TANGGAL
    </text>
    <text x={60} y={110} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={66} fill="#0B1220">
      {day}
    </text>
    {flip > 0.01 && flip < 0.99 && (
      <path d={`M 0 36 L 120 36 L 120 ${36 + 94 * (1 - flip)} Q 60 ${36 + 94 * (1 - flip) - 30 * flip} 0 ${36 + 94 * (1 - flip)} Z`} fill="#DDE3EC" />
    )}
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
const Laptop = ({children}: {children?: ReactNode}) => {
  const x = DESK.x + 70;
  const y = DESK.y;
  return (
    <g>
      <rect x={x} y={y - 10} width={180} height={10} rx={3} fill="#6B7A96" />
      <g transform={`translate(${x + 24} ${y - 10}) skewX(-10)`}>
        <rect x={0} y={-118} width={156} height={118} rx={8} fill="#0A1222" stroke="#6B7A96" strokeWidth={6} />
        <g transform="translate(14 -106)">{children}</g>
      </g>
    </g>
  );
};
const MiniChart = ({kind, f}: {kind: 'up' | 'red'; f: number}) => {
  const pts = Array.from({length: 9}, (_, i) => {
    const k = i + Math.floor(f / 4);
    const base = kind === 'red' ? 14 + i * 8.5 : 70 - i * 6;
    return `${i ? 'L' : 'M'} ${i * 16} ${base + Math.sin(k * 1.9) * 5}`;
  });
  return <path d={pts.join(' ')} fill="none" stroke={kind === 'red' ? RED : GREEN} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />;
};
/** A phone on the desk; it buzzes and lights up when a message arrives. */
const Phone = ({f, at, color}: {f: number; at: number; color: string}) => {
  const buzz = f >= at && f < at + 14 ? Math.sin(f * 3.1) * 4 : 0;
  const lit = ramp(f, at, at + 2) * (1 - ramp(f, at + 40, at + 50));
  return (
    <g transform={`translate(${720 + buzz} ${DESK.y - 6}) rotate(-8)`}>
      <rect x={-34} y={-14} width={68} height={14} rx={5} fill="#0A0F1A" stroke="#46587A" strokeWidth={3} />
      {lit > 0.01 && <rect x={-30} y={-12} width={60} height={10} rx={3} fill={color} opacity={lit} />}
      {lit > 0.01 && buzz !== 0 && (
        <path d="M -48 -26 l -8 -8 M 48 -26 l 8 -8 M 0 -32 l 0 -12" stroke="#CFE0FF" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      )}
    </g>
  );
};
/** A phone notification banner across the top of a panel. */
const Banner = ({f, at, title, body, color, out = 1e9}: {f: number; at: number; title: string; body: string; color: string; out?: number}) => {
  const a = ramp(f, at, at + 6);
  const o = a * (1 - ramp(f, out, out + 6));
  if (o <= 0.01) return null;
  return (
    <g transform={`translate(${W / 2} ${70 - (1 - a) * 60})`} opacity={o}>
      <rect x={-330} y={-46} width={660} height={92} rx={22} fill="#F4F6FA" />
      <rect x={-312} y={-28} width={56} height={56} rx={14} fill={color} />
      <text x={-284} y={13} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={34} fill="#FFFFFF">
        Rp
      </text>
      <text x={-238} y={-6} fontFamily={fonts.body} fontWeight={700} fontSize={24} fill="#5B6B86">
        {title}
      </text>
      <text x={-238} y={28} fontFamily={fonts.heading} fontWeight={800} fontSize={32} fill="#0B1220">
        {body}
      </text>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The app (generic, ILUSTRASI): buy, watch it drop, then sell (top) or pay the rent (bottom).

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
const Toast = ({f, at, text, color, y = 380}: {f: number; at: number; text: string; color: string; y?: number}) => {
  const a = ramp(f, at, at + 6);
  if (a <= 0.01) return null;
  const s = a < 1 ? 0.7 + 0.3 * a + Math.sin(a * Math.PI) * 0.08 : 1;
  return (
    <g transform={`translate(295 ${y}) scale(${s})`} opacity={a}>
      <rect x={-250} y={-32} width={500} height={64} rx={16} fill={color} />
      <text textAnchor="middle" y={12} fontFamily={fonts.heading} fontWeight={800} fontSize={32} fill="#06101F">
        {text}
      </text>
    </g>
  );
};

/** Price path: a gentle climb, then the drop (−30% across the drop shot). */
const PRICE = Array.from({length: 60}, (_, i) => 100 + i * 0.25 + Math.sin(i * 1.7) * 1.2 + Math.sin(i * 0.6) * 1.5);
const Chart = ({f, mode}: {f: number; mode: 'buy' | 'drop' | 'after'}) => {
  const n = 40;
  const drop = mode === 'buy' ? 0 : mode === 'drop' ? ramp(f, EV.dropA, EV.dropB, ease.inOut) : 1;
  const pts = Array.from({length: n}, (_, i) => {
    const base = PRICE[i + Math.floor(f / 6) % 10];
    const tail = Math.max(0, (i - 24) / 15); // the last 16 points carry the drop
    return base * (1 - DROP * drop * Math.min(1, tail * 1.2)) + (tail > 0 ? Math.sin(i * 2.3) * 1.4 * drop : 0);
  });
  const lo = 64;
  const hi = 116;
  const sx = (i: number) => 40 + (i / (n - 1)) * 510;
  const sy = (v: number) => 440 - ((v - lo) / (hi - lo)) * 340;
  const d = pts.map((v, i) => `${i ? 'L' : 'M'} ${sx(i).toFixed(1)} ${sy(v).toFixed(1)}`).join(' ');
  const col = drop > 0.05 ? RED : GREEN;
  return (
    <g>
      {[0, 1, 2, 3].map((k) => (
        <line key={k} x1={30} x2={560} y1={110 + k * 110} y2={110 + k * 110} stroke="#1A2438" strokeWidth={2} />
      ))}
      <path d={`${d} L ${sx(n - 1)} 460 L ${sx(0)} 460 Z`} fill={col} opacity={0.12} />
      <path d={d} fill="none" stroke={col} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={sx(n - 1)} cy={sy(pts[n - 1])} r={9} fill={col} />
      {drop > 0.05 && (
        <g transform={`translate(${sx(n - 1) - 70} ${sy(pts[n - 1]) + 46})`} opacity={ramp(drop, 0.2, 0.6)}>
          <rect x={-60} y={-28} width={120} height={50} rx={12} fill={RED} />
          <text textAnchor="middle" y={10} fontFamily={fonts.heading} fontWeight={800} fontSize={30} fill="#06101F">
            {`−${Math.round(DROP * 100 * drop)}%`}
          </text>
        </g>
      )}
    </g>
  );
};

/** The side panel's card: a label and a big rolling value. */
const Big = ({y, label, value, color = '#E6EBF5', size = 46}: {y: number; label: string; value: string; color?: string; size?: number}) => (
  <g>
    <text x={600} y={y} fontFamily={fonts.body} fontWeight={600} fontSize={20} fill="#8A97B0">
      {label}
    </text>
    <text x={600} y={y + size + 2} fontFamily={fonts.heading} fontWeight={800} fontSize={size} fill={color}>
      {value}
    </text>
  </g>
);
const Chip = ({x, y, w, label, on}: {x: number; y: number; w: number; label: string; on: number}) => (
  <g>
    <rect x={x} y={y} width={w} height={46} rx={12} fill={on > 0.5 ? colors.blue : '#1A2438'} stroke={on > 0.5 ? colors.light : '#2C3A58'} strokeWidth={3} />
    <text x={x + w / 2} y={y + 31} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={22} fill="#E6EBF5">
      {label}
    </text>
  </g>
);
const Button = ({x, y, w, label, color, press}: {x: number; y: number; w: number; label: string; color: string; press: number}) => (
  <g transform={`translate(${x + w / 2} ${y + 32}) scale(${1 - press * 0.08}) translate(${-(x + w / 2)} ${-(y + 32)})`}>
    <rect x={x} y={y} width={w} height={64} rx={14} fill={color} />
    <text x={x + w / 2} y={y + 43} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={32} fill="#06101F">
      {label}
    </text>
  </g>
);
/** The "uang hidup" (money to live on) card: the difference between the two, kept on screen during the drop. */
const LifeCard = ({amount, y = 300}: {amount: number; y?: number}) => {
  const ok = amount > 0;
  return (
    <g>
      <rect x={590} y={y} width={280} height={92} rx={14} fill={ok ? 'rgba(25,214,154,0.10)' : 'rgba(255,82,99,0.12)'} stroke={ok ? GREEN : RED} strokeWidth={3} />
      <text x={606} y={y + 30} fontFamily={fonts.body} fontWeight={600} fontSize={20} fill="#A8BDD8">
        Uang buat hidup
      </text>
      <text x={606} y={y + 74} fontFamily={fonts.heading} fontWeight={800} fontSize={38} fill={ok ? GREEN : RED}>
        {rp(amount)}
      </text>
    </g>
  );
};
const press = (f: number, at: number) => ramp(f, at, at + 2) * (1 - ramp(f, at + 3, at + 8));

const AppUI = ({f, who, mode}: {f: number; who: 'top' | 'bot'; mode: 'buy' | 'drop' | 'act'}) => {
  const top = who === 'top';
  const invested = top ? TOP_IN : BOT_IN;
  const kept = SALARY - invested;
  const chips = [
    {label: 'Rp1 jt', x: 600, w: 84},
    {label: 'Rp3 jt', x: 692, w: 84},
    {label: 'SEMUA', x: 784, w: 86},
  ];
  const pick = top ? 2 : 0;
  const head = mode === 'buy' ? 'Beli BTC' : mode === 'drop' ? 'Portofolio' : top ? 'Jual BTC' : 'Bayar kos';
  let side: ReactNode = null;
  let cur: {x: number; y: number; press: number} | null = null;
  if (mode === 'buy') {
    const chosen = ramp(f, EV.chip, EV.chip + 2);
    const amount = mix(0, invested, ramp(f, EV.chip, EV.chip + 8, ease.out));
    cur = cursorAt(f, [
      {f: SHOT[1], x: 420, y: 330},
      {f: EV.chip, x: chips[pick].x + chips[pick].w / 2, y: 250, click: true},
      {f: EV.buy, x: 735, y: 352, click: true},
    ]);
    side = (
      <>
        <Big y={112} label="Saldo" value={rp(f < EV.buy ? SALARY : kept)} size={34} color={f >= EV.buy && kept === 0 ? RED : '#E6EBF5'} />
        <Big y={176} label="Jumlah beli" value={rp(amount)} size={34} color={colors.light} />
        {chips.map((c, k) => (
          <Chip key={k} x={c.x} y={226} w={c.w} label={c.label} on={k === pick ? chosen : 0} />
        ))}
        <Button x={600} y={320} w={270} label="BELI" color={GREEN} press={press(f, EV.buy)} />
        <Toast f={f} at={EV.buy + 1} text={top ? 'Rp6 jt masuk BTC' : 'Rp1 jt masuk, Rp5 jt disimpan'} color={GREEN} />
      </>
    );
  } else if (mode === 'drop') {
    const d = ramp(f, EV.dropA, EV.dropB, ease.inOut);
    const value = invested * (1 - DROP * d);
    side = (
      <>
        <Big y={112} label="Nilai BTC lo" value={rp(value)} color={d > 0.05 ? RED : '#E6EBF5'} size={42} />
        <Big y={210} label="Turun" value={short(-invested * DROP * d)} color={RED} size={34} />
        <LifeCard amount={kept} y={290} />
      </>
    );
  } else {
    // act: top sells everything at the bottom; bottom pays the rent from what he kept
    const sold = ramp(f, EV.act, EV.act + 2);
    cur = cursorAt(f, [
      {f: SHOT[5], x: 420, y: 330},
      ...(top ? [{f: EV.chip2, x: 827, y: 250, click: true}] : [{f: EV.chip2, x: 735, y: 205}]),
      {f: EV.act, x: 735, y: 352, click: true},
    ]);
    side = top ? (
      <>
        <Big y={112} label="Jual" value={rp(TOP_IN * (1 - DROP))} size={34} color="#E6EBF5" />
        <Big y={176} label="Harga beli tadi" value={rp(TOP_IN)} size={28} color="#8A97B0" />
        <Chip x={784} y={226} w={86} label="SEMUA" on={ramp(f, EV.chip2, EV.chip2 + 2)} />
        <Button x={600} y={320} w={270} label="JUAL" color={RED} press={press(f, EV.act)} />
        <Toast f={f} at={EV.act + 1} text={`Terjual. Rugi ${short(-TOP_IN * DROP)}`} color={RED} />
      </>
    ) : (
      <>
        <Big y={112} label="Bayar kos" value={rp(RENT)} size={34} color="#E6EBF5" />
        <LifeCard amount={sold > 0.5 ? kept - RENT : kept} y={190} />
        <Button x={600} y={318} w={270} label="BAYAR" color={colors.light} press={press(f, EV.act)} />
        <Toast f={f} at={EV.act + 1} text="Kos lunas. BTC tetap." color={GREEN} />
      </>
    );
  }
  return (
    <g>
      <rect width={W} height={H} fill="#090E18" />
      <text x={30} y={46} fontFamily={fonts.heading} fontWeight={800} fontSize={28} fill="#E6EBF5">
        {head}
      </text>
      <text x={W - 30} y={46} textAnchor="end" fontFamily={fonts.body} fontWeight={600} fontSize={20} fill="#6B7A96">
        Ilustrasi
      </text>
      {mode === 'act' && !top ? (
        <g>
          {/* the bank side: the rent leaves the kept money, the BTC line keeps moving untouched */}
          <Chart f={f} mode="after" />
        </g>
      ) : (
        <Chart f={f} mode={mode === 'buy' ? 'buy' : mode === 'drop' ? 'drop' : 'after'} />
      )}
      <rect x={580} y={70} width={300} height={392} rx={16} fill="#0F1626" opacity={0.96} />
      {side}
      {cur && <Cursor x={cur.x} y={cur.y} press={cur.press} />}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------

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
const Stamp = ({f, at, text, color, w = 340, size = 30}: {f: number; at: number; text: string; color: string; w?: number; size?: number}) => {
  const a = ramp(f, at, at + 8);
  if (a <= 0.01) return null;
  const s = a < 1 ? 0.55 + 0.45 * a + Math.sin(a * Math.PI) * 0.16 : 1;
  return (
    <g transform={`translate(${W - 30 - w / 2} 70) rotate(3) scale(${s})`} opacity={a}>
      <rect x={-w / 2} y={-30} width={w} height={60} rx={14} fill={color} />
      <text textAnchor="middle" y={11} fontFamily={fonts.heading} fontWeight={800} fontSize={size} fill="#06101F">
        {text}
      </text>
    </g>
  );
};

const SEAT_X = 320;
const dayAt = (f: number) => (f < SHOT[2] ? 25 : f < SHOT[4] ? 28 : 30);
const flipAt = (f: number) => (f >= SHOT[2] && f < SHOT[2] + 10 ? ramp(f, SHOT[2], SHOT[2] + 10) : f >= SHOT[4] && f < SHOT[4] + 10 ? ramp(f, SHOT[4], SHOT[4] + 10) : 0);

const topPose = (f: number): Pose => {
  const keys: Key[] = [
    {f: 0, p: 'sit', x: SEAT_X},
    {f: EV.react - 2, p: 'sit', x: SEAT_X},
    {f: EV.react + 6, p: 'fist', x: SEAT_X, e: ease.out},
    {f: SHOT[1], p: 'fist', x: SEAT_X},
    {f: SHOT[2], p: 'hunch', x: SEAT_X + 6},
    {f: SHOT[4] + 4, p: 'hunch', x: SEAT_X + 6},
    {f: EV.panic + 4, p: 'hands', x: SEAT_X, e: ease.out},
    {f: SHOT[6], p: 'hands', x: SEAT_X},
    {f: SHOT[6] + 8, p: 'cry', x: SEAT_X + 40, e: ease.inOut},
    {f: EV.head, p: 'cry', x: SEAT_X + 40},
    {f: EV.head + 10, p: 'desk', x: SEAT_X + 30, e: ease.inOut},
    {f: EV.lift - 2, p: 'desk', x: SEAT_X + 30},
    {f: EV.lift + 8, p: 'hands', x: SEAT_X + 10, e: ease.out},
    {f: EV.lift + 26, p: 'hands', x: SEAT_X + 10},
    {f: EV.lift + 36, p: 'desk', x: SEAT_X + 30, e: ease.in},
  ];
  const p = poseAt(f, keys);
  if (f >= EV.react + 6 && f < SHOT[1]) p.uN += Math.sin(f * 0.9) * 10; // fist pump
  if (f >= SHOT[6] + 8) {
    const sob = Math.max(0, Math.sin(f * 0.21)) * Math.abs(Math.sin(f * 1.3));
    p.lean += sob * 2.2;
    p.head += sob * 2.5;
  }
  return p;
};
const topExpr = (f: number): Expr => {
  if (f < EV.react) return {brow: 0, eye: 'wide', mouth: 'o', glow: GREEN, glowA: 0.2};
  if (f < SHOT[2]) return {brow: -0.3, eye: 'happy', mouth: 'smile', glow: GREEN, glowA: 0.25};
  if (f < EV.redScreen) return {brow: 0, eye: 'open', mouth: 'flat', glow: RED, glowA: 0.2};
  if (f < SHOT[4]) return {brow: -0.6, eye: 'wide', mouth: 'o', sweat: 0.7, glow: RED, glowA: 0.35};
  if (f < SHOT[6]) return {brow: -1, eye: 'wide', mouth: 'wobble', sweat: 1, glow: RED, glowA: 0.45};
  if (f >= EV.lift + 4 && f < EV.lift + 32) return {brow: -1, eye: 'down', mouth: 'wobble', glow: RED, glowA: 0.3, tear: 0.8};
  return {brow: -1, eye: 'closed', mouth: 'frown', glow: RED, glowA: 0.15};
};
const botPose = (f: number): Pose => {
  const keys: Key[] = [
    {f: 0, p: 'sit', x: SEAT_X},
    {f: EV.react, p: 'sit', x: SEAT_X},
    {f: EV.react + 8, p: 'calm', x: SEAT_X - 4},
    {f: SHOT[2], p: 'type', x: SEAT_X + 4},
    {f: EV.redScreen + 6, p: 'calm', x: SEAT_X - 4},
    {f: EV.kos + 6, p: 'reach', x: SEAT_X + 4},
    {f: SHOT[6], p: 'mug', x: SEAT_X},
    {f: EV.sip - 2, p: 'mug', x: SEAT_X},
    {f: EV.sip + 8, p: 'sip', x: SEAT_X, e: ease.out},
    {f: EV.sip + 22, p: 'sip', x: SEAT_X},
    {f: EV.sip + 32, p: 'mug', x: SEAT_X},
    ...[EV.sip2, EV.sip3].flatMap((at): Key[] => [
      {f: at - 2, p: 'mug', x: SEAT_X},
      {f: at + 8, p: 'sip', x: SEAT_X, e: ease.out},
      {f: at + 22, p: 'sip', x: SEAT_X},
      {f: at + 32, p: 'mug', x: SEAT_X},
    ]),
  ];
  return poseAt(f, keys);
};
const botExpr = (f: number): Expr => {
  if (f < EV.react) return {brow: 0, eye: 'wide', mouth: 'o', glow: GREEN, glowA: 0.2};
  if (f < SHOT[2]) return {brow: -0.2, eye: 'happy', mouth: 'smile', glow: GREEN, glowA: 0.2};
  if (f < EV.redScreen + 4) return {brow: 0, eye: 'open', mouth: 'o', glow: RED, glowA: 0.2};
  if (f < SHOT[4]) return {brow: -0.4, eye: 'closed', mouth: 'sigh', glow: RED, glowA: 0.15};
  if (f < SHOT[6]) return {brow: 0, eye: 'open', mouth: 'flat', look: 2};
  if ([EV.sip, EV.sip2, EV.sip3].some((at) => f >= at && f < at + 30)) return {brow: -0.2, eye: 'closed', mouth: 'sip'};
  return {brow: -0.2, eye: 'happy', mouth: 'smile'};
};

const Side = ({f, who}: {f: number; who: 'top' | 'bot'}) => {
  const top = who === 'top';
  const i = shotOf(f);
  const t = (f - SHOT[i]) / 40;
  const p = top ? topPose(f) : botPose(f);
  const e = top ? topExpr(f) : botExpr(f);
  const head = joints(p).head;
  const red = f >= EV.redScreen;
  const hit = top ? ramp(f, EV.panic - 1, EV.panic + 1) * (1 - ramp(f, EV.panic + 2, EV.panic + 12)) : 0;
  const room = (
    <>
      <Wall />
      <Window />
      <Calendar day={dayAt(f)} flip={flipAt(f)} />
      <Chair x={SEAT_X} />
      <Desk />
      <Laptop>
        <MiniChart kind={red ? 'red' : 'up'} f={f} />
      </Laptop>
      <Phone f={f} at={f < SHOT[3] ? EV.notif : EV.kos} color={f < SHOT[3] ? GREEN : YELLOW} />
      <Trader p={p} e={e} look={top ? TOP_LOOK : BOT_LOOK} f={f} farOver={top && f >= SHOT[6] + 4} prop={!top && f >= SHOT[6] ? 'mug' : undefined} />
      {top && f >= SHOT[6] + 10 &&
        [0, 1, 2].map((k) => {
          const hd = joints(p).armN.h;
          const u = ((f - SHOT[6]) / 22 + k / 3) % 1;
          const x0 = hd[0] + (k - 1) * 8;
          const y0 = hd[1] + 14;
          const y = y0 + u * u * (DESK.y - 4 - y0);
          return <path key={k} d={`M ${x0} ${y - 7} Q ${x0 + 5} ${y + 1} ${x0} ${y + 5} Q ${x0 - 5} ${y + 1} ${x0} ${y - 7} Z`} fill="#8FD3FF" opacity={u < 0.95 ? 1 : 0} />;
        })}
      {top && f >= EV.react + 6 && f < SHOT[1] && (
        <g stroke={GREEN} strokeWidth={6} strokeLinecap="round" opacity={0.9}>
          <path d={`M ${head[0] + 56} ${head[1] - 34} l 16 -14 M ${head[0] + 42} ${head[1] - 50} l 8 -18 M ${head[0] + 22} ${head[1] - 56} l 0 -18`} />
        </g>
      )}
    </>
  );
  let body: ReactNode;
  if (i === 1) body = <AppUI f={f} who={who} mode="buy" />;
  else if (i === 3) body = <AppUI f={f} who={who} mode="drop" />;
  else if (i === 5) body = <AppUI f={f} who={who} mode="act" />;
  else if (i === 2) body = <Cam f={f} x={head[0] + 80} y={196} z={1.8} t={t}>{room}</Cam>;
  else if (i === 6) body = <Cam f={f} x={head[0] + 60} y={200} z={1.85} t={t}>{room}</Cam>;
  else if (i >= 7) {
    const u = f - SHOT[7];
    body = <Cam f={f} x={W / 2 + (top ? 1 : -1) * u * 0.22} y={H / 2 - u * 0.08} t={u / 70}>{room}</Cam>;
  }
  else body = <Cam f={f} t={t} shake={hit * 8}>{room}</Cam>;

  // the running P/L in the corner (unrealised for bottom; locked for top once he sells)
  const d = ramp(f, EV.dropA, EV.dropB, ease.inOut);
  const invested = top ? TOP_IN : BOT_IN;
  const pl = -invested * DROP * d;
  const locked = top && f >= EV.act;
  return (
    <>
      {body}
      {(i === 0 || i === 4) && (
        <Banner
          f={f}
          at={i === 0 ? EV.notif : EV.kos}
          out={i === 0 ? SHOT[1] - 6 : SHOT[5] - 6}
          title={i === 0 ? 'Gaji masuk' : 'Pengingat'}
          body={i === 0 ? `+${rp(SALARY)}` : `Kos jatuh tempo besok: ${short(RENT)}`}
          color={i === 0 ? GREEN : YELLOW}
        />
      )}
      {i >= 7 && (top ? <Stamp f={f} at={EV.head} text="RUGI DIKUNCI" color={RED} /> : <Stamp f={f} at={EV.safe} text="KOS LUNAS, BTC TETAP" color={GREEN} w={360} size={27} />)}
      <Chrome
        choice={top ? 'SEMUA MASUK' : 'SEBAGIAN AJA'}
        color={top ? RED : GREEN}
        label={locked ? 'P/L (sudah dijual)' : d > 0.02 && !top && f >= EV.act ? 'P/L (belum dijual)' : 'P/L'}
        value={short(pl)}
        valueColor={pl < -1 ? RED : '#E6EBF5'}
      />
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------

const Panel = ({y, color, children}: {y: number; color: string; children: ReactNode}) => (
  <div style={{position: 'absolute', left: 90, top: y, width: W, height: H, borderRadius: 26, overflow: 'hidden', background: '#0B1730'}}>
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
  const headIn = ramp(f, 0, 8);
  const card = ramp(f, EV.final + 12, EV.final + 20);
  const line2 = ramp(f, EV.line2, EV.line2 + 8);
  const cardS = card < 1 ? 0.7 + 0.3 * card + Math.sin(card * Math.PI) * 0.06 : 1;
  return (
    <AbsoluteFill style={{background: colors.bg}}>
      {head > 0.01 && (
        <div style={{position: 'absolute', left: 90, right: 90, top: 262, textAlign: 'center', opacity: head * Math.max(0.001, headIn), transform: `translateY(${-(1 - head) * 40 + (1 - headIn) * 30}px)`}}>
          <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 50, color: colors.text}}>GAJINYA SAMA</div>
          <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 124, color: GREEN, lineHeight: 1.02, letterSpacing: '-0.03em'}}>Rp6 JUTA</div>
          <div style={{position: 'absolute', right: 0, top: 168, fontFamily: fonts.body, fontWeight: 600, fontSize: 20, color: colors.muted}}>Ilustrasi</div>
        </div>
      )}
      <Panel y={mix(450, 262, fin)} color={RED}>
        <Side f={f} who="top" />
      </Panel>
      <Panel y={1010} color={GREEN}>
        <Side f={f} who="bot" />
      </Panel>
      {card > 0.01 && (
        <div style={{position: 'absolute', left: 90, width: W, top: 818, height: 176, opacity: card, transform: `scale(${cardS})`}}>
          <div style={{width: '100%', height: '100%', background: '#FFFFFF', borderRadius: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.25)'}}>
            <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 42, color: '#0B1220', letterSpacing: '-0.01em'}}>Yang bikin panik bukan turunnya.</div>
            <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 52, color: '#0B1220', letterSpacing: '-0.02em', opacity: line2, transform: `translateY(${(1 - line2) * 16}px)`}}>
              Tapi uang yang lo <span style={{color: RED}}>butuhin besok.</span>
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const FILM_FRAMES = SCENE_FRAMES;
