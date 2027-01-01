import {useMemo, type CSSProperties, type ReactNode} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import data from '../../../episodes/tiga-jalan-2027/evidence/scene-data.json';
import type {V3} from '../../three/camera';
import {ease} from '../../theme/motion';
import {fonts} from '../../theme/typography';
import {dayOf, LEN, priceAt, railAt, START, xOf, type Road} from './track';
import {T} from './timeline';
import {camAt, carAt, ramp} from './World';

/** Chunky toy lettering: an outline all round, then a thick edge below. */
const ring = (c: string, r: number) => Array.from({length: 20}, (_, i) => `${(r * Math.cos((i / 20) * Math.PI * 2)).toFixed(1)}px ${(r * Math.sin((i / 20) * Math.PI * 2)).toFixed(1)}px 0 ${c}`).join(', ');
const edge = (c: string, r: number, n: number) => Array.from({length: n}, (_, i) => `0 ${r + i + 1}px 0 ${c}, ${r * 0.7}px ${r * 0.7 + i + 1}px 0 ${c}, ${-r * 0.7}px ${r * 0.7 + i + 1}px 0 ${c}`).join(', ');
const block = (side: string, n: number) => (side === RED ? `${ring('#ffffff', Math.max(5, n * 0.62))}, ${edge('#a3122c', Math.max(5, n * 0.62), Math.round(n * 0.7))}` : `${ring(side, Math.max(5, n * 0.75))}, ${edge('#061f5c', Math.max(5, n * 0.75), Math.round(n * 0.7))}`);
const BLUE = '#0c3fb0';
const RED = '#8f0f24';
const Line = ({children, at, out, style}: {children: ReactNode; at: number; out: number; style?: CSSProperties}) => {
  const f = useCurrentFrame();
  const i = ramp(f, at, at + 9, ease.out);
  const o = ramp(f, out - 5, out, ease.in);
  if (f < at || f >= out) return null;
  return <div style={{opacity: Math.min(1, i * 1.6) * (1 - o), transform: `translateY(${(1 - i) * 80 - o * 50}px) scale(${1.16 - 0.16 * i + o * 0.1})`, filter: `blur(${(1 - i) * 12 + o * 10}px)`, ...style}}>{children}</div>;
};
const abs: CSSProperties = {position: 'absolute', left: 0, right: 0, top: 0};
const big: CSSProperties = {fontFamily: fonts.heading, fontWeight: 800, fontSize: 210, lineHeight: 1, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums', color: '#FFFFFF', textShadow: block(BLUE, 13)};
const red: CSSProperties = {color: '#ff2f4b', textShadow: block(RED, 13)};
const sub: CSSProperties = {fontFamily: fonts.heading, fontWeight: 700, fontSize: 58, lineHeight: 1.12, color: '#FFFFFF', marginTop: 24, textShadow: `${ring('#0c3fb0', 5)}, 0 9px 0 #061f5c`};
const usd = (v: number) => `$${Math.round(v).toLocaleString('id-ID')}`;
const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const dateOf = (day: number, year: number) => {
  const d = new Date(Date.UTC(year, 0, Math.max(1, Math.round(day))));
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]}`;
};
/** The June 2019 top, as a 2027 price. */
const PEAK = priceAt(2, xOf(177));
/** Road two's highest price up to here, as a multiple of the start: the number on screen only climbs. */
const price0 = (x: number) => {
  let m = 1;
  for (let d = 0; d <= Math.min(177, dayOf(x + 0.6)); d++) m = Math.max(m, data.y2019[d]);
  return m;
};
/** How many closes so far lay under the starting price. */
const under2015 = (() => {
  let n = 0;
  return data.y2015.map((r, i) => (i > 0 && r < 1 ? ++n : n));
})();

const project = (f: number, p: V3, w: number, h: number) => {
  const k = camAt(f);
  const c = new THREE.PerspectiveCamera(k.fov, w / h, 0.02, 400);
  c.position.set(...k.pos);
  c.lookAt(...k.look);
  c.rotateZ(k.roll);
  c.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(c);
  return {x: (v.x * 0.5 + 0.5) * w, y: (0.5 - v.y * 0.5) * h, ahead: v.z < 1};
};
/** The price tag that rides along with the car, like the live price on a chart. */
const Tag = ({at, price, note, dx = 0, dy = 0, show = 1, size = 1, top = 770}: {at: V3; price: number; note?: string; dx?: number; dy?: number; show?: number; size?: number; /** Highest it may sit: clear of the type. */ top?: number}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const p = project(f, at, width, height);
  if (!p.ahead || show <= 0.01) return null;
  const x = Math.min(width - 90 - 150 * size, Math.max(90 + 150 * size, p.x + dx));
  const y = Math.min(1480, Math.max(top, p.y + dy));
  const low = price < START * 0.999;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${(0.6 + 0.4 * show) * size})`, opacity: show, padding: '14px 26px 15px', borderRadius: 22, border: '7px solid #ffffff', background: low ? '#ff2f4b' : '#1677ff', boxShadow: '0 10px 0 rgba(6,31,92,0.55)', fontFamily: fonts.heading, textAlign: 'center', whiteSpace: 'nowrap'}}>
      <div style={{fontWeight: 800, fontSize: 62, lineHeight: 1, letterSpacing: '-0.02em', color: '#FFFFFF', fontVariantNumeric: 'tabular-nums'}}>{usd(price)}</div>
      {note && <div style={{fontWeight: 600, fontSize: 34, lineHeight: 1, marginTop: 9, color: '#FFFFFF'}}>{note}</div>}
    </div>
  );
};
const Row = ({year, pct, at, hot = true, width = 760}: {year: string; pct: string; at: number; hot?: boolean; width?: number}) => {
  const f = useCurrentFrame();
  const i = ramp(f, at, at + 8, ease.out);
  return (
    <div style={{width, margin: '0 auto 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', opacity: i, transform: `translateX(${(1 - i) * 90}px)`, filter: `blur(${(1 - i) * 10}px)`}}>
      <span style={{...big, fontSize: 104, textShadow: block(BLUE, 8)}}>{year}</span>
      <span style={{...big, fontSize: 128, ...(hot ? {...red, textShadow: block(RED, 9)} : {textShadow: block(BLUE, 9)})}}>{pct}</span>
    </div>
  );
};
const Title = ({road, year}: {road: Road; year: number}) => <div style={{...sub, marginTop: 0, marginBottom: 16}}>Jalan {road}: kalau {year} terulang</div>;

export const Overlay = () => {
  const f = useCurrentFrame();
  const car = carAt(f);
  const spot = useMemo(() => (r: Road, x: number, up = 1.1): V3 => {
    const p = railAt(r, x);
    return [p[0], p[1] + up, p[2]];
  }, []);
  // the car idles a little past the low: the tag stays on the close of 14 January
  const tagX = f >= T.six + 4 && f < T.flip ? xOf(14) : (f >= T.top + 4 && f < T.why) || (f >= T.june + 4 && f < T.dec) ? xOf(177) : car.x;
  const soFar = Math.round((Math.max(price0(car.x), 1) - 1) * 100);
  const price = priceAt(car.road, tagX);
  const day = dayOf(tagX);
  const days = f < T.one || f >= T.two ? 0 : Math.round(under2015[Math.min(365, Math.round(day))]);
  const pop = (a: number) => (f < a ? 0 : Math.exp(-(f - a) / 4));
  const fill = (at: number) => ramp(f, at, at + 10, ease.out);
  return (
    <AbsoluteFill style={{textAlign: 'center', color: '#FFFFFF'}}>
      {/* every price in this film is a replay */}
      <div style={{position: 'absolute', right: 90, top: 190, fontFamily: fonts.heading, fontWeight: 700, fontSize: 36, color: '#FFFFFF', textShadow: ring('#0c3fb0', 4)}}>simulasi</div>
      {f < T.flip && <Tag at={spot(1, car.x, 0.8)} price={price} note={dateOf(day, 2027)} dx={250 - 420 * ramp(f, T.six - 12, T.six + 6, ease.inOut) + 170 * ramp(f, T.mid - 12, T.mid + 12, ease.inOut)} dy={170 + 110 * ramp(f, 8, 36) + 190 * ramp(f, T.six + 6, T.mid + 12, ease.inOut)} />}
      {f >= T.flip && f < T.both && <Tag at={spot(2, car.x, 0.4)} price={price} note={dateOf(day, 2027)} dx={-190 * (1 - ramp(f, T.top - 4, T.top + 16, ease.inOut))} dy={270 + 170 * ramp(f, T.top - 4, T.top + 16, ease.inOut)} show={ramp(f, T.flip, T.flip + 8)} />}
      {f >= T.one && f < T.two && <Tag at={spot(1, car.x, 0.4)} price={price} note={dateOf(day, 2027)} dy={470} show={ramp(f, T.one, T.one + 8)} />}
      {f >= T.two && f < T.three && <Tag at={spot(2, car.x, 0.4)} price={price} note={dateOf(day, 2027)} dx={300 * ramp(f, T.june, T.half, ease.inOut)} dy={470 - 330 * ramp(f, T.june, T.half, ease.inOut)} show={ramp(f, T.two, T.two + 8)} />}
      {f >= T.three && f < T.turn && <Tag at={spot(3, car.x, 1.6)} price={price} note={dateOf(day, 2027)} dx={150} dy={-40} top={1000} show={ramp(f, T.first - 8, T.first)} size={0.9} />}
      {f >= T.turn && f < T.but + 20 && ([1, 2, 3] as const).map((r) => <Tag key={r} at={spot(r, LEN + 2, -1.1)} price={priceAt(r, LEN)} note={`jalan ${r}`} dy={r === 2 ? 0 : 60} dx={(r - 2) * 24} show={ramp(f, T.turn + 8 + r * 6, T.turn + 17 + r * 6, ease.out) * (1 - ramp(f, T.but, T.but + 8))} size={0.86} />)}
      {f >= T.panic && f < T.greed && <Tag at={spot(1, car.x, 0)} price={priceAt(1, xOf(14))} note="14 Januari" dx={150} dy={400} />}
      {f >= T.greed && f < T.wait && <Tag at={spot(2, car.x, 0)} price={priceAt(2, xOf(177))} note="26 Juni" dy={300} />}
      <div style={{position: 'absolute', left: 0, right: 0, top: 446}}>
        {/* on screen from frame 0 */}
        <Line at={-20} out={T.mid - 2} style={{...abs, fontFamily: fonts.heading, fontWeight: 800, fontSize: 112, lineHeight: 1.0, letterSpacing: '-0.035em', textShadow: block(BLUE, 9)}}>
          Bitcoin 2027:
          <br />
          <span style={{color: '#ff2f4b', textShadow: block(RED, 9)}}>$26 ribu</span> atau
          <br />
          $170 ribu?
        </Line>
        <Line at={T.mid - 2} out={T.flip - 2} style={abs}>
          <div style={{...big, ...red, fontSize: 250}}>−47%</div>
          <div style={sub}>dalam dua minggu</div>
        </Line>
        <Line at={T.flip + 10} out={T.both - 2} style={abs}>
          <div style={{...big, fontSize: 230, transform: `scale(${1 + 0.07 * pop(T.top + 4)})`}}>+{soFar}%</div>
          <div style={sub}>sampai akhir Juni</div>
        </Line>
        <Line at={T.both - 2} out={T.why - 2} style={abs}>
          <Row year="2015" pct="−47%" at={T.both} />
          <Row year="2019" pct="+250%" at={T.both + 8} hot={false} />
          <div style={{...sub, marginTop: 14}}>dua-duanya beneran kejadian</div>
        </Line>
        <Line at={T.fell - 12} out={T.worse - 4} style={abs}>
          <div style={{...sub, marginTop: 0, marginBottom: 12}}>Bitcoin sepanjang 2026</div>
          <div style={{...big, ...red, fontSize: 260}}>−44%</div>
        </Line>
        <Line at={T.worse - 4} out={T.next - 2} style={abs}>
          <Row year="2014" pct="−56%" at={T.worse} />
          <Row year="2018" pct="−73%" at={T.worse + 11} />
          <Row year="2022" pct="−64%" at={T.worse + 22} />
        </Line>
        <Line at={T.next - 2} out={T.one} style={abs}>
          <div style={{...big, fontSize: 190}}>2027?</div>
        </Line>
        <Line at={T.one + 5} out={T.two - 2} style={abs}>
          <Title road={1} year={2015} />
          <div style={{...big, ...red, fontSize: 230, opacity: fill(T.one + 22)}}>{days} hari</div>
          <div style={{...sub, opacity: fill(T.under - 2)}}>di bawah harga awal</div>
        </Line>
        <Line at={T.two + 5} out={T.half - 4} style={abs}>
          <Title road={2} year={2019} />
          <div style={{...big, fontSize: 200, opacity: fill(T.two + 12)}}>+{soFar}%</div>
        </Line>
        <Line at={T.half - 4} out={T.three - 2} style={abs}>
          <Title road={2} year={2019} />
          <div style={{...big, ...red, fontSize: 250}}>−{Math.abs(Math.round((Math.min(price, PEAK) / PEAK - 1) * 100))}%</div>
          <div style={sub}>dari puncak Juni</div>
        </Line>
        <Line at={T.three + 5} out={T.turn - 2} style={abs}>
          <Title road={3} year={2023} />
          <div style={{...big, fontSize: 230, opacity: fill(T.first - 4)}}>0 hari</div>
          <div style={{...sub, opacity: fill(T.never - 2)}}>di bawah harga awal</div>
        </Line>
        <Line at={T.turn + 4} out={T.only - 2} style={abs}>
          <div style={{...big, fontSize: 138, lineHeight: 1.02}}>tiga-tiganya<br />lebih tinggi</div>
        </Line>
        <Line at={T.only - 2} out={T.but + 4} style={abs}>
          <div style={{...big, fontSize: 138, lineHeight: 1.02}}>cuma 3 contoh,<br />bukan jaminan</div>
        </Line>
        <Line at={T.but + 6} out={T.panic} style={abs}>
          <div style={{...big, fontSize: 170}}>korbannya?</div>
        </Line>
        <Line at={T.panic + 2} out={T.greed} style={abs}><div style={{...big, fontSize: 220}}>panik</div></Line>
        <Line at={T.greed + 2} out={T.wait} style={abs}><div style={{...big, fontSize: 220}}>serakah</div></Line>
        <Line at={T.wait + 2} out={T.payoff - 2} style={abs}><div style={{...big, fontSize: 170, lineHeight: 0.98}}>kelamaan<br />nunggu</div></Line>
        <Line at={T.payoff + 4} out={T.plan - 4} style={abs}><div style={{...big, fontSize: 128, lineHeight: 1.02}}>jalannya nggak<br />bisa lo pilih</div></Line>
        <Line at={T.plan - 4} out={T.last - 2} style={abs}><div style={{...big, fontSize: 176, lineHeight: 0.98}}>rencananya<br />bisa</div></Line>
        {/* the last frame: two prices, two blanks */}
        <Line at={T.last} out={T.end + 60} style={{...abs, left: 90, right: 90, textAlign: 'left'}}>
          {[['Turun ke', '$26 ribu', T.last + 2, true, T.do1], ['Naik ke', '$170 ribu', T.up - 4, false, T.do2]].map(([a, b, at, hot, ask]) => (
            <div key={String(b)} style={{opacity: fill(at as number), transform: `translateX(${(1 - fill(at as number)) * 80}px)`, marginBottom: 26}}>
              <div style={{...big, fontSize: 84, letterSpacing: '-0.03em', textShadow: block(BLUE, 7)}}>{a} <span style={hot ? {color: '#ff2f4b', textShadow: block(RED, 7)} : {}}>{b}</span></div>
              <div style={{display: 'flex', alignItems: 'center', height: 92, marginTop: 14, padding: '0 28px', borderRadius: 24, border: '7px solid #0c3fb0', background: '#ffffff', boxShadow: '0 9px 0 #061f5c', fontFamily: fonts.heading, fontWeight: 700, fontSize: 50, letterSpacing: '-0.02em', color: '#5b7199'}}>
                {f >= (ask as number) - 8 && <span style={{opacity: fill((ask as number) - 8)}}>lo ngapain?</span>}
                <span style={{width: 6, height: 54, marginLeft: 10, borderRadius: 3, background: '#1677ff', opacity: Math.floor(f / 8) % 2 ? 0 : 1}} />
              </div>
            </div>
          ))}
        </Line>
      </div>
    </AbsoluteFill>
  );
};
