import { useEffect, useRef, useState } from "react";
import { createExplorerScene, type ColorMode, type ExplorerApi } from "../lib/explorerScene";
import { LAYOUT_IDS, type LayoutId } from "../lib/layouts";
import { LINE_PALETTE, REL_COLORS } from "../lib/yijing";
import { useLang } from "../lib/lang";
import { Btn, Card, Section } from "./ui";
import HexagramPanel, { HexPicker } from "./HexagramPanel";

const LAYOUT_INFO: Record<LayoutId, { zh: string; en: string; dzh: string; den: string }> = {
  cube: {
    zh: "超立方体",
    en: "Hypercube",
    dzh: "每个卦是一个 6 位二进制数。把 8 种下卦放进一个小立方体，再把 8 个小立方体摆在大立方体的 8 个角上——这就是 6 维超立方体的三维投影。每条彩色连线代表「只改变一条爻」：红=初爻，橙=二爻，黄=三爻，绿=四爻，蓝=五爻，紫=上爻。",
    den: "Every hexagram is a 6-bit binary number. Put the 8 lower trigrams in a small cube, then place 8 such cubes on the corners of a big cube: a 3D shadow of a 6-dimensional hypercube. Each coloured link means 'change exactly one line': red = 1st line, orange = 2nd, yellow = 3rd, green = 4th, blue = 5th, violet = top.",
  },
  circle: {
    zh: "伏羲圆图",
    en: "Fuxi Circle",
    dzh: "宋代邵雍整理的「先天六十四卦圆图」：按二进制从 0 数到 63，乾在顶、坤在底，左半圈从乾走到复，右半圈从姤走到坤。每个卦正对面（圆心对称）就是它的「错卦」。高度表示阳爻的多少，所以整个环像一条起伏的波。金线是计数顺序。",
    den: "Shao Yong's circular diagram: count from 0 to 63 in binary, Heaven on top and Earth at the bottom; the left half runs from Heaven to Return, the right half from Coming-to-Meet to Earth. The hexagram directly opposite through the centre is its complement. Height shows the number of yang lines, so the ring undulates like a wave. The gold line follows the counting order.",
  },
  square: {
    zh: "八八方阵",
    en: "8×8 Square",
    dzh: "64 卦 = 8（上卦）×8（下卦）。行是下卦、列是上卦，次序为乾兑离震巽坎艮坤。柱高表示阳爻数，形成一片「能量地形」。",
    den: "64 = 8 (upper) × 8 (lower). Rows are lower trigrams, columns are upper trigrams, in the order Heaven, Lake, Fire, Thunder, Wind, Water, Mountain, Earth. Height shows the yang count, forming an energy landscape.",
  },
  helix: {
    zh: "文王序螺旋",
    en: "King Wen Helix",
    dzh: "通行本的《周易》卦序（文王序）。64 卦被分成 32 对相邻的卦：每对要么「上下颠倒」（综卦），要么在颠倒后不变时「阴阳互换」（错卦）。沿螺旋上升，每个柱子就是一对。金线是《周易》的顺序。",
    den: "The traditional King Wen order of the Zhou Yi. The 64 hexagrams form 32 neighbouring pairs; each pair is either an upside-down turn (reverse) or, when turning does nothing, a yin-yang swap (complement). Each column of the helix is one pair; the gold line follows the book's order.",
  },
  levels: {
    zh: "能级分层",
    en: "Energy Levels",
    dzh: "把 6 条爻看成 6 个「两态粒子」（阳=1，阴=0）。按阳爻数分层：1、6、15、20、15、6、1 个卦。纯阳的乾和纯阴的坤只有一种排法；3阳3阴的卦有 20 种——这就是统计力学里的「微观态」与「熵」。",
    den: "Treat the six lines as six two-state particles (yang = 1, yin = 0). Group hexagrams by yang count: 1, 6, 15, 20, 15, 6, 1. Pure Heaven and pure Earth can be arranged only one way; three-and-three has 20 ways. In statistical mechanics these are microstates, and the count gives entropy.",
  },
  rgb: {
    zh: "光色立方体",
    en: "Light Cube",
    dzh: "把 6 条爻分成三对：下两爻=红光、中两爻=绿光、上两爻=蓝光，每对有 4 种组合 = 4 级亮度。于是 4×4×4=64，每个卦恰好对应一种颜色——就像早期电脑的 6 位 64 色调色板。",
    den: "Split the six lines into three pairs: the lower pair sets red light, the middle pair green, the upper pair blue. Each pair has 4 combinations = 4 brightness levels, so 4×4×4 = 64: every hexagram is exactly one colour, like the 6-bit 64-colour palette of early computers.",
  },
};

const COLOR_MODES: { id: ColorMode; zh: string; en: string }[] = [
  { id: "yy", zh: "阴阳", en: "Yin-Yang" },
  { id: "light", zh: "光色", en: "Light (RGB)" },
  { id: "tri", zh: "八卦着色", en: "By trigram" },
];

export default function Explorer({
  selected,
  setSelected,
}: {
  selected: number;
  setSelected: (n: number) => void;
}) {
  const { lang, tr } = useLang();
  const [layout, setLayout] = useState<LayoutId>("cube");
  const [colorMode, setColorMode] = useState<ColorMode>("yy");
  const [edges, setEdges] = useState(true);
  const [labels, setLabels] = useState(true);
  const [spin, setSpin] = useState(true);
  const mountRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<ExplorerApi | null>(null);
  const selRef = useRef(setSelected);
  selRef.current = setSelected;

  useEffect(() => {
    if (!mountRef.current || !tipRef.current) return;
    const api = createExplorerScene(
      mountRef.current,
      tipRef.current,
      { onSelect: (n) => selRef.current(n) },
      { layout, colorMode, lang, selected, edges, labels, spin }
    );
    apiRef.current = api;
    return () => {
      api?.dispose();
      apiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => apiRef.current?.setLayout(layout), [layout]);
  useEffect(() => apiRef.current?.setColorMode(colorMode), [colorMode]);
  useEffect(() => apiRef.current?.setEdges(edges), [edges]);
  useEffect(() => apiRef.current?.setLabels(labels), [labels]);
  useEffect(() => apiRef.current?.setLang(lang), [lang]);
  useEffect(() => apiRef.current?.setSelected(selected), [selected]);
  useEffect(() => apiRef.current?.setSpin(spin), [spin]);

  const chooseLayout = (id: LayoutId) => {
    setLayout(id);
    setEdges(id === "cube" || id === "levels");
    if (id === "rgb") setColorMode("light");
  };

  const info = LAYOUT_INFO[layout];

  return (
    <Section
      id="explorer"
      eyebrow={tr("04 · 六十四卦宇宙", "04 · THE UNIVERSE OF 64")}
      title={tr("在三维空间里漫游六十四卦", "Fly through all 64 hexagrams in 3D")}
      desc={tr(
        "拖动旋转、滚轮缩放、点击任意一卦。同一组 64 个卦，换一种排列方式，就会显露不同的规律——这正是理解《易经》结构的钥匙。",
        "Drag to rotate, scroll to zoom, click any hexagram. The same 64 hexagrams reveal different patterns when arranged differently: this is the key to the structure of the I Ching."
      )}
    >
      {/* controls */}
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs uppercase tracking-widest text-white/40">{tr("布局", "Layout")}</span>
          {LAYOUT_IDS.map((id) => (
            <Btn key={id} active={layout === id} onClick={() => chooseLayout(id)}>
              {lang === "zh" ? LAYOUT_INFO[id].zh : LAYOUT_INFO[id].en}
            </Btn>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs uppercase tracking-widest text-white/40">{tr("着色", "Colour")}</span>
          {COLOR_MODES.map((m) => (
            <Btn key={m.id} active={colorMode === m.id} onClick={() => setColorMode(m.id)}>
              {lang === "zh" ? m.zh : m.en}
            </Btn>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Btn active={edges} onClick={() => setEdges((v) => !v)}>
            {tr("变爻连线", "Links")}
          </Btn>
          <Btn active={labels} onClick={() => setLabels((v) => !v)}>
            {tr("名称", "Names")}
          </Btn>
          <Btn active={spin} onClick={() => setSpin((v) => !v)}>
            {tr("自动旋转", "Auto-rotate")}
          </Btn>
          <Btn onClick={() => apiRef.current?.resetView()}>{tr("复位视角", "Reset view")}</Btn>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-4">
          <div className="relative h-[460px] overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(ellipse_at_center,#14162b_0%,#07080f_75%)] sm:h-[600px] lg:h-[680px]">
            <div ref={mountRef} className="absolute inset-0" />
            <div
              ref={tipRef}
              className="pointer-events-none absolute z-10 hidden rounded-lg border border-white/15 bg-black/80 px-3 py-1.5 text-xs text-white shadow-xl"
              style={{ display: "none" }}
            />
            {/* legend */}
            <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-black/50 px-3 py-2 text-[11px] text-white/80 backdrop-blur">
              <span style={{ color: REL_COLORS.complement }}>● {tr("错卦", "Complement")}</span>
              <span style={{ color: REL_COLORS.reverse }}>● {tr("综卦", "Reverse")}</span>
              <span style={{ color: REL_COLORS.nuclear }}>● {tr("互卦", "Nuclear")}</span>
              <span style={{ color: REL_COLORS.neighbor }}>● {tr("变一爻", "One-line change")}</span>
            </div>
            <div className="pointer-events-none absolute right-3 top-3 hidden items-center gap-1 rounded-lg bg-black/50 px-2.5 py-1.5 text-[10px] text-white/70 backdrop-blur sm:flex">
              {tr("连线颜色=改变的爻", "Link colour = line changed")}
              {LINE_PALETTE.map((c, i) => (
                <span key={c} className="inline-flex h-3 w-3 items-center justify-center rounded-full text-[8px] font-bold text-black" style={{ background: c }}>
                  {i + 1}
                </span>
              ))}
            </div>
          </div>

          <Card className="p-5">
            <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-[#f3c969]">
              <span className="font-cn text-lg">{lang === "zh" ? info.zh : info.en}</span>
              <span className="text-xs font-normal text-white/40">{lang === "zh" ? info.en : info.zh}</span>
            </div>
            <p className="text-[15px] leading-relaxed text-white/75">{lang === "zh" ? info.dzh : info.den}</p>
          </Card>
        </div>

        <Card className="thin-scroll max-h-none overflow-y-auto p-5 lg:max-h-[880px]">
          <div className="mb-5">
            <HexPicker selected={selected} onSelect={setSelected} />
          </div>
          <div className="mb-4 h-px bg-white/10" />
          <HexagramPanel n={selected} onSelect={setSelected} />
        </Card>
      </div>
    </Section>
  );
}
