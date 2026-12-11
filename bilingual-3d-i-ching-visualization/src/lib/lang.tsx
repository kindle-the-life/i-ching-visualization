import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "zh" | "en";

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** pick the string for the current language */
  tr: (zh: string, en: string) => string;
}

const Ctx = createContext<LangCtx>({ lang: "zh", setLang: () => {}, tr: (zh) => zh });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("zh");
  const setLang = useCallback((l: Lang) => setLangState(l), []);
  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = lang === "zh" ? "易经 · 六十四卦三维宇宙" : "I Ching · The 3D Universe of 64 Hexagrams";
  }, [lang]);
  const value = useMemo<LangCtx>(
    () => ({ lang, setLang, tr: (zh, en) => (lang === "zh" ? zh : en) }),
    [lang, setLang]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
