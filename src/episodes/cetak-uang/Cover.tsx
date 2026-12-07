/**
 * Reel cover (1080×1920) in the grid style: navy ground, small logo on top, a bold two-line question with the key
 * words in blue, and one picture that tells the answer by itself: a printing press spews notes into a price tag that
 * reads "naik 635%" (Indonesia, 1966: the real figure from the film, Jurnal UGM), with a red line shooting up behind it.
 * Cause → effect at a glance. Everything that matters sits inside the centre 3:4 band (y 240–1680); the bottom of that
 * band stays clear for Instagram's view count.
 *
 * `variant` "b" swaps the title for the film's own hook ("Rp1 miliar per orang?"), for an A/B look at the grid.
 */
import {AbsoluteFill} from 'remotion';
import {BrandLogo} from '../../components/BrandLogo';
import {colors} from '../../theme/colors';
import {fonts} from '../../theme/typography';

const abs = {position: 'absolute'} as const;
const INK = '#101828';
const NOTE = '#CDEFD9';
const NOTE_INK = '#1E7A52';

/** A generic drawn banknote (never a real rupiah design). */
const Bill = ({x, y, w, rot, o = 1}: {x: number; y: number; w: number; rot: number; o?: number}) => {
  const h = w * 0.46;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.05} fill={NOTE} stroke={NOTE_INK} strokeWidth={w * 0.03} />
      <rect x={-w / 2 + w * 0.06} y={-h / 2 + h * 0.12} width={w * 0.88} height={h * 0.76} rx={w * 0.03} fill="none" stroke={NOTE_INK} strokeWidth={w * 0.012} strokeDasharray={`${w * 0.03} ${w * 0.02}`} />
      <circle cx={-w * 0.25} cy={0} r={h * 0.26} fill="none" stroke={NOTE_INK} strokeWidth={w * 0.02} />
      <text x={-w * 0.25} y={h * 0.1} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={h * 0.26} fill={NOTE_INK}>
        Rp
      </text>
    </g>
  );
};

/** Notes fly out of the press along a curve, growing as they come toward the viewer. */
const bez = (t: number, p0: number[], p1: number[], p2: number[]) => [0, 1].map((k) => (1 - t) ** 2 * p0[k] + 2 * (1 - t) * t * p1[k] + t * t * p2[k]);
const STREAM = Array.from({length: 8}, (_, i) => {
  const t = 0.1 + (i / 7) * 0.84;
  const [x, y] = bez(t, [270, 1190], [170, 760], [600, 700]);
  return {x, y, w: 120 + t * 90, rot: -28 + t * 40 + (i % 2 ? 9 : -7)};
});

const Press = () => (
  <g>
    <ellipse cx={270} cy={1498} rx={210} ry={22} fill="#000" opacity={0.35} />
    <rect x={90} y={1440} width={360} height={46} rx={12} fill="#0A1426" stroke="#2A4677" strokeWidth={4} />
    <rect x={110} y={1190} width={320} height={260} rx={26} fill="#13284D" stroke="#3B5E99" strokeWidth={5} />
    {[195, 345].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={1270} r={56} fill="#1B3666" stroke="#5B82C2" strokeWidth={5} />
        <path d={`M ${cx - 36} ${1270 - 36} L ${cx + 36} ${1270 + 36} M ${cx + 36} ${1270 - 36} L ${cx - 36} ${1270 + 36}`} stroke="#5B82C2" strokeWidth={6} strokeLinecap="round" />
        <circle cx={cx} cy={1270} r={10} fill="#5B82C2" />
      </g>
    ))}
    <rect x={200} y={1176} width={140} height={22} rx={8} fill="#0A1426" stroke="#3B5E99" strokeWidth={4} />
    <text x={270} y={1400} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={50} letterSpacing="0.04em" fill={colors.electric}>
      CETAK
    </text>
  </g>
);

/** The price tag: the real 1966 figure. */
const Tag = () => (
  <g transform="translate(740 1070) rotate(-7) scale(0.93)">
    <path d="M -200 -250 L 250 -250 Q 270 -250 270 -230 L 270 230 Q 270 250 250 250 L -200 250 L -280 0 Z" fill="#000" opacity={0.3} transform="translate(10 18)" />
    <path d="M -200 -250 L 250 -250 Q 270 -250 270 -230 L 270 230 Q 270 250 250 250 L -200 250 L -280 0 Z" fill="#F6F3EA" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={-205} cy={0} r={20} fill={colors.bg} stroke={INK} strokeWidth={5} />
    <text x={38} y={-150} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={54} letterSpacing="0.02em" fill={INK}>
      HARGA NAIK
    </text>
    <text x={42} y={42} textAnchor="middle" fontFamily={fonts.heading} fontWeight={800} fontSize={156} letterSpacing="-0.03em" fill={colors.negative}>
      635%
    </text>
    <text x={38} y={125} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={46} fill={INK}>
      dalam 1 tahun
    </text>
    <text x={38} y={190} textAnchor="middle" fontFamily={fonts.heading} fontWeight={700} fontSize={40} fill="#5A6478">
      Indonesia, 1966
    </text>
  </g>
);

export const Cover = ({variant = 'a'}: {variant?: 'a' | 'b'}) => (
  <AbsoluteFill style={{background: `radial-gradient(85% 55% at 50% 58%, #10264d 0%, ${colors.bg} 72%)`}}>
    <svg viewBox="0 0 1080 1920" style={{...abs, inset: 0, filter: 'blur(3px)'}}>
      {[
        [130, 760, 260, -18],
        [960, 620, 220, 14],
        [880, 1560, 260, -10],
        [150, 1640, 220, 20],
      ].map(([x, y, w, r], i) => (
        <Bill key={i} x={x} y={y} w={w} rot={r} o={0.08} />
      ))}
    </svg>
    <div style={{...abs, top: 268, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <BrandLogo width={250} />
    </div>
    <div style={{...abs, top: 372, left: 30, right: 30, textAlign: 'center', fontFamily: fonts.heading, fontWeight: 800, fontSize: 98, whiteSpace: 'nowrap', lineHeight: 1.04, letterSpacing: '-0.02em', color: '#fff'}}>
      {variant === 'a' ? (
        <>
          KENAPA NGGAK
          <br />
          <span style={{color: colors.electric}}>CETAK UANG</span> AJA?
        </>
      ) : (
        <>
          <span style={{color: colors.electric}}>Rp1 MILIAR</span>
          <br />
          PER ORANG?
        </>
      )}
    </div>
    <svg viewBox="0 0 1080 1920" style={{...abs, inset: 0}}>
      {/* prices shooting up behind the tag */}
      <path d="M 520 1470 L 610 1390 L 680 1420 L 790 1290 L 850 1320 L 960 820 L 990 840 L 1030 690" fill="none" stroke={colors.negative} strokeWidth={18} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M 1000 700 L 1036 660 L 1046 716" fill="none" stroke={colors.negative} strokeWidth={18} strokeLinejoin="round" strokeLinecap="round" />
      <Press />
      {STREAM.map((b, i) => (
        <Bill key={i} x={b.x} y={b.y} w={b.w} rot={b.rot} />
      ))}
      <Tag />
    </svg>
  </AbsoluteFill>
);
