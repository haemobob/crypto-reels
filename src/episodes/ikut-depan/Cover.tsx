/**
 * Reel cover (1080×1920): the film's comparison in one picture. Top: buyers circling a coin under a green arrow,
 * with a "BURUAN" chat (the mirror's hype). Bottom: Fabre's caterpillars circling the pot's rim. A blue "="
 * between them. The title names the topic and asks or teaches (user, 15 Dec 2026: the old cover was too weak).
 * Everything that matters sits inside the centre 3:4 band (y 240–1680); the bottom of that band stays clear for
 * Instagram's view count.
 */
import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';
import {D} from './art';
import {camAt, type CK, World} from './cam';
import {COVER_BUYERS_F, FableWorld} from './Film';
import {T} from './timeline';

const abs = {position: 'absolute'} as const;
const shadow = '0 4px 18px rgba(0,0,0,0.75)';
const B = ({children}: {children: ReactNode}) => <span style={{color: colors.electric}}>{children}</span>;

const TITLES: Record<'A' | 'B' | 'C' | 'D' | 'E', ReactNode[]> = {
  A: [<>Ikut-ikutan beli</>, <>= <B>ulat muter 7 hari</B></>],
  B: [<>Kenapa <B>FOMO</B> bikin</>, <>lo muter di tempat?</>],
  C: [<>Cara tahu lo cuma</>, <><B>ikut-ikutan</B> beli</>],
  D: [<>Ulat ini muter 7 hari</>, <>gara-gara <B>ikut-ikutan</B></>],
  E: [<><B>FOMO</B> itu kayak</>, <>ulat ini</>],
};
export const PICK: keyof typeof TITLES = 'C';

const BUYERS_F = COVER_BUYERS_F; // the ring of buyers under the green arrow (cover only)
const CATS_F = T.muter1 + 10; // the ring of caterpillars and the loop arrow
const Panel = ({top, h, f, cam, id}: {top: number; h: number; f: number; cam: CK; id: string}) => {
  const keys = [{...cam, f: 0}];
  const c = camAt(keys, f);
  return (
    <div style={{...abs, left: 0, right: 0, top, height: h, overflow: 'hidden'}}>
      <div style={{...abs, left: 0, top: h / 2 - 960, width: 1080, height: 1920}}>
        <World keys={keys} f={f} id={id}>
          <FableWorld f={f} z={c.z} />
        </World>
      </div>
    </div>
  );
};

export const Cover = () => {
  const lines = TITLES[PICK];
  return (
    <AbsoluteFill style={{backgroundColor: D.night0}}>
      {/* both worlds run full bleed (user, 16 Dec 2026): the buyers' plane up behind the title, the garden down to the
          bottom edge; the coin and the pot stay where they were (camera y shifted by the change of panel centre) */}
      <Panel top={0} h={1165} f={BUYERS_F} cam={{f: 0, x: 530, y: 962 - (900 - 582.5) / 1.15, z: 1.15}} id="cover-buyers" />
      <Panel top={1165} h={755} f={CATS_F} cam={{f: 0, x: 540, y: 1100 + (1542.5 - 1420) / 1.02, z: 1.02}} id="cover-cats" />
      <div style={{...abs, left: 0, right: 0, top: 1163, height: 3, background: 'rgba(117,199,255,0.35)'}} />
      {/* the notification, in its own space at the top-left of the buyers' panel */}
      <div style={{...abs, left: 70, width: 600, top: 664, height: 78, display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px', borderRadius: 22, background: 'rgba(58,16,24,0.97)', border: `2px solid ${colors.negative}`, boxShadow: '0 14px 34px rgba(0,0,0,0.55)', boxSizing: 'border-box'}}>
        <div style={{width: 44, height: 44, borderRadius: 12, background: colors.negative, color: '#fff', fontFamily: fonts.heading, fontWeight: 800, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>G</div>
        <div style={{fontFamily: fonts.heading, fontWeight: 700, fontSize: 34, color: '#FFD5DA', whiteSpace: 'nowrap'}}>BURUAN, sebelum telat!!</div>
      </div>
      {/* the equals sign between the two rings */}
      <div style={{...abs, left: 90, top: 1196, width: 92, height: 92, borderRadius: 46, background: colors.blue, color: '#fff', fontFamily: fonts.heading, fontWeight: 800, fontSize: 72, lineHeight: '86px', textAlign: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.5)'}}>=</div>
      <div style={{...abs, top: 262, left: 90, lineHeight: 0}}>
        <BrandLogo width={200} style={{opacity: 1}} />
      </div>
      <div style={{...abs, top: 384, left: 50, right: 50, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, color: colors.text, letterSpacing: '-0.02em', textShadow: shadow}}>
        {lines.map((l, i) => (
          <div key={i} style={{fontSize: 88, lineHeight: 1.06, whiteSpace: 'nowrap'}}>
            {l}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
