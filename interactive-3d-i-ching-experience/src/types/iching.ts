export type Locale = 'zh' | 'en';

export type Bit = 0 | 1;

export type TrigramKey =
  | 'qian'
  | 'dui'
  | 'li'
  | 'zhen'
  | 'xun'
  | 'kan'
  | 'gen'
  | 'kun';

export interface BilingualText {
  zh: string;
  en: string;
}

export interface Trigram {
  key: TrigramKey;
  /** Fu Xi binary integer reading bottom-to-top [b0, b1, b2] -> b0*4 + b1*2 + b2 (Kun=0 .. Qian=7) */
  fuXiValue: number;
  /** Bottom-to-top lines: [line1, line2, line3] */
  lines: [Bit, Bit, Bit];
  symbol: string;
  name: BilingualText;
  pinyin: string;
  nature: BilingualText;
  attribute: BilingualText;
  /** Optical & Wave physics mapping */
  optics: {
    wavelengthNm: number;
    colorHex: string;
    emissiveHex: string;
    waveMode: BilingualText;
    opticalRole: BilingualText;
    freqMultiplier: number;
    phaseOffset: number; // radians
  };
  /** Chemistry / Physical state analogy */
  chemistry: {
    matterPhase: BilingualText;
    thermodynamicRole: BilingualText;
  };
  /** Astronomy / Cosmic reference */
  astronomy: {
    celestialAnalogue: BilingualText;
    directionSeason: BilingualText;
  };
}

export interface HexagramRaw {
  /** King Wen sequence number 1..64 */
  id: number;
  unicode: string;
  name: BilingualText;
  pinyin: string;
  subtitle: BilingualText;
  upper: TrigramKey;
  lower: TrigramKey;
  /** One-sentence zero-threshold essence */
  essence: BilingualText;
  /** Clear, grounded philosophical and practical meaning */
  meaning: BilingualText;
  /** Classical Judgment summary (卦辞精义) */
  judgment: BilingualText;
  /** Classical Great Image (大象传) */
  image: BilingualText;
  /** Curated Optics & Wave Physics analogy specific to this hexagram */
  opticsInsight: BilingualText;
  /** Curated Chemistry / Thermodynamics insight */
  chemInsight: BilingualText;
  /** Curated Astronomy / Cycle insight */
  astroInsight: BilingualText;
  /** Optional 12 Sovereign Hexagrams (十二消息卦) solar month tag */
  sovereignMonth?: {
    monthIndex: number; // 1..12 (1=Winter Solstice / 复, 7=Summer Solstice / 姤)
    label: BilingualText;
    solarTerm: BilingualText;
  };
}

export interface HexagramComputed extends HexagramRaw {
  /** Bottom-to-top 6 lines [y1, y2, y3, y4, y5, y6] */
  lines: [Bit, Bit, Bit, Bit, Bit, Bit];
  /** Binary string reading bottom-to-top */
  binaryBottomUp: string;
  /** Fu Xi decimal index 0..63 (Kun=0, Qian=63) */
  fuXiIndex: number;
  upperTrigram: Trigram;
  lowerTrigram: Trigram;
  /** Number of Yang (1) lines: 0..6 */
  yangCount: number;
  /** Number of Yin (0) lines: 0..6 */
  yinCount: number;
  /** Adjacent Yin↔Yang transitions (spatial frequency / complexity): 0..5 */
  alternationCount: number;
  /** Upper Yang minus Lower Yang: negative = rising convection, positive = stratified, 0 = balanced */
  energyGradient: number;
  /** Harmonic resonance pairs between inner (1,2,3) and outer (4,5,6): true if opposite polarity */
  resonancePairs: [boolean, boolean, boolean];
  /** Exact bitwise complement hexagram ID (错卦 / Phase Inversion) */
  cuoId: number;
  /** Exact bitwise reversed hexagram ID (综卦 / Mirror Reflection) */
  zongId: number;
  /** True if reading upside-down gives the exact same hexagram (8 mirror-invariant hexagrams) */
  isPalindromic: boolean;
  /** Exact nuclear core hexagram ID from lines [2,3,4] + [3,4,5] (互卦) */
  huId: number;
  /** 6 Single-line mutation neighbors [flip y1 .. flip y6] (之卦 / Hamming dist = 1) */
  zhiIds: [number, number, number, number, number, number];
  /** Dominant synthesized optical wavelength (nm) and hex color */
  dominantWavelengthNm: number;
  accentColor: string;
  /** Optical coherence index (0..1) derived from diffraction envelope */
  coherenceIndex: number;
  /** Precomputed 64-sample Fraunhofer diffraction intensity profile (normalized 0..1) */
  diffractionProfile: number[];
  /** Orbital phase angle in Fu Xi circle (0..360 deg) */
  orbitalAngleDeg: number;
}

export type TopologyMode = 'armillary' | 'matrix' | 'hypercube' | 'prism';

export type RelationType = 'cuo' | 'zong' | 'hu' | 'zhi' | 'seq';

export type DepthLevel = 1 | 2 | 3;

export type ScienceLens = 'optics' | 'math' | 'chemistry' | 'astronomy';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}
