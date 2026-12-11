# 易经可视化实验集 / I Ching Visualization Experiments

> 由多个顶尖大模型（Claude / GPT / Gemini 等）在同一个命题下各自生成的《易经》三维可视化实现，保留原始目录结构以便横向对比。

Three independent takes on the same brief: an explorable, three-dimensional reading of the 64 hexagrams. Each folder is a self-contained Vite + React + TypeScript project with no backend or API key required.

## 三个版本 / The three variants

| 目录 | 主题 | 说明 |
|---|---|---|
| `interactive-3d-i-ching-experience/` | 易象光学 · 六十四卦三维科学知识空间 / I-Ching Optics Observatory | 以「光学/科学」视角组织六十四卦，三维星环阵列与干涉阵、光谱等科学意象 |
| `immersive-3d-i-ching-experience/` | 易境 YIJING · 在变化中，看见恒常 | 中英双语知识空间：球面 / 二进制 / 上下卦矩阵三种布局，支持关系叠加、拼音检索、书签 |
| `bilingual-3d-i-ching-visualization/` | 易经 · 六十四卦三维宇宙 / I Ching 3D Universe | 三维互动卦象宇宙，中英双语导览，点击爻线查看变卦 |

## 运行 / Run

每个子目录独立运行：

```bash
cd <variant>
npm install
npm run dev      # 本地开发
npm run build    # 产物在 dist/（不入库）
npm run preview  # 预览生产构建
```

`immersive-3d-i-ching-experience` 另带 Playwright 端到端测试：

```bash
cd immersive-3d-i-ching-experience
npx playwright test
```

## 约定 / Conventions

- 所有版本均为纯前端，无外部内容服务、无后端、无需账号；字体本地自带，语言与书签存在浏览器 localStorage。
- `test-artifacts/` 中是各版本的界面截图，用于横向对比外观与交互差异。
- 仓库只收录源码与截图；`node_modules/`、`dist/`、构建缓存一律不入库（见 `.gitignore`）。

## 许可 / License

各子项目由不同模型生成，未附带统一许可证；如需对外分发，请先确认各版本的第三方依赖许可（`package.json` 中可查）。
