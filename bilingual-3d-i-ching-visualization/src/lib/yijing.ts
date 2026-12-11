import { HEX_PART1 } from "../data/hex1";
import { HEX_PART2 } from "../data/hex2";
import type { RawHex, TrigramId } from "../data/types";

export type { TrigramId };

/* ------------------------------------------------------------------ */
/* Trigrams (八卦)                                                      */
/* ------------------------------------------------------------------ */

export interface Trigram {
  id: TrigramId;
  zh: string;
  py: string;
  /** English nature name */
  en: string;
  natureZh: string;
  symbol: string;
  /** bottom → top, '1' = yang (solid), '0' = yin (broken) */
  bits: string;
  attrZh: string;
  attrEn: string;
  famZh: string;
  famEn: string;
  physZh: string;
  physEn: string;
  /** distinct display colour for "by trigram" colour mode */
  color: string;
}

/** Fuxi (先天) order: 乾 兑 离 震 巽 坎 艮 坤 */
export const TRIGRAMS: Trigram[] = [
  {
    id: "qian", zh: "乾", py: "Qián", en: "Heaven", natureZh: "天", symbol: "☰", bits: "111",
    attrZh: "刚健", attrEn: "Strong, creative", famZh: "父", famEn: "Father",
    physZh: "纯粹的能量与创造力：像持续输出的光源，所有开关全部打开，向外辐射、推动一切。",
    physEn: "Pure, unbroken energy: like a source with every switch on, radiating and driving everything forward.",
    color: "#ffd36e",
  },
  {
    id: "dui", zh: "兑", py: "Duì", en: "Lake", natureZh: "泽", symbol: "☱", bits: "110",
    attrZh: "喜悦", attrEn: "Joyful, open", famZh: "少女", famEn: "Youngest daughter",
    physZh: "平静的湖面像一面镜子：反射光线、传递涟漪，象征交流、分享与喜悦。",
    physEn: "A calm lake is a mirror: it reflects light and carries ripples, a symbol of communication and joy.",
    color: "#58d1ff",
  },
  {
    id: "li", zh: "离", py: "Lí", en: "Fire", natureZh: "火", symbol: "☲", bits: "101",
    attrZh: "光明", attrEn: "Bright, clinging", famZh: "中女", famEn: "Middle daughter",
    physZh: "燃烧同时放出光与热：火焰必须依附燃料才能存在，是光、热与能量转化的日常图像。",
    physEn: "Combustion gives off light and heat. A flame must cling to its fuel: an everyday picture of energy conversion.",
    color: "#ff6b4a",
  },
  {
    id: "zhen", zh: "震", py: "Zhèn", en: "Thunder", natureZh: "雷", symbol: "☳", bits: "100",
    attrZh: "震动", attrEn: "Arousing, moving", famZh: "长男", famEn: "Eldest son",
    physZh: "闪电与雷声：储存的电荷突然放电，产生冲击波，象征事物的启动与爆发。",
    physEn: "Lightning and thunder: stored charge discharges suddenly and sends out a shock wave, a symbol of starting and breaking out.",
    color: "#b583ff",
  },
  {
    id: "xun", zh: "巽", py: "Xùn", en: "Wind", natureZh: "风", symbol: "☴", bits: "011",
    attrZh: "渗入", attrEn: "Gentle, penetrating", famZh: "长女", famEn: "Eldest daughter",
    physZh: "气压差驱动的空气流动：看不见却无孔不入，以温和而持续的方式改变环境。",
    physEn: "Air driven by pressure differences: invisible yet penetrating, reshaping the environment gently and persistently.",
    color: "#9be564",
  },
  {
    id: "kan", zh: "坎", py: "Kǎn", en: "Water", natureZh: "水", symbol: "☵", bits: "010",
    attrZh: "险陷", attrEn: "Abysmal, flowing", famZh: "中男", famEn: "Middle son",
    physZh: "水往低处流，遇阻则绕：流体在重力下沿着阻力最小的路径前进，既是险阻也是滋养。",
    physEn: "Water flows downhill and around obstacles, following the path of least resistance: both danger and nourishment.",
    color: "#4a7dff",
  },
  {
    id: "gen", zh: "艮", py: "Gèn", en: "Mountain", natureZh: "山", symbol: "☶", bits: "001",
    attrZh: "静止", attrEn: "Still, resting", famZh: "少男", famEn: "Youngest son",
    physZh: "巨大的惯性与稳定：蓄积着势能而安然不动，像处于稳定平衡的物体。",
    physEn: "Great inertia and stability: stored potential energy resting in a stable equilibrium.",
    color: "#c49a6c",
  },
  {
    id: "kun", zh: "坤", py: "Kūn", en: "Earth", natureZh: "地", symbol: "☷", bits: "000",
    attrZh: "柔顺", attrEn: "Receptive, yielding", famZh: "母", famEn: "Mother",
    physZh: "承载一切的物质基础：被动接收、孕育万物，像基态，能量最低、最稳定的底座。",
    physEn: "The material ground that receives and bears everything, like a ground state: the lowest-energy, most stable base.",
    color: "#8f94a3",
  },
];

export const TRI_BY_ID = Object.fromEntries(TRIGRAMS.map((t) => [t.id, t])) as Record<TrigramId, Trigram>;
export const TRI_BY_BITS = Object.fromEntries(TRIGRAMS.map((t) => [t.bits, t])) as Record<string, Trigram>;

/** The 8 light colours produced by (R,G,B) = (bottom, middle, top) line. */
export const LIGHT_NAMES: Record<string, { zh: string; en: string }> = {
  "111": { zh: "白光", en: "White" },
  "110": { zh: "黄光", en: "Yellow" },
  "101": { zh: "品红光", en: "Magenta" },
  "100": { zh: "红光", en: "Red" },
  "011": { zh: "青光", en: "Cyan" },
  "010": { zh: "绿光", en: "Green" },
  "001": { zh: "蓝光", en: "Blue" },
  "000": { zh: "黑暗（无光）", en: "Black (no light)" },
};

export const triLightCss = (bits: string) =>
  `rgb(${bits[0] === "1" ? 255 : 0},${bits[1] === "1" ? 255 : 0},${bits[2] === "1" ? 255 : 0})`;

/* ------------------------------------------------------------------ */
/* Hexagrams (六十四卦)                                                  */
/* ------------------------------------------------------------------ */

export interface Hexagram extends RawHex {
  /** 6 chars of '0'/'1', bottom → top */
  lines: string;
  /** binary value, bottom line = most significant bit (坤 = 0, 乾 = 63) */
  value: number;
  /** position in Fuxi sequence, 乾 = 0 … 坤 = 63 */
  fuxi: number;
  /** number of yang lines */
  yang: number;
  upper: Trigram;
  lower: Trigram;
}

const RAW: RawHex[] = [...HEX_PART1, ...HEX_PART2];

export const HEXAGRAMS: Hexagram[] = RAW.map((r) => {
  const lower = TRI_BY_ID[r.l];
  const upper = TRI_BY_ID[r.u];
  const lines = lower.bits + upper.bits;
  const value = parseInt(lines, 2);
  return {
    ...r,
    lines,
    value,
    fuxi: 63 - value,
    yang: lines.split("").filter((c) => c === "1").length,
    upper,
    lower,
  };
});

const BY_LINES = new Map<string, Hexagram>(HEXAGRAMS.map((h) => [h.lines, h]));

export const hexByLines = (bits: string): Hexagram => BY_LINES.get(bits)!;
export const hexByNum = (n: number): Hexagram => HEXAGRAMS[n - 1];

/** Fuxi-ordered list (乾 … 坤) */
export const HEX_FUXI: Hexagram[] = [...HEXAGRAMS].sort((a, b) => a.fuxi - b.fuxi);

/* ---- relations ---- */

export const complementBits = (b: string) =>
  b
    .split("")
    .map((c) => (c === "1" ? "0" : "1"))
    .join("");
export const reverseBits = (b: string) => b.split("").reverse().join("");
export const nuclearBits = (b: string) => b.slice(1, 4) + b.slice(2, 5);
export const flipBit = (b: string, i: number) => b.slice(0, i) + (b[i] === "1" ? "0" : "1") + b.slice(i + 1);
export const hamming = (a: string, b: string) => {
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
  return d;
};

export interface Relations {
  complement: Hexagram; // 错卦
  reverse: Hexagram; // 综卦
  nuclear: Hexagram; // 互卦
  neighbors: { line: number; hex: Hexagram }[]; // 变卦 by flipping one line
}

export function relationsOf(h: Hexagram): Relations {
  return {
    complement: hexByLines(complementBits(h.lines)),
    reverse: hexByLines(reverseBits(h.lines)),
    nuclear: hexByLines(nuclearBits(h.lines)),
    neighbors: [0, 1, 2, 3, 4, 5].map((i) => ({ line: i, hex: hexByLines(flipBit(h.lines, i)) })),
  };
}

export const LINE_NAMES_ZH = ["初", "二", "三", "四", "五", "上"];
export const LINE_NAMES_EN = ["1st", "2nd", "3rd", "4th", "5th", "6th"];

/* ---- light / colour encoding: 2 bits per primary ---- */

/** (R,G,B) levels 0..3 – bottom pair = R, middle pair = G, top pair = B */
export function rgbLevels(bits: string): [number, number, number] {
  const p = (i: number) => (bits[i] === "1" ? 2 : 0) + (bits[i + 1] === "1" ? 1 : 0);
  return [p(0), p(2), p(4)];
}
export const rgbCss = (bits: string) => {
  const [r, g, b] = rgbLevels(bits);
  return `rgb(${r * 85},${g * 85},${b * 85})`;
};
export const rgbHexNum = (bits: string) => {
  const [r, g, b] = rgbLevels(bits);
  return ((r * 85) << 16) | ((g * 85) << 8) | (b * 85);
};

/** Line-pair names (四象) – index = 2*lower + upper */
export const PAIR_NAMES = [
  { zh: "太阴", en: "Greater Yin", bits: "00", base: "A" },
  { zh: "少阳", en: "Lesser Yang", bits: "01", base: "C" },
  { zh: "少阴", en: "Lesser Yin", bits: "10", base: "G" },
  { zh: "太阳", en: "Greater Yang", bits: "11", base: "T" },
];

/** Hexagram → DNA codon (illustrative mapping 00=A 01=C 10=G 11=T, so complement pairs match 错卦) */
export function codonOf(bits: string): string {
  const [r, g, b] = rgbLevels(bits);
  return PAIR_NAMES[r].base + PAIR_NAMES[g].base + PAIR_NAMES[b].base;
}

/* ---- combinatorics ---- */
export const choose = (n: number, k: number) => {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
};

/* ---- the twelve "sovereign" hexagrams (十二消息卦) ---- */
export const SOVEREIGN: { n: number; branch: string; monthZh: string; monthEn: string }[] = [
  { n: 24, branch: "子", monthZh: "12月", monthEn: "Dec" },
  { n: 19, branch: "丑", monthZh: "1月", monthEn: "Jan" },
  { n: 11, branch: "寅", monthZh: "2月", monthEn: "Feb" },
  { n: 34, branch: "卯", monthZh: "3月", monthEn: "Mar" },
  { n: 43, branch: "辰", monthZh: "4月", monthEn: "Apr" },
  { n: 1, branch: "巳", monthZh: "5月", monthEn: "May" },
  { n: 44, branch: "午", monthZh: "6月", monthEn: "Jun" },
  { n: 33, branch: "未", monthZh: "7月", monthEn: "Jul" },
  { n: 12, branch: "申", monthZh: "8月", monthEn: "Aug" },
  { n: 20, branch: "酉", monthZh: "9月", monthEn: "Sep" },
  { n: 23, branch: "戌", monthZh: "10月", monthEn: "Oct" },
  { n: 2, branch: "亥", monthZh: "11月", monthEn: "Nov" },
];

/* ---- UI palette ---- */
export const YANG_COLOR = "#f3c969";
export const YIN_COLOR = "#6f8cff";
export const LINE_PALETTE = ["#ff6b6b", "#ffa94d", "#ffe066", "#69db7c", "#4dabf7", "#b197fc"];
export const REL_COLORS = {
  complement: "#ff5d8f",
  reverse: "#4fd1ff",
  nuclear: "#7cffb2",
  neighbor: "#ffe08a",
};
