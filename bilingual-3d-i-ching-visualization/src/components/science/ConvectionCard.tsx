import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createStage } from "../../lib/stage";
import { useLang } from "../../lib/lang";
import { Glyph } from "../ui";
import { cn } from "../../utils/cn";

type Mode = "tai" | "pi";

export default function ConvectionCard() {
  const { tr, lang } = useLang();
  const [mode, setMode] = useState<Mode>("tai");
  const mountRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<Mode>("tai");
  modeRef.current = mode;

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const stage = createStage(el, { camera: [2, 1.4, 9.8], fov: 40, minDistance: 7, maxDistance: 22 });
    if (!stage) return;
    const { scene } = stage;
    const Lx = 8;
    const Hy = 4.6;
    const Dz = 3;
    const N = 1500;

    // box frame
    const box = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(Lx, Hy, Dz)),
      new THREE.LineBasicMaterial({ color: 0x8a90b8, transparent: true, opacity: 0.5 })
    );
    scene.add(box);

    // plates
    const mkPlate = (y: number) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(Lx, Dz),
        new THREE.MeshBasicMaterial({ color: 0xff6a2b, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.y = y;
      scene.add(m);
      return m;
    };
    const bottom = mkPlate(-Hy / 2 - 0.05);
    const top = mkPlate(Hy / 2 + 0.05);

    // particles
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const xs = new Float32Array(N);
    const ys = new Float32Array(N);
    const zs = new Float32Array(N);
    const T = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      xs[i] = Math.random();
      ys[i] = Math.random();
      zs[i] = (Math.random() - 0.5) * (Dz - 0.3);
      T[i] = 0.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ size: 0.13, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, sizeAttenuation: true })
    );
    scene.add(pts);

    const cold = new THREE.Color(0x4a8dff);
    const mid = new THREE.Color(0xe9eaf5);
    const hot = new THREE.Color(0xff5a1f);
    const tmp = new THREE.Color();
    const setHeat = (t: number, c: THREE.Color) => {
      if (t < 0.5) c.copy(cold).lerp(mid, t * 2);
      else c.copy(mid).lerp(hot, (t - 0.5) * 2);
    };

    let s = 1; // flow strength
    let bt = 1; // bottom plate temp (1 hot)
    let tt = 0;
    const unsub = stage.onFrame((dt) => {
      const tai = modeRef.current === "tai";
      s += ((tai ? 1 : 0) - s) * (1 - Math.exp(-dt * 1.6));
      bt += ((tai ? 1 : 0) - bt) * (1 - Math.exp(-dt * 2));
      tt += ((tai ? 0 : 1) - tt) * (1 - Math.exp(-dt * 2));
      setHeat(bt, tmp);
      (bottom.material as THREE.MeshBasicMaterial).color.copy(tmp);
      setHeat(tt, tmp);
      (top.material as THREE.MeshBasicMaterial).color.copy(tmp);
      const f = 0.048;
      for (let i = 0; i < N; i++) {
        let x = xs[i];
        let y = ys[i];
        const TT = T[i];
        const u = Math.PI * Math.sin(2 * Math.PI * x) * Math.cos(Math.PI * y);
        const v = -2 * Math.PI * Math.cos(2 * Math.PI * x) * Math.sin(Math.PI * y);
        const jit = 0.0035 + 0.01 * TT;
        x += u * f * s * dt + (Math.random() - 0.5) * jit;
        y += v * f * s * dt * 1.0 + (Math.random() - 0.5) * jit;
        zs[i] += (Math.random() - 0.5) * 0.02;
        if (zs[i] > Dz / 2 - 0.15) zs[i] = Dz / 2 - 0.15;
        if (zs[i] < -Dz / 2 + 0.15) zs[i] = -Dz / 2 + 0.15;
        if (x < 0.005) x = 0.005 + (0.005 - x);
        if (x > 0.995) x = 0.995 - (x - 0.995);
        if (y < 0.01) y = 0.01 + Math.random() * 0.02;
        if (y > 0.99) y = 0.99 - Math.random() * 0.02;
        xs[i] = x;
        ys[i] = y;
        // temperature
        let Tn = TT;
        if (y < 0.1) Tn += (bt - Tn) * Math.min(1, dt * 6);
        else if (y > 0.9) Tn += (tt - Tn) * Math.min(1, dt * 6);
        else if (tai) Tn += (0.5 - Tn) * dt * 0.12;
        else Tn += (y - Tn) * dt * 1.0;
        T[i] = Tn;
        pos[i * 3] = (x - 0.5) * Lx;
        pos[i * 3 + 1] = (y - 0.5) * Hy;
        pos[i * 3 + 2] = zs[i];
        setHeat(Tn, tmp);
        col[i * 3] = tmp.r;
        col[i * 3 + 1] = tmp.g;
        col[i * 3 + 2] = tmp.b;
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
    });
    return () => {
      unsub();
      stage.dispose();
    };
  }, []);

  return (
    <div className="flex h-full flex-col">
      <div className="relative h-[280px] overflow-hidden rounded-xl border border-white/10 bg-[radial-gradient(ellipse_at_center,#14162b_0%,#07080f_80%)]">
        <div ref={mountRef} className="absolute inset-0" />
        <div className="pointer-events-none absolute left-2 top-2 rounded bg-black/50 px-2 py-1 text-[10px] text-white/70">
          {mode === "tai" ? tr("上板：冷（阴）", "Top plate: cold (yin)") : tr("上板：热（阳）", "Top plate: hot (yang)")}
        </div>
        <div className="pointer-events-none absolute bottom-2 left-2 rounded bg-black/50 px-2 py-1 text-[10px] text-white/70">
          {mode === "tai" ? tr("下板：热（阳）", "Bottom plate: hot (yang)") : tr("下板：冷（阴）", "Bottom plate: cold (yin)")}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(
          [
            { id: "tai", bits: "111000", zh: "泰 · 阳在下", en: "Tai · yang below", n: 11 },
            { id: "pi", bits: "000111", zh: "否 · 阴在下", en: "Pi · yin below", n: 12 },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={cn(
              "flex items-center gap-3 rounded-xl border px-3 py-2 text-left transition",
              mode === m.id ? "border-[#f3c969] bg-[#f3c969]/10" : "border-white/10 bg-white/5 hover:bg-white/10"
            )}
          >
            <Glyph bits={m.bits} w={28} />
            <div>
              <div className="font-cn text-sm font-bold text-white">{lang === "zh" ? m.zh : m.en}</div>
              <div className="text-[11px] text-white/50">{m.id === "tai" ? tr("热在下 冷在上", "hot below, cold above") : tr("冷在下 热在上", "cold below, hot above")}</div>
            </div>
          </button>
        ))}
      </div>
      <p className="mt-4 text-[14px] leading-relaxed text-white/75">
        {mode === "tai"
          ? tr(
              "泰卦：下卦乾（阳，热而轻），上卦坤（阴，冷而重）。热流体上升、冷流体下沉，上下对流、不断交换——「天地交而万物通」。这正是锅里水沸腾时的瑞利–贝纳德对流。",
              "Tai: the lower trigram is yang (warm and light), the upper is yin (cold and dense). Warm fluid rises, cold fluid sinks, and a circulation keeps exchanging heat: 'heaven and earth meet and all things flow'. This is Rayleigh–Bénard convection, as in a simmering pot."
            )
          : tr(
              "否卦：阴在下、阳在上，冷而重的流体在底部，热而轻的在顶部，层次稳定、没有对流，只能靠缓慢的热传导——「天地不交，万物不通」。就像大气中的逆温层，空气停滞。",
              "Pi: yin below, yang above. Cold dense fluid lies under warm light fluid, a stable layering with no convection; heat creeps by slow conduction only. 'Heaven and earth do not meet.' It resembles a temperature inversion where air stagnates."
            )}
      </p>
    </div>
  );
}
