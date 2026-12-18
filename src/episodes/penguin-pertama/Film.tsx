/**
 * penguin-pertama: Project Analogy Storytelling #5. Opens on the motion graphics (17 Dec 2026 rule): the drawn crowd
 * of Adélie penguins at the ice edge from frame 0, under the crypto headline.
 *
 * Shots: the crowd at the edge, nobody goes first → tilt under the ice: the seal → back up, the wait; one slips, one
 * is pushed in → under water, the first one swims away safe (blue wake) → everyone jumps → the rule. Mirror: the same
 * edge turns to line, the penguins to people, the front one is "LO", a coin "5 menit" bobs in the water → whip to the
 * board: 7 million tokens, fewer than 100,000 kept $1,000 of liquidity → the re-hook dives under the line water → the
 * decoy: the "safe swimmer" is fed coins by the seal (the coin's maker), buys first, sells to LO → the name: EXIT
 * LIQUIDITY, LO goes in, the decoy climbs out → the question back in the fable at dusk, the water dark.
 *
 * Seams (4 kinds): tilt (surface ↔ under the ice), hard cuts on sentences, morph in place (fable → line world), whip
 * (→ the board and back), plus a dive through the waterline for the re-hook.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../theme/colors';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {clamp01, Coin, EDGE_X, ICE_Y, K, lerpColor, LINE, mix, mixP, type P, Penguin, Person, Seal, Sea, Shelf, Sky, Splash, Txt, WATER_Y, Wake} from './art';
import {type CK, World} from './cam';
import {T} from './timeline';

const clampX = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, b: number, e = ease.out) => (b <= a ? (f >= a ? 1 : 0) : interpolate(f, [a, b], [0, 1], {...clampX, easing: e}));
const win = (f: number, a: number, b: number) => f >= a && f < b;
const hit = (f: number, at: number, d: number) => (f >= at && f < at + d ? 1 - (f - at) / d : 0);
const shadow = '0 2px 14px rgba(5,11,24,0.55)';

// ---------------------------------------------------------------------------------------------------------------
// The crowd at the edge. Index 0 is the front one (it slips and is pushed); index 1 pushes it.

type Home = {x: number; s: number; flip: number; phase: number};
const CROWD: Home[] = [
  {x: EDGE_X - 44, s: 1.0, flip: 1, phase: 0},
  {x: EDGE_X - 120, s: 1.04, flip: 1, phase: 1.7},
  {x: EDGE_X - 190, s: 0.96, flip: 1, phase: 3.1},
  {x: EDGE_X - 250, s: 1.06, flip: -1, phase: 0.6},
  {x: EDGE_X - 320, s: 0.98, flip: 1, phase: 2.3},
  {x: EDGE_X - 380, s: 1.02, flip: 1, phase: 4.2},
  {x: EDGE_X - 450, s: 0.94, flip: -1, phase: 1.1},
  {x: EDGE_X - 510, s: 1.0, flip: 1, phase: 5.0},
  {x: EDGE_X - 580, s: 0.97, flip: 1, phase: 2.8},
];

/** The fall of the first one: slips on "kepeleset", is shoved on "kedorong", drops into the water. */
const PUSH = T.kedorong + 2;
const FALL_IN = PUSH + 12;
/** The swim: under water from the edge to the open sea, surfacing on "selamat". */
const SWIM_A = FALL_IN + 4;
const SWIM_B = T.selamat0 + 4;
const SWIM_FROM: P = [EDGE_X + 60, WATER_Y + 160];
const SWIM_TO: P = [1500, WATER_Y + 10];
/** Everyone follows: one hop every few frames from "lompat". */
const JUMP0 = T.lompat0 - 18;
const JUMP_GAP = 5;
/** Where the ones at the back dive from (they hop up to here first). */
const DIVE_X = EDGE_X - 40;
/** Where jumper i lands (spread a little along the edge). */
const LAND = (i: number) => EDGE_X + 110 - ((i * 47) % 90);

/** Pose of crowd member i at frame f (the fable crowd: hook, edge, safe, and again for the mirror and the question). */
const crowdAt = (i: number, f: number) => {
  const h = CROWD[i];
  let x = h.x;
  let y = ICE_Y;
  let tilt = 0;
  let flap = 0;
  let swim = 0;
  let look = 0;
  let o = 1;
  let flip = h.flip;
  let sc = 1;
  // the nervous shuffle: leaning out to look at the water, stepping back
  const peek = Math.max(0, Math.sin(f * 0.07 + h.phase)) ** 3;
  tilt = 10 * peek * flip;
  x += 8 * peek * flip;
  flap = 0.3 * Math.max(0, Math.sin(f * 0.11 + h.phase * 2));
  // the hook: the front ones lean out on "duluan" and back off
  if (i < 3) tilt += 16 * hit(f, T.duluan - 4 + i * 3, 22);
  if (i < 2) {
    const h0 = clamp01((f - 8 - i * 5) / 14);
    y -= 34 * Math.sin(h0 * Math.PI);
    x -= 18 * h0 * (1 - clamp01((f - 40) / 20));
  }
  if (f >= T.edge && f < T.safe) {
    if (i === 0) {
      // slip, then the shove, then the drop into the water
      const slip = Math.sin(clamp01((f - T.kepeleset) / 12) * Math.PI) * (f < PUSH ? 1 : 0);
      tilt += 18 * slip;
      if (f >= PUSH) {
        const t = clamp01((f - PUSH) / (FALL_IN - PUSH));
        x = mix(h.x, EDGE_X + 50, t);
        y = ICE_Y + (WATER_Y + 40 - ICE_Y) * t * t;
        tilt = 30 + 80 * t;
        flap = 1;
        o = f < FALL_IN + 3 ? 1 : 0;
      }
    }
    if (i === 1) x += 28 * ramp(f, PUSH - 5, PUSH, ease.in) * (1 - ramp(f, PUSH + 6, PUSH + 16));
    if (i === 1) tilt += 14 * hit(f, PUSH - 2, 14);
    // everyone else watches the water once it's in
    if (f >= FALL_IN && i > 0) look = -0.4;
  }
  // everyone jumps, front first
  if (f >= T.safe && f < T.mirror) {
    if (i === 0) o = 0;
    const j0 = JUMP0 + (i - 1) * JUMP_GAP;
    // the ones further back hop up to the edge first (standing, quick waddle-hops), then dive from it
    const start = Math.max(h.x, DIVE_X);
    if (i > 0 && f >= JUMP0 - 4 && f < j0 && start > h.x) {
      const run = ease.inOut(clamp01((f - (JUMP0 - 4)) / Math.max(1, j0 - (JUMP0 - 4))));
      x = mix(h.x, start, run);
      y = ICE_Y - 16 * Math.abs(Math.sin((f - JUMP0) * 0.45 + i));
      flip = 1;
      tilt = 10;
      flap = 0.6 + 0.4 * Math.sin(f * 0.9 + i);
    }
    if (i > 0 && f >= j0) {
      const t = clamp01((f - j0) / 14);
      x = mix(start, LAND(i), t);
      y = ICE_Y - 60 * Math.sin(t * Math.PI) + (WATER_Y + 40 - ICE_Y) * t * t;
      flip = 1;
      flap = 1;
      if (t < 0.22) {
        // the crouch and spring: still standing, leaning into the jump
        tilt = 40 * (t / 0.22);
      } else {
        // in the air: a torpedo following its own arc (swim pose: p is the body centre, tilt the heading)
        const dx = LAND(i) - start;
        const dy = -60 * Math.PI * Math.cos(t * Math.PI) + 2 * (WATER_Y + 40 - ICE_Y) * t;
        tilt = (Math.atan2(dy, dx) * 180) / Math.PI;
        y -= 46;
        swim = 1;
        flap = 0;
      }
      if (t >= 1) {
        // in: porpoise out to sea, a head and back on the surface
        const g = f - j0 - 14;
        // a loose school: one lane at the surface, two under it
        const lane = i % 3;
        const dive = clamp01(g / 16);
        // body centres: lane 0 just under the surface, lanes 1–2 deeper; nose down while diving, then level with a small pitch
        x = LAND(i) + g * (2.2 + 0.6 * lane) + 24 * Math.sin(g * 0.05 + i);
        y = WATER_Y + 40 - 30 * dive + dive * (lane * 95 + 10 * Math.sin(g * 0.12 + i));
        sc = 0.78;
        tilt = 38 * (1 - dive) + (lane > 0 ? 16 * (1 - clamp01((g - 16) / 20)) : 0) + 6 * Math.sin(g * 0.12 + i);
        swim = 1;
        flap = Math.sin(g * 0.5);
      }
    }
  }
  return {p: [x, y] as P, tilt, flap, swim, look, o, flip, sc};
};

// ---------------------------------------------------------------------------------------------------------------
// The mirror's actors (line world, same edge): LO at the front, the decoy swimmer, the seal (the coin's maker)

const LO_HOME: P = [EDGE_X - 44, ICE_Y];
const DECOY_SURF: P = [1080, WATER_Y + 10];
const SEAL_UNDER: P = [1060, WATER_Y + 330];
const SEAL_NOSE: P = [SEAL_UNDER[0] - 130, SEAL_UNDER[1] + 40];
const LO_JUMP = T.lo2 + 4; // LO goes in on "jual ke lo"

// ---------------------------------------------------------------------------------------------------------------
// The data board (line world, off to the right in the sky): 700 dots, 1 dot = 10.000 tokens

const BOARD: P = [2700, 860];
const COLS = 20;
const ROWS = 35;
const DOT = 22;
const KEEP = new Set([3, 57, 118, 190, 251, 333, 402, 471, 560, 644]); // the <100,000 that kept $1,000 of liquidity (≤ 10 dots)

// ---------------------------------------------------------------------------------------------------------------
// Camera

const KEYS: CK[] = [
  // hook: the crowd at the edge, a slow push
  {f: 0, x: 520, y: 980, z: 1.5},
  {f: T.penakut - 1, x: 528, y: 985, z: 1.56},
  {f: T.penakut, x: 470, y: 1040, z: 2.05, cut: true},
  {f: T.strategi - 1, x: 478, y: 1044, z: 2.12},
  {f: T.strategi, x: 540, y: 990, z: 1.55, cut: true},
  {f: T.strategi + 20, x: 548, y: 995, z: 1.6},
  // edge: tilt down under the ice, the seal
  {f: T.bawah - 1, x: 556, y: 1005, z: 1.64},
  {f: T.bawah, x: 760, y: 1540, z: 0.95, cut: true},
  {f: T.anjing - 1, x: 762, y: 1548, z: 0.93},
  {f: T.anjing, x: 1000, y: 1820, z: 1.3, cut: true},
  {f: T.anjing + 30, x: 880, y: 1600, z: 0.95},
  {f: T.pinggir - 8, x: 740, y: 1550, z: 0.93},
  // back up: the wait, the slip, the push
  {f: T.pinggir - 7, x: 470, y: 1020, z: 1.85, cut: true},
  {f: T.nunggu0 - 1, x: 480, y: 1024, z: 1.9},
  {f: T.nunggu0, x: 430, y: 1050, z: 2.25, cut: true},
  {f: T.kepeleset, x: 470, y: 1050, z: 2.15, e: 'out'},
  {f: PUSH + 10, x: 600, y: 1110, z: 1.7, e: 'out', mb: 0.5},
  // the swim under water, surfacing far out
  {f: SWIM_A, x: 820, y: 1420, z: 1.25, cut: true},
  {f: T.berenang0 - 1, x: 1000, y: 1360, z: 1.18},
  {f: T.berenang0, x: 1180, y: 1300, z: 1.45, cut: true},
  {f: SWIM_B, x: 1300, y: 1260, z: 1.35},
  // everyone jumps
  {f: JUMP0 - 1, x: 1240, y: 1290, z: 1.1},
  {f: JUMP0, x: 560, y: 1060, z: 1.45, cut: true},
  {f: T.biarin, x: 680, y: 1080, z: 1.36},
  {f: T.ngetes - 1, x: 720, y: 1082, z: 1.35},
  {f: T.ngetes, x: 860, y: 1150, z: 1.6, cut: true},
  {f: T.mirror - 1, x: 900, y: 1160, z: 1.62},
  // mirror: the same edge, closer, turning to line
  {f: T.mirror, x: 600, y: 1080, z: 1.5, cut: true},
  {f: T.lo0 - 1, x: 615, y: 1090, z: 1.55},
  {f: T.lo0, x: 560, y: 1060, z: 2.0, cut: true},
  {f: T.koin0 - 1, x: 570, y: 1064, z: 2.04},
  {f: T.koin0, x: 760, y: 1130, z: 1.8, cut: true},
  {f: T.data - 6, x: 780, y: 1140, z: 1.86},
  // whip to the board
  {f: T.data + 2, x: BOARD[0], y: BOARD[1] + 200, z: 0.86, mb: 0.9},
  {f: T.kurang - 1, x: BOARD[0], y: BOARD[1] + 200, z: 0.9},
  {f: T.kurang, x: BOARD[0], y: 1083, z: 1.1, cut: true},
  {f: T.likuiditasnya - 1, x: BOARD[0], y: 1083, z: 1.12},
  {f: T.likuiditasnya, x: BOARD[0], y: BOARD[1] + 200, z: 0.9, cut: true},
  {f: T.rehook - 2, x: BOARD[0], y: BOARD[1] + 205, z: 0.92},
  // re-hook: whip back and dive through the waterline
  {f: T.rehook + 6, x: 900, y: 1150, z: 1.2, mb: 0.9},
  {f: T.liciknya - 1, x: 910, y: 1160, z: 1.24},
  {f: T.liciknya, x: 1040, y: 1200, z: 1.6, cut: true},
  {f: T.decoy - 2, x: 980, y: 1440, z: 1.05, e: 'in', mb: 0.6},
  // decoy: the swimmer from above, then down to who is feeding it
  {f: T.decoy, x: 900, y: 1130, z: 1.3, cut: true},
  {f: T.berenang1 - 1, x: 905, y: 1135, z: 1.28},
  {f: T.berenang1, x: 1060, y: 1150, z: 1.75, cut: true},
  {f: T.koin1 - 1, x: 1070, y: 1150, z: 1.78},
  {f: T.koin1, x: 900, y: 1130, z: 1.3, cut: true},
  {f: T.dibiayai - 5, x: 920, y: 1140, z: 1.36},
  {f: T.dibiayai - 4, x: 960, y: 1250, z: 1.0, cut: true},
  {f: T.beli1 - 1, x: 940, y: 1270, z: 0.96},
  {f: T.beli1, x: 1060, y: 1080, z: 1.55, cut: true},
  {f: T.jual - 4, x: 1050, y: 1090, z: 1.58},
  {f: T.lo2 + 10, x: 860, y: 1230, z: 1.02, mb: 0.5},
  // name: wider, LO under, the decoy out
  {f: T.name, x: 860, y: 1300, z: 0.92, cut: true},
  {f: T.keluar + 10, x: 880, y: 1300, z: 0.98},
  // the question: back in the fable at dusk
  {f: T.question, x: 600, y: 1080, z: 1.25, cut: true},
  {f: T.tanya - 1, x: 610, y: 1088, z: 1.29},
  {f: T.tanya, x: 560, y: 1095, z: 1.45, cut: true},
  {f: T.penguin3 - 1, x: 565, y: 1097, z: 1.48},
  {f: T.penguin3, x: 520, y: 1100, z: 1.6, cut: true},
  {f: T.berenang2 - 1, x: 530, y: 1100, z: 1.64},
  {f: T.berenang2, x: 860, y: 1150, z: 1.6, cut: true},
  {f: T.nunggu1 + 2, x: 800, y: 1300, z: 1.15, e: 'out', mb: 0.4},
  {f: T.end + 60, x: 810, y: 1300, z: 1.2},
];

// ---------------------------------------------------------------------------------------------------------------

const lineAt = (f: number) => (win(f, T.mirror, T.question) ? ramp(f, T.crypto + 2, T.crypto + 18, ease.inOut) : 0);

export const IceWorld = ({f}: {f: number}) => {
  const line = lineAt(f);
  const inMirror = win(f, T.mirror, T.question);
  const dusk = f >= T.question ? 1 : 0;
  const murk = f >= T.question ? 1 : 0;
  const people = inMirror ? line : 0;
  const swimT = ramp(f, SWIM_A, SWIM_B, ease.inOut);

  // the seal under the ice: glides in on "anjing laut"; gone (out of shot) once the first one swims away
  const sealFable = win(f, T.bawah - 10, T.pinggir) ? (f < T.anjing - 2 ? null : mixP([1600, WATER_Y + 380], [520, WATER_Y + 350], 0.45 * ramp(f, T.anjing - 2, T.anjing + 10, ease.out) + 0.55 * ramp(f, T.anjing + 10, T.pinggir, (v) => v))) : null;

  // mirror actors
  const decoyIn = inMirror ? ramp(f, T.rehook + 4, T.rehook + 14) : 0;
  const decoyOut = ramp(f, T.nyebur1 + 6, T.keluar + 6, ease.inOut); // climbs out onto the ice
  const decoyP: P = decoyOut > 0 ? [mix(DECOY_SURF[0], EDGE_X - 260, decoyOut), mix(DECOY_SURF[1], ICE_Y, Math.min(1, decoyOut * 1.6))] : [DECOY_SURF[0] + Math.sin(f * 0.08) * 10, DECOY_SURF[1]];
  const fed = ramp(f, T.dibiayai, T.pembuatnya + 10);
  const sealM = inMirror ? ramp(f, T.dibiayai - 8, T.dibiayai + 6) : 0;
  const sealHint = inMirror ? ramp(f, T.rehook + 14, T.decoy - 8) * (1 - ramp(f, T.decoy, T.decoy + 4)) : 0;
  const loIn = clamp01((f - LO_JUMP) / 14);
  const loP: P = f < LO_JUMP ? LO_HOME : [mix(LO_HOME[0], EDGE_X + 120, loIn), loIn < 1 ? ICE_Y - 50 * Math.sin(loIn * Math.PI) + (WATER_Y + 60 - ICE_Y) * loIn * loIn : mix(WATER_Y + 60, WATER_Y + 220, ramp(f, LO_JUMP + 14, T.keluar))];
  const tokenT = ramp(f, T.jual - 2, T.jual + 10, ease.inOut);

  return (
    <g>
      <Sky id="w" line={line} dusk={dusk} />
      <Sea id="w" line={line} murk={murk} f={f} />
      {/* the seal under the ice (fable) */}
      {sealFable && <Seal p={sealFable} s={0.9} flip={-1} bend={Math.sin(f * 0.12) * 0.6} />}
      <Shelf line={line} />

      {/* the first swimmer: under water, then out on the surface, porpoising */}
      {win(f, SWIM_A, T.mirror) && (
        <g>
          <Wake from={SWIM_FROM} to={mixP(SWIM_FROM, SWIM_TO, swimT)} f={f} o={ramp(f, SWIM_A + 6, SWIM_A + 16)} />
          {f < SWIM_B + 2 && <Penguin p={mixP(SWIM_FROM, SWIM_TO, swimT)} s={1.0} swim={1} tilt={-6 - 10 * Math.sin(swimT * Math.PI)} flap={Math.sin(f * 0.6)} />}
          {f >= SWIM_B + 2 && (() => {
            // porpoising: arcs out of the water and back in, the body following its path
            const g = f - SWIM_B - 2;
            const ph = g * 0.11;
            const y = WATER_Y + 14 - 46 * Math.abs(Math.sin(ph));
            const dy = -46 * 0.11 * Math.cos(ph) * Math.sign(Math.sin(ph) || 1);
            return <Penguin p={[SWIM_TO[0] + g * 8, y]} s={1.0} swim={1} tilt={(Math.atan2(dy, 8) * 180) / Math.PI} flap={Math.sin(f * 0.6)} />;
          })()}
        </g>
      )}

      {/* the crowd (fable) / the people (mirror) */}
      {CROWD.map((h, i) => {
        const c = crowdAt(i, f);
        const isLo = inMirror && i === 0;
        if (isLo) return null;
        return (
          <g key={i}>
            <Penguin p={c.p} s={1.15 * h.s * c.sc} flip={c.flip} tilt={c.tilt} flap={c.flap} swim={c.swim} look={c.look} o={c.o * (1 - people)} line={line} />
            {people > 0.01 && <Person p={[h.x, ICE_Y + 4]} s={0.72 * h.s} o={people} lean={f >= LO_JUMP && f < T.question ? -6 * ramp(f, LO_JUMP, LO_JUMP + 10) : 0} />}
          </g>
        );
      })}
      {/* the question: one swimmer out front, and on "nunggu" the outline of what might be under it */}
      {f >= T.question && (
        <g>
          <Penguin p={[860 + Math.sin(f * 0.05) * 24, WATER_Y + 10]} s={1.0} swim={1} tilt={-4 + 3 * Math.sin(f * 0.07)} flap={Math.sin(f * 0.3)} />
          <Seal p={[1000, WATER_Y + 260]} s={0.85} flip={1} dashed o={ramp(f, T.nunggu1 - 4, T.nunggu1 + 10) * (1 - ramp(f, T.nyebur2 + 16, T.nyebur2 + 40))} />
        </g>
      )}
      {/* splashes */}
      <Splash x={EDGE_X + 50} age={f - FALL_IN} />
      {CROWD.map((_, i) => (i > 0 ? <Splash key={i} x={LAND(i)} age={f - (JUMP0 + (i - 1) * JUMP_GAP + 14)} s={0.8} /> : null))}

      {/* ----- the mirror ----- */}
      {inMirror && (
        <g opacity={people}>
          {/* LO: the front one */}
          <Person p={loP} s={0.72} o={1} lean={f >= LO_JUMP ? 40 * loIn : 0} line={f >= LO_JUMP + 14 ? lerpColor(LINE, K.red, ramp(f, LO_JUMP + 14, LO_JUMP + 30)) : LINE} />
          <Txt x={loP[0]} y={loP[1] - 150} size={34} weight={800} color={colors.electric} opacity={ramp(f, T.lo0 - 2, T.lo0 + 6)}>
            LO
          </Txt>
          {/* the new coin bobbing in the water: 5 minutes old */}
          <g opacity={ramp(f, T.koin0 - 2, T.koin0 + 8) * (1 - ramp(f, T.data - 4, T.data))}>
            <Coin p={[EDGE_X + 170, WATER_Y - 18 + Math.sin(f * 0.1) * 6]} s={1.5} />
            <Txt x={EDGE_X + 170} y={WATER_Y - 74} size={30} weight={700} color={LINE} opacity={ramp(f, T.lima - 2, T.lima + 6)}>
              baru 5 menit
            </Txt>
          </g>
        </g>
      )}

      {/* the re-hook: under the line water, something waits below the swimmer */}
      {sealHint > 0.01 && <Seal p={SEAL_NOSE} s={0.8} flip={-1} dashed o={sealHint} bend={Math.sin(f * 0.08) * 0.4} />}
      {/* the decoy: the "safe swimmer", fed by the seal */}
      {inMirror && decoyIn > 0.01 && (
        <g opacity={decoyIn}>
          {/* the seal = the coin's maker, under the ice */}
          <g opacity={sealM}>
            <Seal p={SEAL_NOSE} s={0.8} flip={-1} line={1} jaw={ramp(f, T.nyebur1, T.nyebur1 + 10) * (1 - ramp(f, T.keluar + 10, T.question))} bend={Math.sin(f * 0.08) * 0.4} />
            <Txt x={SEAL_NOSE[0] + 230} y={SEAL_NOSE[1] + 130} size={34} weight={700} color={LINE}>
              pembuat koin
            </Txt>
            <Txt x={SEAL_NOSE[0] + 180} y={SEAL_NOSE[1] + 178} size={30} weight={600} color={LINE} opacity={ramp(f, T.pembuatnya, T.pembuatnya + 10)}>
              15.000+ token begini (Pine Analytics)
            </Txt>
            {/* the funding line: coins travel from the maker up to the swimmer */}
            <path d={`M ${SEAL_NOSE[0] + 10} ${SEAL_NOSE[1] - 30} Q ${SEAL_UNDER[0] + 80} ${(SEAL_UNDER[1] + DECOY_SURF[1]) / 2} ${decoyP[0] + 10} ${decoyP[1] + 20}`} fill="none" stroke={colors.electric} strokeWidth={4} strokeDasharray="10 12" opacity={fed * (1 - decoyOut)} />
            {[0, 1, 2].map((k) => {
              const t = ((f - T.dibiayai) * 0.03 + k / 3) % 1;
              if (f < T.dibiayai || decoyOut > 0.2) return null;
              const a: P = [SEAL_NOSE[0] + 10, SEAL_NOSE[1] - 30];
              const c: P = [SEAL_UNDER[0] + 80, (SEAL_UNDER[1] + DECOY_SURF[1]) / 2];
              const b: P = [decoyP[0] + 10, decoyP[1] + 20];
              const q: P = [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
              return <Coin key={k} p={q} s={0.6} />;
            })}
          </g>
          {/* the swimmer, happy on top */}
          {decoyOut < 0.02 && <Wake from={[decoyP[0] - 260, decoyP[1] + 8]} to={[decoyP[0] - 30, decoyP[1] + 8]} f={f} />}
          <Penguin p={decoyP} s={1.0} swim={1 - decoyOut} tilt={decoyOut > 0 ? 0 : -6} line={1} flap={Math.sin(f * 0.3)} />
          <Txt x={decoyP[0]} y={decoyP[1] - 120} size={32} weight={800} color={colors.positive} opacity={ramp(f, T.untung - 2, T.untung + 6) * (1 - decoyOut)}>
            +untung
          </Txt>
          {/* first second: the swimmer buys */}
          <g opacity={ramp(f, T.detik - 4, T.detik + 4) * (1 - ramp(f, T.jual - 2, T.jual + 4))}>
            <rect x={decoyP[0] - 70} y={decoyP[1] - 230} width={140} height={54} rx={12} fill={K.night1} stroke={LINE} strokeWidth={2} vectorEffect="non-scaling-stroke" />
            <Txt x={decoyP[0]} y={decoyP[1] - 192} size={30} weight={700} color={LINE} family={fonts.mono} halo={false}>
              00:01
            </Txt>
          </g>
          {/* the token goes from the swimmer to LO */}
          {f >= T.beli1 && f < T.name + 20 && <Coin p={mixP([decoyP[0] + 40, decoyP[1] - 40], [LO_HOME[0] + 50, LO_HOME[1] - 110], tokenT)} s={0.9} o={1 - ramp(f, LO_JUMP + 8, LO_JUMP + 14)} />}
        </g>
      )}
    </g>
  );
};

/** The board: 7 million tokens, fewer than 100,000 kept $1,000 of liquidity. In the line world's sky. */
const Board = ({f}: {f: number}) => {
  if (!win(f, T.data - 10, T.decoy)) return null;
  const count = Math.round(7_000_000 * ramp(f, T.tujuh - 2, T.token, ease.out));
  const fade = ramp(f, T.seratus - 4, T.likuiditasnya + 6, (v) => v);
  const x0 = BOARD[0] - ((COLS - 1) * DOT) / 2;
  const y0 = BOARD[1] - 120;
  return (
    <g opacity={1 - ramp(f, T.rehook + 4, T.rehook + 12)}>
      {/* the heading steps out of the close-up on the dots (it would sit under the caption) */}
      <g opacity={win(f, T.kurang, T.likuiditasnya) ? 0 : 1}>
      <Txt x={BOARD[0]} y={BOARD[1] - 330} size={40} weight={700} color={LINE}>
        Token baru di Pump.fun
      </Txt>
      <Txt x={BOARD[0]} y={BOARD[1] - 286} size={26} weight={500} color={colors.muted}>
        Solidus Labs, Jan 2024 – Mar 2025
      </Txt>
      </g>
      <Txt x={BOARD[0]} y={BOARD[1] - 186} size={78} weight={800} color={LINE} family={fonts.mono}>
        {count.toLocaleString('id-ID')}+
      </Txt>
      {Array.from({length: COLS * ROWS}, (_, k) => {
        const cx = x0 + (k % COLS) * DOT;
        const cy = y0 + Math.floor(k / COLS) * DOT;
        const born = ramp(f, T.tujuh + (k / (COLS * ROWS)) * 26, T.tujuh + (k / (COLS * ROWS)) * 26 + 4);
        const keep = KEEP.has(k);
        const order = ((k * 37) % 700) / 700; // the dots go out in a scattered wave
        const out = keep ? 0 : clamp01(fade * 1.6 - order * 0.6);
        return <circle key={k} cx={cx} cy={cy} r={7} fill={keep && fade > 0.5 ? colors.electric : LINE} opacity={born * (1 - out * 0.86)} />;
      })}
      <Txt x={BOARD[0]} y={y0 + ROWS * DOT + 46} size={32} weight={600} color={LINE} opacity={ramp(f, T.tujuh + 6, T.tujuh + 16)}>
        1 titik = 10.000 token
      </Txt>
      <g opacity={ramp(f, T.likuiditasnya - 2, T.likuiditasnya + 8)}>
        <Txt x={BOARD[0]} y={y0 + ROWS * DOT + 110} size={40} weight={800} color={colors.electric}>
          kurang dari 100.000
        </Txt>
        <Txt x={BOARD[0]} y={y0 + ROWS * DOT + 156} size={30} weight={600} color={LINE}>
          yang likuiditasnya masih di atas $1.000
        </Txt>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Headlines (their own zone, y 452–640)

const Head = ({f, a, b, top = 470, children}: {f: number; a: number; b: number; top?: number; children: ReactNode}) => {
  const t = ramp(f, a, a + 10);
  const o = t * (1 - ramp(f, b - 6, b, ease.in));
  if (o <= 0.01) return null;
  return <div style={{position: 'absolute', left: 90, right: 90, top, textAlign: 'center', opacity: o, transform: `translateY(${(1 - t) * 34}px)`, filter: t < 1 ? `blur(${(1 - t) * 8}px)` : undefined}}>{children}</div>;
};
// A navy outline under every headline: the fable's sky is mid-blue, where white thins out and brand blue disappears.
const outline = (w: number) => ({WebkitTextStroke: `${w}px rgba(5,11,24,0.85)`, paintOrder: 'stroke fill'}) as const;
const hookType = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 800, fontSize: 86, color, lineHeight: 1.04, letterSpacing: '-0.01em', textShadow: shadow, ...outline(12)}) as const;
const lineType = (color: string = colors.text) => ({fontFamily: fonts.heading, fontWeight: 700, fontSize: 60, color, lineHeight: 1.1, letterSpacing: '-0.01em', textShadow: shadow, ...outline(10)}) as const;

export const Film = () => {
  const f = useCurrentFrame();
  const shake = hit(f, FALL_IN, 10) * 3 + hit(f, LO_JUMP + 14, 10) * 3;
  return (
    <AbsoluteFill style={{backgroundColor: K.night0}}>
      <World keys={KEYS} f={f} shake={shake} id="ice">
        <IceWorld f={f} />
        <Board f={f} />
      </World>
      {/* hook */}
      <Head f={f} a={-10} b={T.bawah}>
        <div style={hookType()}>BELI KOIN YANG</div>
        <div style={hookType(colors.light)}>BARU LAHIR?</div>
      </Head>
      {/* the rule */}
      <Head f={f} a={T.biarin - 2} b={T.mirror}>
        <div style={lineType()}>Biarin yang lain</div>
        <div style={lineType(colors.light)}>ngetes airnya dulu.</div>
      </Head>
      {/* the name */}
      <Head f={f} a={T.exit - 4} b={T.question}>
        <div style={hookType(colors.electric)}>EXIT LIQUIDITY</div>
        <div style={{...lineType(), fontSize: 46, marginTop: 14, opacity: ramp(f, T.nyebur1 - 8, T.nyebur1)}}>Lo yang nyebur, biar mereka keluar.</div>
      </Head>
      {/* the question */}
      <Head f={f} a={T.tanya - 2} b={T.end + 120}>
        <div style={lineType()}>Beneran berenang,</div>
        <div style={lineType(colors.light)}>atau nunggu lo nyebur?</div>
      </Head>
    </AbsoluteFill>
  );
};

/** For the cover: the crowd at the edge, frame-0 look. */
export const COVER_F = 30;
export {LINE, lerpColor};
