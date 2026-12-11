import { useCallback, useEffect, useState } from 'react';
import {
  DepthLevel,
  Locale,
  RelationType,
  TopologyMode
} from './types/iching';
import { HEXAGRAM_BY_ID } from './utils/ichingMath';
import { Scene3D } from './components/Scene3D';
import { GlobalHUD } from './components/GlobalHUD';
import { HexagramDetailDrawer } from './components/HexagramDetailDrawer';
import { SciencePrimerModal } from './components/SciencePrimerModal';

export function App() {
  const [locale, setLocale] = useState<Locale>('zh');
  const [topology, setTopology] = useState<TopologyMode>('armillary');
  const [depth, setDepth] = useState<DepthLevel>(2);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [previewTargetId, setPreviewTargetId] = useState<number | null>(null);
  const [cameraResetTrigger, setCameraResetTrigger] = useState<number>(0);
  const [showPrimer, setShowPrimer] = useState<boolean>(false);
  const [showWelcome, setShowWelcome] = useState<boolean>(true);

  const [activeRelations, setActiveRelations] = useState<
    Record<RelationType, boolean>
  >({
    cuo: true,
    zong: true,
    hu: true,
    zhi: true,
    seq: false
  });

  // Sync HTML lang attribute & title for clean accessibility and bilingual polish
  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
    document.title =
      locale === 'zh'
        ? '易象光学 · 六十四卦三维科学知识空间'
        : 'I-Ching Optics · 64 Hexagrams 3D Spatial Observatory';
  }, [locale]);

  // Keyboard navigation: Esc to close modal or return to panorama; Left/Right when inspecting a hexagram
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'Escape') {
        if (showPrimer) {
          setShowPrimer(false);
        } else if (selectedId !== null) {
          setSelectedId(null);
          setPreviewTargetId(null);
        }
      } else if (selectedId !== null && !showPrimer) {
        if (e.key === 'ArrowRight') {
          setSelectedId((id) => (id === null ? null : id === 64 ? 1 : id + 1));
        } else if (e.key === 'ArrowLeft') {
          setSelectedId((id) => (id === null ? null : id === 1 ? 64 : id - 1));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showPrimer, selectedId]);

  const handleSelectHexagram = useCallback((id: number | null) => {
    setSelectedId(id);
    setPreviewTargetId(null);
    if (id !== null) {
      setShowWelcome(false);
    }
  }, []);

  const handleToggleRelation = useCallback((rel: RelationType) => {
    setActiveRelations((prev) => ({ ...prev, [rel]: !prev[rel] }));
  }, []);

  const handleResetPanorama = useCallback(() => {
    setSelectedId(null);
    setPreviewTargetId(null);
    setCameraResetTrigger((c) => c + 1);
  }, []);

  const selectedHexagram =
    selectedId !== null ? HEXAGRAM_BY_ID[selectedId] ?? null : null;
  const hoveredHexagram =
    hoveredId !== null && hoveredId !== selectedId
      ? HEXAGRAM_BY_ID[hoveredId] ?? null
      : null;

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#06080E] text-[#ECEAE4]">
      {/* Subtle Ambient Observatory Vignette Layer */}
      <div
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 48%, rgba(4, 6, 12, 0.58) 100%)'
        }}
      />

      {/* Full-Bleed Interactive 3D Optical Knowledge Observatory */}
      <Scene3D
        topology={topology}
        locale={locale}
        selectedId={selectedId}
        hoveredId={hoveredId}
        previewTargetId={previewTargetId}
        activeRelations={activeRelations}
        cameraResetTrigger={cameraResetTrigger}
        onSelect={handleSelectHexagram}
        onHover={setHoveredId}
      />

      {/* Floating Minimalist Observatory HUD */}
      <GlobalHUD
        locale={locale}
        topology={topology}
        depth={depth}
        selectedId={selectedId}
        hoveredHexagram={hoveredHexagram}
        activeRelations={activeRelations}
        showWelcome={showWelcome}
        onLocaleToggle={() => setLocale((l) => (l === 'zh' ? 'en' : 'zh'))}
        onTopologyChange={setTopology}
        onDepthChange={setDepth}
        onToggleRelation={handleToggleRelation}
        onSelectHexagram={(id) => handleSelectHexagram(id)}
        onResetPanorama={handleResetPanorama}
        onOpenPrimer={() => setShowPrimer(true)}
        onDismissWelcome={() => setShowWelcome(false)}
      />

      {/* Single-Hexagram Deep Detail & Science Observatory Drawer */}
      {selectedHexagram && (
        <HexagramDetailDrawer
          hexagram={selectedHexagram}
          locale={locale}
          depth={depth}
          onDepthChange={setDepth}
          onSelectHexagram={(id) => handleSelectHexagram(id)}
          onPreviewTarget={setPreviewTargetId}
          onClose={() => {
            setSelectedId(null);
            setPreviewTargetId(null);
          }}
        />
      )}

      {/* Zero-Threshold Interactive First-Principles Science Primer Lab */}
      {showPrimer && (
        <SciencePrimerModal
          locale={locale}
          initialHexagramId={selectedId}
          onJumpToHexagram={(id) => handleSelectHexagram(id)}
          onClose={() => setShowPrimer(false)}
        />
      )}
    </main>
  );
}

export default App;
