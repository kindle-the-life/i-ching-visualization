import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ArrowUpDown,
  X,
} from "lucide-react";
import { byValue, trigrams, type Lang } from "../data";
import Glyph from "./Glyph";

interface Props {
  lang: Lang;
  onFinish: (id?: number) => void;
  onClose?: () => void;
  inline?: boolean;
  onToggleLanguage?: () => void;
}

export default function Learning({
  lang,
  onFinish,
  onClose,
  inline = false,
  onToggleLanguage,
}: Props) {
  const [step, setStep] = useState(0);
  const [yang, setYang] = useState(true);
  const [trigram, setTrigram] = useState(7);
  const [upper, setUpper] = useState(0);
  const [lower, setLower] = useState(7);
  const [value, setValue] = useState(63);
  const zh = lang === "zh";
  const t = (a: string, b: string) => (zh ? a : b);
  const selectedTrigram = trigrams.find((item) => item.value === trigram)!;
  const composed = byValue.get(lower | (upper << 3))!;
  const changed = byValue.get(value)!;
  const headings = [
    t("从一条线，开始。", "Begin with a single line."),
    t("三爻，八种自然意象。", "Three lines. Eight images."),
    t("两种意象，一个世界。", "Two images. A new world."),
    t("一爻之变，万象更新。", "One line changes everything."),
  ];
  const paragraphs = [
    t(
      "阳爻是连贯的线，阴爻是断开的线。它们是相互依存的两种倾向，不是善恶之分，也不等同于性别。试着轻点线条，感受两种状态。",
      "An unbroken line is yang; a broken line is yin. These are interdependent tendencies, not good and evil, and not equivalents of gender. Touch the line to move between the two states.",
    ),
    t(
      "三条爻线有八种组合，称为八卦。古人用天、地、雷、风等自然意象表达不同的性质。这是一种观察语言，不是八种物理力量。",
      "Three lines make eight combinations: the trigrams. Natural images such as heaven, earth, and thunder convey different qualities. Think of them as a language of observation, not eight physical forces.",
    ),
    t(
      "一个上卦与一个下卦相遇，组成六爻的卦象。8 × 8 = 64。相同的意象，位置不同，关系也会改变。试着交换上下卦。",
      "An upper trigram meets a lower trigram to make a six-line hexagram. 8 × 8 = 64. The same images in different positions create a different relationship. Try exchanging the two.",
    ),
    t(
      "改变任意一爻的阴阳，就会抵达另一个卦。星图中的绿色连线，正是这样的最小变化。六条爻，意味着每一卦都有六个一步可达的邻居。",
      "Change any one line and you reach another hexagram. The green connections in the atlas represent this smallest change. With six lines, every hexagram has six one-step neighbors.",
    ),
  ];

  return (
    <div className={`learning ${inline ? "learning-inline" : ""}`}>
      <div className="learning-top">
        <span className="eyebrow">
          {t(
            "变化之道 / 一次四步的旅程",
            "THE WAY OF CHANGE / A FOUR-STEP JOURNEY",
          )}
        </span>
        {onClose && (
          <div className="dialog-top-actions">
            {onToggleLanguage && (
              <button
                className="dialog-language"
                onClick={onToggleLanguage}
                aria-label={zh ? "Switch to English" : "切换为中文"}
              >
                {zh ? "EN" : "中"}
              </button>
            )}
            <button
              className="icon-button"
              onClick={onClose}
              aria-label={t("关闭指南", "Close guide")}
            >
              <X size={19} />
            </button>
          </div>
        )}
      </div>
      <div
        className="learning-progress"
        aria-label={t("学习进度", "Learning progress")}
      >
        {[0, 1, 2, 3].map((s) => (
          <button
            key={s}
            onClick={() => setStep(s)}
            className={s <= step ? "active" : ""}
            aria-label={t(
              `第${s + 1}步：${headings[s]}`,
              `Step ${s + 1}: ${headings[s]}`,
            )}
            aria-current={s === step ? "step" : undefined}
          >
            <span />0{s + 1}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          className="learning-stage"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.25 }}
        >
          <div className="learning-heading">
            <span className="chapter-number mono">0{step + 1} / 04</span>
            <h1>{headings[step]}</h1>
            <p>{paragraphs[step]}</p>
          </div>
          <div className={`learning-demo demo-${step}`}>
            {step === 0 && (
              <>
                <div className="demo-orbit" />
                <button
                  className={`single-line-demo ${yang ? "yang" : "yin"}`}
                  onClick={() => setYang(!yang)}
                  aria-label={t(
                    `当前${yang ? "阳" : "阴"}爻，点击切换`,
                    `Currently ${yang ? "yang" : "yin"}, click to toggle`,
                  )}
                >
                  <span>
                    <i />
                    <i />
                  </span>
                  <b>{yang ? t("阳", "Yang") : t("阴", "Yin")}</b>
                  <small>
                    {yang
                      ? t("连贯 · 主动 · 开展", "Unbroken · Active · Expansive")
                      : t(
                          "留白 · 接纳 · 回应",
                          "Open · Receptive · Responsive",
                        )}
                  </small>
                </button>
                <span className="demo-hint">
                  {t(
                    "轻点线条，切换阴阳",
                    "TOUCH THE LINE TO CHANGE ITS STATE",
                  )}
                </span>
              </>
            )}
            {step === 1 && (
              <>
                <div className="trigram-demo-main">
                  <Glyph
                    value={trigram}
                    lines={3}
                    color={selectedTrigram.color}
                  />
                  <div>
                    <h2>
                      {zh
                        ? `${selectedTrigram.name} · ${selectedTrigram.nature.zh}`
                        : `${selectedTrigram.pinyin} · ${selectedTrigram.nature.en}`}
                    </h2>
                    <p>{selectedTrigram.quality[lang]}</p>
                  </div>
                </div>
                <div className="trigram-picker">
                  {trigrams.map((tr) => (
                    <button
                      key={tr.value}
                      onClick={() => setTrigram(tr.value)}
                      aria-pressed={trigram === tr.value}
                      className={trigram === tr.value ? "active" : ""}
                    >
                      <Glyph value={tr.value} lines={3} color={tr.color} />
                      <span>{zh ? tr.name : tr.pinyin}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
            {step === 2 && (
              <>
                <div className="compose-controls">
                  <label>
                    <span>{t("上卦", "UPPER TRIGRAM")}</span>
                    <select
                      value={upper}
                      onChange={(e) => setUpper(Number(e.target.value))}
                    >
                      {trigrams.map((tr) => (
                        <option key={tr.value} value={tr.value}>
                          {zh
                            ? `${tr.name} · ${tr.nature.zh}`
                            : `${tr.pinyin} · ${tr.nature.en}`}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="icon-button swap-button"
                    onClick={() => {
                      setUpper(lower);
                      setLower(upper);
                    }}
                    aria-label={t(
                      "交换上下卦",
                      "Exchange upper and lower trigrams",
                    )}
                  >
                    <ArrowUpDown size={20} />
                  </button>
                  <label>
                    <span>{t("下卦", "LOWER TRIGRAM")}</span>
                    <select
                      value={lower}
                      onChange={(e) => setLower(Number(e.target.value))}
                    >
                      {trigrams.map((tr) => (
                        <option key={tr.value} value={tr.value}>
                          {zh
                            ? `${tr.name} · ${tr.nature.zh}`
                            : `${tr.pinyin} · ${tr.nature.en}`}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="composed-hex" aria-live="polite">
                  <Glyph value={composed.value} />
                  <div>
                    <span className="eyebrow">
                      HEXAGRAM {String(composed.id).padStart(2, "0")}
                    </span>
                    <h2>
                      {composed.name}
                      <small>{composed.en}</small>
                    </h2>
                    <p>{composed.image[lang]}</p>
                  </div>
                </div>
              </>
            )}
            {step === 3 && (
              <>
                <div className="guide-change-lines">
                  {[5, 4, 3, 2, 1, 0].map((line) => (
                    <button
                      key={line}
                      className={`guide-change-line ${(value >> line) & 1 ? "yang" : "yin"}`}
                      onClick={() => setValue(value ^ (1 << line))}
                      aria-label={t(
                        `改变第${line + 1}爻`,
                        `Change line ${line + 1}`,
                      )}
                    >
                      <span className="mono">0{line + 1}</span>
                      <span>
                        <i />
                        <i />
                      </span>
                      <b>+</b>
                    </button>
                  ))}
                </div>
                <div className="guide-change-result" aria-live="polite">
                  <span className="eyebrow">
                    HEXAGRAM {String(changed.id).padStart(2, "0")}
                  </span>
                  <h2>{changed.name}</h2>
                  <span>{changed.en}</span>
                  <p>{changed.theme[lang]}</p>
                  <button className="text-button" onClick={() => setValue(63)}>
                    {t("重置为乾卦", "Reset to the Creative")}
                  </button>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="learning-bottom">
        <button
          className="text-button"
          onClick={() => (step > 0 ? setStep(step - 1) : onFinish())}
        >
          <ArrowLeft size={15} />
          {step > 0 ? t("上一步", "Previous") : t("先去探索", "Explore first")}
        </button>
        <button
          className="primary-button"
          onClick={() => (step < 3 ? setStep(step + 1) : onFinish(changed.id))}
        >
          {step < 3
            ? t("继续发现", "Keep discovering")
            : t("进入万象星图", "Enter the atlas")}
          {step < 3 ? <ArrowRight size={16} /> : <ArrowUpRight size={16} />}
        </button>
      </div>
    </div>
  );
}
