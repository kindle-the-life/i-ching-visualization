import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export interface StageOptions {
  fov?: number;
  camera?: [number, number, number];
  target?: [number, number, number];
  autoRotate?: number;
  minDistance?: number;
  maxDistance?: number;
  enableZoom?: boolean;
  enablePan?: boolean;
  enableRotate?: boolean;
}

export interface Stage {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  canvas: HTMLCanvasElement;
  container: HTMLElement;
  /** register per-frame callback; returns an unsubscribe fn */
  onFrame: (cb: (dt: number, t: number) => void) => () => void;
  onResize: (cb: (w: number, h: number) => void) => void;
  dispose: () => void;
}

/**
 * Creates a self-contained three.js stage inside `container`.
 * Rendering is paused automatically while the container is off-screen.
 */
export function createStage(container: HTMLElement, o: StageOptions = {}): Stage | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch {
    container.innerHTML =
      '<div style="display:flex;height:100%;align-items:center;justify-content:center;color:#999;font-size:13px;padding:16px;text-align:center">WebGL is not available in this browser.</div>';
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.touchAction = "none";
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const w0 = Math.max(1, container.clientWidth);
  const h0 = Math.max(1, container.clientHeight);
  const camera = new THREE.PerspectiveCamera(o.fov ?? 45, w0 / h0, 0.1, 400);
  const cp = o.camera ?? [0, 0, 20];
  camera.position.set(cp[0], cp[1], cp[2]);
  const controls = new OrbitControls(camera, canvas);
  const tg = o.target ?? [0, 0, 0];
  controls.target.set(tg[0], tg[1], tg[2]);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.autoRotate = (o.autoRotate ?? 0) !== 0;
  controls.autoRotateSpeed = o.autoRotate ?? 0;
  controls.minDistance = o.minDistance ?? 3;
  controls.maxDistance = o.maxDistance ?? 80;
  controls.enableZoom = o.enableZoom ?? true;
  controls.enablePan = o.enablePan ?? false;
  controls.enableRotate = o.enableRotate ?? true;
  controls.update();

  const frameCbs = new Set<(dt: number, t: number) => void>();
  const resizeCbs: ((w: number, h: number) => void)[] = [];

  const resize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    resizeCbs.forEach((cb) => cb(w, h));
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  let visible = true;
  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0 }
  );
  io.observe(container);

  let last = performance.now();
  let elapsed = 0;
  let raf = 0;
  let disposed = false;
  const loop = () => {
    if (disposed) return;
    raf = requestAnimationFrame(loop);
    const now = performance.now();
    const raw = (now - last) / 1000;
    last = now;
    if (!visible || document.hidden) return;
    const dt = Math.min(raw, 0.05);
    elapsed += dt;
    const t = elapsed;
    controls.update();
    frameCbs.forEach((cb) => cb(dt, t));
    renderer.render(scene, camera);
  };
  loop();

  return {
    scene,
    camera,
    renderer,
    controls,
    canvas,
    container,
    onFrame: (cb) => {
      frameCbs.add(cb);
      return () => frameCbs.delete(cb);
    },
    onResize: (cb) => {
      resizeCbs.push(cb);
      cb(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight));
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      controls.dispose();
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else if (mat) {
          const anyMat = mat as THREE.Material & { map?: THREE.Texture | null };
          anyMat.map?.dispose();
          mat.dispose();
        }
      });
      renderer.dispose();
      if (canvas.parentElement === container) container.removeChild(canvas);
    },
  };
}

/* ------------------------------------------------------------------ */
/* helpers                                                            */
/* ------------------------------------------------------------------ */

const FONT = '"Noto Serif SC","Songti SC","STSong","SimSun","PingFang SC","Microsoft YaHei",serif';

export function makeTextSprite(
  text: string,
  o: { color?: string; height?: number; px?: number; bg?: string; weight?: string; opacity?: number } = {}
): THREE.Sprite {
  const px = o.px ?? 64;
  const padX = px * 0.35;
  const padY = px * 0.22;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  ctx.font = `${o.weight ?? "600"} ${px}px ${FONT}`;
  const tw = Math.ceil(ctx.measureText(text).width);
  canvas.width = tw + padX * 2;
  canvas.height = px + padY * 2;
  const c2 = canvas.getContext("2d")!;
  if (o.bg) {
    c2.fillStyle = o.bg;
    const r = canvas.height / 2;
    c2.beginPath();
    c2.moveTo(r, 0);
    c2.arcTo(canvas.width, 0, canvas.width, canvas.height, r);
    c2.arcTo(canvas.width, canvas.height, 0, canvas.height, r);
    c2.arcTo(0, canvas.height, 0, 0, r);
    c2.arcTo(0, 0, canvas.width, 0, r);
    c2.fill();
  }
  c2.font = `${o.weight ?? "600"} ${px}px ${FONT}`;
  c2.textBaseline = "middle";
  c2.textAlign = "center";
  c2.fillStyle = o.color ?? "#ffffff";
  c2.fillText(text, canvas.width / 2, canvas.height / 2 + px * 0.04);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: o.opacity ?? 1 });
  const sp = new THREE.Sprite(mat);
  const hgt = o.height ?? 0.5;
  sp.scale.set((canvas.width / canvas.height) * hgt, hgt, 1);
  return sp;
}

export function disposeSprite(sp: THREE.Sprite) {
  sp.material.map?.dispose();
  sp.material.dispose();
  sp.parent?.remove(sp);
}

let _halo: THREE.CanvasTexture | null = null;
export function haloTexture(): THREE.CanvasTexture {
  if (_halo) return _halo;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.45)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  _halo = new THREE.CanvasTexture(c);
  return _halo;
}

export function makeHalo(color: number | string, size: number, opacity = 0.7): THREE.Sprite {
  const mat = new THREE.SpriteMaterial({
    map: haloTexture(),
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
  });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(size, size, 1);
  return sp;
}

/** Star-dust background points */
export function makeStars(count: number, radius: number, size = 0.08): THREE.Points {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = radius * (0.5 + Math.random() * 0.5);
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
    pos[i * 3 + 2] = r * Math.cos(ph);
    const c = new THREE.Color().setHSL(0.1 + Math.random() * 0.55, 0.5, 0.65 + Math.random() * 0.3);
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    size,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    sizeAttenuation: true,
  });
  return new THREE.Points(geo, mat);
}

export function addStdLights(scene: THREE.Scene, intensity = 1) {
  scene.add(new THREE.AmbientLight(0xffffff, 0.75 * intensity));
  const d = new THREE.DirectionalLight(0xffffff, 1.6 * intensity);
  d.position.set(6, 10, 12);
  scene.add(d);
  const d2 = new THREE.DirectionalLight(0x88aaff, 0.6 * intensity);
  d2.position.set(-8, -4, -6);
  scene.add(d2);
}
