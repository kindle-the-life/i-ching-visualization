import { HEXAGRAMS, HEX_FUXI, TRIGRAMS, rgbLevels, choose } from "./yijing";

export type LayoutId = "cube" | "circle" | "square" | "helix" | "levels" | "rgb";
export type V3 = [number, number, number];

export const LAYOUT_IDS: LayoutId[] = ["cube", "circle", "square", "helix", "levels", "rgb"];

const corner = (bits: string): V3 => [bits[0] === "1" ? 1 : -1, bits[1] === "1" ? 1 : -1, bits[2] === "1" ? 1 : -1];

/** Camera start position for each layout (looking at the origin). */
export const LAYOUT_CAM: Record<LayoutId, V3> = {
  cube: [16, 11, 24],
  circle: [0, 3, 38],
  square: [0, 17, 17],
  helix: [28, 7, 28],
  levels: [15, 5, 22],
  rgb: [18, 12, 26],
};

/** Returns positions indexed by (King Wen number - 1). */
export function computeLayout(id: LayoutId): V3[] {
  const out: V3[] = new Array(64);
  switch (id) {
    case "cube": {
      for (const h of HEXAGRAMS) {
        const l = corner(h.lines.slice(0, 3));
        const u = corner(h.lines.slice(3, 6));
        out[h.n - 1] = [u[0] * 4.6 + l[0] * 1.25, u[1] * 4.6 + l[1] * 1.25, u[2] * 4.6 + l[2] * 1.25];
      }
      break;
    }
    case "circle": {
      const R = 12.5;
      // Shao Yong's round diagram: 乾→复 (fuxi 0..31) runs down the left side,
      // 姤→坤 (fuxi 32..63) runs down the right side, so every hexagram faces its complement.
      for (const h of HEXAGRAMS) {
        const left = h.fuxi < 32;
        const k = left ? h.fuxi : h.fuxi - 32;
        const a = ((k + 0.5) / 32) * Math.PI;
        const x = (left ? -1 : 1) * R * Math.sin(a);
        out[h.n - 1] = [x, R * Math.cos(a), (h.yang - 3) * 1.1];
      }
      break;
    }
    case "square": {
      const order = TRIGRAMS.map((t) => t.id);
      for (const h of HEXAGRAMS) {
        const col = order.indexOf(h.upper.id);
        const row = order.indexOf(h.lower.id);
        out[h.n - 1] = [(col - 3.5) * 1.75, (h.yang - 3) * 0.75, (row - 3.5) * 1.75];
      }
      break;
    }
    case "helix": {
      const R = 7.5;
      for (const h of HEXAGRAMS) {
        const p = Math.floor((h.n - 1) / 2);
        const a = (p * Math.PI * 2) / 8;
        const dy = h.n % 2 === 1 ? 0.62 : -0.62;
        out[h.n - 1] = [R * Math.cos(a), (p - 15.5) * 0.7 + dy, R * Math.sin(a)];
      }
      break;
    }
    case "levels": {
      for (let k = 0; k <= 6; k++) {
        const group = HEX_FUXI.filter((h) => h.yang === k);
        const cnt = group.length;
        const r = cnt === 1 ? 0 : Math.max(1.9, (cnt * 1.35) / (Math.PI * 2));
        group.forEach((h, j) => {
          const a = (j / cnt) * Math.PI * 2;
          out[h.n - 1] = [r * Math.cos(a), (k - 3) * 3.1, r * Math.sin(a)];
        });
      }
      break;
    }
    case "rgb": {
      for (const h of HEXAGRAMS) {
        const [r, g, b] = rgbLevels(h.lines);
        out[h.n - 1] = [(r - 1.5) * 3.3, (g - 1.5) * 3.3, (b - 1.5) * 3.3];
      }
      break;
    }
  }
  return out;
}

/** Optional polylines through the layout (indices n-1) */
export function layoutPath(id: LayoutId): number[][] | null {
  if (id === "circle") {
    const idx = HEX_FUXI.map((h) => h.n - 1);
    return [idx.slice(0, 32), idx.slice(32)];
  }
  if (id === "helix") return [HEXAGRAMS.map((h) => h.n - 1)];
  return null;
}

/** all hypercube edges: pairs of (n-1) indices differing in exactly one line, with the line index */
export function hypercubeEdges(): { a: number; b: number; line: number }[] {
  const res: { a: number; b: number; line: number }[] = [];
  const byVal = new Map(HEXAGRAMS.map((h) => [h.value, h]));
  for (const h of HEXAGRAMS) {
    for (let i = 0; i < 6; i++) {
      const bit = 5 - i; // line i (0 = bottom) is bit (5 - i)
      const v2 = h.value ^ (1 << bit);
      if (v2 > h.value) {
        const o = byVal.get(v2)!;
        res.push({ a: h.n - 1, b: o.n - 1, line: i });
      }
    }
  }
  return res;
}

export const LEVEL_COUNTS = [0, 1, 2, 3, 4, 5, 6].map((k) => choose(6, k));
