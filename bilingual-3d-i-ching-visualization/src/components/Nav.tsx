import { useEffect, useState } from "react";
import { useLang } from "../lib/lang";
import { cn } from "../utils/cn";

const LINKS: { id: string; zh: string; en: string }[] = [
  { id: "intro", zh: "入门", en: "Basics" },
  { id: "genesis", zh: "生成", en: "Genesis" },
  { id: "trigrams", zh: "八卦", en: "Trigrams" },
  { id: "explorer", zh: "六十四卦", en: "64 Hexagrams" },
  { id: "lab", zh: "变化", en: "Change" },
  { id: "science", zh: "科学", en: "Science" },
  { id: "cast", zh: "起卦", en: "Cast" },
];

export default function Nav() {
  const { lang, setLang, tr } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <nav
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all",
        scrolled || open ? "border-b border-white/10 bg-[#06070d]/80 backdrop-blur-xl" : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <a href="#top" className="flex items-center gap-2.5">
          <span className="font-cn flex h-9 w-9 items-center justify-center rounded-lg bg-[#c8372d] text-lg font-bold text-[#fff1d6] shadow-[0_0_14px_rgba(200,55,45,0.5)]">
            易
          </span>
          <span className="hidden text-sm font-semibold tracking-wide text-white sm:block">
            {tr("易经 · 三维宇宙", "I Ching · 3D Universe")}
          </span>
        </a>

        <div className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              className="rounded-full px-3.5 py-1.5 text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              {lang === "zh" ? l.zh : l.en}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex overflow-hidden rounded-full border border-white/20 bg-white/5 text-sm font-semibold" role="group" aria-label="Language">
            <button
              onClick={() => setLang("zh")}
              className={cn("px-3.5 py-1.5 transition", lang === "zh" ? "bg-[#f3c969] text-[#1b1405]" : "text-white/70 hover:text-white")}
            >
              中文
            </button>
            <button
              onClick={() => setLang("en")}
              className={cn("px-3.5 py-1.5 transition", lang === "en" ? "bg-[#f3c969] text-[#1b1405]" : "text-white/70 hover:text-white")}
            >
              EN
            </button>
          </div>
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <div className="grid grid-cols-2 gap-2 border-t border-white/10 px-4 py-3 lg:hidden">
          {LINKS.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              onClick={() => setOpen(false)}
              className="rounded-lg bg-white/5 px-3 py-2.5 text-center text-sm text-white/85"
            >
              {lang === "zh" ? l.zh : l.en}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}
