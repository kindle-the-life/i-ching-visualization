import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { addStdLights, createStage, disposeSprite, makeHalo, makeStars, makeTextSprite } from "../lib/stage";
import { HexagramMesh } from "../lib/HexagramMesh";
import {
  HEXAGRAMS,
  LINE_NAMES_EN,
  LINE_NAMES_ZH,
  REL_COLORS,
  TRI_BY_BITS,
  YANG_COLOR,
  YIN_COLOR,
  complementBits,
  flipBit,
  hamming,
  hexByLines,
  hexByNum,
  nuclearBits,
  reverseBits,
} from "../lib/yijing";
import { useLang } from "../lib/lang";
import { Btn, Card, Glyph, Section } from "./ui";
import HexagramPanel from "./HexagramPanel";

type Op = "morph" | "rot" | "pop";

interface LabApi {
  show: (bits: string, op: Op) => void;
  setTarget: (bits: string) => void;
  setLang: () => void;
}

export default function TransformLab() {
  const { lang, tr } = useLang();
  const [cur, setCur] = useState("111000");
  const [target, setTarget] = useState("000111");
  const [moves, setMoves] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<LabApi | null>(null);
  const curRef = useRef(cur);
  curRef.current = cur;
  const langRef = useRef(lang);
  langRef.current = lang;
  const lineCb = useRef<(i: number) => void>(() => {});

  const apply = (next: string, op: Op, msg?: string) => {
    if (next === curRef.current && op === "morph") return;
    apiRef.current?.show(next, op);
    setCur(next);
    setMoves((m) => m + 1);
    setNote(msg ?? null);
  };
  lineCb.current = (i) => {
    const names = langRef.current === "zh" ? LINE_NAMES_ZH : LINE_NAMES_EN;
    apply(
      flipBit(curRef.current, i),
      "morph",
      langRef.current === "zh" ? `变${names[i]}爻：阴阳互换，沿超立方体走了一步。` : `Flipped line ${names[i]}: one step along an edge of the hypercube.`
    );
  };

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const stage = createStage(el, { camera: [0, 1.2, 15], fov: 40, minDistance: 8, maxDistance: 30, autoRotate: 0 });
    if (!stage) return;
    const { scene, camera, canvas, controls } = stage;
    addStdLights(scene);
    scene.add(makeStars(300, 70, 0.18));
    controls.maxPolarAngle = Math.PI * 0.8;
    controls.minPolarAngle = Math.PI * 0.2;

    const hex = new HexagramMesh({ n: 6, width: 4.2, thick: 0.56, gap: 0.3, depth: 0.55 });
    hex.setBits("111000", true);
    hex.setYinYangColors(YANG_COLOR, YIN_COLOR, 0.4);
    scene.add(hex.group);

    // line hit boxes
    const hits: THREE.Mesh[] = [];
    const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    for (let i = 0; i < 6; i++) {
      const h = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.8, 1), hitMat);
      h.position.y = hex.lineY(i);
      h.userData.line = i;
      hex.inner.add(h);
      hits.push(h);
    }

    // static line number sprites
    const numSprites: THREE.Sprite[] = [];
    for (let i = 0; i < 6; i++) {
      const sp = makeTextSprite(String(i + 1), { color: "#cfd3e8", height: 0.5, px: 52, bg: "rgba(255,255,255,0.08)" });
      sp.position.set(-2.9, hex.lineY(i), 0);
      scene.add(sp);
      numSprites.push(sp);
    }
    // difference markers
    const marks: THREE.Sprite[] = [];
    for (let i = 0; i < 6; i++) {
      const m = makeHalo(0xff5d73, 1.1, 0.9);
      m.position.set(2.85, hex.lineY(i), 0.2);
      m.visible = false;
      scene.add(m);
      marks.push(m);
    }
    // trigram side labels
    let sideLabels: THREE.Sprite[] = [];
    let shown = "111000";
    let targetBits = "000111";
    function buildSide() {
      sideLabels.forEach(disposeSprite);
      sideLabels = [];
      const z = langRef.current === "zh";
      const lo = TRI_BY_BITS[shown.slice(0, 3)];
      const up = TRI_BY_BITS[shown.slice(3)];
      const mk = (txt: string, y: number, color: string) => {
        const sp = makeTextSprite(txt, { color, height: 0.5, px: 52 });
        sp.position.set(4.9, y, 0);
        scene.add(sp);
        sideLabels.push(sp);
      };
      mk(z ? `上卦 ${up.symbol} ${up.zh}·${up.natureZh}` : `Upper ${up.symbol} ${up.en}`, hex.lineY(4), "#4fd1ff");
      mk(z ? `下卦 ${lo.symbol} ${lo.zh}·${lo.natureZh}` : `Lower ${lo.symbol} ${lo.en}`, hex.lineY(1), "#f3c969");
    }
    buildSide();

    const recolor = () => hex.setYinYangColors(YANG_COLOR, YIN_COLOR, 0.4);

    let anim: { type: Op; t: number; next: string; done: boolean } | null = null;
    function show(bits: string, op: Op) {
      if (op === "morph" && bits === shown) return;
      shown = bits;
      if (op === "morph") {
        hex.setBits(bits);
        recolor();
        buildSide();
      } else {
        if (anim) {
          hex.setBits(anim.next, true);
          hex.group.rotation.z = 0;
          hex.group.scale.setScalar(1);
        }
        anim = { type: op, t: 0, next: bits, done: false };
      }
    }

    const ray = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const pick = (ev: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mouse, camera);
      const res = ray.intersectObjects(hits, false);
      return res.length ? (res[0].object.userData.line as number) : -1;
    };
    let dx = 0;
    let dy = 0;
    const onDown = (e: PointerEvent) => {
      dx = e.clientX;
      dy = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (anim) return;
      if (Math.hypot(e.clientX - dx, e.clientY - dy) < 6) {
        const i = pick(e);
        if (i >= 0) lineCb.current(i);
      }
    };
    const onMove = (e: PointerEvent) => {
      canvas.style.cursor = !e.buttons && pick(e) >= 0 ? "pointer" : "grab";
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointermove", onMove);

    stage.onResize((w, h) => {
      const aspect = w / h;
      const dist = Math.max(14, 19 / aspect);
      camera.position.setLength(dist);
    });

    const unsub = stage.onFrame((dt, t) => {
      hex.update(dt);
      if (anim) {
        anim.t += dt / (anim.type === "rot" ? 0.9 : 0.8);
        const p = Math.min(1, anim.t);
        if (anim.type === "rot") {
          const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          hex.group.rotation.z = Math.PI * e;
        } else {
          hex.group.scale.setScalar(1 - 0.4 * Math.sin(Math.PI * p));
          if (p >= 0.5 && !anim.done) {
            anim.done = true;
            hex.setBits(anim.next);
            recolor();
            buildSide();
          }
        }
        if (p >= 1) {
          if (anim.type === "rot") {
            hex.setBits(anim.next, true);
            recolor();
            buildSide();
          }
          hex.group.rotation.z = 0;
          hex.group.scale.setScalar(1);
          anim = null;
        }
      }
      // difference markers pulse
      for (let i = 0; i < 6; i++) {
        const diff = shown[i] !== targetBits[i];
        marks[i].visible = diff && !anim;
        if (diff) marks[i].scale.setScalar(1.0 + 0.25 * Math.sin(t * 5 + i));
      }
    });

    apiRef.current = {
      show,
      setTarget: (b) => {
        targetBits = b;
      },
      setLang: buildSide,
    };

    return () => {
      unsub();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointermove", onMove);
      numSprites.forEach(disposeSprite);
      hex.dispose();
      hitMat.dispose();
      apiRef.current = null;
      stage.dispose();
    };
  }, []);

  useEffect(() => apiRef.current?.setTarget(target), [target]);
  useEffect(() => apiRef.current?.setLang(), [lang]);
  // keep the 3D model in sync if cur changed from outside (panel clicks)
  useEffect(() => apiRef.current?.show(cur, "morph"), [cur]);

  const h = hexByLines(cur);
  const tg = hexByLines(target);
  const dist = hamming(cur, target);
  const diffLines = [0, 1, 2, 3, 4, 5].filter((i) => cur[i] !== target[i]);
  const names = lang === "zh" ? LINE_NAMES_ZH : LINE_NAMES_EN;

  const ops: { key: string; color: string; zh: string; en: string; dz: string; de: string; run: () => void }[] = [
    {
      key: "c",
      color: REL_COLORS.complement,
      zh: "错 · 阴阳全换",
      en: "Complement",
      dz: "六条线全部阴阳互换，得到「相反」的处境，就像取镜像的底片。二进制里相当于「取反」。",
      de: "Swap yin and yang on every line to get the opposite situation, like a photographic negative. In binary it is NOT.",
      run: () => apply(complementBits(cur), "morph", tr("错卦：每一爻阴阳互换。", "Complement: every line swapped.")),
    },
    {
      key: "r",
      color: REL_COLORS.reverse,
      zh: "综 · 上下颠倒",
      en: "Reverse",
      dz: "把卦整个倒过来看：你眼中的上升，是对方眼中的下降。同一件事，换个立场。二进制里相当于「位序反转」。",
      de: "Turn the hexagram upside down: your rise is the other side's fall. The same event from the opposite standpoint. In binary: reverse the bit order.",
      run: () => apply(reverseBits(cur), "rot", tr("综卦：旋转 180°，换个立场看同一件事。", "Reverse: rotated 180°, the same event seen from the other side.")),
    },
    {
      key: "n",
      color: REL_COLORS.nuclear,
      zh: "互 · 内在过程",
      en: "Nuclear",
      dz: "去掉最外面的初爻和上爻，取中间的二、三、四、五爻重新组成新卦，揭示事物内部隐藏的发展。",
      de: "Drop the outermost lines and re-read lines 2–5 as a new hexagram: the hidden process inside the situation.",
      run: () => apply(nuclearBits(cur), "pop", tr("互卦：取二至五爻，看内部隐藏的过程。", "Nuclear: lines 2–5 re-read as a new hexagram, the hidden process inside.")),
    },
  ];

  return (
    <Section
      id="lab"
      eyebrow={tr("05 · 变化之道", "05 · THE WAY OF CHANGE")}
      title={tr("卦与卦如何互相转化？亲手试一试", "How do hexagrams turn into each other? Try it yourself")}
      desc={tr(
        "点击三维卦象里的任意一条线，让它「阴阳互换」，就会变成另一卦——这就是「变爻」。还可以试试「错」「综」「互」三种变换。你也可以选一个目标卦，看看需要改变哪几条线才能走到那里。",
        "Click any line in the 3D hexagram to flip yin and yang and you become another hexagram: this is the 'changing line'. Also try the three transformations: complement, reverse and nuclear. Pick a target hexagram and see which lines must change to get there."
      )}
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_440px]">
        <div className="space-y-4">
          <div className="relative h-[420px] overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(ellipse_at_center,#171a34_0%,#07080f_75%)] sm:h-[500px]">
            <div ref={mountRef} className="absolute inset-0" />
            <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-black/50 px-3 py-2 text-xs text-white/75 backdrop-blur">
              {tr("👆 点击任意一条爻，使它阴阳互换", "👆 Click any line to flip it between yin and yang")}
            </div>
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 rounded-xl bg-black/60 px-4 py-2.5 backdrop-blur">
              <div className="flex items-center gap-3">
                <Glyph bits={cur} w={30} glow />
                <div>
                  <div className="font-cn text-lg font-bold text-white">
                    {h.n}. {lang === "zh" ? h.zh : h.en}
                  </div>
                  <div className="text-[11px] text-white/50">{lang === "zh" ? h.en : h.zh}</div>
                </div>
              </div>
              <div className="text-right text-xs text-white/55">
                {note ?? tr("当前卦", "Current hexagram")}
                <div className="text-white/35">{tr(`已变换 ${moves} 次`, `${moves} moves`)}</div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {ops.map((o) => (
              <button
                key={o.key}
                onClick={o.run}
                className="rounded-full border px-4 py-2 text-sm font-semibold text-white transition hover:scale-[1.03]"
                style={{ borderColor: o.color + "99", background: o.color + "22" }}
              >
                {lang === "zh" ? o.zh : o.en}
              </button>
            ))}
            <Btn
              onClick={() => {
                const r = HEXAGRAMS[Math.floor(Math.random() * 64)];
                apply(r.lines, "morph", tr("随机跳到一卦。", "Jumped to a random hexagram."));
              }}
            >
              🎲 {tr("随机", "Random")}
            </Btn>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {ops.map((o) => (
              <div key={o.key} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="mb-1 flex items-center gap-2 font-cn text-base font-bold" style={{ color: o.color }}>
                  {lang === "zh" ? o.zh : o.en}
                </div>
                <p className="text-[13px] leading-relaxed text-white/65">{lang === "zh" ? o.dz : o.de}</p>
              </div>
            ))}
          </div>

          <Card className="p-5">
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <h3 className="font-cn text-xl font-bold text-white">{tr("🎯 挑战：走到目标卦", "🎯 Challenge: reach the target")}</h3>
              <select
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="rounded-lg border border-white/20 bg-[#10122a] px-3 py-1.5 text-sm text-white"
              >
                {HEXAGRAMS.map((x) => (
                  <option key={x.n} value={x.lines}>
                    {x.n}. {x.zh} · {x.en}
                  </option>
                ))}
              </select>
              <Btn
                onClick={() => {
                  const r = HEXAGRAMS[Math.floor(Math.random() * 64)];
                  setTarget(r.lines);
                }}
              >
                🎲
              </Btn>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-3">
                <Glyph bits={cur} w={34} />
                <span className="text-white/40">→</span>
                <Glyph bits={target} w={34} color="#ff7a8e" />
              </div>
              <div className="text-sm leading-relaxed text-white/75">
                {dist === 0 ? (
                  <b className="text-[#5eead4]">
                    🎉 {tr(`到达「${tg.zh}」！`, `You reached ${tg.en}!`)}
                  </b>
                ) : (
                  <>
                    {tr("距离", "Distance")}: <b className="text-white">{dist}</b> {tr("条爻不同（汉明距离）", "lines differ (Hamming distance)")}
                    <br />
                    <span className="text-[#ff7a8e]">
                      {tr("需要改变：", "Flip: ")}
                      {diffLines.map((i) => names[i]).join(lang === "zh" ? "、" : ", ")}
                      {lang === "zh" ? " 爻" : ""}
                    </span>
                    <span className="text-white/40"> {tr("（3D 里红色光点标出）", "(marked by red glows in 3D)")}</span>
                  </>
                )}
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-white/45">
              {tr(
                "两个卦之间最少要改变几条爻，就是它们在超立方体上的最短路径长度。泰 ↔ 否 距离为 6：所有爻都得翻转——所以它们是「完全相反」的两个卦。",
                "The minimum number of lines to change is the shortest path between two hexagrams on the hypercube. Peace ↔ Standstill is 6: every line flips, which is why they are exact opposites."
              )}
            </p>
          </Card>
        </div>

        <Card className="thin-scroll max-h-none overflow-y-auto p-5 lg:max-h-[1100px]">
          <HexagramPanel n={hexByLines(cur).n} onSelect={(n) => apply(hexByNum(n).lines, "morph")} compact />
        </Card>
      </div>
    </Section>
  );
}
