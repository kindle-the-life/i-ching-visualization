import { useEffect, useRef, useState } from "react";
import { useLang } from "../../lib/lang";
import { Btn } from "../ui";

const W = 360;
const H = 210;
const LAMBDA = 24;
const K = (Math.PI * 2) / LAMBDA;

export default function WaveCard() {
  const { tr } = useLang();
  const [phase, setPhase] = useState(0); // degrees
  const [mode, setMode] = useState<"wave" | "light">("wave");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const st = useRef({ phase: 0, mode: "wave" as "wave" | "light" });
  st.current.phase = (phase * Math.PI) / 180;
  st.current.mode = mode;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const img = ctx.createImageData(W, H);
    const d = img.data;
    const sx = 54;
    const sy1 = H / 2 - 34;
    const sy2 = H / 2 + 34;
    // precompute distances
    const r1 = new Float32Array(W * H);
    const r2 = new Float32Array(W * H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        r1[y * W + x] = Math.hypot(x - sx, y - sy1);
        r2[y * W + x] = Math.hypot(x - sx, y - sy2);
      }
    }
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver((e) => (visible = e[0].isIntersecting));
    io.observe(cv);
    const t0 = performance.now();
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!visible) return;
      const t = (performance.now() - t0) / 1000;
      const { phase: ph, mode: md } = st.current;
      const om = t * 3.2;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const i = y * W + x;
          const a = r1[i];
          const b = r2[i];
          const decay = 1 / Math.sqrt(1 + (a + b) / 90);
          let rr: number, gg: number, bb: number;
          if (md === "wave") {
            const v = ((Math.sin(K * a - om) + Math.sin(K * b - om + ph)) * 0.5) * decay * 1.35;
            const m = Math.min(1, Math.abs(v));
            if (v >= 0) {
              rr = 10 + 233 * m;
              gg = 12 + 190 * m;
              bb = 26 + 80 * m;
            } else {
              rr = 10 + 90 * m;
              gg = 12 + 125 * m;
              bb = 26 + 235 * m;
            }
          } else {
            const c = Math.cos((K * (a - b) - ph) / 2);
            const I = c * c * decay * 1.6;
            const m = Math.min(1, I);
            rr = 8 + 247 * m;
            gg = 10 + 235 * m;
            bb = 24 + 200 * Math.pow(m, 2);
          }
          const o = i * 4;
          d[o] = rr;
          d[o + 1] = gg;
          d[o + 2] = bb;
          d[o + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      // sources
      for (const [yy, yin] of [
        [sy1, false],
        [sy2, Math.cos(ph) < 0],
      ] as [number, boolean][]) {
        ctx.beginPath();
        ctx.arc(sx, yy, 6, 0, Math.PI * 2);
        ctx.fillStyle = yin ? "#6f8cff" : "#f3c969";
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const inPhase = phase < 45;
  const anti = phase > 135;

  return (
    <div className="flex h-full flex-col">
      <div className="overflow-hidden rounded-xl border border-white/10 bg-black">
        <canvas ref={canvasRef} width={W} height={H} className="block h-auto w-full" />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Btn active={mode === "wave"} onClick={() => setMode("wave")}>
          {tr("〰 波动", "〰 Waves")}
        </Btn>
        <Btn active={mode === "light"} onClick={() => setMode("light")}>
          {tr("💡 明暗条纹", "💡 Fringes")}
        </Btn>
        <span className="mx-1 text-white/20">|</span>
        <Btn active={phase === 0} onClick={() => setPhase(0)}>
          {tr("阳 + 阳（同相）", "Yang + Yang (in phase)")}
        </Btn>
        <Btn active={phase === 180} onClick={() => setPhase(180)}>
          {tr("阳 + 阴（反相）", "Yang + Yin (anti-phase)")}
        </Btn>
      </div>
      <div className="mt-3 flex items-center gap-3 text-xs text-white/60">
        <span className="w-24 shrink-0">{tr("相位差", "Phase shift")}: {phase}°</span>
        <input type="range" min={0} max={180} value={phase} onChange={(e) => setPhase(Number(e.target.value))} className="flex-1" />
      </div>
      <p className="mt-4 text-[14px] leading-relaxed text-white/75">
        {inPhase
          ? tr(
              "两个波峰同时到达（阳遇阳）：互相加强，中线上出现最亮的一道——振幅加倍，强度变成 4 倍。",
              "Crest meets crest (yang meets yang): they reinforce each other. The central line is brightest: the amplitude doubles and the intensity is four times as strong."
            )
          : anti
          ? tr(
              "波峰遇上波谷（阳遇阴）：互相抵消，中线变成暗带。阴阳并不是在「打架」，而是以相位差共同塑造出图案。",
              "Crest meets trough (yang meets yin): they cancel, and the central line turns dark. Yin and yang don't 'fight'; their phase difference together sculpts the pattern."
            )
          : tr("相位差介于两者之间：亮纹与暗纹的位置会平滑地移动。试着拖动滑块。", "In between, the bright and dark fringes slide smoothly. Drag the slider.")}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-white/45">
        {tr(
          "类比：金色 = 波峰（阳），蓝色 = 波谷（阴）。1801 年托马斯·杨用双缝实验让光产生这样的条纹，证明了光是波。",
          "Analogy: gold = crest (yang), blue = trough (yin). In 1801 Thomas Young produced fringes like these with two slits, showing that light is a wave."
        )}
      </p>
    </div>
  );
}
