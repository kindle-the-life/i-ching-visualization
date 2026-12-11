import { useState } from "react";
import {
  HEXAGRAMS,
  REL_COLORS,
  LINE_NAMES_EN,
  LINE_NAMES_ZH,
  choose,
  codonOf,
  hexByNum,
  relationsOf,
  rgbCss,
  type Hexagram,
} from "../lib/yijing";
import { useLang } from "../lib/lang";
import { Glyph, Chip } from "./ui";
import { cn } from "../utils/cn";

export function hexTitle(h: Hexagram, lang: "zh" | "en") {
  return lang === "zh" ? h.zh : h.en;
}

function RelButton({
  h,
  label,
  color,
  sub,
  onClick,
}: {
  h: Hexagram;
  label: string;
  color: string;
  sub?: string;
  onClick: () => void;
}) {
  const { lang } = useLang();
  return (
    <button
      onClick={onClick}
      className="group flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2 text-left transition hover:border-white/30 hover:bg-white/10"
    >
      <Glyph bits={h.lines} w={26} color={color} />
      <span className="min-w-0 leading-tight">
        <span className="block text-[10px] uppercase tracking-wider" style={{ color }}>
          {label}
        </span>
        <span className="block truncate text-[13px] text-white">
          <span className="font-cn">{h.zh}</span>
          {lang === "en" && <span className="ml-1 text-white/60">{h.en}</span>}
          {sub && <span className="ml-1 text-white/45">{sub}</span>}
        </span>
      </span>
    </button>
  );
}

export default function HexagramPanel({
  n,
  onSelect,
  compact = false,
  className,
}: {
  n: number;
  onSelect: (n: number) => void;
  compact?: boolean;
  className?: string;
}) {
  const { lang, tr } = useLang();
  const h = hexByNum(n);
  const rel = relationsOf(h);
  const [showOrig, setShowOrig] = useState(false);
  const kws = (lang === "zh" ? h.kz : h.ke).split("·").map((s) => s.trim());
  const lineNames = lang === "zh" ? LINE_NAMES_ZH : LINE_NAMES_EN;

  return (
    <div className={cn("space-y-4", className)}>
      {/* header */}
      <div className="flex items-start gap-4">
        <div className="rounded-xl border border-white/10 bg-black/30 p-3">
          <Glyph bits={h.lines} w={compact ? 56 : 70} glow />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs tracking-widest text-[#f3c969]/80">
            {tr(`第 ${h.n} 卦`, `Hexagram ${h.n}`)}
          </div>
          {lang === "zh" ? (
            <>
              <h3 className="font-cn text-4xl font-extrabold leading-tight text-white">{h.zh}</h3>
              <div className="text-sm text-white/60">
                {h.py} · {h.en}
              </div>
            </>
          ) : (
            <>
              <h3 className="text-2xl font-bold leading-tight text-white">{h.en}</h3>
              <div className="text-sm text-white/60">
                <span className="font-cn text-base text-white/85">{h.zh}</span> · {h.py}
              </div>
            </>
          )}
        </div>
      </div>

      {/* trigrams */}
      <div className="grid grid-cols-2 gap-2 text-sm">
        {[
          { k: tr("上卦", "Upper"), t: h.upper },
          { k: tr("下卦", "Lower"), t: h.lower },
        ].map(({ k, t }) => (
          <div key={k} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
            <span className="text-2xl leading-none" style={{ color: t.color }}>
              {t.symbol}
            </span>
            <div className="leading-tight">
              <div className="text-[10px] uppercase tracking-wider text-white/45">{k}</div>
              <div className="text-white/90">
                {lang === "zh" ? (
                  <>
                    <span className="font-cn">{t.zh}</span> · {t.natureZh}
                  </>
                ) : (
                  <>
                    {t.en} <span className="font-cn text-white/60">{t.zh}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="text-[13px] text-white/55">
        {lang === "zh"
          ? `卦象：上为${h.upper.natureZh}（${h.upper.zh}），下为${h.lower.natureZh}（${h.lower.zh}），即${h.upper.natureZh}在${h.lower.natureZh}之上。`
          : `Image: ${h.upper.en} above, ${h.lower.en} below.`}
      </p>

      <div className="flex flex-wrap gap-1.5">
        {kws.map((k) => (
          <Chip key={k} className="border-[#f3c969]/30 bg-[#f3c969]/10 text-[#f3c969]">
            {k}
          </Chip>
        ))}
      </div>

      <div className="space-y-3 text-[15px] leading-relaxed">
        <p className="text-white/90">{lang === "zh" ? h.mz : h.me}</p>
        <p className="rounded-lg border-l-2 border-[#5eead4] bg-[#5eead4]/[0.07] px-3 py-2 text-white/80">
          <span className="mr-1 text-[#5eead4]">✦ {tr("启示", "Takeaway")}:</span>
          {lang === "zh" ? h.az : h.ae}
        </p>
      </div>

      {/* original text */}
      <div>
        <button
          onClick={() => setShowOrig((s) => !s)}
          className="text-xs font-medium text-[#f3c969]/90 underline-offset-4 hover:underline"
        >
          {showOrig ? "▾" : "▸"} {tr("查看原文（卦辞 · 大象）", "Show original text (Judgment · Image) in classical Chinese")}
        </button>
        {showOrig && (
          <div className="font-cn mt-2 space-y-2 rounded-lg bg-black/30 p-3 text-[15px] leading-loose text-white/85">
            <div>
              <span className="mr-2 text-xs text-white/45">{tr("卦辞", "Judgment")}</span>
              {h.j}
            </div>
            <div>
              <span className="mr-2 text-xs text-white/45">{tr("大象", "Image")}</span>
              {h.im}
            </div>
          </div>
        )}
      </div>

      {/* science lens */}
      <div className="rounded-xl border border-white/10 bg-black/25 p-3 text-[13px] text-white/70">
        <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5eead4]">
          {tr("科学视角", "Science lens")}
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
          <div>
            {tr("二进制（下→上）", "Binary (bottom→top)")}: <span className="font-mono text-white">{h.lines}</span>{" "}
            <span className="text-white/45">= {h.value}</span>
          </div>
          <div className="flex items-center gap-1.5">
            {tr("光色", "Light")}:
            <span className="inline-block h-3.5 w-3.5 rounded-sm border border-white/30" style={{ background: rgbCss(h.lines) }} />
            <span className="font-mono text-white/45">{rgbCss(h.lines).replace(/rgb|\(|\)/g, "")}</span>
          </div>
          <div>
            {tr("阳爻数", "Yang lines")}: <span className="text-white">{h.yang}</span>
          </div>
          <div>
            {tr("微观态数", "Microstates")}: <span className="text-white">C(6,{h.yang}) = {choose(6, h.yang)}</span>
          </div>
          <div className="col-span-2">
            {tr("对应密码子（示意）", "Codon (illustrative)")}: <span className="font-mono text-white">{codonOf(h.lines)}</span>
          </div>
        </div>
      </div>

      {/* relations */}
      <div>
        <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">
          {tr("卦与卦的关系（点击跳转）", "Relations (click to jump)")}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <RelButton
            h={rel.complement}
            color={REL_COLORS.complement}
            label={tr("错 · 全反", "Complement")}
            onClick={() => onSelect(rel.complement.n)}
          />
          <RelButton
            h={rel.reverse}
            color={REL_COLORS.reverse}
            label={tr("综 · 倒转", "Reverse")}
            sub={rel.reverse.n === h.n ? tr("(自身)", "(itself)") : undefined}
            onClick={() => onSelect(rel.reverse.n)}
          />
          <RelButton
            h={rel.nuclear}
            color={REL_COLORS.nuclear}
            label={tr("互 · 内核", "Nuclear")}
            sub={rel.nuclear.n === h.n ? tr("(自身)", "(itself)") : undefined}
            onClick={() => onSelect(rel.nuclear.n)}
          />
        </div>
        <div className="mt-3 mb-1.5 text-[11px] text-white/50">
          {tr("变卦：只改变一条爻，就走到相邻的一卦", "Change just one line and you step to a neighbour:")}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {rel.neighbors.map(({ line, hex }) => (
            <RelButton
              key={line}
              h={hex}
              color={REL_COLORS.neighbor}
              label={tr(`变${lineNames[line]}爻`, `Flip line ${lineNames[line]}`)}
              onClick={() => onSelect(hex.n)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/** 8×8 mini picker (rows = lower trigram, columns = upper trigram) */
export function HexPicker({ selected, onSelect }: { selected: number; onSelect: (n: number) => void }) {
  const { lang, tr } = useLang();
  const order = ["qian", "dui", "li", "zhen", "xun", "kan", "gen", "kun"];
  const tri = (id: string) => HEXAGRAMS.find((h) => h.upper.id === id)!.upper;
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-[10px] uppercase tracking-wider text-white/40">
        <span>{tr("行 = 下卦 · 列 = 上卦", "rows = lower · columns = upper")}</span>
      </div>
      <div className="grid gap-[3px]" style={{ gridTemplateColumns: "20px repeat(8, minmax(0, 1fr))" }}>
        <div />
        {order.map((id) => (
          <div key={id} className="text-center text-sm leading-none" style={{ color: tri(id).color }} title={tri(id).en}>
            {tri(id).symbol}
          </div>
        ))}
        {order.map((lo) => (
          <div key={lo} className="contents">
            <div className="flex items-center justify-center text-sm leading-none" style={{ color: tri(lo).color }}>
              {tri(lo).symbol}
            </div>
            {order.map((up) => {
              const h = HEXAGRAMS.find((x) => x.upper.id === up && x.lower.id === lo)!;
              const active = h.n === selected;
              return (
                <button
                  key={up}
                  onClick={() => onSelect(h.n)}
                  title={`${h.n}. ${h.zh} ${h.en}`}
                  className={cn(
                    "flex aspect-square items-center justify-center rounded-md border transition",
                    active
                      ? "border-[#f3c969] bg-[#f3c969]/20 shadow-[0_0_12px_rgba(243,201,105,0.5)]"
                      : "border-white/10 bg-white/[0.04] hover:border-white/40 hover:bg-white/10"
                  )}
                >
                  <Glyph bits={h.lines} w={16} color={active ? "#ffe39a" : "#d9d3c0"} />
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-1 text-[10px] text-white/35">
        {lang === "zh" ? "顺序：乾 兑 离 震 巽 坎 艮 坤（先天八卦序）" : "Order: Heaven, Lake, Fire, Thunder, Wind, Water, Mountain, Earth"}
      </div>
    </div>
  );
}
