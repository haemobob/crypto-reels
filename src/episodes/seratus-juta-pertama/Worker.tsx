/**
 * The saver: an Indonesian office worker in flat vector (collared shirt, ID lanyard, trousers, shoes, a face that
 * reacts). Reuses the rugi-sama rig (joints, Face) in three-quarter view facing right; drawn in that rig's units
 * (floor at y 450) and placed into the world by `x`, `floor` and `k` (scale).
 */
import {interpolate} from 'remotion';
import {ease} from '../../theme/motion';
import {Face, LEN, POSES, STAND, joints, type Expr, type Pose} from '../rugi-sama/Character';

const LOOK = {skin: '#C68A5A', skinShade: '#A86F44', hair: '#141518', shirt: '#DCEBFF', shirtShade: '#B7CDEB', pants: '#26324A', shoes: '#141A26', lanyard: '#1677FF'};

/** Standing poses for this story (angles as in the rig: torso from vertical, limbs from straight down, + toward the tanks). */
export const WORKER_POSES = {
  stand: {...POSES.stand},
  give: {lean: 4, head: 2, uN: 70, fN: 84, uF: -6, fF: 2, thN: 3, shN: 0, thF: -3, shF: 0},
  bored: {lean: 10, head: 18, uN: 2, fN: 6, uF: -2, fF: 4, thN: 2, shN: 0, thF: -4, shF: 0},
  point: {lean: -2, head: -12, uN: 138, fN: 146, uF: -8, fF: 2, thN: 4, shN: 0, thF: -4, shF: 0},
} satisfies Record<string, Omit<Pose, 'x' | 'y'>>;
export type WorkerPose = keyof typeof WORKER_POSES;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Pose at frame f from keys [{f, p}], each change tweened over 9 frames (the body moves on the word, then holds). */
export const workerPoseAt = (f: number, keys: Array<{f: number; p: WorkerPose}>): Pose => {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].f <= f) i++;
  const cur = keys[i];
  const prev = i > 0 ? keys[i - 1] : cur;
  const t = interpolate(f, [cur.f, cur.f + 9], [0, 1], {...clamp, easing: ease.out});
  const a = WORKER_POSES[prev.p];
  const b = WORKER_POSES[cur.p];
  const out = {x: 0, y: STAND} as Pose;
  (Object.keys(a) as Array<keyof typeof a>).forEach((k) => (out[k] = a[k] + (b[k] - a[k]) * t));
  return out;
};

const Hair = () => <path d="M -42 6 Q -50 -38 -8 -47 Q 30 -52 44 -22 Q 40 -10 30 -14 Q 22 -30 4 -27 Q -4 -20 -14 -24 Q -30 -16 -32 -2 Q -36 4 -42 6 Z" fill={LOOK.hair} />;

export const Worker = ({x, floor, k = 1.1, p, e, f, opacity = 1}: {x: number; floor: number; k?: number; p: Pose; e: Expr; f: number; opacity?: number}) => {
  const j = joints(p);
  const limb = (a: readonly [number, number], b: readonly [number, number], c: readonly [number, number], color: string, w: number) => (
    <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  );
  const shoe = (ft: readonly [number, number]) => <path d={`M ${ft[0] - 14} ${ft[1] + 8} Q ${ft[0] - 14} ${ft[1] - 8} ${ft[0] + 2} ${ft[1] - 7} Q ${ft[0] + 26} ${ft[1] - 4} ${ft[0] + 30} ${ft[1] + 8} Z`} fill={LOOK.shoes} />;
  const hand = (h: readonly [number, number], color: string) => <circle cx={h[0]} cy={h[1]} r={11} fill={color} />;
  return (
    <g transform={`translate(${x} ${floor - 450 * k}) scale(${k})`} opacity={opacity}>
      {/* contact shadow */}
      <ellipse cx={p.x + 6} cy={452} rx={58} ry={8} fill="#000" opacity={0.35} />
      {/* far side */}
      {limb(j.legF.s, j.legF.k, j.legF.f, '#1B2538', 27)}
      {shoe(j.legF.f)}
      {limb(j.armF.s, j.armF.e, j.armF.h, LOOK.shirtShade, 23)}
      {hand(j.armF.h, LOOK.skinShade)}
      {/* near leg */}
      {limb(j.legN.s, j.legN.k, j.legN.f, LOOK.pants, 29)}
      {shoe(j.legN.f)}
      {/* torso: shirt, collar, belt, lanyard + ID card */}
      <g transform={`translate(${p.x} ${p.y}) rotate(${p.lean})`}>
        <path d="M -27 8 L 25 8 Q 32 -54 29 -98 Q 27 -112 11 -114 L -15 -114 Q -31 -112 -33 -98 Q -37 -54 -27 8 Z" fill={LOOK.shirt} />
        <path d="M -33 -96 Q -38 -54 -29 6 L -20 6 Q -27 -50 -24 -96 Z" fill={LOOK.shirtShade} />
        <rect x={-29} y={-2} width={56} height={12} rx={3} fill="#1B2538" />
        <path d="M -8 -114 L 4 -98 L 14 -114 Z" fill="#FFFFFF" />
        <path d="M -12 -114 L -2 -100 M 18 -114 L 8 -100" stroke={LOOK.shirtShade} strokeWidth={3} strokeLinecap="round" />
        <path d="M -6 -112 Q 2 -70 6 -52 M 16 -112 Q 12 -76 8 -52" fill="none" stroke={LOOK.lanyard} strokeWidth={4} />
        <rect x={-6} y={-54} width={26} height={34} rx={4} fill="#FFFFFF" stroke="#C9D6EA" strokeWidth={2} />
        <rect x={-2} y={-48} width={18} height={9} rx={2} fill={LOOK.lanyard} />
        <rect x={-2} y={-35} width={18} height={3} rx={1.5} fill="#C9D6EA" />
        <rect x={-2} y={-29} width={12} height={3} rx={1.5} fill="#C9D6EA" />
      </g>
      {/* head */}
      <g transform={`translate(${j.head[0]} ${j.head[1]}) rotate(${(p.lean + p.head) * 0.5})`}>
        <rect x={-11} y={30} width={22} height={18} rx={6} fill={LOOK.skinShade} />
        <ellipse cx={-28} cy={6} rx={8} ry={11} fill={LOOK.skinShade} />
        <ellipse cx={0} cy={0} rx={40} ry={43} fill={LOOK.skin} />
        <Hair />
        <Face e={e} look={{skin: LOOK.skin, skinShade: LOOK.skinShade, hair: LOOK.hair, hairStyle: 'neat', hoodie: LOOK.shirt, hoodieShade: LOOK.shirtShade, pants: LOOK.pants}} f={f} />
      </g>
      {/* near arm: sleeve + cuff + hand */}
      {limb(j.armN.s, j.armN.e, j.armN.h, LOOK.shirt, 23)}
      {hand(j.armN.h, LOOK.skin)}
    </g>
  );
};

export const WORKER_HEIGHT = 450 - STAND + LEN.torso + LEN.neck + LEN.head * 2;
