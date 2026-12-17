/**
 * alarm-palsu: the fork-tailed drongo's fake alarm, then the mirror into FUD (Project Analogy Storytelling #4).
 *
 * The test the film teaches: a real hawk casts a shadow on the sand; a fake alarm draws only a dashed hawk in the sky
 * and leaves the sand empty. The drawn bird on its dead branch, the meerkat holding its food below, then the bird
 * calling (blue rings); no photos (user, 16 Dec 2026). The
 * guard: a real hawk crosses the sun, its shadow slides over the sand, the call, everyone dives into the burrows. The
 * fake: a meerkat lifts a scorpion, the call, a dashed hawk, the camera tilts down to empty sand. The theft: the
 * scorpion dropped, the swoop. The switch: a call that doesn't work, a different one that does, the victim's own.
 * The twist: hawks with shadows, again and again; the field notebook (22%). A push into the beak for the name card.
 * The mirror: the same desert in line, meerkats become people holding coins, the drongo becomes a notification
 * bubble; March 2014 (BTC China 3.568 → 3.301 yuan, retracted) and January 2024 (the SEC's own account, hacked:
 * "buruan"). Back in the desert at dusk: meerkats that stopped running, a real shadow. The question over a meerkat
 * holding its scorpion, looking from the dashed hawk down to the empty sand.
 *
 * Seams (5 kinds): hard cuts on sentences, tilt (sky → sand), zoom through the beak (name
 * card), fill → line morph in place (the mirror), whips (to the cards).
 * Timing keys off captions.json via timeline.ts.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {beakAt, Burrow, BURROWS, Call, MOUTH_RX, MOUTH_RY, SandPuff, type CallKind, clamp01, Coin, Drongo, Dunes, GROUND, Hawk, HawkShadow, K, lerpM, Meerkat, mix, mixP, MPOSE, type MJ, type P, PERCH, Person, Scorpion, Sky, Tree, Txt} from './art';
import {camAt, type CK, World} from './cam';
import {T} from './timeline';

const clampX = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.out) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clampX, easing: e}));
const win = (f: number, a: number, b: number) => f >= a && f < b;
const hit = (f: number, at: number, dur = 8) => (f >= at && f < at + dur ? 1 - (f - at) / dur : 0);
const BLUE = colors.electric;
const RED = colors.negative;


// ---------------------------------------------------------------------------------------------------------------
// The cast

const DS = 1.15; // drongo scale
const MS = 1.15; // meerkat scale
const BEAK_W = beakAt(PERCH, DS);
type Home = {x: number; y: number; flip: number; pose: keyof typeof MPOSE; burrow: number};
const HOME: Home[] = [
  {x: 470, y: GROUND + 2, flip: 1, pose: 'dig', burrow: 1}, // the one that finds the scorpion
  {x: 200, y: GROUND + 4, flip: 1, pose: 'up', burrow: 0},
  {x: 370, y: GROUND + 10, flip: -1, pose: 'crouch', burrow: 0},
  {x: 70, y: GROUND + 2, flip: 1, pose: 'dig', burrow: 0},
  {x: 660, y: GROUND + 12, flip: -1, pose: 'crouch', burrow: 1},
];

/** Moments the meerkats run for their burrows, the cut after which they are back out, and an optional peek: the last one
 * down each hole pushes its head back out to watch (real meerkats do this before they come back up). */
const FLEES: Array<{at: number; back: number; peek?: number}> = [
  {at: T.teriak0 + 4, back: T.fake, peek: T.lari0 + 4},
  {at: T.lari1 - 2, back: T.switch, peek: T.makan1 - 4},
  {at: T.ganti0 + 10, back: T.twist},
  // the twist: two real hawks in a row; the group dives on the first and stays down while the second passes
  {at: T.sering - 2, back: T.beneran0 + 34},
];

// The dive, step by step: a startled freeze (stand up), a bounding sprint to the edge of the hole, then head first down
// the hole, rump and tail last, one meerkat at a time per hole, with a puff of sand as each one goes in.
const REACT = [0, 2, 1, 3, 2]; // reaction delay per meerkat
const ALERT = 3; // the freeze
const DIVE = 9; // edge of the hole → gone
const SINK = 205; // deep enough for the tail tip to clear the mouth
const EDGE = 34; // where the sprint ends, short of the mouth centre
/** The mouth of burrow k: the dark opening the meerkats go into (art.tsx `Burrow`). */
const mouthOf = (k: number): P => [BURROWS[k][0], BURROWS[k][1] - 6];
type Plan = {run0: number; dive0: number; from: P; edge: P; mouth: P; dir: number; burrow: number; lastIn: boolean};
const plans: Plan[][] = FLEES.map((e) => {
  const base = HOME.map((h, i) => {
    const mouth = mouthOf(h.burrow);
    const dir = Math.sign(mouth[0] - h.x) || 1;
    const edge: P = [mouth[0] - dir * EDGE, mouth[1]];
    const run0 = e.at + REACT[i] + ALERT;
    const arrive = run0 + Math.max(5, Math.round(Math.abs(edge[0] - h.x) / 16));
    return {i, run0, arrive, from: [h.x, h.y] as P, edge, mouth, dir, burrow: h.burrow};
  });
  const out: Plan[] = [];
  for (const k of [0, 1]) {
    const q = base.filter((p) => p.burrow === k).sort((a, b) => a.arrive - b.arrive);
    let last = -999;
    q.forEach((p, n) => {
      const dive0 = Math.max(p.arrive, last + 4); // one at a time down each hole
      last = dive0;
      out[p.i] = {run0: p.run0, dive0, from: p.from, edge: p.edge, mouth: p.mouth, dir: p.dir, burrow: p.burrow, lastIn: n === q.length - 1};
    });
  }
  return out;
});
/** Sand puffs at the mouths: one as each meerkat goes in. */
const PUFFS = plans.flatMap((pl) => pl.map((p) => ({at: p.dive0 + 3, p: p.mouth, dir: p.dir})));

/** The hook's cut-in to the meerkat holding its food ("makanan meerkat"). */
const HOOK_MK = T.makanan0 - 1;
const meerkatAt = (i: number, f: number) => {
  const h = HOME[i];
  let pose: MJ = MPOSE[h.pose];
  let x = h.x;
  let y = h.y;
  let flip = h.flip;
  let sink = 0;
  let step = 0;
  let hole = -1; // while going down (or peeking), clipped to the burrow's mouth
  FLEES.forEach((e, ei) => {
    if (f < e.at || f >= e.back) return;
    const pl = plans[ei][i];
    if (f < pl.run0) {
      // the freeze: stand up and look
      pose = lerpM(MPOSE[h.pose], MPOSE.up, ease.out(clamp01((f - e.at - REACT[i]) / ALERT)));
    } else if (f < pl.dive0) {
      // the sprint: low and bounding
      const t = clamp01((f - pl.run0) / (pl.dive0 - pl.run0));
      flip = pl.dir;
      pose = MPOSE.run;
      x = mix(pl.from[0], pl.edge[0], ease.inOut(t));
      step = (f - pl.run0) * 1.9;
      y = mix(pl.from[1], pl.edge[1], t) - Math.abs(Math.sin(step)) * 9;
    } else {
      // head first down the hole, rump and tail last
      const t = (f - pl.dive0) / DIVE;
      const pitch = ease.out(clamp01(t / 0.4));
      flip = pl.dir;
      hole = pl.burrow;
      pose = lerpM(MPOSE.run, MPOSE.dive, pitch);
      x = mix(pl.edge[0], pl.mouth[0], pitch);
      y = pl.mouth[1];
      step = pitch * 2;
      sink = SINK * ease.in(clamp01((t - 0.12) / 0.88));
      // the peek: head and shoulders back out, watching
      if (e.peek !== undefined && pl.lastIn && f >= e.peek) {
        pose = MPOSE.look;
        flip = -pl.dir;
        sink = SINK - 135 * ease.out(ramp(f, e.peek, e.peek + 6, (v) => v));
      }
    }
  });
  // the scorpion meerkat: upright, holding its catch
  if (i === 0 && (win(f, T.fake, T.lari1 - 2) || win(f, T.question, T.end + 999) || win(f, HOOK_MK, T.cukup))) {
    pose = MPOSE.hold;
    flip = f >= T.question ? -1 : 1;
    if (f >= T.question) {
      pose = lerpM(MPOSE.hold, MPOSE.look, ramp(f, T.elangnya1 - 4, T.elangnya1 + 8));
      pose = lerpM(pose, MPOSE.down, ramp(f, T.ada3 - 6, T.ada3 + 8));
    }
  }
  // the switch: the first call doesn't work, everyone just looks up
  if (win(f, T.mempan - 4, T.ganti0 + 10)) pose = lerpM(MPOSE[h.pose], MPOSE.up, ramp(f, T.mempan - 4, T.mempan + 4));
  // the callback: they stopped running; heads up only when the real shadow comes
  if (win(f, T.callback, T.question)) pose = lerpM(MPOSE[h.pose], MPOSE.look, ramp(f, T.datang1 + 4 + i * 3, T.datang1 + 14 + i * 3));
  // gentle work while home (digging bob)
  const bob = pose === MPOSE.dig ? Math.sin(f * 0.5 + i * 2) * 2 : 0;
  return {p: [x, y + bob] as P, j: pose, flip, sink, step, hole};
};

/** The scorpion: in the meerkat's paws, dropped on the sand, in the drongo's beak. */
const DROP: P = [500, GROUND + 34];
const SWOOP_A = T.drongo2 - 8;
const SWOOP_B = T.drongo2 + 8; // on the scorpion
const SWOOP_C = T.makan1 + 10; // back on the perch
const drongoAt = (f: number): {p: P; wing: number; flip: number; lean: number} => {
  if (win(f, SWOOP_A, SWOOP_C)) {
    const land: P = [DROP[0] + 30, GROUND - 4];
    if (f < SWOOP_B) {
      const t = ease.inOut(clamp01((f - SWOOP_A) / (SWOOP_B - SWOOP_A)));
      const mid: P = [640, 1300];
      const p: P = [(1 - t) ** 2 * PERCH[0] + 2 * (1 - t) * t * mid[0] + t * t * land[0], (1 - t) ** 2 * PERCH[1] + 2 * (1 - t) * t * mid[1] + t * t * land[1]];
      return {p, wing: Math.sin(t * Math.PI) * 1, flip: 1, lean: -20 * Math.sin(t * Math.PI)};
    }
    const hold = T.drongo2 + 16;
    if (f < hold) return {p: land, wing: 0, flip: 1, lean: 0};
    const t = ease.inOut(clamp01((f - hold) / (SWOOP_C - hold)));
    const mid: P = [760, 1250];
    const p: P = [(1 - t) ** 2 * land[0] + 2 * (1 - t) * t * mid[0] + t * t * PERCH[0], (1 - t) ** 2 * land[1] + 2 * (1 - t) * t * mid[1] + t * t * PERCH[1]];
    return {p, wing: Math.sin(t * Math.PI), flip: -1 + 2 * ramp(f, SWOOP_C - 6, SWOOP_C), lean: 0};
  }
  return {p: PERCH, wing: 0, flip: 1, lean: 0};
};

type CallEv = {at: number; kind: CallKind};
const CALLS: CallEv[] = [
  {at: T.teriakan0, kind: 'ring'},
  {at: T.teriak0, kind: 'ring'},
  {at: T.teriak1, kind: 'ring'},
  {at: T.suaranya0 + 2, kind: 'ring'},
  {at: T.ganti0 + 2, kind: 'zig'},
  {at: T.korbannya - 6, kind: 'own'},
  {at: T.sering - 6, kind: 'ring'},
  {at: T.beneran0 + 4, kind: 'ring'},
  {at: T.name + 4, kind: 'ring'},
  {at: T.callback + 8, kind: 'ring'},
  {at: T.ditipu + 2, kind: 'zig'},
  {at: T.question + 6, kind: 'ring'},
  {at: T.suaranya2 - 2, kind: 'ring'},
];
const openAt = (f: number) => Math.max(0, ...CALLS.map((c) => (f >= c.at - 2 && f < c.at + 12 ? 1 - Math.max(0, f - c.at - 4) / 8 : 0)), win(f, T.namanya - 2, T.mirror) ? 1 : 0);

// ---------------------------------------------------------------------------------------------------------------
// Hawks

/** Real hawk passes: from a to b between frames t0 and t1, shadow on the sand. */
const PASSES = [
  {t0: T.elang0 - 10, t1: T.lari0 + 44, a: [1320, 820] as P, b: [-480, 900] as P},
  {t0: T.sering - 12, t1: T.sering + 22, a: [1500, 900] as P, b: [-520, 860] as P},
  {t0: T.beneran0 - 2, t1: T.beneran0 + 32, a: [-520, 880] as P, b: [1500, 940] as P},
  {t0: T.datang1 - 30, t1: T.datang1 + 46, a: [1400, 900] as P, b: [-320, 860] as P},
];
const shadowX = (hx: number) => hx + 180;

// ---------------------------------------------------------------------------------------------------------------
// The mirror's cards (in the line world, off to the right)

const CHART: P = [2500, 1260];
const SECC: P = [4300, 1260];

const ChinaCard = ({f}: {f: number}) => {
  const x0 = CHART[0] - 420;
  const y0 = CHART[1] - 380;
  const w = 840;
  const h = 780;
  const gx0 = x0 + 120;
  const gx1 = x0 + w - 60;
  const yv = (v: number) => mix(y0 + 520, y0 + 220, (v - 3250) / (3620 - 3250));
  const A: P = [gx0 + 90, yv(3568)];
  const B: P = [gx1 - 120, yv(3301)];
  const aIn = ramp(f, T.harga - 2, T.harga + 8);
  const draw = ramp(f, T.turun - 6, T.turun + 12, ease.inOut);
  const head = mixP(A, B, draw);
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
  const pct = ramp(f, T.tujuh - 4, T.persen + 4);
  const stamp = ramp(f, T.ditarik - 2, T.ditarik + 6, ease.out);
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={h} rx={22} fill={K.card} />
      <Txt x={x0 + 44} y={y0 + 70} size={36} weight={700} color={K.ink} anchor="start" halo={false}>Bitcoin di bursa BTC China</Txt>
      <Txt x={x0 + 44} y={y0 + 116} size={28} weight={500} color={K.inkMuted} anchor="start" halo={false} family={fonts.body}>21 Maret 2014, data CoinDesk</Txt>
      {[3300, 3400, 3500, 3600].map((v) => (
        <g key={v}>
          <line x1={gx0} x2={gx1} y1={yv(v)} y2={yv(v)} stroke="#D6CDBB" strokeWidth={2} />
          <Txt x={gx0 - 14} y={yv(v) + 9} size={24} weight={500} color={K.inkMuted} anchor="end" halo={false} family={fonts.mono}>{v.toLocaleString('id-ID')}</Txt>
        </g>
      ))}
      <Txt x={A[0]} y={y0 + 580} size={26} weight={600} color={K.inkMuted} halo={false} family={fonts.body}>sebelum kabar</Txt>
      <Txt x={B[0]} y={y0 + 580} size={26} weight={600} color={K.inkMuted} halo={false} family={fonts.body} opacity={draw}>±30 menit kemudian</Txt>
      <g opacity={aIn}>
        <circle cx={A[0]} cy={A[1]} r={12} fill={K.ink} />
        <Txt x={A[0]} y={A[1] - 30} size={32} weight={700} color={K.ink} halo={false} family={fonts.mono}>3.568 yuan</Txt>
      </g>
      {draw > 0.02 && (
        <g>
          <path d={`M ${A[0] + Math.cos(ang) * 20} ${A[1] + Math.sin(ang) * 20} L ${head[0] - Math.cos(ang) * 16} ${head[1] - Math.sin(ang) * 16}`} stroke={RED} strokeWidth={7} strokeLinecap="round" />
          <path d={`M ${head[0] - Math.cos(ang) * 4} ${head[1] - Math.sin(ang) * 4} l ${Math.cos(ang + 2.6) * 30} ${Math.sin(ang + 2.6) * 30} M ${head[0] - Math.cos(ang) * 4} ${head[1] - Math.sin(ang) * 4} l ${Math.cos(ang - 2.6) * 30} ${Math.sin(ang - 2.6) * 30}`} stroke={RED} strokeWidth={7} strokeLinecap="round" />
        </g>
      )}
      <g opacity={ramp(f, T.turun + 8, T.turun + 16)}>
        <circle cx={B[0]} cy={B[1]} r={12} fill={RED} />
        <Txt x={B[0]} y={B[1] + 48} size={32} weight={700} color={RED} halo={false} family={fonts.mono}>3.301</Txt>
      </g>
      <Txt x={x0 + w - 44} y={y0 + 80} size={64} weight={800} color={RED} anchor="end" halo={false} family={fonts.mono} opacity={pct}>−7,5%</Txt>
      {stamp > 0.01 && (
        <g transform={`translate(${x0 + w / 2} ${y0 + h - 92}) rotate(-5) scale(${mix(1.4, 1, stamp)})`} opacity={stamp}>
          <rect x={-170} y={-60} width={340} height={120} rx={12} fill={K.card} stroke={RED} strokeWidth={7} />
          <Txt x={0} y={4} size={52} weight={800} color={RED} halo={false}>DITARIK</Txt>
          <Txt x={0} y={42} size={24} weight={600} color={RED} halo={false} family={fonts.body}>86 menit kemudian</Txt>
        </g>
      )}
    </g>
  );
};

const SecCard = ({f}: {f: number}) => {
  const x0 = SECC[0] - 420;
  const y0 = SECC[1] - 300;
  const w = 840;
  const h = 600;
  const msg = ramp(f, T.etf - 4, T.disetujui + 6);
  const off = ramp(f, T.resmi - 4, T.secW + 6);
  const stamp = ramp(f, T.dibobol - 2, T.dibobol + 6);
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={h} rx={22} fill={K.card} />
      <Txt x={x0 + 44} y={y0 + 70} size={34} weight={700} color={K.ink} anchor="start" halo={false}>9 Januari 2024</Txt>
      <g opacity={off}>
        <circle cx={x0 + 76} cy={y0 + 160} r={34} fill="#1F2A44" />
        <Txt x={x0 + 76} y={y0 + 170} size={26} weight={800} color="#FFFFFF" halo={false}>SEC</Txt>
        <Txt x={x0 + 128} y={y0 + 152} size={30} weight={700} color={K.ink} anchor="start" halo={false}>Akun resmi SEC di X</Txt>
        <Txt x={x0 + 128} y={y0 + 190} size={24} weight={500} color={K.inkMuted} anchor="start" halo={false} family={fonts.body}>regulator pasar modal AS</Txt>
      </g>
      <g opacity={msg}>
        <Txt x={x0 + 44} y={y0 + 290} size={56} weight={800} color={K.ink} anchor="start" halo={false}>ETF Bitcoin disetujui</Txt>
        <Txt x={x0 + 44} y={y0 + 356} size={32} weight={500} color={K.inkMuted} anchor="start" halo={false} family={fonts.body}>Bitcoin sempat naik lebih dari $1.000</Txt>
      </g>
      <g opacity={stamp}>
        <line x1={x0 + 44} x2={x0 + w - 44} y1={y0 + h - 120} y2={y0 + h - 120} stroke="#CFC6B4" strokeWidth={2} />
        <Txt x={x0 + 44} y={y0 + h - 66} size={34} weight={700} color={K.ink} anchor="start" halo={false}>Persetujuan aslinya: 10 Januari</Txt>
      </g>
      {stamp > 0.01 && (
        <g transform={`translate(${x0 + w - 210} ${y0 + 160}) rotate(-8) scale(${mix(1.4, 1, stamp)})`} opacity={stamp}>
          <rect x={-150} y={-46} width={300} height={92} rx={12} fill="none" stroke={RED} strokeWidth={7} />
          <Txt x={0} y={18} size={52} weight={800} color={RED} halo={false}>DIBOBOL</Txt>
        </g>
      )}
    </g>
  );
};

/** The mirror's alarm: a notification bubble where the drongo sat, calling. */
const Bubble = ({f, p, text, o, warn}: {f: number; p: P; text: string; o: number; warn: boolean}) => {
  if (o <= 0.01) return null;
  const w = Math.max(220, text.length * 26 + 70);
  return (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]})`}>
      <path d={`M ${-w / 2} -70 Q ${-w / 2} -110 ${-w / 2 + 30} -110 L ${w / 2 - 30} -110 Q ${w / 2} -110 ${w / 2} -70 L ${w / 2} -30 Q ${w / 2} 10 ${w / 2 - 30} 10 L 30 10 L 0 44 L -10 10 L ${-w / 2 + 30} 10 Q ${-w / 2} 10 ${-w / 2} -30 Z`} fill={K.night0} stroke={warn ? RED : BLUE} strokeWidth={4} vectorEffect="non-scaling-stroke" />
      <Txt x={0} y={-36} size={44} weight={800} color={warn ? RED : colors.light} halo={false}>{text}</Txt>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Camera

const CLOSE_D: P = [PERCH[0] - 50, PERCH[1] - 44];
const KEYS: CK[] = [
  // the hook (16 Dec 2026: no photo, the drawn world from frame 0): the drongo close, a slow push; a cut down to
  // the meerkat holding its scorpion on "makanan meerkat"; a cut back up to the drongo on "Cukup"
  // (the crown stays below the headline; the drongo stays out of the meerkat shot)
  {f: 0, x: 700, y: 990, z: 1.55},
  {f: HOOK_MK - 1, x: 696, y: 996, z: 1.66},
  {f: HOOK_MK, x: 384, y: 1440, z: 2.05, cut: true},
  {f: T.cukup - 1, x: 404, y: 1434, z: 2.25},
  // the drawn drongo, close; on "teriakan" pull back to the meerkats below
  {f: T.cukup, x: 640, y: 1060, z: 2.4, cut: true},
  {f: T.teriakan0 - 2, x: 632, y: 1068, z: 2.3},
  {f: Math.min(T.teriakan0 + 26, T.guard - 4), x: 520, y: 1270, z: 1.35, e: 'out', mb: 0.3},
  {f: T.guard - 1, x: 516, y: 1276, z: 1.33},
  // the guard: wide, a real hawk, the shadow, everyone dives
  {f: T.guard, x: 450, y: 1250, z: 1.0, cut: true},
  {f: T.elang0 - 4, x: 470, y: 1240, z: 1.04},
  {f: Math.min(T.lari0 + 36, T.fake - 4), x: 450, y: 1250, z: 0.98, e: 'out'},
  {f: T.fake - 1, x: 446, y: 1252, z: 0.98},
  // the fake: the scorpion, then the drongo and the sky, then the empty sand
  {f: T.fake, x: 500, y: 1360, z: 2.2, cut: true},
  {f: T.kalajengking - 3, x: 502, y: 1358, z: 2.24},
  {f: T.kalajengking + 9, x: 520, y: 1330, z: 2.7, e: 'out', mb: 0.4},
  {f: T.teriak1 - 1, x: 522, y: 1328, z: 2.76},
  {f: T.teriak1, x: 640, y: 1000, z: 1.35, cut: true},
  {f: T.padahal0, x: 620, y: 990, z: 1.32},
  {f: T.kosong + 2, x: 612, y: 986, z: 1.3},
  {f: T.steal - 2, x: 600, y: 1460, z: 1.25, e: 'out', mb: 0.3},
  {f: T.steal - 1, x: 600, y: 1462, z: 1.25},
  // the theft
  {f: T.steal, x: 440, y: 1400, z: 1.5, cut: true},
  {f: T.ditinggal + 2, x: 520, y: 1430, z: 2.1, e: 'out'},
  {f: SWOOP_A, x: 540, y: 1420, z: 1.9},
  {f: SWOOP_B, x: 560, y: 1400, z: 1.6, e: 'out', mb: 0.2},
  {f: SWOOP_C + 4, x: 660, y: 1160, z: 1.5, e: 'out', mb: 0.2},
  {f: T.switch - 1, x: 662, y: 1158, z: 1.52},
  // the switch: two-shot, then close on the victim's own call
  {f: T.switch, x: 470, y: 1310, z: 1.3, cut: true},
  {f: T.kadang0 - 1, x: 486, y: 1300, z: 1.36},
  {f: T.kadang0, x: CLOSE_D[0], y: CLOSE_D[1], z: 2.5, cut: true},
  {f: T.twist - 1, x: CLOSE_D[0] - 10, y: CLOSE_D[1], z: 2.62},
  // the twist: wide, hawks with shadows, again and again
  {f: T.twist, x: 500, y: 1160, z: 0.74, cut: true},
  {f: T.lebih - 1, x: 530, y: 1176, z: 0.83},
  // the notebook (off to the left of the desert)
  {f: T.lebih, x: -1400, y: 1240, z: 1.0, cut: true},
  {f: T.name - 1, x: -1392, y: 1226, z: 1.1},
  // into the beak: the name card
  {f: T.name, x: CLOSE_D[0], y: CLOSE_D[1], z: 2.4, cut: true},
  {f: T.namanya - 2, x: CLOSE_D[0] + 6, y: CLOSE_D[1] - 4, z: 2.9},
  {f: T.namanya + 14, x: BEAK_W[0] + 10, y: BEAK_W[1] + 4, z: 18, e: 'in', mb: 0.3},
  // the mirror: the desert again, then it turns to line
  {f: T.mirror, x: 450, y: 1230, z: 0.9, cut: true},
  {f: T.meerkatQ + 18, x: 430, y: 1236, z: 1.05, e: 'out', mb: 0.3},
  {f: T.china, x: 410, y: 1240, z: 1.1},
  {f: T.beredar - 2, x: 408, y: 1241, z: 1.11},
  // the rumour spreads: to the bubble, then down to the crowd on "stop"
  {f: T.beredar + 10, x: 440, y: 1180, z: 1.2, e: 'out', mb: 0.4},
  {f: T.stop - 2, x: 436, y: 1190, z: 1.21},
  {f: T.stop + 10, x: 416, y: 1276, z: 1.24, e: 'out', mb: 0.4},
  {f: T.harga - 8, x: 418, y: 1280, z: 1.27},
  {f: T.harga + 2, x: CHART[0], y: CHART[1], z: 1.0, e: 'out', mb: 1},
  {f: T.sec - 1, x: CHART[0] + 16, y: CHART[1] - 6, z: 1.1},
  {f: T.sec, x: 410, y: 1240, z: 1.1, cut: true},
  {f: T.etf - 14, x: 396, y: 1254, z: 1.24},
  {f: T.etf - 4, x: SECC[0], y: SECC[1], z: 1.0, e: 'out', mb: 1},
  {f: T.resmi - 2, x: SECC[0] - 6, y: SECC[1], z: 1.02},
  {f: T.resmi + 10, x: 4130, y: 1110, z: 1.32, e: 'out', mb: 0.4},
  {f: T.dibobol - 8, x: 4140, y: 1112, z: 1.34},
  {f: T.dibobol + 2, x: SECC[0], y: SECC[1], z: 1.04, mb: 0.4},
  {f: T.callback - 1, x: SECC[0] + 8, y: SECC[1] - 4, z: 1.08},
  // the callback: dusk, they stopped running; a real shadow
  {f: T.callback, x: 470, y: 1300, z: 1.0, cut: true},
  {f: T.padahal1, x: 494, y: 1292, z: 1.09},
  {f: T.datang1 + 12, x: 500, y: 1230, z: 0.86, e: 'out'},
  {f: T.question - 1, x: 500, y: 1232, z: 0.86},
  // the question: the meerkat with its scorpion, the dashed hawk, the sand
  {f: T.question, x: 360, y: 1140, z: 1.0, cut: true},
  {f: T.tanya - 1, x: 363, y: 1141, z: 1.03},
  // "tanya satu hal": close on the one who decides, still holding its food
  {f: T.tanya, x: 440, y: 1440, z: 2.3, cut: true},
  {f: T.ada3 - 1, x: 438, y: 1438, z: 2.4},
  // "ada": wide again, the dashed hawk, the empty sand
  {f: T.ada3, x: 366, y: 1144, z: 1.04, cut: true},
  {f: T.end + 60, x: 374, y: 1150, z: 1.08},
];

// ---------------------------------------------------------------------------------------------------------------
// The world

const lineAt = (f: number) => (win(f, T.mirror, T.callback) ? ramp(f, T.meerkatQ - 2, T.meerkatQ + 16, ease.inOut) : 0);
const duskAt = (f: number) => (f >= T.callback ? 1 : 0);
const NOTE: P = [-1400, 1240];
const BUBBLE: P = [500, 1100];

const Notebook = ({f}: {f: number}) => {
  const t = ramp(f, T.lebih - 2, T.lebih + 10);
  const sl = ramp(f, T.seperlima - 6, T.seperlima + 14, ease.inOut);
  const c: P = [NOTE[0] - 110, NOTE[1] + 50];
  const r = 190;
  const a0 = -Math.PI / 2;
  const a1 = a0 + Math.PI * 2 * 0.22 * sl;
  const big = a1 - a0 > Math.PI ? 1 : 0;
  return (
    <g opacity={t} transform={`translate(0 ${(1 - t) * 40})`}>
      <rect x={NOTE[0] - 400} y={NOTE[1] - 330} width={800} height={720} rx={18} fill={K.card} transform={`rotate(-2 ${NOTE[0]} ${NOTE[1]})`} />
      {Array.from({length: 10}, (_, i) => (
        <line key={i} x1={NOTE[0] - 360} x2={NOTE[0] + 360} y1={NOTE[1] - 240 + i * 62} y2={NOTE[1] - 240 + i * 62} stroke="#D8CFBD" strokeWidth={2} />
      ))}
      <Txt x={NOTE[0]} y={NOTE[1] - 266} size={36} weight={700} color={K.ink} halo={false}>Makanan drongo di Kalahari</Txt>
      <Txt x={NOTE[0]} y={NOTE[1] - 222} size={28} weight={500} color={K.inkMuted} halo={false} family={fonts.body}>rata-rata, studi Flower 2011</Txt>
      <circle cx={c[0]} cy={c[1]} r={r} fill="#C9BEA6" stroke={K.ink} strokeWidth={4} />
      {sl > 0.01 && <path d={`M ${c[0]} ${c[1]} L ${c[0] + Math.cos(a0) * r} ${c[1] + Math.sin(a0) * r} A ${r} ${r} 0 ${big} 1 ${c[0] + Math.cos(a1) * r} ${c[1] + Math.sin(a1) * r} Z`} fill={BLUE} stroke={K.ink} strokeWidth={4} />}
      <g opacity={ramp(f, T.seperlima + 4, T.seperlima + 14)}>
        <Txt x={c[0] + 214} y={c[1] - 120} size={64} weight={800} color={BLUE} anchor="start" halo={false} family={fonts.mono}>22%</Txt>
        <Txt x={c[0] + 214} y={c[1] - 52} size={28} weight={600} color={K.ink} anchor="start" halo={false} family={fonts.body}>dari teriakan</Txt>
        <Txt x={c[0] + 214} y={c[1] - 18} size={28} weight={600} color={K.ink} anchor="start" halo={false} family={fonts.body}>palsu</Txt>
        <Txt x={c[0] + 214} y={c[1] + 150} size={28} weight={600} color={K.inkMuted} anchor="start" halo={false} family={fonts.body}>sisanya cari sendiri</Txt>
      </g>
      {/* on "palsu" a marker circles the number */}
      {(() => {
        const t = ramp(f, T.palsu - 6, T.palsu + 10, ease.inOut);
        if (t <= 0.01) return null;
        const cc: P = [c[0] + 288, c[1] - 142];
        const L = 2 * Math.PI * 80;
        return <ellipse cx={cc[0]} cy={cc[1]} rx={100} ry={54} fill="none" stroke={BLUE} strokeWidth={5} strokeLinecap="round" strokeDasharray={`${L * t} ${L}`} transform={`rotate(-6 ${cc[0]} ${cc[1]})`} />;
      })()}
    </g>
  );
};

const FableWorld = ({f}: {f: number}) => {
  const line = lineAt(f);
  const dusk = duskAt(f);
  const d = drongoAt(f);
  const open = openAt(f);
  const inMirror = win(f, T.mirror, T.callback);
  const people = inMirror ? ramp(f, T.meerkatQ - 2, T.meerkatQ + 16, ease.inOut) : 0;
  // the scorpion's state
  const holdS = win(f, T.fake, T.lari1 - 2) || f >= T.question || win(f, HOOK_MK, T.cukup);
  const onSand = win(f, T.lari1 - 2, SWOOP_B + 6);
  const inBeak = win(f, SWOOP_B + 6, T.switch);
  const dropT = ramp(f, T.lari1 - 2, T.lari1 + 8, ease.in);
  const mk0 = meerkatAt(0, f);
  const paw: P = [mk0.p[0] + 28 * MS, mk0.p[1] - 104 * MS];
  // the dashed (fake) hawk
  const born = ramp(f, T.teriak1 + 2, T.teriak1 + 18, ease.out);
  const fakeO = win(f, T.teriak1 + 2, T.kosong + 4) ? ramp(f, T.teriak1 + 2, T.teriak1 + 8) * (1 - ramp(f, T.langitnya - 4, T.kosong - 2)) : inMirror ? ramp(f, T.beredar - 6, T.beredar + 8) * (1 - ramp(f, T.sec - 6, T.sec)) : f >= T.question ? ramp(f, T.question + 8, T.question + 18) * (1 - ramp(f, T.cuma - 2, T.suaranya2 + 6)) * (win(f, T.tanya, T.ada3) ? 0 : 1) : 0;
  const fakeS = win(f, T.teriak1 + 2, T.kosong + 4) ? mix(0.35, 1.25, born) * (1 + 0.14 * ramp(f, T.langitnya - 4, T.kosong - 2)) : f >= T.question ? 1.25 * (1 + 0.14 * ramp(f, T.cuma - 2, T.suaranya2 + 6)) : 1.25;
  const fakeP: P = f >= T.question ? [180, 1060] : inMirror ? [120, 960] : mixP(beakAt(PERCH, DS), [470, 880], born);
  return (
    <g>
      <Sky id="w" line={line} dusk={dusk} />
      {/* hawks fly in front of the sky, behind the tree */}
      {PASSES.map((h, i) => {
        if (!win(f, h.t0, h.t1)) return null;
        const t = (f - h.t0) / (h.t1 - h.t0);
        const p = mixP(h.a, h.b, t);
        const flip = h.b[0] < h.a[0] ? -1 : 1;
        const o = i === 3 ? ramp(f, T.datang1 - 4, T.datang1 + 6) : 1;
        return <Hawk key={i} p={p} s={1.25} flip={flip} flap={f * 0.3 + i} o={o} />;
      })}
      <Hawk p={fakeP} s={fakeS} flip={-1} dashed o={fakeO} flap={1.2} />
      <Dunes line={line} dusk={dusk} />
      {/* the hawk shadows on the sand */}
      {PASSES.map((h, i) => {
        if (!win(f, h.t0, h.t1)) return null;
        const t = (f - h.t0) / (h.t1 - h.t0);
        const p = mixP(h.a, h.b, t);
        return <HawkShadow key={i} x={shadowX(p[0])} s={1.25} flip={h.b[0] < h.a[0] ? -1 : 1} />;
      })}
      {BURROWS.map((b, i) => <Burrow key={i} p={b} line={line} />)}
      <Tree line={line} />
      {/* meerkats (clipped at the sand so they can go down their burrows) */}
      <defs>
        <clipPath id="above">
          <rect x={-3000} y={-3000} width={9000} height={3000 + GROUND + 18} />
        </clipPath>
      </defs>
      <defs>
        {/* above the ground at the hole, plus the opening itself: a meerkat going down shows only through the mouth */}
        {[0, 1].map((k) => {
          const m = mouthOf(k);
          return (
            <clipPath key={k} id={`hole${k}`}>
              <rect x={-3000} y={-3000} width={9000} height={3000 + m[1]} />
              <ellipse cx={m[0]} cy={m[1]} rx={MOUTH_RX - 2} ry={MOUTH_RY - 2} />
            </clipPath>
          );
        })}
      </defs>
      <g clipPath="url(#above)" opacity={1 - people}>
        {HOME.map((_, i) => {
          const m = meerkatAt(i, f);
          const holding = i === 0 && holdS ? <Scorpion p={[m.j.fore[0] + 6, m.j.fore[1] - 4]} s={0.95} rot={-30} /> : undefined;
          const mk = <Meerkat key={i} p={m.p} j={m.j} s={MS} flip={m.flip} sink={m.sink} step={m.step} line={line} holding={holding} />;
          return m.hole >= 0 ? (
            <g key={i} clipPath={`url(#hole${m.hole})`}>
              {mk}
            </g>
          ) : (
            mk
          );
        })}
      </g>
      {/* inside the hole: what goes below the rim is in shadow, under the hole's front lip */}
      {[0, 1].map((k) => {
        const m = mouthOf(k);
        const d = `M ${m[0] - MOUTH_RX + 1} ${m[1]} A ${MOUTH_RX - 1} ${MOUTH_RY - 1} 0 0 0 ${m[0] + MOUTH_RX - 1} ${m[1]}`;
        return (
          <g key={k} opacity={1 - people}>
            <path d={`${d} Z`} fill={K.burrow} opacity={0.6 * (1 - line)} />
            <path d={d} fill="none" stroke={K.mound} strokeWidth={5} strokeLinecap="round" opacity={1 - line} />
          </g>
        );
      })}
      {PUFFS.map((q, i) => (
        <SandPuff key={i} p={q.p} age={f - q.at} dir={q.dir} line={line} />
      ))}
      {/* the people of the mirror, where the meerkats were */}
      {people > 0.01 &&
        HOME.map((h, i) => {
          const fall = ramp(f, T.stop + i * 2, T.stop + 16 + i * 2, ease.in);
          const back = ramp(f, T.sec, T.sec + 1);
          const coinO = 1 - (win(f, T.stop, T.sec) ? fall : 0) * (1 - back);
          const lean = win(f, T.stop, T.sec) ? -8 * fall : win(f, T.buruan, T.callback) ? 10 * ramp(f, T.buruan, T.buruan + 8) : 0;
          return (
            <g key={i}>
              <Person p={[h.x, GROUND + 6]} s={0.95 * mix(0.85, 1, people)} o={people} coin={coinO} lean={lean} />
              {win(f, T.stop, T.sec) && <Coin p={[h.x + 66, mix(GROUND - 84, GROUND - 10, fall)]} s={0.8} rot={fall * 140} o={fall} />}
              {f >= T.buruan + 4 && <Coin p={[h.x + 66, GROUND - 150 + 20 * (1 - ramp(f, T.buruan + 4 + i * 3, T.buruan + 14 + i * 3, ease.out))]} s={0.8 * ramp(f, T.buruan + 4 + i * 3, T.buruan + 12 + i * 3, ease.out)} o={ramp(f, T.buruan + 4 + i * 3, T.buruan + 8 + i * 3)} />}
            </g>
          );
        })}
      {/* the scorpion on the sand, and in the beak */}
      {onSand && <Scorpion p={mixP(paw, DROP, dropT)} s={mix(0.95, 1.25, dropT)} rot={mix(-30, 8, dropT)} />}
      {/* the drongo (in the mirror it becomes the bubble) */}
      <Drongo p={d.p} s={DS} flip={d.flip} open={open} wing={d.wing} lean={d.lean} o={1 - people} line={line} prey={inBeak ? <Scorpion p={[0, 0]} s={0.6} rot={20} /> : undefined} />
      {CALLS.map((c, i) => (win(f, c.at, c.at + 50) && !inMirror ? <Call key={i} at={beakAt(d.p, DS, d.flip)} f={f} t0={c.at} dir={Math.PI * 0.82} kind={c.kind} s={c.kind === 'own' ? 0.9 : 1} /> : null))}
      {inMirror && (
        <>
          <Bubble f={f} p={BUBBLE} text={f >= T.buruan ? 'BURUAN!' : f >= T.ganti1 ? 'BAHAYA!' : f >= T.beredar - 2 ? 'China stop Bitcoin!' : '!'} o={people} warn={f < T.buruan} />
          {[T.beredar, T.stop, T.ganti1, T.buruan].map((at, i) => (win(f, at, at + 50) ? <Call key={i} at={[BUBBLE[0], BUBBLE[1] + 30]} f={f} t0={at} dir={Math.PI / 2} spread={1.1} kind={i === 2 ? 'zig' : 'ring'} /> : null))}
        </>
      )}
      <Notebook f={f} />
      <ChinaCard f={f} />
      <SecCard f={f} />
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Overlays

const NameCard = ({f}: {f: number}) => {
  const tin = ramp(f, T.fud - 6, T.fud + 8);
  const o = tin * (1 - ramp(f, T.mirror - 2, T.mirror + 4));
  if (o <= 0.01) return null;
  const w1 = ramp(f, T.fear - 3, T.fear + 6);
  const w2 = ramp(f, T.uncertainty - 3, T.uncertainty + 6);
  const w3 = ramp(f, T.doubt - 3, T.doubt + 6);
  const def = ramp(f, T.takut - 4, T.takut + 8);
  const word = (t: number, s: string) => <span style={{opacity: t, display: 'inline-block', transform: `translateY(${(1 - t) * 12}px)`, margin: '0 14px'}}>{s}</span>;
  const rings = [T.fud - 2, T.fear, T.doubt, T.takut, T.lepas].flatMap((t0) => [0, 6].map((d) => t0 + d));
  return (
    <AbsoluteFill style={{opacity: o, backgroundColor: K.night0}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {rings.map((t0, i) => {
          const age = f - t0;
          if (age < 0 || age > 40) return null;
          const r = 500 + age * 11;
          return <circle key={i} cx={540} cy={950} r={r} fill="none" stroke={BLUE} strokeWidth={5} opacity={0.55 * (1 - age / 40)} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 90, right: 90, top: 760, textAlign: 'center'}}>
        <div style={{fontFamily: fonts.heading, fontWeight: 800, fontSize: 200, color: colors.text, letterSpacing: '0.14em', lineHeight: 1, transform: `scale(${mix(1.08, 1, tin)})`, filter: tin < 1 ? `blur(${(1 - tin) * 10}px)` : undefined}}>FUD</div>
        <div style={{marginTop: 30, fontFamily: fonts.heading, fontWeight: 600, fontSize: 44, color: colors.light}}>
          {word(w1, 'Fear')}
          {word(w2, 'Uncertainty')}
          {word(w3, 'Doubt')}
        </div>
        <div style={{marginTop: 44, fontFamily: fonts.body, fontWeight: 500, fontSize: 46, lineHeight: 1.3, color: colors.muted, opacity: def, transform: `translateY(${(1 - def) * 14}px)`}}>
          bikin <span style={{color: f >= T.takut ? colors.text : colors.muted}}>takut</span>, biar lo
          <br />
          <span style={{color: f >= T.lepas ? BLUE : colors.muted, fontWeight: f >= T.lepas ? 700 : 500}}>lepas</span> barang lo
        </div>
      </div>
    </AbsoluteFill>
  );
};

const shadow = '0 4px 18px rgba(0,0,0,0.75)';
const Head = ({f, a, b, top = 470, children}: {f: number; a: number; b: number; top?: number; children: ReactNode}) => {
  const t = ramp(f, a, a + 10);
  const o = t * (1 - ramp(f, b - 6, b, ease.in));
  if (o <= 0.01) return null;
  return <div style={{position: 'absolute', left: 90, right: 90, top, textAlign: 'center', opacity: o, transform: `translateY(${(1 - t) * 34}px)`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined}}>{children}</div>;
};
const Later = ({f, at, children}: {f: number; at: number; children: ReactNode}) => {
  const t = ramp(f, at, at + 10);
  return <div style={{opacity: t, transform: `translateY(${(1 - t) * 20}px)`, filter: t < 1 ? `blur(${(1 - t) * 6}px)` : undefined}}>{children}</div>;
};
const hookType = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 800, fontSize: 86, color, lineHeight: 1.04, letterSpacing: '-0.01em', textShadow: shadow}) as const;
const lineType = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 700, fontSize: 62, color, lineHeight: 1.1, letterSpacing: '-0.01em', textShadow: shadow}) as const;

// ---------------------------------------------------------------------------------------------------------------

export const Film = () => {
  const f = useCurrentFrame();
  const darkIn = ramp(f, T.namanya + 4, T.namanya + 14, ease.in) * (1 - ramp(f, T.mirror, T.mirror + 10));
  const worldOn = !win(f, T.namanya + 14, T.mirror);
  const shake = hit(f, T.lari0, 10) * 3 + hit(f, T.ditinggal, 8) * 2 + hit(f, T.dibobol, 10) * 3 + hit(f, T.ditarik, 10) * 3;

  return (
    <AbsoluteFill style={{backgroundColor: K.night0}}>
      {worldOn && (
        <World keys={KEYS} f={f} shake={shake} id="kalahari">
          <FableWorld f={f} />
        </World>
      )}
      <AbsoluteFill style={{backgroundColor: '#000', opacity: darkIn}} />
      <NameCard f={f} />

      <Head f={f} a={-8} b={T.cukup}>
        <div style={hookType()}>JUAL GARA-GARA</div>
        <div style={hookType(BLUE)}>KABAR SERAM?</div>
      </Head>
      <Head f={f} a={Math.max(T.bohongnya - 2, T.twist + 1)} b={T.lebih}>
        <div style={lineType()}>Bohongnya laku,</div>
        <Later f={f} at={T.sering - 2}>
          <div style={lineType(BLUE)}>karena sering jujur.</div>
        </Later>
      </Head>
      <Head f={f} a={T.question + 2} b={T.end + 200}>
        <div style={lineType()}>Elangnya beneran ada,</div>
        <Later f={f} at={T.cuma - 2}>
          <div style={lineType(BLUE)}>atau cuma suaranya?</div>
        </Later>
      </Head>
    </AbsoluteFill>
  );
};

export {FableWorld, KEYS};
