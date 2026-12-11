import { useState } from "react";
import { LangProvider, useLang } from "./lib/lang";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Intro from "./components/Intro";
import Genesis from "./components/Genesis";
import TrigramCube from "./components/TrigramCube";
import Explorer from "./components/Explorer";
import TransformLab from "./components/TransformLab";
import Science from "./components/Science";
import Cast from "./components/Cast";

function Page() {
  const { tr } = useLang();
  const [selected, setSelected] = useState(1);

  return (
    <div className="min-h-screen bg-[#06070d] text-[#e9e6dc]">
      <Nav />
      <Hero />
      <main className="section-bg">
        <Intro />
        <Genesis />
        <TrigramCube />
        <Explorer selected={selected} setSelected={setSelected} />
        <TransformLab />
        <Science />
        <Cast />
      </main>
      <footer className="border-t border-white/10 bg-black/30 px-4 py-12">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
          <div>
            <div className="font-cn mb-2 text-xl font-bold text-[#f3c969]">{tr("易经 · 三维宇宙", "I Ching · 3D Universe")}</div>
            <p className="text-sm leading-relaxed text-white/50">
              {tr(
                "一个帮助不同文化背景的人理解《易经》结构的互动网页。",
                "An interactive page to help people of any cultural background understand the structure of the I Ching."
              )}
            </p>
          </div>
          <div className="text-sm leading-relaxed text-white/50">
            <div className="mb-2 font-semibold text-white/80">{tr("记住这四句话", "Four things to remember")}</div>
            <ul className="space-y-1">
              <li>① {tr("阳 = 实线 = 1，阴 = 断线 = 0", "Yang = solid = 1, yin = broken = 0")}</li>
              <li>② {tr("三爻成卦（8），六爻成卦（64），从下往上读", "Three lines = trigram (8); six lines = hexagram (64); read from the bottom")}</li>
              <li>③ {tr("改变一条爻，就走到相邻的一卦", "Change one line and you step to a neighbouring hexagram")}</li>
              <li>④ {tr("错：全反；综：倒转；互：取中间", "Complement: flip all; reverse: turn over; nuclear: keep the middle")}</li>
            </ul>
          </div>
          <div className="text-sm leading-relaxed text-white/50">
            <div className="mb-2 font-semibold text-white/80">{tr("说明", "Notes")}</div>
            <p>
              {tr(
                "卦辞与大象摘自《周易》原文；白话解释与启示为现代意译，仅供学习参考。物理、光学等对应属于现代类比，用来帮助理解，并非历史定论。起卦功能仅供娱乐与学习。",
                "Judgments and Images are quoted from the Zhou Yi; plain-language readings are modern paraphrases for study. Physics and optics correspondences are modern analogies for understanding, not historical claims. The casting tool is for fun and learning only."
              )}
            </p>
          </div>
        </div>
        <div className="mt-10 text-center text-xs text-white/30">☯ {tr("天行健，君子以自强不息。", "Heaven moves with strength; the noble person strives without rest.")}</div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LangProvider>
      <Page />
    </LangProvider>
  );
}
