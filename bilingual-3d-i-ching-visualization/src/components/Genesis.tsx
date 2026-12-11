import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { addStdLights, createStage, disposeSprite, makeTextSprite, makeStars } from "../lib/stage";
import { HexagramMesh } from "../lib/HexagramMesh";
import { PAIR_NAMES, TRIGRAMS, TRI_BY_BITS, hexByLines, YANG_COLOR, YIN_COLOR } from "../lib/yijing";
import { useLang } from "../lib/lang";
import { Btn, Card, Glyph, Section } from "./ui";

const LEVELS = [
  {
    zh: "太极", en: "Taiji · the One", count: 1,
    dz: "宇宙最初的统一状态：还没有分出阴阳，像一个等待展开的「0 位信息」。",
    de: "The undivided beginning, before yin and yang separate: like a system with zero bits of information.",
    bits: "0 bit · 1 state",
  },
  {
    zh: "两仪", en: "Two Forms · Yin & Yang", count: 2,
    dz: "一分为二：阳（实线）与阴（断线）。这是最小的信息单位——1 个比特，2 种状态。",
    de: "The One splits in two: yang (solid) and yin (broken). The smallest unit of information: 1 bit, 2 states.",
    bits: "1 bit · 2 states",
  },
  {
    zh: "四象", en: "Four Images", count: 4,
    dz: "每一仪再各自分出阴阳，得到两条线的 4 种组合：太阳、少阴、少阳、太阴。像春夏秋冬，也像 2 比特的 4 种状态。",
    de: "Each form splits again, giving 4 two-line combinations: Greater Yang, Lesser Yin, Lesser Yang, Greater Yin. Like four seasons, or 2 bits = 4 states.",
    bits: "2 bits · 4 states",
  },
  {
    zh: "八卦", en: "Eight Trigrams", count: 8,
    dz: "再分一次，三条线有 8 种排法：乾兑离震巽坎艮坤，对应天泽火雷风水山地。3 比特 = 8 种状态。",
    de: "Split once more: three lines give 8 patterns, the trigrams: Heaven, Lake, Fire, Thunder, Wind, Water, Mountain, Earth. 3 bits = 8 states.",
    bits: "3 bits · 8 states",
  },
  {
    zh: "四线（十六象）", en: "Four lines · 16", count: 16,
    dz: "继续分化。从这里开始，古人的符号已经很难用名字逐个记住，但规则不变：每次多加一条线，状态数翻倍。",
    de: "Keep splitting. The patterns grow too numerous to name one by one, but the rule never changes: every new line doubles the number of states.",
    bits: "4 bits · 16 states",
  },
  {
    zh: "五线（三十二）", en: "Five lines · 32", count: 32,
    dz: "2⁵ = 32。注意：每个节点都是上一层节点「再加一条线」的结果，所以整棵树是一个完美的二叉树。",
    de: "2⁵ = 32. Every node is its parent plus one more line, so the whole structure is a perfect binary tree.",
    bits: "5 bits · 32 states",
  },
  {
    zh: "六十四卦", en: "Sixty-four Hexagrams", count: 64,
    dz: "2⁶ = 64。六条线，64 种组合，穷尽了所有可能。这就是《易经》的全部「状态空间」。",
    de: "2⁶ = 64. Six lines, 64 combinations, every possibility exhausted: the complete 'state space' of the I Ching.",
    bits: "6 bits · 64 states",
  },
];

interface Node {
  level: number;
  idx: number;
  bits: string;
  mesh: HexagramMesh | null;
  pos: THREE.Vector3;
  scale: number;
  scaleT: number;
  baseScale: number;
  label?: THREE.Sprite;
}

export default function Genesis() {
  const { lang, tr } = useLang();
  const [level, setLevel] = useState(3);
  const [playing, setPlaying] = useState(false);
  const mountRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<{ setLevel: (n: number) => void; setLang: (l: "zh" | "en") => void } | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const hoverCb = useRef(setHover);
  hoverCb.current = setHover;
  const langRef = useRef(lang);
  langRef.current = lang;

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const stage = createStage(el, { camera: [15, 4, 19], fov: 42, autoRotate: 0.7, minDistance: 8, maxDistance: 50 });
    if (!stage) return;
    const { scene, camera, controls, canvas } = stage;
    addStdLights(scene);
    scene.add(makeStars(400, 90, 0.2));
    controls.target.set(0, -0.3, 0);

    const LEVEL_Y = 2.35;
    const radius = [0, 1.9, 3.3, 4.9, 6.6, 8.5, 10.6];
    const nodes: Node[][] = [];
    const hits: THREE.Mesh[] = [];
    const hitGeo = new THREE.BoxGeometry(1, 1, 1);
    const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

    // taiji sphere at the root
    const root = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 32, 32),
      new THREE.MeshStandardMaterial({ color: 0xfff2c4, emissive: 0xf3c969, emissiveIntensity: 0.8, roughness: 0.3 })
    );
    root.position.set(0, 3 * LEVEL_Y, 0);
    scene.add(root);
    const rootGlow = new THREE.PointLight(0xf3c969, 40, 18);
    rootGlow.position.copy(root.position);
    scene.add(rootGlow);

    for (let l = 1; l <= 6; l++) {
      const row: Node[] = [];
      const cnt = 1 << l;
      for (let idx = 0; idx < cnt; idx++) {
        // path bits: first decision is the bottom line; 0 = yang, 1 = yin (Fuxi order → 乾 first)
        let bits = "";
        for (let k = l - 1; k >= 0; k--) bits += (idx >> k) & 1 ? "0" : "1";
        const a = ((idx + 0.5) / cnt) * Math.PI * 2;
        const r = radius[l];
        const pos = new THREE.Vector3(r * Math.sin(a), (3 - l) * LEVEL_Y, r * Math.cos(a));
        const s = [0, 1.2, 1.0, 0.95, 0.72, 0.62, 0.62][l];
        const mesh = new HexagramMesh({ n: l, width: 1, thick: 0.15, gap: 0.075, depth: 0.15 });
        mesh.setBits(bits, true);
        mesh.setYinYangColors(YANG_COLOR, YIN_COLOR, 0.4);
        mesh.group.position.copy(pos);
        mesh.group.scale.setScalar(0.001);
        mesh.group.visible = false;
        scene.add(mesh.group);
        const hit = new THREE.Mesh(hitGeo, hitMat);
        hit.scale.set(1.1, Math.max(0.5, mesh.height + 0.2), 0.6);
        hit.userData = { l, idx };
        mesh.group.add(hit);
        if (l === 6) hits.push(hit);
        row.push({ level: l, idx, bits, mesh, pos, scale: 0, scaleT: 0, baseScale: s, label: undefined });
      }
      nodes[l] = row;
    }

    // edges
    const edgeSegs: [THREE.Vector3, THREE.Vector3, number, number][] = [];
    for (let l = 1; l <= 6; l++) {
      nodes[l].forEach((nd) => {
        const parent = l === 1 ? root.position : nodes[l - 1][nd.idx >> 1].pos;
        edgeSegs.push([parent, nd.pos, l, nd.bits[l - 1] === "1" ? 1 : 0]);
      });
    }
    const ePos = new Float32Array(edgeSegs.length * 6);
    const eCol = new Float32Array(edgeSegs.length * 6);
    const cY = new THREE.Color(YANG_COLOR);
    const cI = new THREE.Color(YIN_COLOR);
    edgeSegs.forEach(([p, c, , yang], k) => {
      ePos.set([p.x, p.y, p.z, c.x, c.y, c.z], k * 6);
      const col = yang ? cY : cI;
      eCol.set([col.r, col.g, col.b, col.r, col.g, col.b], k * 6);
    });
    const eGeo = new THREE.BufferGeometry();
    eGeo.setAttribute("position", new THREE.BufferAttribute(ePos, 3));
    eGeo.setAttribute("color", new THREE.BufferAttribute(eCol, 3));
    const eLines = new THREE.LineSegments(
      eGeo,
      new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.4, depthWrite: false })
    );
    scene.add(eLines);

    // labels for levels 1-3
    function buildLabels() {
      const L = langRef.current;
      for (let l = 1; l <= 3; l++) {
        nodes[l].forEach((nd) => {
          if (nd.label) disposeSprite(nd.label);
          let text = "";
          if (l === 1) text = nd.bits === "1" ? (L === "zh" ? "阳" : "Yang") : L === "zh" ? "阴" : "Yin";
          if (l === 2) {
            const pn = PAIR_NAMES[(nd.bits[0] === "1" ? 2 : 0) + (nd.bits[1] === "1" ? 1 : 0)];
            text = L === "zh" ? pn.zh : pn.en;
          }
          if (l === 3) {
            const t = TRI_BY_BITS[nd.bits];
            text = L === "zh" ? `${t.zh} ${t.natureZh}` : t.en;
          }
          const sp = makeTextSprite(text, { color: "#ffffff", height: 0.5, px: 52, bg: "rgba(10,12,30,0.65)" });
          sp.position.set(0, -(nd.mesh!.height / 2 + 0.55), 0);
          nd.mesh!.group.add(sp);
          nd.label = sp;
        });
      }
    }
    buildLabels();

    let curLevel = 3;
    function setLvl(n: number) {
      curLevel = n;
      for (let l = 1; l <= 6; l++) {
        nodes[l].forEach((nd) => {
          nd.scaleT = l <= n ? nd.baseScale : 0;
        });
      }
      eGeo.setDrawRange(0, edgeSegs.filter((e) => e[2] <= n).length * 2);
    }
    setLvl(curLevel);

    const ray = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const onMove = (ev: PointerEvent) => {
      if (ev.buttons || curLevel < 6) {
        hoverCb.current(null);
        return;
      }
      const r = canvas.getBoundingClientRect();
      mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      const res = ray.intersectObjects(hits, false);
      if (res.length) {
        const { idx } = res[0].object.userData as { idx: number };
        hoverCb.current(nodes[6][idx].bits);
        canvas.style.cursor = "pointer";
      } else {
        hoverCb.current(null);
        canvas.style.cursor = "grab";
      }
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", () => hoverCb.current(null));

    const unsub = stage.onFrame((dt, t) => {
      const k = 1 - Math.exp(-dt * 6);
      root.scale.setScalar(1 + Math.sin(t * 2) * 0.06);
      for (let l = 1; l <= 6; l++) {
        for (const nd of nodes[l]) {
          nd.scale += (nd.scaleT - nd.scale) * k;
          const g = nd.mesh!.group;
          if (nd.scale < 0.01 && nd.scaleT === 0) {
            g.visible = false;
          } else {
            g.visible = true;
            g.scale.setScalar(Math.max(0.001, nd.scale));
            g.quaternion.copy(camera.quaternion);
          }
        }
      }
    });

    apiRef.current = {
      setLevel: setLvl,
      setLang: () => buildLabels(),
    };

    return () => {
      unsub();
      canvas.removeEventListener("pointermove", onMove);
      nodes.forEach((row) => row?.forEach((nd) => nd.mesh?.dispose()));
      hitGeo.dispose();
      hitMat.dispose();
      apiRef.current = null;
      stage.dispose();
    };
  }, []);

  useEffect(() => apiRef.current?.setLevel(level), [level]);
  useEffect(() => apiRef.current?.setLang(lang), [lang]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setLevel((l) => {
        if (l >= 6) {
          setPlaying(false);
          return 6;
        }
        return l + 1;
      });
    }, 1400);
    return () => clearInterval(id);
  }, [playing]);

  const info = LEVELS[level];
  const hoverHex = hover && hover.length === 6 ? hexByLines(hover) : null;

  return (
    <Section
      id="genesis"
      eyebrow={tr("02 · 生成之树", "02 · THE TREE OF BIRTH")}
      title={tr("一生二，二生四，四生八……六十四", "One makes two, two make four … up to sixty-four")}
      desc={tr(
        "《易传》说：「易有太极，是生两仪，两仪生四象，四象生八卦。」这就是一棵不断一分为二的树。拖动旋转它，用下面的按钮一层一层让它生长。",
        "The Great Commentary says: 'In change there is the Great Ultimate; it generates the two forms, which generate the four images, which generate the eight trigrams.' It is a tree that keeps splitting in two. Rotate it and grow it level by level."
      )}
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="relative h-[480px] overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(ellipse_at_50%_20%,#1a1c38_0%,#07080f_70%)] sm:h-[620px]">
          <div ref={mountRef} className="absolute inset-0" />
          <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-black/50 px-3 py-2 text-xs text-white/70 backdrop-blur">
            {tr("金色分支 = 阳（实线） · 蓝色分支 = 阴（断线）", "Gold branch = yang (solid) · Blue branch = yin (broken)")}
          </div>
          {hoverHex && (
            <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-3 rounded-xl border border-white/15 bg-black/75 px-4 py-2.5 backdrop-blur">
              <Glyph bits={hoverHex.lines} w={34} glow />
              <div>
                <div className="font-cn text-lg font-bold text-white">
                  {hoverHex.n}. {lang === "zh" ? hoverHex.zh : hoverHex.en}
                </div>
                <div className="text-xs text-white/55">{lang === "zh" ? hoverHex.en : hoverHex.zh}</div>
              </div>
            </div>
          )}
          {level === 6 && !hoverHex && (
            <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-black/50 px-3 py-2 text-xs text-white/70 backdrop-blur">
              {tr("把鼠标移到最外圈的任意一卦上查看名字", "Hover any outer hexagram to see its name")}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="mb-3 flex flex-wrap gap-2">
              {LEVELS.map((lv, i) => (
                <Btn key={i} active={level === i} onClick={() => { setPlaying(false); setLevel(i); }}>
                  {i === 0 ? tr("太极", "One") : `${lv.count}`}
                </Btn>
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={6}
              step={1}
              value={level}
              onChange={(e) => { setPlaying(false); setLevel(Number(e.target.value)); }}
              className="w-full"
            />
            <div className="mt-4 flex gap-2">
              <Btn active={playing} onClick={() => { if (!playing && level >= 6) setLevel(0); setPlaying((p) => !p); }}>
                {playing ? tr("⏸ 暂停", "⏸ Pause") : tr("▶ 自动生长", "▶ Auto-grow")}
              </Btn>
              <Btn onClick={() => { setPlaying(false); setLevel(0); }}>{tr("重置", "Reset")}</Btn>
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-xs font-semibold tracking-widest text-[#f3c969]">
              {tr(`第 ${level} 层`, `LEVEL ${level}`)} · {info.bits}
            </div>
            <h3 className="font-cn mt-1 text-3xl font-bold text-white">{lang === "zh" ? info.zh : info.en}</h3>
            <div className="mb-3 text-sm text-white/45">{lang === "zh" ? info.en : info.zh}</div>
            <p className="text-[15px] leading-relaxed text-white/75">{lang === "zh" ? info.dz : info.de}</p>
            {level === 3 && (
              <div className="mt-4 grid grid-cols-4 gap-2">
                {TRIGRAMS.map((t) => (
                  <div key={t.id} className="flex flex-col items-center gap-1 rounded-lg bg-black/30 py-2">
                    <Glyph bits={t.bits} w={24} color={t.color} />
                    <span className="font-cn text-xs text-white/80">{lang === "zh" ? t.zh : t.en}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-black/30 px-3 py-2 font-mono text-sm text-[#5eead4]">
              2<sup>{level}</sup> = {info.count}
            </div>
          </Card>
        </div>
      </div>
    </Section>
  );
}
