import { HEXAGRAMS_PART_1 } from '../data/hexagramsPart1';
import { HEXAGRAMS_PART_2 } from '../data/hexagramsPart2';
import { TRIGRAMS, TRIGRAM_ORDER_FUXI } from '../data/trigrams';
import {
  Bit,
  HexagramComputed,
  HexagramRaw,
  TopologyMode,
  Vec3
} from '../types/iching';

const ALL_RAW: HexagramRaw[] = [...HEXAGRAMS_PART_1, ...HEXAGRAMS_PART_2];

/**
 * Compute real 1D Fraunhofer optical diffraction / interference intensity profile
 * from a 6-bit Yin/Yang aperture transmission function.
 * Yang (1) = wide coherent transmitting slit, Yin (0) = split dual-subslit with π/2 phase offset.
 */
export function computeDiffractionProfile(
  lines: readonly Bit[],
  samples = 64
): { profile: number[]; coherence: number } {
  const profile: number[] = [];
  let maxVal = 0;
  let peakEnergy = 0;
  let totalEnergy = 0;

  for (let s = 0; s < samples; s++) {
    // Angular spatial frequency u in [-3.2*pi, +3.2*pi]
    const norm = (s / (samples - 1)) * 2 - 1;
    const u = norm * Math.PI * 3.2;

    let re = 0;
    let im = 0;

    for (let i = 0; i < 6; i++) {
      // Position of line i centered around 0: -2.5 .. +2.5
      const pos = i - 2.5;
      const bit = lines[i];

      if (bit === 1) {
        // Continuous Yang coherent bar: stronger amplitude, zero internal split
        const amp = 1.0;
        const phase = u * pos;
        re += amp * Math.cos(phase);
        im += amp * Math.sin(phase);
      } else {
        // Yin dual-slit aperture: split sub-sources at pos ± 0.24 with subtle phase modulation
        const subAmp = 0.44;
        const p1 = u * (pos - 0.24) + 0.35;
        const p2 = u * (pos + 0.24) - 0.35;
        re += subAmp * (Math.cos(p1) + Math.cos(p2));
        im += subAmp * (Math.sin(p1) + Math.sin(p2));
      }
    }

    // Single-element sinc envelope for physical realism
    const sincArg = u * 0.22;
    const env = Math.abs(sincArg) < 1e-4 ? 1 : Math.sin(sincArg) / sincArg;
    const intensity = (re * re + im * im) * env * env;

    profile.push(intensity);
    if (intensity > maxVal) maxVal = intensity;
    totalEnergy += intensity;
    if (Math.abs(norm) < 0.22) peakEnergy += intensity;
  }

  const normalized = profile.map((v) => (maxVal > 0 ? v / maxVal : 0));
  // Coherence metric reflects central constructive concentration (0.28..0.98)
  const rawCoherence = totalEnergy > 0 ? peakEnergy / totalEnergy : 0.5;
  const coherence = Math.min(0.98, Math.max(0.24, rawCoherence * 1.45));

  return { profile: normalized, coherence };
}

function linesToFuXiIndex(lines: readonly Bit[]): number {
  // Bottom-to-top [b0, b1, b2, b3, b4, b5] -> b0*32 + ... + b5 (Kun=0, Qian=63)
  return (
    lines[0] * 32 +
    lines[1] * 16 +
    lines[2] * 8 +
    lines[3] * 4 +
    lines[4] * 2 +
    lines[5]
  );
}

function blendHexColors(hexA: string, hexB: string, t = 0.5): string {
  const a = parseInt(hexA.replace('#', ''), 16);
  const b = parseInt(hexB.replace('#', ''), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

/** Compute Fu Xi orbital angle (degrees, 0° = top Summer Solstice Qian, 180° = bottom Winter Solstice) */
function computeFuXiCircleAngleDeg(fuXiIndex: number): number {
  // Shao Yong Circular Arrangement:
  // Ascending East/Left half (fuXi 32..63): Fu (32) near bottom -> climbs to Qian (63) near top
  // Descending West/Right half (fuXi 31..0): Gou (31) near top -> descends to Kun (0) near bottom
  const step = 360 / 64;
  if (fuXiIndex >= 32) {
    // 32 -> 180 + step/2 .. 63 -> 360 - step/2
    const k = fuXiIndex - 32; // 0..31
    return (180 + step * (k + 0.5)) % 360;
  } else {
    // 31 -> 0 + step/2 .. 0 -> 180 - step/2
    const k = 31 - fuXiIndex; // 0..31
    return (step * (k + 0.5)) % 360;
  }
}

function buildHexagrams(): HexagramComputed[] {
  // Pass 1: Build lookup table from 6-bit key -> King Wen ID
  const bitsToId = new Map<string, number>();

  const preliminary = ALL_RAW.map((raw) => {
    const lowerT = TRIGRAMS[raw.lower];
    const upperT = TRIGRAMS[raw.upper];
    const lines: [Bit, Bit, Bit, Bit, Bit, Bit] = [
      lowerT.lines[0],
      lowerT.lines[1],
      lowerT.lines[2],
      upperT.lines[0],
      upperT.lines[1],
      upperT.lines[2]
    ];
    const key = lines.join('');
    bitsToId.set(key, raw.id);
    return { raw, lowerT, upperT, lines, key };
  });

  // Pass 2: Compute exact mathematical relations & optical signatures
  return preliminary.map(({ raw, lowerT, upperT, lines, key }) => {
    const cuoBits = lines.map((b) => (b === 1 ? 0 : 1)) as Bit[];
    const zongBits = [...lines].reverse() as Bit[];
    const huBits: Bit[] = [
      lines[1],
      lines[2],
      lines[3],
      lines[2],
      lines[3],
      lines[4]
    ];

    const cuoId = bitsToId.get(cuoBits.join('')) ?? raw.id;
    const zongId = bitsToId.get(zongBits.join('')) ?? raw.id;
    const huId = bitsToId.get(huBits.join('')) ?? raw.id;

    const zhiIds = lines.map((_, idx) => {
      const flipped = [...lines];
      flipped[idx] = flipped[idx] === 1 ? 0 : 1;
      return bitsToId.get(flipped.join('')) ?? raw.id;
    }) as [number, number, number, number, number, number];

    const yangCount = lines.reduce<number>((sum, b) => sum + b, 0);
    const yinCount = 6 - yangCount;
    let alternationCount = 0;
    for (let i = 0; i < 5; i++) {
      if (lines[i] !== lines[i + 1]) alternationCount++;
    }

    const lowerYang = lines[0] + lines[1] + lines[2];
    const upperYang = lines[3] + lines[4] + lines[5];
    const energyGradient = upperYang - lowerYang;

    const resonancePairs: [boolean, boolean, boolean] = [
      lines[0] !== lines[3],
      lines[1] !== lines[4],
      lines[2] !== lines[5]
    ];

    const fuXiIndex = linesToFuXiIndex(lines);
    const { profile, coherence } = computeDiffractionProfile(lines, 64);

    const dominantWavelengthNm = Math.round(
      (upperT.optics.wavelengthNm * 0.55 + lowerT.optics.wavelengthNm * 0.45)
    );
    const accentColor = blendHexColors(
      lowerT.optics.colorHex,
      upperT.optics.colorHex,
      0.52
    );

    const orbitalAngleDeg = computeFuXiCircleAngleDeg(fuXiIndex);

    return {
      ...raw,
      lines,
      binaryBottomUp: key,
      fuXiIndex,
      upperTrigram: upperT,
      lowerTrigram: lowerT,
      yangCount,
      yinCount,
      alternationCount,
      energyGradient,
      resonancePairs,
      cuoId,
      zongId,
      isPalindromic: zongId === raw.id,
      huId,
      zhiIds,
      dominantWavelengthNm,
      accentColor,
      coherenceIndex: coherence,
      diffractionProfile: profile,
      orbitalAngleDeg
    };
  });
}

export const HEXAGRAMS: HexagramComputed[] = buildHexagrams();

export const HEXAGRAM_BY_ID: Record<number, HexagramComputed> = HEXAGRAMS.reduce(
  (acc, h) => {
    acc[h.id] = h;
    return acc;
  },
  {} as Record<number, HexagramComputed>
);

export const HEXAGRAM_BY_BITS: Record<string, HexagramComputed> = HEXAGRAMS.reduce(
  (acc, h) => {
    acc[h.binaryBottomUp] = h;
    return acc;
  },
  {} as Record<string, HexagramComputed>
);

/** Look up hexagram from any 6-bit bottom-to-top array */
export function findHexagramByLines(lines: readonly Bit[]): HexagramComputed {
  return HEXAGRAM_BY_BITS[lines.join('')] ?? HEXAGRAM_BY_ID[1];
}

/**
 * Compute 3D spatial positions for all 64 hexagrams under each of the 4 scientific topologies.
 */
export function computeTopologyPositions(mode: TopologyMode): Record<number, Vec3> {
  const positions: Record<number, Vec3> = {};

  if (mode === 'armillary') {
    // 1. Optical Armillary Sphere (Fu Xi Circular Harmonic Wave Ring)
    // Placed along an equatorial celestial ring where every Cuo-Gua sits diametrically opposite (180°),
    // and vertical height encodes Yang energy (0..6) forming a breathtaking 3D harmonic crown.
    const radius = 13.8;
    for (const h of HEXAGRAMS) {
      const rad = ((h.orbitalAngleDeg - 90) * Math.PI) / 180;
      // Subtle radial breathing based on alternation frequency for depth separation
      const r = radius + (h.alternationCount - 2.5) * 0.45;
      const x = Math.cos(rad) * r;
      const z = Math.sin(rad) * r;
      const y = (h.yangCount - 3) * 1.45 + Math.sin(rad * 2) * 0.55;
      positions[h.id] = { x, y, z };
    }
    return positions;
  }

  if (mode === 'matrix') {
    // 2. 8×8 Optical Interference Matrix (Lower Trigram X × Upper Trigram Z)
    // Pure doubled hexagrams (diagonal) rise gently like constructive interference peaks.
    const spacing = 2.75;
    for (const h of HEXAGRAMS) {
      const col = TRIGRAM_ORDER_FUXI.indexOf(h.lower); // 0..7
      const row = TRIGRAM_ORDER_FUXI.indexOf(h.upper); // 0..7
      const x = (col - 3.5) * spacing;
      const z = (row - 3.5) * spacing;
      const isPure = h.upper === h.lower;
      const resonanceCount = h.resonancePairs.filter(Boolean).length;
      const y =
        (h.yangCount - 3) * 0.55 +
        (isPure ? 1.85 : 0) +
        (resonanceCount === 3 ? 0.8 : 0);
      positions[h.id] = { x, y, z };
    }
    return positions;
  }

  if (mode === 'hypercube') {
    // 3. 6D Boolean Hypercube Q6 Projection (7 Binomial Energy Shells: 1-6-15-20-15-6-1)
    const buckets: Record<number, HexagramComputed[]> = {
      0: [],
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
      6: []
    };
    for (const h of HEXAGRAMS) {
      buckets[h.yangCount].push(h);
    }

    const shellConfig: Record<number, { y: number; r: number }> = {
      0: { y: -9.6, r: 0 },
      1: { y: -6.4, r: 5.8 },
      2: { y: -3.2, r: 9.8 },
      3: { y: 0.0, r: 12.2 },
      4: { y: 3.2, r: 9.8 },
      5: { y: 6.4, r: 5.8 },
      6: { y: 9.6, r: 0 }
    };

    for (let k = 0; k <= 6; k++) {
      // Sort nodes within each shell by orbital angle to keep Hamming-1 neighbors close
      const list = buckets[k].sort((a, b) => a.orbitalAngleDeg - b.orbitalAngleDeg);
      const { y, r } = shellConfig[k];
      list.forEach((h, idx) => {
        if (list.length === 1) {
          positions[h.id] = { x: 0, y, z: 0 };
        } else {
          const angle = (idx / list.length) * Math.PI * 2 + (k % 2) * 0.16;
          positions[h.id] = {
            x: Math.cos(angle) * r,
            y: y + Math.sin(angle * 3) * 0.25,
            z: Math.sin(angle) * r
          };
        }
      });
    }
    return positions;
  }

  // 4. 'prism': Spectral Energy × Chiral Mirror Axis
  // Central vertical spine (x = 0) holds the 8 mirror-invariant (palindromic) hexagrams.
  // All 28 chiral Zong pairs sit symmetrically at (-x, y, z) and (+x, y, z) across the mirror plane!
  const palindromes = HEXAGRAMS.filter((h) => h.isPalindromic).sort(
    (a, b) => a.yangCount - b.yangCount || a.dominantWavelengthNm - b.dominantWavelengthNm
  );
  palindromes.forEach((h, i) => {
    const t = (i / (palindromes.length - 1)) * 2 - 1; // -1..1
    positions[h.id] = {
      x: 0,
      y: t * 9.2,
      z: Math.cos(t * Math.PI * 0.5) * 1.4
    };
  });

  const visited = new Set<number>(palindromes.map((h) => h.id));
  const chiralPairs: [HexagramComputed, HexagramComputed][] = [];
  for (const h of HEXAGRAMS) {
    if (visited.has(h.id)) continue;
    const partner = HEXAGRAM_BY_ID[h.zongId];
    visited.add(h.id);
    visited.add(partner.id);
    chiralPairs.push([h, partner]);
  }

  // Sort chiral pairs by wavelength & energy gradient for clean chromatic prism layout
  chiralPairs.sort(
    (a, b) =>
      a[0].yangCount - b[0].yangCount ||
      a[0].dominantWavelengthNm - b[0].dominantWavelengthNm
  );

  chiralPairs.forEach(([left, right], idx) => {
    const layer = Math.floor(idx / 7); // 0..3
    const posInLayer = idx % 7; // 0..6
    const y = (posInLayer - 3) * 2.55 + (layer - 1.5) * 0.35;
    const z = (layer - 1.5) * 4.4;
    const xDist = 4.6 + (left.alternationCount * 1.35) + (layer % 2) * 1.2;

    positions[left.id] = { x: -xDist, y, z };
    positions[right.id] = { x: xDist, y, z };
  });

  return positions;
}

/** Precompute all 192 unique Hamming-distance-1 edges of the 6D Hypercube Q6 */
export const HYPERCUBE_EDGES: [number, number][] = (() => {
  const edges: [number, number][] = [];
  const seen = new Set<string>();
  for (const h of HEXAGRAMS) {
    for (const neighborId of h.zhiIds) {
      const a = Math.min(h.id, neighborId);
      const b = Math.max(h.id, neighborId);
      const key = `${a}-${b}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([a, b]);
      }
    }
  }
  return edges;
})();
