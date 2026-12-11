import * as THREE from "three";
import { addStdLights, createStage, disposeSprite, makeHalo, makeStars, makeTextSprite } from "./stage";
import { HexagramMesh } from "./HexagramMesh";
import {
  HEXAGRAMS,
  LINE_PALETTE,
  REL_COLORS,
  YANG_COLOR,
  YIN_COLOR,
  relationsOf,
  rgbLevels,
} from "./yijing";
import { LAYOUT_CAM, computeLayout, hypercubeEdges, layoutPath, type LayoutId } from "./layouts";
import type { Lang } from "./lang";

export type ColorMode = "yy" | "light" | "tri";

export interface ExplorerApi {
  setLayout: (id: LayoutId) => void;
  setColorMode: (m: ColorMode) => void;
  setEdges: (b: boolean) => void;
  setLabels: (b: boolean) => void;
  setLang: (l: Lang) => void;
  setSelected: (n: number) => void;
  setSpin: (b: boolean) => void;
  resetView: () => void;
  dispose: () => void;
}

const ARC_SEG = 22;
const layoutBase = (id: LayoutId) => (id === "cube" || id === "rgb" ? 1.35 : 1);
const MAX_ARCS = 9;

export function createExplorerScene(
  container: HTMLElement,
  tip: HTMLElement,
  cb: { onSelect: (n: number) => void },
  init: { layout: LayoutId; colorMode: ColorMode; lang: Lang; selected: number; edges: boolean; labels: boolean; spin: boolean }
): ExplorerApi | null {
  const stage = createStage(container, {
    camera: LAYOUT_CAM[init.layout],
    autoRotate: 0.55,
    minDistance: 6,
    maxDistance: 70,
  });
  if (!stage) return null;
  const { scene, camera, controls, canvas } = stage;
  addStdLights(scene);
  scene.add(makeStars(600, 110, 0.22));

  let lang: Lang = init.lang;
  let layout: LayoutId = init.layout;
  let colorMode: ColorMode = init.colorMode;
  let showLabels = init.labels;
  let spin = init.spin;
  let selIdx = init.selected - 1;
  let hoverIdx = -1;
  let hoverPaused = false;
  let baseT = layoutBase(init.layout);
  let baseC = baseT;

  /* ---------- hexagrams ---------- */
  const positions = computeLayout(layout);
  const hexes: HexagramMesh[] = [];
  const hits: THREE.Mesh[] = [];
  const labels: (THREE.Sprite | null)[] = new Array(64).fill(null);
  const cur: THREE.Vector3[] = [];
  const tgt: THREE.Vector3[] = [];
  const scaleCur = new Array(64).fill(1) as number[];
  const scaleTgt = new Array(64).fill(1) as number[];
  const hitGeo = new THREE.BoxGeometry(1.25, 1.15, 0.7);
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

  HEXAGRAMS.forEach((h, i) => {
    const m = new HexagramMesh();
    m.setBits(h.lines, true);
    const p = positions[i];
    tgt.push(new THREE.Vector3(p[0], p[1], p[2]));
    cur.push(new THREE.Vector3(p[0], p[1], p[2]).multiplyScalar(0.05));
    const hit = new THREE.Mesh(hitGeo, hitMat);
    hit.userData.idx = i;
    m.group.add(hit);
    hits.push(hit);
    hexes.push(m);
    scene.add(m.group);
  });

  function buildLabels() {
    HEXAGRAMS.forEach((h, i) => {
      const old = labels[i];
      if (old) disposeSprite(old);
      const sp = makeTextSprite(lang === "zh" ? h.zh : h.py, { color: "#f1eee4", height: 0.34, px: 56 });
      sp.position.set(0, -0.8, 0.1);
      sp.visible = showLabels;
      hexes[i].group.add(sp);
      labels[i] = sp;
    });
  }
  buildLabels();

  function applyColors() {
    HEXAGRAMS.forEach((h, i) => {
      const m = hexes[i];
      if (colorMode === "yy") {
        m.setYinYangColors(YANG_COLOR, YIN_COLOR, 0.38);
      } else if (colorMode === "light") {
        const [r, g, b] = rgbLevels(h.lines);
        const base = new THREE.Color(r / 3, g / 3, b / 3).multiplyScalar(0.85).addScalar(0.15);
        for (let j = 0; j < 6; j++) {
          const c = base.clone();
          if (h.lines[j] === "0") c.multiplyScalar(0.55);
          m.setColor(j, c, 0.75);
        }
      } else {
        for (let j = 0; j < 6; j++) m.setColor(j, j < 3 ? h.lower.color : h.upper.color, 0.45);
      }
    });
  }
  applyColors();

  /* ---------- hypercube edges ---------- */
  const edgeList = hypercubeEdges();
  const edgePos = new Float32Array(edgeList.length * 6);
  const edgeCol = new Float32Array(edgeList.length * 6);
  edgeList.forEach((e, k) => {
    const c = new THREE.Color(LINE_PALETTE[e.line]);
    for (let v = 0; v < 2; v++) {
      edgeCol[k * 6 + v * 3] = c.r;
      edgeCol[k * 6 + v * 3 + 1] = c.g;
      edgeCol[k * 6 + v * 3 + 2] = c.b;
    }
  });
  const edgeGeo = new THREE.BufferGeometry();
  edgeGeo.setAttribute("position", new THREE.BufferAttribute(edgePos, 3));
  edgeGeo.setAttribute("color", new THREE.BufferAttribute(edgeCol, 3));
  const edgeMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const edges = new THREE.LineSegments(edgeGeo, edgeMat);
  edges.frustumCulled = false;
  edges.visible = init.edges;
  scene.add(edges);

  function updateEdges() {
    if (!edges.visible) return;
    edgeList.forEach((e, k) => {
      const a = cur[e.a];
      const b = cur[e.b];
      edgePos[k * 6] = a.x;
      edgePos[k * 6 + 1] = a.y;
      edgePos[k * 6 + 2] = a.z;
      edgePos[k * 6 + 3] = b.x;
      edgePos[k * 6 + 4] = b.y;
      edgePos[k * 6 + 5] = b.z;
    });
    edgeGeo.attributes.position.needsUpdate = true;
  }

  /* ---------- sequence path ---------- */
  let pathIdx: number[][] | null = layoutPath(layout);
  const pathGeo = new THREE.BufferGeometry();
  const pathPos = new Float32Array(130 * 6);
  pathGeo.setAttribute("position", new THREE.BufferAttribute(pathPos, 3));
  const pathLine = new THREE.LineSegments(
    pathGeo,
    new THREE.LineBasicMaterial({ color: 0xf3c969, transparent: true, opacity: 0.5, depthWrite: false })
  );
  pathLine.frustumCulled = false;
  pathLine.visible = !!pathIdx;
  scene.add(pathLine);

  function updatePath() {
    if (!pathIdx) return;
    let k = 0;
    for (const poly of pathIdx) {
      for (let j = 0; j < poly.length - 1; j++) {
        const a = cur[poly[j]];
        const b = cur[poly[j + 1]];
        pathPos.set([a.x, a.y, a.z, b.x, b.y, b.z], k * 6);
        k++;
      }
    }
    pathGeo.setDrawRange(0, k * 2);
    pathGeo.attributes.position.needsUpdate = true;
  }

  /* ---------- relation arcs + halos ---------- */
  const arcPos = new Float32Array(MAX_ARCS * ARC_SEG * 2 * 3);
  const arcCol = new Float32Array(MAX_ARCS * ARC_SEG * 2 * 3);
  const arcGeo = new THREE.BufferGeometry();
  arcGeo.setAttribute("position", new THREE.BufferAttribute(arcPos, 3));
  arcGeo.setAttribute("color", new THREE.BufferAttribute(arcCol, 3));
  const arcLines = new THREE.LineSegments(
    arcGeo,
    new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    })
  );
  arcLines.frustumCulled = false;
  arcLines.renderOrder = 4;
  scene.add(arcLines);

  let arcs: { idx: number; color: THREE.Color }[] = [];
  const haloSel = makeHalo(0xf3c969, 3.6, 0.55);
  const haloHover = makeHalo(0xffffff, 2.6, 0.5);
  haloHover.visible = false;
  scene.add(haloSel, haloHover);
  const relHalos: THREE.Sprite[] = [];
  for (let i = 0; i < MAX_ARCS; i++) {
    const s = makeHalo(0xffffff, 2.5, 0.45);
    s.visible = false;
    relHalos.push(s);
    scene.add(s);
  }

  function applySelection() {
    const h = HEXAGRAMS[selIdx];
    const rel = relationsOf(h);
    const items = [
      { idx: rel.complement.n - 1, color: REL_COLORS.complement },
      { idx: rel.reverse.n - 1, color: REL_COLORS.reverse },
      { idx: rel.nuclear.n - 1, color: REL_COLORS.nuclear },
      ...rel.neighbors.map((x) => ({ idx: x.hex.n - 1, color: REL_COLORS.neighbor })),
    ];
    arcs = [];
    const seen = new Set<number>();
    for (const it of items) {
      if (it.idx === selIdx) continue;
      // a hexagram can be several relations at once – keep the first (most specific) colour
      if (seen.has(it.idx)) continue;
      seen.add(it.idx);
      arcs.push({ idx: it.idx, color: new THREE.Color(it.color) });
    }
    arcs = arcs.slice(0, MAX_ARCS);
    arcs.forEach((a, k) => {
      for (let s = 0; s < ARC_SEG * 2; s++) {
        const o = (k * ARC_SEG * 2 + s) * 3;
        arcCol[o] = a.color.r * 0.9;
        arcCol[o + 1] = a.color.g * 0.9;
        arcCol[o + 2] = a.color.b * 0.9;
      }
    });
    arcGeo.attributes.color.needsUpdate = true;
    arcGeo.setDrawRange(0, arcs.length * ARC_SEG * 2);
    relHalos.forEach((s, k) => {
      const a = arcs[k];
      s.visible = !!a;
      if (a) (s.material as THREE.SpriteMaterial).color.copy(a.color);
    });
    const related = new Set(arcs.map((a) => a.idx));
    for (let i = 0; i < 64; i++) {
      const isSel = i === selIdx;
      const isRel = related.has(i);
      hexes[i].opTarget = isSel || isRel ? 1 : 0.5;
      scaleTgt[i] = isSel ? 1.55 : isRel ? 1.22 : 1;
    }
  }
  applySelection();

  const P0 = new THREE.Vector3();
  const P2 = new THREE.Vector3();
  const C = new THREE.Vector3();
  const M = new THREE.Vector3();
  function updateArcs() {
    P0.copy(cur[selIdx]);
    arcs.forEach((a, k) => {
      P2.copy(cur[a.idx]);
      M.addVectors(P0, P2).multiplyScalar(0.5);
      const dist = P0.distanceTo(P2);
      C.copy(M);
      if (M.lengthSq() > 0.01) C.addScaledVector(M.clone().normalize(), dist * 0.28 + 0.5);
      else C.y += dist * 0.3 + 0.5;
      let prevX = P0.x;
      let prevY = P0.y;
      let prevZ = P0.z;
      for (let s = 1; s <= ARC_SEG; s++) {
        const t = s / ARC_SEG;
        const u = 1 - t;
        const x = u * u * P0.x + 2 * u * t * C.x + t * t * P2.x;
        const y = u * u * P0.y + 2 * u * t * C.y + t * t * P2.y;
        const z = u * u * P0.z + 2 * u * t * C.z + t * t * P2.z;
        const o = (k * ARC_SEG * 2 + (s - 1) * 2) * 3;
        arcPos[o] = prevX;
        arcPos[o + 1] = prevY;
        arcPos[o + 2] = prevZ;
        arcPos[o + 3] = x;
        arcPos[o + 4] = y;
        arcPos[o + 5] = z;
        prevX = x;
        prevY = y;
        prevZ = z;
      }
      relHalos[k].position.copy(cur[a.idx]);
    });
    arcGeo.attributes.position.needsUpdate = true;
  }

  /* ---------- camera tween ---------- */
  let camTween: { from: THREE.Vector3; to: THREE.Vector3; t: number } | null = null;
  function tweenCamera(id: LayoutId) {
    const to = new THREE.Vector3(...LAYOUT_CAM[id]);
    camTween = { from: camera.position.clone(), to, t: 0 };
  }

  /* ---------- picking ---------- */
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  function pick(ev: PointerEvent): number {
    const r = canvas.getBoundingClientRect();
    mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const res = ray.intersectObjects(hits, false);
    return res.length ? (res[0].object.userData.idx as number) : -1;
  }

  function showTip(idx: number, x: number, y: number) {
    if (idx < 0) {
      tip.style.display = "none";
      return;
    }
    const h = HEXAGRAMS[idx];
    tip.style.display = "block";
    tip.style.left = Math.min(x + 14, container.clientWidth - 190) + "px";
    tip.style.top = Math.max(4, y - 10) + "px";
    tip.innerHTML =
      lang === "zh"
        ? `<b style="font-size:15px">${h.n}. ${h.zh}</b> <span style="opacity:.6">${h.py}</span><br/><span style="opacity:.75">${h.en}</span>`
        : `<b style="font-size:14px">${h.n}. ${h.en}</b><br/><span style="opacity:.75">${h.zh} · ${h.py}</span>`;
  }

  let downX = 0;
  let downY = 0;
  let downT = 0;
  const onMove = (ev: PointerEvent) => {
    if (ev.buttons) {
      showTip(-1, 0, 0);
      return;
    }
    const idx = pick(ev);
    if (idx !== hoverIdx) {
      if (hoverIdx >= 0 && hoverIdx !== selIdx) scaleTgt[hoverIdx] = relScale(hoverIdx);
      hoverIdx = idx;
      if (idx >= 0 && idx !== selIdx) scaleTgt[idx] = Math.max(scaleTgt[idx], 1.3);
      canvas.style.cursor = idx >= 0 ? "pointer" : "grab";
    }
    const r = canvas.getBoundingClientRect();
    showTip(idx, ev.clientX - r.left, ev.clientY - r.top);
  };
  function relScale(i: number) {
    if (i === selIdx) return 1.55;
    return arcs.some((a) => a.idx === i) ? 1.22 : 1;
  }
  const onDown = (ev: PointerEvent) => {
    downX = ev.clientX;
    downY = ev.clientY;
    downT = performance.now();
  };
  const onUp = (ev: PointerEvent) => {
    const moved = Math.hypot(ev.clientX - downX, ev.clientY - downY);
    if (moved < 6 && performance.now() - downT < 500) {
      const idx = pick(ev);
      if (idx >= 0) cb.onSelect(idx + 1);
    }
  };
  const onEnter = () => {
    hoverPaused = true;
    controls.autoRotate = false;
  };
  const onLeave = () => {
    hoverPaused = false;
    controls.autoRotate = spin;
    hoverIdx = -1;
    showTip(-1, 0, 0);
    for (let i = 0; i < 64; i++) scaleTgt[i] = relScale(i);
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointerenter", onEnter);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.style.cursor = "grab";
  controls.autoRotate = spin;

  /* ---------- frame loop ---------- */
  const unsub = stage.onFrame((dt, t) => {
    const k = 1 - Math.exp(-dt * 3.2);
    const ks = 1 - Math.exp(-dt * 9);
    baseC += (baseT - baseC) * (1 - Math.exp(-dt * 4));
    for (let i = 0; i < 64; i++) {
      cur[i].lerp(tgt[i], k);
      scaleCur[i] += (scaleTgt[i] - scaleCur[i]) * ks;
      const g = hexes[i].group;
      g.position.copy(cur[i]);
      g.quaternion.copy(camera.quaternion);
      g.scale.setScalar(scaleCur[i] * baseC);
      hexes[i].update(dt);
    }
    updateEdges();
    updateArcs();
    updatePath();
    haloSel.position.copy(cur[selIdx]);
    const pulse = 1 + Math.sin(t * 3) * 0.08;
    haloSel.scale.setScalar(3.6 * pulse * (0.8 + scaleCur[selIdx] * 0.2));
    if (hoverIdx >= 0 && hoverIdx !== selIdx) {
      haloHover.visible = true;
      haloHover.position.copy(cur[hoverIdx]);
    } else haloHover.visible = false;
    if (camTween) {
      camTween.t = Math.min(1, camTween.t + dt / 1.3);
      const e = 1 - Math.pow(1 - camTween.t, 3);
      camera.position.lerpVectors(camTween.from, camTween.to, e);
      if (camTween.t >= 1) camTween = null;
    }
  });

  return {
    setLayout(id) {
      layout = id;
      baseT = layoutBase(id);
      const p = computeLayout(id);
      p.forEach((v, i) => tgt[i].set(v[0], v[1], v[2]));
      pathIdx = layoutPath(id);
      pathLine.visible = !!pathIdx;
      tweenCamera(id);
    },
    setColorMode(m) {
      colorMode = m;
      applyColors();
    },
    setEdges(b) {
      edges.visible = b;
    },
    setLabels(b) {
      showLabels = b;
      labels.forEach((l) => l && (l.visible = b));
    },
    setLang(l) {
      lang = l;
      buildLabels();
    },
    setSelected(n) {
      selIdx = n - 1;
      applySelection();
    },
    setSpin(b) {
      spin = b;
      if (!hoverPaused) controls.autoRotate = b;
    },
    resetView() {
      tweenCamera(layout);
    },
    dispose() {
      unsub();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerenter", onEnter);
      canvas.removeEventListener("pointerleave", onLeave);
      hexes.forEach((h) => h.dispose());
      hitGeo.dispose();
      hitMat.dispose();
      stage.dispose();
    },
  };
}
