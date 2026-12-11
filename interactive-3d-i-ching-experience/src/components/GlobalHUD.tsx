import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Box,
  Compass,
  Grid3X3,
  Languages,
  Orbit,
  RotateCcw,
  Search,
  Sparkles,
  Triangle,
  X
} from 'lucide-react';
import {
  DepthLevel,
  HexagramComputed,
  Locale,
  RelationType,
  TopologyMode
} from '../types/iching';
import { HEXAGRAMS } from '../utils/ichingMath';
import { UI_COPY, t } from '../data/i18n';
import { HexagramGlyph } from './HexagramGlyph';

interface GlobalHUDProps {
  locale: Locale;
  topology: TopologyMode;
  depth: DepthLevel;
  selectedId: number | null;
  hoveredHexagram: HexagramComputed | null;
  activeRelations: Record<RelationType, boolean>;
  showWelcome: boolean;
  onLocaleToggle: () => void;
  onTopologyChange: (mode: TopologyMode) => void;
  onDepthChange: (d: DepthLevel) => void;
  onToggleRelation: (rel: RelationType) => void;
  onSelectHexagram: (id: number) => void;
  onResetPanorama: () => void;
  onOpenPrimer: () => void;
  onDismissWelcome: () => void;
}

const TOPO_ICONS: Record<TopologyMode, React.ReactNode> = {
  armillary: <Orbit className="w-3.5 h-3.5" />,
  matrix: <Grid3X3 className="w-3.5 h-3.5" />,
  hypercube: <Box className="w-3.5 h-3.5" />,
  prism: <Triangle className="w-3.5 h-3.5" />
};

export const GlobalHUD: React.FC<GlobalHUDProps> = ({
  locale,
  topology,
  depth,
  selectedId,
  hoveredHexagram,
  activeRelations,
  showWelcome,
  onLocaleToggle,
  onTopologyChange,
  onDepthChange,
  onToggleRelation,
  onSelectHexagram,
  onResetPanorama,
  onOpenPrimer,
  onDismissWelcome
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [showTopoInfo, setShowTopoInfo] = useState(false);

  const filteredHexagrams = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HEXAGRAMS;
    return HEXAGRAMS.filter((h) => {
      return (
        String(h.id) === q ||
        h.name.zh.includes(q) ||
        h.name.en.toLowerCase().includes(q) ||
        h.pinyin.toLowerCase().includes(q) ||
        h.binaryBottomUp.includes(q) ||
        h.subtitle.zh.includes(q) ||
        h.subtitle.en.toLowerCase().includes(q) ||
        h.upperTrigram.nature.zh.includes(q) ||
        h.lowerTrigram.nature.zh.includes(q) ||
        h.upperTrigram.nature.en.toLowerCase().includes(q) ||
        h.lowerTrigram.nature.en.toLowerCase().includes(q)
      );
    });
  }, [query]);

  const drawerOffsetClass = selectedId !== null ? 'lg:pr-[512px]' : '';

  return (
    <>
      {/* TOP NAVIGATION BAR (Non-blocking floating corners) */}
      <header
        className={`fixed top-3 left-3 right-3 z-20 pointer-events-none flex items-start justify-between gap-2 transition-all duration-300 ${drawerOffsetClass}`}
      >
        {/* Top-Left Brand + Search Trigger */}
        <div className="pointer-events-auto flex flex-col gap-2 max-w-[65vw] sm:max-w-none">
          <div className="flex items-center gap-2">
            <div className="glass-pill rounded-2xl px-3.5 py-2 flex items-center gap-2.5">
              {/* Minimalist Optical Interference Emblem */}
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#D9A55B]/25 via-[#0E1525] to-[#4FA9A4]/25 border border-[#D9A55B]/35 flex items-center justify-center shrink-0">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <rect x="2" y="2.5" width="12" height="1.8" rx="0.9" fill="#F2CA80" />
                  <rect x="2" y="7.1" width="4.8" height="1.8" rx="0.9" fill="#64CBC5" />
                  <rect x="9.2" y="7.1" width="4.8" height="1.8" rx="0.9" fill="#64CBC5" />
                  <rect x="2" y="11.7" width="12" height="1.8" rx="0.9" fill="#F2CA80" />
                </svg>
              </div>
              <div className="leading-tight">
                <h1 className="font-serif-editorial text-sm sm:text-base font-semibold tracking-wide text-[#F7F3EA]">
                  {t(UI_COPY.brand.title, locale)}
                </h1>
                <p className="text-[10px] text-[#95A0B6] hidden sm:block">
                  {t(UI_COPY.brand.subtitle, locale)}
                </p>
              </div>
            </div>

            {/* 64-Hexagram Search & Index Button */}
            <button
              onClick={() => setSearchOpen((v) => !v)}
              className={`glass-pill rounded-xl px-3 py-2.5 flex items-center gap-1.5 text-xs transition-all cursor-pointer ${
                searchOpen
                  ? 'border-[#D9A55B]/55 text-[#F6D794] bg-[#D9A55B]/12'
                  : 'text-[#CFD6E5] hover:text-[#F6D794] hover:border-white/20'
              }`}
              title={t(UI_COPY.nav.allHexagrams, locale)}
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t(UI_COPY.nav.allHexagrams, locale)}</span>
            </button>
          </div>

          {/* Expandable 64-Hexagram Quick Finder Popover */}
          {searchOpen && (
            <div className="w-[min(92vw,370px)] glass-panel rounded-2xl p-3 space-y-2.5 animate-fade-up">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#8A94AA] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t(UI_COPY.nav.searchPlaceholder, locale)}
                  autoFocus
                  className="w-full bg-[#070A12]/90 border border-white/12 focus:border-[#D9A55B]/60 rounded-xl pl-8 pr-8 py-2 text-xs text-[#ECEAE4] placeholder-[#7B859B] outline-none"
                />
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A94AA] hover:text-[#ECEAE4] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="max-h-[300px] overflow-y-auto custom-scroll grid grid-cols-2 gap-1.5 pr-1">
                {filteredHexagrams.map((h) => {
                  const isSel = h.id === selectedId;
                  return (
                    <button
                      key={h.id}
                      onClick={() => {
                        onSelectHexagram(h.id);
                        setSearchOpen(false);
                      }}
                      className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                        isSel
                          ? 'bg-[#D9A55B]/18 border-[#D9A55B]/50'
                          : 'bg-white/[0.025] border-white/6 hover:bg-white/[0.07] hover:border-white/18'
                      }`}
                    >
                      <HexagramGlyph lines={h.lines} size="xs" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium text-[#F3EFE6] truncate">
                          <span className="font-mono-tech text-[10px] text-[#95A0B6] mr-1">
                            {String(h.id).padStart(2, '0')}
                          </span>
                          {locale === 'zh' ? h.name.zh : h.name.en.split('·')[0].trim()}
                        </div>
                        <div className="text-[10px] text-[#8E98AC] truncate">
                          {t(h.upperTrigram.nature, locale)}/{t(h.lowerTrigram.nature, locale)} · {h.binaryBottomUp}
                        </div>
                      </div>
                    </button>
                  );
                })}
                {filteredHexagrams.length === 0 && (
                  <div className="col-span-2 py-6 text-center text-xs text-[#8E98AC]">
                    {locale === 'zh' ? '未找到匹配卦象' : 'No matching hexagrams'}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Top-Right Compact Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap justify-end">
          {/* Science Primer Lab CTA */}
          <button
            onClick={onOpenPrimer}
            className="glass-pill rounded-xl px-3 py-2 flex items-center gap-1.5 text-xs font-medium text-[#F6D794] border-[#D9A55B]/35 hover:bg-[#D9A55B]/15 transition-all cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t(UI_COPY.nav.sciencePrimer, locale)}</span>
          </button>

          {/* Depth Switcher (Desktop Quick Access) */}
          <div className="hidden xl:flex items-center glass-pill rounded-xl p-1 gap-0.5">
            {([1, 2, 3] as DepthLevel[]).map((lvl) => (
              <button
                key={lvl}
                onClick={() => onDepthChange(lvl)}
                title={t(UI_COPY.depth.levels[lvl].desc, locale)}
                className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                  depth === lvl
                    ? 'bg-white/12 text-[#F6D794]'
                    : 'text-[#8E98AC] hover:text-[#ECEAE4]'
                }`}
              >
                L{lvl}
              </button>
            ))}
          </div>

          {/* One-Click Bilingual Toggle */}
          <button
            onClick={onLocaleToggle}
            className="glass-pill rounded-xl px-2.5 py-2 flex items-center gap-1.5 text-xs font-mono-tech text-[#DCE2EE] hover:text-[#F6D794] hover:border-white/25 transition-all cursor-pointer"
            title="Switch Chinese / English"
          >
            <Languages className="w-3.5 h-3.5 text-[#67C8C2]" />
            <span>{locale === 'zh' ? 'EN' : '中文'}</span>
          </button>

          {/* Reset Camera / Panorama */}
          <button
            onClick={onResetPanorama}
            className="glass-pill rounded-xl p-2 text-[#B8C0D0] hover:text-[#F6D794] hover:border-white/25 transition-all cursor-pointer"
            title={t(UI_COPY.nav.resetView, locale)}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* FLOATING HOVER INSPECTOR CARD (Bottom-Left, zero clutter) */}
      {hoveredHexagram && !showWelcome && (
        <div className="fixed left-3 bottom-28 sm:bottom-24 z-20 pointer-events-none max-w-[300px] glass-panel rounded-2xl p-3.5 animate-fade-up hidden sm:block">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#070A12]/80 border border-white/10 shrink-0">
              <HexagramGlyph lines={hoveredHexagram.lines} size="sm" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono-tech text-[10px] text-[#D9A55B]">
                  #{String(hoveredHexagram.id).padStart(2, '0')}
                </span>
                <span className="font-serif-editorial text-base font-semibold text-[#F7F3EA] truncate">
                  {t(hoveredHexagram.name, locale)}
                </span>
              </div>
              <div className="text-[10.5px] text-[#8AD9D4] mt-0.5">
                {t(hoveredHexagram.upperTrigram.nature, locale)} / {t(hoveredHexagram.lowerTrigram.nature, locale)} ·{' '}
                <span className="font-mono-tech text-[#98A0B3]">
                  {hoveredHexagram.binaryBottomUp} · {hoveredHexagram.dominantWavelengthNm}nm
                </span>
              </div>
              <p className="text-[11.5px] text-[#CFD6E5] mt-1.5 leading-snug line-clamp-2">
                {t(hoveredHexagram.essence, locale)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* NON-BLOCKING FIRST-VISIT ORIENTATION CARD */}
      {showWelcome && selectedId === null && (
        <div className="fixed left-3 sm:left-5 bottom-28 sm:bottom-24 z-25 max-w-md glass-panel rounded-2xl p-4 sm:p-5 space-y-3 animate-fade-up">
          <div className="flex items-start justify-between gap-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D9A55B]/15 border border-[#D9A55B]/35 text-[10.5px] font-medium text-[#F5D38E]">
              <Sparkles className="w-3 h-3" />
              {t(UI_COPY.welcome.badge, locale)}
            </div>
            <button
              onClick={onDismissWelcome}
              className="text-[#8E98AC] hover:text-[#ECEAE4] cursor-pointer p-0.5"
              aria-label={t(UI_COPY.nav.close, locale)}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h2 className="font-serif-editorial text-lg sm:text-xl font-semibold text-[#F7F3EA] leading-snug">
            {t(UI_COPY.welcome.headline, locale)}
          </h2>
          <p className="text-xs leading-relaxed text-[#C2C9D8]">
            {t(UI_COPY.welcome.body, locale)}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              onClick={() => {
                onDismissWelcome();
                onOpenPrimer();
              }}
              className="px-3.5 py-2 rounded-xl bg-[#D9A55B] hover:bg-[#E7BA72] text-[#080B12] font-semibold text-xs transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              {t(UI_COPY.welcome.ctaLab, locale)}
            </button>
            <button
              onClick={onDismissWelcome}
              className="px-3.5 py-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-[#ECEAE4] font-medium text-xs transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <Compass className="w-3.5 h-3.5 text-[#67C8C2]" />
              {t(UI_COPY.welcome.ctaExplore, locale)}
            </button>
          </div>

          {/* Curated One-Click Scientific Highlight Jumps */}
          <div className="pt-2 border-t border-white/8 space-y-1.5">
            <div className="text-[10px] uppercase tracking-wider text-[#8C96AA]">
              {locale === 'zh' ? '精选科学意象 · 一键飞跃体验' : 'Featured Science Highlights'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 1, zh: '#01 乾 · 相干源', en: '#01 Qian · Coherent Beam' },
                { id: 11, zh: '#11 泰 · 热力学对流', en: '#11 Tai · Convection' },
                { id: 30, zh: '#30 离 · 双缝成像', en: '#30 Li · Double-Slit' },
                { id: 63, zh: '#63 既济 · 光子晶格', en: '#63 Ji Ji · Bragg Grating' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => onSelectHexagram(item.id)}
                  className="px-2 py-1 rounded-lg bg-white/[0.04] hover:bg-[#D9A55B]/15 border border-white/8 hover:border-[#D9A55B]/40 text-[11px] text-[#DCE2EE] hover:text-[#F8E2B0] transition-all cursor-pointer"
                >
                  {item[locale]}
                </button>
              ))}
            </div>
          </div>

          <div className="text-[10.5px] text-[#838EA5] pt-0.5 font-mono-tech">
            {t(UI_COPY.welcome.tipOrbit, locale)}
          </div>
        </div>
      )}

      {/* BOTTOM FLOATING TOPOLOGY & RELATIONSHIP DOCK */}
      <footer
        className={`fixed bottom-3 left-3 right-3 z-20 pointer-events-none flex flex-col items-center gap-2 transition-all duration-300 ${drawerOffsetClass}`}
      >
        {/* Optional Topology Scientific Geometry Caption */}
        {showTopoInfo && (
          <div className="pointer-events-auto max-w-xl glass-panel rounded-xl px-4 py-2.5 text-xs text-[#D2D8E6] leading-relaxed flex items-start justify-between gap-3 animate-fade-up">
            <div>
              <span className="font-semibold text-[#F5D38E] mr-1.5">
                {t(UI_COPY.topologies[topology].name, locale)}:
              </span>
              {t(UI_COPY.topologies[topology].desc, locale)}
            </div>
            <button
              onClick={() => setShowTopoInfo(false)}
              className="text-[#8E98AC] hover:text-[#ECEAE4] cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 max-w-full">
          {/* 4 Spatial Topologies Switcher */}
          <div className="glass-pill rounded-2xl p-1 flex items-center gap-0.5">
            {(['armillary', 'matrix', 'hypercube', 'prism'] as TopologyMode[]).map(
              (mode) => {
                const active = topology === mode;
                return (
                  <button
                    key={mode}
                    onClick={() => {
                      onTopologyChange(mode);
                      setShowTopoInfo(true);
                    }}
                    title={t(UI_COPY.topologies[mode].desc, locale)}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#D9A55B]/25 to-[#4FA9A4]/20 text-[#F8E2B0] border border-[#D9A55B]/45'
                        : 'text-[#97A2B8] hover:text-[#ECEAE4] hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    {TOPO_ICONS[mode]}
                    <span>{t(UI_COPY.topologies[mode].short, locale)}</span>
                  </button>
                );
              }
            )}
          </div>

          {/* 5 Optical Relationship Beam Filters */}
          <div className="glass-pill rounded-2xl p-1 flex items-center gap-0.5 overflow-x-auto max-w-full">
            {(['cuo', 'zong', 'hu', 'zhi', 'seq'] as RelationType[]).map((rel) => {
              const meta = UI_COPY.relations[rel];
              const on = activeRelations[rel];
              return (
                <button
                  key={rel}
                  onClick={() => onToggleRelation(rel)}
                  title={`${t(meta.name, locale)} — ${t(meta.desc, locale)}`}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    on
                      ? 'bg-white/10 text-[#F3EFE6] border border-white/18'
                      : 'text-[#778196] hover:text-[#B8C0D0] border border-transparent'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full transition-opacity"
                    style={{
                      backgroundColor: meta.color,
                      opacity: on ? 1 : 0.3,
                      boxShadow: on ? `0 0 8px ${meta.color}` : 'none'
                    }}
                  />
                  <span>{t(meta.short, locale)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </footer>
    </>
  );
};
