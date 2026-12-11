import type { ReactNode } from "react";
import { cn } from "../utils/cn";

/** Flat (DOM) hexagram / trigram glyph. bits: bottom → top, '1' = yang */
export function Glyph({
  bits,
  w = 44,
  color = "#f3c969",
  lineColor,
  onLine,
  className,
  glow = false,
}: {
  bits: string;
  w?: number;
  color?: string;
  lineColor?: (i: number) => string | undefined;
  onLine?: (i: number) => void;
  className?: string;
  glow?: boolean;
}) {
  const n = bits.length;
  const h = Math.max(2, Math.round(w * (n === 6 ? 0.11 : 0.15)));
  const gap = Math.max(2, Math.round(w * (n === 6 ? 0.07 : 0.1)));
  const brk = Math.round(w * 0.22);
  const rows = [];
  for (let i = n - 1; i >= 0; i--) {
    const c = lineColor?.(i) ?? color;
    const common = {
      background: c,
      height: h,
      boxShadow: glow ? `0 0 ${Math.round(w * 0.18)}px ${c}88` : undefined,
      borderRadius: Math.max(1, h / 3),
    } as const;
    rows.push(
      <div
        key={i}
        onClick={onLine ? () => onLine(i) : undefined}
        className={cn("flex w-full items-center", onLine && "cursor-pointer")}
        style={{ height: h, padding: onLine ? `${gap / 2}px 0` : 0, boxSizing: "content-box" }}
      >
        {bits[i] === "1" ? (
          <div className="w-full" style={common} />
        ) : (
          <>
            <div style={{ ...common, width: `calc(50% - ${brk / 2}px)` }} />
            <div style={{ width: brk }} />
            <div style={{ ...common, width: `calc(50% - ${brk / 2}px)` }} />
          </>
        )}
      </div>
    );
  }
  return (
    <div
      className={cn("flex flex-col", className)}
      style={{ width: w, gap: onLine ? 0 : gap }}
      aria-hidden
    >
      {rows}
    </div>
  );
}

export function Section({
  id,
  eyebrow,
  title,
  desc,
  children,
  className,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  desc?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("relative mx-auto w-full max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 md:py-24", className)}>
      <div className="mb-8 max-w-3xl md:mb-12">
        <div className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#f3c969]/80">
          <span className="h-px w-8 bg-[#f3c969]/60" />
          {eyebrow}
        </div>
        <h2 className="font-cn text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl">{title}</h2>
        {desc && <p className="mt-4 text-base leading-relaxed text-white/65 sm:text-lg">{desc}</p>}
      </div>
      {children}
    </section>
  );
}

export function Chip({ children, className, color }: { children: ReactNode; className?: string; color?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white/80",
        className
      )}
      style={color ? { borderColor: color + "66", color } : undefined}
    >
      {children}
    </span>
  );
}

export function Btn({
  active,
  children,
  onClick,
  className,
  title,
  disabled,
}: {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  title?: string;
  disabled?: boolean;
}) {
  return (
    <button
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-40",
        active
          ? "border-[#f3c969] bg-[#f3c969] text-[#1b1405] shadow-[0_0_18px_rgba(243,201,105,0.35)]"
          : "border-white/15 bg-white/5 text-white/80 hover:border-white/35 hover:bg-white/10",
        className
      )}
    >
      {children}
    </button>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("glass rounded-2xl", className)}>{children}</div>;
}

export function SciNote({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="rounded-xl border border-[#5eead4]/25 bg-[#5eead4]/[0.06] p-4 text-sm leading-relaxed text-white/75">
      <div className="mb-1 text-xs font-semibold uppercase tracking-widest text-[#5eead4]">{label}</div>
      {children}
    </div>
  );
}
