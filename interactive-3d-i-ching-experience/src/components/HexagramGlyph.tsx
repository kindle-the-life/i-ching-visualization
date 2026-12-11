import React from 'react';
import { Bit } from '../types/iching';

interface HexagramGlyphProps {
  /** Bottom-to-top lines: index 0 is bottom (Line 1), last index is top */
  lines: readonly Bit[];
  size?: 'xs' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onToggleLine?: (lineIndex: number) => void;
  highlightedIndex?: number | null;
  changedIndices?: number[];
  className?: string;
}

const SIZE_MAP = {
  xs: { width: 22, barH: 2.2, gapY: 2.2, splitGap: 4 },
  sm: { width: 32, barH: 3.2, gapY: 3.2, splitGap: 6 },
  md: { width: 52, barH: 5.0, gapY: 4.8, splitGap: 9 },
  lg: { width: 82, barH: 7.0, gapY: 7.0, splitGap: 14 }
};

export const HexagramGlyph: React.FC<HexagramGlyphProps> = ({
  lines,
  size = 'md',
  interactive = false,
  onToggleLine,
  highlightedIndex = null,
  changedIndices = [],
  className = ''
}) => {
  const cfg = SIZE_MAP[size];
  const count = lines.length;
  const totalHeight = count * cfg.barH + (count - 1) * cfg.gapY + 4;
  // Render top-to-bottom visually (index count-1 down to 0)
  const indicesTopDown = Array.from({ length: count }, (_, i) => count - 1 - i);

  return (
    <svg
      width={cfg.width}
      height={totalHeight}
      viewBox={`0 0 ${cfg.width} ${totalHeight}`}
      className={`select-none overflow-visible ${className}`}
      aria-label="Hexagram optical lines"
    >
      <defs>
        <linearGradient id="yangBarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#CFA055" />
          <stop offset="50%" stopColor="#F5D38E" />
          <stop offset="100%" stopColor="#CFA055" />
        </linearGradient>
        <linearGradient id="yinBarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3E8F8C" />
          <stop offset="50%" stopColor="#72D0CB" />
          <stop offset="100%" stopColor="#3E8F8C" />
        </linearGradient>
        <linearGradient id="changedBarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#E06C59" />
          <stop offset="50%" stopColor="#FF9D85" />
          <stop offset="100%" stopColor="#E06C59" />
        </linearGradient>
      </defs>

      {indicesTopDown.map((lineIdx, visualRow) => {
        const bit = lines[lineIdx];
        const y = 2 + visualRow * (cfg.barH + cfg.gapY);
        const isChanged = changedIndices.includes(lineIdx);
        const isHighlighted = highlightedIndex === lineIdx;
        const fill = isChanged
          ? 'url(#changedBarGrad)'
          : bit === 1
          ? 'url(#yangBarGrad)'
          : 'url(#yinBarGrad)';
        const segW = (cfg.width - cfg.splitGap) / 2;

        return (
          <g
            key={lineIdx}
            onClick={interactive && onToggleLine ? () => onToggleLine(lineIdx) : undefined}
            className={
              interactive
                ? 'cursor-pointer transition-opacity duration-150 hover:opacity-100'
                : ''
            }
            style={{
              filter: isHighlighted || isChanged
                ? 'drop-shadow(0 0 6px rgba(245, 211, 142, 0.7))'
                : undefined
            }}
          >
            {/* Invisible hit area for easy clicking */}
            {interactive && (
              <rect
                x={-4}
                y={y - cfg.gapY / 2}
                width={cfg.width + 8}
                height={cfg.barH + cfg.gapY}
                fill="transparent"
              />
            )}

            {bit === 1 ? (
              <rect
                x={0}
                y={y}
                width={cfg.width}
                height={cfg.barH}
                rx={cfg.barH / 2}
                fill={fill}
              />
            ) : (
              <>
                <rect
                  x={0}
                  y={y}
                  width={segW}
                  height={cfg.barH}
                  rx={cfg.barH / 2}
                  fill={fill}
                />
                <rect
                  x={segW + cfg.splitGap}
                  y={y}
                  width={segW}
                  height={cfg.barH}
                  rx={cfg.barH / 2}
                  fill={fill}
                />
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
};
