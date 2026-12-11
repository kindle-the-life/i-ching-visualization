export type TrigramId = "qian" | "dui" | "li" | "zhen" | "xun" | "kan" | "gen" | "kun";

/** Raw, hand-written content of one hexagram (King Wen number n = 1..64). */
export interface RawHex {
  n: number;
  /** upper trigram */
  u: TrigramId;
  /** lower trigram */
  l: TrigramId;
  zh: string;
  py: string;
  en: string;
  /** 卦辞 – the Judgment (classical Chinese) */
  j: string;
  /** 大象 – the Image (classical Chinese) */
  im: string;
  /** keywords zh / en, separated by · */
  kz: string;
  ke: string;
  /** meaning zh / en */
  mz: string;
  me: string;
  /** advice zh / en */
  az: string;
  ae: string;
}
