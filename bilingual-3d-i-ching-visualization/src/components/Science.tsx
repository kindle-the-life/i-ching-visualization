import { useEffect, useState, type ReactNode } from "react";
import { Btn, Glyph, Section } from "./ui";
import {
  HEXAGRAMS,
  PAIR_NAMES,
  choose,
  codonOf,
  complementBits,
  flipBit,
  hexByLines,
  rgbCss,
  rgbLevels,
} from "../lib/yijing";
import { useLang } from "../lib/lang";
import { cn } from "../utils/cn";
import WaveCard from "./science/WaveCard";
import ConvectionCard from "./science/ConvectionCard";
import SeasonsCard from "./science/SeasonsCard";

function SciCard({
  tag,
  tagColor = "#5eead4",
  title,
  sub,
  children,
  className,
}: {
  tag: string;
  tagColor?: string;
  title: string;
  sub?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("glass flex flex-col rounded-2xl p-5 sm:p-6", className)}>
      <div className="mb-4">
        <span
          className="mb-2 inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wider"
          style={{ color: tagColor, borderColor: tagColor + "55", background: tagColor + "12" }}
        >
          {tag}
        </span>
        <h3 className="font-cn text-2xl font-bold text-white">{title}</h3>
        {sub && <p className="mt-1.5 text-sm leading-relaxed text-white/55">{sub}</p>}
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}

/* ---------------- Light: 6-bit colour ---------------- */
function LightCard() {
  const { lang, tr } = useLang();
  const [bits, setBits] = useState("111111");
  const [r, g, b] = rgbLevels(bits);
  const h = hexByLines(bits);
  const chColors = ["#ff5d5d", "#4be37a", "#5d8dff"];
  const lineColor = (i: number) => {
    const c = chColors[Math.floor(i / 2)];
    return bits[i] === "1" ? c : c + "40";
  };
  return (
    <SciCard
      tag={tr("光学 · OPTICS", "OPTICS")}
      tagColor="#ffd36e"
      title={tr("六条爻 = 一种颜色", "Six lines = one colour")}
      sub={tr(
        "屏幕靠红、绿、蓝三种光混合出所有颜色。把六条爻两两分组：下两爻控制红光，中两爻控制绿光，上两爻控制蓝光，每组有 4 级亮度（00/01/10/11）。",
        "Screens mix red, green and blue light to make every colour. Group the six lines in pairs: the bottom pair sets red, the middle pair green, the top pair blue, each with 4 brightness levels (00/01/10/11)."
      )}
    >
      <div className="flex flex-wrap items-center gap-5">
        <div className="rounded-xl border border-white/10 bg-black/30 p-4">
          <Glyph bits={bits} w={110} lineColor={lineColor} onLine={(i) => setBits((s) => flipBit(s, i))} glow />
          <div className="mt-2 text-center text-[10px] text-white/40">{tr("点击线条开/关", "click lines on/off")}</div>
        </div>
        <div className="flex-1 min-w-[160px]">
          <div
            className="mb-3 h-24 rounded-xl border border-white/20"
            style={{ background: rgbCss(bits), boxShadow: `0 0 40px ${rgbCss(bits)}` }}
          />
          <div className="space-y-1 text-sm text-white/75">
            {[
              [tr("红 R（初·二爻）", "Red R (lines 1-2)"), r, chColors[0]],
              [tr("绿 G（三·四爻）", "Green G (lines 3-4)"), g, chColors[1]],
              [tr("蓝 B（五·上爻）", "Blue B (lines 5-6)"), b, chColors[2]],
            ].map(([n, v, c]) => (
              <div key={n as string} className="flex items-center gap-2">
                <span className="w-32 shrink-0 text-xs">{n as string}</span>
                <div className="h-2 flex-1 rounded-full bg-white/10">
                  <div className="h-full rounded-full" style={{ width: `${((v as number) / 3) * 100}%`, background: c as string }} />
                </div>
                <span className="w-4 text-right font-mono text-xs">{v as number}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 text-sm text-white">
            → {h.n}. {lang === "zh" ? h.zh : h.en}
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 text-[11px] uppercase tracking-widest text-white/40">{tr("64 色调色板（点击选择）", "The 64-colour palette (click to choose)")}</div>
        <div className="grid grid-cols-4 gap-2">
          {[0, 1, 2, 3].map((rr) => (
            <div key={rr}>
              <div className="grid grid-cols-4 gap-[3px]">
                {[0, 1, 2, 3].flatMap((gg) =>
                  [0, 1, 2, 3].map((bb) => {
                    const v = rr * 16 + gg * 4 + bb;
                    const bs = v.toString(2).padStart(6, "0");
                    return (
                      <button
                        key={v}
                        onClick={() => setBits(bs)}
                        title={`${hexByLines(bs).zh} ${hexByLines(bs).en}`}
                        className={cn("aspect-square rounded-[3px] border transition hover:scale-110", bs === bits ? "border-white" : "border-transparent")}
                        style={{ background: rgbCss(bs) }}
                      />
                    );
                  })
                )}
              </div>
              <div className="mt-1 text-center text-[10px] text-white/40">R = {rr}</div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-4 text-[14px] leading-relaxed text-white/70">
        {tr(
          "全阳的乾 = 三色全亮 = 白光；全阴的坤 = 全部熄灭 = 黑暗。早期电脑（如 EGA 显卡）正是用每种原色 2 比特，一共 64 种颜色。今天的屏幕每种原色 8 比特，相当于一个 24 爻的「卦」，有 1677 万种颜色。",
          "All-yang Qian = all three lights on = white; all-yin Kun = everything off = black. Early computers (such as EGA graphics) used exactly 2 bits per primary, 64 colours in all. Today's screens use 8 bits per primary, like a 24-line 'hexagram' with 16.7 million colours."
        )}
      </p>
    </SciCard>
  );
}

/* ---------------- Information: binary & DNA ---------------- */
function InfoCard() {
  const { lang, tr } = useLang();
  const [v, setV] = useState(11);
  const [play, setPlay] = useState(false);
  useEffect(() => {
    if (!play) return;
    const id = setInterval(() => setV((x) => (x + 1) % 64), 450);
    return () => clearInterval(id);
  }, [play]);
  const bits = v.toString(2).padStart(6, "0");
  const h = hexByLines(bits);
  const comp = hexByLines(complementBits(bits));
  const codon = codonOf(bits);
  const codonC = codonOf(complementBits(bits));
  const baseColor: Record<string, string> = { A: "#ff7b7b", C: "#ffd36e", G: "#5df08a", T: "#6b9bff" };
  const pn = [0, 1, 2].map((k) => PAIR_NAMES[(bits[k * 2] === "1" ? 2 : 0) + (bits[k * 2 + 1] === "1" ? 1 : 0)]);

  return (
    <SciCard
      tag={tr("信息 · INFORMATION", "INFORMATION")}
      tagColor="#b583ff"
      title={tr("二进制与 DNA 密码", "Binary numbers and the DNA code")}
      sub={tr(
        "1703 年，莱布尼茨发现：把阳爻当作 1、阴爻当作 0，六十四卦恰好是 0 到 63 的二进制数。更巧的是，生命的遗传密码也有 64 个密码子。",
        "In 1703 Leibniz found that if yang is 1 and yin is 0, the 64 hexagrams are exactly the binary numbers 0 to 63. Curiously, the genetic code also has 64 codons."
      )}
      className="lg:col-span-2"
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <div className="flex items-center gap-4">
            <div className="rounded-xl border border-white/10 bg-black/30 p-4">
              <Glyph bits={bits} w={76} glow />
            </div>
            <div>
              <div className="font-cn text-3xl font-bold text-white">{lang === "zh" ? h.zh : h.en}</div>
              <div className="text-sm text-white/50">{lang === "zh" ? h.en : h.zh}</div>
              <div className="mt-2 font-mono text-xl">
                {bits.split("").map((c, i) => (
                  <span key={i} className={c === "1" ? "text-[#f3c969]" : "text-[#6f8cff]"}>
                    {c}
                  </span>
                ))}
                <span className="ml-2 text-base text-white/50">= {v}</span>
              </div>
              <div className="text-[11px] text-white/40">{tr("读法：从下到上写出每一爻（阳=1，阴=0）", "Read: write each line from bottom to top (yang = 1, yin = 0)")}</div>
            </div>
          </div>
          <div className="mt-5 flex items-center gap-3">
            <Btn active={play} onClick={() => setPlay((p) => !p)}>
              {play ? tr("⏸ 暂停计数", "⏸ Pause") : tr("▶ 数数 0→63", "▶ Count 0→63")}
            </Btn>
            <input type="range" min={0} max={63} value={v} onChange={(e) => { setPlay(false); setV(Number(e.target.value)); }} className="flex-1" />
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-white/40">
            <span>0 {lang === "zh" ? "坤" : "Kun"}</span>
            <span>63 {lang === "zh" ? "乾" : "Qian"}</span>
          </div>
        </div>

        <div>
          <div className="mb-2 text-[11px] uppercase tracking-widest text-white/40">{tr("每两爻 = 一个碱基（四象 = 4 种碱基）", "Each pair of lines = one base (four images = four bases)")}</div>
          <div className="space-y-2 rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="flex items-center gap-2">
              <span className="w-16 text-[11px] text-white/45">{tr("一条链", "Strand 1")}</span>
              {codon.split("").map((c, i) => (
                <div key={i} className="flex h-11 w-11 flex-col items-center justify-center rounded-lg text-lg font-bold text-[#0a0b14]" style={{ background: baseColor[c] }}>
                  {c}
                  <span className="text-[8px] font-semibold opacity-70">{lang === "zh" ? pn[i].zh : pn[i].en.split(" ")[1]}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 pl-[72px]">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex w-11 justify-center">
                  <div className="h-3 w-0.5 bg-white/30" />
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="w-16 text-[11px] text-white/45">{tr("互补链", "Strand 2")}</span>
              {codonC.split("").map((c, i) => (
                <div key={i} className="flex h-11 w-11 items-center justify-center rounded-lg text-lg font-bold text-[#0a0b14]" style={{ background: baseColor[c] }}>
                  {c}
                </div>
              ))}
              <div className="ml-2 flex items-center gap-2">
                <Glyph bits={comp.lines} w={22} color="#ff5d8f" />
                <span className="font-cn text-sm text-white/80">{lang === "zh" ? `${comp.zh}（错卦）` : `${comp.en} (complement)`}</span>
              </div>
            </div>
          </div>
          <p className="mt-3 text-[14px] leading-relaxed text-white/70">
            {tr(
              "DNA 的两条链按 A–T、C–G 配对互补；而「错卦」是把每一爻阴阳互换。如果令 A=00、C=01、G=10、T=11，互补碱基恰好对应「阴阳互换」——这是一个有趣的数学巧合：4³ = 2⁶ = 64。",
              "The two strands of DNA pair up as A–T and C–G, while the 'complement' hexagram flips every line. If we set A=00, C=01, G=10, T=11, complementary bases are exactly 'yin-yang swaps'. A fun mathematical coincidence: 4³ = 2⁶ = 64."
            )}
          </p>
          <p className="mt-1 text-xs text-white/40">
            {tr("（这里的碱基对应是示意性的，并非生物学上卦与氨基酸的对应。）", "(The base assignment here is illustrative, not a claim about hexagrams and amino acids.)")}
          </p>
        </div>
      </div>
    </SciCard>
  );
}

/* ---------------- Statistical physics ---------------- */
function StatCard() {
  const { lang, tr } = useLang();
  const [k, setK] = useState(3);
  const [counts, setCounts] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const total = counts.reduce((a, b) => a + b, 0);
  const theory = [0, 1, 2, 3, 4, 5, 6].map((i) => choose(6, i));
  const maxTheory = 20;

  const shake = (n: number) => {
    setCounts((c) => {
      const next = [...c];
      for (let i = 0; i < n; i++) {
        let y = 0;
        for (let j = 0; j < 6; j++) if (Math.random() < 0.5) y++;
        next[y]++;
      }
      return next;
    });
  };
  const list = HEXAGRAMS.filter((h) => h.yang === k);

  return (
    <SciCard
      tag={tr("统计物理 · STATISTICAL PHYSICS", "STATISTICAL PHYSICS")}
      tagColor="#ff9a5a"
      title={tr("有序罕见，混合常见", "Order is rare, mixture is common")}
      sub={tr(
        "把六条爻看成六枚硬币（六个两态粒子）。按阳爻的个数分组：只有 1 种排法的是「纯阳」或「纯阴」，而 3 阳 3 阴有 20 种排法。排法越多，熵（S = k·ln W）越大，也越容易出现。",
        "Think of the six lines as six coins (six two-state particles). Group them by number of yang lines: pure yang or pure yin can happen only one way, while three-and-three has 20 ways. More ways means higher entropy (S = k·ln W) and a likelier outcome."
      )}
    >
      <div className="flex h-40 items-end gap-2 rounded-xl border border-white/10 bg-black/30 p-3">
        {theory.map((w, i) => {
          const emp = total ? counts[i] / total : 0;
          const th = w / 64;
          return (
            <button key={i} onClick={() => setK(i)} className="group flex h-full flex-1 flex-col items-center justify-end gap-1">
              <div className="text-[10px] text-white/55">{w}</div>
              <div className="relative flex w-full flex-1 items-end justify-center">
                <div
                  className={cn("w-full rounded-t-md transition", k === i ? "bg-[#ff9a5a]" : "bg-[#ff9a5a]/35 group-hover:bg-[#ff9a5a]/60")}
                  style={{ height: `${(w / maxTheory) * 100}%` }}
                />
                {total > 0 && (
                  <div
                    className="absolute bottom-0 left-1/4 w-1/2 rounded-t-sm bg-[#5eead4]/90"
                    style={{ height: `${Math.min(100, (emp / th) * (w / maxTheory) * 100)}%` }}
                  />
                )}
              </div>
              <div className="text-[11px] text-white/70">{i}</div>
            </button>
          );
        })}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-white/40">
        <span>{tr("横轴：阳爻个数", "x: number of yang lines")}</span>
        <span>{tr("橙 = 理论排法数 · 青 = 你的随机实验", "orange = theory · teal = your experiment")}</span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Btn onClick={() => shake(100)}>{tr("随机 +100 卦", "Shake +100")}</Btn>
        <Btn onClick={() => shake(2000)}>{tr("+2000", "+2000")}</Btn>
        <Btn onClick={() => setCounts([0, 0, 0, 0, 0, 0, 0])}>{tr("清零", "Clear")}</Btn>
        {total > 0 && <span className="text-xs text-white/50">{tr(`已随机生成 ${total} 个卦`, `${total} random hexagrams`)}</span>}
      </div>

      <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3">
        <div className="mb-2 text-sm text-white/80">
          {tr(`${k} 条阳爻：`, `${k} yang lines: `)}
          <b className="text-white">{theory[k]}</b> {tr("个卦", "hexagrams")} · S/k = ln {theory[k]} = <b className="text-[#ff9a5a]">{Math.log(theory[k]).toFixed(2)}</b>
        </div>
        <div className="thin-scroll flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
          {list.map((h) => (
            <span key={h.n} className="inline-flex items-center gap-1.5 rounded-md bg-black/30 px-1.5 py-1 text-[11px] text-white/70">
              <Glyph bits={h.lines} w={14} />
              {lang === "zh" ? h.zh : h.py}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-white/45">
        {tr(
          "随机实验会逐渐逼近 1:6:15:20:15:6:1 的二项分布，这正是热力学第二定律的统计含义：系统倾向于走向排法最多（最混乱）的状态。",
          "The experiment converges to the binomial 1:6:15:20:15:6:1, the statistical meaning of the second law of thermodynamics: systems drift toward the state with the most arrangements."
        )}
      </p>
    </SciCard>
  );
}

export default function Science() {
  const { tr } = useLang();
  return (
    <Section
      id="science"
      eyebrow={tr("06 · 科学之镜", "06 · THE SCIENCE MIRROR")}
      title={tr("用物理与光学，照见《易经》的结构", "Seeing the I Ching's structure through physics and optics")}
      desc={tr(
        "下面六个互动实验，把阴阳、八卦、六十四卦放进现代科学的框架：信息、光、波、热、天文与统计。它们不是「古人早就懂科学」的证明，而是帮助今天的人用熟悉的概念理解这套古老符号。",
        "Six interactive experiments place yin-yang, trigrams and hexagrams inside modern science: information, light, waves, heat, astronomy and statistics. They don't prove that the ancients knew science; they simply let today's readers meet an old symbol system through familiar ideas."
      )}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <LightCard />
        <SciCard
          tag={tr("波动 · WAVES", "WAVES")}
          tagColor="#4fd1ff"
          title={tr("阴阳 = 波峰与波谷", "Yin and yang = crest and trough")}
          sub={tr(
            "两个同频的波相遇：相位相同则加强，相位相反则抵消。选择「阳+阴」，看看中线如何变暗。",
            "Two waves of equal frequency meet: in phase they reinforce, in anti-phase they cancel. Choose 'Yang + Yin' and watch the central line go dark."
          )}
        >
          <WaveCard />
        </SciCard>
        <SciCard
          tag={tr("热学 · THERMODYNAMICS", "THERMODYNAMICS")}
          tagColor="#ff6a2b"
          title={tr("泰与否：热对流", "Tai & Pi: convection")}
          sub={tr(
            "同样是「阳在一边、阴在另一边」，位置一换，结果截然不同：一个流动，一个停滞。",
            "The same yang and yin, merely swapped in position, behave totally differently: one flows, the other stagnates."
          )}
        >
          <ConvectionCard />
        </SciCard>
        <StatCard />
        <SciCard
          tag={tr("天文 · ASTRONOMY", "ASTRONOMY")}
          tagColor="#8fb4ff"
          title={tr("十二消息卦：一年的阴阳消长", "Twelve sovereign hexagrams: the year's yin-yang tide")}
          sub={tr(
            "拖动滑块，让地球绕太阳转一圈，看看阳爻是如何随着白昼变长而一条条长出来的。",
            "Drag the slider and send Earth once around the Sun. Watch yang lines grow one by one as the days lengthen."
          )}
          className="lg:col-span-2"
        >
          <SeasonsCard />
        </SciCard>
        <InfoCard />
      </div>
    </Section>
  );
}
