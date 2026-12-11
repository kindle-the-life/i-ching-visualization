import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  RotateCcw,
  X,
} from "lucide-react";
import {
  byValue,
  changeLine,
  complement,
  displayName,
  hexagrams,
  nuclear,
  number,
  reverse,
  type Hexagram,
  type Lang,
} from "../data";
import Dialog from "./Dialog";
import Glyph from "./Glyph";

interface Props {
  id: number;
  lang: Lang;
  saved: number[];
  onSave: (id: number) => void;
  onClose: () => void;
  onNavigate: (id: number) => void;
  onToggleLanguage: () => void;
}
type DetailTab = "meaning" | "structure" | "relations";
const lineNames = ["初爻", "二爻", "三爻", "四爻", "五爻", "上爻"];

export default function Detail({
  id,
  lang,
  saved,
  onSave,
  onClose,
  onNavigate,
  onToggleLanguage,
}: Props) {
  const h = hexagrams[id - 1];
  const [tab, setTab] = useState<DetailTab>("meaning");
  const [mutations, setMutations] = useState(0);
  const [history, setHistory] = useState<number[]>([id]);
  const [showOriginal, setShowOriginal] = useState(false);
  const result = byValue.get(h.value ^ mutations)!;
  const zh = lang === "zh";
  const t = (a: string, b: string) => (zh ? a : b);

  useEffect(() => {
    setMutations(0);
    setShowOriginal(false);
    setHistory((old) =>
      old[old.length - 1] === id ? old : [...old.slice(-6), id],
    );
  }, [id]);

  const relationData: {
    label: string;
    sub: string;
    target: Hexagram;
    color: string;
  }[] = [
    {
      label: t("错卦", "Complement"),
      sub: t("六爻阴阳全部互换", "Invert all six lines"),
      target: complement(h.value),
      color: "#c6b17e",
    },
    {
      label: t("综卦", "Reversal"),
      sub: t("将六爻的上下顺序反转", "Read the six lines in reverse"),
      target: reverse(h.value),
      color: "#a99ac5",
    },
    {
      label: t("互卦", "Nuclear hexagram"),
      sub: t(
        "取二三四爻为下、三四五爻为上",
        "Inner lines 2-3-4 below, 3-4-5 above",
      ),
      target: nuclear(h.value),
      color: "#7fb69f",
    },
  ];

  return (
    <Dialog
      onClose={onClose}
      className="detail-modal"
      label={t(`${h.name}卦详情`, `${h.en}, hexagram details`)}
    >
      <div className="detail-topbar">
        <button className="text-button back-button" onClick={onClose}>
          <ArrowLeft size={15} />
          {t("返回探索", "Back to exploration")}
        </button>
        <div className="detail-pager">
          <button
            className="icon-button"
            aria-label={t("上一卦", "Previous hexagram")}
            onClick={() => onNavigate(id === 1 ? 64 : id - 1)}
          >
            <ChevronLeft size={17} />
          </button>
          <span className="mono">
            {number(id)} <span>/ 64</span>
          </span>
          <button
            className="icon-button"
            aria-label={t("下一卦", "Next hexagram")}
            onClick={() => onNavigate(id === 64 ? 1 : id + 1)}
          >
            <ChevronRight size={17} />
          </button>
          <span className="vertical-rule" />
          <button
            className="dialog-language"
            onClick={onToggleLanguage}
            aria-label={zh ? "Switch to English" : "切换为中文"}
          >
            {zh ? "EN" : "中"}
          </button>
          <button
            className={`icon-button ${saved.includes(id) ? "is-saved" : ""}`}
            aria-label={
              saved.includes(id)
                ? t("取消收藏", "Remove bookmark")
                : t("收藏此卦", "Bookmark hexagram")
            }
            aria-pressed={saved.includes(id)}
            onClick={() => onSave(id)}
          >
            <Bookmark
              size={17}
              fill={saved.includes(id) ? "currentColor" : "none"}
            />
          </button>
          <button
            className="icon-button"
            aria-label={t("关闭详情", "Close details")}
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>
      </div>
      <div className="detail-body">
        <div className="detail-visual">
          <span className="eyebrow">
            {t("六爻之间，变化发生", "SIX LINES. ENDLESS CHANGE.")}
          </span>
          <div
            className="interactive-hex"
            role="group"
            aria-label={t(
              "点击爻线切换阴阳，爻位自下向上计数",
              "Toggle lines between yin and yang. Lines are counted from bottom to top",
            )}
          >
            {[5, 4, 3, 2, 1, 0].map((line) => (
              <button
                key={line}
                className={`editable-line ${(result.value >> line) & 1 ? "yang" : "yin"} ${(mutations >> line) & 1 ? "changed" : ""} ${line === 3 ? "trigram-break" : ""}`}
                aria-label={t(
                  `${lineNames[line]}，${(result.value >> line) & 1 ? "阳" : "阴"}，点击改变`,
                  `Line ${line + 1}, ${(result.value >> line) & 1 ? "yang" : "yin"}, toggle to change`,
                )}
                aria-pressed={Boolean((mutations >> line) & 1)}
                onClick={() => setMutations((m) => m ^ (1 << line))}
              >
                <span className="line-index mono">0{line + 1}</span>
                <span className="editable-line-bars">
                  <i />
                  <i />
                </span>
                <span className="line-change-mark">
                  {(mutations >> line) & 1 ? <Check size={13} /> : "+"}
                </span>
              </button>
            ))}
            <div className="hex-read-direction">
              <span />
              {t("自下而上", "BOTTOM TO TOP")}
            </div>
          </div>
          <div className="visual-caption">
            <span>
              {t(
                "轻点任一爻，观察一卦如何成为另一卦。",
                "Touch a line. See one hexagram become another.",
              )}
            </span>
          </div>
          <div className="transformation-result" aria-live="polite">
            {mutations ? (
              <>
                <span className="eyebrow">
                  {t("变化之后", "AFTER THE CHANGE")}
                </span>
                <button
                  className="result-link"
                  onClick={() => onNavigate(result.id)}
                >
                  <span>{h.name}</span>
                  <ArrowRight size={19} />
                  <strong>{result.name}</strong>
                  <span className="result-english">{result.en}</span>
                  <ArrowUpRight size={18} />
                </button>
                <button
                  className="text-button reset-lines"
                  onClick={() => setMutations(0)}
                >
                  <RotateCcw size={12} />
                  {t("还原卦象", "Reset lines")}
                </button>
              </>
            ) : (
              <>
                <span className="visual-trigram">
                  <Glyph
                    value={h.upper.value}
                    lines={3}
                    color={h.upper.color}
                  />
                  <span>
                    {t("上卦", "UPPER")}
                    <b>
                      {zh
                        ? `${h.upper.name} · ${h.upper.nature.zh}`
                        : `${h.upper.pinyin} · ${h.upper.nature.en}`}
                    </b>
                  </span>
                </span>
                <span className="visual-trigram">
                  <Glyph
                    value={h.lower.value}
                    lines={3}
                    color={h.lower.color}
                  />
                  <span>
                    {t("下卦", "LOWER")}
                    <b>
                      {zh
                        ? `${h.lower.name} · ${h.lower.nature.zh}`
                        : `${h.lower.pinyin} · ${h.lower.nature.en}`}
                    </b>
                  </span>
                </span>
              </>
            )}
          </div>
          <p className="visual-footnote">
            {t(
              "卦是观察处境的语言，而非对命运的定论。",
              "A language for reflecting on situations, not a verdict on fate.",
            )}
          </p>
        </div>
        <div className="detail-content">
          <div className="detail-title-block">
            <span className="eyebrow">
              HEXAGRAM {number(id)} <span className="eyebrow-separator">/</span>{" "}
              {h.pinyin.toUpperCase()}
            </span>
            <div className="detail-title">
              <h1>{h.name}</h1>
              <span>{h.en}</span>
            </div>
            <p className="detail-theme">{h.theme[lang]}</p>
          </div>
          <div
            className="detail-tabs"
            role="tablist"
            aria-label={t("单卦内容", "Hexagram content")}
            onKeyDown={(event) => {
              const tabs: DetailTab[] = ["meaning", "structure", "relations"];
              if (
                !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
              )
                return;
              event.preventDefault();
              const index =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? 2
                    : (tabs.indexOf(tab) +
                        (event.key === "ArrowRight" ? 1 : 2)) %
                      3;
              setTab(tabs[index]);
              document.getElementById(`detail-tab-${tabs[index]}`)?.focus();
            }}
          >
            {(["meaning", "structure", "relations"] as DetailTab[]).map(
              (value, i) => (
                <button
                  id={`detail-tab-${value}`}
                  role="tab"
                  tabIndex={tab === value ? 0 : -1}
                  aria-selected={tab === value}
                  aria-controls={`detail-panel-${value}`}
                  key={value}
                  className={tab === value ? "active" : ""}
                  onClick={() => setTab(value)}
                >
                  {
                    [
                      t("卦意", "Meaning"),
                      t("结构", "Structure"),
                      t("关系与转化", "Relationships"),
                    ][i]
                  }
                </button>
              ),
            )}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              className="detail-tab-content"
              id={`detail-panel-${tab}`}
              role="tabpanel"
              aria-labelledby={`detail-tab-${tab}`}
              initial={{ opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {tab === "meaning" && (
                <>
                  <blockquote className="image-quote">
                    <span className="section-label">
                      {t("《象传》中的意象", "THE IMAGE TRADITION")}
                    </span>
                    <p>{h.image[lang]}</p>
                    {!zh && (
                      <button
                        className="text-button original-toggle"
                        onClick={() => setShowOriginal(!showOriginal)}
                      >
                        {showOriginal
                          ? "Hide Chinese source"
                          : "Read the Chinese source"}
                      </button>
                    )}
                    {showOriginal && (
                      <p lang="zh" className="original-text">
                        {h.image.zh}
                      </p>
                    )}
                  </blockquote>
                  <section className="meaning-copy">
                    <h2>{t("如何理解", "A way to understand")}</h2>
                    <p>{h.meaning[lang]}</p>
                  </section>
                  <button
                    className="inline-explore"
                    onClick={() => setTab("structure")}
                  >
                    <span>
                      <span className="mini-orbit" />
                      {t(
                        "从意象，走进它的结构",
                        "From the image to its structure",
                      )}
                    </span>
                    <ArrowRight size={17} />
                  </button>
                  <p className="interpretation-note">
                    <Info size={13} />
                    {t(
                      "以上为面向当代读者的简明解读，不替代原典与不同注疏。",
                      "A contemporary introductory reading, not a substitute for the original text or its diverse commentaries.",
                    )}
                  </p>
                </>
              )}
              {tab === "structure" && (
                <>
                  <p className="tab-intro">
                    {t(
                      "每一卦由六爻构成，自下而上阅读。下面三爻为下卦，上面三爻为上卦。两种意象在这里相遇。",
                      "Read the six lines from bottom to top. The lower three form the lower trigram; the upper three form the upper trigram. Two images meet in one structure.",
                    )}
                  </p>
                  {[
                    {
                      tr: h.upper,
                      title: t("上卦 · 第四至第六爻", "UPPER · LINES 4 TO 6"),
                    },
                    {
                      tr: h.lower,
                      title: t("下卦 · 第一至第三爻", "LOWER · LINES 1 TO 3"),
                    },
                  ].map(({ tr, title }) => (
                    <div className="structure-row" key={title}>
                      <Glyph value={tr.value} lines={3} color={tr.color} />
                      <div>
                        <span className="section-label">{title}</span>
                        <h2>
                          {zh
                            ? `${tr.name}为${tr.nature.zh}`
                            : `${tr.pinyin} · ${tr.nature.en}`}
                        </h2>
                        <p>{tr.quality[lang]}</p>
                      </div>
                    </div>
                  ))}
                  <div className="binary-explanation">
                    <div>
                      <span className="section-label">
                        {t(
                          "此图中的二进制编码",
                          "BINARY LABEL USED IN THIS ATLAS",
                        )}
                      </span>
                      <span className="binary-code mono">
                        {h.value.toString(2).padStart(6, "0")}
                      </span>
                    </div>
                    <p>
                      {t(
                        "阳为1，阴为0，以初爻为最低位。六个位置各有两种状态，因此共有 2⁶ = 64 种组合。这是结构类比，不是对卦义的科学证明。",
                        "Yang is 1, yin is 0; the bottom line is the least significant bit. Six positions with two states give 2⁶ = 64 combinations. This is a structural analogy, not scientific proof of any interpretation.",
                      )}
                    </p>
                  </div>
                </>
              )}
              {tab === "relations" && (
                <>
                  <p className="tab-intro">
                    {t(
                      "同一结构，可以从互补、反转与内部重组的角度观察。点选任一卦，沿着关系继续探索。",
                      "Observe a structure through complementation, reversal, or its inner lines. Select a related hexagram to continue your exploration.",
                    )}
                  </p>
                  <div className="relationship-list">
                    {relationData.map((r) => (
                      <button
                        className="relationship-row"
                        key={r.label}
                        onClick={() => onNavigate(r.target.id)}
                      >
                        <Glyph value={r.target.value} color={r.color} />
                        <span className="relation-copy">
                          <strong>{r.label}</strong>
                          <small>{r.sub}</small>
                        </span>
                        <span className="relation-target">
                          {displayName(r.target, lang)}
                          {r.target.id === id && (
                            <small>{t("自身", "itself")}</small>
                          )}
                        </span>
                        <ArrowUpRight size={15} />
                      </button>
                    ))}
                  </div>
                  <h2 className="line-neighbors-title">
                    {t("一爻之变 · 六条路径", "ONE LINE · SIX POSSIBLE PATHS")}
                  </h2>
                  <div className="line-neighbors">
                    {[0, 1, 2, 3, 4, 5].map((line) => {
                      const target = changeLine(h.value, line);
                      return (
                        <button
                          key={line}
                          onClick={() => onNavigate(target.id)}
                        >
                          <span>
                            {zh
                              ? `${lineNames[line]}变`
                              : `Change line ${line + 1}`}
                          </span>
                          <b>{displayName(target, lang)}</b>
                          <ArrowRight size={13} />
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="detail-trail">
        <span>{t("探索足迹", "YOUR PATH")}</span>
        <div>
          {history.map((item, i) => (
            <span key={`${item}-${i}`}>
              <button
                aria-current={i === history.length - 1 ? "step" : undefined}
                onClick={() => onNavigate(item)}
              >
                {zh ? hexagrams[item - 1].name : hexagrams[item - 1].pinyin}
              </button>
              {i !== history.length - 1 && <ChevronRight size={11} />}
            </span>
          ))}
        </div>
      </div>
    </Dialog>
  );
}
