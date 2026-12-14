/** Keyed 2D camera (from genggam-rugi via ikut-depan): world point (x, y) at the frame centre, zoom z, roll r. */
import type {ReactNode} from 'react';
import {interpolate} from 'remotion';
import {ease} from '../../theme/motion';

const clampX = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** `e: 'out'` makes the move into this key start fast and settle; `cut` jumps; `mb` scales the motion blur of the move that ends on this key. */
export type CK = {f: number; x: number; y: number; z: number; r?: number; cut?: boolean; e?: 'out' | 'in'; mb?: number};
export const camAt = (keys: CK[], f: number) => {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].f <= f) i++;
  const a = keys[i];
  const b = keys[i + 1];
  if (!b || f <= a.f || b.cut) return {x: a.x, y: a.y, z: a.z, r: a.r ?? 0, i};
  const t = interpolate(f, [a.f, b.f], [0, 1], {...clampX, easing: b.e === 'out' ? ease.out : b.e === 'in' ? ease.in : ease.inOut});
  const z = Math.exp(mix(Math.log(a.z), Math.log(b.z), t));
  return {x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), z, r: mix(a.r ?? 0, b.r ?? 0, t), i};
};
export const World = ({keys, f, shake = 0, opacity = 1, id, children}: {keys: CK[]; f: number; shake?: number; opacity?: number; id: string; children: ReactNode}) => {
  const c = camAt(keys, f);
  const p = camAt(keys, f - 1);
  const jumped = c.i !== p.i && keys[c.i].cut;
  const v = jumped ? 0 : Math.hypot((c.x - p.x) * c.z, (c.y - p.y) * c.z) + (Math.abs(c.z - p.z) / c.z) * 400;
  // slow drifts stay sharp; only fast moves (whips, swoops, zooms through) smear
  const blur = Math.min(14, Math.max(0, v - 10) * 0.16 * (keys[c.i + 1]?.mb ?? 1));
  const sx = Math.sin(f * 2.9) * shake;
  const sy = Math.cos(f * 3.3) * shake * 0.7;
  const fid = `mb-${id}-${Math.round(blur * 10)}`;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity}}>
      <defs>
        <filter id={fid} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={blur.toFixed(1)} />
        </filter>
      </defs>
      <g filter={blur > 0.8 ? `url(#${fid})` : undefined} transform={`translate(${540 + sx} ${960 + sy}) rotate(${c.r}) scale(${c.z}) translate(${-c.x} ${-c.y})`}>
        {children}
      </g>
    </svg>
  );
};
