import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import {
  hexagrams,
  trigrams,
  complement,
  reverse,
  changeLine,
  number,
  type Lang,
  type Layout,
  type Relation,
} from "../data";
import Glyph from "./Glyph";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}
interface Projected extends Vec3 {
  scale: number;
}

export interface AtlasHandle {
  zoomBy: (amount: number) => void;
  reset: () => void;
  rotate: (x: number, y: number) => void;
}

interface Props {
  lang: Lang;
  layout: Layout;
  selected: number;
  relations: Record<Relation, boolean>;
  autoRotate: boolean;
  reducedMotion: boolean;
  filter: number | null;
  results: number[] | null;
  onSelect: (id: number) => void;
  onOpen: (id: number) => void;
  onInteract: () => void;
}

const TAU = Math.PI * 2;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));
const fibonacci = (index: number, total: number, radius = 1): Vec3 => {
  const y = 1 - ((index + 0.5) / total) * 2;
  const r = Math.sqrt(1 - y * y);
  return {
    x: Math.sin(index * goldenAngle) * r * radius,
    y: y * radius,
    z: Math.cos(index * goldenAngle) * r * radius,
  };
};
const spherePositions = hexagrams.map((h) => {
  const rank =
    trigrams.findIndex((t) => t.value === h.lower.value) * 8 +
    trigrams.findIndex((t) => t.value === h.upper.value);
  return fibonacci((rank * 23 + 29) % 64, 64);
});
const particles = Array.from({ length: 3200 }, (_, i) =>
  fibonacci(
    i,
    3200,
    i % 7 === 0
      ? 0.75 + Math.sin(i * 13) * 0.2
      : 0.99 + Math.sin(i * 7) * 0.013,
  ),
);
const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const stars = Array.from({ length: 180 }, (_, i) => ({
  x: noise(i),
  y: noise(i + 981),
  size: noise(i + 762),
  opacity: noise(i + 342),
}));

const edgeSets: Record<Relation, [number, number][]> = {
  change: [],
  opposite: [],
  reverse: [],
};
hexagrams.forEach((h, i) => {
  for (let line = 0; line < 6; line++) {
    const other = changeLine(h.value, line).id - 1;
    if (other > i) edgeSets.change.push([i, other]);
  }
  const opposite = complement(h.value).id - 1;
  const reversed = reverse(h.value).id - 1;
  if (opposite > i) edgeSets.opposite.push([i, opposite]);
  if (reversed > i) edgeSets.reverse.push([i, reversed]);
});

function rotate(p: Vec3, rx: number, ry: number): Vec3 {
  const x = p.x * Math.cos(ry) + p.z * Math.sin(ry);
  const z = -p.x * Math.sin(ry) + p.z * Math.cos(ry);
  return {
    x,
    y: p.y * Math.cos(rx) - z * Math.sin(rx),
    z: p.y * Math.sin(rx) + z * Math.cos(rx),
  };
}

const Atlas = forwardRef<AtlasHandle, Props>(function Atlas(props, ref) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const live = useRef(props);
  const state = useRef({
    rotation: { x: -0.14, y: 0.17 },
    zoom: 1,
    targetZoom: 1,
    dirty: true,
    dragging: false,
    moved: false,
    start: { x: 0, y: 0 },
    last: { x: 0, y: 0 },
    velocity: { x: 0, y: 0 },
  });

  useEffect(() => {
    live.current = props;
    state.current.dirty = true;
  }, [props]);

  useImperativeHandle(
    ref,
    () => ({
      zoomBy(amount) {
        state.current.targetZoom = Math.max(
          0.7,
          Math.min(1.45, state.current.targetZoom + amount),
        );
        state.current.dirty = true;
      },
      reset() {
        state.current.rotation = { x: -0.14, y: 0.17 };
        state.current.targetZoom = 1;
        state.current.velocity = { x: 0, y: 0 };
        state.current.dirty = true;
      },
      rotate(x, y) {
        state.current.rotation.x += x;
        state.current.rotation.y += y;
        state.current.dirty = true;
      },
    }),
    [],
  );

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastFrame = 0;
    let blend = 1;
    let firstDraw = true;
    let previousLayout: Layout = "sphere";
    let displayed: Projected[] = [];
    const started = performance.now();

    const observer = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      state.current.dirty = true;
    });
    observer.observe(container);

    const pointerDown = (e: PointerEvent) => {
      state.current.moved = false;
      if (live.current.layout !== "sphere") return;
      state.current.dragging = true;
      state.current.start = { x: e.clientX, y: e.clientY };
      state.current.last = { x: e.clientX, y: e.clientY };
      state.current.velocity = { x: 0, y: 0 };
      live.current.onInteract();
    };
    const pointerMove = (e: PointerEvent) => {
      const s = state.current;
      if (!s.dragging) return;
      if (
        !s.moved &&
        Math.hypot(e.clientX - s.start.x, e.clientY - s.start.y) < 5
      )
        return;
      s.moved = true;
      container.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
      e.preventDefault();
      const dx = (e.clientX - s.last.x) * 0.005;
      const dy = (e.clientY - s.last.y) * 0.005;
      s.rotation.y += dx;
      s.rotation.x += dy;
      s.velocity = { x: dy * 0.25, y: dx * 0.25 };
      s.last = { x: e.clientX, y: e.clientY };
      s.dirty = true;
    };
    const pointerUp = () => {
      state.current.dragging = false;
      canvas.style.cursor = "grab";
      state.current.dirty = true;
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      state.current.targetZoom = Math.max(
        0.7,
        Math.min(1.45, state.current.targetZoom - e.deltaY * 0.0007),
      );
      state.current.dirty = true;
      live.current.onInteract();
    };
    container.addEventListener("pointerdown", pointerDown);
    container.addEventListener("pointermove", pointerMove);
    container.addEventListener("pointerup", pointerUp);
    container.addEventListener("pointercancel", pointerUp);
    container.addEventListener("wheel", wheel, { passive: false });

    const draw = (time: number) => {
      frame = requestAnimationFrame(draw);
      if (!width || !height || document.hidden || time - lastFrame < 26) return;
      const dt = Math.min((time - lastFrame) / 33, 2);
      lastFrame = time;
      const p = live.current;
      const s = state.current;
      if (p.layout !== previousLayout) {
        blend = 0;
        previousLayout = p.layout;
        s.dirty = true;
      }
      const rotating =
        p.autoRotate &&
        !p.reducedMotion &&
        p.layout === "sphere" &&
        !s.dragging;
      const inertia = Math.abs(s.velocity.x) + Math.abs(s.velocity.y) > 0.0001;
      const zooming = Math.abs(s.targetZoom - s.zoom) > 0.001;
      const entering = time - started < 1500;
      if (
        !s.dirty &&
        !rotating &&
        !inertia &&
        !zooming &&
        blend >= 1 &&
        !entering
      )
        return;
      s.dirty = false;
      if (rotating) s.rotation.y += 0.0009 * dt;
      if (!s.dragging && inertia && !p.reducedMotion) {
        s.rotation.x += s.velocity.x * dt;
        s.rotation.y += s.velocity.y * dt;
        s.velocity.x *= 0.91;
        s.velocity.y *= 0.91;
      } else if (p.reducedMotion) s.velocity = { x: 0, y: 0 };
      s.zoom += (s.targetZoom - s.zoom) * (p.reducedMotion ? 1 : 0.16);
      blend = p.reducedMotion ? 1 : Math.min(1, blend + 0.035 * dt);

      const mobile = width < 650;
      const centerX = mobile ? width * 0.5 : width * 0.435;
      const centerY = mobile
        ? height * 0.38
        : height * (height < 690 ? 0.44 : 0.46);
      const radius =
        Math.min(height * 0.35, width * (mobile ? 0.4 : 0.32)) * s.zoom;
      const gridSize =
        Math.min(height - (mobile ? 225 : 220), width - (mobile ? 42 : 290)) *
        s.zoom;
      const cell = Math.max(27, gridSize / 8);
      const project = (v: Vec3): Projected => {
        const r = rotate(v, s.rotation.x, s.rotation.y);
        const scale = 4.8 / (4.8 - r.z);
        return {
          x: centerX + r.x * radius * scale,
          y: centerY - r.y * radius * scale,
          z: r.z,
          scale,
        };
      };
      ctx.clearRect(0, 0, width, height);

      stars.forEach((star) => {
        ctx.fillStyle = `rgba(164,190,179,${0.06 + star.opacity * 0.27})`;
        ctx.beginPath();
        ctx.arc(
          star.x * width,
          star.y * height,
          star.size > 0.96 ? 1.1 : 0.55,
          0,
          TAU,
        );
        ctx.fill();
        if (star.size > 0.99) {
          ctx.strokeStyle = "rgba(143,181,165,0.2)";
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(star.x * width - 3, star.y * height);
          ctx.lineTo(star.x * width + 3, star.y * height);
          ctx.moveTo(star.x * width, star.y * height - 3);
          ctx.lineTo(star.x * width, star.y * height + 3);
          ctx.stroke();
        }
      });

      const sphereAlpha =
        p.layout === "sphere"
          ? Math.min(1, blend * 1.5)
          : Math.max(0, 1 - blend * 1.5);
      if (sphereAlpha > 0) {
        ctx.globalAlpha = sphereAlpha;
        const glow = ctx.createRadialGradient(
          centerX + radius * 0.15,
          centerY,
          0,
          centerX,
          centerY,
          radius * 1.18,
        );
        glow.addColorStop(0, "rgba(58,103,88,0.075)");
        glow.addColorStop(0.6, "rgba(35,70,60,0.045)");
        glow.addColorStop(1, "rgba(15,25,22,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(
          centerX - radius * 1.3,
          centerY - radius * 1.3,
          radius * 2.6,
          radius * 2.6,
        );

        // Reference orbits give the abstract network a readable spatial frame.
        const orbit = (
          tilt: number,
          rotation: number,
          scale: number,
          opacity: number,
          dashed = false,
        ) => {
          ctx.beginPath();
          for (let i = 0; i <= 120; i++) {
            const angle = (i / 120) * TAU;
            const v = rotate(
              { x: Math.cos(angle) * scale, y: Math.sin(angle) * scale, z: 0 },
              tilt,
              rotation,
            );
            const q = project(v);
            if (i === 0) ctx.moveTo(q.x, q.y);
            else ctx.lineTo(q.x, q.y);
          }
          ctx.lineWidth = 0.6;
          ctx.strokeStyle = `rgba(139,178,155,${opacity})`;
          ctx.setLineDash(dashed ? [2, 5] : []);
          ctx.stroke();
          ctx.setLineDash([]);
        };
        orbit(0.95, 0.2, 1.2, 0.21);
        orbit(-0.45, 0.9, 1.14, 0.14);
        orbit(0.1, -0.3, 1.12, 0.17, true);
        for (let lat = -2; lat <= 2; lat++) {
          const y = lat * 0.3;
          const r = Math.sqrt(1 - y * y);
          ctx.beginPath();
          for (let i = 0; i <= 100; i++) {
            const q = project({
              x: Math.cos((i / 100) * TAU) * r,
              y,
              z: Math.sin((i / 100) * TAU) * r,
            });
            if (!i) ctx.moveTo(q.x, q.y);
            else ctx.lineTo(q.x, q.y);
          }
          ctx.strokeStyle = "rgba(108,149,129,0.07)";
          ctx.lineWidth = 0.55;
          ctx.stroke();
        }
        for (let lon = 0; lon < 6; lon++)
          orbit(0, (lon * Math.PI) / 6, 1, 0.055);
        particles.forEach((particle, i) => {
          const q = project(particle);
          const a = 0.05 + ((q.z + 1) / 2) * (0.23 + noise(i) * 0.27);
          ctx.fillStyle =
            i % 13 === 0 ? `rgba(196,192,139,${a})` : `rgba(133,176,148,${a})`;
          ctx.fillRect(
            q.x,
            q.y,
            i % 23 === 0 ? 1.45 : 0.8,
            i % 23 === 0 ? 1.45 : 0.8,
          );
        });
        ctx.globalAlpha = 1;
      }

      const target = hexagrams.map((h, i): Projected => {
        if (p.layout === "sphere") return project(spherePositions[i]);
        const col =
          p.layout === "matrix"
            ? trigrams.findIndex((t) => t.value === h.upper.value)
            : h.value % 8;
        const row =
          p.layout === "matrix"
            ? trigrams.findIndex((t) => t.value === h.lower.value)
            : Math.floor(h.value / 8);
        return {
          x: centerX + (col - 3.5) * cell,
          y: centerY + (row - 3.5) * cell,
          z: 0.5,
          scale: Math.min(1, cell / 66),
        };
      });
      if (firstDraw || displayed.length !== 64) {
        displayed = target;
        firstDraw = false;
      }
      displayed = displayed.map((q, i) =>
        blend >= 1
          ? target[i]
          : {
              x: q.x + (target[i].x - q.x) * 0.15,
              y: q.y + (target[i].y - q.y) * 0.15,
              z: q.z + (target[i].z - q.z) * 0.15,
              scale: q.scale + (target[i].scale - q.scale) * 0.15,
            },
      );

      if (p.layout === "matrix" && blend > 0.6) {
        ctx.globalAlpha = Math.min(1, (blend - 0.6) * 2.5);
        ctx.textAlign = "center";
        ctx.font = `${mobile ? 9 : 11}px sans-serif`;
        trigrams.forEach((t, i) => {
          ctx.fillStyle = t.color;
          ctx.fillText(
            p.lang === "zh" ? `${t.name} · ${t.nature.zh}` : t.pinyin,
            centerX + (i - 3.5) * cell,
            centerY - cell * 4.28,
          );
          ctx.fillText(
            p.lang === "zh" ? t.name : t.pinyin,
            centerX - cell * 4.35,
            centerY + (i - 3.5) * cell + 3,
          );
        });
        ctx.globalAlpha = 1;
      }

      (Object.keys(edgeSets) as Relation[]).forEach((type) => {
        if (!p.relations[type]) return;
        const colors = {
          change: "119,169,146",
          opposite: "200,172,116",
          reverse: "157,148,193",
        };
        edgeSets[type].forEach(([a, b]) => {
          const qa = displayed[a];
          const qb = displayed[b];
          const active = a === p.selected - 1 || b === p.selected - 1;
          if (p.layout !== "sphere" && !active) return;
          const depth = (qa.z + qb.z + 2) / 4;
          ctx.strokeStyle = `rgba(${active && type === "change" ? "205,185,131" : colors[type]},${active ? 0.36 : 0.025 + depth * 0.09})`;
          ctx.lineWidth = active ? 0.8 : 0.5;
          ctx.setLineDash(
            type === "opposite" ? [4, 6] : type === "reverse" ? [2, 4] : [],
          );
          ctx.beginPath();
          ctx.moveTo(qa.x, qa.y);
          if (type === "change") ctx.lineTo(qb.x, qb.y);
          else
            ctx.quadraticCurveTo(
              (qa.x + qb.x) / 2 + (qb.y - qa.y) * 0.17,
              (qa.y + qb.y) / 2 - (qb.x - qa.x) * 0.17,
              qb.x,
              qb.y,
            );
          ctx.stroke();
        });
      });
      ctx.setLineDash([]);

      if (p.layout === "sphere" && !mobile) {
        const q = displayed[p.selected - 1];
        const screenWidth = window.innerWidth;
        const previewOffset =
          screenWidth >= 1600
            ? 265
            : screenWidth > 1050 && screenWidth <= 1250
              ? 194
              : screenWidth <= 760
                ? 184
                : 220;
        const previewY =
          height *
            (window.innerHeight <= 800 && screenWidth > 1050 ? 0.33 : 0.42) +
          6;
        const previewX = width - previewOffset + 2;
        ctx.strokeStyle = "rgba(191,177,137,0.25)";
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(q.x + 25, q.y);
        ctx.lineTo(q.x + 58, q.y);
        ctx.lineTo(previewX - 28, previewY);
        ctx.lineTo(previewX, previewY);
        ctx.stroke();
        ctx.fillStyle = "rgba(191,177,137,0.55)";
        ctx.beginPath();
        ctx.arc(previewX, previewY, 2, 0, TAU);
        ctx.fill();
      }

      displayed.forEach((q, i) => {
        const node = nodeRefs.current[i];
        if (!node) return;
        const h = hexagrams[i];
        const isSelected = p.selected === h.id;
        const matches =
          (p.filter === null || p.filter === h.lower.value) &&
          (!p.results || p.results.includes(h.id));
        const depth = Math.max(0, Math.min(1, (q.z + 1) / 2));
        const depthOpacity =
          p.layout === "sphere" ? 0.16 + Math.pow(depth, 1.4) * 0.84 : 0.95;
        const spatialScale = p.layout === "sphere" ? 0.68 + depth * 0.24 : 0.88;
        const scale = q.scale * (isSelected ? 1.2 : spatialScale);
        node.style.transform = `translate3d(${q.x}px,${q.y}px,0) translate(-50%,-50%) scale(${scale})`;
        node.style.opacity = String(
          matches ? (isSelected ? 1 : depthOpacity) : 0.1,
        );
        node.style.zIndex = String(
          isSelected ? 90 : Math.floor((q.z + 1) * 30),
        );
        node.style.visibility =
          q.x < 0 || q.x > width || q.y < 0 || q.y > height
            ? "hidden"
            : "visible";
      });
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      container.removeEventListener("pointerdown", pointerDown);
      container.removeEventListener("pointermove", pointerMove);
      container.removeEventListener("pointerup", pointerUp);
      container.removeEventListener("pointercancel", pointerUp);
      container.removeEventListener("wheel", wheel);
    };
  }, []);

  return (
    <div ref={containerRef} className={`atlas-viewport layout-${props.layout}`}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <div
        className="atlas-node-layer"
        role="group"
        tabIndex={0}
        aria-label={
          props.lang === "zh"
            ? "64卦三维关系星图。拖拽或方向键旋转，滚轮缩放。键盘 Tab 选择卦象，Enter 查看详情。"
            : "Interactive network of 64 hexagrams. Drag or use arrow keys to rotate; scroll to zoom. Tab to a hexagram and press Enter for details."
        }
      >
        {hexagrams.map((h, index) => (
          <button
            key={h.id}
            ref={(el) => {
              nodeRefs.current[index] = el;
            }}
            className={`atlas-node ${props.selected === h.id ? "selected" : ""}`}
            style={{ color: h.lower.color }}
            aria-label={
              props.lang === "zh"
                ? `第${h.id}卦 ${h.name}，${h.theme.zh}，查看详情`
                : `Hexagram ${h.id}: ${h.en}. ${h.theme.en}. View details`
            }
            aria-pressed={props.selected === h.id}
            onClick={(e) => {
              if (e.detail !== 0 && state.current.moved) return;
              props.onInteract();
              if (e.detail === 0 || props.selected === h.id) props.onOpen(h.id);
              else props.onSelect(h.id);
            }}
          >
            <span className="node-reticle" />
            <Glyph value={h.value} />
            <span className="node-label">
              <small>{number(h.id)}</small>
              {props.lang === "zh" ? h.name : h.pinyin}
            </span>
            {props.layout === "binary" && (
              <span className="node-binary">
                {h.value.toString(2).padStart(6, "0")}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
});

export default Atlas;
