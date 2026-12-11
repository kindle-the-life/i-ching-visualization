import { useState } from "react";
import { Card, Glyph, Section, SciNote } from "./ui";
import { TRIGRAMS, hexByNum } from "../lib/yijing";
import { useLang } from "../lib/lang";
import { cn } from "../utils/cn";

const POSITIONS = [
  { zh: "上爻", en: "Line 6 · top", dz: "终点，也是「过头」的地方：盛极而衰", de: "The end, and the point of excess: too much turns around." },
  { zh: "五爻", en: "Line 5", dz: "最佳位置，如领袖之位，居中得正", de: "The best seat, the leader's place: central and strong." },
  { zh: "四爻", en: "Line 4", dz: "刚进入外部世界，靠近权力，需谨慎", de: "Just entering the outer world, near power: be careful." },
  { zh: "三爻", en: "Line 3", dz: "内部的顶点，转折与危机", de: "Top of the inner world: a turning point, a crisis." },
  { zh: "二爻", en: "Line 2", dz: "内部的中心，稳健而有作为", de: "Center of the inner world: steady and capable." },
  { zh: "初爻", en: "Line 1 · bottom", dz: "起点，潜伏的力量", de: "The beginning: hidden potential." },
];

function BarLine({ yang, color = "#f3c969", w = 120 }: { yang: boolean; color?: string; w?: number }) {
  return (
    <div className="flex items-center" style={{ width: w, height: 12 }}>
      {yang ? (
        <div className="h-full w-full rounded-sm" style={{ background: color, boxShadow: `0 0 10px ${color}66` }} />
      ) : (
        <>
          <div className="h-full rounded-sm" style={{ width: "40%", background: color, boxShadow: `0 0 10px ${color}66` }} />
          <div style={{ width: "20%" }} />
          <div className="h-full rounded-sm" style={{ width: "40%", background: color, boxShadow: `0 0 10px ${color}66` }} />
        </>
      )}
    </div>
  );
}

export default function Intro() {
  const { lang, tr } = useLang();
  const [yang, setYang] = useState(true);
  const tai = hexByNum(11);

  return (
    <Section
      id="intro"
      eyebrow={tr("01 · 先从一条线说起", "01 · START WITH ONE LINE")}
      title={tr("《易经》的全部符号，只用两种线", "The whole I Ching is built from just two lines")}
      desc={tr(
        "「易」的意思是「变化」。古人观察天地，发现万事万物都有两种相反又互相依存的状态：白天与黑夜、热与冷、动与静。他们用一条实线（阳）和一条断线（阴）来记录这种状态，再把线叠起来，就得到了描述整个世界变化的「语言」。",
        "'Yi' means 'change'. Ancient observers noticed that everything exists in two opposite but interdependent states: day and night, hot and cold, motion and rest. They recorded this with a solid line (yang) and a broken line (yin). Stack the lines and you get a language for describing change in the whole world."
      )}
    >
      <div className="grid gap-5 lg:grid-cols-3">
        {/* card 1 */}
        <Card className="flex flex-col p-6">
          <div className="mb-1 text-xs font-semibold tracking-widest text-[#f3c969]">{tr("第一步", "STEP 1")}</div>
          <h3 className="font-cn text-2xl font-bold text-white">{tr("两种线：阳与阴", "Two lines: yang & yin")}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-white/70">
            {tr(
              "实线 ⎯⎯ 是阳：光明、向上、主动、刚。断线 ⎯ ⎯ 是阴：黑暗、向下、接受、柔。它们不是「好与坏」，而是同一件事的两个极端，并且会互相转化。试试点击下面的线：",
              "A solid line is yang: light, rising, active, firm. A broken line is yin: dark, sinking, receptive, soft. They are not 'good and bad' but two poles of one thing, and they turn into each other. Click the line below:"
            )}
          </p>
          <button
            onClick={() => setYang((y) => !y)}
            className="my-5 flex flex-1 flex-col items-center justify-center gap-4 rounded-xl border border-white/10 bg-black/30 py-6 transition hover:border-[#f3c969]/50"
          >
            <BarLine yang={yang} w={180} color={yang ? "#f3c969" : "#7f98ff"} />
            <div className="flex items-center gap-3 text-sm">
              <span className={cn("font-cn text-xl font-bold", yang ? "text-[#f3c969]" : "text-[#7f98ff]")}>
                {yang ? "阳" : "阴"}
              </span>
              <span className="text-white/60">{yang ? "Yang · 1 · ON" : "Yin · 0 · OFF"}</span>
            </div>
          </button>
          <div className="grid grid-cols-3 gap-2 text-center text-xs text-white/60">
            <div className="rounded-lg bg-white/5 py-2">{tr("昼 / 夜", "Day / Night")}</div>
            <div className="rounded-lg bg-white/5 py-2">{tr("光 / 暗", "Light / Dark")}</div>
            <div className="rounded-lg bg-white/5 py-2">{tr("波峰 / 波谷", "Crest / Trough")}</div>
          </div>
        </Card>

        {/* card 2 */}
        <Card className="flex flex-col p-6">
          <div className="mb-1 text-xs font-semibold tracking-widest text-[#f3c969]">{tr("第二步", "STEP 2")}</div>
          <h3 className="font-cn text-2xl font-bold text-white">{tr("三条线：八卦", "Three lines: 8 trigrams")}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-white/70">
            {tr(
              "三条线有 2×2×2 = 8 种排法，每一种对应自然界的一种基本现象：天、泽、火、雷、风、水、山、地。它们是组成六十四卦的「字母表」。",
              "Three lines give 2×2×2 = 8 arrangements, each standing for a basic natural phenomenon: heaven, lake, fire, thunder, wind, water, mountain, earth. They are the 'alphabet' from which the 64 hexagrams are made."
            )}
          </p>
          <div className="mt-5 grid flex-1 grid-cols-4 gap-2">
            {TRIGRAMS.map((t) => (
              <div key={t.id} className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-black/30 py-3">
                <Glyph bits={t.bits} w={34} color={t.color} glow />
                <div className="font-cn text-base font-bold text-white">{lang === "zh" ? t.zh : t.en}</div>
                <div className="text-[11px] text-white/50">{lang === "zh" ? t.natureZh : t.zh}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* card 3 */}
        <Card className="flex flex-col p-6">
          <div className="mb-1 text-xs font-semibold tracking-widest text-[#f3c969]">{tr("第三步", "STEP 3")}</div>
          <h3 className="font-cn text-2xl font-bold text-white">{tr("六条线：六十四卦", "Six lines: 64 hexagrams")}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-white/70">
            {tr(
              "两个八卦上下叠起来，8×8 = 64，就是六十四卦。读法是：从下往上数。下面三条线是「内部/开始」，上面三条线是「外部/结果」。以下以「泰」卦为例：",
              "Stack two trigrams and you get 8×8 = 64 hexagrams. Lines are read from the bottom up: the lower three describe the inside or the beginning, the upper three the outside or the outcome. Here is Peace (Tai) as an example:"
            )}
          </p>
          <div className="mt-4 flex-1 space-y-1.5">
            {POSITIONS.map((p, k) => {
              const i = 5 - k;
              return (
                <div key={p.zh} className="flex items-center gap-3 rounded-lg bg-black/25 px-2.5 py-1.5">
                  <BarLine yang={tai.lines[i] === "1"} w={64} color={i >= 3 ? "#4fd1ff" : "#f3c969"} />
                  <div className="min-w-0 text-[12px] leading-tight">
                    <span className="font-semibold text-white">{lang === "zh" ? p.zh : p.en}</span>
                    <span className="block text-white/55">{lang === "zh" ? p.dz : p.de}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-white/45">
            <span style={{ color: "#4fd1ff" }}>■ {tr("上卦（外）", "Upper (outer)")}</span>
            <span style={{ color: "#f3c969" }}>■ {tr("下卦（内）", "Lower (inner)")}</span>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          {
            t: tr("① 万物在变", "① Everything changes"),
            d: tr("卦不是静止的标签，而是一个「处境」，随时间变化。六条爻中任何一条变化，就会走到另一卦。", "A hexagram is not a fixed label but a situation that evolves in time. Change any single line and you arrive at another hexagram."),
          },
          {
            t: tr("② 对立而统一", "② Opposites belong together"),
            d: tr("阴与阳互相依存、互相转化。「物极必反」：阳到了极点，一条阴爻就会悄悄出现。", "Yin and yang depend on and transform into each other. At the extreme of yang a yin line quietly appears."),
          },
          {
            t: tr("③ 位置与时机", "③ Position and timing"),
            d: tr("同一个行动，在不同的位置、不同的时机，结果不同。读卦就是读「此刻我在哪里、该怎么做」。", "The same action has different outcomes at different positions and moments. Reading a hexagram means asking: where am I now and what suits this moment?"),
          },
        ].map((x) => (
          <div key={x.t} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="font-cn mb-1.5 text-lg font-bold text-[#f3c969]">{x.t}</div>
            <p className="text-sm leading-relaxed text-white/65">{x.d}</p>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <SciNote label={tr("关于「科学视角」", "A note on the 'science lens'")}>
          {tr(
            "本网页把《易经》与二进制、波、光、热、统计学等现代知识放在一起对照。这些是帮助今天的人理解结构的「类比」，并不意味着古人掌握了这些科学；但莱布尼茨在 1703 年确实发现六十四卦与二进制数完全对应。",
            "This site sets the I Ching beside binary numbers, waves, light, heat and statistics. These are analogies to help modern readers see the structure; they do not mean the ancient authors knew those sciences. Yet it is historical fact that Leibniz noticed in 1703 that the 64 hexagrams match the binary numbers exactly."
          )}
        </SciNote>
      </div>
    </Section>
  );
}
