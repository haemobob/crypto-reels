/**
 * alarm-palsu drawings: the southern Kalahari in late afternoon, in the analogy format's look (flat desaturated fills,
 * one thin light outline that keeps its width at any zoom). The only saturated colour in the fable is the drongo's
 * call (electric blue): the thing every meerkat obeys. Red only marks a loss.
 *
 * The test the whole film teaches: a real hawk casts a shadow on the sand; a fake alarm draws only a dashed hawk in
 * the sky and leaves the sand empty.
 *
 * Drawn from Flower (2011) and the 2014 coverage: fork-tailed drongos perch above foraging meerkats, give true alarms
 * at raptors, and false ones when a meerkat is handling food (scorpions, larvae, reptiles); the meerkat flees to its
 * burrow and drops the food; the drongo flies down and takes it.
 */
import type {ReactNode} from 'react';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {add, clamp01, ellipsePath, len, lerpColor, LINE, mix, mixP, outline, type P, ribbon, rnd, sub, SW, taper} from '../genggam-rugi/art';

export {add, clamp01, len, lerpColor, LINE, mix, mixP, outline, type P, rnd, sub, SW};

export const K = {
  sky0: '#0A1A3A', sky1: '#1B3A6B', sky2: '#4F6F99', sky3: '#C9A985',
  sun: '#F3E2C2',
  duneFar: '#8C6450', duneMid: '#A26C4C', duneNear: '#B67A52', sand: '#C08757', sandD: '#93603F', sandL: '#D3A276', sandDeep: '#7A4C33',
  grass: '#C9B98C', grassD: '#8B7C57',
  bark: '#3A2B22', barkL: '#58412F', crown: '#4B5838', crownD: '#36402A', crownL: '#64744A', thorn: '#D8D2C2',
  drongo: '#121824', drongoHi: '#3A5A8C', eye: '#D0453B', beak: '#0A0D14',
  fur: '#BC9E7A', furD: '#94775A', furL: '#DAC5A3', patch: '#3A2B21', nose: '#22180F',
  hawk: '#55606E', hawkL: '#8D99A8', shadow: '#4E2A19',
  scorp: '#7A4318', scorpD: '#4A2610', scorpL: '#A8642C',
  burrow: '#2C1910', mound: '#A8714A',
  call: colors.electric, callHi: colors.light,
  night0: '#050B18', night1: '#0B1730', night2: '#16294C',
  person: '#0B1730', personLine: '#A8BDD8',
  card: '#EDE6D6', ink: '#101828', inkMuted: '#5B6678',
  red: colors.negative,
} as const;

const f1 = (n: number) => n.toFixed(1);
const pt = (p: P) => `${f1(p[0])} ${f1(p[1])}`;
const ol = (o = 1) => ({...outline, strokeOpacity: o});

// ---------------------------------------------------------------------------------------------------------------
// The set

export const HORIZON_Y = 1190;
export const GROUND = 1500; // the sand surface the meerkats stand on
export const SUN: P = [-60, 1120];

/** The sky: deep blue at the top, a warm low band at the horizon. `line` turns it into the mirror's navy. */
export const Sky = ({id, line = 0, dusk = 0}: {id: string; line?: number; dusk?: number}) => {
  const c0 = lerpColor(K.sky0, K.night0, line);
  const c1 = lerpColor(lerpColor(K.sky1, '#16305A', dusk), K.night1, line);
  const c2 = lerpColor(lerpColor(K.sky2, '#3E4F78', dusk), K.night1, line);
  const c3 = lerpColor(lerpColor(K.sky3, '#C88A62', dusk), K.night2, line);
  return (
    <g>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c0} />
          <stop offset="0.5" stopColor={c1} />
          <stop offset="0.82" stopColor={c2} />
          <stop offset="1" stopColor={c3} />
        </linearGradient>
        <radialGradient id={`sun${id}`}>
          <stop offset="0" stopColor={K.sun} stopOpacity={0.55} />
          <stop offset="0.25" stopColor={K.sun} stopOpacity={0.22} />
          <stop offset="1" stopColor={K.sun} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-2600} y={-600} width={8400} height={HORIZON_Y + 640} fill={`url(#sky${id})`} />
      <circle cx={SUN[0]} cy={SUN[1]} r={520} fill={`url(#sun${id})`} opacity={1 - line} />
      <circle cx={SUN[0]} cy={SUN[1]} r={58} fill={K.sun} opacity={(1 - line) * (1 - dusk * 0.3)} />
    </g>
  );
};

const dunePath = (y: number, amp: number, step: number, seed: number, x0 = -2560, x1 = 5760, bottom = 2600) => {
  const pts: string[] = [];
  for (let x = x0, i = 0; x <= x1; x += step, i++) {
    const yy = y - amp * (0.5 + 0.5 * Math.sin(i * 0.9 + seed)) - amp * 0.35 * rnd(i + seed * 7);
    pts.push(`${i === 0 ? 'M' : 'Q'} ${x - (i === 0 ? 0 : step / 2)} ${f1(yy - amp * 0.25)} ${x} ${f1(yy)}`);
  }
  return `${pts.join(' ')} L ${x1} ${bottom} L ${x0} ${bottom} Z`;
};

/** Dunes in three bands, the near sand, grass tufts. `line` fades the fills to navy and keeps the outlines. */
export const Dunes = ({line = 0, dusk = 0}: {line?: number; dusk?: number}) => {
  const fill = (c: string) => lerpColor(lerpColor(c, '#7E5A4E', dusk * 0.4), K.night1, line);
  const lo = line > 0 ? 0.25 + 0.75 * line : 0.35;
  return (
    <g>
      <path d={dunePath(HORIZON_Y + 30, 46, 240, 1.3)} fill={fill(K.duneFar)} stroke={LINE} strokeOpacity={lo * 0.6} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
      <path d={dunePath(HORIZON_Y + 140, 70, 320, 2.1)} fill={fill(K.duneMid)} stroke={LINE} strokeOpacity={lo * 0.8} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
      <path d={dunePath(GROUND - 40, 34, 380, 4.4)} fill={fill(K.duneNear)} stroke={LINE} strokeOpacity={lo} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
      <rect x={-2600} y={GROUND - 6} width={8400} height={1400} fill={fill(K.sand)} />
      <line x1={-2600} y1={GROUND - 6} x2={5800} y2={GROUND - 6} stroke={LINE} strokeOpacity={line > 0 ? 0.6 : 0} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
      {/* ripples in the near sand */}
      {Array.from({length: 22}, (_, i) => {
        const x = -900 + i * 170 + rnd(i + 30) * 80;
        const y = GROUND + 60 + rnd(i + 70) * 420;
        return <path key={i} d={`M ${f1(x)} ${f1(y)} q 40 -10 80 0 q 40 10 80 0`} fill="none" stroke={lerpColor(K.sandD, K.night2, line)} strokeWidth={3} opacity={0.5 * (1 - line)} />;
      })}
      {/* grass tufts */}
      {Array.from({length: 18}, (_, i) => {
        const x = -800 + i * 190 + rnd(i + 3) * 110;
        const y = i % 3 === 0 ? GROUND + 4 : GROUND - 40 + rnd(i + 11) * 20;
        const s = 0.7 + rnd(i + 5) * 0.7;
        return <Tuft key={i} p={[x, y]} s={s} line={line} />;
      })}
    </g>
  );
};

export const Tuft = ({p, s = 1, line = 0}: {p: P; s?: number; line?: number}) => (
  <g transform={`translate(${f1(p[0])} ${f1(p[1])}) scale(${s})`} opacity={1 - line * 0.85}>
    {[-16, -8, 0, 7, 15].map((a, i) => (
      <path key={i} d={`M ${a * 0.6} 0 Q ${a * 1.4} -${22 + (i % 2) * 10} ${a * 2.2} -${36 + (i % 3) * 8}`} fill="none" stroke={i % 2 ? K.grassD : K.grass} strokeWidth={3} strokeLinecap="round" />
    ))}
  </g>
);

/** Burrow mounds and their dark mouths. */
export const BURROWS: P[] = [[300, GROUND + 6], [560, GROUND + 12]];
export const MOUTH_RX = 46;
export const MOUTH_RY = 15;
export const Burrow = ({p, line = 0}: {p: P; line?: number}) => (
  <g>
    <path d={`M ${p[0] - 110} ${p[1] + 4} Q ${p[0] - 60} ${p[1] - 34} ${p[0]} ${p[1] - 30} Q ${p[0] + 60} ${p[1] - 34} ${p[0] + 110} ${p[1] + 4} Z`} fill={lerpColor(K.mound, K.night1, line)} {...ol(0.5 + line * 0.5)} />
    <ellipse cx={p[0]} cy={p[1] - 6} rx={MOUTH_RX} ry={MOUTH_RY} fill={lerpColor(K.burrow, K.night0, line)} {...ol(0.6)} />
  </g>
);

// The camelthorn tree (Vachellia erioloba): a gnarled trunk, a flat umbrella crown, one dead branch for the perch.
export const TREE_X = 900;
export const PERCH: P = [700, 1104];
export const Tree = ({line = 0}: {line?: number}) => {
  const fill = (c: string) => lerpColor(c, K.night1, line);
  const crown = 'M 600 940 Q 590 900 650 884 Q 690 846 770 850 Q 820 818 900 828 Q 980 812 1050 842 Q 1130 846 1160 884 Q 1200 912 1170 944 Q 1100 968 1000 958 Q 900 972 800 960 Q 680 970 600 940 Z';
  return (
    <g>
      <path d={ribbon([TREE_X + 10, GROUND + 4], [TREE_X + 50, 1290], [TREE_X - 20, 1050], 30, 16)} fill={fill(K.bark)} {...ol()} />
      <path d={ribbon([TREE_X - 18, 1080], [TREE_X - 80, 1010], [TREE_X - 160, 920], 13, 6)} fill={fill(K.bark)} {...ol()} />
      <path d={ribbon([TREE_X - 18, 1070], [TREE_X + 40, 990], [TREE_X + 120, 910], 12, 6)} fill={fill(K.bark)} {...ol()} />
      <path d={ribbon([TREE_X - 20, 1060], [TREE_X - 10, 980], [TREE_X - 4, 880], 10, 5)} fill={fill(K.bark)} {...ol()} />
      {/* the dead branch the drongo sits on */}
      <path d={ribbon([TREE_X - 8, 1160], [TREE_X - 110, 1128], [PERCH[0] - 30, PERCH[1] - 2], 9, 3.5)} fill={fill(K.barkL)} {...ol()} />
      <path d={ribbon([TREE_X - 120, 1132], [TREE_X - 150, 1170], [TREE_X - 170, 1190], 4, 1.5)} fill={fill(K.barkL)} {...ol(0.8)} />
      <path d={crown} fill={fill(K.crown)} {...ol()} />
      <path d="M 640 930 Q 760 948 880 940 Q 1010 952 1150 930 Q 1110 958 1000 956 Q 900 966 800 958 Q 690 964 640 930 Z" fill={fill(K.crownD)} opacity={1 - line} />
      {Array.from({length: 16}, (_, i) => (
        <circle key={i} cx={640 + rnd(i + 90) * 500} cy={858 + rnd(i + 40) * 70} r={10 + rnd(i) * 12} fill={fill(K.crownL)} opacity={(1 - line) * 0.55} />
      ))}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The hawk: a real one is solid and casts a shadow; a fake one is only a dashed outline.

const wing = (s: number) => `M 26 ${-8 * s} C 44 ${-62 * s} 42 ${-112 * s} 30 ${-146 * s} L 22 ${-138 * s} L 17 ${-148 * s} L 9 ${-136 * s} L 3 ${-144 * s} L -4 ${-130 * s} C -22 ${-92 * s} -24 ${-42 * s} -12 ${-8 * s} Z`;
/** From below (for the shadow on the sand): body along x, wings spread toward and away from us. */
const HAWK_D = `${wing(1)} ${wing(-1)} M 72 0 Q 62 -12 46 -12 L -40 -9 L -82 -26 L -88 0 L -82 26 L -40 9 L 46 12 Q 62 12 72 0 Z`;
/** Side view, gliding toward +x: hooked beak, fan tail, the near wing raised with fingered tips. */
const HAWK_BODY = 'M 92 -2 Q 86 -12 76 -12 Q 70 -22 58 -20 Q 40 -16 20 -12 L -40 -8 L -92 -20 L -96 -4 L -92 10 L -40 8 Q 10 16 50 10 Q 66 8 74 2 Q 84 4 92 -2 Z';
const hawkWing = (k: number) => `M 40 -12 C ${36 - 6 * k} ${-12 - 44 * k} ${14 - 6 * k} ${-12 - 92 * k} ${-18} ${-12 - 124 * k} L -26 ${-12 - 112 * k} L -40 ${-12 - 120 * k} L -42 ${-12 - 106 * k} L -56 ${-12 - 108 * k} L -54 ${-12 - 94 * k} L -68 ${-12 - 92 * k} L -58 ${-12 - 78 * k} C -40 ${-12 - 50 * k} -20 ${-12 - 22 * k} -6 -10 Z`;
const hawkFar = (k: number) => `M 46 -14 C 50 ${-14 - 30 * k} 58 ${-14 - 58 * k} 60 ${-14 - 74 * k} L 52 ${-14 - 68 * k} L 48 ${-14 - 76 * k} L 42 ${-14 - 64 * k} C 36 ${-14 - 40 * k} 30 ${-14 - 20 * k} 24 -12 Z`;

/** Hawk, flying toward +x (or −x with flip), centre at p. `dashed` draws the fake one (only an outline). */
export const Hawk = ({p, s = 1, flip = 1, o = 1, dashed = false, flap = 0, line = 0}: {p: P; s?: number; flip?: number; o?: number; dashed?: boolean; flap?: number; line?: number}) => {
  if (o <= 0.01) return null;
  const k = 0.72 + 0.3 * Math.sin(flap);
  const d = `${hawkFar(k)} ${HAWK_BODY} ${hawkWing(k)}`;
  return (
    <g transform={`translate(${f1(p[0])} ${f1(p[1])}) scale(${(s * flip).toFixed(3)} ${s.toFixed(3)})`} opacity={o}>
      {dashed ? (
        <path d={d} fill="none" stroke={LINE} strokeWidth={3.5} strokeDasharray="12 9" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      ) : (
        <>
          <path d={hawkFar(k)} fill={lerpColor('#3B434F', K.night1, line)} {...ol(0.8)} />
          <path d={HAWK_BODY} fill={lerpColor(K.hawk, K.night1, line)} {...ol()} />
          <path d="M 58 -18 Q 40 -14 20 -10 L 24 2 Q 46 6 66 2 Z" fill={K.hawkL} opacity={0.45 * (1 - line)} />
          <path d={hawkWing(k)} fill={lerpColor(K.hawk, K.night1, line)} {...ol()} />
          <circle cx={74} cy={-10} r={3} fill="#F2E6D0" />
          <path d="M 86 -8 Q 94 -6 92 2 Q 89 -1 84 -1 Z" fill="#E3B23C" />
        </>
      )}
    </g>
  );
};

/** The hawk's shadow on the sand: the same shape, flattened, dark. */
export const HawkShadow = ({x, y = GROUND + 70, s = 1, flip = 1, o = 1}: {x: number; y?: number; s?: number; flip?: number; o?: number}) =>
  o <= 0.01 ? null : (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${(s * flip * 1.3).toFixed(3)} ${(s * 0.32).toFixed(3)})`} opacity={o * 0.7}>
      <path d={HAWK_D} fill={K.shadow} />
    </g>
  );

// ---------------------------------------------------------------------------------------------------------------
// The call: blue rings leaving the beak. `kind` changes the voice (the drongo switching calls).

export type CallKind = 'ring' | 'zig' | 'own';
export const Call = ({at, f, t0, dir = Math.PI, kind = 'ring', s = 1, n = 3, spread = 0.9, speed = 9, o = 1}: {at: P; f: number; t0: number; dir?: number; kind?: CallKind; s?: number; n?: number; spread?: number; speed?: number; o?: number}) => {
  const out: ReactNode[] = [];
  for (let k = 0; k < n; k++) {
    const age = f - t0 - k * 5;
    if (age < 0 || age > 34) continue;
    const r = (14 + age * speed) * s;
    const a = (1 - age / 34) * o;
    const a0 = dir - spread;
    const a1 = dir + spread;
    let d = '';
    if (kind === 'zig') {
      const m = 14;
      for (let i = 0; i <= m; i++) {
        const th = mix(a0, a1, i / m);
        const rr = r + (i % 2 ? 9 : -9) * s;
        d += `${i ? 'L' : 'M'} ${pt([at[0] + Math.cos(th) * rr, at[1] + Math.sin(th) * rr])} `;
      }
    } else {
      const p0: P = [at[0] + Math.cos(a0) * r, at[1] + Math.sin(a0) * r];
      const p1: P = [at[0] + Math.cos(a1) * r, at[1] + Math.sin(a1) * r];
      d = `M ${pt(p0)} A ${f1(r)} ${f1(r)} 0 0 1 ${pt(p1)}`;
    }
    out.push(<path key={k} d={d} fill="none" stroke={K.call} strokeWidth={6 * s} strokeLinecap="round" strokeLinejoin="round" opacity={a} />);
    if (kind === 'own' && k === 0) {
      const c: P = [at[0] + Math.cos(dir) * r, at[1] + Math.sin(dir) * r];
      out.push(
        <g key="g" transform={`translate(${pt(c)}) scale(${s})`} opacity={a}>
          <MeerkatGlyph />
        </g>,
      );
    }
  }
  return <g>{out}</g>;
};

/** A meerkat head in profile, in call-blue (the drongo using the victim's own alarm). */
export const MeerkatGlyph = ({c = K.call}: {c?: string}) => (
  <g>
    <circle cx={0} cy={0} r={34} fill={K.night0} stroke={c} strokeWidth={4} />
    <path d={taper([-8, 2], 15, [22, 8], 4)} fill={c} />
    <circle cx={-14} cy={-9} r={5} fill={c} />
    <ellipse cx={-1} cy={0} rx={6.5} ry={5} fill={K.night0} />
    <circle cx={0} cy={0} r={1.8} fill={c} />
    <circle cx={23} cy={8} r={3.6} fill={K.night0} />
  </g>
);

// ---------------------------------------------------------------------------------------------------------------
// The scorpion (the meerkat's food, the thing that gets dropped)

export const Scorpion = ({p, s = 1, rot = 0, o = 1}: {p: P; s?: number; rot?: number; o?: number}) =>
  o <= 0.01 ? null : (
    <g transform={`translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(rot)}) scale(${s})`} opacity={o}>
      {/* tail curling up and over */}
      {[[-16, -2, 6], [-26, -10, 5.5], [-30, -22, 5], [-26, -33, 4.6], [-16, -38, 4.2]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={K.scorp} {...ol(0.7)} />
      ))}
      <path d="M -10 -40 Q -2 -44 0 -36" fill="none" stroke={K.scorpD} strokeWidth={3} strokeLinecap="round" />
      {/* body */}
      <ellipse cx={0} cy={0} rx={15} ry={8} fill={K.scorp} {...ol()} />
      <ellipse cx={12} cy={0} rx={7} ry={6} fill={K.scorpL} {...ol(0.8)} />
      {/* pincers */}
      <path d="M 16 -3 Q 26 -10 32 -8 L 38 -13 L 36 -6 L 40 -4 L 33 -2 Z" fill={K.scorp} {...ol(0.8)} />
      <path d="M 16 3 Q 26 10 32 8 L 38 13 L 36 6 L 40 4 L 33 2 Z" fill={K.scorp} {...ol(0.8)} />
      {/* legs */}
      {[-6, -1, 4].map((x, i) => (
        <g key={i}>
          <path d={`M ${x} -6 l -4 -8`} stroke={K.scorpD} strokeWidth={2.4} strokeLinecap="round" />
          <path d={`M ${x} 6 l -4 8`} stroke={K.scorpD} strokeWidth={2.4} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );

// ---------------------------------------------------------------------------------------------------------------
// The meerkat: a small joint rig (ground point (0, 0), facing +x, ~150 units tall upright)

export type MJ = {hip: P; chest: P; head: P; snout: P; tailM: P; tailE: P; fore: P; hind: P};
export const MPOSE: Record<'up' | 'hold' | 'look' | 'down' | 'dig' | 'run' | 'crouch' | 'dive', MJ> = {
  up: {hip: [0, -34], chest: [4, -104], head: [9, -128], snout: [36, -122], tailM: [-30, -6], tailE: [-66, 0], fore: [20, -80], hind: [16, 0]},
  hold: {hip: [0, -34], chest: [4, -104], head: [10, -126], snout: [34, -114], tailM: [-30, -6], tailE: [-66, 0], fore: [28, -100], hind: [16, 0]},
  look: {hip: [0, -34], chest: [3, -104], head: [6, -130], snout: [22, -154], tailM: [-30, -6], tailE: [-66, 0], fore: [20, -82], hind: [16, 0]},
  down: {hip: [0, -34], chest: [8, -100], head: [20, -114], snout: [38, -92], tailM: [-30, -6], tailE: [-66, 0], fore: [28, -96], hind: [16, 0]},
  dig: {hip: [-36, -46], chest: [26, -44], head: [50, -28], snout: [70, -8], tailM: [-66, -60], tailE: [-86, -80], fore: [48, -2], hind: [-26, 0]},
  run: {hip: [-40, -42], chest: [34, -48], head: [60, -56], snout: [88, -50], tailM: [-80, -42], tailE: [-114, -36], fore: [62, -6], hind: [-62, -6]},
  crouch: {hip: [-14, -30], chest: [18, -70], head: [36, -84], snout: [62, -80], tailM: [-46, -8], tailE: [-80, 0], fore: [30, -10], hind: [8, 0]},
  // head first down a hole (origin at the mouth): rump up, hind legs kicking back, tail last
  dive: {hip: [-12, -78], chest: [4, -18], head: [10, 6], snout: [14, 32], tailM: [-28, -112], tailE: [-36, -150], fore: [18, 8], hind: [-36, -66]},
};
export const lerpM = (a: MJ, b: MJ, t: number): MJ => Object.fromEntries((Object.keys(a) as (keyof MJ)[]).map((k) => [k, mixP(a[k], b[k], t)])) as MJ;

export const Meerkat = ({p, j, s = 1, flip = 1, o = 1, line = 0, step = 0, sink = 0, holding}: {p: P; j: MJ; s?: number; flip?: number; o?: number; line?: number; step?: number; sink?: number; holding?: ReactNode}) => {
  if (o <= 0.01) return null;
  const fill = (c: string) => lerpColor(c, K.night1, line);
  const dir = sub(j.chest, j.hip);
  const dl = Math.max(1, len(dir));
  const u: P = [dir[0] / dl, dir[1] / dl];
  const fr: P = [-u[1], u[0]]; // toward the belly
  const hd = sub(j.snout, j.head);
  const hl = Math.max(1, len(hd));
  const hu: P = [hd[0] / hl, hd[1] / hl];
  const up: P = [hu[1], -hu[0]];
  const ang = (Math.atan2(hu[1], hu[0]) * 180) / Math.PI;
  const legSw = Math.sin(step) * 14;
  const fore = add(j.fore, [legSw, 0]);
  const hind = add(j.hind, [-legSw, 0]);
  const at = (q: P, d: P, k: number): P => [q[0] + d[0] * k, q[1] + d[1] * k];
  const back = (t: number, k: number): P => at(mixP(j.hip, j.chest, t), fr, -k);
  const eye = at(at(j.head, hu, 4), up, 4);
  return (
    <g transform={`translate(${f1(p[0])} ${f1(p[1] + sink)}) scale(${s * flip} ${s})`} opacity={o}>
      {/* tail, dark tip */}
      <path d={ribbon(at(j.hip, u, -4), j.tailM, j.tailE, 6.5, 2.2)} fill={fill(K.fur)} {...ol()} />
      <path d={ribbon(mixP(j.tailM, j.tailE, 0.62), mixP(j.tailM, j.tailE, 0.82), j.tailE, 3.4, 2.2)} fill={fill(K.patch)} />
      {/* far hind leg */}
      <path d={taper(at(j.hip, fr, 6), 12, hind, 5.5)} fill={fill(K.furD)} {...ol()} />
      <path d={taper(hind, 5.5, add(hind, [14, 0]), 3.5)} fill={fill(K.furD)} {...ol(0.8)} />
      {/* body: a capsule, round at the rump */}
      <path d={taper(j.hip, 24, j.chest, 15)} fill={fill(K.fur)} {...ol()} />
      <path d={taper(at(j.hip, fr, 9), 13, at(j.chest, fr, 6), 7)} fill={fill(K.furL)} opacity={1 - line} />
      {[0.25, 0.42, 0.59].map((t, i) => {
        const q = back(t, mix(22, 15, t) - 3);
        return <path key={i} d={`M ${pt(q)} l ${f1(fr[0] * 9)} ${f1(fr[1] * 9)}`} stroke={fill(K.furD)} strokeWidth={4.5} strokeLinecap="round" opacity={1 - line} />;
      })}
      {/* fore leg */}
      <path d={taper(at(at(j.chest, fr, 6), u, -6), 6, fore, 3.8)} fill={fill(K.furD)} {...ol()} />
      {holding}
      {/* head: a teardrop to the nose, a dark ear, the dark eye patch */}
      <path d={taper(at(j.head, hu, -3), 16, j.snout, 4.5)} fill={fill(K.fur)} {...ol()} />
      <circle cx={f1(j.head[0] - hu[0] * 9 + up[0] * 10)} cy={f1(j.head[1] - hu[1] * 9 + up[1] * 10)} r={5.2} fill={fill(K.patch)} {...ol(0.6)} />
      <ellipse cx={f1(eye[0])} cy={f1(eye[1])} rx={7.5} ry={5.6} transform={`rotate(${f1(ang)} ${f1(eye[0])} ${f1(eye[1])})`} fill={fill(K.patch)} />
      <circle cx={f1(eye[0] + hu[0] * 1.5)} cy={f1(eye[1] + hu[1] * 1.5)} r={2.2} fill={line > 0.5 ? K.personLine : '#F2E6D0'} />
      <circle cx={j.snout[0]} cy={j.snout[1]} r={4.2} fill={fill(K.nose)} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// The fork-tailed drongo (feet at (0, 0), facing −x, ~150 units with the tail)

export const BEAK: P = [-40, -72];
export const Drongo = ({p, s = 1, flip = 1, open = 0, wing = 0, lean = 0, o = 1, line = 0, prey}: {p: P; s?: number; flip?: number; open?: number; wing?: number; lean?: number; o?: number; line?: number; prey?: ReactNode}) => {
  if (o <= 0.01) return null;
  const fill = (c: string) => lerpColor(c, K.night1, line * 0.4);
  const jaw = open * 26;
  return (
    <g transform={`translate(${f1(p[0])} ${f1(p[1])}) scale(${s * flip} ${s}) rotate(${f1(lean)})`} opacity={o}>
      {/* the forked tail: two long feathers flaring outward at the tips */}
      <path d="M -2 -20 L 16 -20 C 18 8 19 28 20 44 Q 24 62 40 74 Q 32 78 25 73 Q 15 64 9 50 Q 3 64 -7 73 Q -14 78 -22 74 Q -6 62 -2 44 C -2 28 -2 8 -2 -20 Z" fill={fill(K.drongo)} {...ol()} />
      <path d="M 7 -14 L 8 46" stroke={K.drongoHi} strokeWidth={2} opacity={0.5 * (1 - line)} />
      {/* spread wings (flying) */}
      {wing > 0.02 && (
        <g opacity={clamp01(wing * 2)}>
          <path d={`M 6 -48 C ${f1(30 + 40 * wing)} ${f1(-90 - 60 * wing)} ${f1(70 + 50 * wing)} ${f1(-100 - 70 * wing)} ${f1(96 + 60 * wing)} ${f1(-96 - 60 * wing)} L ${f1(60 + 40 * wing)} ${f1(-70 - 30 * wing)} L ${f1(74 + 40 * wing)} ${f1(-62 - 20 * wing)} C 40 -50 24 -40 10 -30 Z`} fill={fill(K.drongo)} {...ol()} />
          <path d={`M -2 -46 C ${f1(-10 - 20 * wing)} ${f1(-100 - 50 * wing)} ${f1(10 + 10 * wing)} ${f1(-130 - 50 * wing)} ${f1(36 + 20 * wing)} ${f1(-140 - 50 * wing)} L ${f1(24 + 10 * wing)} ${f1(-104 - 30 * wing)} C 16 -80 12 -60 8 -40 Z`} fill={fill(K.drongo)} {...ol()} />
        </g>
      )}
      {/* body */}
      <ellipse cx={2} cy={-40} rx={18} ry={32} transform="rotate(-16 2 -40)" fill={fill(K.drongo)} {...ol()} />
      <path d="M 12 -66 Q 22 -40 14 -14" fill="none" stroke={K.drongoHi} strokeWidth={4} strokeLinecap="round" opacity={0.85 * (1 - line)} />
      {wing <= 0.02 && <ellipse cx={8} cy={-38} rx={11} ry={26} transform="rotate(-10 8 -38)" fill={fill(K.drongo)} stroke={K.drongoHi} strokeOpacity={0.7} strokeWidth={2} vectorEffect="non-scaling-stroke" />}
      {/* head */}
      <circle cx={-9} cy={-74} r={16} fill={fill(K.drongo)} {...ol()} />
      <path d="M -18 -86 Q -8 -94 4 -86" fill="none" stroke={K.drongoHi} strokeWidth={3} strokeLinecap="round" opacity={0.7 * (1 - line)} />
      {/* beak: the upper mandible stays, the lower one opens for a call */}
      <path d="M -22 -80 L -42 -73 Q -40 -71 -36 -71 L -22 -72 Z" fill={K.beak} {...ol(0.9)} />
      <path d={`M -22 -71 L -38 -70 L -22 -66 Z`} transform={`rotate(${f1(-jaw)} -22 -70)`} fill={K.beak} {...ol(0.9)} />
      {prey && <g transform="translate(-40 -68)">{prey}</g>}
      <circle cx={-13} cy={-78} r={3.6} fill={K.eye} />
      {/* feet on the branch */}
      {wing <= 0.02 && <path d="M -6 -12 L -8 1 M 4 -12 L 2 1 M -16 1 L 0 1 M -6 1 L 8 1" stroke="#3A3F48" strokeWidth={3.4} strokeLinecap="round" />}
    </g>
  );
};
/** World position of the beak tip for a drongo drawn at p. */
export const beakAt = (p: P, s = 1, flip = 1): P => [p[0] + BEAK[0] * s * flip, p[1] + BEAK[1] * s];

// ---------------------------------------------------------------------------------------------------------------
// The mirror's people (line only) and coins

export const Person = ({p, s = 1, o = 1, line = K.personLine, fill = K.person, coin = 0, lean = 0}: {p: P; s?: number; o?: number; line?: string; fill?: string; coin?: number; lean?: number}) => {
  if (o <= 0.01) return null;
  return (
    <g transform={`translate(${f1(p[0])} ${f1(p[1])}) scale(${s}) rotate(${f1(lean)})`} opacity={o}>
      <circle cx={0} cy={-128} r={26} fill={fill} stroke={line} strokeWidth={SW} vectorEffect="non-scaling-stroke" />
      <path d="M -40 0 L -40 -54 Q -40 -92 -10 -92 L 10 -92 Q 40 -92 40 -54 L 40 0 Z" fill={fill} stroke={line} strokeWidth={SW} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      {coin > 0.01 && (
        <g opacity={coin}>
          <path d="M 30 -60 Q 56 -66 62 -78" fill="none" stroke={line} strokeWidth={SW} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          <Coin p={[70, -92]} s={0.8} />
        </g>
      )}
    </g>
  );
};

export const Coin = ({p, s = 1, o = 1, rot = 0}: {p: P; s?: number; o?: number; rot?: number}) =>
  o <= 0.01 ? null : (
    <g transform={`translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(rot)}) scale(${s})`} opacity={o}>
      <circle cx={0} cy={0} r={24} fill="#0F2A52" stroke={K.call} strokeWidth={3.5} />
      <circle cx={0} cy={0} r={16} fill="none" stroke={K.callHi} strokeWidth={2} opacity={0.6} />
      <text x={0} y={8} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={22} fill={K.callHi}>₿</text>
    </g>
  );

// ---------------------------------------------------------------------------------------------------------------
// Text in the world

export const Txt = ({x, y, size = 30, color = colors.text, weight = 600, anchor = 'middle', children, opacity = 1, family = fonts.heading, halo = true}: {x: number; y: number; size?: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; children: ReactNode; opacity?: number; family?: string; halo?: boolean}) => (
  <text x={x} y={y} fontFamily={family} fontWeight={weight} fontSize={size} fill={color} textAnchor={anchor} opacity={opacity} style={halo ? {paintOrder: 'stroke'} : undefined} stroke={halo ? '#050B18' : undefined} strokeOpacity={0.75} strokeWidth={halo ? size * 0.12 : 0}>
    {children}
  </text>
);

export {ellipsePath};

/** A puff of sand kicked out of a burrow mouth as a meerkat goes in. `age` in frames since the kick. */
export const SandPuff = ({p, age, dir = 1, line = 0}: {p: P; age: number; dir?: number; line?: number}) => {
  if (age < 0 || age > 14) return null;
  const t = age / 14;
  const o = (1 - t) * (1 - line);
  const c = lerpColor(K.sandL, K.night1, line);
  return (
    <g opacity={o}>
      {[-0.9, -0.3, 0.35, 0.95].map((a, i) => {
        const r = (8 + 10 * t) * (i % 2 ? 0.8 : 1);
        const dx = (Math.sin(a) * 40 + 10 * a) * (0.4 + t) * -dir;
        const dy = -(10 + 26 * (1 - Math.abs(a) * 0.5)) * Math.sin(Math.min(1, t * 2.2) * Math.PI * 0.5) + 14 * t * t;
        return <ellipse key={i} cx={f1(p[0] + dx)} cy={f1(p[1] + dy)} rx={f1(r * 1.3)} ry={f1(r)} fill={c} {...ol(0.35)} />;
      })}
    </g>
  );
};
