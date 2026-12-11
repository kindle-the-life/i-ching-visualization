import { useEffect, useRef, useState } from "react";
import { Btn, Card, Glyph, SciNote, Section } from "./ui";
import HexagramPanel from "./HexagramPanel";
import { LINE_NAMES_EN, LINE_NAMES_ZH, hexByLines } from "../lib/yijing";
import { useLang } from "../lib/lang";
import { cn } from "../utils/cn";

const LINE_TYPES: Record<number, { zh: string; en: string; sym: string; yang: boolean; changing: boolean }> = {
  6: { zh: "老阴", en: "Old yin", sym: "✕", yang: false, changing: true },
  7: { zh: "少阳", en: "Young yang", sym: "", yang: true, changing: false },
  8: { zh: "少阴", en: "Young yin", sym: "", yang: false, changing: false },
  9: { zh: "老阳", en: "Old yang", sym: "○", yang: true, changing: true },
};
const PROB: Record<number, number> = { 6: 1, 7: 3, 8: 3, 9: 1 };

function Coin({ rot, hop }: { rot: number; hop: number }) {
  const { tr } = useLang();
  return (
    <div className={hop % 2 === 0 ? "hop" : "hop2"} style={hop === 0 ? { animation: "none" } : undefined}>
      <div className="coin-scene">
        <div className="coin" style={{ transform: `rotateX(${rot}deg)` }}>
          <div className="coin-face coin-yang">
            <span>
              阳
              <br />
              <span className="text-[11px]">{tr("字面 3", "Yang 3")}</span>
            </span>
          </div>
          <div className="coin-face coin-yin">
            <span>
              阴
              <br />
              <span className="text-[11px]">{tr("背面 2", "Yin 2")}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Cast() {
  const { lang, tr } = useLang();
  const [lines, setLines] = useState<number[]>([]);
  const [rots, setRots] = useState([0, 0, 0]);
  const [last, setLast] = useState<number[] | null>(null);
  const [hop, setHop] = useState(0);
  const [tossing, setTossing] = useState(false);
  const [auto, setAuto] = useState(false);
  const [view, setView] = useState<"primary" | "changed">("primary");
  const [picked, setPicked] = useState<number | null>(null);
  const linesRef = useRef<number[]>([]);
  const rotsRef = useRef([0, 0, 0]);
  const autoRef = useRef(false);
  const timers = useRef<number[]>([]);
  autoRef.current = auto;

  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), []);

  const toss = () => {
    if (linesRef.current.length >= 6) return;
    setTossing(true);
    const results = [0, 1, 2].map(() => Math.random() < 0.5); // true = yang side (3)
    const nr = rotsRef.current.map((r, i) => (Math.floor(r / 360) + 3 + i) * 360 + (results[i] ? 0 : 180));
    rotsRef.current = nr;
    setRots(nr);
    setHop((h) => h + 1);
    const sum = results.reduce((s, y) => s + (y ? 3 : 2), 0);
    timers.current.push(
      window.setTimeout(() => {
        const next = [...linesRef.current, sum];
        linesRef.current = next;
        setLines(next);
        setLast(results.map((y) => (y ? 3 : 2)));
        setTossing(false);
        if (autoRef.current && next.length < 6) {
          timers.current.push(window.setTimeout(toss, 450));
        } else if (next.length >= 6) {
          setAuto(false);
          setView("primary");
        }
      }, 1400)
    );
  };

  const reset = () => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
    linesRef.current = [];
    setLines([]);
    setLast(null);
    setTossing(false);
    setAuto(false);
    setPicked(null);
  };

  const done = lines.length >= 6;
  const primaryBits = lines.map((v) => (LINE_TYPES[v].yang ? "1" : "0")).join("");
  const changedBits = lines.map((v) => (LINE_TYPES[v].changing ? (LINE_TYPES[v].yang ? "0" : "1") : LINE_TYPES[v].yang ? "1" : "0")).join("");
  const hasChange = done && lines.some((v) => LINE_TYPES[v].changing);
  const primary = done ? hexByLines(primaryBits) : null;
  const changed = hasChange ? hexByLines(changedBits) : null;
  const shown = view === "changed" && changed ? changed : primary;
  const names = lang === "zh" ? LINE_NAMES_ZH : LINE_NAMES_EN;

  return (
    <Section
      id="cast"
      eyebrow={tr("07 · 起卦体验", "07 · TRY A CASTING")}
      title={tr("三枚硬币，六次投掷，一个卦", "Three coins, six tosses, one hexagram")}
      desc={tr(
        "古人用三枚铜钱起卦：每次投三枚，一面是阳（3），一面是阴（2），三枚相加得到 6、7、8、9，决定一条爻。投六次，从下往上叠出一个卦。全阴或全阳的爻（6 与 9）是「变爻」，会变成相反的爻，从而得到第二个卦——「变卦」。这里仅作学习与体验之用。",
        "The classic method uses three coins. One side is yang (3), the other yin (2); the sum of three coins is 6, 7, 8 or 9 and fixes one line. Six tosses build a hexagram from the bottom up. Lines 6 and 9 are 'changing lines' that flip into their opposite, giving a second hexagram: the 'changed' hexagram. This is for learning and fun only."
      )}
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="space-y-5">
          <Card className="p-6">
            <div className="flex min-h-[170px] items-end justify-center gap-6 rounded-xl border border-white/10 bg-[radial-gradient(ellipse_at_center,#1b1d3a_0%,#0a0b18_80%)] px-4 pb-6 pt-16">
              {rots.map((r, i) => (
                <Coin key={i} rot={r} hop={hop} />
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Btn active onClick={toss} disabled={tossing || done} className="!px-5 !py-2.5">
                🪙 {done ? tr("已完成", "Done") : tr(`投掷第 ${lines.length + 1} 次`, `Toss #${lines.length + 1}`)}
              </Btn>
              <Btn
                disabled={tossing || done}
                onClick={() => {
                  setAuto(true);
                  autoRef.current = true;
                  toss();
                }}
              >
                ⚡ {tr("一键起卦", "Auto-cast all")}
              </Btn>
              <Btn onClick={reset}>↺ {tr("重来", "Reset")}</Btn>
            </div>
            {last && (
              <div className="mt-3 text-sm text-white/65">
                {tr("上一次：", "Last toss: ")}
                {last.join(" + ")} = <b className="text-white">{last.reduce((a, b) => a + b, 0)}</b>
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">
              {tr("已得到的爻（自下而上）", "Lines so far (bottom to top)")}
            </div>
            <div className="flex flex-col-reverse gap-2">
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const v = lines[i];
                const ty = v ? LINE_TYPES[v] : null;
                return (
                  <div
                    key={i}
                    className={cn(
                      "flex items-center gap-3 rounded-lg border px-3 py-1.5 transition",
                      v ? "border-white/15 bg-white/[0.05]" : "border-dashed border-white/10 bg-transparent"
                    )}
                  >
                    <span className="w-10 text-xs text-white/45">{lang === "zh" ? `${names[i]}爻` : names[i]}</span>
                    <div className="w-28">
                      {ty ? (
                        <Glyph bits={ty.yang ? "1" : "0"} w={110} color={ty.changing ? "#ff7a8e" : "#f3c969"} />
                      ) : (
                        <div className="h-2 rounded bg-white/5" />
                      )}
                    </div>
                    <span className="text-sm text-white/80">
                      {ty && (
                        <>
                          <b>{v}</b> · {lang === "zh" ? ty.zh : ty.en} {ty.sym && <span className="text-[#ff7a8e]">{ty.sym}</span>}
                          {ty.changing && <span className="ml-1 text-xs text-[#ff7a8e]">{tr("变爻", "changing")}</span>}
                        </>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          <SciNote label={tr("概率小课堂", "A bit of probability")}>
            <div className="mb-3">
              {tr(
                "三枚硬币的和服从二项分布：变爻（6 或 9）出现的概率只有 1/8 + 1/8 = 1/4，所以多数爻是不变的。",
                "The sum of three coins follows a binomial distribution: a changing line (6 or 9) appears with probability only 1/8 + 1/8 = 1/4, so most lines stay fixed."
              )}
            </div>
            <div className="flex items-end gap-3">
              {[6, 7, 8, 9].map((v) => (
                <div key={v} className="flex flex-1 flex-col items-center gap-1">
                  <div className="text-[11px] text-white/60">{PROB[v]}/8</div>
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-[#5eead4]/50 to-[#5eead4]"
                    style={{ height: PROB[v] * 16, opacity: lines[lines.length - 1] === v ? 1 : 0.6 }}
                  />
                  <div className="text-xs text-white/70">
                    {v} · {lang === "zh" ? LINE_TYPES[v].zh : LINE_TYPES[v].en}
                  </div>
                </div>
              ))}
            </div>
          </SciNote>
        </div>

        <Card className="p-6">
          {!done || !primary || !shown ? (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center text-center text-white/50">
              <div className="mb-4 text-5xl opacity-60">☯</div>
              <p className="max-w-xs text-sm leading-relaxed">
                {tr("投满六次后，这里会显示你的「本卦」，如果有变爻，还会显示「变卦」。", "After six tosses your 'primary' hexagram appears here, plus the 'changed' hexagram if there are changing lines.")}
              </p>
              <div className="mt-4 text-xs text-white/35">{tr(`进度 ${lines.length} / 6`, `Progress ${lines.length} / 6`)}</div>
            </div>
          ) : (
            <div>
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    setView("primary");
                    setPicked(null);
                  }}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border px-4 py-2.5 transition",
                    view === "primary" ? "border-[#f3c969] bg-[#f3c969]/10" : "border-white/10 bg-white/5 hover:bg-white/10"
                  )}
                >
                  <Glyph bits={primary.lines} w={30} lineColor={(i) => (LINE_TYPES[lines[i]].changing ? "#ff7a8e" : undefined)} />
                  <div className="text-left">
                    <div className="text-[10px] uppercase tracking-wider text-white/50">{tr("本卦 · 现状", "Primary · now")}</div>
                    <div className="font-cn text-lg font-bold text-white">{lang === "zh" ? primary.zh : primary.en}</div>
                  </div>
                </button>
                {changed ? (
                  <>
                    <span className="text-2xl text-white/40">→</span>
                    <button
                      onClick={() => {
                        setView("changed");
                        setPicked(null);
                      }}
                      className={cn(
                        "flex items-center gap-3 rounded-xl border px-4 py-2.5 transition",
                        view === "changed" ? "border-[#4fd1ff] bg-[#4fd1ff]/10" : "border-white/10 bg-white/5 hover:bg-white/10"
                      )}
                    >
                      <Glyph bits={changed.lines} w={30} color="#4fd1ff" />
                      <div className="text-left">
                        <div className="text-[10px] uppercase tracking-wider text-white/50">{tr("变卦 · 趋势", "Changed · trend")}</div>
                        <div className="font-cn text-lg font-bold text-white">{lang === "zh" ? changed.zh : changed.en}</div>
                      </div>
                    </button>
                  </>
                ) : (
                  <span className="text-sm text-white/50">{tr("没有变爻：情势稳定，只看本卦。", "No changing lines: the situation is stable, read only the primary hexagram.")}</span>
                )}
              </div>
              <HexagramPanel
                key={shown.n + view}
                n={picked ?? shown.n}
                onSelect={(n) => setPicked(n)}
                compact
              />
            </div>
          )}
        </Card>
      </div>
    </Section>
  );
}
