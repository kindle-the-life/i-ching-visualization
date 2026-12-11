import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  ChevronLeft,
  Compass,
  FlaskConical,
  GitBranch,
  Layers,
  RotateCcw,
  Sigma,
  Sparkles,
  Sun,
  Waves
} from 'lucide-react';
import {
  Bit,
  DepthLevel,
  HexagramComputed,
  Locale,
  ScienceLens
} from '../types/iching';
import {
  HEXAGRAM_BY_ID,
  findHexagramByLines
} from '../utils/ichingMath';
import { UI_COPY, t } from '../data/i18n';
import { HexagramGlyph } from './HexagramGlyph';
import { OpticalWaveCanvas } from './OpticalWaveCanvas';

interface HexagramDetailDrawerProps {
  hexagram: HexagramComputed;
  locale: Locale;
  depth: DepthLevel;
  onDepthChange: (d: DepthLevel) => void;
  onSelectHexagram: (id: number) => void;
  onPreviewTarget: (id: number | null) => void;
  onClose: () => void;
}

export const HexagramDetailDrawer: React.FC<HexagramDetailDrawerProps> = ({
  hexagram,
  locale,
  depth,
  onDepthChange,
  onSelectHexagram,
  onPreviewTarget,
  onClose
}) => {
  const [activeLens, setActiveLens] = useState<ScienceLens>('optics');
  const [simLines, setSimLines] = useState<Bit[]>([...hexagram.lines]);

  // Reset interactive modulator whenever user navigates to a new hexagram
  useEffect(() => {
    setSimLines([...hexagram.lines]);
  }, [hexagram.id]);

  const mutatedHex = useMemo(() => findHexagramByLines(simLines), [simLines]);
  const isMutated = mutatedHex.id !== hexagram.id;
  const changedIndices = useMemo(
    () =>
      simLines
        .map((b, i) => (b !== hexagram.lines[i] ? i : -1))
        .filter((i) => i !== -1),
    [simLines, hexagram.lines]
  );

  const toggleSimLine = (idx: number) => {
    setSimLines((prev) => {
      const next = [...prev];
      next[idx] = next[idx] === 1 ? 0 : 1;
      return next;
    });
  };

  const cuoHex = HEXAGRAM_BY_ID[hexagram.cuoId];
  const zongHex = HEXAGRAM_BY_ID[hexagram.zongId];
  const huHex = HEXAGRAM_BY_ID[hexagram.huId];
  const prevId = hexagram.id === 1 ? 64 : hexagram.id - 1;
  const nextId = hexagram.id === 64 ? 1 : hexagram.id + 1;

  // Orbital angle pointer math for Astronomy SVG dial
  const dialRad = ((hexagram.orbitalAngleDeg - 90) * Math.PI) / 180;
  const dialDotX = 48 + Math.cos(dialRad) * 34;
  const dialDotY = 48 + Math.sin(dialRad) * 34;

  const lensTabs: { id: ScienceLens; icon: React.ReactNode }[] = [
    { id: 'optics', icon: <Waves className="w-3.5 h-3.5" /> },
    { id: 'math', icon: <Sigma className="w-3.5 h-3.5" /> },
    { id: 'chemistry', icon: <FlaskConical className="w-3.5 h-3.5" /> },
    { id: 'astronomy', icon: <Sun className="w-3.5 h-3.5" /> }
  ];

  return (
    <aside
      className="fixed top-3 right-3 bottom-3 z-30 w-[calc(100vw-24px)] sm:w-[460px] lg:w-[500px] glass-panel rounded-2xl flex flex-col overflow-hidden animate-slide-right"
      aria-label="Hexagram Detail Observatory"
    >
      {/* Top Sticky Bar */}
      <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 shrink-0 bg-[#0A0E18]/60">
        <button
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#CFD6E5] hover:text-[#F5D38E] transition-colors cursor-pointer px-2 py-1 rounded-lg hover:bg-white/5"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{t(UI_COPY.detail.backToCosmos, locale)}</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onSelectHexagram(prevId)}
            title={`${t(UI_COPY.detail.prevNext.prev, locale)} (#${prevId})`}
            className="p-1.5 rounded-lg text-[#98A0B3] hover:text-[#ECEAE4] hover:bg-white/8 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono-tech text-[11px] text-[#98A0B3] px-1.5">
            {String(hexagram.id).padStart(2, '0')} / 64
          </span>
          <button
            onClick={() => onSelectHexagram(nextId)}
            title={`${t(UI_COPY.detail.prevNext.next, locale)} (#${nextId})`}
            className="p-1.5 rounded-lg text-[#98A0B3] hover:text-[#ECEAE4] hover:bg-white/8 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable Main Content */}
      <div className="flex-1 overflow-y-auto custom-scroll px-5 py-4 space-y-5">
        {/* Hero Identity Block */}
        <section className="flex items-start gap-4">
          <div className="shrink-0 p-3 rounded-xl bg-[#070A12]/80 border border-white/10 flex flex-col items-center gap-2">
            <HexagramGlyph lines={hexagram.lines} size="md" />
            <span className="font-mono-tech text-[10px] tracking-wider text-[#98A0B3]">
              {hexagram.binaryBottomUp}
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono-tech border"
                style={{
                  borderColor: `${hexagram.accentColor}55`,
                  backgroundColor: `${hexagram.accentColor}18`,
                  color: '#F2E7CE'
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: hexagram.accentColor }}
                />
                {hexagram.dominantWavelengthNm} nm
              </span>
              <span className="text-[11px] font-mono-tech text-[#8E99B0]">
                {locale === 'zh'
                  ? `伏羲 #${hexagram.fuXiIndex}`
                  : `Fu Xi #${hexagram.fuXiIndex}`}
              </span>
              {hexagram.sovereignMonth && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#D9A55B]/15 text-[#F2CA80] border border-[#D9A55B]/30">
                  {t(hexagram.sovereignMonth.label, locale)}
                </span>
              )}
            </div>

            <h2 className="font-serif-editorial text-2xl sm:text-[26px] leading-tight font-semibold text-[#F7F3EA] tracking-wide">
              {locale === 'zh' ? (
                <>
                  {hexagram.name.zh}
                  <span className="ml-2 text-base font-normal text-[#9AA4B8]">
                    {hexagram.pinyin}
                  </span>
                </>
              ) : (
                hexagram.name.en
              )}
            </h2>
            <p className="text-xs text-[#CBB282] mt-0.5 font-medium">
              {t(hexagram.subtitle, locale)}
            </p>

            {/* Upper / Lower Trigram Structural Pills */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="px-2.5 py-1.5 rounded-lg bg-white/[0.035] border border-white/8 flex items-center gap-2">
                <span
                  className="text-base leading-none"
                  style={{ color: hexagram.upperTrigram.optics.colorHex }}
                >
                  {hexagram.upperTrigram.symbol}
                </span>
                <div className="min-w-0">
                  <div className="text-[10px] text-[#8B95A8] truncate">
                    {t(UI_COPY.detail.upperField, locale)}
                  </div>
                  <div className="text-xs font-medium text-[#ECEAE4] truncate">
                    {t(hexagram.upperTrigram.name, locale)} · {t(hexagram.upperTrigram.nature, locale)}
                  </div>
                </div>
              </div>

              <div className="px-2.5 py-1.5 rounded-lg bg-white/[0.035] border border-white/8 flex items-center gap-2">
                <span
                  className="text-base leading-none"
                  style={{ color: hexagram.lowerTrigram.optics.colorHex }}
                >
                  {hexagram.lowerTrigram.symbol}
                </span>
                <div className="min-w-0">
                  <div className="text-[10px] text-[#8B95A8] truncate">
                    {t(UI_COPY.detail.lowerSource, locale)}
                  </div>
                  <div className="text-xs font-medium text-[#ECEAE4] truncate">
                    {t(hexagram.lowerTrigram.name, locale)} · {t(hexagram.lowerTrigram.nature, locale)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Progressive Depth Switcher inside Drawer */}
        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/8">
          <span className="text-[11px] text-[#8D97AB] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#D9A55B]" />
            {t(UI_COPY.depth.label, locale)}
          </span>
          <div className="flex items-center gap-1">
            {([1, 2, 3] as DepthLevel[]).map((lvl) => (
              <button
                key={lvl}
                onClick={() => onDepthChange(lvl)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                  depth === lvl
                    ? 'bg-[#D9A55B]/20 text-[#F7DC9E] border border-[#D9A55B]/45'
                    : 'text-[#8E98AC] hover:text-[#ECEAE4] hover:bg-white/5 border border-transparent'
                }`}
              >
                {t(UI_COPY.depth.levels[lvl].short, locale)}
              </button>
            ))}
          </div>
        </div>

        {/* L1: Core Intuition & Philosophy */}
        <section className="space-y-2.5">
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-[#D9A55B]/10 via-[#0E1424]/70 to-[#4FA9A4]/10 border border-[#D9A55B]/25">
            <div className="text-[10px] uppercase tracking-widest text-[#E5BF78] font-medium mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" />
              {t(UI_COPY.detail.coreEssence, locale)}
            </div>
            <p className="text-sm leading-relaxed text-[#F5F2EB]">
              {t(hexagram.essence, locale)}
            </p>
          </div>

          <div className="px-1">
            <h3 className="text-xs font-medium text-[#A2ACC0] mb-1">
              {t(UI_COPY.detail.meaningTitle, locale)}
            </h3>
            <p className="text-[13px] leading-relaxed text-[#D4D9E6]">
              {t(hexagram.meaning, locale)}
            </p>
          </div>
        </section>

        {/* Interactive Real-Time Wave Interference & 6-Line Optical Modulator */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-medium text-[#E5BF78] flex items-center gap-1.5">
              <Atom className="w-3.5 h-3.5" />
              {t(UI_COPY.detail.waveLabTitle, locale)}
            </h3>
            {isMutated && (
              <button
                onClick={() => setSimLines([...hexagram.lines])}
                className="inline-flex items-center gap-1 text-[11px] text-[#98A0B3] hover:text-[#ECEAE4] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {t(UI_COPY.detail.resetLines, locale)}
              </button>
            )}
          </div>

          <p className="text-[11px] text-[#8E98AC]">
            {t(UI_COPY.detail.waveLabHint, locale)}
          </p>

          <div className="grid grid-cols-[1fr_92px] gap-2.5 items-stretch">
            <OpticalWaveCanvas
              lines={simLines}
              upperTrigram={mutatedHex.upperTrigram}
              lowerTrigram={mutatedHex.lowerTrigram}
              locale={locale}
              height={176}
            />

            {/* Interactive 6-Yao Optical Bit Modulator */}
            <div className="rounded-xl bg-[#070A12] border border-white/10 p-2 flex flex-col justify-between items-center">
              <span className="text-[9.5px] font-mono-tech text-[#7F8AA0]">
                {locale === 'zh' ? '点击变爻' : 'FLIP BITS'}
              </span>
              <HexagramGlyph
                lines={simLines}
                size="md"
                interactive
                onToggleLine={toggleSimLine}
                changedIndices={changedIndices}
                className="my-1"
              />
              <span className="text-[9.5px] font-mono-tech text-[#CBB282]">
                {simLines.join('')}
              </span>
            </div>
          </div>

          {/* Live Mutation Jump Callout when user flips any line */}
          {isMutated && (
            <div className="p-3 rounded-xl bg-[#E06C59]/12 border border-[#E06C59]/35 flex items-center justify-between gap-3 animate-fade-up">
              <div className="min-w-0">
                <div className="text-[10px] font-mono-tech text-[#F3A193] uppercase tracking-wider">
                  {t(UI_COPY.detail.mutatedBanner, locale)}
                </div>
                <div className="text-sm font-semibold text-[#FFF4EE] truncate">
                  #{mutatedHex.id} {t(mutatedHex.name, locale)}
                </div>
                <div className="text-[11px] text-[#D8C7C4] truncate">
                  {t(mutatedHex.subtitle, locale)}
                </div>
              </div>
              <button
                onClick={() => onSelectHexagram(mutatedHex.id)}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-[#E06C59] hover:bg-[#EB7C6A] text-[#0B0E17] font-semibold text-xs transition-colors cursor-pointer"
              >
                {t(UI_COPY.detail.jumpToMutated, locale)}
              </button>
            </div>
          )}
        </section>

        {/* L2 & L3: Interdisciplinary Science Bridge */}
        {depth >= 2 ? (
          <section className="space-y-3">
            <div className="optical-divider" />
            <h3 className="text-xs font-medium text-[#ECEAE4] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#4FA9A4]" />
              {t(UI_COPY.detail.scienceBridge, locale)}
            </h3>

            {/* 4 Discipline Lens Tabs */}
            <div className="grid grid-cols-4 gap-1.5">
              {lensTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveLens(tab.id)}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-1.5 rounded-xl text-[11px] font-medium transition-all cursor-pointer border ${
                    activeLens === tab.id
                      ? 'bg-white/10 text-[#F7DC9E] border-[#D9A55B]/45'
                      : 'bg-white/[0.025] text-[#8F99AD] border-white/8 hover:text-[#ECEAE4] hover:bg-white/[0.05]'
                  }`}
                >
                  {tab.icon}
                  <span className="truncate">{t(UI_COPY.lenses[tab.id], locale)}</span>
                </button>
              ))}
            </div>

            {/* Active Science Lens Card */}
            <div className="p-3.5 rounded-xl bg-[#090D18]/90 border border-white/10 space-y-3 animate-fade-up">
              {activeLens === 'optics' && (
                <>
                  <p className="text-[13px] leading-relaxed text-[#E3E7F0]">
                    {t(hexagram.opticsInsight, locale)}
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/6">
                      <div className="text-[10px] text-[#8994AA]">
                        {t(UI_COPY.detail.metrics.coherence, locale)}
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#4FA9A4] to-[#E8B866]"
                            style={{ width: `${Math.round(hexagram.coherenceIndex * 100)}%` }}
                          />
                        </div>
                        <span className="font-mono-tech text-xs text-[#F2D38F]">
                          {Math.round(hexagram.coherenceIndex * 100)}%
                        </span>
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/6">
                      <div className="text-[10px] text-[#8994AA]">
                        {t(UI_COPY.detail.metrics.wavelength, locale)}
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{
                            backgroundColor: hexagram.accentColor,
                            boxShadow: `0 0 8px ${hexagram.accentColor}`
                          }}
                        />
                        <span className="font-mono-tech text-xs text-[#ECEAE4]">
                          {hexagram.dominantWavelengthNm} nm
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-[11.5px] text-[#9BA6BC] leading-relaxed border-t border-white/8 pt-2.5 space-y-1">
                    <div>
                      <span className="text-[#D9A55B] font-medium">
                        {t(hexagram.upperTrigram.name, locale)} ({t(hexagram.upperTrigram.optics.waveMode, locale)}):
                      </span>{' '}
                      {t(hexagram.upperTrigram.optics.opticalRole, locale)}
                    </div>
                    {hexagram.lower !== hexagram.upper && (
                      <div>
                        <span className="text-[#69C7C1] font-medium">
                          {t(hexagram.lowerTrigram.name, locale)} ({t(hexagram.lowerTrigram.optics.waveMode, locale)}):
                        </span>{' '}
                        {t(hexagram.lowerTrigram.optics.opticalRole, locale)}
                      </div>
                    )}
                  </div>
                </>
              )}

              {activeLens === 'math' && (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/6">
                      <div className="text-[10px] text-[#8A94AA]">
                        {t(UI_COPY.detail.metrics.binary, locale)}
                      </div>
                      <div className="font-mono-tech text-sm text-[#F5D38E] mt-0.5">
                        {hexagram.binaryBottomUp}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/6">
                      <div className="text-[10px] text-[#8A94AA]">
                        {t(UI_COPY.detail.metrics.yangYin, locale)}
                      </div>
                      <div className="font-mono-tech text-sm text-[#ECEAE4] mt-0.5">
                        {hexagram.yangCount} : {hexagram.yinCount}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/6">
                      <div className="text-[10px] text-[#8A94AA]">
                        {t(UI_COPY.detail.metrics.spatialFreq, locale)}
                      </div>
                      <div className="font-mono-tech text-sm text-[#79D0CA] mt-0.5">
                        {hexagram.alternationCount} / 5
                      </div>
                    </div>
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-[#D2D8E6]">
                    {locale === 'zh'
                      ? `在六维布尔超立方 Q₆ 中，本卦位于第 ${hexagram.yangCount} 帕斯卡能级壳层（二进制权重 ${hexagram.yangCount}），相邻阴阳跃迁次数为 ${hexagram.alternationCount} 次（最高为既济/未济的 5 次，纯阳/纯阴为 0 次）。翻转任意 1 位即到达汉明距离为 1 的 6 个相邻之卦；与错卦（${cuoHex.name.zh}）相距最大汉明距离 6。`
                      : `Inside the 6D Boolean Hypercube Q₆, this state sits on Pascal Energy Shell k = ${hexagram.yangCount} with ${hexagram.alternationCount}/5 adjacent Yin↔Yang transitions (spatial frequency). Flipping any single bit crosses a Hamming-1 edge to 6 immediate neighbors, while its Phase-Inversion dual (${cuoHex.name.en}) lies at maximal Hamming distance 6.`}
                  </p>
                  {hexagram.isPalindromic && (
                    <div className="p-2.5 rounded-lg bg-[#9B8AFB]/12 border border-[#9B8AFB]/30 text-[11.5px] text-[#D7D0FF]">
                      {t(UI_COPY.detail.mirrorInvariant, locale)}
                    </div>
                  )}
                </>
              )}

              {activeLens === 'chemistry' && (
                <>
                  <p className="text-[13px] leading-relaxed text-[#E3E7F0]">
                    {t(hexagram.chemInsight, locale)}
                  </p>
                  <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/8 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#8E98AC]">
                        {t(UI_COPY.detail.metrics.gradient, locale)}
                      </span>
                      <span className="font-mono-tech text-[#F2CA80]">
                        ΔE = {hexagram.energyGradient > 0 ? `+${hexagram.energyGradient}` : hexagram.energyGradient}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-[#7AD2CC]">
                      {hexagram.energyGradient < 0
                        ? t(UI_COPY.detail.metrics.gradientConvective, locale)
                        : hexagram.energyGradient > 0
                        ? t(UI_COPY.detail.metrics.gradientStratified, locale)
                        : t(UI_COPY.detail.metrics.gradientBalanced, locale)}
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-[#A2ACC0]">
                      <div>
                        <span className="text-[#ECEAE4]">{t(hexagram.upperTrigram.name, locale)}:</span>{' '}
                        {t(hexagram.upperTrigram.chemistry.matterPhase, locale)}
                      </div>
                      <div>
                        <span className="text-[#ECEAE4]">{t(hexagram.lowerTrigram.name, locale)}:</span>{' '}
                        {t(hexagram.lowerTrigram.chemistry.matterPhase, locale)}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeLens === 'astronomy' && (
                <div className="flex items-start gap-3.5">
                  {/* Minimalist 360° Fu Xi Solar Phase Orbital Dial */}
                  <div className="shrink-0">
                    <svg width="96" height="96" viewBox="0 0 96 96" className="block">
                      <circle
                        cx="48"
                        cy="48"
                        r="34"
                        fill="none"
                        stroke="rgba(255,255,255,0.12)"
                        strokeWidth="1.5"
                      />
                      <line x1="48" y1="8" x2="48" y2="88" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 2" />
                      <line x1="8" y1="48" x2="88" y2="48" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 2" />
                      <line
                        x1="48"
                        y1="48"
                        x2={dialDotX}
                        y2={dialDotY}
                        stroke={hexagram.accentColor}
                        strokeWidth="1.5"
                        opacity="0.7"
                      />
                      <circle cx="48" cy="48" r="2.5" fill="#98A0B3" />
                      <circle
                        cx={dialDotX}
                        cy={dialDotY}
                        r="4.8"
                        fill={hexagram.accentColor}
                        stroke="#FFF4D6"
                        strokeWidth="1.5"
                      />
                      <text x="48" y="10" textAnchor="middle" fill="#D9A55B" fontSize="7.5" fontFamily="monospace">
                        {locale === 'zh' ? '夏' : 'SUM'}
                      </text>
                      <text x="48" y="93" textAnchor="middle" fill="#4FA9A4" fontSize="7.5" fontFamily="monospace">
                        {locale === 'zh' ? '冬' : 'WIN'}
                      </text>
                    </svg>
                    <div className="text-center font-mono-tech text-[10px] text-[#9AA4B8] -mt-1">
                      {Math.round(hexagram.orbitalAngleDeg)}°
                    </div>
                  </div>
                  <div className="space-y-1.5 text-[12.5px] leading-relaxed text-[#E3E7F0]">
                    <p>{t(hexagram.astroInsight, locale)}</p>
                    <div className="text-[11px] text-[#93A0B8]">
                      {t(hexagram.upperTrigram.astronomy.celestialAnalogue, locale)} ·{' '}
                      {t(hexagram.lowerTrigram.astronomy.directionSeason, locale)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        ) : (
          <button
            onClick={() => onDepthChange(2)}
            className="w-full py-2.5 px-3 rounded-xl border border-dashed border-[#D9A55B]/35 bg-[#D9A55B]/6 hover:bg-[#D9A55B]/12 text-xs text-[#F2CA80] transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <Compass className="w-3.5 h-3.5" />
            {locale === 'zh'
              ? '展开 L2：跨学科科学透视镜与关系转化网络'
              : 'Expand L2: Science Bridge & Transformation Network'}
          </button>
        )}

        {/* Relationship & Transformation Hub (L2+) */}
        {depth >= 2 && (
          <section className="space-y-3">
            <div className="optical-divider" />
            <h3 className="text-xs font-medium text-[#ECEAE4] flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5 text-[#D9A55B]" />
              {t(UI_COPY.detail.relationsHub, locale)}
            </h3>

            {/* 3 Core Structural Transformations: Cuo, Zong, Hu */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'cuo' as const, target: cuoHex },
                { key: 'zong' as const, target: zongHex },
                { key: 'hu' as const, target: huHex }
              ].map(({ key, target }) => {
                const relMeta = UI_COPY.relations[key];
                const isSelf = target.id === hexagram.id;
                return (
                  <button
                    key={key}
                    onClick={() => !isSelf && onSelectHexagram(target.id)}
                    onMouseEnter={() => onPreviewTarget(target.id)}
                    onMouseLeave={() => onPreviewTarget(null)}
                    className={`p-2.5 rounded-xl text-left border transition-all flex flex-col justify-between gap-2 ${
                      isSelf
                        ? 'bg-white/[0.02] border-white/8 opacity-80 cursor-default'
                        : 'bg-white/[0.035] border-white/10 hover:border-white/25 hover:bg-white/[0.07] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="text-[10px] font-medium truncate"
                        style={{ color: relMeta.color }}
                      >
                        {t(relMeta.short, locale)}
                      </span>
                      <HexagramGlyph lines={target.lines} size="xs" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#F4F1E8] truncate">
                        #{target.id} {locale === 'zh' ? target.name.zh : target.name.en.split('·')[0].trim()}
                      </div>
                      <div className="text-[10px] text-[#8E98AC] truncate">
                        {isSelf
                          ? locale === 'zh'
                            ? '自身对称'
                            : 'Self-Symmetric'
                          : t(target.subtitle, locale).split('·')[0]}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 6 Single-Bit Quantum Mutations (之卦) */}
            <div className="space-y-1.5">
              <div className="text-[11px] text-[#95A0B5]">
                {t(UI_COPY.detail.singleLineJumps, locale)}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {hexagram.zhiIds.map((neighborId, idx) => {
                  const target = HEXAGRAM_BY_ID[neighborId];
                  const lineName = UI_COPY.detail.lineLabels[locale][idx];
                  return (
                    <button
                      key={idx}
                      onClick={() => onSelectHexagram(target.id)}
                      onMouseEnter={() => onPreviewTarget(target.id)}
                      onMouseLeave={() => onPreviewTarget(null)}
                      className="px-2.5 py-2 rounded-lg bg-white/[0.025] hover:bg-white/[0.07] border border-white/8 hover:border-[#E8B866]/40 transition-all flex items-center justify-between gap-2 cursor-pointer text-left"
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] text-[#8C96AA] truncate">
                          {lineName}
                        </div>
                        <div className="text-xs font-medium text-[#ECEAE4] truncate">
                          → #{target.id}{' '}
                          {locale === 'zh'
                            ? target.name.zh
                            : target.name.en.split('·')[0].trim()}
                        </div>
                      </div>
                      <HexagramGlyph lines={target.lines} size="xs" changedIndices={[idx]} />
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* L3: Classical Texts & 6-Line Harmonic Resonance Analysis */}
        {depth >= 3 ? (
          <section className="space-y-3 pb-2">
            <div className="optical-divider" />
            <h3 className="text-xs font-medium text-[#ECEAE4]">
              {t(UI_COPY.detail.classicalSection, locale)}
            </h3>

            <div className="p-3.5 rounded-xl bg-[#0C101C]/85 border border-[#D9A55B]/20 space-y-2.5">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#CBB282] mb-0.5">
                  {t(UI_COPY.detail.judgmentLabel, locale)}
                </div>
                <p className="font-serif-editorial text-[15px] leading-relaxed text-[#F5EFE2]">
                  {t(hexagram.judgment, locale)}
                </p>
              </div>
              <div className="border-t border-white/8 pt-2.5">
                <div className="text-[10px] uppercase tracking-wider text-[#72C8C2] mb-0.5">
                  {t(UI_COPY.detail.imageLabel, locale)}
                </div>
                <p className="font-serif-editorial text-[15px] leading-relaxed text-[#E6ECEB]">
                  {t(hexagram.image, locale)}
                </p>
              </div>
            </div>

            {/* Inner-Outer Harmonic Resonance Visual Diagram (1↔4, 2↔5, 3↔6) */}
            <div className="p-3.5 rounded-xl bg-[#090D18]/85 border border-white/10 space-y-2.5">
              <div className="text-xs font-medium text-[#ECEAE4]">
                {t(UI_COPY.detail.resonanceTitle, locale)}
              </div>
              <p className="text-[11.5px] text-[#95A0B5] leading-relaxed">
                {t(UI_COPY.detail.resonanceExplain, locale)}
              </p>

              <div className="space-y-2 pt-1">
                {[0, 1, 2].map((pairIdx) => {
                  const innerBit = hexagram.lines[pairIdx];
                  const outerBit = hexagram.lines[pairIdx + 3];
                  const resonates = hexagram.resonancePairs[pairIdx];
                  return (
                    <div
                      key={pairIdx}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.025] border border-white/6 text-[11px]"
                    >
                      <span className="text-[#B8C0D0] w-24 truncate">
                        {UI_COPY.detail.lineLabels[locale][pairIdx]}
                        <span
                          className={`ml-1.5 font-mono-tech ${
                            innerBit === 1 ? 'text-[#F2CA80]' : 'text-[#6CCBC5]'
                          }`}
                        >
                          {innerBit === 1 ? '━━' : '━ ━'}
                        </span>
                      </span>

                      <div className="flex-1 flex items-center justify-center">
                        <div
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            resonates
                              ? 'bg-[#4FA9A4]/20 text-[#86E0DA] border border-[#4FA9A4]/40'
                              : 'bg-white/5 text-[#7F889B] border border-white/8'
                          }`}
                        >
                          {resonates
                            ? locale === 'zh'
                              ? '阴阳相应 · 强共振'
                              : 'Resonant Coupling'
                            : locale === 'zh'
                            ? '同极排斥 · 独立'
                            : 'Same Polarity'}
                        </div>
                      </div>

                      <span className="text-[#B8C0D0] w-24 text-right truncate">
                        <span
                          className={`mr-1.5 font-mono-tech ${
                            outerBit === 1 ? 'text-[#F2CA80]' : 'text-[#6CCBC5]'
                          }`}
                        >
                          {outerBit === 1 ? '━━' : '━ ━'}
                        </span>
                        {UI_COPY.detail.lineLabels[locale][pairIdx + 3].split('·')[0]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        ) : (
          depth === 2 && (
            <button
              onClick={() => onDepthChange(3)}
              className="w-full py-2.5 px-3 rounded-xl border border-dashed border-white/15 bg-white/[0.02] hover:bg-white/[0.05] text-xs text-[#C6CDD9] transition-colors cursor-pointer"
            >
              {locale === 'zh'
                ? '展开 L3：查看古典辞象与六爻相应谐振结构'
                : 'Expand L3: Classical Texts & 6-Line Harmonic Resonance'}
            </button>
          )
        )}
      </div>
    </aside>
  );
};
