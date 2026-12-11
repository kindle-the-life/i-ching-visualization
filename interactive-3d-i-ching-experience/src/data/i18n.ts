import { DepthLevel, Locale, RelationType, ScienceLens, TopologyMode } from '../types/iching';

export const UI_COPY = {
  brand: {
    title: { zh: '易象光学', en: 'I-Ching Optics' },
    subtitle: {
      zh: '六十四卦三维科学知识空间',
      en: '64 Hexagrams Spatial Knowledge Observatory'
    }
  },
  nav: {
    searchPlaceholder: {
      zh: '搜索卦名、拼音、序号或关键词…',
      en: 'Search hexagram, pinyin, #1–64, or keyword…'
    },
    sciencePrimer: { zh: '科学原理实验室', en: 'Science Primer Lab' },
    resetView: { zh: '返回全景', en: 'Panorama' },
    allHexagrams: { zh: '64卦索引', en: '64 Index' },
    close: { zh: '关闭', en: 'Close' }
  },
  depth: {
    label: { zh: '探索深度', en: 'Depth' },
    levels: {
      1: {
        short: { zh: 'L1 直观', en: 'L1 Intuitive' },
        desc: { zh: '零门槛直觉与核心意象', en: 'Zero-jargon intuition & core essence' }
      },
      2: {
        short: { zh: 'L2 科学', en: 'L2 Science' },
        desc: { zh: '波动光学、数学、化学与天文映射', en: 'Optics, math, chemistry & astronomy lenses' }
      },
      3: {
        short: { zh: 'L3 原典', en: 'L3 Classical' },
        desc: { zh: '原典辞象、六爻位阶与共振结构', en: 'Classical texts, 6-line roles & harmonic resonance' }
      }
    } as Record<DepthLevel, { short: { zh: string; en: string }; desc: { zh: string; en: string } }>
  },
  topologies: {
    armillary: {
      name: { zh: '先天圆方星环', en: 'Celestial Armillary' },
      short: { zh: '星环', en: 'Armillary' },
      desc: {
        zh: '伏羲先天六十四卦圆图三维化：360° 轨道映射太阳年周期，纵向高度映射阳爻能量，所有“错卦”严格 180° 贯穿球心相对。',
        en: '3D projection of the Fu Xi circular ring: 360° maps annual solar phase, elevation encodes Yang energy, and every Phase-Inversion (Cuo) pair faces diametrically 180° across the core.'
      }
    },
    matrix: {
      name: { zh: '8×8 光学干涉晶格', en: '8×8 Interference Matrix' },
      short: { zh: '干涉阵', en: '8×8 Matrix' },
      desc: {
        zh: '横向为下卦（内源波），纵向为上卦（外场波），8×8=64 节点揭示两列波如何叠加干涉；对角线八纯卦如谐振峰隆起。',
        en: 'X-axis = Lower Trigram (inner wave), Z-axis = Upper Trigram (outer field). Reveals 8×8 wave superposition with doubled pure hexagrams rising as harmonic peaks.'
      }
    },
    hypercube: {
      name: { zh: '六维超立方轨道 Q₆', en: '6D Hypercube Q₆' },
      short: { zh: '超立方', en: 'Hypercube' },
      desc: {
        zh: '按阳爻数（0–6）排列为 1-6-15-20-15-6-1 帕斯卡能级壳层；每条连线代表单爻翻转（汉明距离=1）的量子跃迁通道。',
        en: 'Seven Pascal-triangle energy shells (1-6-15-20-15-6-1) by Yang count; each edge marks a single-bit flip (Hamming distance = 1) quantum jump.'
      }
    },
    prism: {
      name: { zh: '光学光谱手性棱镜', en: 'Spectral Chiral Prism' },
      short: { zh: '光谱轴', en: 'Prism' },
      desc: {
        zh: '中央主轴陈列 8 个镜面对称不变卦，左右两侧对称分列 28 对“综卦”手性镜像对，直观呈现东方哲学中的对称破缺与守恒。',
        en: 'Central axis holds the 8 mirror-invariant palindromic hexagrams, flanked symmetrically by all 28 chiral Reflection (Zong) pairs across the optical plane.'
      }
    }
  } as Record<
    TopologyMode,
    { name: { zh: string; en: string }; short: { zh: string; en: string }; desc: { zh: string; en: string } }
  >,
  relations: {
    cuo: {
      name: { zh: '错卦 · 相位反转', en: 'Cuo · Phase Inversion' },
      short: { zh: '错 · 反相', en: 'Phase Inv' },
      formula: { zh: '全爻取反 (~x, π相移)', en: 'Bitwise NOT (~x, π shift)' },
      desc: {
        zh: '六爻阴阳全部互换，如同光波经历 180° 反相或色轮互补色，揭示同一系统的对立极性面。',
        en: 'Every Yin/Yang flips simultaneously—like a 180° optical phase inversion or complementary colors revealing the opposite pole.'
      },
      color: '#E06C59'
    },
    zong: {
      name: { zh: '综卦 · 空间镜像', en: 'Zong · Mirror Reflection' },
      short: { zh: '综 · 镜像', en: 'Mirror' },
      formula: { zh: '倒置翻转 (rev(x))', en: 'Spatial Reverse (rev)' },
      desc: {
        zh: '整卦上下 180° 倒置观察，如同平面镜成像或手性分子翻转，切换观测视角看同一局势。',
        en: 'Viewing the hexagram upside-down—like optical mirror reflection or chiral inversion, shifting observer perspective.'
      },
      color: '#9B8AFB'
    },
    hu: {
      name: { zh: '互卦 · 内部干涉核', en: 'Hu · Nuclear Core' },
      short: { zh: '互 · 核芯', en: 'Core' },
      formula: { zh: '抽取 2-3-4 与 3-4-5 爻', en: 'Inner lines 2-3-4 & 3-4-5' },
      desc: {
        zh: '剥离表层初爻与上爻，抽取内部交叠四爻重组为新卦，如同傅里叶分析提取隐含在复合波内的次级谐波趋势。',
        en: 'Extracting the overlapping inner lines (2-3-4 & 3-4-5) to reveal the latent harmonic tendency evolving inside the situation.'
      },
      color: '#4FA9A4'
    },
    zhi: {
      name: { zh: '之卦 · 单爻跃迁', en: 'Zhi · Single-Bit Jump' },
      short: { zh: '之 · 跃迁', en: '1-Bit Jump' },
      formula: { zh: '翻转任一爻 (汉明距离=1)', en: 'Flip 1 line (Hamming = 1)' },
      desc: {
        zh: '改变六爻中任意一爻的阴阳状态，如同电子能级跃迁或单比特开关切换，直达 6 个紧邻演化分支。',
        en: 'Flipping any single line transitions the system across a Hamming-1 edge to one of 6 adjacent evolutionary states.'
      },
      color: '#E8B866'
    },
    seq: {
      name: { zh: '文王序卦流', en: 'King Wen Flow' },
      short: { zh: '序 · 流脉', en: 'Sequence' },
      formula: { zh: '#1 乾 → #64 未济', en: '#1 Qian → #64 Wei Ji' },
      desc: {
        zh: '呈现传统文王六十四卦由创生（乾）至永续演化（未济）的叙事脉络轨迹。',
        en: 'Traces the classical narrative arc of the 64 hexagrams from pure initiation (#1) to open-ended renewal (#64).'
      },
      color: '#6E7F9C'
    }
  } as Record<
    RelationType,
    {
      name: { zh: string; en: string };
      short: { zh: string; en: string };
      formula: { zh: string; en: string };
      desc: { zh: string; en: string };
      color: string;
    }
  >,
  lenses: {
    optics: { zh: '光学与波动', en: 'Optics & Waves' },
    math: { zh: '数学与信息', en: 'Math & Info' },
    chemistry: { zh: '化学与热力学', en: 'Chem & Thermo' },
    astronomy: { zh: '天文与周期', en: 'Astronomy' }
  } as Record<ScienceLens, { zh: string; en: string }>,
  detail: {
    backToCosmos: { zh: '返回三维全景', en: 'Return to 3D Observatory' },
    upperField: { zh: '上卦 · 外场波', en: 'Upper · Outer Field' },
    lowerSource: { zh: '下卦 · 内源波', en: 'Lower · Inner Source' },
    coreEssence: { zh: '核心直觉', en: 'Core Intuition' },
    meaningTitle: { zh: '哲学与现实洞见', en: 'Philosophical & Systemic Insight' },
    waveLabTitle: { zh: '实时光学干涉与六爻调制实验台', en: 'Live Optical Interference & 6-Line Modulator' },
    waveLabHint: {
      zh: '点击右侧任意一爻翻转阴/阳，实时观察双缝干涉条纹与光谱变化',
      en: 'Click any line on the right to flip Yin↔Yang and watch live interference fringes shift'
    },
    mutatedBanner: { zh: '已调制为变卦（之卦）', en: 'Mutated Preview (Zhi Hexagram)' },
    jumpToMutated: { zh: '三维跃迁至此卦', en: 'Fly to This State in 3D' },
    resetLines: { zh: '复原原卦', en: 'Reset' },
    scienceBridge: { zh: '跨学科科学透视镜', en: 'Cross-Disciplinary Science Bridge' },
    relationsHub: { zh: '关系与演化转化网络', en: 'Relationships & Transformation Paths' },
    mirrorInvariant: {
      zh: '镜像不变（手性对称）：本卦上下倒置仍为自身，属 64 卦中稀有的 8 个回文对称态之一。',
      en: 'Mirror-Invariant (Palindromic): Flipping upside-down returns itself—one of only 8 achiral symmetric states among all 64.'
    },
    singleLineJumps: { zh: '六爻单比特跃迁（点击飞跃至相邻之卦）', en: 'Six Single-Line Quantum Jumps (Click to Fly)' },
    classicalSection: { zh: '古典辞象与六爻共振结构', en: 'Classical Canon & Six-Line Resonance' },
    judgmentLabel: { zh: '卦辞精义', en: 'Judgment Essence' },
    imageLabel: { zh: '大象传', en: 'Great Image' },
    resonanceTitle: { zh: '内外三对“相应”谐振检测', en: 'Inner–Outer Harmonic Resonance Pairs' },
    resonanceExplain: {
      zh: '在《易经》结构中，内卦（1,2,3）与外卦（4,5,6）对应位置若一阴一阳，如同异极相吸、相位互补，形成强共鸣（相应）。',
      en: 'When corresponding inner (1,2,3) and outer (4,5,6) lines hold opposite polarities (Yin↔Yang), they lock into attractive harmonic resonance.'
    },
    lineLabels: {
      zh: ['初爻 · 潜基', '二爻 · 内中', '三爻 · 转折', '四爻 · 近界', '五爻 · 外中', '上爻 · 极境'],
      en: ['Line 1 · Root', 'Line 2 · Inner Core', 'Line 3 · Threshold', 'Line 4 · Transition', 'Line 5 · Sovereign', 'Line 6 · Apex']
    },
    metrics: {
      binary: { zh: '六位二进制', en: '6-Bit Code' },
      fuXi: { zh: '伏羲序', en: 'Fu Xi #' },
      kingWen: { zh: '文王序', en: 'King Wen #' },
      yangYin: { zh: '阳 / 阴能级', en: 'Yang / Yin Ratio' },
      wavelength: { zh: '合成主波长', en: 'Spectral Peak' },
      coherence: { zh: '光学相干度', en: 'Optical Coherence' },
      spatialFreq: { zh: '阴阳交替频度', en: 'Spatial Frequency' },
      gradient: { zh: '上下势能梯度', en: 'Vertical Energy Gradient' },
      gradientConvective: { zh: '阳潜阴上 · 自发对流交融', en: 'Buoyant Base · Convective Mixing' },
      gradientStratified: { zh: '阳升阴沉 · 分层稳态/阻隔', en: 'Elevated Yang · Stratified Potential' },
      gradientBalanced: { zh: '上下均势 · 能量对称平衡', en: 'Symmetric · Even Energy Balance' }
    },
    prevNext: {
      prev: { zh: '上一序卦', en: 'Prev in Sequence' },
      next: { zh: '下一序卦', en: 'Next in Sequence' }
    }
  },
  welcome: {
    badge: { zh: '跨文化三维易学光学观测台', en: 'Cross-Cultural 3D Optics Observatory' },
    headline: {
      zh: '用波动、光与对称性，重新看见《易经》六十四卦',
      en: 'See the 64 Hexagrams Through Light, Waves & Symmetry'
    },
    body: {
      zh: '这里没有晦涩玄学门槛。每一卦都是一组 6 比特光学狭缝与动态波态：旋转三维星图、切换四种空间拓扑、点击任意光柱观测它的实时干涉光谱与演化路径。',
      en: 'Zero esoteric barrier. Every hexagram is a 6-bit optical aperture and living wave state: orbit the 3D constellation, morph across 4 mathematical topologies, and inspect live interference patterns.'
    },
    ctaLab: { zh: '60秒科学入门导览', en: '60s Science Primer' },
    ctaExplore: { zh: '直接探索三维空间', en: 'Enter 3D Space' },
    tipOrbit: { zh: '拖拽旋转 · 滚轮缩放 · 点击任一光柱深入单卦', en: 'Drag to orbit · Scroll to zoom · Click any prism to inspect' }
  },
  primer: {
    title: { zh: '科学原理导览实验室', en: 'First-Principles Science Lab' },
    subtitle: {
      zh: '从物理光学、二进制数学到东方哲学：建立跨文化零门槛的理解桥梁',
      en: 'Bridging Optics, Wave Physics, Information Theory & Eastern Philosophy'
    },
    tabs: [
      { id: 'waves', zh: '01 · 阴阳与波光干涉', en: '01 · Yin-Yang & Optics' },
      { id: 'trigrams', zh: '02 · 八卦与八种物理模态', en: '02 · 8 Physical Modes' },
      { id: 'builder', zh: '03 · 从 1 比特到 64 卦', en: '03 · 2⁶ State Builder' },
      { id: 'symmetry', zh: '04 · 四大对称转化法则', en: '04 · 4 Symmetry Laws' }
    ]
  }
} as const;

export function t(pair: { zh: string; en: string }, locale: Locale): string {
  return pair[locale];
}
