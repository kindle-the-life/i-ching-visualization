import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "motion/react";
import {
  ArrowDownUp,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CircleHelp,
  Compass,
  Grid2X2,
  Layers3,
  Maximize2,
  Minimize2,
  Minus,
  Orbit,
  PanelLeft,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  X,
} from "lucide-react";
import Atlas, { type AtlasHandle } from "./components/Atlas";
import Detail from "./components/Detail";
import Dialog from "./components/Dialog";
import Glyph from "./components/Glyph";
import Learning from "./components/Learning";
import Library from "./components/Library";
import {
  hexagrams,
  number,
  searchHexagrams,
  trigrams,
  type Lang,
  type Layout,
  type Relation,
} from "./data";

type Page = "atlas" | "library" | "learn";

function getStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function readRoute(): { page: Page; id: number | null } {
  const hash = window.location.hash.slice(1);
  const match = hash.match(/^hexagram\/(\d+)$/);
  if (match && Number(match[1]) >= 1 && Number(match[1]) <= 64) {
    const origin = window.history.state?.page;
    return {
      page: origin === "library" || origin === "learn" ? origin : "atlas",
      id: Number(match[1]),
    };
  }
  return {
    page: hash === "library" ? "library" : hash === "learn" ? "learn" : "atlas",
    id: null,
  };
}

function BrandMark() {
  return (
    <svg
      viewBox="0 0 42 42"
      fill="none"
      className="brand-mark"
      aria-hidden="true"
    >
      <path
        d="M28.8 7.1A16 16 0 1 0 35.6 28"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path
        d="M10 13h24M10 21h10m5 0h9M10 29h24"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx="35" cy="9" r="2" fill="currentColor" />
    </svg>
  );
}

export default function App() {
  const initial = useRef(readRoute()).current;
  const [lang, setLang] = useState<Lang>(() =>
    getStored<string>("yijing-language", "zh") === "en" ? "en" : "zh",
  );
  const [page, setPage] = useState<Page>(initial.page);
  const [selected, setSelected] = useState(initial.id || 1);
  const [detailId, setDetailId] = useState<number | null>(initial.id);
  const [layout, setLayout] = useState<Layout>("sphere");
  const [relations, setRelations] = useState<Record<Relation, boolean>>({
    change: true,
    opposite: false,
    reverse: false,
  });
  const [autoRotate, setAutoRotate] = useState(true);
  const [filter, setFilter] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchIndex, setSearchIndex] = useState(0);
  const [libraryQuery, setLibraryQuery] = useState("");
  const [guideOpen, setGuideOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [toast, setToast] = useState("");
  const [saved, setSaved] = useState<number[]>(() => {
    const stored = getStored<unknown>("yijing-bookmarks", []);
    return Array.isArray(stored)
      ? [
          ...new Set(
            stored.filter(
              (id): id is number =>
                typeof id === "number" &&
                Number.isInteger(id) &&
                id >= 1 &&
                id <= 64,
            ),
          ),
        ]
      : [];
  });
  const atlasRef = useRef<AtlasHandle>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const searchWrap = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const zh = lang === "zh";
  const t = (a: string, b: string) => (zh ? a : b);
  const h = hexagrams[selected - 1];
  const matches = useMemo(() => searchHexagrams(query), [query]);
  const searchIds = useMemo(
    () => (query.trim() ? matches.map((item) => item.id) : null),
    [matches, query],
  );

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = zh
      ? "易境 YIJING | 在变化中，看见恒常"
      : "YIJING Atlas | A living atlas of change";
    try {
      localStorage.setItem("yijing-language", JSON.stringify(lang));
    } catch {
      /* Storage may be unavailable in private browsing. */
    }
  }, [lang, zh]);
  useEffect(() => {
    if (reducedMotion) setAutoRotate(false);
  }, [reducedMotion]);
  useEffect(() => {
    try {
      localStorage.setItem("yijing-bookmarks", JSON.stringify(saved));
    } catch {
      /* Keep session-only bookmarks if storage is unavailable. */
    }
  }, [saved]);
  useEffect(() => {
    const navigate = () => {
      const route = readRoute();
      setPage(route.page);
      setDetailId(route.id);
      if (route.id) setSelected(route.id);
      setGuideOpen(false);
      setAboutOpen(false);
    };
    const onFullscreen = () =>
      setFullscreen(Boolean(document.fullscreenElement));
    window.addEventListener("popstate", navigate);
    window.addEventListener("hashchange", navigate);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      window.removeEventListener("popstate", navigate);
      window.removeEventListener("hashchange", navigate);
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  }, []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      if (
        event.key === "/" &&
        !typing &&
        !detailId &&
        !guideOpen &&
        !aboutOpen &&
        page === "atlas"
      ) {
        event.preventDefault();
        setMobileSidebar(true);
        requestAnimationFrame(() => searchInput.current?.focus());
      }
      if (event.key === "Escape") {
        setMobileSidebar(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [detailId, guideOpen, aboutOpen, page]);
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!searchWrap.current?.contains(e.target as Node)) setSearchOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const goPage = (next: Page) => {
    setPage(next);
    setDetailId(null);
    setMobileSidebar(false);
    setSearchOpen(false);
    window.history.pushState({ page: next }, "", `#${next}`);
  };
  const openHexagram = (id: number) => {
    setSelected(id);
    setDetailId(id);
    setAutoRotate(false);
    setSearchOpen(false);
    setMobileSidebar(false);
    window.history.pushState({ page }, "", `#hexagram/${id}`);
  };
  const closeDetail = () => {
    setDetailId(null);
    window.history.pushState({ page }, "", `#${page}`);
  };
  const saveHexagram = (id: number) => {
    const exists = saved.includes(id);
    setSaved((old) =>
      exists ? old.filter((item) => item !== id) : [...old, id],
    );
    setToast(
      exists
        ? t("已从收藏中移除", "Bookmark removed")
        : t(
            "已收藏，可在六十四卦中查看",
            "Saved. Find it in your library bookmarks.",
          ),
    );
  };
  const surprise = () => {
    const id = ((selected - 1 + 1 + Math.floor(Math.random() * 63)) % 64) + 1;
    setSelected(id);
    setAutoRotate(false);
    setMobileSidebar(false);
    setFilter(null);
    setQuery("");
  };
  const finishGuide = (id?: number) => {
    setGuideOpen(false);
    goPage("atlas");
    if (id) {
      setSelected(id);
      setAutoRotate(false);
    }
  };
  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setToast(
        t(
          "此浏览器暂不支持全屏，可使用浏览器的全屏模式。",
          "Fullscreen is unavailable here. Try your browser's fullscreen mode.",
        ),
      );
    }
  };

  const layoutOptions = [
    {
      id: "sphere" as Layout,
      icon: Orbit,
      title: t("空间星图", "Spatial atlas"),
      desc: t("在联结中，感受整体", "See the connected whole"),
    },
    {
      id: "binary" as Layout,
      icon: ArrowDownUp,
      title: t("阴阳序列", "Binary sequence"),
      desc: t("从两种状态，到六十四卦", "From two states to sixty-four"),
    },
    {
      id: "matrix" as Layout,
      icon: Grid2X2,
      title: t("八卦矩阵", "Trigram matrix"),
      desc: t("上下相叠，万象由生", "Eight images, combined"),
    },
  ];
  const relationOptions: {
    id: Relation;
    name: string;
    detail: string;
    color: string;
  }[] = [
    {
      id: "change",
      name: t("变爻", "One-line change"),
      detail: t("一爻之变", "Flip one line"),
      color: "#91b99d",
    },
    {
      id: "opposite",
      name: t("错卦", "Complement"),
      detail: t("阴阳互换", "Invert all lines"),
      color: "#c5b17f",
    },
    {
      id: "reverse",
      name: t("综卦", "Reversal"),
      detail: t("视角反转", "Reverse line order"),
      color: "#a99ac5",
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`app ${zh ? "lang-zh" : "lang-en"} ${reducedMotion ? "reduced-motion" : ""}`}
      >
        <a
          href="#main-content"
          className="skip-link"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById("main-content")?.focus();
          }}
        >
          {t("跳到主要内容", "Skip to main content")}
        </a>
        <header className="app-header">
          <button
            className="brand"
            onClick={() => goPage("atlas")}
            aria-label={t(
              "易境，返回星图首页",
              "Yijing Atlas, return to the atlas",
            )}
          >
            <BrandMark />
            <span className="brand-name">易境</span>
            <span className="brand-divider" />
            <span className="brand-caption">
              YI JING<span>THE ATLAS OF CHANGE</span>
            </span>
          </button>
          <nav
            className="main-nav"
            aria-label={t("主要导航", "Main navigation")}
          >
            {(
              [
                { id: "atlas", label: t("星图探索", "Explore"), icon: Orbit },
                {
                  id: "library",
                  label: t("六十四卦", "The 64 hexagrams"),
                  icon: Grid2X2,
                },
                {
                  id: "learn",
                  label: t("变化之道", "A way of change"),
                  icon: BookOpen,
                },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                className={page === id ? "active" : ""}
                onClick={() => {
                  setLibraryQuery("");
                  goPage(id);
                }}
                aria-current={page === id ? "page" : undefined}
                aria-label={label}
              >
                <Icon className="mobile-nav-icon" size={18} />
                <span>{label}</span>
                {page === id && (
                  <motion.i
                    layoutId="nav-indicator"
                    transition={{ type: "spring", stiffness: 350, damping: 35 }}
                  />
                )}
              </button>
            ))}
          </nav>
          <div className="header-actions">
            <button
              className="language-toggle"
              onClick={() => setLang(zh ? "en" : "zh")}
              aria-label={zh ? "Switch to English" : "切换为中文"}
            >
              <span className={zh ? "current" : ""}>中</span>
              <span className="language-slash">/</span>
              <span className={!zh ? "current" : ""}>EN</span>
            </button>
            <span className="header-action-rule" />
            <button className="guide-button" onClick={() => setGuideOpen(true)}>
              <span>{t("探索指南", "Start here")}</span>
              <ArrowUpRight size={16} />
            </button>
          </div>
        </header>
        <div className={`main-shell ${page !== "atlas" ? "wide-content" : ""}`}>
          {page === "atlas" && (
            <>
              {mobileSidebar && (
                <button
                  className="sidebar-backdrop"
                  aria-label={t("关闭控制面板", "Close controls")}
                  onClick={() => setMobileSidebar(false)}
                />
              )}
              <aside
                className={`sidebar ${mobileSidebar ? "mobile-open" : ""}`}
                aria-label={t("星图控制面板", "Atlas controls")}
              >
                <button
                  className="mobile-sidebar-close icon-button"
                  onClick={() => setMobileSidebar(false)}
                  aria-label={t("关闭控制面板", "Close controls")}
                >
                  <X size={18} />
                </button>
                <div className="sidebar-intro">
                  <span className="eyebrow">THE GEOMETRY OF CHANGE</span>
                  <h1>
                    {zh ? (
                      <>
                        在变化中，
                        <br />
                        看见恒常<span>。</span>
                      </>
                    ) : (
                      <>
                        Everything
                        <br />
                        is becoming<span>.</span>
                      </>
                    )}
                  </h1>
                  <p>
                    {zh ? (
                      <>
                        一部古老的智慧，一种全新的视角。
                        <br />
                        在六十四卦之间，探索万物的联结。
                      </>
                    ) : (
                      <>
                        Ancient wisdom. A new perspective.
                        <br />
                        Discover the connections within change.
                      </>
                    )}
                  </p>
                </div>
                <div className="sidebar-search-wrap" ref={searchWrap}>
                  <div className="sidebar-search">
                    <Search size={15} />
                    <input
                      ref={searchInput}
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setSearchOpen(true);
                        setSearchIndex(0);
                      }}
                      onFocus={() => setSearchOpen(true)}
                      placeholder={t("寻找一个卦象...", "Find a hexagram...")}
                      role="combobox"
                      aria-label={t(
                        "搜索卦名、拼音、英文或自然意象",
                        "Search a name, pinyin, English word, or natural image",
                      )}
                      aria-expanded={searchOpen && Boolean(query.trim())}
                      aria-controls="search-results"
                      aria-autocomplete="list"
                      aria-activedescendant={
                        searchOpen && query && matches[searchIndex]
                          ? `search-option-${matches[searchIndex].id}`
                          : undefined
                      }
                      onKeyDown={(e) => {
                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          setSearchIndex((i) =>
                            Math.min(
                              i + 1,
                              Math.max(0, Math.min(matches.length, 6) - 1),
                            ),
                          );
                          setSearchOpen(true);
                        }
                        if (e.key === "ArrowUp") {
                          e.preventDefault();
                          setSearchIndex((i) => Math.max(0, i - 1));
                        }
                        if (e.key === "Enter" && matches[searchIndex]) {
                          e.preventDefault();
                          openHexagram(matches[searchIndex].id);
                        }
                        if (e.key === "Escape") {
                          e.stopPropagation();
                          setSearchOpen(false);
                        }
                      }}
                    />
                    {query ? (
                      <button
                        aria-label={t("清空搜索", "Clear search")}
                        onClick={() => {
                          setQuery("");
                          searchInput.current?.focus();
                        }}
                      >
                        <X size={13} />
                      </button>
                    ) : (
                      <kbd>/</kbd>
                    )}
                  </div>
                  <AnimatePresence>
                    {searchOpen && query.trim() && (
                      <motion.div
                        className="search-dropdown"
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                      >
                        <div className="search-result-heading">
                          {zh
                            ? `找到 ${matches.length} 个卦象`
                            : `${matches.length} hexagrams found`}
                        </div>
                        <div id="search-results" role="listbox">
                          {matches.slice(0, 6).map((item, index) => (
                            <button
                              id={`search-option-${item.id}`}
                              role="option"
                              aria-selected={searchIndex === index}
                              key={item.id}
                              className={searchIndex === index ? "active" : ""}
                              onMouseEnter={() => setSearchIndex(index)}
                              onClick={() => openHexagram(item.id)}
                            >
                              <Glyph
                                value={item.value}
                                color={item.lower.color}
                              />
                              <span>
                                {zh ? item.name : item.en}
                                <small>
                                  {zh ? item.theme.zh : item.pinyin}
                                </small>
                              </span>
                              <small className="mono">{number(item.id)}</small>
                            </button>
                          ))}
                          {!matches.length && (
                            <p className="search-empty">
                              {t(
                                "试试“水”“乾”或 Qian。",
                                "Try Water, Qian, or a number.",
                              )}
                            </p>
                          )}
                        </div>
                        {matches.length > 6 && (
                          <button
                            className="search-all"
                            onClick={() => {
                              setLibraryQuery(query);
                              goPage("library");
                            }}
                          >
                            {t("查看全部结果", "See all results")}
                            <ArrowRight size={13} />
                          </button>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <section className="sidebar-section views-section">
                  <div className="section-heading">
                    <h2>{t("观察视角", "PERSPECTIVE")}</h2>
                    <span className="mono">01</span>
                  </div>
                  <div className="view-options">
                    {layoutOptions.map(({ id, icon: Icon, title, desc }) => (
                      <button
                        key={id}
                        aria-pressed={layout === id}
                        className={`view-option ${layout === id ? "active" : ""}`}
                        onClick={() => {
                          setLayout(id);
                          setMobileSidebar(false);
                        }}
                      >
                        <Icon size={18} strokeWidth={1.4} />
                        <span>
                          {title}
                          <small>{desc}</small>
                        </span>
                        {layout === id && <span className="view-active-dot" />}
                      </button>
                    ))}
                  </div>
                </section>
                <section className="sidebar-section relations-section">
                  <div className="section-heading">
                    <h2>{t("关系脉络", "RELATIONSHIPS")}</h2>
                    <button
                      className="subtle-icon"
                      onClick={() => setAboutOpen(true)}
                      aria-label={t(
                        "了解关系计算方式",
                        "How relationships are calculated",
                      )}
                    >
                      <CircleHelp size={13} />
                    </button>
                  </div>
                  <div className="relation-toggles">
                    {relationOptions.map((item) => (
                      <button
                        className="relation-toggle"
                        key={item.id}
                        role="switch"
                        aria-checked={relations[item.id]}
                        aria-label={`${item.name}: ${item.detail}`}
                        onClick={() =>
                          setRelations((old) => ({
                            ...old,
                            [item.id]: !old[item.id],
                          }))
                        }
                      >
                        <span
                          className={`relation-sample sample-${item.id}`}
                          style={{ color: item.color }}
                        />
                        <span className="relation-toggle-name">
                          {item.name}
                          <small>{item.detail}</small>
                        </span>
                        <span
                          className={`switch ${relations[item.id] ? "on" : ""}`}
                        >
                          <i />
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
                <div className="sidebar-bottom">
                  <button className="random-button" onClick={surprise}>
                    <Shuffle size={15} />
                    <span>{t("随遇一卦", "A chance encounter")}</span>
                    <ArrowUpRight size={15} />
                  </button>
                  <span className="random-note">
                    {t("不为预知，只为发现。", "Not to predict. To discover.")}
                  </span>
                </div>
              </aside>
            </>
          )}
          <main
            id="main-content"
            className={`main-content page-${page}`}
            tabIndex={-1}
          >
            {page === "atlas" && (
              <motion.div
                className="atlas-area"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.1 }}
                onKeyDown={(e) => {
                  if ((e.target as HTMLElement).tagName === "BUTTON") return;
                  const offsets: Record<string, [number, number]> = {
                    ArrowLeft: [0, -0.12],
                    ArrowRight: [0, 0.12],
                    ArrowUp: [-0.12, 0],
                    ArrowDown: [0.12, 0],
                  };
                  if (offsets[e.key]) {
                    e.preventDefault();
                    atlasRef.current?.rotate(...offsets[e.key]);
                    setAutoRotate(false);
                  }
                }}
              >
                <Atlas
                  ref={atlasRef}
                  lang={lang}
                  layout={layout}
                  selected={selected}
                  relations={relations}
                  autoRotate={
                    autoRotate && !detailId && !guideOpen && !aboutOpen
                  }
                  reducedMotion={Boolean(reducedMotion)}
                  filter={filter}
                  results={searchIds}
                  onSelect={setSelected}
                  onOpen={openHexagram}
                  onInteract={() => setAutoRotate(false)}
                />
                <div className="workspace-heading">
                  <div>
                    <button
                      className="mobile-controls-button icon-button"
                      aria-label={t("打开星图控制面板", "Open atlas controls")}
                      onClick={() => setMobileSidebar(true)}
                    >
                      <PanelLeft size={18} />
                    </button>
                    <span className="workspace-heading-mark" />
                    <h2>
                      {layout === "sphere"
                        ? t("万象星图", "An atlas of change")
                        : layout === "binary"
                          ? t("阴阳序列", "The binary sequence")
                          : t("八卦矩阵", "The trigram matrix")}
                    </h2>
                    <span className="workspace-heading-line" />
                  </div>
                  <p>
                    {layout === "sphere"
                      ? t(
                          "没有孤立的卦象，只有流动的关系。",
                          "No image stands alone. Everything is connected.",
                        )
                      : layout === "binary"
                        ? t(
                            "阳为1，阴为0；由000000至111111，初爻为最低位。",
                            "Yin = 0, yang = 1. From 000000 to 111111; bottom line = least significant bit.",
                          )
                        : t(
                            "横向为上卦，纵向为下卦；八种意象，六十四次相遇。",
                            "Columns: upper trigram. Rows: lower trigram. Eight images, sixty-four encounters.",
                          )}
                  </p>
                </div>
                <div className="map-status">
                  <span className="live-dot" />
                  <span>
                    {layout === "sphere"
                      ? t("三维关系空间", "3D RELATIONAL SPACE")
                      : t("二维结构视图", "2D STRUCTURAL VIEW")}
                  </span>
                  <small>
                    64 NODES / {layout === "sphere" ? "∞" : "8 × 8"}{" "}
                    POSSIBILITIES
                  </small>
                </div>
                <AnimatePresence mode="wait">
                  <motion.section
                    key={selected}
                    className="hex-preview"
                    initial={{ opacity: 0, y: 7 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    aria-live="polite"
                    aria-label={t("当前卦象预览", "Selected hexagram preview")}
                  >
                    <div className="preview-eyebrow">
                      <span className="preview-dot" />
                      {t("此刻，与你相遇", "YOUR POINT OF DEPARTURE")}
                      <span className="mono">{number(h.id)}</span>
                    </div>
                    <div className="preview-title">
                      <Glyph value={h.value} color={h.lower.color} />
                      <h2>{h.name}</h2>
                      <span>{h.pinyin.toUpperCase()}</span>
                    </div>
                    <p className="preview-english">{h.en}</p>
                    <blockquote>{h.image[lang]}</blockquote>
                    <p className="preview-theme">{h.theme[lang]}</p>
                    <button
                      className="preview-cta"
                      onClick={() => openHexagram(h.id)}
                    >
                      {t("走进这一卦", "Explore this hexagram")}
                      <ArrowUpRight size={16} />
                    </button>
                    <div className="preview-structure">
                      <span>
                        {t("上卦", "UPPER")}
                        <b>
                          {zh
                            ? `${h.upper.name} · ${h.upper.nature.zh}`
                            : `${h.upper.pinyin} · ${h.upper.nature.en}`}
                        </b>
                      </span>
                      <span>
                        {t("下卦", "LOWER")}
                        <b>
                          {zh
                            ? `${h.lower.name} · ${h.lower.nature.zh}`
                            : `${h.lower.pinyin} · ${h.lower.nature.en}`}
                        </b>
                      </span>
                    </div>
                  </motion.section>
                </AnimatePresence>
                <div className="interaction-hint">
                  <span className="mouse-symbol" />
                  <span>
                    {layout === "sphere"
                      ? t("拖拽旋转", "Drag to rotate")
                      : t("点选卦象", "Select an image")}
                  </span>
                  <i />
                  <span>{t("滚轮缩放", "Scroll to zoom")}</span>
                  <i />
                  <span>{t("点击探索", "Click to explore")}</span>
                </div>
                <div
                  className="map-controls"
                  aria-label={t("视图控制", "View controls")}
                >
                  <button
                    className="icon-button"
                    onClick={() => atlasRef.current?.zoomBy(-0.12)}
                    aria-label={t("缩小", "Zoom out")}
                    title={t("缩小", "Zoom out")}
                  >
                    <Minus size={16} />
                  </button>
                  <button
                    className="icon-button"
                    onClick={() => atlasRef.current?.zoomBy(0.12)}
                    aria-label={t("放大", "Zoom in")}
                    title={t("放大", "Zoom in")}
                  >
                    <Plus size={16} />
                  </button>
                  <span className="control-rule" />
                  <button
                    className="icon-button"
                    onClick={() => atlasRef.current?.reset()}
                    aria-label={t("重置视角", "Reset view")}
                    title={t("重置视角", "Reset view")}
                  >
                    <RotateCcw size={15} />
                  </button>
                  <span className="control-rule" />
                  <button
                    className={`rotation-control ${autoRotate && layout === "sphere" ? "rotating" : ""}`}
                    aria-pressed={autoRotate && layout === "sphere"}
                    disabled={layout !== "sphere" || Boolean(reducedMotion)}
                    onClick={() => setAutoRotate(!autoRotate)}
                    title={
                      reducedMotion
                        ? t(
                            "已遵循系统减少动态效果设置",
                            "Respecting your reduced-motion setting",
                          )
                        : undefined
                    }
                  >
                    {autoRotate && layout === "sphere" ? (
                      <Pause size={12} />
                    ) : (
                      <Play size={12} />
                    )}
                    <span>{t("自动旋转", "Auto-rotate")}</span>
                  </button>
                  <span className="control-rule" />
                  <button
                    className="icon-button"
                    onClick={toggleFullscreen}
                    aria-label={
                      fullscreen
                        ? t("退出全屏", "Exit fullscreen")
                        : t("进入全屏", "Enter fullscreen")
                    }
                    title={t("全屏视图", "Fullscreen view")}
                  >
                    {fullscreen ? (
                      <Minimize2 size={15} />
                    ) : (
                      <Maximize2 size={15} />
                    )}
                  </button>
                </div>
                <div className="atlas-legend">
                  <span className="legend-label">
                    {t("下卦意象", "LOWER TRIGRAM")}
                  </span>
                  <div>
                    {trigrams.map((tr) => (
                      <button
                        key={tr.value}
                        className={
                          filter === tr.value
                            ? "active"
                            : filter !== null
                              ? "muted"
                              : ""
                        }
                        onClick={() =>
                          setFilter(filter === tr.value ? null : tr.value)
                        }
                        aria-pressed={filter === tr.value}
                        aria-label={
                          zh
                            ? `${filter === tr.value ? "清除筛选" : "筛选下卦"}：${tr.name}，${tr.nature.zh}`
                            : `${filter === tr.value ? "Clear filter" : "Filter lower trigram"}: ${tr.pinyin}, ${tr.nature.en}`
                        }
                      >
                        <i style={{ backgroundColor: tr.color }} />
                        <span>{zh ? tr.name : tr.nature.en}</span>
                      </button>
                    ))}
                  </div>
                  {filter !== null && (
                    <button
                      className="clear-legend-filter"
                      onClick={() => setFilter(null)}
                      aria-label={t("清除下卦筛选", "Clear trigram filter")}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
                <button
                  className="map-help"
                  aria-label={t(
                    "了解如何探索星图",
                    "Learn how to explore the atlas",
                  )}
                  onClick={() => setGuideOpen(true)}
                >
                  <CircleHelp size={17} />
                </button>
              </motion.div>
            )}
            {page === "library" && (
              <Library
                key={libraryQuery}
                lang={lang}
                saved={saved}
                onOpen={openHexagram}
                initialQuery={libraryQuery}
              />
            )}
            {page === "learn" && (
              <div className="learn-page">
                <Learning lang={lang} inline onFinish={finishGuide} />
                <button
                  className="learn-sources text-button"
                  onClick={() => setAboutOpen(true)}
                >
                  <BookOpen size={14} />
                  {t(
                    "关于原典、解读与这张星图",
                    "About the text, interpretations, and this atlas",
                  )}
                  <ArrowUpRight size={13} />
                </button>
              </div>
            )}
          </main>
        </div>
        <footer className="app-footer">
          <span className="footer-quote">
            {t("一阴一阳之谓道。", "Yin and yang, together, make the way.")}
          </span>
          <span className="footer-note">
            {t(
              "古老智慧的当代表达 · 为好奇心而造",
              "ANCIENT WISDOM, NEW PERSPECTIVES · MADE FOR THE CURIOUS",
            )}
          </span>
          <button onClick={() => setAboutOpen(true)}>
            {t("关于此图", "About this atlas")}
            <ArrowUpRight size={12} />
          </button>
        </footer>
        {detailId && (
          <Detail
            id={detailId}
            lang={lang}
            saved={saved}
            onSave={saveHexagram}
            onClose={closeDetail}
            onNavigate={openHexagram}
            onToggleLanguage={() => setLang(zh ? "en" : "zh")}
          />
        )}
        {guideOpen && (
          <Dialog
            onClose={() => setGuideOpen(false)}
            className="guide-modal"
            label={t("易境探索指南", "Your guide to the Yijing Atlas")}
          >
            <Learning
              lang={lang}
              onClose={() => setGuideOpen(false)}
              onFinish={finishGuide}
              onToggleLanguage={() => setLang(zh ? "en" : "zh")}
            />
          </Dialog>
        )}
        {aboutOpen && (
          <Dialog
            onClose={() => setAboutOpen(false)}
            className="about-modal"
            label={t("关于易境星图", "About the Yijing Atlas")}
          >
            <div className="about-heading">
              <span className="eyebrow">A NOTE ON THIS ATLAS</span>
              <div className="dialog-top-actions">
                <button
                  className="dialog-language"
                  onClick={() => setLang(zh ? "en" : "zh")}
                  aria-label={zh ? "Switch to English" : "切换为中文"}
                >
                  {zh ? "EN" : "中"}
                </button>
                <button
                  className="icon-button"
                  onClick={() => setAboutOpen(false)}
                  aria-label={t("关闭", "Close")}
                >
                  <X size={19} />
                </button>
              </div>
            </div>
            <h1>
              {t(
                "古老的智慧，新的观察方式。",
                "Old wisdom. A new way of seeing.",
              )}
            </h1>
            <p className="about-lead">
              {t(
                "易境是一座面向好奇心的知识空间，不是一套占卜或预测工具。",
                "Yijing Atlas is a space for cultural learning and curiosity, not a divination or prediction tool.",
              )}
            </p>
            <section>
              <h2>
                <BookOpen size={17} />
                {t("原典与解读", "The text and its interpretations")}
              </h2>
              <p>
                {t(
                  "卦序采用通行的文王六十四卦序。意象引自《周易·象传》，中文转为简体；英文为本项目的简明意译。核心含义是面向当代读者的导读，不是唯一解释，也不替代经文、爻辞或历代注疏。",
                  "The hexagrams follow the received King Wen sequence. Images draw on the Image Commentary (Xiang Zhuan), shown in simplified Chinese with concise English renderings prepared for this atlas. The interpretations are contemporary introductions, not definitive meanings or replacements for the original text, line statements, and commentarial traditions.",
                )}
              </p>
              <div className="source-links">
                <a
                  href="https://ctext.org/book-of-changes"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t(
                    "中国哲学书电子化计划 ·《周易》",
                    "Chinese Text Project · Book of Changes",
                  )}
                  <ArrowUpRight size={13} />
                </a>
                <a
                  href="https://en.wikipedia.org/wiki/Hexagram_(I_Ching)"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t(
                    "卦象结构与关系参考",
                    "Hexagram structure and relationships",
                  )}
                  <ArrowUpRight size={13} />
                </a>
              </div>
            </section>
            <section>
              <h2>
                <Layers3 size={17} />
                {t("关系如何计算", "How connections are calculated")}
              </h2>
              <p>
                {t(
                  "变爻：仅切换六爻中的一爻，共192条无向连线。错卦：六爻阴阳全部互换，共32对。综卦：上下顺序反转，共28对异卦，另有8卦反转后仍为自身。互卦：按自下而上的二、三、四、三、四、五爻重新组成。",
                  "One-line changes form 192 undirected connections. Complementation inverts all six lines, forming 32 pairs. Reversal changes their vertical order, forming 28 distinct pairs; 8 hexagrams are unchanged. A nuclear hexagram uses original lines 2, 3, 4, 3, 4, 5, read from bottom to top.",
                )}
              </p>
            </section>
            <section>
              <h2>
                <Orbit size={17} />
                {t("星图不是天象图", "An atlas, not an ancient sky chart")}
              </h2>
              <p>
                {t(
                  "球形布局用于呈现联结与整体感，节点的远近不代表传统卦义的相似度。颜色标识下卦，连线才表达被选中的关系。阴阳与二进制有组合结构上的对应，但不意味着《易经》是现代物理学，更不构成对占验的科学证明。",
                  "The sphere is a contemporary layout for perceiving connections. Spatial proximity does not measure traditional similarity. Colors identify lower trigrams; connections encode the selected relationship. A binary analogy explains combinations, not modern physics, and does not establish scientific evidence for divination.",
                )}
              </p>
            </section>
            <section>
              <h2>
                <Compass size={17} />
                {t("为不同的探索方式而造", "More than one way to explore")}
              </h2>
              <p>
                {t(
                  "拖拽星图旋转，滚轮缩放。也可用 Tab 选择卦象、Enter 进入详情，或切换到图鉴。动画遵循系统的减少动态效果偏好。语言与收藏只保存在当前浏览器中，无需注册。",
                  "Drag to rotate and scroll to zoom. You can also Tab to a hexagram, press Enter for details, or use the library. Animation respects reduced-motion preferences. Language and bookmarks are stored only in your browser; no account is needed.",
                )}
              </p>
            </section>
            <div className="about-signature">
              <BrandMark />
              <span>
                {t("不为预知，只为发现。", "Not to predict. To discover.")}
              </span>
            </div>
          </Dialog>
        )}
        <AnimatePresence>
          {toast && (
            <motion.div
              className="toast"
              role="status"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
            >
              <Check size={15} />
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
