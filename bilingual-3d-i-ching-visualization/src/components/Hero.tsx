import { useEffect, useRef } from "react";
import * as THREE from "three";
import { addStdLights, createStage, makeStars } from "../lib/stage";
import { HexagramMesh } from "../lib/HexagramMesh";
import { HEX_FUXI, TRIGRAMS, rgbLevels } from "../lib/yijing";
import { useLang } from "../lib/lang";

function taijiTexture(): THREE.CanvasTexture {
  const S = 512;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const R = S / 2 - 6;
  const cx = S / 2;
  const yang = "#f7e8b8";
  const yin = "#1a2150";
  g.fillStyle = yang;
  g.beginPath();
  g.arc(cx, cx, R, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = yin;
  g.beginPath();
  g.arc(cx, cx, R, Math.PI / 2, (Math.PI * 3) / 2);
  g.fill();
  g.fillStyle = yang;
  g.beginPath();
  g.arc(cx, cx - R / 2, R / 2, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = yin;
  g.beginPath();
  g.arc(cx, cx + R / 2, R / 2, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = yin;
  g.beginPath();
  g.arc(cx, cx - R / 2, R / 8, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = yang;
  g.beginPath();
  g.arc(cx, cx + R / 2, R / 8, 0, Math.PI * 2);
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export default function Hero() {
  const mountRef = useRef<HTMLDivElement>(null);
  const { lang, tr } = useLang();

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const stage = createStage(el, {
      camera: [0, 0, 26],
      fov: 45,
      enableZoom: false,
      enableRotate: false,
      enablePan: false,
    });
    if (!stage) return;
    const { scene, camera } = stage;
    addStdLights(scene, 1.1);
    scene.add(makeStars(900, 90, 0.25));

    const root = new THREE.Group();
    scene.add(root);

    /* taiji disc */
    const tex = taijiTexture();
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xf3c969, metalness: 0.7, roughness: 0.3, emissive: 0x6b4a10, emissiveIntensity: 0.5 });
    const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.15, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.25 });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.3, 96), [rimMat, faceMat, faceMat]);
    disc.rotation.x = Math.PI / 2;
    const discPivot = new THREE.Group();
    discPivot.add(disc);
    root.add(discPivot);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.035, 12, 128),
      new THREE.MeshBasicMaterial({ color: 0xf3c969, transparent: true, opacity: 0.7 })
    );
    root.add(halo);

    /* inner ring: 8 trigrams in Fuxi arrangement */
    const ring1 = new THREE.Group();
    root.add(ring1);
    const tris: HexagramMesh[] = [];
    TRIGRAMS.forEach((t, i) => {
      const m = new HexagramMesh({ n: 3, width: 1.5, thick: 0.26, gap: 0.14, depth: 0.2 });
      m.setBits(t.bits, true);
      m.setAllColor(t.color, 0.5);
      const a = (i / 8) * Math.PI * 2;
      m.group.position.set(-Math.sin(a) * 5, Math.cos(a) * 5, 0);
      ring1.add(m.group);
      tris.push(m);
    });

    /* outer ring: 64 hexagrams coloured as light */
    const ring2 = new THREE.Group();
    root.add(ring2);
    const hexes: HexagramMesh[] = [];
    HEX_FUXI.forEach((h, i) => {
      const m = new HexagramMesh({ width: 0.85, thick: 0.11, gap: 0.06, depth: 0.12 });
      m.setBits(h.lines, true);
      const [r, g, b] = rgbLevels(h.lines);
      const base = new THREE.Color(r / 3, g / 3, b / 3).multiplyScalar(0.8).addScalar(0.2);
      for (let j = 0; j < 6; j++) m.setColor(j, base, 0.7);
      const a = (i / 64) * Math.PI * 2;
      m.group.position.set(-Math.sin(a) * 7.9, Math.cos(a) * 7.9, 0);
      ring2.add(m.group);
      hexes.push(m);
    });

    /* responsive placement */
    const place = (w: number, h: number) => {
      const aspect = w / h;
      if (aspect > 1.25) {
        root.position.set(Math.min(8, aspect * 4.2), -0.2, 0);
        root.scale.setScalar(1);
        camera.position.z = 26;
      } else {
        root.position.set(0, h > 700 ? 5.6 : 4.6, 0);
        root.scale.setScalar(h > 700 ? 0.6 : 0.5);
        camera.position.z = 30;
      }
    };
    stage.onResize(place);

    let mx = 0;
    let my = 0;
    const onMove = (e: PointerEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove);

    stage.onFrame((dt, t) => {
      discPivot.rotation.z -= dt * 0.35;
      ring1.rotation.z += dt * 0.12;
      ring2.rotation.z -= dt * 0.05;
      tris.forEach((m) => (m.group.rotation.z = -ring1.rotation.z));
      hexes.forEach((m) => (m.group.rotation.z = -ring2.rotation.z));
      root.rotation.y += (mx * 0.45 - root.rotation.y) * 0.04;
      root.rotation.x += (my * 0.3 - root.rotation.x) * 0.04;
      halo.scale.setScalar(1 + Math.sin(t * 1.5) * 0.02);
    });

    return () => {
      window.removeEventListener("pointermove", onMove);
      tris.forEach((m) => m.dispose());
      hexes.forEach((m) => m.dispose());
      tex.dispose();
      stage.dispose();
    };
  }, []);

  return (
    <header id="top" className="relative flex min-h-[100svh] items-end overflow-hidden md:items-center bg-[radial-gradient(ellipse_at_70%_40%,#151a3a_0%,#080a16_55%,#05060b_100%)]">
      <div ref={mountRef} className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#05060b]/95 via-[#05060b]/30 to-transparent md:block" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05060b]/95 via-[#05060b]/60 to-transparent md:hidden" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#06070d] to-transparent" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-12 pt-28 sm:px-6 md:pb-16">
        <div className="fade-up max-w-lg">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#f3c969]/30 bg-[#f3c969]/10 px-3.5 py-1.5 text-xs font-medium tracking-widest text-[#f3c969]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#f3c969]" />
            {tr("三维互动 · 中英双语", "3D INTERACTIVE · 中文 / ENGLISH")}
          </div>
          <h1 className="font-cn text-6xl font-extrabold leading-none tracking-tight sm:text-7xl md:text-8xl">
            <span className="text-gradient-gold">{lang === "zh" ? "易经" : "I Ching"}</span>
          </h1>
          <div className="font-cn mt-4 text-2xl font-semibold text-white sm:text-3xl">
            {lang === "zh" ? "六十四卦 · 三维宇宙" : "The 64 Hexagrams in 3D"}
          </div>
          <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">
            {tr(
              "看不懂《易经》？没关系。从一条线开始：断与不断、阴与阳，像 0 与 1。用三维图形、物理与光学的眼光，一步步看懂八卦、六十四卦，以及它们如何互相转化。",
              "Finding the I Ching hard to grasp? Start with a single line: broken or unbroken, yin or yang, like 0 and 1. With 3D graphics, physics and optics, see how trigrams, hexagrams and their transformations fit together, step by step."
            )}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#intro"
              className="pulse-glow rounded-full bg-[#f3c969] px-6 py-3 text-sm font-bold text-[#1b1405] shadow-lg shadow-[#f3c969]/20 transition hover:scale-[1.04]"
            >
              {tr("从零开始 →", "Start from zero →")}
            </a>
            <a
              href="#explorer"
              className="rounded-full border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:border-white/50 hover:bg-white/10"
            >
              {tr("直接进入六十四卦", "Jump to the 64 hexagrams")}
            </a>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/55">
            <span>
              <b className="font-cn text-xl text-white">2</b> {tr("阴阳", "yin-yang")}
            </span>
            <span className="text-white/25">→</span>
            <span>
              <b className="font-cn text-xl text-white">8</b> {tr("八卦", "trigrams")}
            </span>
            <span className="text-white/25">→</span>
            <span>
              <b className="font-cn text-xl text-white">64</b> {tr("六十四卦", "hexagrams")}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
