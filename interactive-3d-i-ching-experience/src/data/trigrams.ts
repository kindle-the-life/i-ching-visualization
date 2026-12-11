import { Trigram, TrigramKey } from '../types/iching';

export const TRIGRAMS: Record<TrigramKey, Trigram> = {
  qian: {
    key: 'qian',
    fuXiValue: 7,
    lines: [1, 1, 1],
    symbol: '☰',
    name: { zh: '乾', en: 'Qian' },
    pinyin: 'Qián',
    nature: { zh: '天', en: 'Heaven' },
    attribute: { zh: '刚健 · 创生', en: 'Creative · Radiant Drive' },
    optics: {
      wavelengthNm: 590,
      colorHex: '#E8B866',
      emissiveHex: '#F7D286',
      waveMode: { zh: '全相干高能辐射波', en: 'Coherent High-Energy Radiation' },
      opticalRole: {
        zh: '连续全通光栅（三阳贯通），如同高相干激光源，无遮挡地向外辐射能量与秩序',
        en: 'Unobstructed coherent wavefront (three continuous beams), emitting sustained directional energy like a coherent radiant source'
      },
      freqMultiplier: 1.8,
      phaseOffset: 0
    },
    chemistry: {
      matterPhase: { zh: '高能辐射场 / 等离子态', en: 'Radiant Field / Plasma State' },
      thermodynamicRole: {
        zh: '高自由能驱动源，持续向系统注入做功能力与演化势能',
        en: 'High free-energy driver supplying continuous work potential to the system'
      }
    },
    astronomy: {
      celestialAnalogue: { zh: '天球恒星辐射与太阳峰值', en: 'Stellar Radiation & Solar Zenith' },
      directionSeason: { zh: '正阳 · 盛夏能量峰', en: 'Pure Yang · Solar Peak' }
    }
  },
  dui: {
    key: 'dui',
    fuXiValue: 6,
    lines: [1, 1, 0],
    symbol: '☱',
    name: { zh: '兑', en: 'Dui' },
    pinyin: 'Duì',
    nature: { zh: '泽', en: 'Lake' },
    attribute: { zh: '喜悦 · 交流', en: 'Joyous · Open Resonance' },
    optics: {
      wavelengthNm: 495,
      colorHex: '#7BC8C6',
      emissiveHex: '#9CE3E0',
      waveMode: { zh: '开放谐振腔镜面波', en: 'Open Resonant Cavity Wave' },
      opticalRole: {
        zh: '内实外敞（上爻开口），如同清澈湖面或光学谐振腔开口，善于镜面反射、汇聚与温和交换光波',
        en: 'Solid interior with an open top aperture—like a tranquil mirror lake or open optical cavity that reflects and exchanges wave energy'
      },
      freqMultiplier: 1.45,
      phaseOffset: Math.PI * 0.25
    },
    chemistry: {
      matterPhase: { zh: '开放液面 / 气液相界面', en: 'Open Liquid / Vapor-Liquid Interface' },
      thermodynamicRole: {
        zh: '界面交换活跃，促进溶质扩散与柔和的开放系统平衡',
        en: 'Active surface exchange promoting dissolution and gentle open-system equilibrium'
      }
    },
    astronomy: {
      celestialAnalogue: { zh: '秋分潮汐与月华映水', en: 'Autumn Equinox Tides & Lunar Reflection' },
      directionSeason: { zh: '仲秋 · 澄明收敛', en: 'Mid-Autumn · Lucid Gathering' }
    }
  },
  li: {
    key: 'li',
    fuXiValue: 5,
    lines: [1, 0, 1],
    symbol: '☲',
    name: { zh: '离', en: 'Li' },
    pinyin: 'Lí',
    nature: { zh: '火', en: 'Fire' },
    attribute: { zh: '光明 · 附丽', en: 'Clarity · Photonic Emission' },
    optics: {
      wavelengthNm: 625,
      colorHex: '#E57A54',
      emissiveHex: '#FF9870',
      waveMode: { zh: '自发辐射与光成像', en: 'Photonic Emission & Imaging' },
      opticalRole: {
        zh: '外实中虚（101双缝对称），恰似双峰夹一暗隙的光学干涉窗，令轮廓清晰成像、激发可见光谱',
        en: 'Hollow center flanked by bright boundaries (101)—a resonant optical aperture that resolves sharp contrast, luminescence, and vision'
      },
      freqMultiplier: 1.65,
      phaseOffset: Math.PI * 0.5
    },
    chemistry: {
      matterPhase: { zh: '发光燃烧 / 激发态跃迁', en: 'Exothermic Luminescence / Excited State' },
      thermodynamicRole: {
        zh: '高能电子回落释放光子，依赖燃料媒介（附丽）持续放热发光',
        en: 'Excited electronic transitions releasing photons; depends on coupling with a substrate to sustain radiance'
      }
    },
    astronomy: {
      celestialAnalogue: { zh: '正午日光与恒星光球层', en: 'Noon Sunlight & Stellar Photosphere' },
      directionSeason: { zh: '仲夏 · 光明极盛', en: 'Midsummer · Peak Illumination' }
    }
  },
  zhen: {
    key: 'zhen',
    fuXiValue: 4,
    lines: [1, 0, 0],
    symbol: '☳',
    name: { zh: '震', en: 'Zhen' },
    pinyin: 'Zhèn',
    nature: { zh: '雷', en: 'Thunder' },
    attribute: { zh: '动荡 · 激发', en: 'Arousing · Impulse Wave' },
    optics: {
      wavelengthNm: 545,
      colorHex: '#84C37E',
      emissiveHex: '#A2DF9B',
      waveMode: { zh: '宽带脉冲冲击波', en: 'Broadband Impulse Shockwave' },
      opticalRole: {
        zh: '一阳潜于二阴之下，如同瞬态光脉冲或激光调Q激发，打破沉寂、触发链式波动传播',
        en: 'A single Yang impulse rising beneath two Yin layers—like an ultrashort pulse trigger breaking stillness and launching a propagating wave'
      },
      freqMultiplier: 2.1,
      phaseOffset: Math.PI * 0.15
    },
    chemistry: {
      matterPhase: { zh: '瞬态激发 / 活化能跨越', en: 'Transient Activation / Spark Ignition' },
      thermodynamicRole: {
        zh: '提供初始活化能，推动亚稳态系统越过势垒启动反应',
        en: 'Supplies the activation spark that pushes a metastable system over its energy barrier'
      }
    },
    astronomy: {
      celestialAnalogue: { zh: '春分初雷与太阳耀斑初发', en: 'Vernal Awakening & Solar Flare Onset' },
      directionSeason: { zh: '仲春 · 生机萌动', en: 'Mid-Spring · First Impulse' }
    }
  },
  xun: {
    key: 'xun',
    fuXiValue: 3,
    lines: [0, 1, 1],
    symbol: '☴',
    name: { zh: '巽', en: 'Xun' },
    pinyin: 'Xùn',
    nature: { zh: '风', en: 'Wind' },
    attribute: { zh: '渗透 · 顺入', en: 'Gentle · Continuous Diffusion' },
    optics: {
      wavelengthNm: 515,
      colorHex: '#59B79C',
      emissiveHex: '#79D6BA',
      waveMode: { zh: '绕射与渐变折射波', en: 'Diffraction & Gradient Dispersion' },
      opticalRole: {
        zh: '一阴伏于二阳之下（下口微开），如同光波绕过障碍物的衍射渗透，柔韧而无孔不入地传播信息',
        en: 'Subtle base aperture beneath steady power—like optical diffraction bending seamlessly around obstacles to permeate every corner'
      },
      freqMultiplier: 1.3,
      phaseOffset: Math.PI * 0.75
    },
    chemistry: {
      matterPhase: { zh: '气态扩散 / 梯度流', en: 'Gaseous Diffusion / Gradient Flow' },
      thermodynamicRole: {
        zh: '顺应浓度与气压梯度渐进渗透，以低能耗实现全局分布重组',
        en: 'Follows concentration and pressure gradients to reorganize a system gently with minimal friction'
      }
    },
    astronomy: {
      celestialAnalogue: { zh: '太阳风与行星大气环流', en: 'Solar Wind & Planetary Circulation' },
      directionSeason: { zh: '春夏之交 · 熏风流布', en: 'Late Spring · Permeating Current' }
    }
  },
  kan: {
    key: 'kan',
    fuXiValue: 2,
    lines: [0, 1, 0],
    symbol: '☵',
    name: { zh: '坎', en: 'Kan' },
    pinyin: 'Kǎn',
    nature: { zh: '水', en: 'Water' },
    attribute: { zh: '险陷 · 流转', en: 'Abysmal · Waveguide Flow' },
    optics: {
      wavelengthNm: 455,
      colorHex: '#4E8FD6',
      emissiveHex: '#72B0F5',
      waveMode: { zh: '光纤全内反射导波', en: 'Waveguide & Refractive Channel' },
      opticalRole: {
        zh: '外虚中实（010核芯导光），恰似光纤纤芯被低折射包层环绕，将能量约束于核心并穿越曲折险阻',
        en: 'Dense core wrapped by dual Yin cladding (010)—precisely mirroring an optical fiber guiding coherent light through curved, turbulent channels'
      },
      freqMultiplier: 1.15,
      phaseOffset: Math.PI
    },
    chemistry: {
      matterPhase: { zh: '流动液态 / 溶剂媒介', en: 'Fluid Liquid / Universal Solvent' },
      thermodynamicRole: {
        zh: '高比热容缓冲介质，顺势向下蓄能并在湍流中保持核心守恒',
        en: 'High heat-capacity fluid medium that absorbs shock, follows gravity, and preserves core continuity'
      }
    },
    astronomy: {
      celestialAnalogue: { zh: '冬至寒潮、引潮力与深空暗流', en: 'Winter Solstice, Tidal Gravity & Deep Currents' },
      directionSeason: { zh: '仲冬 · 潜流蓄势', en: 'Midwinter · Deep Undercurrent' }
    }
  },
  gen: {
    key: 'gen',
    fuXiValue: 1,
    lines: [0, 0, 1],
    symbol: '☶',
    name: { zh: '艮', en: 'Gen' },
    pinyin: 'Gèn',
    nature: { zh: '山', en: 'Mountain' },
    attribute: { zh: '笃实 · 止定', en: 'Stillness · Reflective Boundary' },
    optics: {
      wavelengthNm: 430,
      colorHex: '#9282D9',
      emissiveHex: '#B2A5F2',
      waveMode: { zh: '驻波节点与全反射边界', en: 'Standing-Wave Node & Boundary Mirror' },
      opticalRole: {
        zh: '一阳覆于二阴之上，如同高反射光学端镜或驻波静止节点，界定边界、令行进波适时止定与回折',
        en: 'Solid cap resting on stillness—acting like a reflective end-mirror or standing-wave node that defines boundaries and halts excess drift'
      },
      freqMultiplier: 0.85,
      phaseOffset: Math.PI * 1.35
    },
    chemistry: {
      matterPhase: { zh: '晶格固态 / 稳定势阱', en: 'Crystalline Solid / Stable Potential Well' },
      thermodynamicRole: {
        zh: '处于低能量局部极小值，维持结构刚性、阻断无序扩散',
        en: 'Anchored in a deep potential well, maintaining crystalline order and halting chaotic diffusion'
      }
    },
    astronomy: {
      celestialAnalogue: { zh: '行星地壳岩层与轨道转折点', en: 'Planetary Lithosphere & Orbital Turning Point' },
      directionSeason: { zh: '冬春之交 · 止旧启新', en: 'Late Winter · Threshold of Renewal' }
    }
  },
  kun: {
    key: 'kun',
    fuXiValue: 0,
    lines: [0, 0, 0],
    symbol: '☷',
    name: { zh: '坤', en: 'Kun' },
    pinyin: 'Kūn',
    nature: { zh: '地', en: 'Earth' },
    attribute: { zh: '厚载 · 顺承', en: 'Receptive · Absorptive Field' },
    optics: {
      wavelengthNm: 475,
      colorHex: '#4FA9A4',
      emissiveHex: '#6EC8C3',
      waveMode: { zh: '广域接收场与暗腔基底', en: 'Wide-Aperture Receptive Medium' },
      opticalRole: {
        zh: '三阴并敞（全开放多孔介质），如同黑体吸收腔与精密感光底片，包容入射光波并将其转化为可承载的形态',
        en: 'Fully open receptive field (three split apertures)—like a blackbody cavity or sensitive optical sensor that receives radiation and gives it form'
      },
      freqMultiplier: 0.7,
      phaseOffset: Math.PI * 1.5
    },
    chemistry: {
      matterPhase: { zh: '包容基底 / 催化载体', en: 'Receptive Matrix / Catalytic Substrate' },
      thermodynamicRole: {
        zh: '低势能高容量的热库与反应基床，顺应外场催化万物成形',
        en: 'High-capacity thermal reservoir and catalytic substrate enabling structures to materialize safely'
      }
    },
    astronomy: {
      celestialAnalogue: { zh: '引力时空基底与行星轨道面', en: 'Gravitational Spacetime Metric & Orbital Plane' },
      directionSeason: { zh: '纯阴 · 蓄藏之谷', en: 'Pure Yin · Receptive Trough' }
    }
  }
};

/** Canonical Fu Xi ordering from Qian (7) down to Kun (0) */
export const TRIGRAM_ORDER_FUXI: TrigramKey[] = [
  'qian',
  'dui',
  'li',
  'zhen',
  'xun',
  'kan',
  'gen',
  'kun'
];

export function getTrigramByLines(b0: number, b1: number, b2: number): Trigram {
  const val = b0 * 4 + b1 * 2 + b2;
  const found = Object.values(TRIGRAMS).find((t) => t.fuXiValue === val);
  return found ?? TRIGRAMS.kun;
}
