import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createStage, disposeSprite, makeHalo, makeStars, makeTextSprite } from "../../lib/stage";
import { HexagramMesh } from "../../lib/HexagramMesh";
import { SOVEREIGN, YANG_COLOR, YIN_COLOR, hexByNum } from "../../lib/yijing";
import { useLang } from "../../lib/lang";
import { Btn, Glyph } from "../ui";
import { cn } from "../../utils/cn";

const R = 7;
const TILT = (23.44 * Math.PI) / 180;
const LAT = (40 * Math.PI) / 180;

function daylight(t: number) {
  const day = (355 + t * 30.4375) % 365;
  const decl = -TILT * Math.cos((2 * Math.PI * (day + 10)) / 365);
  const x = -Math.tan(LAT) * Math.tan(decl);
  return (24 / Math.PI) * Math.acos(Math.max(-1, Math.min(1, x)));
}

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function dateLabel(t: number, zh: boolean) {
  const day = (355 + t * 30.4375) % 365;
  const d = new Date(2025, 0, Math.floor(day) + 1);
  return zh ? `${d.getMonth() + 1}月${d.getDate()}日` : `${MONTHS_EN[d.getMonth()]} ${d.getDate()}`;
}

function earthTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#2b5db8");
  grad.addColorStop(0.5, "#1c4aa0");
  grad.addColorStop(1, "#2b5db8");
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let k = 0; k < 14; k++) {
    const cx = rnd() * 512;
    const cy = 50 + rnd() * 150;
    g.fillStyle = rnd() > 0.35 ? "#3f9150" : "#b9a56b";
    for (let j = 0; j < 9; j++) {
      g.beginPath();
      g.ellipse(cx + (rnd() - 0.5) * 70, cy + (rnd() - 0.5) * 40, 10 + rnd() * 30, 6 + rnd() * 16, rnd() * 3, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.fillStyle = "#f2f6ff";
  g.fillRect(0, 0, 512, 16);
  g.fillRect(0, 240, 512, 16);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface SeasonApi {
  setT: (t: number) => void;
  setLang: () => void;
}

export default function SeasonsCard() {
  const { lang, tr } = useLang();
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const mountRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<SeasonApi | null>(null);
  const langRef = useRef(lang);
  langRef.current = lang;

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const stage = createStage(el, { camera: [0, 14, 21.5], fov: 48, minDistance: 10, maxDistance: 45 });
    if (!stage) return;
    const { scene, camera } = stage;
    scene.add(new THREE.AmbientLight(0x8890c0, 0.5));
    scene.add(makeStars(500, 90, 0.2));

    // sun
    const sun = new THREE.Mesh(new THREE.SphereGeometry(1.25, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffd36e }));
    scene.add(sun);
    const glow = makeHalo(0xffa94d, 8, 0.8);
    glow.position.set(0, 0, 0);
    scene.add(glow);
    scene.add(new THREE.PointLight(0xfff0d0, 260, 0, 2));

    // orbit
    const orbitPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      orbitPts.push(new THREE.Vector3(R * Math.cos(a), 0, -R * Math.sin(a)));
    }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(orbitPts), new THREE.LineBasicMaterial({ color: 0x5b6290, transparent: true, opacity: 0.7 })));

    // earth
    const earthPos = new THREE.Group();
    const tilt = new THREE.Group();
    tilt.rotation.z = -TILT;
    earthPos.add(tilt);
    const spin = new THREE.Group();
    tilt.add(spin);
    const tex = earthTexture();
    spin.add(new THREE.Mesh(new THREE.SphereGeometry(0.85, 48, 32), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })));
    const axisMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
    const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 3, 8), axisMat);
    tilt.add(axis);
    const north = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 12), new THREE.MeshBasicMaterial({ color: 0xff5d73 }));
    north.position.y = 1.55;
    tilt.add(north);
    const eq = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.012, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffe08a }));
    eq.rotation.x = Math.PI / 2;
    tilt.add(eq);
    scene.add(earthPos);

    // twelve hexagrams
    const hexes = SOVEREIGN.map((s, k) => {
      const h = hexByNum(s.n);
      const m = new HexagramMesh({ width: 1.2, thick: 0.15, gap: 0.08, depth: 0.15 });
      m.setBits(h.lines, true);
      m.setYinYangColors(YANG_COLOR, YIN_COLOR, 0.35);
      const a = (k / 12) * Math.PI * 2;
      const rr = R + 2.6;
      m.group.position.set(rr * Math.cos(a), 0, -rr * Math.sin(a));
      scene.add(m.group);
      return { m, label: null as THREE.Sprite | null, k };
    });
    function buildLabels() {
      const zh = langRef.current === "zh";
      hexes.forEach((x) => {
        if (x.label) disposeSprite(x.label);
        const s = SOVEREIGN[x.k];
        const h = hexByNum(s.n);
        const sp = makeTextSprite(zh ? `${h.zh} · ${s.monthZh}` : `${s.monthEn}`, { height: 0.42, px: 52, bg: "rgba(8,10,26,0.7)" });
        sp.position.set(0, -0.95, 0);
        x.m.group.add(sp);
        x.label = sp;
      });
    }
    buildLabels();

    // season labels inside the orbit
    const seasonLabels: THREE.Sprite[] = [];
    function buildSeason() {
      seasonLabels.forEach(disposeSprite);
      seasonLabels.length = 0;
      const zh = langRef.current === "zh";
      const defs: [string, number, string][] = [
        [zh ? "冬至 12/21" : "Winter solstice", 0, "#8fb4ff"],
        [zh ? "春分 3/21" : "Spring equinox", 90, "#9be564"],
        [zh ? "夏至 6/21" : "Summer solstice", 180, "#ff9a5a"],
        [zh ? "秋分 9/21" : "Autumn equinox", 270, "#ffd36e"],
      ];
      defs.forEach(([txt, deg, color]) => {
        const sp = makeTextSprite(txt, { color, height: 0.45, px: 52 });
        const a = (deg * Math.PI) / 180;
        const rr = R - 2.4;
        sp.position.set(rr * Math.cos(a), 0.1, -rr * Math.sin(a));
        scene.add(sp);
        seasonLabels.push(sp);
      });
    }
    buildSeason();

    let tT = 0;
    let tC = 0;
    let active = -1;
    const unsub = stage.onFrame((dt) => {
      let diff = ((((tT - tC) % 12) + 18) % 12) - 6;
      if (Math.abs(diff) < 0.0005) diff = 0;
      tC = (tC + diff * (1 - Math.exp(-dt * 6)) + 12) % 12;
      const th = (tC / 12) * Math.PI * 2;
      earthPos.position.set(R * Math.cos(th), 0, -R * Math.sin(th));
      spin.rotation.y += dt * 2.2;
      const idx = Math.round(tC) % 12;
      if (idx !== active) {
        active = idx;
        hexes.forEach((x) => {
          const on = x.k === idx;
          x.m.setYinYangColors(on ? 0xffe9a8 : YANG_COLOR, on ? 0x9fd4ff : YIN_COLOR, on ? 0.9 : 0.3);
          x.m.opTarget = on ? 1 : 0.5;
        });
      }
      hexes.forEach((x) => {
        const on = x.k === idx;
        x.m.group.quaternion.copy(camera.quaternion);
        const s = x.m.group.scale.x + ((on ? 1.55 : 1) - x.m.group.scale.x) * 0.15;
        x.m.group.scale.setScalar(s);
        x.m.update(dt);
      });
    });

    apiRef.current = {
      setT: (v) => {
        tT = ((v % 12) + 12) % 12;
      },
      setLang: () => {
        buildLabels();
        buildSeason();
      },
    };

    return () => {
      unsub();
      hexes.forEach((x) => x.m.dispose());
      tex.dispose();
      apiRef.current = null;
      stage.dispose();
    };
  }, []);

  useEffect(() => apiRef.current?.setT(t), [t]);
  useEffect(() => apiRef.current?.setLang(), [lang]);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setT((v) => (v + 0.04) % 12), 30);
    return () => clearInterval(id);
  }, [playing]);

  const idx = Math.round(t) % 12;
  const sov = SOVEREIGN[idx];
  const hex = hexByNum(sov.n);
  const hours = daylight(t);

  // daylight chart
  const pts: string[] = [];
  for (let i = 0; i <= 96; i++) {
    const tt = (i / 96) * 12;
    const x = 10 + (tt / 12) * 340;
    const y = 100 - ((daylight(tt) - 9) / 6.2) * 85;
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const cx = 10 + (t / 12) * 340;
  const cy = 100 - ((hours - 9) / 6.2) * 85;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div>
        <div className="relative h-[380px] overflow-hidden rounded-xl border border-white/10 bg-[radial-gradient(ellipse_at_center,#10132a_0%,#05060b_80%)] sm:h-[460px]">
          <div ref={mountRef} className="absolute inset-0" />
          <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-black/55 px-3 py-2 text-xs text-white/75 backdrop-blur">
            {tr("红色锥 = 地轴北端，始终指向同一方向（倾斜 23.4°）", "Red cone = north end of Earth's axis, always pointing the same way (tilted 23.4°)")}
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <Btn active={playing} onClick={() => setPlaying((p) => !p)}>
            {playing ? tr("⏸ 暂停", "⏸ Pause") : tr("▶ 一年", "▶ Play a year")}
          </Btn>
          <input
            type="range"
            min={0}
            max={11.99}
            step={0.01}
            value={t}
            onChange={(e) => {
              setPlaying(false);
              setT(Number(e.target.value));
            }}
            className="flex-1"
          />
          <span className="w-20 shrink-0 text-right text-sm text-white/70">{dateLabel(t, lang === "zh")}</span>
        </div>
        <div className="mt-3 grid grid-cols-6 gap-1.5 sm:grid-cols-12">
          {SOVEREIGN.map((s, k) => {
            const h = hexByNum(s.n);
            return (
              <button
                key={s.n}
                onClick={() => {
                  setPlaying(false);
                  setT(k);
                }}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-lg border py-1.5 transition",
                  k === idx ? "border-[#f3c969] bg-[#f3c969]/15" : "border-white/10 bg-white/[0.04] hover:bg-white/10"
                )}
                title={`${h.zh} ${h.en}`}
              >
                <Glyph bits={h.lines} w={22} color={k === idx ? "#ffe39a" : "#cfc9b6"} />
                <span className="text-[10px] text-white/55">{lang === "zh" ? s.monthZh : s.monthEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border border-white/10 bg-black/25 p-4">
          <div className="flex items-center gap-4">
            <Glyph bits={hex.lines} w={54} glow />
            <div>
              <div className="font-cn text-2xl font-bold text-white">
                {lang === "zh" ? `${hex.zh}卦` : hex.en}
              </div>
              <div className="text-xs text-white/50">
                {lang === "zh" ? `${sov.branch}月 · 约${sov.monthZh}` : `${hex.zh} · ${sov.monthEn}`} · {tr(`阳爻 ${hex.yang}/6`, `${hex.yang}/6 yang lines`)}
              </div>
            </div>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-white/70">{lang === "zh" ? hex.mz : hex.me}</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-black/25 p-4">
          <div className="mb-1 flex items-center justify-between text-xs text-white/50">
            <span>{tr("北纬 40° 的白昼长度", "Daylight at 40°N")}</span>
            <span className="text-[#ffd36e]">{hours.toFixed(1)} h</span>
          </div>
          <svg viewBox="0 0 360 110" className="w-full">
            <path d={pts.join(" ")} fill="none" stroke="#f3c969" strokeWidth="2" />
            {SOVEREIGN.map((_, k) => (
              <line key={k} x1={10 + (k / 12) * 340} x2={10 + (k / 12) * 340} y1={100} y2={104} stroke="#667" />
            ))}
            <line x1={cx} x2={cx} y1={8} y2={104} stroke="#fff" strokeOpacity="0.2" />
            <circle cx={cx} cy={cy} r="5" fill="#fff" stroke="#f3c969" strokeWidth="2" />
          </svg>
        </div>

        <p className="text-[14px] leading-relaxed text-white/75">
          {tr(
            "冬至那天，白天最短，黑暗到了极点，最下面悄悄出现一条阳爻（复卦）。之后每个月多长一条阳爻——临、泰、大壮、夬——直到六条全阳的乾卦。夏至之后，阴爻从底部重新长出来（姤、遁、否、观、剥），直到纯阴的坤。这十二个卦就像一年的「心电图」。",
            "At the winter solstice the days are shortest and darkness peaks. A single yang line quietly appears at the bottom (Fu). Each month one more yang line grows (Lin, Tai, Da Zhuang, Guai) until all six are yang (Qian). After the summer solstice yin grows up from below (Gou, Dun, Pi, Guan, Bo) until pure yin (Kun). These twelve hexagrams are the year's heartbeat."
          )}
        </p>
        <p className="text-xs leading-relaxed text-white/45">
          {tr(
            "科学事实：四季不是因为地球离太阳的远近（地球其实 1 月最近太阳），而是地轴倾斜 23.4°，使阳光照射的角度和白昼长度随公转而变化。",
            "Science fact: seasons are not caused by distance from the Sun (Earth is actually closest in early January) but by the 23.4° axial tilt, which changes the angle of sunlight and the day length as Earth orbits."
          )}
        </p>
      </div>
    </div>
  );
}
