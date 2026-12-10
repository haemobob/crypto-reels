/**
 * gaji-masuk v2 (user, 9 Dec 2026: keep the concept and the relatable "show a person" style, but not the rugi-sama
 * layout; play with camera angles so it isn't static; a stronger visual that shows what the Reel is saying).
 *
 * The idea is made physical: the salary is six stacks of notes (generic drawings, Rp1 jt each) on two desks in two
 * neighbouring kos rooms, seen top-down through the wall between them. Each desk gets a BTC box and an envelope
 * "UANG BUAT HIDUP". A sweeps all six into BTC; B puts one in and keeps five. Three days later BTC is −30%: a red piece
 * breaks off every stack in the BTC boxes and flies away. TOK TOK: the landlady's note slides under both doors (low
 * angle from the floor). A's envelope is empty, so he empties the BTC box at a loss to pay; B pays from the envelope
 * and leaves his BTC alone (still −30%, unsold). Then the side cross-section of the building: B's coffee, A's head on
 * the desk, a crane out to the whole kos at night, and the message.
 *
 * Camera angles: top-down desks (push, whip, dutch tilt), side cross-section with face close-ups, a floor-level low
 * angle at the doors, a final crane. All amounts are ILUSTRASI.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {type Expr, joints, type Key, type Look, poseAt, type Pose, Trader} from '../rugi-sama/Character';
import {DROP, EV, RENT, SALARY, SCENE_FRAMES, SH} from './schedule';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.out) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clamp, easing: e}));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const RED = colors.negative;
const GREEN = colors.positive;
const rp = (n: number) => `Rp${Math.round(n).toLocaleString('id-ID')}`;
const inShot = (f: number, k: keyof typeof SH) => f >= SH[k][0] && f < SH[k][1];

/** Two new tenants (not the rugi-sama pair): A in a brick-red hoodie, B in teal. */
const A_LOOK: Look = {skin: '#B97A4E', skinShade: '#9C6238', hair: '#1B1410', hairStyle: 'messy', hoodie: '#C2453A', hoodieShade: '#963229', pants: '#1E2533'};
const B_LOOK: Look = {skin: '#E3B088', skinShade: '#C48E63', hair: '#2A1B12', hairStyle: 'neat', hoodie: '#2F9E8F', hoodieShade: '#22776B', pants: '#22304A'};

// ---------------------------------------------------------------------------------------------------------------
// Camera: the world point (x, y) at the frame centre, zoom z, roll r (degrees). Keys hold between moves.

type CK = {f: number; x: number; y: number; z: number; r?: number};
const camAt = (keys: CK[], f: number) => {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].f <= f) i++;
  const a = keys[i];
  const b = keys[i + 1];
  if (!b || f <= a.f) return {x: a.x, y: a.y, z: a.z, r: a.r ?? 0};
  const t = interpolate(f, [a.f, b.f], [0, 1], {...clamp, easing: ease.inOut});
  return {x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), z: mix(a.z, b.z, t), r: mix(a.r ?? 0, b.r ?? 0, t)};
};
/** Holds become slow drifts: a pair of keys with the same values still moves a little. */
const World = ({keys, f, shake = 0, children}: {keys: CK[]; f: number; shake?: number; children: ReactNode}) => {
  const c = camAt(keys, f);
  const p = camAt(keys, f - 1);
  const v = Math.hypot((c.x - p.x) * c.z, (c.y - p.y) * c.z);
  const blur = Math.min(26, v * 0.22);
  const drift = 1 + 0.012 * Math.sin(f / 37);
  const sx = Math.sin(f * 2.9) * shake;
  const sy = Math.cos(f * 3.3) * shake * 0.7;
  const id = `mb${Math.round(blur * 10)}`;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={`${blur.toFixed(1)} ${(blur * 0.15).toFixed(1)}`} />
        </filter>
      </defs>
      <g filter={blur > 0.6 ? `url(#${id})` : undefined} transform={`translate(${540 + sx} ${960 + sy}) rotate(${c.r}) scale(${c.z * drift}) translate(${-c.x} ${-c.y})`}>
        {children}
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// TOP-DOWN: both desks through the wall

const CX = [270, 810] as const;
const BOX_Y = 790;
const ENV_Y = 1080;
const NOTE_Y = 1330;
type P = [number, number];
const fanSlot = (r: number, k: number): P => [CX[r] + ((k % 3) - 1) * 130, 1340 + (k < 3 ? -52 : 52)];
const boxSlot = (r: number, k: number): P => [CX[r] + ((k % 3) - 1) * 118, BOX_Y + (k < 3 ? -52 : 52)];
const envSlot = (r: number, k: number): P => [CX[r] + ((k % 3) - 1) * 118, ENV_Y + (k < 3 ? -44 : 44)];
const noteSlot = (r: number, k: number): P => [CX[r] - 104 + k * 16, NOTE_Y + 2 - k * 7];
const phonePos = (r: number): P => [CX[r], 900];

/** Each stack's path: waypoints [frame, position, rotation]; it moves between consecutive waypoints. */
type WP = [number, P, number];
const ROT = [-6, 4, -3, 7, -5, 3];
const stackPaths = (r: number): WP[][] =>
  Array.from({length: 6}, (_, k) => {
    const born = EV.fan + k * 3;
    const wps: WP[] = [
      [born, phonePos(r), 0],
      [born + 12, fanSlot(r, k), ROT[k]],
    ];
    if (r === 0) {
      const s = EV.aSweep + k * 1.5;
      wps.push([s, fanSlot(r, k), ROT[k]], [s + 12, boxSlot(r, k), ROT[k] * 0.5]);
      const t = EV.sell + k * 1.5;
      wps.push([t, boxSlot(r, k), ROT[k] * 0.5], [t + 12, envSlot(r, k), ROT[k]]);
      if (k < 3) wps.push([EV.payA + k * 3, envSlot(r, k), ROT[k]], [EV.payA + k * 3 + 10, noteSlot(r, k), -2 + k * 3]);
    } else if (k === 0) {
      wps.push([EV.bOne, fanSlot(r, 0), ROT[0]], [EV.bOne + 12, [CX[r], BOX_Y], 0]);
    } else {
      const s = EV.bFive + (k - 1) * 1.5;
      wps.push([s, fanSlot(r, k), ROT[k]], [s + 12, envSlot(r, k - 1), ROT[k] * 0.5]);
      if (k <= 2) wps.push([EV.payB + (k - 1) * 4, envSlot(r, k - 1), ROT[k] * 0.5], [EV.payB + (k - 1) * 4 + 10, noteSlot(r, k - 1), -2 + k * 3]);
    }
    return wps;
  });
const PATHS = [stackPaths(0), stackPaths(1)];
const stackAt = (wps: WP[], f: number) => {
  if (f < wps[0][0]) return null;
  let i = 0;
  while (i + 1 < wps.length && wps[i + 1][0] <= f) i++;
  const a = wps[i];
  const b = wps[i + 1];
  if (!b) return {p: a[1], rot: a[2], moving: false, s: 1};
  const t = interpolate(f, [a[0], b[0]], [0, 1], {...clamp, easing: ease.inOut});
  const moving = t > 0 && t < 1 && (a[1][0] !== b[1][0] || a[1][1] !== b[1][1]);
  const s = i === 0 ? 0.25 + 0.75 * t : 1 + (moving ? Math.sin(t * Math.PI) * 0.12 : 0);
  return {p: [mix(a[1][0], b[1][0], t), mix(a[1][1], b[1][1], t)] as P, rot: mix(a[2], b[2], t), moving, s};
};
/** In the BTC box during the drop: A's six, B's one. */
const inBtc = (r: number, k: number) => (r === 0 ? true : k === 0);
const lossT = (r: number, k: number, f: number) => (inBtc(r, k) ? ramp(f, EV.dropA + k * 3, EV.dropA + 22 + k * 3, ease.inOut) : 0);

/** A stack of generic notes seen from above (not a real banknote design). */
const Stack = ({x, y, rot, s, loss}: {x: number; y: number; rot: number; s: number; loss: number}) => {
  const w = 104;
  const h = 54;
  const keep = loss > 0 ? w * (1 - DROP) : w;
  const note = (dx: number, dy: number, ww: number, fill: string) => (
    <rect x={-w / 2 + dx} y={-h / 2 + dy} width={ww} height={h} rx={6} fill={fill} stroke="#2C6E50" strokeWidth={2.5} />
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-w / 2 + 6} y={-h / 2 + 8} width={keep} height={h} rx={6} fill="#000" opacity={0.25} />
      {note(4, 4, keep, '#7DC59A')}
      {note(2, 2, keep, '#8DD3A8')}
      {note(0, 0, keep, '#A3E0BA')}
      <ellipse cx={-w / 2 + Math.min(keep, w) * 0.42} cy={0} rx={13} ry={16} fill="none" stroke="#2C6E50" strokeWidth={2.5} opacity={0.7} />
      <rect x={-w / 2 + Math.min(keep, w) * 0.62} y={-h / 2} width={15} height={h} fill="#F4F6FA" opacity={0.9} />
      {loss > 0 && loss < 1 && (
        <g transform={`translate(${-w / 2 + keep + 15} ${-loss * 120}) rotate(${loss * 50})`} opacity={1 - loss}>
          <rect x={-15} y={-h / 2} width={w * DROP} height={h} rx={6} fill={RED} stroke="#8A1E2B" strokeWidth={2.5} />
        </g>
      )}
    </g>
  );
};

/** A forearm and hand reaching in from the bottom of the frame, seen from above. */
const Hand = ({x, y, look, rot = 0}: {x: number; y: number; look: Look; rot?: number}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-38} y={40} width={76} height={1400} rx={30} fill={look.hoodie} />
    <rect x={-38} y={40} width={76} height={26} rx={10} fill={look.hoodieShade} />
    <rect x={-28} y={8} width={56} height={50} rx={18} fill={look.skinShade} />
    <ellipse cx={0} cy={0} rx={34} ry={38} fill={look.skin} />
    {[-21, -7, 7, 21].map((dx, i) => (
      <rect key={i} x={dx - 7} y={-62 + Math.abs(dx) * 0.5} width={14} height={40} rx={7} fill={look.skin} />
    ))}
    <rect x={-52} y={-14} width={34} height={14} rx={7} fill={look.skin} transform="rotate(-30 -36 -7)" />
  </g>
);
/** Where each room's hand is: with the stacks it is moving, or shaking the envelope; otherwise out of frame. */
const HAND_WINDOWS: Array<Array<{a: number; b: number; stacks?: number[]; at?: P}>> = [
  [
    {a: EV.aSweep, b: EV.aSweep + 20, stacks: [0, 1, 2, 3, 4, 5]},
    {a: EV.shake, b: EV.shake + 16, at: [CX[0] - 110, ENV_Y + 20]},
    {a: EV.sell, b: EV.sell + 20, stacks: [0, 1, 2, 3, 4, 5]},
    {a: EV.payA, b: EV.payA + 16, stacks: [0, 1, 2]},
  ],
  [
    {a: EV.bOne, b: EV.bOne + 12, stacks: [0]},
    {a: EV.bFive, b: EV.bFive + 20, stacks: [1, 2, 3, 4, 5]},
    {a: EV.payB, b: EV.payB + 16, stacks: [1, 2]},
  ],
];
const handAt = (r: number, f: number) => {
  let best: {pres: number; pos: P} = {pres: 0, pos: [CX[r], 1900]};
  for (const w of HAND_WINDOWS[r]) {
    const pres = ramp(f, w.a - 9, w.a - 1, ease.out) * (1 - ramp(f, w.b, w.b + 10, ease.in));
    if (pres <= best.pres) continue;
    let pos: P;
    if (w.at) pos = [w.at[0] + Math.sin(f * 1.6) * 14 * ramp(f, w.a, w.a + 3), w.at[1]];
    else {
      const pts = w.stacks!.map((k) => stackAt(PATHS[r][k], Math.max(f, w.a))?.p ?? phonePos(r));
      pos = [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length + 46];
    }
    best = {pres, pos};
  }
  if (best.pres <= 0.01) return null;
  return [mix(CX[r] + 40, best.pos[0], best.pres), mix(2000, best.pos[1], best.pres)] as P;
};

const Phone = ({r, f}: {r: number; f: number}) => {
  const [x0, y0] = phonePos(r);
  const t = ramp(f, EV.boxes - 8, EV.boxes + 4, ease.in);
  if (t >= 1) return null;
  const x = x0 + (r === 0 ? -1 : 1) * 160 * t;
  const y = mix(y0, 380, t);
  const s = 1 - 0.3 * t;
  const buzz = f >= EV.notif && f < EV.notif + 12 ? Math.sin(f * 3.3) * 5 : 0;
  const lit = ramp(f, EV.notif, EV.notif + 3);
  return (
    <g transform={`translate(${x + buzz} ${y}) rotate(${-6 + buzz * 0.4}) scale(${s})`}>
      <rect x={-70} y={-130} width={140} height={260} rx={22} fill="#0A0F1A" stroke="#46587A" strokeWidth={5} />
      <rect x={-60} y={-118} width={120} height={236} rx={14} fill={lit > 0.5 ? '#10213F' : '#0A1222'} />
      {lit > 0.01 && (
        <g opacity={lit}>
          <rect x={-54} y={-80} width={108} height={86} rx={12} fill="#F4F6FA" />
          <text x={0} y={-52} textAnchor="middle" fontFamily={fonts.body} fontWeight={700} fontSize={17} fill="#5B6B86">
            Gaji masuk
          </text>
          <text x={0} y={-20} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={20} fill="#0E9F6E">
            +Rp6.000.000
          </text>
        </g>
      )}
    </g>
  );
};
const BtcBox = ({r, f, sold}: {r: number; f: number; sold: number}) => {
  const a = ramp(f, EV.boxes + r * 2, EV.boxes + 10 + r * 2);
  if (a <= 0.01) return null;
  const s = a < 1 ? 0.6 + 0.4 * a + Math.sin(a * Math.PI) * 0.1 : 1;
  const cx = CX[r];
  return (
    <g transform={`translate(${cx} ${BOX_Y}) scale(${s})`} opacity={a}>
      <rect x={-200} y={-125} width={400} height={250} rx={18} fill="#0A1222" stroke={colors.blue} strokeWidth={10} />
      <rect x={-186} y={-111} width={372} height={222} rx={10} fill="#0E1A35" />
      <g transform="translate(-200 -150)">
        <rect width={124} height={44} rx={12} fill={colors.blue} />
        <circle cx={26} cy={22} r={15} fill="#F7931A" />
        <text x={26} y={29} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={20} fill="#FFFFFF">
          ₿
        </text>
        <text x={50} y={31} fontFamily={fonts.heading} fontWeight={800} fontSize={26} fill="#FFFFFF">
          BTC
        </text>
      </g>
      {sold > 0.01 && (
        <g transform={`rotate(-8) scale(${1.4 - 0.4 * sold})`} opacity={sold}>
          <rect x={-180} y={-58} width={360} height={116} rx={14} fill="none" stroke={RED} strokeWidth={9} />
          <text y={-6} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={42} fill={RED}>
            DIJUAL RUGI
          </text>
          <text y={40} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={40} fill={RED}>
            −Rp1,8 jt
          </text>
        </g>
      )}
    </g>
  );
};
const Envelope = ({r, f, empty}: {r: number; f: number; empty: boolean}) => {
  const a = ramp(f, EV.boxes + 4 + r * 2, EV.boxes + 14 + r * 2);
  if (a <= 0.01) return null;
  const s = a < 1 ? 0.6 + 0.4 * a + Math.sin(a * Math.PI) * 0.1 : 1;
  const wob = r === 0 && f >= EV.shake && f < EV.shake + 16 ? Math.sin((f - EV.shake) * 1.6) * 6 : 0;
  return (
    <g transform={`translate(${CX[r]} ${ENV_Y}) rotate(${wob}) scale(${s})`} opacity={a}>
      <rect x={-200} y={-105} width={400} height={210} rx={14} fill="#E9D3A8" stroke="#B89A66" strokeWidth={5} />
      <path d="M -200 -105 L 0 -10 L 200 -105" fill="none" stroke="#B89A66" strokeWidth={5} />
      <g transform="translate(-200 -132)">
        <rect width={252} height={44} rx={12} fill={GREEN} />
        <text x={16} y={31} fontFamily={fonts.heading} fontWeight={800} fontSize={23} fill="#06101F">
          UANG BUAT HIDUP
        </text>
      </g>
      {empty && f >= EV.shake && f < EV.shake + 24 && (
        <text x={80} y={40} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={44} fill="#8A6A3A" opacity={ramp(f, EV.shake + 2, EV.shake + 6)}>
          kosong
        </text>
      )}
    </g>
  );
};
/** An amount tag hung on the top-right corner of the box or envelope (right edge at x). */
const Chip = ({x, y, text, color, a}: {x: number; y: number; text: string; color: string; a: number}) => {
  if (a <= 0.01) return null;
  const w = text.length * 19 + 34;
  return (
    <g transform={`translate(${x} ${y})`} opacity={a}>
      <rect x={-w} y={-24} width={w} height={48} rx={24} fill="#06101F" stroke={color} strokeWidth={3} />
      <text x={-w / 2} y={11} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={31} fill={color}>
        {text}
      </text>
    </g>
  );
};
const Note = ({r, f}: {r: number; f: number}) => {
  const a = ramp(f, SH.act[0] - 2, SH.act[0] + 6);
  if (a <= 0.01) return null;
  return (
    <g>
      <g transform={`translate(${CX[r]} ${NOTE_Y}) rotate(3)`} opacity={a}>
        <rect x={-170} y={-50} width={340} height={100} rx={6} fill="#FBFBF7" />
        <text x={-150} y={-12} fontFamily={fonts.body} fontWeight={700} fontSize={22} fill="#5B6B86">
          Bayar kos besok ya
        </text>
        <text x={-150} y={30} fontFamily={fonts.heading} fontWeight={800} fontSize={34} fill="#0B1220">
          {rp(RENT)}
        </text>
      </g>
    </g>
  );
};
/** The LUNAS stamp, drawn above the money so nothing covers it. */
const NoteStamp = ({r, f}: {r: number; f: number}) => {
  const at = r === 0 ? EV.payA + 16 : EV.paid;
  const paid = ramp(f, at, at + 8);
  if (paid <= 0.01) return null;
  const c = r === 0 ? '#5B6B86' : '#0FA678';
  return (
    <g transform={`translate(${CX[r] + 78} ${NOTE_Y - 6}) rotate(-10) scale(${1.5 - 0.5 * paid})`} opacity={paid}>
      <rect x={-112} y={-36} width={224} height={72} rx={12} fill="#FBFBF7" fillOpacity={0.88} stroke={c} strokeWidth={8} />
      <text y={14} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={42} fill={c}>
        LUNAS
      </text>
    </g>
  );
};

const DeskRoom = ({r, f}: {r: number; f: number}) => {
  const cx = CX[r];
  const look = r === 0 ? A_LOOK : B_LOOK;
  const hand = handAt(r, f);
  const soldA = r === 0 ? ramp(f, EV.sold, EV.sold + 8) : 0;
  // chips: amounts by moment
  const d = ramp(f, EV.dropA, EV.dropB, ease.inOut);
  const inBox = Math.round((r === 0 ? (f < EV.aSweep + 12 ? 0 : f < EV.sell + 12 ? 6e6 * (1 - DROP * d) : 0) : f < EV.bOne + 12 ? 0 : 1e6 * (1 - DROP * d)) / 1e4) * 1e4;
  const inEnv = r === 0 ? (f < EV.sell + 12 ? 0 : f < EV.payA + 12 ? 4.2e6 : 2.2e6) : f < EV.bFive + 12 ? 0 : f < EV.payB + 10 ? 5e6 : 3e6;
  const chipA = ramp(f, EV.boxes + 8, EV.boxes + 16);
  const boxColor = d > 0.05 && inBox > 0 ? RED : colors.light;
  return (
    <g>
      {/* desk */}
      <rect x={cx - 244} y={560} width={488} height={900} rx={20} fill="#8A6446" />
      {Array.from({length: 10}, (_, i) => (
        <path key={i} d={`M ${cx - 230} ${600 + i * 92} Q ${cx} ${590 + i * 92 + (i % 2 ? 12 : -10)} ${cx + 230} ${604 + i * 92}`} stroke="#7A563A" strokeWidth={3} fill="none" opacity={0.6} />
      ))}
      <BtcBox r={r} f={f} sold={soldA} />
      <Envelope r={r} f={f} empty={r === 0} />
      <Note r={r} f={f} />
      {PATHS[r].map((wps, k) => {
        const st = stackAt(wps, f);
        if (!st) return null;
        return <Stack key={k} x={st.p[0]} y={st.p[1]} rot={st.rot} s={st.s} loss={lossT(r, k, f)} />;
      })}
      <NoteStamp r={r} f={f} />
      <Chip x={cx + 200} y={BOX_Y - 128} text={rp(inBox)} color={boxColor} a={chipA} />
      <Chip x={cx + 200} y={ENV_Y + 106} text={rp(inEnv)} color={inEnv > 0 ? GREEN : RED} a={chipA} />
      {r === 1 && f >= EV.payB && (
        <text x={cx} y={BOX_Y + 92} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={28} fill="#A8BDD8" opacity={ramp(f, EV.payB, EV.payB + 8)}>
          belum dijual
        </text>
      )}
      <Phone r={r} f={f} />
      {hand && <Hand x={hand[0]} y={hand[1]} look={look} rot={r === 0 ? 8 : -8} />}
    </g>
  );
};

const DeskWorld = ({f}: {f: number}) => (
  <g>
    {/* floors of the two rooms (tiles) and the wall between them */}
    <rect x={-1200} y={-1200} width={3480} height={4400} fill="#0D1730" />
    {Array.from({length: 40}, (_, i) => (
      <path key={i} d={`M ${-1200 + i * 120} -1200 L ${-1200 + i * 120} 3200 M -1200 ${-1200 + i * 120} L 2280 ${-1200 + i * 120}`} stroke="#132242" strokeWidth={3} />
    ))}
    <rect x={526} y={-1200} width={28} height={4400} fill="#3A4A66" />
    <rect x={526} y={-1200} width={6} height={4400} fill="#55688C" />
    <DeskRoom r={0} f={f} />
    <DeskRoom r={1} f={f} />
  </g>
);

/** The desk top (world y 560) stays below screen y ~540 whenever a headline is up: y <= 560 + 420 / z. */
const DESK_CAM: CK[] = [
  {f: 0, x: 540, y: 930, z: 1.32, r: -2},
  {f: EV.fan + 2, x: 540, y: 950, z: 1.26, r: -1.5},
  {f: EV.fan + 46, x: 540, y: 975, z: 1.0, r: 0},
  {f: SH.pay[1], x: 540, y: 980, z: 0.97, r: 0},
  // choice: Raka, then a pan through the wall to Bima
  {f: SH.choice[0], x: 540, y: 975, z: 1.0},
  {f: EV.aSweep - 10, x: 290, y: 880, z: 1.3, r: -2.5},
  {f: EV.bFive - 24, x: 300, y: 885, z: 1.34, r: -1.5},
  {f: EV.bFive - 6, x: 800, y: 880, z: 1.3, r: 2.5},
  {f: SH.choice[1], x: 805, y: 885, z: 1.34, r: 1.5},
  // drop: both desks, a dutch push, then level for "both lost the same"
  {f: SH.drop[0] + 2, x: 540, y: 975, z: 0.98, r: 0},
  {f: EV.dropA, x: 540, y: 975, z: 0.98, r: 0},
  {f: EV.dropB, x: 540, y: 925, z: 1.04, r: -4},
  {f: EV.same, x: 540, y: 925, z: 1.04, r: -4},
  {f: EV.same + 16, x: 540, y: 975, z: 1.0, r: 0},
  {f: SH.drop[1], x: 540, y: 985, z: 0.97, r: 0},
  // act: Raka, a pan to Bima, then both
  {f: SH.act[0], x: 290, y: 880, z: 1.3, r: -2.5},
  {f: EV.whip, x: 300, y: 885, z: 1.34, r: -1.5},
  {f: EV.whip + 14, x: 800, y: 880, z: 1.3, r: 2.5},
  {f: EV.wide - 6, x: 805, y: 885, z: 1.34, r: 1.5},
  {f: EV.wide + 14, x: 540, y: 975, z: 1.0, r: 0},
  {f: SH.act[1], x: 540, y: 985, z: 0.97, r: 0},
];

// ---------------------------------------------------------------------------------------------------------------
// SIDE: the kos building in cross-section (rooms drawn in the rig's 900×540 space, scaled into the building)

const RS = 0.6;
const ROOM_Y = 700;
const ROOM_X = [0, 540];
const FL = 450;
const SEAT_X = 320;
const SEAT = FL - 74 - 4;
const DESK = {x: 440, y: 330};

const Room = ({r, f, children}: {r: number; f: number; children: ReactNode}) => (
  <g transform={`translate(${ROOM_X[r]} ${ROOM_Y}) scale(${RS})`}>
    <rect x={0} y={0} width={900} height={540} fill={r === 0 ? '#14203C' : '#132541'} />
    <rect x={0} y={FL} width={900} height={90} fill="#0A1326" />
    {/* window */}
    <g transform="translate(40 70)">
      <rect width={190} height={200} rx={8} fill="#08122A" />
      <circle cx={140} cy={40} r={18} fill="#E8EEF8" opacity={r === 0 ? 1 : 0} />
      {[[10, 130, 40], [52, 105, 36], [90, 140, 44], [136, 120, 50]].map(([x, y, w], i) => (
        <rect key={i} x={x} y={y} width={w} height={200 - y} fill="#13213F" />
      ))}
      <path d="M 95 0 L 95 200 M 0 100 L 190 100" stroke="#2C3A58" strokeWidth={8} />
      <rect width={190} height={200} rx={8} fill="none" stroke="#2C3A58" strokeWidth={10} />
    </g>
    {/* a poster and a mattress: it's a kos room */}
    <rect x={300} y={90} width={90} height={120} rx={6} fill={r === 0 ? '#2C3A58' : '#1F5C56'} />
    <rect x={20} y={FL - 40} width={200} height={40} rx={10} fill="#3B2F2A" opacity={0.0} />
    {/* chair, desk, laptop */}
    <rect x={SEAT_X - 62} y={SEAT - 116} width={26} height={128} rx={12} fill="#232F48" />
    <rect x={SEAT_X - 44} y={SEAT + 6} width={92} height={16} rx={8} fill="#2B3854" />
    <rect x={SEAT_X - 3} y={SEAT + 22} width={8} height={FL - SEAT - 34} fill="#2B3854" />
    <rect x={DESK.x} y={DESK.y} width={360} height={14} rx={5} fill="#7A5A42" />
    <rect x={DESK.x + 20} y={DESK.y + 14} width={12} height={FL - DESK.y - 14} fill="#5E4533" />
    <rect x={DESK.x + 328} y={DESK.y + 14} width={12} height={FL - DESK.y - 14} fill="#5E4533" />
    <rect x={DESK.x + 150} y={DESK.y - 10} width={180} height={10} rx={3} fill="#6B7A96" />
    <g transform={`translate(${DESK.x + 174} ${DESK.y - 10}) skewX(-10)`}>
      <rect x={0} y={-118} width={156} height={118} rx={8} fill="#0A1222" stroke="#6B7A96" strokeWidth={6} />
      <path
        d={Array.from({length: 9}, (_, i) => `${i ? 'L' : 'M'} ${14 + i * 16} ${(f < EV.dropA ? -28 - i * 8 : -92 + i * 8) + Math.sin((i + f / 4) * 1.9) * 4}`).join(' ')}
        fill="none"
        stroke={f < EV.dropA ? GREEN : RED}
        strokeWidth={6}
        strokeLinecap="round"
      />
    </g>
    {children}
    <rect x={0} y={0} width={900} height={540} fill="none" stroke="#2A3A5C" strokeWidth={14} />
  </g>
);
/** Cash on the desk, side view: a small pile of note stacks. */
const Pile = ({n}: {n: number}) => (
  <g>
    {Array.from({length: n}, (_, i) => (
      <rect key={i} x={DESK.x + 20 + (i % 3) * 40} y={DESK.y - 14 - Math.floor(i / 3) * 14} width={36} height={13} rx={3} fill="#8DD3A8" stroke="#2C6E50" strokeWidth={2} />
    ))}
  </g>
);

const aPose = (f: number): Pose => {
  if (f < SH.end[0]) {
    const k: Key[] = [
      {f: SH.cheer[0], p: 'sit', x: SEAT_X},
      {f: EV.aFist - 4, p: 'sit', x: SEAT_X},
      {f: EV.aFist + 6, p: 'fist', x: SEAT_X, e: ease.out},
    ];
    const p = poseAt(f, k, SEAT);
    if (f > EV.aFist + 6) p.uN += Math.sin(f * 0.9) * 10;
    return p;
  }
  const p = poseAt(f, [{f: 0, p: 'cry', x: SEAT_X + 40}], SEAT);
  // sobbing: the shoulders hitch in short bursts, the head bobs with them
  const sob = Math.max(0, Math.sin(f * 0.21)) * Math.abs(Math.sin(f * 1.3));
  p.lean += sob * 3;
  p.head += sob * 3.5;
  p.y += sob * 2;
  return p;
};
const aExpr = (f: number): Expr =>
  f < SH.end[0] ? {brow: -0.3, eye: f < EV.aFist ? 'wide' : 'happy', mouth: f < EV.aFist ? 'o' : 'smile', glow: GREEN, glowA: 0.2} : {brow: -1, eye: 'closed', mouth: 'wobble', tear: 0.6 + 0.4 * Math.abs(Math.sin(f * 0.15)), glow: RED, glowA: 0.15};
const bPose = (f: number): Pose => {
  if (f < SH.end[0]) return poseAt(f, [{f: SH.cheer[0], p: 'sit', x: SEAT_X}, {f: EV.bFace, p: 'sit', x: SEAT_X}, {f: EV.bFace + 10, p: 'calm', x: SEAT_X - 4}], SEAT);
  return poseAt(f, [{f: SH.end[0], p: 'mug', x: SEAT_X}, {f: EV.sip - 2, p: 'mug', x: SEAT_X}, {f: EV.sip + 8, p: 'sip', x: SEAT_X, e: ease.out}, {f: EV.sip + 24, p: 'sip', x: SEAT_X}, {f: EV.sip + 34, p: 'mug', x: SEAT_X}, {f: EV.sip + 70, p: 'mug', x: SEAT_X}, {f: EV.sip + 80, p: 'sip', x: SEAT_X, e: ease.out}, {f: EV.sip + 96, p: 'sip', x: SEAT_X}, {f: EV.sip + 106, p: 'mug', x: SEAT_X}], SEAT);
};
const bExpr = (f: number): Expr => {
  if (f < SH.end[0]) return {brow: -0.2, eye: 'happy', mouth: 'smile', glow: GREEN, glowA: 0.2};
  const sipping = (f >= EV.sip && f < EV.sip + 30) || (f >= EV.sip + 72 && f < EV.sip + 102);
  return sipping ? {brow: -0.2, eye: 'closed', mouth: 'sip'} : {brow: -0.2, eye: 'happy', mouth: 'smile'};
};

/** Tear drops falling from under Raka's hands onto the desk (room coordinates). */
const Tears = ({f}: {f: number}) => {
  const j = joints(aPose(f));
  return (
    <g>
      {[0, 7, 13, 18].map((o, i) => {
        const t = ((f + o * 3) % 24) / 24;
        const x = j.head[0] + 16 + (i % 2) * 14;
        const y = j.head[1] + 36 + t * 80;
        return <path key={i} d={`M ${x} ${y - 15} Q ${x + 9} ${y} ${x} ${y + 8} Q ${x - 9} ${y} ${x} ${y - 15} Z`} fill="#8FD3FF" opacity={Math.min(1, (1 - t) * 1.4)} />;
      })}
    </g>
  );
};

export const HouseWorld = ({f}: {f: number}) => {
  const end = f >= SH.end[0];
  return (
    <g>
      {/* sky, moon, stars */}
      <rect x={-1500} y={-2000} width={4080} height={5000} fill="#060E22" />
      {Array.from({length: 40}, (_, i) => (
        <circle key={i} cx={-600 + ((i * 263) % 2300)} cy={-500 + ((i * 131) % 820)} r={i % 4 === 0 ? 3 : 2} fill="#FFFFFF" opacity={0.5} />
      ))}
      <circle cx={900} cy={60} r={60} fill="#E8EEF8" />
      <circle cx={925} cy={42} r={54} fill="#060E22" />
      {/* the building: roof, the floor above (neighbours), our floor, the ground floor */}
      <path d="M -60 340 L 540 210 L 1140 340 Z" fill="#2A1F2E" />
      <rect x={-40} y={340} width={1160} height={1060} fill="#1A2540" />
      {[0, 1, 2, 3].map((k) => (
        <g key={k}>
          <rect x={40 + k * 270} y={420} width={190} height={190} rx={8} fill={k % 2 ? '#FFD98A' : '#0C1630'} opacity={k % 2 ? 0.75 : 1} />
          <rect x={40 + k * 270} y={1120} width={190} height={190} rx={8} fill={k === 2 ? '#FFD98A' : '#0C1630'} opacity={k === 2 ? 0.6 : 1} />
        </g>
      ))}
      <text x={540} y={1395} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={44} fill="#3A4A66">
        KOS
      </text>
      <Room r={0} f={f}>
        <Pile n={end ? 2 : 6} />
        <Trader p={aPose(f)} e={aExpr(f)} look={A_LOOK} f={f} farOver={end} />
        {end && <Tears f={f} />}
      </Room>
      <Room r={1} f={f}>
        <Pile n={end ? 3 : 6} />
        <Trader p={bPose(f)} e={bExpr(f)} look={B_LOOK} f={f} prop={end ? 'mug' : undefined} />
      </Room>
      <rect x={-40} y={1024} width={1160} height={22} fill="#2A3A5C" />
      <rect x={-1500} y={1400} width={4080} height={600} fill="#0A1326" />
    </g>
  );
};
export const faceOf = (r: number, f: number) => {
  const j = joints(r === 0 ? aPose(f) : bPose(f));
  return [ROOM_X[r] + j.head[0] * RS, ROOM_Y + j.head[1] * RS] as P;
};
const houseCam = (f: number): CK[] => {
  const fa = faceOf(0, Math.min(f, SH.end[0] - 1));
  const fb = faceOf(1, Math.min(f, SH.end[0] - 1));
  const cry = faceOf(0, SH.end[0] + 30);
  return [
    {f: SH.cheer[0], x: 540, y: 860, z: 0.95},
    {f: EV.aFace - 6, x: 540, y: 862, z: 1.0},
    {f: EV.aFace + 6, x: fa[0] + 40, y: fa[1] + 30, z: 2.7, r: -3},
    {f: EV.bFace - 4, x: fa[0] + 46, y: fa[1] + 32, z: 2.8, r: -3},
    {f: EV.bFace + 4, x: fb[0] + 40, y: fb[1] + 30, z: 2.7, r: 3},
    {f: SH.cheer[1], x: fb[0] + 44, y: fb[1] + 32, z: 2.8, r: 3},
    // end: from B's coffee, across to A, then crane out over the building
    {f: SH.end[0], x: 760, y: 840, z: 2.7, r: 2},
    {f: EV.sip + 14, x: 770, y: 842, z: 2.8, r: 2},
    // Raka crying: hold on him with a slow push-in
    {f: EV.sip + 30, x: cry[0] + 34, y: cry[1] + 44, z: 3.9, r: -3},
    {f: EV.lesson - 10, x: cry[0] + 28, y: cry[1] + 36, z: 4.5, r: -2},
    {f: EV.lesson + 24, x: 540, y: 820, z: 0.95, r: 0},
    {f: SH.end[1], x: 540, y: 815, z: 0.9, r: 0},
  ];
};

// ---------------------------------------------------------------------------------------------------------------
// LOW ANGLE: from the floor, the inside of both doors; TOK TOK, the rent note slides under

const DOOR_X = [540, 1620];
const DOOR_FLOOR = 1260;
const DoorWorld = ({f}: {f: number}) => (
  <g>
    <rect x={-800} y={-1600} width={3800} height={4000} fill="#14203C" />
    {/* the corner between the two rooms */}
    <rect x={1066} y={-1600} width={28} height={2860} fill="#0C1630" />
    {/* floor with perspective lines toward each door */}
    <rect x={-800} y={DOOR_FLOOR} width={3800} height={1400} fill="#0A1326" />
    {DOOR_X.map((dx) =>
      Array.from({length: 13}, (_, i) => <path key={`${dx}-${i}`} d={`M ${dx + (i - 6) * 40} ${DOOR_FLOOR} L ${dx + (i - 6) * 260} 2700`} stroke="#132242" strokeWidth={4} />),
    )}
    {[1380, 1560, 1820, 2200].map((y, i) => (
      <path key={i} d={`M -800 ${y} L 3000 ${y}`} stroke="#132242" strokeWidth={4} />
    ))}
    {DOOR_X.map((dx, r) => {
      const knock = r === 0 ? EV.knockA : EV.knockB;
      const noteAt = r === 0 ? EV.noteA : EV.noteB;
      const shake = f >= knock && f < knock + 14 ? Math.sin((f - knock) * 2.2) * 4 : 0;
      const t = ramp(f, noteAt, noteAt + 13, ease.out);
      const feet = ramp(f, knock - 10, knock - 4) * (1 - ramp(f, noteAt + 14, noteAt + 22));
      return (
        <g key={r}>
          <rect x={dx - 300} y={DOOR_FLOOR - 40} width={600} height={40} fill="#0F1A33" />
          <g transform={`translate(${shake} 0)`}>
            <rect x={dx - 240} y={DOOR_FLOOR - 1040} width={480} height={1032} rx={10} fill="#5B4130" stroke="#3E2B1F" strokeWidth={10} />
            <rect x={dx - 190} y={DOOR_FLOOR - 960} width={380} height={380} rx={8} fill="none" stroke="#4A3426" strokeWidth={8} />
            <rect x={dx - 190} y={DOOR_FLOOR - 520} width={380} height={420} rx={8} fill="none" stroke="#4A3426" strokeWidth={8} />
            <circle cx={dx + 170} cy={DOOR_FLOOR - 540} r={18} fill="#C9A877" />
            <text x={dx} y={DOOR_FLOOR - 990} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={40} fill="#C9A877">
              {r === 0 ? '3' : '4'}
            </text>
          </g>
          {/* the light gap under the door, the landlady's feet in it */}
          <rect x={dx - 232} y={DOOR_FLOOR - 8} width={464} height={10} fill="#FFE8A3" />
          <path d={`M ${dx - 232} ${DOOR_FLOOR + 2} L ${dx + 232} ${DOOR_FLOOR + 2} L ${dx + 420} ${DOOR_FLOOR + 220} L ${dx - 420} ${DOOR_FLOOR + 220} Z`} fill="#FFE8A3" opacity={0.07} />
          {feet > 0.01 && [-70, 50].map((o, i) => <rect key={i} x={dx + o} y={DOOR_FLOOR - 8} width={56} height={10} rx={4} fill="#2A1E16" opacity={feet} />)}
          {[0, 8].map((dt, i) => {
            const a = ramp(f, knock + dt, knock + dt + 4) * (1 - ramp(f, knock + dt + 16, knock + dt + 24));
            if (a <= 0.01) return null;
            return (
              <text key={i} x={dx + 90 + i * 30} y={DOOR_FLOOR - 640 + i * 110} fontFamily={fonts.heading} fontWeight={800} fontSize={96} fill="#FFFFFF" opacity={a} transform={`rotate(${-8 + i * 6} ${dx + 90} ${DOOR_FLOOR - 640})`}>
                TOK
              </text>
            );
          })}
          {t > 0.01 && (
            <g transform={`translate(${dx + 20 * t} ${mix(DOOR_FLOOR, DOOR_FLOOR + 300, t)}) rotate(${-7 * t}) scale(${mix(0.25, 1, t)} ${mix(0.06, 1, t)})`}>
              <rect x={-320} y={-150} width={640} height={300} rx={8} fill="#FBFBF7" />
              <text x={-272} y={-70} fontFamily={fonts.body} fontWeight={700} fontSize={40} fill="#5B6B86">
                Bayar kos besok ya
              </text>
              <text x={-272} y={30} fontFamily={fonts.heading} fontWeight={800} fontSize={76} fill="#0B1220">
                {rp(RENT)}
              </text>
              <text x={-272} y={100} fontFamily={fonts.body} fontWeight={600} fontSize={34} fill="#8A97B0">
                Ibu kos
              </text>
            </g>
          )}
        </g>
      );
    })}
  </g>
);
const DOOR_CAM: CK[] = [
  {f: SH.door[0], x: 540, y: 980, z: 0.98, r: 2},
  {f: EV.panB - 2, x: 540, y: 1180, z: 1.12, r: 0},
  {f: EV.panB + 14, x: 1620, y: 1170, z: 1.1, r: -2},
  {f: SH.door[1], x: 1620, y: 1230, z: 1.18, r: -1},
];

// ---------------------------------------------------------------------------------------------------------------
// Words: the headline zone (top) and the message card

const Head = ({f, a, b, children}: {f: number; a: number; b: number; children: ReactNode}) => {
  const t = ramp(f, a, a + 9);
  const o = t * (1 - ramp(f, b - 6, b, ease.in));
  if (o <= 0.01) return null;
  return <div style={{position: 'absolute', left: 90, right: 90, top: 262, textAlign: 'center', opacity: o, transform: `translateY(${(1 - t) * 30}px)`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined}}>{children}</div>;
};
const shadow = '0 4px 18px rgba(0,0,0,0.7)';
const small = {fontFamily: fonts.heading, fontWeight: 800, fontSize: 46, color: colors.text, textShadow: shadow, letterSpacing: '0.02em'} as const;
const mid = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 800, fontSize: 70, color, lineHeight: 1.08, letterSpacing: '-0.02em', textShadow: shadow}) as const;
const big = (color: string) => ({fontFamily: fonts.heading, fontWeight: 800, fontSize: 124, color, lineHeight: 1.02, letterSpacing: '-0.03em', textShadow: shadow}) as const;
const ilus = {fontFamily: fonts.body, fontWeight: 600, fontSize: 24, color: colors.muted, marginTop: 4} as const;
const RAKA = '#FF7A6B';
const BIMA = '#4FD8C4';
/** A second line that lands later inside the same headline. */
const Later = ({f, at, children}: {f: number; at: number; children: ReactNode}) => {
  const t = ramp(f, at, at + 9);
  return <div style={{opacity: t, transform: `translateY(${(1 - t) * 18}px)`}}>{children}</div>;
};

// ---------------------------------------------------------------------------------------------------------------
// LESSON: the two rules, with the envelope and the BTC box from the desks as icons

const LESSON_PUSH = 14;
const Rule = ({f, at, tick, y, n, lines, sub, icon}: {f: number; at: number; tick: number; y: number; n: number; lines: string[]; sub: string; icon: 'env' | 'box'}) => {
  const t = ramp(f, at, at + 10);
  const ok = ramp(f, tick, tick + 8);
  const okS = ok < 1 ? 0.4 + 0.6 * ok + Math.sin(ok * Math.PI) * 0.25 : 1;
  const bob = Math.sin((f - at) / 22) * 6;
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: y, height: 380, opacity: t, transform: `translateX(${(1 - t) * 60}px)`}}>
      <svg width={330} height={400} style={{position: 'absolute', left: -10, top: 0}}>
        <g transform={`translate(165 ${200 + bob}) scale(1.12)`}>
          {icon === 'env' ? (
            <g>
              <rect x={-140} y={-80} width={280} height={160} rx={12} fill="#E9D3A8" stroke="#B89A66" strokeWidth={5} />
              <path d="M -140 -80 L 0 -6 L 140 -80" fill="none" stroke="#B89A66" strokeWidth={5} />
              {[0, 1, 2, 3, 4].map((k) => {
                const s = stackIn(f, at + 6 + k * 3);
                return s && <Stack key={k} x={-84 + (k % 3) * 84 + (k > 2 ? 42 : 0)} y={(k < 3 ? -22 : 34) - s.lift} rot={(k % 2 ? 4 : -4)} s={0.72} loss={0} />;
              })}
            </g>
          ) : (
            <g>
              <rect x={-140} y={-90} width={280} height={180} rx={14} fill="#0A1222" stroke={colors.blue} strokeWidth={8} />
              <g transform="translate(-140 -116)">
                <rect width={104} height={38} rx={10} fill={colors.blue} />
                <circle cx={22} cy={19} r={13} fill="#F7931A" />
                <text x={22} y={26} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={18} fill="#FFFFFF">₿</text>
                <text x={42} y={28} fontFamily={fonts.heading} fontWeight={800} fontSize={23} fill="#FFFFFF">BTC</text>
              </g>
              {(() => {
                const s = stackIn(f, at + 8);
                return s && <Stack x={0} y={4 - s.lift} rot={3} s={0.8} loss={0} />;
              })()}
            </g>
          )}
          <g transform={`translate(112 ${-86}) scale(${okS})`} opacity={ok}>
            <circle r={34} fill={GREEN} />
            <path d="M -15 1 L -4 13 L 17 -12" fill="none" stroke="#06101F" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      </svg>
      <div style={{position: 'absolute', left: 330, right: -20, top: 60}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 6}}>
          <div style={{width: 52, height: 52, borderRadius: 26, background: colors.blue, color: '#FFFFFF', fontFamily: fonts.heading, fontWeight: 800, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
        </div>
        {lines.map((l, i) => (
          <div key={i} style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 62, lineHeight: 1.08, color: colors.text, letterSpacing: '-0.02em', whiteSpace: 'nowrap'}}>{l}</div>
        ))}
        <div style={{fontFamily: fonts.body, fontWeight: 600, fontSize: 38, lineHeight: 1.2, color: colors.muted, marginTop: 14}}>{sub}</div>
      </div>
    </div>
  );
};
/** A stack dropping into its icon: null before it starts, then a lift that settles to 0. */
const stackIn = (f: number, at: number) => {
  const t = ramp(f, at, at + 10, ease.out);
  if (t <= 0) return null;
  return {lift: (1 - t) * 140};
};
const Lesson = ({f}: {f: number}) => {
  const head = ramp(f, SH.lesson[0] + 6, SH.lesson[0] + 15);
  return (
    <AbsoluteFill style={{background: colors.bg2}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(0 ${-((f - SH.lesson[0]) * 0.6) % 120})`}>
          {Array.from({length: 18}, (_, i) => (
            <path key={i} d={`M 0 ${i * 120} L 1080 ${i * 120}`} stroke="#13254A" strokeWidth={2} />
          ))}
        </g>
        {Array.from({length: 10}, (_, i) => (
          <path key={i} d={`M ${i * 120} 0 L ${i * 120} 1920`} stroke="#13254A" strokeWidth={2} />
        ))}
      </svg>
      <div style={{position: 'absolute', left: 90, right: 90, top: 300, textAlign: 'center', opacity: head, transform: `translateY(${(1 - head) * 24}px)`}}>
        <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 44, color: colors.light, letterSpacing: '0.08em'}}>PELAJARANNYA</div>
        <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 88, color: colors.text, letterSpacing: '-0.02em', lineHeight: 1.05}}>Sebelum beli crypto:</div>
      </div>
      <Rule f={f} at={EV.l4} tick={EV.tick1} y={590} n={1} icon="env" lines={['Sisihin dulu', 'uang buat hidup.']} sub="Kos, makan, tagihan bulan ini." />
      <Rule f={f} at={EV.l5} tick={EV.tick2} y={1050} n={2} icon="box" lines={['Yang masuk crypto', 'cuma uang yang', 'bisa nunggu.']} sub="Biar nggak terpaksa jual pas turun." />
    </AbsoluteFill>
  );
};

export const Film = ({frame}: {frame?: number}) => {
  const now = useCurrentFrame();
  const f = frame ?? now;
  const desk = inShot(f, 'pay') || inShot(f, 'choice') || inShot(f, 'drop') || inShot(f, 'act');
  const pushT = ramp(f, SH.lesson[0], SH.lesson[0] + LESSON_PUSH, ease.inOut);
  const house = inShot(f, 'cheer') || inShot(f, 'end') || (inShot(f, 'lesson') && pushT < 1);
  const lesson = inShot(f, 'lesson');
  const dropShake = inShot(f, 'drop') ? ramp(f, EV.dropA, EV.dropA + 4) * (1 - ramp(f, EV.dropA + 6, EV.dropA + 24)) * 7 : 0;
  const card = ramp(f, EV.lesson, EV.lesson + 9);
  const line2 = ramp(f, EV.l2, EV.l2 + 9);
  const cardS = card < 1 ? 0.8 + 0.2 * card + Math.sin(card * Math.PI) * 0.05 : 1;
  // a cut lands with a short blur-in on the incoming shot
  const cuts = [SH.cheer[0], SH.choice[0], SH.door[0], SH.act[0], SH.end[0]];
  const since = Math.min(...cuts.map((c) => (f >= c ? f - c : 99)));
  const cutBlur = since < 5 ? (5 - since) * 2.2 : 0;
  const pushBlur = Math.sin(pushT * Math.PI) * 6;
  return (
    <AbsoluteFill style={{background: colors.bg, filter: cutBlur > 0 ? `blur(${cutBlur}px)` : undefined}}>
      {desk && (
        <World keys={DESK_CAM} f={f} shake={dropShake}>
          <DeskWorld f={f} />
        </World>
      )}
      {house && (
        <AbsoluteFill style={{transform: `translateY(${-1920 * pushT}px)`, filter: pushBlur > 0.3 ? `blur(${pushBlur}px)` : undefined}}>
          <World keys={houseCam(f)} f={f}>
            <HouseWorld f={f} />
          </World>
          {card > 0.01 && (
            <div style={{position: 'absolute', left: 90, width: 900, top: 262, opacity: card, transform: `scale(${cardS})`}}>
              <div style={{background: '#FFFFFF', borderRadius: 24, padding: '30px 36px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.3)'}}>
                <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 54, color: '#0B1220', letterSpacing: '-0.01em'}}>
                  Dua-duanya kena <span style={{color: RED}}>−30%</span>.
                </div>
                <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 54, color: '#0B1220', letterSpacing: '-0.02em', lineHeight: 1.1, opacity: line2, transform: `translateY(${(1 - line2) * 16}px)`}}>
                  Bedanya, Raka <span style={{color: RED}}>butuh uangnya besok.</span>
                </div>
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}
      {inShot(f, 'door') && (
        <World keys={DOOR_CAM} f={f}>
          <DoorWorld f={f} />
        </World>
      )}
      {lesson && (
        <AbsoluteFill style={{transform: `translateY(${1920 * (1 - pushT)}px)`, filter: pushBlur > 0.3 ? `blur(${pushBlur}px)` : undefined}}>
          <Lesson f={f} />
        </AbsoluteFill>
      )}
      {inShot(f, 'drop') && (
        <div style={{position: 'absolute', inset: 0, background: RED, opacity: ramp(f, EV.dropA, EV.dropA + 2) * (1 - ramp(f, EV.dropA + 3, EV.dropA + 12)) * 0.25}} />
      )}

      <Head f={f} a={-8} b={SH.cheer[0] + 12}>
        <div style={small}>GAJINYA SAMA</div>
        <div style={big(GREEN)}>Rp6 JUTA</div>
        <div style={ilus}>Ilustrasi</div>
      </Head>
      <Head f={f} a={EV.aFace + 2} b={EV.bFace - 2}>
        <div style={small}>KAMAR 3</div>
        <div style={big(RAKA)}>RAKA</div>
      </Head>
      <Head f={f} a={EV.bFace + 4} b={SH.cheer[1]}>
        <div style={small}>KAMAR 4</div>
        <div style={big(BIMA)}>BIMA</div>
      </Head>
      <Head f={f} a={EV.aSweep - 12} b={EV.bFive - 22}>
        <div style={{...small, color: RAKA}}>RAKA</div>
        <div style={mid()}>Semua masuk BTC.</div>
      </Head>
      <Head f={f} a={EV.bFive - 18} b={SH.choice[1]}>
        <div style={{...small, color: BIMA}}>BIMA</div>
        <div style={{...mid(), fontSize: 62}}>Sisihin dulu</div>
        <div style={{...mid(), fontSize: 62}}>uang buat hidup.</div>
        <Later f={f} at={EV.bOne}>
          <div style={{...mid(colors.light), fontSize: 50}}>Sisanya baru ke BTC.</div>
        </Later>
      </Head>
      <Head f={f} a={SH.drop[0] + 2} b={EV.same - 2}>
        <div style={small}>3 HARI KEMUDIAN</div>
        <div style={big(RED)}>BTC −30%</div>
        <div style={ilus}>Ilustrasi</div>
      </Head>
      <Head f={f} a={EV.same + 2} b={SH.drop[1]}>
        <div style={small}>DI ATAS KERTAS,</div>
        <div style={mid()}>dua-duanya rugi 30%.</div>
      </Head>
      <Head f={f} a={EV.shake + 2} b={EV.sold - 4}>
        <div style={{...small, color: RAKA}}>RAKA</div>
        <div style={mid()}>Amplopnya kosong.</div>
      </Head>
      <Head f={f} a={EV.sold} b={EV.whip + 4}>
        <div style={{...small, color: RAKA}}>RAKA</div>
        <div style={mid()}>
          Terpaksa <span style={{color: RED}}>jual rugi.</span>
        </div>
      </Head>
      <Head f={f} a={EV.whip + 12} b={EV.wide}>
        <div style={{...small, color: BIMA}}>BIMA</div>
        <div style={mid()}>Bayar dari amplop.</div>
      </Head>
      <Head f={f} a={EV.wide + 6} b={SH.act[1]}>
        <div style={{...mid(), fontSize: 60}}>
          Rugi Raka <span style={{color: RED}}>dikunci.</span>
        </div>
        <div style={{...mid(), fontSize: 60}}>
          BTC Bima <span style={{color: GREEN}}>bisa nunggu.</span>
        </div>
      </Head>
    </AbsoluteFill>
  );
};

export const FILM_FRAMES = SCENE_FRAMES;
/** Totals for the docs (ILUSTRASI): A sells 6 jt worth at −30% → 4,2 jt, a locked loss of 1,8 jt; B keeps 5 jt, pays 2 jt. */
export const NUMBERS = {salary: SALARY, aLoss: SALARY * DROP, bUnrealised: 1e6 * DROP};
