import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Bookmark, Search, X } from "lucide-react";
import { number, searchHexagrams, trigrams, type Lang } from "../data";
import Glyph from "./Glyph";

interface Props {
  lang: Lang;
  saved: number[];
  onOpen: (id: number) => void;
  initialQuery?: string;
}

export default function Library({
  lang,
  saved,
  onOpen,
  initialQuery = "",
}: Props) {
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState("all");
  const [bookmarks, setBookmarks] = useState(false);
  const zh = lang === "zh";
  const t = (a: string, b: string) => (zh ? a : b);
  const results = useMemo(
    () =>
      searchHexagrams(query).filter(
        (h) =>
          (filter === "all" || h.lower.value === Number(filter)) &&
          (!bookmarks || saved.includes(h.id)),
      ),
    [query, filter, bookmarks, saved],
  );
  return (
    <div className="library-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">THE SIXTY-FOUR / A FIELD GUIDE</span>
          <h1>
            {t("六十四卦，六十四种处境。", "Sixty-four windows on change.")}
          </h1>
          <p>
            {t(
              "不必记住所有答案，从一个与你共鸣的意象开始。",
              "You do not need all the answers. Begin with an image that resonates.",
            )}
          </p>
        </div>
        <span className="library-total mono">
          64<span>HEXAGRAMS</span>
        </span>
      </div>
      <div className="library-toolbar">
        <label className="library-search">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(
              "搜索卦名、拼音或意象",
              "Search names, pinyin, or images",
            )}
            aria-label={t("搜索六十四卦", "Search the 64 hexagrams")}
          />
          {query && (
            <button
              className="icon-button"
              onClick={() => setQuery("")}
              aria-label={t("清空搜索", "Clear search")}
            >
              <X size={15} />
            </button>
          )}
        </label>
        <div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label={t("按下卦筛选", "Filter by lower trigram")}
          >
            <option value="all">{t("全部下卦", "All lower trigrams")}</option>
            {trigrams.map((tr) => (
              <option key={tr.value} value={tr.value}>
                {zh
                  ? `${tr.name} · ${tr.nature.zh}`
                  : `${tr.pinyin} · ${tr.nature.en}`}
              </option>
            ))}
          </select>
          <button
            className={`bookmark-filter ${bookmarks ? "active" : ""}`}
            aria-pressed={bookmarks}
            onClick={() => setBookmarks(!bookmarks)}
          >
            <Bookmark size={15} fill={bookmarks ? "currentColor" : "none"} />
            <span>{t("我的收藏", "Bookmarks")}</span>
            <small>{saved.length}</small>
          </button>
        </div>
      </div>
      <div className="library-count">
        <span>{t("依文王卦序排列", "IN THE KING WEN SEQUENCE")}</span>
        <span>
          {zh ? `${results.length} 个卦象` : `${results.length} hexagrams`}
        </span>
      </div>
      {results.length > 0 ? (
        <div className="hexagram-library">
          {results.map((h, index) => (
            <motion.button
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.25,
                delay: Math.min(index * 0.018, 0.3),
              }}
              key={h.id}
              className="library-hex"
              onClick={() => onOpen(h.id)}
            >
              <span className="library-hex-top">
                <span className="mono">{number(h.id)}</span>
                {saved.includes(h.id) ? (
                  <Bookmark size={12} fill="currentColor" />
                ) : (
                  <ArrowUpRight size={14} />
                )}
              </span>
              <Glyph value={h.value} color={h.lower.color} />
              <span className="library-hex-name">
                {h.name}
                <small>{zh ? h.pinyin : h.en}</small>
              </span>
              <span className="library-hex-theme">{h.theme[lang]}</span>
            </motion.button>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={26} />
          <h2>
            {bookmarks && !saved.length
              ? t("把共鸣的卦，留在这里。", "Keep the images that resonate.")
              : t("还没有找到这个意象", "No matching images yet")}
          </h2>
          <p>
            {bookmarks && !saved.length
              ? t(
                  "进入任意单卦，点击书签即可收藏。",
                  "Open any hexagram and select the bookmark to save it.",
                )
              : t(
                  "试试“水”“乾”或英文关键词，或放宽筛选条件。",
                  'Try "Water", "Qian", or relax your filters.',
                )}
          </p>
          <button
            className="text-button"
            onClick={() => {
              setQuery("");
              setFilter("all");
              setBookmarks(false);
            }}
          >
            {t("查看全部卦象", "See all hexagrams")}
            <ArrowRightIcon />
          </button>
        </div>
      )}
    </div>
  );
}

function ArrowRightIcon() {
  return <ArrowUpRight size={15} />;
}
