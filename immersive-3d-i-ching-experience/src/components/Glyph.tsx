import { type CSSProperties } from "react";

interface Props {
  value: number;
  lines?: number;
  className?: string;
  color?: string;
}

export default function Glyph({
  value,
  lines = 6,
  className = "",
  color,
}: Props) {
  return (
    <span
      className={`hex-glyph ${className}`}
      aria-hidden="true"
      style={color ? ({ "--glyph-color": color } as CSSProperties) : undefined}
    >
      {Array.from({ length: lines }, (_, index) => {
        const yang = (value >> (lines - 1 - index)) & 1;
        return (
          <span className={`glyph-line ${yang ? "yang" : "yin"}`} key={index}>
            <i />
            <i />
          </span>
        );
      })}
    </span>
  );
}
