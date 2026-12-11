import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { addStdLights, createStage, disposeSprite, makeHalo, makeStars, makeTextSprite } from "../lib/stage";
import { HexagramMesh } from "../lib/HexagramMesh";
import { LIGHT_NAMES, TRIGRAMS, TRI_BY_BITS, flipBit, triLightCss } from "../lib/yijing";
import { useLang } from "../lib/lang";
import { Btn, Card, Glyph, SciNote, Section } from "./ui";

interface CubeApi {
  setSel: (bits: string) => void;
  setLight: (b: boolean) => void;
  setLang: () => void;
}

export default function TrigramCube() {
  const { lang, tr } = useLang();
  const [sel, setSel] = useState("111");
  const [light, setLight] = useState(true);
  const mountRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<CubeApi | null>(null);
  const selCb = useRef(setSel);
  selCb.current = setSel;
  const langRef = useRef(lang);
  langRef.current = lang;

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const stage = createStage(el, { camera: [8.5, 5.5, 10.5], fov: 42, autoRotate: 0.8, minDistance: 7, maxDistance: 30 });
    if (!stage) return;
    const { scene, camera, canvas, controls } = stage;
    addStdLights(scene);
    scene.add(makeStars(400, 80, 0.2));

    const S = 2.5;
    const toPos = (bits: string) =>
      new THREE.Vector3(bits[0] === "1" ? S : -S, bits[1] === "1" ? S : -S, bits[2] === "1" ? S : -S);

    const verts = TRIGRAMS.map((t) => {
      const pivot = new THREE.Group();
      const base = toPos(t.bits);
      pivot.position.copy(base);
      scene.add(pivot);
      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 24, 24),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.6, roughness: 0.3 })
      );
      pivot.add(lamp);
      const glyph = new HexagramMesh({ n: 3, width: 1.1, thick: 0.2, gap: 0.1, depth: 0.18 });
      glyph.setBits(t.bits, true);
      glyph.setAllColor(t.color, 0.5);
      glyph.group.position.set(0, 1.05, 0);
      pivot.add(glyph.group);
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 2.6, 0.8),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.set(0, 0.45, 0);
      hit.userData.bits = t.bits;
      pivot.add(hit);
      return { t, pivot, lamp, glyph, hit, label: null as THREE.Sprite | null, base };
    });

    function buildLabels() {
      verts.forEach((v) => {
        if (v.label) disposeSprite(v.label);
        const txt = langRef.current === "zh" ? `${v.t.zh} · ${v.t.natureZh}` : `${v.t.en}`;
        const sp = makeTextSprite(txt, { color: "#fff", height: 0.42, px: 52, bg: "rgba(8,10,26,0.7)" });
        sp.position.set(0, -0.8, 0);
        v.pivot.add(sp);
        v.label = sp;
      });
    }
    buildLabels();

    // edges
    const edgePairs: [number, number][] = [];
    verts.forEach((a, i) =>
      verts.forEach((b, j) => {
        if (j <= i) return;
        let d = 0;
        for (let k = 0; k < 3; k++) if (a.t.bits[k] !== b.t.bits[k]) d++;
        if (d === 1) edgePairs.push([i, j]);
      })
    );
    const ePos = new Float32Array(edgePairs.length * 6);
    const eCol = new Float32Array(edgePairs.length * 6);
    edgePairs.forEach(([i, j], k) => {
      const a = verts[i].base;
      const b = verts[j].base;
      ePos.set([a.x, a.y, a.z, b.x, b.y, b.z], k * 6);
    });
    const eGeo = new THREE.BufferGeometry();
    eGeo.setAttribute("position", new THREE.BufferAttribute(ePos, 3));
    eGeo.setAttribute("color", new THREE.BufferAttribute(eCol, 3));
    const edges = new THREE.LineSegments(
      eGeo,
      new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false })
    );
    scene.add(edges);

    const vertexColor = (bits: string, lightMode: boolean) =>
      lightMode ? new THREE.Color(bits[0] === "1" ? 1 : 0, bits[1] === "1" ? 1 : 0, bits[2] === "1" ? 1 : 0) : new THREE.Color(TRI_BY_BITS[bits].color);

    let lightMode = true;
    function recolor() {
      verts.forEach((v) => {
        const c = vertexColor(v.t.bits, lightMode);
        const m = v.lamp.material as THREE.MeshStandardMaterial;
        if (lightMode && v.t.bits === "000") {
          m.color.set(0x15161c);
          m.emissive.set(0x050508);
          m.emissiveIntensity = 1;
        } else {
          m.color.copy(c);
          m.emissive.copy(c);
          m.emissiveIntensity = lightMode ? 0.9 : 0.5;
        }
      });
      edgePairs.forEach(([i, j], k) => {
        const a = lightMode ? vertexColor(verts[i].t.bits, true) : new THREE.Color(0x8a90b8);
        const b = lightMode ? vertexColor(verts[j].t.bits, true) : new THREE.Color(0x8a90b8);
        const boost = (c: THREE.Color) => (lightMode ? c.clone().multiplyScalar(0.9).addScalar(0.08) : c);
        const ca = boost(a);
        const cb = boost(b);
        eCol.set([ca.r, ca.g, ca.b, cb.r, cb.g, cb.b], k * 6);
      });
      eGeo.attributes.color.needsUpdate = true;
    }
    recolor();

    const halo = makeHalo(0xf3c969, 3.4, 0.7);
    scene.add(halo);
    let selBits = "111";
    // axis hints
    const axis = (text: string, pos: THREE.Vector3, color: string) => {
      const sp = makeTextSprite(text, { color, height: 0.38, px: 48 });
      sp.position.copy(pos);
      scene.add(sp);
      return sp;
    };
    const axisSprites: THREE.Sprite[] = [];
    function buildAxes() {
      axisSprites.forEach((s) => disposeSprite(s));
      axisSprites.length = 0;
      const z = langRef.current === "zh";
      axisSprites.push(
        axis(z ? "初爻 → 红 R" : "line 1 → R", new THREE.Vector3(0, -S - 1.4, S + 0.2), "#ff7b7b"),
        axis(z ? "二爻 → 绿 G" : "line 2 → G", new THREE.Vector3(-S - 2.4, 0, S + 0.2), "#7bff9a"),
        axis(z ? "三爻 → 蓝 B" : "line 3 → B", new THREE.Vector3(S + 0.2, -S - 1.4, 0), "#7bb2ff")
      );
    }
    buildAxes();

    // picking
    const ray = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const hits = verts.map((v) => v.hit);
    const pick = (ev: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      const res = ray.intersectObjects(hits, false);
      return res.length ? (res[0].object.userData.bits as string) : null;
    };
    let dx = 0;
    let dy = 0;
    const onDown = (e: PointerEvent) => {
      dx = e.clientX;
      dy = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - dx, e.clientY - dy) < 6) {
        const b = pick(e);
        if (b) selCb.current(b);
      }
    };
    const onMove = (e: PointerEvent) => {
      canvas.style.cursor = !e.buttons && pick(e) ? "pointer" : "grab";
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointermove", onMove);

    const unsub = stage.onFrame((_dt, t) => {
      verts.forEach((v) => {
        v.pivot.quaternion.copy(camera.quaternion);
        const isSel = v.t.bits === selBits;
        const target = isSel ? 1.35 : 1;
        v.pivot.scale.x += (target - v.pivot.scale.x) * 0.15;
        v.pivot.scale.setScalar(v.pivot.scale.x);
        v.glyph.update(0.016);
      });
      // billboard the pivot but keep world position: pivot.position is already the vertex
      const sv = verts.find((v) => v.t.bits === selBits)!;
      halo.position.copy(sv.base);
      halo.scale.setScalar(3.4 + Math.sin(t * 3) * 0.2);
    });
    controls.autoRotate = true;
    const stopSpin = () => (controls.autoRotate = false);
    canvas.addEventListener("pointerdown", stopSpin);

    apiRef.current = {
      setSel: (b) => {
        selBits = b;
      },
      setLight: (b) => {
        lightMode = b;
        recolor();
      },
      setLang: () => {
        buildLabels();
        buildAxes();
      },
    };

    return () => {
      unsub();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", stopSpin);
      verts.forEach((v) => v.glyph.dispose());
      apiRef.current = null;
      stage.dispose();
    };
  }, []);

  useEffect(() => apiRef.current?.setSel(sel), [sel]);
  useEffect(() => apiRef.current?.setLight(light), [light]);
  useEffect(() => apiRef.current?.setLang(), [lang]);

  const t = TRI_BY_BITS[sel];
  const ln = LIGHT_NAMES[sel];
  const chan = ["R", "G", "B"];
  const lineName = [tr("初爻", "Line 1 (bottom)"), tr("二爻", "Line 2 (middle)"), tr("三爻", "Line 3 (top)")];
  const chanName = [tr("红", "red"), tr("绿", "green"), tr("蓝", "blue")];

  return (
    <Section
      id="trigrams"
      eyebrow={tr("03 · 八卦立方体", "03 · THE TRIGRAM CUBE")}
      title={tr("八个卦，就是立方体的八个角", "The 8 trigrams are the 8 corners of a cube")}
      desc={tr(
        "每条线是一个「开关」：阳 = 开，阴 = 关。三个开关有 8 种状态，恰好是立方体的 8 个顶点；沿着一条棱走，就是只改变一条线。点击顶点，或点击右边的线，来改变它们。",
        "Each line is a switch: yang = on, yin = off. Three switches have 8 states, exactly the 8 corners of a cube; walking along an edge changes exactly one line. Click a corner, or click the lines on the right."
      )}
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="relative h-[460px] overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(ellipse_at_center,#14162b_0%,#07080f_75%)] sm:h-[560px]">
          <div ref={mountRef} className="absolute inset-0" />
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            <Btn active={light} onClick={() => setLight(true)}>
              {tr("💡 光色模式", "💡 Light mode")}
            </Btn>
            <Btn active={!light} onClick={() => setLight(false)}>
              {tr("自然意象着色", "Nature colours")}
            </Btn>
          </div>
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 rounded-lg bg-black/50 px-3 py-2 text-[11px] text-white/65 backdrop-blur">
            {light
              ? tr(
                  "光色模式：初爻控制红光、二爻控制绿光、三爻控制蓝光——八个卦恰好是光的三原色混合出的 8 种颜色（RGB 色立方体的 8 个角）。",
                  "Light mode: line 1 switches red, line 2 green, line 3 blue. The eight trigrams are exactly the 8 colours made by mixing the three primary lights: the corners of the RGB colour cube."
                )
              : tr("着色对应各卦的自然意象。", "Colours reflect each trigram's natural image.")}
          </div>
        </div>

        <Card className="space-y-5 p-5">
          <div className="flex items-start gap-4">
            <div className="rounded-xl border border-white/10 bg-black/30 p-4">
              <Glyph
                bits={sel}
                w={84}
                glow
                color="#f3c969"
                lineColor={(i) => (light ? (sel[i] === "1" ? ["#ff6b6b", "#5df08a", "#6b9bff"][i] : "#3b3f55") : undefined)}
                onLine={(i) => setSel(flipBit(sel, i))}
              />
              <div className="mt-2 text-center text-[10px] text-white/40">{tr("点击线条切换", "click a line")}</div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-3xl leading-none" style={{ color: t.color }}>
                {t.symbol}
              </div>
              <h3 className="font-cn mt-1 text-3xl font-extrabold text-white">
                {lang === "zh" ? `${t.zh} · ${t.natureZh}` : `${t.en} · ${t.zh}`}
              </h3>
              <div className="text-sm text-white/55">
                {t.py} · {lang === "zh" ? t.en : t.natureZh}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-white/75">
                  {tr("特性", "Trait")}: {lang === "zh" ? t.attrZh : t.attrEn}
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-white/75">
                  {tr("家庭象征", "Family")}: {lang === "zh" ? t.famZh : t.famEn}
                </span>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5eead4]">
              {tr("物理类比", "Physics analogy")}
            </div>
            <p className="text-[15px] leading-relaxed text-white/80">{lang === "zh" ? t.physZh : t.physEn}</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5eead4]">
              {tr("光学视角：三盏灯", "Optics: three lamps")}
            </div>
            <div className="flex items-center gap-4">
              <div
                className="h-16 w-16 shrink-0 rounded-xl border border-white/20"
                style={{ background: triLightCss(sel), boxShadow: `0 0 28px ${triLightCss(sel)}` }}
              />
              <div className="space-y-0.5 text-sm text-white/75">
                {[0, 1, 2].map((i) => (
                  <div key={i}>
                    {lineName[i]} ({chanName[i]} {chan[i]}):{" "}
                    <b className={sel[i] === "1" ? "text-white" : "text-white/40"}>
                      {sel[i] === "1" ? tr("阳 · 亮", "yang · on") : tr("阴 · 灭", "yin · off")}
                    </b>
                  </div>
                ))}
                <div className="pt-1 text-white">
                  → {lang === "zh" ? ln.zh : ln.en}
                </div>
              </div>
            </div>
          </div>

          <SciNote label={tr("为什么重要", "Why it matters")}>
            {tr(
              "三个开关有 2³ = 8 种状态。把它们当成红、绿、蓝三盏灯，就是电脑屏幕的发光原理：全亮是白光（乾），全灭是黑暗（坤）。",
              "Three switches have 2³ = 8 states. Treat them as red, green and blue lamps and you have the principle of a screen: all on is white light (Heaven), all off is darkness (Earth)."
            )}
          </SciNote>
        </Card>
      </div>
    </Section>
  );
}
