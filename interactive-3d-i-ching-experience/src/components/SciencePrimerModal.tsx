import React, { useMemo, useState } from 'react';
import { ArrowRight, Compass, Sparkles, X } from 'lucide-react';
import { Bit, Locale, TrigramKey } from '../types/iching';
import { TRIGRAMS, TRIGRAM_ORDER_FUXI } from '../data/trigrams';
import { HEXAGRAM_BY_ID, findHexagramByLines } from '../utils/ichingMath';
import { UI_COPY, t } from '../data/i18n';
import { HexagramGlyph } from './HexagramGlyph';
import { OpticalWaveCanvas } from './OpticalWaveCanvas';

interface SciencePrimerModalProps {
  locale: Locale;
  initialHexagramId?: number | null;
  onJumpToHexagram: (id: number) => void;
  onClose: () => void;
}

type PrimerTab = 'waves' | 'trigrams' | 'builder' | 'symmetry';

export const SciencePrimerModal: React.FC<SciencePrimerModalProps> = ({
  locale,
  initialHexagramId,
  onJumpToHexagram,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<PrimerTab>('waves');
  const [phaseDeg, setPhaseDeg] = useState<number>(60);
  const [activeTrigram, setActiveTrigram] = useState<TrigramKey>('li');
  const [builderLines, setBuilderLines] = useState<Bit[]>([1, 1, 1, 0, 0, 0]); // Default #11 Tai

  const builtHex = useMemo(() => findHexagramByLines(builderLines), [builderLines]);
  const symmetrySample = HEXAGRAM_BY_ID[initialHexagramId ?? 11] ?? HEXAGRAM_BY_ID[11];

  // Build SVG wave paths for Tab 1 interactive phase interferometer
  const wavePaths = useMemo(() => {
    const rad = (phaseDeg * Math.PI) / 180;
    const ptsA: string[] = [];
    const ptsB: string[] = [];
    const ptsSum: string[] = [];
    const w = 520;
    const midY = 85;
    const amp = 28;
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = 10 + u * (w - 20);
      const yA = Math.sin(u * Math.PI * 4) * amp;
      const yB = Math.sin(u * Math.PI * 4 + rad) * amp;
      const yS = (yA + yB) * 0.92;
      const cmd = i === 0 ? 'M' : 'L';
      ptsA.push(`${cmd}${x.toFixed(1)},${(midY - yA).toFixed(1)}`);
      ptsB.push(`${cmd}${x.toFixed(1)},${(midY - yB).toFixed(1)}`);
      ptsSum.push(`${cmd}${x.toFixed(1)},${(midY - yS).toFixed(1)}`);
    }
    const resultantAmp = Math.abs(Math.cos(rad / 2));
    return {
      a: ptsA.join(' '),
      b: ptsB.join(' '),
      sum: ptsSum.join(' '),
      resultantPct: Math.round(resultantAmp * 100)
    };
  }, [phaseDeg]);

  const toggleBuilderLine = (idx: number) => {
    setBuilderLines((prev) => {
      const next = [...prev];
      next[idx] = next[idx] === 1 ? 0 : 1;
      return next;
    });
  };

  const trigramObj = TRIGRAMS[activeTrigram];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#03050A]/80 backdrop-blur-md animate-fade-up"
      role="dialog"
      aria-modal="true"
      aria-label={t(UI_COPY.primer.title, locale)}
    >
      <div className="w-full max-w-4xl max-h-[90vh] glass-panel rounded-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono-tech uppercase tracking-widest text-[#D9A55B]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{locale === 'zh' ? '跨学科理解桥梁' : 'FIRST-PRINCIPLES BRIDGE'}</span>
            </div>
            <h2 className="font-serif-editorial text-xl sm:text-2xl font-semibold text-[#F7F3EA] mt-0.5">
              {t(UI_COPY.primer.title, locale)}
            </h2>
            <p className="text-xs text-[#9AA4B8] mt-0.5">
              {t(UI_COPY.primer.subtitle, locale)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#98A0B3] hover:text-[#ECEAE4] hover:bg-white/10 transition-colors cursor-pointer"
            aria-label={t(UI_COPY.nav.close, locale)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Interactive Chapter Tabs */}
        <div className="px-5 sm:px-6 pt-3 pb-2 border-b border-white/8 flex items-center gap-2 overflow-x-auto custom-scroll">
          {UI_COPY.primer.tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as PrimerTab)}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
                activeTab === tab.id
                  ? 'bg-[#D9A55B]/18 text-[#F7DC9E] border-[#D9A55B]/45'
                  : 'bg-white/[0.03] text-[#98A2B6] border-white/8 hover:text-[#ECEAE4] hover:bg-white/[0.06]'
              }`}
            >
              {tab[locale]}
            </button>
          ))}
        </div>

        {/* Scrollable Lab Content */}
        <div className="flex-1 overflow-y-auto custom-scroll p-5 sm:p-6">
          {/* TAB 1: Yin & Yang as Wave Polarity & Optical Interference */}
          {activeTab === 'waves' && (
            <div className="space-y-5 animate-fade-up">
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-gradient-to-br from-[#D9A55B]/12 to-transparent border border-[#D9A55B]/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-serif-editorial text-lg font-semibold text-[#F6D794]">
                      {locale === 'zh' ? '阳爻 · 连续相干光束 (1)' : 'Yang · Continuous Beam (1)'}
                    </span>
                    <div className="w-12 h-2 rounded-full bg-gradient-to-r from-[#CFA055] via-[#F7D794] to-[#CFA055]" />
                  </div>
                  <p className="text-xs leading-relaxed text-[#D8DCE6]">
                    {locale === 'zh'
                      ? '象征波峰、辐射、主动激发与无遮挡光路。在光学类比中，它是连续透光狭缝与向外做功的能量源，并非“绝对更好”，过度则会过曝失衡。'
                      : 'Represents crest, radiation, coherent drive, and an unobstructed optical slit. Never “superior”—excess coherence without modulation leads to saturation.'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-br from-[#4FA9A4]/12 to-transparent border border-[#4FA9A4]/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-serif-editorial text-lg font-semibold text-[#7AD5CF]">
                      {locale === 'zh' ? '阴爻 · 双缝开放光隙 (0)' : 'Yin · Bifurcated Aperture (0)'}
                    </span>
                    <div className="w-12 flex justify-between">
                      <div className="w-5 h-2 rounded-full bg-[#60C6C0]" />
                      <div className="w-5 h-2 rounded-full bg-[#60C6C0]" />
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-[#D8DCE6]">
                    {locale === 'zh'
                      ? '象征波谷、承载空间、感光底片与杨氏双缝。正是中央的“留白与开隙”引发光的衍射与干涉，赋予世界丰富的对比度、形态与响应力。'
                      : 'Represents trough, receptive space, sensor film, and Young’s double slit. Its open central gap creates diffraction, contrast, and adaptive form.'}
                  </p>
                </div>
              </div>

              {/* Interactive Optical Phase Interferometer Sandbox */}
              <div className="p-4 rounded-xl bg-[#070A12] border border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold text-[#ECEAE4]">
                      {locale === 'zh'
                        ? '交互沙盒：两列波的相位差与干涉叠加'
                        : 'Interactive Sandbox: Wave Phase & Optical Interference'}
                    </h3>
                    <p className="text-[11px] text-[#8E98AC]">
                      {locale === 'zh'
                        ? '拖动相位滑块，亲眼见证“同相相长（和合共振）”如何平滑演变为“反相相消（错卦对立）”'
                        : 'Drag the phase slider to watch Constructive Coherence smoothly transform into Destructive Phase Inversion (180°)'}
                    </p>
                  </div>
                  <div className="font-mono-tech text-xs px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[#F2CA80]">
                    Δφ = {phaseDeg}° · {locale === 'zh' ? '合波振幅' : 'Net Amp'} {wavePaths.resultantPct}%
                  </div>
                </div>

                <svg viewBox="0 0 520 170" className="w-full h-40 rounded-lg bg-[#05070D] border border-white/6">
                  <line x1="10" y1="85" x2="510" y2="85" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
                  <path d={wavePaths.a} fill="none" stroke="#D9A55B" strokeWidth="1.5" opacity="0.5" strokeDasharray="4 3" />
                  <path d={wavePaths.b} fill="none" stroke="#4FA9A4" strokeWidth="1.5" opacity="0.5" strokeDasharray="4 3" />
                  <path d={wavePaths.sum} fill="none" stroke="#F8E4B8" strokeWidth="2.6" />
                </svg>

                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-mono-tech text-[#D9A55B]">0°</span>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    step={5}
                    value={phaseDeg}
                    onChange={(e) => setPhaseDeg(Number(e.target.value))}
                    className="flex-1 accent-[#D9A55B] cursor-pointer"
                  />
                  <span className="text-[11px] font-mono-tech text-[#4FA9A4]">360°</span>
                </div>

                <div className="flex flex-wrap gap-2 text-[11px]">
                  {[
                    { deg: 0, zh: '0° 同相相长 (乾/共振)', en: '0° Constructive Peak' },
                    { deg: 90, zh: '90° 正交调制 (动态平衡)', en: '90° Quadrature Balance' },
                    { deg: 180, zh: '180° 完全反相 (错卦互补)', en: '180° π-Phase Inversion' }
                  ].map((preset) => (
                    <button
                      key={preset.deg}
                      onClick={() => setPhaseDeg(preset.deg)}
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[#CFD6E5] cursor-pointer transition-colors"
                    >
                      {preset[locale]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: The 8 Trigrams as 8 Fundamental Physical Modes */}
          {activeTab === 'trigrams' && (
            <div className="space-y-4 animate-fade-up">
              <p className="text-xs text-[#AEB7C9] leading-relaxed">
                {locale === 'zh'
                  ? '3 个比特组合出 2³ = 8 种基础波动模态，即“八卦”。点击下方任意一卦，观测它如何跨越光学、物质相态与天文学构成万物交互的“基本字母表”。'
                  : 'Three binary lines generate 2³ = 8 fundamental physical wave modes (the Eight Trigrams). Select any trigram to inspect its optical behavior, matter phase, and cosmic analogue.'}
              </p>

              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {TRIGRAM_ORDER_FUXI.map((key) => {
                  const tr = TRIGRAMS[key];
                  const isActive = activeTrigram === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setActiveTrigram(key)}
                      className={`p-2.5 rounded-xl border transition-all flex flex-col items-center gap-1 cursor-pointer ${
                        isActive
                          ? 'bg-white/12 border-[#D9A55B]/60 scale-[1.03]'
                          : 'bg-white/[0.03] border-white/8 hover:bg-white/[0.07]'
                      }`}
                    >
                      <span
                        className="text-2xl leading-none"
                        style={{ color: tr.optics.colorHex }}
                      >
                        {tr.symbol}
                      </span>
                      <span className="text-xs font-medium text-[#ECEAE4]">
                        {t(tr.name, locale)}
                      </span>
                      <span className="text-[10px] text-[#8E98AC]">
                        {t(tr.nature, locale)}
                      </span>
                      <span className="font-mono-tech text-[9.5px] text-[#7D889E]">
                        {tr.lines.join('')}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Trigram Deep Physical Profile */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#080B14] border border-white/10 grid sm:grid-cols-[150px_1fr] gap-5 items-center">
                <div className="flex flex-col items-center gap-2.5 p-3 rounded-xl bg-white/[0.025] border border-white/8">
                  <HexagramGlyph lines={trigramObj.lines} size="lg" />
                  <div className="text-center">
                    <div className="font-serif-editorial text-xl font-semibold text-[#F7F3EA]">
                      {t(trigramObj.name, locale)} · {t(trigramObj.nature, locale)}
                    </div>
                    <div className="font-mono-tech text-[11px] text-[#9AA4B8]">
                      {trigramObj.lines.join('')} · {trigramObj.optics.wavelengthNm} nm
                    </div>
                  </div>
                </div>

                <div className="space-y-3 text-xs leading-relaxed">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#E5BF78] font-medium">
                      {locale === 'zh' ? '光学与波动机制' : 'Optics & Wave Physics'} —{' '}
                      {t(trigramObj.optics.waveMode, locale)}
                    </div>
                    <p className="text-[#E3E7F0] mt-0.5">
                      {t(trigramObj.optics.opticalRole, locale)}
                    </p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/8">
                      <div className="text-[10px] text-[#78D0CA] font-medium">
                        {locale === 'zh' ? '化学与物质相态' : 'Chemistry & Matter Phase'}
                      </div>
                      <div className="text-[#F1EFE8] font-medium mt-0.5">
                        {t(trigramObj.chemistry.matterPhase, locale)}
                      </div>
                      <p className="text-[11px] text-[#9CA6BC] mt-0.5">
                        {t(trigramObj.chemistry.thermodynamicRole, locale)}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/8">
                      <div className="text-[10px] text-[#ABA0FB] font-medium">
                        {locale === 'zh' ? '天文与时空周期' : 'Astronomy & Cosmic Cycle'}
                      </div>
                      <div className="text-[#F1EFE8] font-medium mt-0.5">
                        {t(trigramObj.astronomy.celestialAnalogue, locale)}
                      </div>
                      <p className="text-[11px] text-[#9CA6BC] mt-0.5">
                        {t(trigramObj.astronomy.directionSeason, locale)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Interactive 6-Bit State Builder (2^1 -> 2^3 -> 2^6 = 64) */}
          {activeTab === 'builder' && (
            <div className="space-y-4 animate-fade-up">
              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/8 text-xs text-[#CFD6E5] leading-relaxed">
                {locale === 'zh'
                  ? '1703 年，数学家莱布尼茨看到邵雍的《伏羲六十四卦图》时惊叹不已：两仪（2¹=2）→ 八卦（2³=8）→ 两卦上下叠加干涉即成完整的 6 比特状态空间（2⁶=64）！亲自点击下方六爻，拼装任意一卦并观测它的实时衍射光谱：'
                  : 'In 1703, mathematician Gottfried Leibniz marveled at Shao Yong’s Fu Xi diagram: 1 bit (2¹) → 3 bits (8 trigrams) → stacking Inner & Outer trigrams yields the complete 6-bit state space (2⁶ = 64). Toggle any line below to synthesize a hexagram live:'}
              </div>

              <div className="grid md:grid-cols-[170px_1fr] gap-4 items-stretch">
                <div className="p-4 rounded-xl bg-[#070A12] border border-white/10 flex flex-col items-center justify-between gap-3">
                  <div className="text-[11px] font-mono-tech text-[#9AA4B8]">
                    {locale === 'zh' ? '点击切换阴 / 阳' : 'TOGGLE 6 LINES'}
                  </div>
                  <HexagramGlyph
                    lines={builderLines}
                    size="lg"
                    interactive
                    onToggleLine={toggleBuilderLine}
                  />
                  <div className="text-center">
                    <div className="font-mono-tech text-xs text-[#F5D38E]">
                      {builderLines.join('')}
                    </div>
                    <div className="text-[10.5px] text-[#8E98AC]">
                      {locale === 'zh' ? `伏羲十进制 = ${builtHex.fuXiIndex}` : `Fu Xi Decimal = ${builtHex.fuXiIndex}`}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 flex flex-col justify-between">
                  <OpticalWaveCanvas
                    lines={builderLines}
                    upperTrigram={builtHex.upperTrigram}
                    lowerTrigram={builtHex.lowerTrigram}
                    locale={locale}
                    height={152}
                  />

                  <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#D9A55B]/10 via-[#0E1424] to-[#4FA9A4]/10 border border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tech text-xs text-[#E5BF78]">
                          #{String(builtHex.id).padStart(2, '0')}
                        </span>
                        <span className="font-serif-editorial text-lg font-semibold text-[#F7F3EA]">
                          {t(builtHex.name, locale)}
                        </span>
                        <span className="text-xs text-[#8E98AC]">
                          ({t(builtHex.upperTrigram.nature, locale)}/{t(builtHex.lowerTrigram.nature, locale)})
                        </span>
                      </div>
                      <p className="text-xs text-[#D2D7E4] mt-1 line-clamp-2">
                        {t(builtHex.essence, locale)}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        onJumpToHexagram(builtHex.id);
                        onClose();
                      }}
                      className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D9A55B] hover:bg-[#E7BA72] text-[#080B12] font-semibold text-xs transition-colors cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>{locale === 'zh' ? '在三维空间中定位' : 'Inspect in 3D'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: The 4 Laws of Symmetry & Transformation */}
          {activeTab === 'symmetry' && (
            <div className="space-y-4 animate-fade-up">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-white/[0.03] border border-white/8">
                <div className="flex items-center gap-3">
                  <HexagramGlyph lines={symmetrySample.lines} size="sm" />
                  <div>
                    <div className="text-[10px] font-mono-tech text-[#95A0B5] uppercase">
                      {locale === 'zh' ? '当前演示基卦' : 'REFERENCE STATE'}
                    </div>
                    <div className="text-sm font-semibold text-[#F7F3EA]">
                      #{symmetrySample.id} {t(symmetrySample.name, locale)} ({symmetrySample.binaryBottomUp})
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[#9FAAC0] max-w-md">
                  {locale === 'zh'
                    ? '64 卦不是孤立的标签，而是由对称群操作与单比特跃迁编织出的紧密演化网络。'
                    : 'The 64 hexagrams are never isolated symbols—they form a tightly woven symmetry group connected by exact transformations.'}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {(['cuo', 'zong', 'hu', 'zhi'] as const).map((relKey) => {
                  const meta = UI_COPY.relations[relKey];
                  const target =
                    relKey === 'cuo'
                      ? HEXAGRAM_BY_ID[symmetrySample.cuoId]
                      : relKey === 'zong'
                      ? HEXAGRAM_BY_ID[symmetrySample.zongId]
                      : relKey === 'hu'
                      ? HEXAGRAM_BY_ID[symmetrySample.huId]
                      : HEXAGRAM_BY_ID[symmetrySample.zhiIds[0]];

                  return (
                    <div
                      key={relKey}
                      className="p-4 rounded-xl bg-[#090D18] border border-white/10 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-xs font-semibold"
                            style={{ color: meta.color }}
                          >
                            {t(meta.name, locale)}
                          </span>
                          <span className="font-mono-tech text-[10px] text-[#8D97AB]">
                            {t(meta.formula, locale)}
                          </span>
                        </div>
                        <p className="text-xs text-[#C6CDD9] leading-relaxed">
                          {t(meta.desc, locale)}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-white/8 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <HexagramGlyph lines={symmetrySample.lines} size="xs" />
                          <ArrowRight className="w-3.5 h-3.5 text-[#7F899F]" />
                          <HexagramGlyph lines={target.lines} size="xs" />
                          <div className="text-xs font-medium text-[#ECEAE4]">
                            #{target.id} {locale === 'zh' ? target.name.zh : target.name.en.split('·')[0].trim()}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            onJumpToHexagram(target.id);
                            onClose();
                          }}
                          className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white/6 hover:bg-white/12 text-[#ECEAE4] transition-colors cursor-pointer"
                        >
                          {locale === 'zh' ? '飞跃查看' : 'Fly'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
