/**
 * A flat-vector trader for rugi-sama: skin, hair, hoodie, trousers, shoes, hands, and a face that acts
 * (brows, eyes, mouth, sweat, a vein, tears, screen glow). Seen in three-quarter view facing right (+x).
 * Angles: the torso from straight up, limbs from straight down; positive swings toward +x.
 */
import {interpolate} from 'remotion';
import {ease} from '../../theme/motion';

export type Look = {skin: string; skinShade: string; hair: string; hairStyle: 'messy' | 'neat'; hoodie: string; hoodieShade: string; pants: string};
export const TOP_LOOK: Look = {skin: '#C68A5A', skinShade: '#A86F44', hair: '#141518', hairStyle: 'messy', hoodie: '#525C6E', hoodieShade: '#3B4352', pants: '#1E2533'};
export const BOT_LOOK: Look = {skin: '#E0AC7E', skinShade: '#C38D60', hair: '#2B1D15', hairStyle: 'neat', hoodie: '#2A6BE0', hoodieShade: '#1F51AE', pants: '#1E2533'};

export type Pose = {x: number; y: number; lean: number; head: number; uN: number; fN: number; uF: number; fF: number; thN: number; shN: number; thF: number; shF: number};
export type Eye = 'open' | 'wide' | 'closed' | 'squint' | 'happy' | 'down';
export type Mouth = 'flat' | 'grit' | 'shout' | 'frown' | 'smile' | 'o' | 'sigh' | 'wobble' | 'sip';
export type Expr = {brow: number; eye: Eye; mouth: Mouth; sweat?: number; vein?: number; tear?: number; glow?: string; glowA?: number; look?: number};

export const LEN = {torso: 112, neck: 8, head: 40, upper: 62, fore: 58, thigh: 74, shin: 74};
export const FLOOR = 450;
export const SEAT = FLOOR - LEN.shin - 4;
export const STAND = FLOOR - LEN.shin - LEN.thigh;

const seated = {thN: 88, shN: 2, thF: 86, shF: 6};
export const POSES: Record<string, Omit<Pose, 'x' | 'y'>> = {
  sit: {lean: 10, head: 4, uN: 66, fN: 100, uF: 60, fF: 96, ...seated},
  type: {lean: 22, head: 10, uN: 60, fN: 104, uF: 56, fF: 100, ...seated},
  fist: {lean: 2, head: -6, uN: 150, fN: 172, uF: 40, fF: 80, ...seated},
  slam: {lean: 26, head: 14, uN: 80, fN: 92, uF: 62, fF: 96, ...seated},
  hunch: {lean: 30, head: 16, uN: 66, fN: 108, uF: 62, fF: 104, ...seated},
  hands: {lean: 6, head: -4, uN: 174, fN: 234, uF: 166, fF: 228, ...seated},
  desk: {lean: 62, head: 22, uN: 98, fN: 252, uF: 92, fF: 246, ...seated},
  cry: {lean: 30, head: 32, uN: 44, fN: 179, uF: 44, fF: 152, ...seated},
  calm: {lean: 0, head: -4, uN: 22, fN: 66, uF: 18, fF: 62, ...seated},
  reach: {lean: 24, head: 6, uN: 92, fN: 84, uF: 24, fF: 66, ...seated},
  stand: {lean: 2, head: 0, uN: 4, fN: 10, uF: -4, fF: 4, thN: 3, shN: 0, thF: -3, shF: 0},
  mug: {lean: 2, head: -4, uN: 30, fN: 158, uF: 42, fF: 92, ...seated},
  sip: {lean: -6, head: -16, uN: 52, fN: 182, uF: 42, fF: 92, ...seated},
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export type Key = {f: number; p: keyof typeof POSES; x: number; y?: number; e?: (t: number) => number};
export const poseAt = (f: number, keys: Key[], seat = SEAT): Pose => {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].f <= f) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const yOf = (k: Key) => k.y ?? (k.p === 'stand' ? STAND : seat);
  const pa: Pose = {...POSES[a.p], x: a.x, y: yOf(a)};
  if (!b) return pa;
  const t = interpolate(f, [a.f, b.f], [0, 1], {...clamp, easing: b.e ?? ease.inOut});
  const pb: Pose = {...POSES[b.p], x: b.x, y: yOf(b)};
  const out = {} as Pose;
  (Object.keys(pa) as Array<keyof Pose>).forEach((k) => (out[k] = pa[k] + (pb[k] - pa[k]) * t));
  return out;
};

/**
 * A walk cycle at phase `ph` (radians; one full turn = two steps): the stance leg sweeps back straight, the swing leg
 * bends at the knee as it passes, the hips rise over the stance leg, the arms counter-swing.
 */
export const walkPose = (x: number, ph: number): Pose => {
  const leg = (p: number) => {
    const th = 24 * Math.cos(p);
    const knee = 52 * Math.max(0, -Math.sin(p));
    return {th, sh: th - knee};
  };
  const n = leg(ph);
  const fa = leg(ph + Math.PI);
  return {
    x, y: STAND - 6 * Math.abs(Math.sin(ph)) + 3, lean: 6, head: -2,
    uN: -20 * Math.cos(ph), fN: -20 * Math.cos(ph) + 22, uF: 20 * Math.cos(ph), fF: 20 * Math.cos(ph) + 22,
    thN: n.th, shN: n.sh, thF: fa.th, shF: fa.sh,
  };
};
/** Pixels the body travels per frame at this cadence (keeps the planted foot still against a scrolling ground). */
export const WALK_RATE = 2 * Math.PI / 30;
export const WALK_SPEED = (4 * LEN.thigh * Math.sin((24 * Math.PI) / 180) * 1.1) / 30;

const up = (deg: number, len: number) => [Math.sin((deg * Math.PI) / 180) * len, -Math.cos((deg * Math.PI) / 180) * len] as const;
const down = (deg: number, len: number) => [Math.sin((deg * Math.PI) / 180) * len, Math.cos((deg * Math.PI) / 180) * len] as const;

export const joints = (p: Pose) => {
  const t = up(p.lean, LEN.torso);
  const sh = [p.x + t[0], p.y + t[1]] as const;
  const h = up(p.lean + p.head, LEN.neck + LEN.head);
  const head = [sh[0] + h[0], sh[1] + h[1]] as const;
  const arm = (u: number, fo: number, off: number) => {
    const s0 = [sh[0] + off, sh[1] + 6] as const;
    const e = [s0[0] + down(u, LEN.upper)[0], s0[1] + down(u, LEN.upper)[1]] as const;
    const h2 = [e[0] + down(fo, LEN.fore)[0], e[1] + down(fo, LEN.fore)[1]] as const;
    return {s: s0, e, h: h2};
  };
  const legJ = (th: number, shn: number, off: number) => {
    const s0 = [p.x + off, p.y] as const;
    const k = [s0[0] + down(th, LEN.thigh)[0], s0[1] + down(th, LEN.thigh)[1]] as const;
    const ft = [k[0] + down(shn, LEN.shin)[0], k[1] + down(shn, LEN.shin)[1]] as const;
    return {s: s0, k, f: ft};
  };
  return {sh, head, armN: arm(p.uN, p.fN, 6), armF: arm(p.uF, p.fF, -8), legN: legJ(p.thN, p.shN, 6), legF: legJ(p.thF, p.shF, -6)};
};

// ---------------------------------------------------------------------------------------------------------------

const Hair = ({look}: {look: Look}) => {
  if (look.hairStyle === 'messy') {
    const pts: string[] = [];
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * (0.95 + (i / 12) * 1.05);
      const r = i % 2 === 0 ? 56 : 44;
      pts.push(`${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r - 4).toFixed(1)}`);
    }
    return <path d={`M -40 6 L ${pts.join(' L ')} L 36 -14 Q 10 -30 -18 -16 Q -32 -6 -40 6 Z`} fill={look.hair} />;
  }
  return <path d="M -42 8 Q -48 -40 -6 -46 Q 34 -48 42 -18 Q 26 -30 8 -26 Q 18 -18 14 -12 Q -6 -22 -24 -12 Q -34 -2 -42 8 Z" fill={look.hair} />;
};

/** The face; all features in head-local coordinates (head radius 40, facing right). */
export const Face = ({e, look, f}: {e: Expr; look: Look; f: number}) => {
  const eyes = [
    {x: 8, y: -2, s: 1},
    {x: 29, y: -3, s: 0.82},
  ];
  const lk = e.look ?? 2;
  /** Angry (brow > 0) pulls the inner ends down; sad (brow < 0) lifts them. */
  const brow = (x: number, s: number, innerRight: boolean) => {
    const t = e.brow * 7;
    const y0 = -17 - (e.eye === 'wide' ? 4 : 0);
    const yl = y0 + (innerRight ? -t * 0.3 : t);
    const yr = y0 + (innerRight ? t : -t * 0.3);
    return <path d={`M ${x - 8 * s} ${yl} L ${x + 8 * s} ${yr}`} stroke={look.hair} strokeWidth={4.5} strokeLinecap="round" />;
  };
  const eye = (x: number, y: number, s: number) => {
    switch (e.eye) {
      case 'closed':
        return <path d={`M ${x - 7 * s} ${y + 1} Q ${x} ${y + 6} ${x + 7 * s} ${y + 1}`} fill="none" stroke="#1A1410" strokeWidth={3.5} strokeLinecap="round" />;
      case 'happy':
        return <path d={`M ${x - 7 * s} ${y + 3} Q ${x} ${y - 6} ${x + 7 * s} ${y + 3}`} fill="none" stroke="#1A1410" strokeWidth={3.5} strokeLinecap="round" />;
      case 'down':
        return (
          <g>
            <ellipse cx={x} cy={y + 2} rx={6.5 * s} ry={4.5} fill="#FFFFFF" />
            <circle cx={x + lk * 0.6} cy={y + 3.5} r={3.2 * s} fill="#1A1410" />
            <path d={`M ${x - 7.5 * s} ${y} L ${x + 7.5 * s} ${y}`} stroke={look.skinShade} strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      case 'squint':
        return (
          <g>
            <ellipse cx={x} cy={y + 1} rx={7 * s} ry={4} fill="#FFFFFF" />
            <circle cx={x + lk} cy={y + 1} r={3.4 * s} fill="#1A1410" />
            <path d={`M ${x - 8 * s} ${y - 2} L ${x + 8 * s} ${y - 1}`} stroke={look.skinShade} strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      default: {
        const wide = e.eye === 'wide';
        return (
          <g>
            <ellipse cx={x} cy={y} rx={(wide ? 8.5 : 7) * s} ry={wide ? 10 : 8} fill="#FFFFFF" />
            <circle cx={x + lk} cy={y + (wide ? 0 : 1)} r={(wide ? 2.6 : 3.8) * s} fill="#1A1410" />
          </g>
        );
      }
    }
  };
  const mx = 22;
  const my = 22;
  const mouth = (() => {
    switch (e.mouth) {
      case 'grit':
        return (
          <g>
            <rect x={mx - 11} y={my - 5} width={22} height={10} rx={4} fill="#FFFFFF" stroke="#3A1E14" strokeWidth={2.5} />
            {[-4, 1, 6].map((d) => (
              <path key={d} d={`M ${mx + d} ${my - 5} L ${mx + d} ${my + 5}`} stroke="#3A1E14" strokeWidth={1.6} />
            ))}
            <path d={`M ${mx - 11} ${my} L ${mx + 11} ${my}`} stroke="#3A1E14" strokeWidth={1.6} />
          </g>
        );
      case 'shout':
        return (
          <g>
            <ellipse cx={mx} cy={my + 2} rx={11} ry={10} fill="#3A1E14" />
            <rect x={mx - 8} y={my - 7} width={16} height={4} rx={2} fill="#FFFFFF" />
          </g>
        );
      case 'o':
        return <ellipse cx={mx} cy={my + 1} rx={5} ry={6.5} fill="#3A1E14" />;
      case 'frown':
        return <path d={`M ${mx - 10} ${my + 4} Q ${mx} ${my - 4} ${mx + 10} ${my + 4}`} fill="none" stroke="#3A1E14" strokeWidth={3.5} strokeLinecap="round" />;
      case 'smile':
        return <path d={`M ${mx - 10} ${my - 2} Q ${mx} ${my + 9} ${mx + 10} ${my - 2}`} fill="none" stroke="#3A1E14" strokeWidth={3.5} strokeLinecap="round" />;
      case 'sigh':
        return <ellipse cx={mx + 2} cy={my + 1} rx={4} ry={3} fill="#3A1E14" />;
      case 'sip':
        return <path d={`M ${mx - 6} ${my} Q ${mx} ${my + 3} ${mx + 6} ${my}`} fill="none" stroke="#3A1E14" strokeWidth={3} strokeLinecap="round" />;
      case 'wobble': {
        const w = Math.sin(f * 1.4) * 2;
        return <path d={`M ${mx - 11} ${my + 3} Q ${mx - 5} ${my - 3 + w} ${mx} ${my + 2} Q ${mx + 5} ${my - 3 - w} ${mx + 11} ${my + 3}`} fill="none" stroke="#3A1E14" strokeWidth={3.5} strokeLinecap="round" />;
      }
      default:
        return <path d={`M ${mx - 8} ${my + 1} L ${mx + 8} ${my + 1}`} stroke="#3A1E14" strokeWidth={3.5} strokeLinecap="round" />;
    }
  })();
  return (
    <g>
      {e.glow && <ellipse cx={24} cy={4} rx={20} ry={30} fill={e.glow} opacity={Math.min(0.2, e.glowA ?? 0.15)} />}
      {eye(eyes[0].x, eyes[0].y, eyes[0].s)}
      {eye(eyes[1].x, eyes[1].y, eyes[1].s)}
      {brow(eyes[0].x, 1, true)}
      {brow(eyes[1].x, 0.82, false)}
      <path d="M 39 2 Q 47 9 39 14" fill={look.skin} stroke={look.skinShade} strokeWidth={2.5} strokeLinejoin="round" />
      {mouth}
      {(e.vein ?? 0) > 0.02 && (
        <g transform="translate(-14 -30)" opacity={e.vein} stroke="#E0303E" strokeWidth={3.5} strokeLinecap="round">
          <path d="M -6 -2 Q -1 -1 -2 -6 M 2 -6 Q 1 -1 6 -2 M 6 2 Q 1 1 2 6 M -2 6 Q -1 1 -6 2" fill="none" />
        </g>
      )}
      {(e.sweat ?? 0) > 0.02 && (
        <g opacity={e.sweat}>
          {[0, 1].map((k) => {
            const yy = ((f * 1.6 + k * 22) % 44) - 30;
            return <path key={k} d={`M ${-30 + k * 10} ${yy - 8} Q ${-24 + k * 10} ${yy + 2} ${-30 + k * 10} ${yy + 6} Q ${-36 + k * 10} ${yy + 2} ${-30 + k * 10} ${yy - 8} Z`} fill="#8FD3FF" />;
          })}
        </g>
      )}
      {(e.tear ?? 0) > 0.02 && <path d={`M 10 6 Q 8 ${14 + e.tear! * 16} 12 ${18 + e.tear! * 18}`} fill="none" stroke="#8FD3FF" strokeWidth={4} strokeLinecap="round" opacity={0.9} />}
    </g>
  );
};

/** The whole trader. `prop` draws in the near hand (a mug). */
export const Trader = ({p, e, look, f, prop, farOver = false}: {p: Pose; e: Expr; look: Look; f: number; prop?: 'mug'; /** Draw the far arm over the head (hands on the face). */ farOver?: boolean}) => {
  const j = joints(p);
  const limb = (a: readonly [number, number], b: readonly [number, number], c: readonly [number, number], color: string, w: number) => (
    <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  );
  const shoe = (ft: readonly [number, number], color: string) => <ellipse cx={ft[0] + 9} cy={ft[1] + 2} rx={18} ry={9} fill={color} />;
  return (
    <g>
      {/* far side */}
      {limb(j.legF.s, j.legF.k, j.legF.f, '#161C28', 28)}
      {shoe(j.legF.f, '#B8C0CC')}
      {!farOver && limb(j.armF.s, j.armF.e, j.armF.h, look.hoodieShade, 24)}
      {!farOver && <circle cx={j.armF.h[0]} cy={j.armF.h[1]} r={10.5} fill={look.skinShade} />}
      {/* torso: hoodie */}
      <g transform={`translate(${p.x} ${p.y}) rotate(${p.lean})`}>
        <path d="M -28 4 L 26 4 Q 34 -56 30 -98 Q 28 -112 12 -114 L -16 -114 Q -32 -112 -34 -98 Q -38 -56 -28 4 Z" fill={look.hoodie} />
        <path d="M -30 -112 Q -40 -100 -30 -88 Q -16 -96 -6 -108 Z" fill={look.hoodieShade} />
        <path d="M -8 -40 L 18 -40" stroke={look.hoodieShade} strokeWidth={4} strokeLinecap="round" />
      </g>
      {/* near leg */}
      {limb(j.legN.s, j.legN.k, j.legN.f, look.pants, 29)}
      {shoe(j.legN.f, '#E5E9F0')}
      {/* head */}
      <g transform={`translate(${j.head[0]} ${j.head[1]}) rotate(${(p.lean + p.head) * 0.5})`}>
        <ellipse cx={-28} cy={6} rx={8} ry={11} fill={look.skinShade} />
        <ellipse cx={0} cy={0} rx={40} ry={43} fill={look.skin} />
        <Hair look={look} />
        <Face e={e} look={look} f={f} />
      </g>
      {farOver && limb(j.armF.s, j.armF.e, j.armF.h, look.hoodieShade, 24)}
      {farOver && <ellipse cx={j.armF.h[0]} cy={j.armF.h[1] - 6} rx={14} ry={17} fill={look.skinShade} />}
      {/* near arm */}
      {limb(j.armN.s, j.armN.e, j.armN.h, look.hoodie, 24)}
      {prop === 'mug' && (
        <g transform={`translate(${j.armN.h[0] + 6} ${j.armN.h[1] - 6})`}>
          <rect x={-14} y={-20} width={28} height={30} rx={6} fill="#F4F6FA" />
          <path d="M 14 -14 Q 26 -14 26 -4 Q 26 6 14 6" fill="none" stroke="#F4F6FA" strokeWidth={5} />
          {[0, 1].map((k) => (
            <path key={k} d={`M ${-5 + k * 10} -28 q -6 -9 0 -18 q 6 -9 0 -18`} fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" opacity={0.5} transform={`translate(0 ${-((f + k * 10) % 20) * 0.5})`} />
          ))}
        </g>
      )}
      {farOver ? <ellipse cx={j.armN.h[0]} cy={j.armN.h[1] - 8} rx={15} ry={18} fill={look.skin} /> : <circle cx={j.armN.h[0]} cy={j.armN.h[1]} r={11} fill={look.skin} />}
    </g>
  );
};
