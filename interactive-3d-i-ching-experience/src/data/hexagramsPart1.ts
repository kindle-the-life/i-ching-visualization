import { HexagramRaw } from '../types/iching';

export const HEXAGRAMS_PART_1: HexagramRaw[] = [
  {
    id: 1,
    unicode: '䷀',
    name: { zh: '乾', en: 'Qian · The Creative' },
    pinyin: 'Qián',
    subtitle: { zh: '纯阳辐射 · 创生之源', en: 'Coherent Radiance · Pure Initiative' },
    upper: 'qian',
    lower: 'qian',
    essence: {
      zh: '六阳贯通如高相干激光源，代表纯粹的创造势能、秩序建立与持续向上的驱动力。',
      en: 'Six unbroken Yang beams like a coherent laser source—pure creative potential, clarity of drive, and self-sustaining momentum.'
    },
    meaning: {
      zh: '乾象征万物运转背后的原初动力：不靠蛮力爆发，而是在正确时机中“潜、见、跃、飞”，保持刚健清醒又知所进退（亢龙有悔）。',
      en: 'Qian represents dynamic initiative unfolding in rhythm—from latent potential to visible action and peak mastery, always mindful not to overshoot equilibrium.'
    },
    judgment: {
      zh: '元亨利贞：初始创生、畅通展开、谐和适宜、守正稳固。',
      en: 'Sublime origin, unhindered flow, harmonious alignment, and enduring steadiness.'
    },
    image: {
      zh: '天行健，君子以自强不息。',
      en: 'Heaven moves in tireless cycles; the wise cultivate uninterrupted inner strength.'
    },
    opticsInsight: {
      zh: '六条连续阳爻无任何相位遮挡，相当于空间频率为零的纯相干平面波：振幅叠加至峰值，光束准直度最高，但缺乏调制也会走向过度饱和（亢龙有悔）。',
      en: 'Six continuous apertures produce an unobstructed coherent plane wave—maximum constructive amplitude and beam collimation, yet zero contrast warns against over-saturation.'
    },
    chemInsight: {
      zh: '如同系统处于高自由能驱动态，具有最强的做功与演化潜势，需要有序释放以防失控放热。',
      en: 'Analogous to a peak free-energy driving state with maximal work potential, requiring paced release to avoid runaway dissipation.'
    },
    astroInsight: {
      zh: '对应立夏至小满的“巳月”纯阳节点，北半球日照能量逼近极盛，天体轨道展现恒久律动。',
      en: 'Marks the pure-Yang solar climb just before summer solstice, mirroring the relentless precision of celestial orbital mechanics.'
    },
    sovereignMonth: {
      monthIndex: 6,
      label: { zh: '巳月 · 纯阳辟卦', en: 'Month 6 · Pure Yang Peak' },
      solarTerm: { zh: '立夏 — 小满', en: 'Start of Summer' }
    }
  },
  {
    id: 2,
    unicode: '䷁',
    name: { zh: '坤', en: 'Kun · The Receptive' },
    pinyin: 'Kūn',
    subtitle: { zh: '广域承载 · 感应成形', en: 'Receptive Field · Capacitive Ground' },
    upper: 'kun',
    lower: 'kun',
    essence: {
      zh: '六阴并敞如精密感光底片，不与外力对抗，而是包容、承接并将能量转化为真实形态。',
      en: 'Six open Yin apertures like a sensitive optical canvas—receiving incoming energy without friction and giving it lasting form.'
    },
    meaning: {
      zh: '坤并非软弱，而是最高级的承载力与响应力。如同大地响应阳光雨露，顺应系统规律而行，便能“后得主而有常”，成就长久繁盛。',
      en: 'Kun is not passivity but responsive intelligence: like fertile ground or a precision sensor, aligning with natural laws lets latent potential crystallize.'
    },
    judgment: {
      zh: '元亨，利牝马之贞：顺势而健行，宽厚包容则安稳长久。',
      en: 'Vast openness and steady endurance—thriving through receptive responsiveness rather than forced contention.'
    },
    image: {
      zh: '地势坤，君子以厚德载物。',
      en: 'The earth stretches wide and deep; the wise cultivate vast capacity to carry all things.'
    },
    opticsInsight: {
      zh: '六道双缝全开构成理想暗腔与宽谱吸收场：没有耀眼的自发强光，却像精密成像屏与黑体腔一样，能无失真地接纳并记录一切光波信息。',
      en: 'Six bifurcated apertures form an ideal dark cavity and broad-spectrum optical sensor—emitting no glare of its own so it can capture every incoming wave faithfully.'
    },
    chemInsight: {
      zh: '如高热容基底与多孔催化载体，提供稳定温和的反应界面，让高能粒子得以安全成键。',
      en: 'Acts like a high-heat-capacity reservoir and catalytic substrate, offering a calm matrix where energetic species can safely bond.'
    },
    astroInsight: {
      zh: '对应立冬至小雪的“亥月”纯阴辟卦，太阳直射点南移至低谷，大地进入蓄能静藏的引力基底期。',
      en: 'Corresponds to the pure-Yin autumn-winter threshold, when solar altitude sinks and ecosystems enter deep regenerative storage.'
    },
    sovereignMonth: {
      monthIndex: 12,
      label: { zh: '亥月 · 纯阴辟卦', en: 'Month 12 · Pure Yin Trough' },
      solarTerm: { zh: '立冬 — 小雪', en: 'Start of Winter' }
    }
  },
  {
    id: 3,
    unicode: '䷂',
    name: { zh: '屯', en: 'Zhun · Initial Sprouting' },
    pinyin: 'Zhūn',
    subtitle: { zh: '水雷激荡 · 破土初生', en: 'Impulse Beneath Fluid · Emerging Order' },
    upper: 'kan',
    lower: 'zhen',
    essence: {
      zh: '下雷初动、上水重险，如同种子破土或混沌初开，充满阻力却蕴藏勃勃生机。',
      en: 'An initial spark beneath turbulent waters—like a seed pushing through dense soil: resistant, chaotic, yet alive with creative emergence.'
    },
    meaning: {
      zh: '新系统诞生的第一阶段总伴随信息混乱与摩擦。此时不宜盲目冒进，而应扎根建制、理清边界（利建侯），把混乱能量导向有序生长。',
      en: 'Every newborn venture begins in turbulence. Instead of forcing hasty leaps, establish structure, recruit allies, and channel raw momentum into order.'
    },
    judgment: {
      zh: '元亨利贞，勿用有攸往，利建侯：蕴含生机但暂忌孤军突进，宜扎根立序。',
      en: 'Profound promise lies within; avoid reckless rushes and first anchor supportive structures.'
    },
    image: {
      zh: '云雷屯，君子以经纶。',
      en: 'Clouds and thunder gather; the wise weave tangled threads into coherent order.'
    },
    opticsInsight: {
      zh: '底层震波脉冲向上射入坎水折射介质，光线在密云湍流中产生强烈散射与多径干涉，虽暂未清晰聚焦，却已点亮最初的散射光晕。',
      en: 'A rising pulse wave enters a turbulent refractive medium, causing intense scattering and multi-path interference—blurry at first, yet illuminating the chamber.'
    },
    chemInsight: {
      zh: '恰似过饱和溶液中的晶体初成核阶段：分子热运动剧烈、界面能垒高，一旦形成稳定晶核便迅速成长。',
      en: 'Mirrors crystal nucleation in a supersaturated solution—high interfacial tension and chaotic collisions until a stable seed unlocks rapid growth.'
    },
    astroInsight: {
      zh: '犹如星云坍缩初期的原始原恒星盘，湍流气体在引力与角动量博弈中逐步酝酿秩序。',
      en: 'Resembles an early protostellar nebula where turbulent gas clouds slowly organize under gravity and angular momentum.'
    }
  },
  {
    id: 4,
    unicode: '䷃',
    name: { zh: '蒙', en: 'Meng · Youthful Inquiry' },
    pinyin: 'Méng',
    subtitle: { zh: '山下出泉 · 启蒙聚焦', en: 'Spring Beneath Mountain · Optical Focusing' },
    upper: 'gen',
    lower: 'kan',
    essence: {
      zh: '山下涌泉、迷雾未散，象征认知初启的状态——通过清晰边界与正确提问令视野从模糊走向聚焦。',
      en: 'A hidden spring emerging beneath a mountain—the threshold of learning, where curiosity and clear boundaries turn fog into sharp focus.'
    },
    meaning: {
      zh: '蒙不是愚钝，而是尚未校准焦距的潜能。真正的启蒙依赖学习者的主动求索（童蒙求我）与恰当的引导约束，避免反复试探耗散专注。',
      en: 'Inexperience is uncalibrated potential. True illumination occurs when genuine curiosity meets disciplined guidance rather than anxious repetition.'
    },
    judgment: {
      zh: '亨，匪我求童蒙，童蒙求我：主动发问、专心求索则启迪畅通。',
      en: 'Clarity unfolds when the learner seeks sincerely; repetitive doubt clouds the signal.'
    },
    image: {
      zh: '山下出泉，蒙；君子以果行育德。',
      en: 'A spring wells up beneath the mountain; the wise nurture character through decisive, grounded practice.'
    },
    opticsInsight: {
      zh: '坎水流动波受上方艮山边界反射与约束，宛如透镜光阑截去杂散光、逐步收敛焦平面，使原本弥散的影像趋于清晰。',
      en: 'Refractive flow is bounded by an upper reflective mirror, functioning like an optical diaphragm that blocks stray light to bring a diffuse image into focus.'
    },
    chemInsight: {
      zh: '类似胶体悬浊液经过滤与静置逐渐澄清，杂质沉淀后露出纯净本底。',
      en: 'Like a cloudy colloidal suspension clarifying through gentle filtration until a clean, transparent medium emerges.'
    },
    astroInsight: {
      zh: '如同清晨群山间的薄雾在日出初照下渐次散去，视野随天光升高而展露轮廓。',
      en: 'Like dawn mist in a mountain valley lifting as solar elevation rises, revealing the landscape’s true contours.'
    }
  },
  {
    id: 5,
    unicode: '䷄',
    name: { zh: '需', en: 'Xu · Patient Nourishment' },
    pinyin: 'Xū',
    subtitle: { zh: '云上于天 · 蓄势待时', en: 'Clouds Above Sky · Phase Synchronization' },
    upper: 'kan',
    lower: 'qian',
    essence: {
      zh: '内蕴乾阳实力、外有坎水险阻，像云已升天但雨未降下，需要从容蓄能、等待相干时机。',
      en: 'Coherent inner strength facing an external barrier—like rainclouds gathering aloft, calling for composed preparation until the phase aligns.'
    },
    meaning: {
      zh: '等待不是焦虑空耗，而是主动滋养（饮食宴乐）与保持诚信清明。实力已备而条件未熟时，沉住气便能从容跨越险川。',
      en: 'Strategic waiting is active nourishment, not stagnation. When readiness meets patience and clarity, crossing the turbulent channel becomes effortless.'
    },
    judgment: {
      zh: '有孚，光亨，贞吉，利涉大川：怀诚守正、从容待机则光明畅达。',
      en: 'With inner sincerity and calm timing, bright clarity unfolds and great crossings succeed.'
    },
    image: {
      zh: '云上于天，需；君子以饮食宴乐。',
      en: 'Clouds rise above heaven; the wise replenish body and spirit in quiet confidence.'
    },
    opticsInsight: {
      zh: '下方高相干乾光向上射向坎水云层，能量正在谐振腔内泵浦积聚——待达到阈值条件，受激辐射便会自然爆发。',
      en: 'A coherent source pumps energy toward a resonant medium above—storing optical inversion until the threshold is crossed and release happens naturally.'
    },
    chemInsight: {
      zh: '水汽已达高空饱和前夕，体系正在积蓄凝结潜热，静候微小的凝结核触发甘霖。',
      en: 'Atmospheric vapor approaches saturation, accumulating latent energy while awaiting the exact condensation trigger.'
    },
    astroInsight: {
      zh: '如同等待行星合相或潮汐平潮窗口，顺应天体节律往往事半功倍。',
      en: 'Like waiting for an orbital launch window or slack tide—synchronizing with cosmic rhythm multiplies effectiveness.'
    }
  },
  {
    id: 6,
    unicode: '䷅',
    name: { zh: '讼', en: 'Song · Contention' },
    pinyin: 'Sòng',
    subtitle: { zh: '天水违行 · 相位背离', en: 'Divergent Vectors · Phase Opposition' },
    upper: 'qian',
    lower: 'kan',
    essence: {
      zh: '天阳向上、坎水向下，两股能量背道而驰，揭示分歧与冲突的结构根源，提醒及时止损与中道调解。',
      en: 'Heaven rises while water sinks—two vectors moving in opposite directions, illuminating the root of conflict and the wisdom of early mediation.'
    },
    meaning: {
      zh: '争讼往往源于方向背离却又彼此牵绊。即便占理也不可穷追到底（终凶），在尚可沟通的中途寻求公允仲裁才是高明策略。',
      en: 'Disputes arise when trajectories diverge inside a shared system. Even when right, pushing conflict to extremes damages all; resolve near the midpoint.'
    },
    judgment: {
      zh: '有孚窒惕，中吉，终凶：心怀诚实而保持警觉，中途化解为吉，纠缠到底必损。',
      en: 'Sincere caution brings balance midway; pursuing confrontation to the bitter end leads to loss.'
    },
    image: {
      zh: '天与水违行，讼；君子以作事谋始。',
      en: 'Heaven and water move apart; the wise design clear agreements before beginning.'
    },
    opticsInsight: {
      zh: '上乾波矢向上、下坎波矢向下，两列波发生背向色散与相位失配，相消干涉消耗了有效能量，需引入中间校准棱镜。',
      en: 'Upper and lower wave vectors diverge in phase mismatch, causing destructive interference that dissipates energy unless a mediating optical prism realigns them.'
    },
    chemInsight: {
      zh: '类似两种互不相溶的液相发生分层排斥，剧烈搅拌只会产生高能耗乳浊，需表面活性媒介调和界面张力。',
      en: 'Like two immiscible phases separating under high interfacial tension—forcing agitation wastes energy unless a mediating bridge lowers surface conflict.'
    },
    astroInsight: {
      zh: '宛如天体逆行视运动或太阳与潮汐引力夹角产生的张力，提醒在轨道规划初期便预留余地。',
      en: 'Echoes opposing orbital vectors or tidal shear, showing why careful alignment at inception prevents structural strain.'
    }
  },
  {
    id: 7,
    unicode: '䷆',
    name: { zh: '师', en: 'Shi · Collective Discipline' },
    pinyin: 'Shī',
    subtitle: { zh: '地中有水 · 协同聚焦', en: 'Water Within Earth · Coherent Alignment' },
    upper: 'kun',
    lower: 'kan',
    essence: {
      zh: '五阴环抱一阳（九二居中），如地下潜流凝聚于大地形体，象征分散力量在纪律与核心引领下形成合力。',
      en: 'Five Yin lines rallying around a single central Yang core—dispersed potential organized through discipline, integrity, and shared focus.'
    },
    meaning: {
      zh: '集体行动成败取决于核心是否正直老练（丈人吉）以及组织是否严明有序。唯有把众多分散个体统一到正当目标上，方能克难致胜。',
      en: 'Collective effort succeeds only under seasoned, ethical leadership and crisp coordination—aligning diverse elements toward one worthy objective.'
    },
    judgment: {
      zh: '贞，丈人吉，无咎：坚守正道，由经验丰富且公允的核心统领，可成大事。',
      en: 'Steadfast purpose led by seasoned integrity brings cohesive success without harm.'
    },
    image: {
      zh: '地中有水，师；君子以容民畜众。',
      en: 'Water gathers within the earth; the wise sustain and unite the wider community.'
    },
    opticsInsight: {
      zh: '五道开放阴缝围绕二爻单阳主轴，如同大量非相干光源被主振荡器锁定相位（注入锁定），瞬间汇聚为高指向性协同光束。',
      en: 'Five open channels phase-lock around one central Yang oscillator—mirroring laser injection-locking, where scattered photons align into a unified beam.'
    },
    chemInsight: {
      zh: '宛如溶液中的磁性微粒在单一均匀外场引导下齐齐取向，由无序热运动转化为宏观有序阵列。',
      en: 'Like suspended magnetic dipoles aligning simultaneously along one guiding field, transforming random thermal motion into macroscopic order.'
    },
    astroInsight: {
      zh: '类似引力中心（恒星或星系核）统摄庞大星团沿着共同轨道平面稳定运转。',
      en: 'Mirrors a gravitational center organizing vast orbiting bodies into a disciplined, coherent galactic plane.'
    }
  },
  {
    id: 8,
    unicode: '䷇',
    name: { zh: '比', en: 'Bi · Resonance & Union' },
    pinyin: 'Bǐ',
    subtitle: { zh: '地上有水 · 亲和共振', en: 'Water Upon Earth · Harmonic Affinity' },
    upper: 'kan',
    lower: 'kun',
    essence: {
      zh: '地上流水平缓相亲，一阳居尊位而众阴自然归附，象征基于真诚与共鸣的良性联结。',
      en: 'Water flowing seamlessly over earth—natural kinship, mutual trust, and harmonic resonance around an authentic center.'
    },
    meaning: {
      zh: '真正的合作不靠强迫，而靠彼此频率契合与价值认同。选择志同道合的伙伴需及时诚恳，迟疑观望反而错失良机。',
      en: 'True alliance arises from resonance rather than coercion. Step forward openly when values align; endless hesitation leaves one outside the harmonic circle.'
    },
    judgment: {
      zh: '吉，原筮元永贞，无咎：以长久诚意审慎结盟，自会亲和安稳。',
      en: 'Auspicious union—examine your foundation with lasting sincerity, and natural harmony follows.'
    },
    image: {
      zh: '地上有水，比；先王以建万国，亲诸侯。',
      en: 'Water rests intimately upon the earth; wise stewardship fosters mutual trust across communities.'
    },
    opticsInsight: {
      zh: '五爻单阳位于光场高位，与周围五阴形成对称波导耦合，如同光学共振腔中相近频率的温和耦合，实现低损耗信息共享。',
      en: 'A single elevated Yang core couples gently with five open apertures—like evanescent optical wave coupling enabling low-loss resonant exchange.'
    },
    chemInsight: {
      zh: '恰似水分子与亲水表面之间的氢键浸润：界面能极低，液体自然铺展贴合、无缝亲近。',
      en: 'Resembles hydrophilic wetting via hydrogen bonding—minimal interfacial resistance allows fluid and surface to unite seamlessly.'
    },
    astroInsight: {
      zh: '如同双星或多行星间的轨道共振（如木卫轨道 1:2:4 共振），彼此引力周期谐和维系长期稳定。',
      en: 'Like orbital resonance among moons and planets, whose rhythmic periods lock into enduring gravitational fellowship.'
    }
  },
  {
    id: 9,
    unicode: '䷈',
    name: { zh: '小畜', en: 'Xiao Chu · Gentle Restraint' },
    pinyin: 'Xiǎo Chù',
    subtitle: { zh: '风行天上 · 微调积蓄', en: 'Wind Over Heaven · Subtle Modulation' },
    upper: 'xun',
    lower: 'qian',
    essence: {
      zh: '柔风拂过刚天，以微小柔和之力适度蓄养与微调强劲势头，象征润物无声的渐进积累。',
      en: 'Gentle wind tempering a vast sky—subtle modulation, fine-tuning, and patient accumulation while full rainfall is not yet ripe.'
    },
    meaning: {
      zh: '当外部条件只能小步推进时，不必急求宏大突破。专注于细节打磨、修养内功与温和沟通，微小的正向积累终会汇聚成势。',
      en: 'When grand breakthroughs must wait, master refinement. Gentle adjustments, craftsmanship, and quiet composure prepare the ground for rain.'
    },
    judgment: {
      zh: '亨，密云不雨，自我西郊：条件渐聚但尚未倾泻，宜以柔和细致持续蓄势。',
      en: 'Smooth potential builds like dense clouds not yet breaking into rain—cultivate steady refinement.'
    },
    image: {
      zh: '风行天上，小畜；君子以懿文德。',
      en: 'Wind moves across the sky; the wise polish culture, clarity, and subtle grace.'
    },
    opticsInsight: {
      zh: '五阳之中仅四爻一阴，宛如强劲光束路径中置入一块微细衰减滤光片或微缝调制器，轻柔调节光通量而不折断主光轴。',
      en: 'A single Yin aperture at line four acts as a delicate optical attenuator inside a powerful beam—gently modulating intensity without blocking flow.'
    },
    chemInsight: {
      zh: '类似微催化剂或缓冲剂缓慢调节剧烈反应速率，防止体系过早消耗殆尽。',
      en: 'Acts like a gentle buffer moderating a brisk reaction, pacing energy release for refined control.'
    },
    astroInsight: {
      zh: '如高空急流轻轻雕塑云层形态，大气湿度尚在累积，静待气压梯度成熟的时刻。',
      en: 'Like high-altitude jet streams sculpting cloud strata while atmospheric moisture gradually builds toward precipitation.'
    }
  },
  {
    id: 10,
    unicode: '䷉',
    name: { zh: '履', en: 'Lv · Mindful Treading' },
    pinyin: 'Lǚ',
    subtitle: { zh: '上天下泽 · 精准校准', en: 'Heaven Above Lake · Precision Alignment' },
    upper: 'qian',
    lower: 'dui',
    essence: {
      zh: '上刚下悦、如履虎尾而不被伤，象征在高度敏感或强大的环境中凭借礼序、分寸与清醒从容前行。',
      en: 'Treading gently behind a tiger without harm—navigating powerful or delicate environments with poise, clarity, and respectful precision.'
    },
    meaning: {
      zh: '面对远超自身体量的系统或风险时，硬碰硬必然受损；唯有姿态柔和谦逊、步伐清晰有度（礼），方能化险为夷、稳健致远。',
      en: 'When moving beside immense forces, arrogance triggers backlash. Sincere courtesy, sharp awareness, and measured footsteps ensure safe passage.'
    },
    judgment: {
      zh: '履虎尾，不咥人，亨：如履薄冰而从容有度，虽临险境亦畅通无伤。',
      en: 'Treading on the tiger’s tail yet unbitten—graceful discipline turns risk into smooth progress.'
    },
    image: {
      zh: '上天下泽，履；君子以辨上下，定民志。',
      en: 'Heaven above, lake below; the wise clarify order and steady shared purpose.'
    },
    opticsInsight: {
      zh: '三爻单阴如激光干涉仪中精密的微米级微调隙，任何微小的角度偏差都会在干涉条纹中显现，要求极高的光路校准精度。',
      en: 'A single Yin slit at line three functions like a micron-precision interferometer aperture—demanding exact alignment so fringes stay crisp and stable.'
    },
    chemInsight: {
      zh: '如同在高能反应容器边缘精准控制压力与配比，遵循严谨边界条件即可安全产出高纯产物。',
      en: 'Like operating near a high-energy reaction boundary where exact stoichiometry and boundary discipline yield safe mastery.'
    },
    astroInsight: {
      zh: '恰似航天器借助行星引力弹弓近掠轨道：分毫精准的入射角便能借力加速而安然无恙。',
      en: 'Mirrors a spacecraft executing a planetary gravity-assist flyby—exact trajectory turns immense gravitational power into safe acceleration.'
    }
  },
  {
    id: 11,
    unicode: '䷊',
    name: { zh: '泰', en: 'Tai · Permeating Harmony' },
    pinyin: 'Tài',
    subtitle: { zh: '地天交泰 · 对流平衡', en: 'Earth Over Heaven · Convective Harmony' },
    upper: 'kun',
    lower: 'qian',
    essence: {
      zh: '乾阳在下自然上升，坤阴在上自然下降，上下交融无碍，象征系统最畅通、生机勃勃的动态平衡。',
      en: 'Buoyant Yang beneath and receptive Yin above naturally intermix—representing effortless communication, vitality, and dynamic equilibrium.'
    },
    meaning: {
      zh: '泰的奥秘在于“交”：不是静止的安逸，而是上下能量、信息与意愿的持续双向流通。即便身处顺境，也要警惕平陂往复，保持谦慎。',
      en: 'Harmony is never static comfort—it is living two-way circulation between foundation and canopy. Cherish flourishing seasons while staying alert to turning tides.'
    },
    judgment: {
      zh: '小往大来，吉亨：阻滞消散、生机汇聚，万事通达而顺遂。',
      en: 'Contraction departs and abundance arrives—fluid exchange brings thriving harmony.'
    },
    image: {
      zh: '天地交，泰；后以财成天地之道，辅相天地之宜。',
      en: 'Heaven and earth commune; wise stewardship channels nature’s rhythm to nourish all.'
    },
    opticsInsight: {
      zh: '下方高能乾光源向着上方全开放坤接收腔辐射，入射光与承载介质完美阻抗匹配，反射损耗趋近于零，能量传递效率达到峰值。',
      en: 'Lower coherent radiation couples directly into an open upper receptive medium—perfect optical impedance matching with near-zero reflection loss.'
    },
    chemInsight: {
      zh: '热力学经典典范：底部热流（阳）上升、顶部冷流（阴）下沉，形成自发且高效的瑞利-贝纳德对流混合，驱动系统充满活力！',
      en: 'A textbook thermodynamic marvel: warm buoyant flow below rises while cool dense medium above descends, driving spontaneous convective mixing and vitality!'
    },
    astroInsight: {
      zh: '对应立春至雨水的“寅月”三阳开泰辟卦，北半球太阳回升、地表冰雪消融，天地水热交换全面复苏。',
      en: 'Marks the early-spring sovereign hexagram (three Yang lines rising), when warming solar input awakens planetary water and atmospheric cycles.'
    },
    sovereignMonth: {
      monthIndex: 3,
      label: { zh: '寅月 · 三阳开泰', en: 'Month 3 · Vernal Harmony' },
      solarTerm: { zh: '立春 — 雨水', en: 'Start of Spring' }
    }
  },
  {
    id: 12,
    unicode: '䷋',
    name: { zh: '否', en: 'Pi · Stratification' },
    pinyin: 'Pǐ',
    subtitle: { zh: '天地不交 · 逆温阻滞', en: 'Heaven Over Earth · Stagnant Inversion' },
    upper: 'qian',
    lower: 'kun',
    essence: {
      zh: '轻阳在上持续升腾，重阴在下不断沉降，上下失联阻隔，提醒在闭塞周期中收敛锋芒、静待转机。',
      en: 'Light Yang floats aloft while heavy Yin sinks below—disconnection and gridlock, calling for quiet integrity until circulation resumes.'
    },
    meaning: {
      zh: '否与泰互为镜面反转：看似“天在上、地在下”符合刻板位置，实则因缺乏交互而陷入僵化。此时不宜强求外功，宜守住内在原则、蓄力以待否极泰来。',
      en: 'Though Heaven above and Earth below looks tidy on paper, zero exchange creates stagnation. Protect inner integrity, avoid futile friction, and prepare for reversal.'
    },
    judgment: {
      zh: '否之匪人，不利君子贞，大往小来：沟通断层之时，宜退守修身、避免无谓消耗。',
      en: 'When channels close and drift widens, conserve vitality and uphold quiet principle.'
    },
    image: {
      zh: '天地不交，否；君子以俭德辟难，不可荣以禄。',
      en: 'Heaven and earth do not commune; the wise practice simplicity and step back from hollow prestige.'
    },
    opticsInsight: {
      zh: '高能光场与暗腔基底背向分离，如同光学全反射界面隔断了上下光路，信号无法穿透边界，只能各自在半空间内孤立衰减。',
      en: 'Radiant source and receptive medium pull apart—like an optical barrier causing total isolation so signals fail to cross the boundary.'
    },
    chemInsight: {
      zh: '热力学“逆温层”现象：轻热层压在重冷层之上，对流完全停滞、污染物与熵在底层堆积，必须依靠外力或周期反转才能打破僵局。',
      en: 'A classic thermal inversion layer: warm strata sit rigidly atop cold strata, halting convection completely until external shift restores circulation.'
    },
    astroInsight: {
      zh: '对应立秋至处暑的“申月”辟卦，盛夏高热余威尚在上空而地表阴凉渐生，草木由舒展转向收敛。',
      en: 'Marks early autumn’s sovereign hexagram, as upper warmth lingers while ground cooling begins and living systems draw inward.'
    },
    sovereignMonth: {
      monthIndex: 9,
      label: { zh: '申月 · 否闭收敛', en: 'Month 9 · Autumn Contraction' },
      solarTerm: { zh: '立秋 — 处暑', en: 'Start of Autumn' }
    }
  },
  {
    id: 13,
    unicode: '䷌',
    name: { zh: '同人', en: 'Tong Ren · Open Fellowship' },
    pinyin: 'Tóng Rén',
    subtitle: { zh: '天火同明 · 广域共鸣', en: 'Heaven Over Fire · Broadband Resonance' },
    upper: 'qian',
    lower: 'li',
    essence: {
      zh: '内有离火光明、外有乾天浩瀚，象征超越小圈子的开放协作，以公心与愿景凝聚志同道合者。',
      en: 'Inner fire rising toward the boundless sky—open fellowship transcending cliques, uniting people through shared clarity and common purpose.'
    },
    meaning: {
      zh: '真正的“同”不是盲从单一声音，而是“君子以类族辨物”——尊重差异、看清结构，在更开阔的旷野（同人于野）中建立公开透明的共同体。',
      en: 'Authentic unity never erases diversity; it discerns distinct strengths while uniting them transparently in an open horizon beyond partisan walls.'
    },
    judgment: {
      zh: '同人于野，亨，利涉大川：胸怀旷达、开放协作，可跨越重大挑战。',
      en: 'Fellowship in the open field brings unhindered flow and empowers great crossings.'
    },
    image: {
      zh: '天与火，同人；君子以类族辨物。',
      en: 'Heaven and fire shine together; the wise distinguish each nature while uniting them in harmony.'
    },
    opticsInsight: {
      zh: '离火光源向乾天开放空间自由辐射，二爻单阴如精巧的分光焦窗，令同频光波在远场叠加增强，形成宽广而通透的照明场。',
      en: 'Photonic emission radiates freely into a coherent upper field, aligning shared frequencies in the far field for crisp, wide-angle illumination.'
    },
    chemInsight: {
      zh: '如分子间通过共轭大π键实现电子离域共享：个体保有位置，电子云却融为整体稳定网络。',
      en: 'Mirrors conjugated aromatic bonding—individual atoms remain distinct while shared electrons delocalize into extraordinary collective stability.'
    },
    astroInsight: {
      zh: '宛如夜空群星虽各距光年，其光谱却遵循同一套宇宙元素发光律，共同织就明亮星穹。',
      en: 'Like distant stars governed by universal spectral laws, shining across vast distances in one unified celestial tapestry.'
    }
  },
  {
    id: 14,
    unicode: '䷍',
    name: { zh: '大有', en: 'Da You · Radiant Abundance' },
    pinyin: 'Dà Yǒu',
    subtitle: { zh: '火在天上 · 普照丰盈', en: 'Fire Above Heaven · Zenith Luminosity' },
    upper: 'li',
    lower: 'qian',
    essence: {
      zh: '烈日高悬天际、光明普照万物，象征资源、智慧与影响力高度丰盛，贵在谦虚柔中、善用其盛。',
      en: 'Sunlight blazing high across heaven—abundant clarity, influence, and prosperity sustained by humble stewardship and bright discernment.'
    },
    meaning: {
      zh: '大有之盛源自五爻柔中居尊（以柔御刚）：拥有巨大财富与能量时，不骄纵炫耀，而是抑恶扬善、惠及四方，丰盈才能长久维系。',
      en: 'True abundance holds power with a gentle center: curbing excess, uplifting what thrives, and radiating generosity rather than hoarding brilliance.'
    },
    judgment: {
      zh: '元亨：光明大盛、通达丰盈。',
      en: 'Supreme flourishing and unobstructed radiance.'
    },
    image: {
      zh: '火在天上，大有；君子以遏恶扬善，顺天休命。',
      en: 'Fire blazes high in heaven; the wise restrain harm, amplify goodness, and honor life’s luminous order.'
    },
    opticsInsight: {
      zh: '离火光源高踞乾天之上，构成正午高太阳高度角的全景直射光场，阴影极短、信噪比最高，万物纹理清晰毕现。',
      en: 'Photonic emission sits directly atop a radiant expanse—zenith illumination with maximal signal-to-noise ratio and crisp universal visibility.'
    },
    chemInsight: {
      zh: '类似高产率光化学合成系统：充足光子持续驱动能量转化，同时需及时散热与调控产物流出。',
      en: 'Like a high-yield photochemical reactor—abundant photon flux drives flourishing synthesis when balanced by steady distribution.'
    },
    astroInsight: {
      zh: '恰似恒星主序期正午光辉，核聚变辐射压与引力达到黄金平衡，滋养整座行星系统。',
      en: 'Reflects a star in its radiant main-sequence prime—fusion radiation and gravity in golden balance nourishing an entire planetary system.'
    }
  },
  {
    id: 15,
    unicode: '䷎',
    name: { zh: '谦', en: 'Qian · Balanced Humility' },
    pinyin: 'Qiān',
    subtitle: { zh: '地中有山 · 负反馈稳态', en: 'Mountain Within Earth · Equilibrium Wisdom' },
    upper: 'kun',
    lower: 'gen',
    essence: {
      zh: '巍峨高山藏于平地之下，内有笃实高度而外显平和低调——六十四卦中唯一六爻皆吉的稳态密码。',
      en: 'A towering mountain sheltered beneath level earth—inner stature paired with quiet modesty, the quintessential self-stabilizing state.'
    },
    meaning: {
      zh: '谦绝非自我贬低，而是深刻洞悉自然界的“裒多益寡”规律：峰高必受风蚀，洼地反纳百川。主动降低姿态、均衡分配，便能抵御盈满后的衰落。',
      en: 'Humility is systemic wisdom, not self-diminishment: peaks erode while valleys gather streams. By redistributing excess and staying grounded, endurance becomes effortless.'
    },
    judgment: {
      zh: '亨，君子有终：谦和笃实，不仅畅通，更能善始善终。',
      en: 'Unimpeded grace—the grounded person carries endeavors cleanly to completion.'
    },
    image: {
      zh: '地中有山，谦；君子以裒多益寡，称物平施。',
      en: 'A mountain rests inside the earth; the wise reduce excess, nourish scarcity, and weigh all things fairly.'
    },
    opticsInsight: {
      zh: '九三一阳隐于重阴之中，仿佛防眩光增透膜抑制表面浮光，将能量稳稳导入系统内部而不引发刺眼散射，使整体光场均衡柔和。',
      en: 'A single solid Yang peak rests inside soft Yin layers—acting like an anti-reflective coating that eliminates harsh glare and equalizes optical flux.'
    },
    chemInsight: {
      zh: '完美诠释热力学平衡与勒夏特列原理（裒多益寡）：哪里浓度过高便自发向低处扩散，维持低熵耗的持久稳定。',
      en: 'Embodies Le Chatelier’s principle and diffusive equilibrium—reducing peaks and replenishing troughs to sustain minimal-stress stability.'
    },
    astroInsight: {
      zh: '正如行星地壳的均衡补偿（地壳均衡说）：高山之下必有深厚山根潜入地幔，方能稳立亿万年。',
      en: 'Mirrors planetary isostasy: every lofty mountain range rests upon a deep hidden root within the mantle to remain balanced for eons.'
    }
  },
  {
    id: 16,
    unicode: '䷏',
    name: { zh: '豫', en: 'Yu · Rhythmic Resonance' },
    pinyin: 'Yù',
    subtitle: { zh: '雷出地奋 · 声光谐振', en: 'Thunder Over Earth · Acoustic Resonance' },
    upper: 'zhen',
    lower: 'kun',
    essence: {
      zh: '春雷破土、万物共振欢悦，象征顺应势能后的欣喜释放与动员力，同时提醒居安思危、莫沉溺逸乐。',
      en: 'Spring thunder awakening the earth—joyous momentum, rhythmic resonance, and collective inspiration, paired with quiet foresight.'
    },
    meaning: {
      zh: '“豫”兼有喜悦与预先筹备两层深意。如同音乐合奏，当节律契合人心，万众自然响应；但最清醒的鼓手在欢腾高潮时依然保持节拍清醒。',
      en: 'Yu unites enthusiasm with foresight. Like music uniting an orchestra, resonant rhythm rallies hearts effortlessly—so long as delight never dulls awareness.'
    },
    judgment: {
      zh: '利建侯行师：顺势鼓舞人心，适宜确立机制与凝聚团队行动。',
      en: 'Favorable for inspiring initiatives and aligning collective action in rhythm.'
    },
    image: {
      zh: '雷出地奋，豫；先王以作乐崇德。',
      en: 'Thunder bursts forth from the earth; ancient sages composed music to harmonize human spirit.'
    },
    opticsInsight: {
      zh: '四爻一阳如谐振激励脉冲从坤地基底跃出，激起整片系统的受迫共振：声波与光波在固有频率上同相放大，焕发蓬勃张力。',
      en: 'A single Yang impulse at line four drives forced resonance across five open apertures—amplifying collective amplitude cleanly at the system’s natural frequency.'
    },
    chemInsight: {
      zh: '类似蛰伏已久的催化体系迎来适宜温度脉冲，反应速率瞬间跃升、释放愉悦活跃的动能。',
      en: 'Like a primed catalytic bed receiving its optimal thermal pulse, springing smoothly into vibrant kinetic flow.'
    },
    astroInsight: {
      zh: '恰逢惊蛰春雷与地球公转入春的共振节点，生物钟随日照增长而同步苏醒。',
      en: 'Echoes the vernal awakening when lengthening daylight synchronizes biological rhythms across an entire hemisphere.'
    }
  },
  {
    id: 17,
    unicode: '䷐',
    name: { zh: '随', en: 'Sui · Adaptive Flow' },
    pinyin: 'Suí',
    subtitle: { zh: '泽中有雷 · 顺时相随', en: 'Lake Over Thunder · Dynamic Coupling' },
    upper: 'dui',
    lower: 'zhen',
    essence: {
      zh: '内动外悦、雷潜泽中，象征不执拗于成见，灵活顺应客观趋势与时机节律（随时之义）。',
      en: 'Inner impulse resting beneath a tranquil lake—graceful adaptability, following what is true to the moment without losing integrity.'
    },
    meaning: {
      zh: '随不是盲目跟风，而是高阶的系统适应力：白天顺势行动，入夜便从容休整（向晦入宴息）。放下僵化执念，就能借势而行。',
      en: 'Following wisely is adaptive intelligence, not conformity: move briskly when currents rise, and rest deeply at dusk to renew clarity.'
    },
    judgment: {
      zh: '元亨利贞，无咎：顺应正道与时势，自然畅通无碍。',
      en: 'Open flow and enduring rightness—aligning with the season leaves no regret.'
    },
    image: {
      zh: '泽中有雷，随；君子以向晦入宴息。',
      en: 'Thunder sleeps within the lake; at nightfall the wise withdraw into restorative rest.'
    },
    opticsInsight: {
      zh: '震波脉冲进入兑泽谐振腔，波形自动完成相位跟踪（锁相环机制），外波随内波自然同步而不产生剧烈反射。',
      en: 'Impulse waves enter an open resonant cavity and automatically phase-lock—tracking dynamic frequency shifts smoothly like an optical phase-locked loop.'
    },
    chemInsight: {
      zh: '如同柔性生物大分子（酶）的“诱导契合”机制：随底物形状微妙调整构象，从而高效完成催化。',
      en: 'Mirrors enzymatic induced fit—a flexible macromolecule gently adapts its contour to its partner for effortless catalysis.'
    },
    astroInsight: {
      zh: '体现地球自转昼夜节律与生物昼夜节律的同步跟随，顺应光照与暗期循环维持健康稳态。',
      en: 'Reflects circadian entrainment to Earth’s rotation—honoring both solar activity and nocturnal recovery.'
    }
  },
  {
    id: 18,
    unicode: '䷑',
    name: { zh: '蛊', en: 'Gu · Systemic Renewal' },
    pinyin: 'Gǔ',
    subtitle: { zh: '山下有风 · 清理重构', en: 'Mountain Over Wind · Entropy Repair' },
    upper: 'gen',
    lower: 'xun',
    essence: {
      zh: '山下滞风、积弊已久，象征直面系统老化与熵增问题，通过透彻检视与果断革新重获新生。',
      en: 'Stagnant wind trapped beneath a mountain—confronting accumulated decay and boldly restoring clarity, circulation, and vitality.'
    },
    meaning: {
      zh: '一切组织与习惯久不通风都会滋生腐朽（蛊）。不必畏惧暴露问题，而要在改革前深究成因（先甲三日）、改革后跟踪巩固（后甲三日），让系统焕然一新。',
      en: 'Left unventilated, any system accumulates entropy. Renewal demands diagnosing root causes beforehand and nurturing new habits afterward so decay never returns.'
    },
    judgment: {
      zh: '元亨，利涉大川；先甲三日，后甲三日：深察病源、审慎革新并持续跟进，则大通。',
      en: 'Great renewal succeeds when you study origins before acting and guard the transition afterward.'
    },
    image: {
      zh: '山下有风，蛊；君子以振民育德。',
      en: 'Wind stirs beneath the mountain; the wise invigorate the spirit and renew foundations.'
    },
    opticsInsight: {
      zh: '巽风衍射波受艮山阻挡而在暗角形成驻波死区；需主动调整反射镜角度、清除光路尘垢，方能恢复高对比度通透成像。',
      en: 'Diffracted waves stagnate in dead zones beneath a solid barrier; realigning the optics and clearing lens fog restores crisp transmission.'
    },
    chemInsight: {
      zh: '类似封闭容器中的积垢与腐败发酵——唯有引入新鲜氧化流、清理副产物沉淀，才能逆转局部熵增、重启洁净循环。',
      en: 'Like fouling inside a sealed reactor—purging buildup and introducing fresh flow reverses local entropy and revives clean reactivity.'
    },
    astroInsight: {
      zh: '象征历法置闰与周期校准：当微小误差经年累月累积后，必须主动校正历元以回归天行真实。',
      en: 'Recalls calendar recalibration and leap adjustments—correcting tiny accumulated drifts before they derail alignment with the heavens.'
    }
  },
  {
    id: 19,
    unicode: '䷒',
    name: { zh: '临', en: 'Lin · Approaching Dawn' },
    pinyin: 'Lín',
    subtitle: { zh: '泽上有地 · 阳长渐盛', en: 'Earth Over Lake · Rising Wavefront' },
    upper: 'kun',
    lower: 'dui',
    essence: {
      zh: '二阳在下渐次壮大、俯临万物，象征生机勃发的上升窗口，宜以包容教导稳步推进，同时预见周期回落。',
      en: 'Two rising Yang lines expanding from below—a vibrant window of growth, calling for generous mentorship and awareness of future cycles.'
    },
    meaning: {
      zh: '临象征大势渐起、主动贴近与关怀引导。顺风期最容易滋生盲目乐观，故卦辞特意提示“至于八月有凶”——在增长之时就要为秋收冬藏留有余量。',
      en: 'Approaching momentum invites active engagement and generous care. Yet the wisest builder remembers while expanding that autumn always follows spring.'
    },
    judgment: {
      zh: '元亨利贞，至于八月有凶：上升通达，但须居安思危、预筹盛极之后的转折。',
      en: 'Vibrant growth and clarity—yet keep foresight for the turning tide eight phases ahead.'
    },
    image: {
      zh: '泽上有地，临；君子以教思无穷，容保民无疆。',
      en: 'Earth overlooks the lake; the wise teach tirelessly and shelter all with open generosity.'
    },
    opticsInsight: {
      zh: '底层双阳脉冲叠加形成宽波前向坤介质推进，光强呈指数上升，视野边界随之不断拓展。',
      en: 'Dual lower Yang beams launch an expanding luminous wavefront into an open medium, steadily amplifying brilliance and horizon depth.'
    },
    chemInsight: {
      zh: '宛如反应进入指数增长期（自催化加速段），产物丰富同时需提前规划底物补给与散热冗余。',
      en: 'Mirrors an autocatalytic growth phase—output accelerates briskly, rewarding those who plan feedstock and thermal headroom early.'
    },
    astroInsight: {
      zh: '对应小寒至大寒的“丑月”二阳辟卦，虽外表严寒未尽，北半球太阳赤纬已悄然北返，白昼日渐拉长。',
      en: 'Marks the deep-winter sovereign hexagram (two Yang lines): frost still blankets the ground, yet solar declination has turned northward and days grow longer.'
    },
    sovereignMonth: {
      monthIndex: 2,
      label: { zh: '丑月 · 二阳渐临', en: 'Month 2 · Rising Light' },
      solarTerm: { zh: '小寒 — 大寒', en: 'Minor & Major Cold' }
    }
  },
  {
    id: 20,
    unicode: '䷓',
    name: { zh: '观', en: 'Guan · Contemplative Vision' },
    pinyin: 'Guān',
    subtitle: { zh: '风行地上 · 全景观测', en: 'Wind Over Earth · Panoramic Observation' },
    upper: 'xun',
    lower: 'kun',
    essence: {
      zh: '风行大地、高瞻远瞩，象征抽离局部喧嚣，以清明、澄澈、多维的视角审视全局与自身。',
      en: 'Wind sweeping gently across the earth—stepping back into panoramic awareness to observe both the whole system and one’s own reflection.'
    },
    meaning: {
      zh: '观既是向外观测世界（观国之光），更是向内觉察自我（观我生）。犹如高塔望远，唯有内心澄明敬慎（盥而不荐），才能穿透表象看见真实结构。',
      en: 'Observation is both outward synthesis and inward clarity. Like gazing from a watchtower with a calm mind, stillness lets underlying patterns reveal themselves.'
    },
    judgment: {
      zh: '盥而不荐，有孚颙若：以澄净专注之心静观其变，自能感通全局。',
      en: 'Like purified focus before a ceremony—quiet sincerity turns perception into deep understanding.'
    },
    image: {
      zh: '风行地上，观；先王以省方观民设教。',
      en: 'Wind glides over the earth; wise observers survey every region to understand true needs.'
    },
    opticsInsight: {
      zh: '上二阳高悬、下四阴广展，形态恰似广角望远镜物镜与全景光场：从高空俯瞰大尺度干涉条纹，宏微观结构尽收眼底。',
      en: 'Two elevated Yang beams span four open Yin apertures like a wide-field observatory lens—resolving macroscopic wave patterns across the entire horizon.'
    },
    chemInsight: {
      zh: '如同非侵入式光谱检测（拉曼或红外光谱）：不干扰反应本身，仅凭透射与散射信号便能洞察分子结构。',
      en: 'Mirrors non-invasive spectroscopy—reading a system’s deep molecular fingerprint through light without disturbing its equilibrium.'
    },
    astroInsight: {
      zh: '对应白露至秋分的“酉月”辟卦，秋高气爽、大气水汽稀薄，恰是一年中天文观星视野最澄澈的季节。',
      en: 'Marks the autumn equinox sovereign hexagram—crisp, dry skies offering the clearest astronomical seeing of the year.'
    },
    sovereignMonth: {
      monthIndex: 10,
      label: { zh: '酉月 · 澄明观象', en: 'Month 10 · Autumn Equinox' },
      solarTerm: { zh: '白露 — 秋分', en: 'Autumn Equinox' }
    }
  },
  {
    id: 21,
    unicode: '䷔',
    name: { zh: '噬嗑', en: 'Shi He · Resolving Obstruction' },
    pinyin: 'Shì Hé',
    subtitle: { zh: '雷电交作 · 破障合通', en: 'Fire Over Thunder · Clearing Interference' },
    upper: 'li',
    lower: 'zhen',
    essence: {
      zh: '口中有梗、雷电明断，象征果断清除卡在系统核心的障碍，令阻断的关系与信号重新闭合畅通。',
      en: 'Lightning illuminating thunder—decisively biting through a core blockage so separated channels can snap back into clean communication.'
    },
    meaning: {
      zh: '系统运行受阻时，往往不是整体崩溃，而是关键节点存在“梗阻”。需兼具离火的明察是非与震雷的果断执行，既不姑息也不滥罚。',
      en: 'When flow stalls, often one specific bottleneck holds everything apart. Pair bright discernment (Fire) with decisive action (Thunder) to restore justice and flow.'
    },
    judgment: {
      zh: '亨，利用狱：明察果断清除梗阻，则秩序恢复畅通。',
      en: 'Clarity and firm adjudication dissolve the bottleneck and restore healthy flow.'
    },
    image: {
      zh: '雷电，噬嗑；先王以明罚敕法。',
      en: 'Thunder and lightning strike together; clear laws illuminate boundaries and preserve fairness.'
    },
    opticsInsight: {
      zh: '上下开口之间夹着九四一阳梗阻，恰似光路中出现杂散挡片；唯有以高能光脉冲（雷电）精准烧蚀清除，双缝光路方能重新对齐。',
      en: 'An obstructing node at line four interrupts the cavity; a focused photonic pulse clears the occlusion so optical alignment snaps back cleanly.'
    },
    chemInsight: {
      zh: '如酶精准切开阻碍代谢通路的顽固化学键，令原本停滞的循环重新闭环流转。',
      en: 'Like a precision catalyst cleaving a stubborn blocking bond so a stalled biochemical cycle closes and flows again.'
    },
    astroInsight: {
      zh: '恰似雷雨云团间积蓄的电势差借由闪电瞬间击穿中和，风暴之后天空豁然澄明。',
      en: 'Resembles lightning discharging accumulated atmospheric tension between cloud strata, leaving the sky crisp and clear.'
    }
  },
  {
    id: 22,
    unicode: '䷕',
    name: { zh: '贲', en: 'Bi · Graceful Form' },
    pinyin: 'Bì',
    subtitle: { zh: '山下有火 · 色散文饰', en: 'Mountain Over Fire · Spectral Ornament' },
    upper: 'gen',
    lower: 'li',
    essence: {
      zh: '夕阳余晖映照山峦、光影斑斓，象征恰如其分的美学修饰与表达，但提醒“白贲无咎”——质朴本质永远高于浮华外表。',
      en: 'Firelight illuminating a mountain slope—graceful aesthetics, spectral beauty, and expressive form, always anchored in unadorned truth.'
    },
    meaning: {
      zh: '优秀的设计与表达能让内在价值更容易被看见（文明以止），但过度装饰会遮蔽本真。在大事决策上须回归质实，美应服务于理解与真诚。',
      en: 'Thoughtful beauty makes truth approachable, yet ornament must never overshadow substance. In essential choices, return to clean simplicity.'
    },
    judgment: {
      zh: '亨，小利有攸往：优雅表达有助日常交流与润色，重大根本仍须重质。',
      en: 'Graceful expression eases everyday flow, while foundational matters rest on substance.'
    },
    image: {
      zh: '山下有火，贲；君子以明庶政，无敢折狱。',
      en: 'Fire illuminates the mountainside; the wise refine clear presentation without mistaking style for deep judgment.'
    },
    opticsInsight: {
      zh: '离火光芒斜照艮山晶体棱面，发生壮丽的折射、色散与薄膜干涉效应，令单调岩石焕发虹彩——但所有色彩都源自白光本源（白贲）。',
      en: 'Photonic emission strikes a crystalline mountainside, producing refraction and prismatic dispersion—rich color born from pure white light.'
    },
    chemInsight: {
      zh: '恰似矿物晶体中微量过渡金属离子引起的晶场能级跃迁，赋予无色晶格以宝石般温润色泽。',
      en: 'Like trace ions creating crystal-field transitions that lend subtle gemstone hues to an otherwise clear mineral lattice.'
    },
    astroInsight: {
      zh: '宛如日落瑞利散射把群山染成琥珀与霞紫，提醒我们天空色彩实为光线与大气分子的优雅协奏。',
      en: 'Mirrors sunset Rayleigh scattering painting mountain ridges in amber and violet—pure physics manifesting as timeless beauty.'
    }
  },
  {
    id: 23,
    unicode: '䷖',
    name: { zh: '剥', en: 'Bo · Shedding & Simplification' },
    pinyin: 'Bō',
    subtitle: { zh: '山附于地 · 剥落归核', en: 'Mountain Over Earth · Stripping to Core' },
    upper: 'gen',
    lower: 'kun',
    essence: {
      zh: '五阴上侵、仅余上九硕果孤悬，象征旧结构无可挽回地剥落瓦解，此时最明智的做法是顺势停步、护住核心种子。',
      en: 'Five Yin lines eroding upward beneath one surviving peak—outworn forms peeling away so the essential seed ("the uneaten fruit") endures.'
    },
    meaning: {
      zh: '剥落虽令人不安，却是自然淘汰陈旧框架的必经过程。切忌逆势蛮干，而应“厚下安宅”——巩固根基、保留核心火种，静待新一轮复生。',
      en: 'Shedding feels stark, yet nature strips dead leaves to protect the core seed. Stop forcing expansion, fortify your foundation, and safeguard what truly matters.'
    },
    judgment: {
      zh: '不利有攸往：旧势消退之际不宜贸然出击，宜顺时静守、保护核心。',
      en: 'Not the season for outward push—yield gracefully and protect the vital seed.'
    },
    image: {
      zh: '山附于地，剥；上以厚下安宅。',
      en: 'The mountain rests low upon the earth; wise leaders fortify the base to secure shelter.'
    },
    opticsInsight: {
      zh: '五层吸收阴膜层层衰减光强，仅余顶层上九微弱光峰；如同极弱光下的信号提取，此时唯有降噪存真、保护仅存的相干光子。',
      en: 'Five absorptive layers attenuate flux until only one top spectral peak remains—demanding noise reduction to safeguard the last coherent photon.'
    },
    chemInsight: {
      zh: '类似风化剥蚀与秋叶脱落：外层不稳定组分剥离降解，但内部稳定晶核与耐寒种子得以保存。',
      en: 'Like natural weathering or autumn leaf abscission—fragile outer structures shed so the resilient core survives winter.'
    },
    astroInsight: {
      zh: '对应寒露至霜降的“戌月”辟卦，晚秋草木凋零、万物收束精华于果实与根系，为寒冬做足准备。',
      en: 'Marks the late-autumn frost sovereign hexagram, when foliage recedes and ecosystems concentrate vitality into dormant seeds.'
    },
    sovereignMonth: {
      monthIndex: 11,
      label: { zh: '戌月 · 剥落归藏', en: 'Month 11 · Autumn Shedding' },
      solarTerm: { zh: '寒露 — 霜降', en: 'Frost Descent' }
    }
  },
  {
    id: 24,
    unicode: '䷗',
    name: { zh: '复', en: 'Fu · The Turning Point' },
    pinyin: 'Fù',
    subtitle: { zh: '雷在地中 · 一阳来复', en: 'Earth Over Thunder · Phase Rebirth' },
    upper: 'kun',
    lower: 'zhen',
    essence: {
      zh: '五阴极静之下初九一阳悄然萌生，如同冬至第一缕微光，象征周期触底后的必然回归与新生起点。',
      en: 'One luminous Yang spark igniting beneath five silent Yin layers—the winter solstice turning point where a fresh cycle begins.'
    },
    meaning: {
      zh: '复是自然界最动人的守恒律：极暗之中孕育初光。新生力量极其娇嫩，切忌急躁折腾（至日闭关），细心呵护这一粒微小火种，它便会自然长成星火燎原。',
      en: 'At the deepest trough, light quietly returns. Because newborn impulses are delicate, shelter them in stillness rather than rushing them into the storm.'
    },
    judgment: {
      zh: '亨，出入无疾，朋来无咎，七日来复：周期归来、生机重燃，顺其自然便渐成气候。',
      en: 'Free return without harm; allies gather naturally as the seven-step cycle turns anew.'
    },
    image: {
      zh: '雷在地中，复；先王以至日闭关，商旅不行。',
      en: 'Thunder stirs deep within the earth; on the solstice, gates quiet down to shelter newborn vitality.'
    },
    opticsInsight: {
      zh: '纯暗吸收场底层涌现第一个相干光子脉冲（初九），如极夜地平线升起的第一道微弱光谱线，宣告波谷相位反转、振幅重拾升势！',
      en: 'A single coherent photon pulse emerges from the bottom of a dark cavity—marking the exact wave trough where phase inverts and amplitude begins to climb.'
    },
    chemInsight: {
      zh: '如超冷液态中诞生的第一粒晶核或蛰伏细胞重新激活ATP合成，微弱却不可逆地扭转系统走向。',
      en: 'Like the first spark of metabolic awakening after dormancy—tiny in energy, yet irreversibly shifting the system’s trajectory.'
    },
    astroInsight: {
      zh: '对应大雪至冬至的“子月”一阳来复辟卦：太阳到达南回归线极点后正式北返，开启新一年的日照周期。',
      en: 'The iconic Winter Solstice sovereign hexagram: the Sun reaches its southernmost standstill and turns northward to launch a new solar year.'
    },
    sovereignMonth: {
      monthIndex: 1,
      label: { zh: '子月 · 冬至一阳复', en: 'Month 1 · Winter Solstice Return' },
      solarTerm: { zh: '大雪 — 冬至', en: 'Winter Solstice' }
    }
  },
  {
    id: 25,
    unicode: '䷘',
    name: { zh: '无妄', en: 'Wu Wang · Natural Sincerity' },
    pinyin: 'Wú Wàng',
    subtitle: { zh: '天下雷行 · 本真共振', en: 'Heaven Over Thunder · Pure Coherence' },
    upper: 'qian',
    lower: 'zhen',
    essence: {
      zh: '天雷交感、生机自然流淌，象征去除功利机心与妄念，回归事物本来的客观规律与纯粹真诚。',
      en: 'Thunder resonating seamlessly beneath heaven—spontaneous authenticity free from artificial forcing or ulterior distortion.'
    },
    meaning: {
      zh: '“无妄”即不虚伪、不强求非分。耕作时只问耕耘而不焦虑收成，行动契合天时物理，即便遭遇意外（无妄之灾）也能因心正根稳而安然度过。',
      en: 'Acting without contrived agendas aligns you with natural law. Tend the soil without obsessing over harvest; when unexpected storms pass, integrity stays unshaken.'
    },
    judgment: {
      zh: '元亨利贞；其匪正有眚：顺乎本真与正道则大通，妄念偏离则生阻滞。',
      en: 'Sublime flow through pure alignment; contrived detours create needless friction.'
    },
    image: {
      zh: '天下雷行，物与无妄；先王以茂对时育万物。',
      en: 'Thunder rolls beneath heaven, awakening authentic life in every creature; wise stewards nurture all in season.'
    },
    opticsInsight: {
      zh: '震动源与乾辐射场同相叠加，几乎没有杂散相位噪声，呈现纯粹干净的本征频率响应——越是去掉人为滤波畸变，波形越保真。',
      en: 'An impulse wave couples cleanly in-phase with a coherent upper field—minimal phase noise and true eigenfrequency fidelity free of artificial distortion.'
    },
    chemInsight: {
      zh: '如同零副反应的理想高选择性化学过程：遵循热力学与动力学自然路径，不强加冗余能耗。',
      en: 'Like a clean, high-selectivity reaction following its natural minimum-energy pathway without wasteful side products.'
    },
    astroInsight: {
      zh: '恰似行星严格循开普勒定律运行的无我之美——没有一丝多余修饰，却造就最稳固的宇宙秩序。',
      en: 'Echoes Keplerian orbital purity—effortless obedience to universal laws generating enduring cosmic grace.'
    }
  },
  {
    id: 26,
    unicode: '䷙',
    name: { zh: '大畜', en: 'Da Chu · Great Reservoir' },
    pinyin: 'Dà Chù',
    subtitle: { zh: '天在山中 · 高能蓄储', en: 'Mountain Over Heaven · Potential Cavity' },
    upper: 'gen',
    lower: 'qian',
    essence: {
      zh: '巍峨大山蕴藏浩瀚乾阳，象征高密度的能量积蓄、深厚学养沉淀与厚积薄发之前的克制蓄势。',
      en: 'Vast sky energy held within a great mountain—deep accumulation of wisdom, power, and mastery before bold release.'
    },
    meaning: {
      zh: '大畜之“畜”既是约束也是蕴养。强大力量若无边界约束便会耗散；借助坚实框架把雄厚底气沉淀下来，多识前言往行，终能“利涉大川”。',
      en: 'True potency needs containment to mature. Channel immense energy inside sturdy discipline, study enduring wisdom, and soon you are ready for great crossings.'
    },
    judgment: {
      zh: '利贞，不家食吉，利涉大川：深蓄厚养后走出舒适圈，可担当公共大任。',
      en: 'Steadfast reserves prepare you to step beyond private comfort and cross vast waters.'
    },
    image: {
      zh: '天在山中，大畜；君子以多识前言往行，以畜其德。',
      en: 'Heaven dwells within the mountain; the wise study timeless insights to deepen their reservoir of character.'
    },
    opticsInsight: {
      zh: '乾阳强光被上方艮山高反射端镜牢牢锁在光学谐振腔内反复往返放大，宛如高Q值激光腔积蓄巨量光子能量，待输出耦合瞬间释放。',
      en: 'Coherent Yang energy reflects repeatedly beneath a solid upper mirror—like a high-Q optical cavity storing immense photon density before controlled release.'
    },
    chemInsight: {
      zh: '如同高能量密度储能晶格或抽水蓄能电站，将充沛动能稳定转化为高势能安全储存。',
      en: 'Like a high-density battery lattice or pumped-storage reservoir safely locking kinetic input into high-grade potential energy.'
    },
    astroInsight: {
      zh: '犹如恒星内核在巨大引力包层约束下稳定蓄积核聚变能量，历久弥坚。',
      en: 'Resembles a stellar core held under massive gravitational confinement, storing vast fusion energy in stable balance.'
    }
  },
  {
    id: 27,
    unicode: '䷚',
    name: { zh: '颐', en: 'Yi · Mindful Nourishment' },
    pinyin: 'Yí',
    subtitle: { zh: '山下有雷 · 代谢平衡', en: 'Mountain Over Thunder · Input-Output Resonance' },
    upper: 'gen',
    lower: 'zhen',
    essence: {
      zh: '上下两阳如坚固颌骨、中含四阴，象形“口颐”，揭示一切系统生息的关键在于审慎选择“输入”与“输出”。',
      en: 'Two solid jaws framing an open interior—symbolizing nourishment: minding both what enters your system (food, ideas) and what issues forth (words, actions).'
    },
    meaning: {
      zh: '你摄入的信息、营养与环境决定了你的内在结构，你输出的言语与行动又塑造了外部生态。慎言语、节饮食，同时培养自养而非依赖他人的能力。',
      en: 'Every living system is shaped by its metabolism—nutrients, attention, and speech alike. Filter inputs thoughtfully, speak with care, and cultivate self-reliance.'
    },
    judgment: {
      zh: '贞吉，观颐，自求口实：审视自己依靠什么滋养生命，守正自养为吉。',
      en: 'Steadiness brings well-being—observe what nourishes you and cultivate healthy self-sustenance.'
    },
    image: {
      zh: '山下有雷，颐；君子以慎言语，节饮食。',
      en: 'Thunder moves beneath the still mountain; the wise stay mindful of both speech and nourishment.'
    },
    opticsInsight: {
      zh: '六爻呈绝对镜像对称（100001），如同双端高反镜构成的法布里-珀罗光学腔：唯有契合腔长的纯净频率（清净输入）才能在腔内稳定驻留。',
      en: 'Perfectly mirror-symmetric (100001) like a Fabry-Pérot optical resonator—two end mirrors admit only clean, resonant frequencies while filtering out noise.'
    },
    chemInsight: {
      zh: '直观映射生命体的新陈代谢稳态：边界半透膜精准把控营养吸收与废物排出，维系动态平衡。',
      en: 'Directly mirrors cellular metabolism—selective boundaries regulate nutrient intake and waste output to preserve healthy homeostasis.'
    },
    astroInsight: {
      zh: '犹如行星宜居带所接受的恰到好处的恒星辐射通量——不多不少，正好孕育液态水与繁茂生命。',
      en: 'Like a planet orbiting in the habitable Goldilocks zone—receiving neither scorching excess nor freezing scarcity, but life-sustaining energy.'
    }
  },
  {
    id: 28,
    unicode: '䷛',
    name: { zh: '大过', en: 'Da Guo · Critical Threshold' },
    pinyin: 'Dà Guò',
    subtitle: { zh: '泽灭木 · 临界承载', en: 'Lake Over Wind · Structural Threshold' },
    upper: 'dui',
    lower: 'xun',
    essence: {
      zh: '中间四阳极重、两端两阴承托，如同大梁中段承压微弯，象征超常负荷与非常时期的非凡担当。',
      en: 'Four dense Yang beams resting on fragile Yin ends—a ridgepole under critical load, calling for extraordinary poise and timely structural relief.'
    },
    meaning: {
      zh: '大过并非错误，而是“大为超越常规”的临界态。常规手段已无法应对高压局面，需要独立不惧的勇气，并在结构失稳前及时分流减压或寻找新支撑。',
      en: 'Extraordinary moments stretch systems to their elastic limit. Stand serene without panic, act decisively before stress fractures the beam, and build fresh supports.'
    },
    judgment: {
      zh: '栋桡，利有攸往，亨：中梁承重而弯，须主动求变转移压力，方能化险为通。',
      en: 'The ridgepole bends under load—decisive movement toward relief opens a clear path.'
    },
    image: {
      zh: '泽灭木，大过；君子以独立不惧，遁世无闷。',
      en: 'The lake rises above the trees; the wise stand calm and fearless even in solitary pressure.'
    },
    opticsInsight: {
      zh: '绝对镜像对称（011110），恰似宽中心通带配极窄边缘窗口的强非线性光波导：高光强接近材料临界阈值，可触发奇妙的非线性光学跃迁。',
      en: 'Mirror-symmetric (011110) like an intense optical core pressing against thin cladding—near-threshold energy density where extraordinary nonlinear phenomena emerge.'
    },
    chemInsight: {
      zh: '如同材料力学中的弹性屈服极限或流体超临界点：微小扰动即可引发相变，需要精准卸压与韧性重构。',
      en: 'Mirrors a material’s yield threshold or supercritical point—poised at the edge of phase transition where agile structural relief prevents fracture.'
    },
    astroInsight: {
      zh: '仿佛天体逼近洛希极限时的潮汐张力：要么重组出壮丽星环，要么调整轨道寻找新平衡。',
      en: 'Resembles a moon approaching the Roche limit—immense tidal tension demanding orbital adjustment or creative structural transformation.'
    }
  },
  {
    id: 29,
    unicode: '䷜',
    name: { zh: '坎', en: 'Kan · The Abysmal Flow' },
    pinyin: 'Kǎn',
    subtitle: { zh: '重险习坎 · 光纤导波', en: 'Doubled Water · Waveguide Resilience' },
    upper: 'kan',
    lower: 'kan',
    essence: {
      zh: '重重水险、波谷连绵，但水中阳核始终充实流淌——象征在连续困境中以真诚、定力与流动智慧穿越险阻。',
      en: 'Successive waves of depth and challenge—yet the coherent core flows uninterrupted like water filling every hollow before moving onward.'
    },
    meaning: {
      zh: '流水面对悬崖峡谷从不惊慌，也不跳跃投机，而是先注满眼前的凹陷再从容前行（水流而不盈，行险而不失其信）。坚守内心定力，反复历练便能化险为通。',
      en: 'Water never panics in a canyon: it fills each hollow faithfully and keeps flowing without losing its nature. Practice steady core integrity to navigate turbulence.'
    },
    judgment: {
      zh: '习坎，有孚，维心亨，行有尚：身处重险而内心诚笃清明，持续行动终将赢得尊崇。',
      en: 'Through repeated depths, a faithful, clear heart flows onward and earns lasting mastery.'
    },
    image: {
      zh: '水洊至，习坎；君子以常德行，习教事。',
      en: 'Waters stream continuously onward; the wise practice steady character and patient mastery.'
    },
    opticsInsight: {
      zh: '010010 双重镜像对称结构，惊人地对应“双芯光纤波导”：高折射阳芯被两侧低折射阴层包裹，靠全内反射将光波稳稳约束在核心，即使弯曲崎岖也不失信号！',
      en: 'Its mirror-symmetric 010010 profile mirrors a twin-core optical fiber: dense high-index cores wrapped in Yin cladding guide light via total internal reflection around every bend.'
    },
    chemInsight: {
      zh: '类似深海高压流体与缓冲溶液：纵然外界剧烈扰动，核心化学势与流动连续性依然稳定守恒。',
      en: 'Like a buffered deep-sea current—despite turbulent external pressures, its core chemical integrity and continuity remain unbroken.'
    },
    astroInsight: {
      zh: '犹如引力透镜令遥远星光穿越险峻时空曲率，虽路径弯曲却终能忠实抵达观测者眼中。',
      en: 'Recalls gravitational lensing bending distant starlight around massive wells—curving through perilous space without losing its message.'
    }
  },
  {
    id: 30,
    unicode: '䷝',
    name: { zh: '离', en: 'Li · Radiant Clarity' },
    pinyin: 'Lí',
    subtitle: { zh: '明两作离 · 光子成像', en: 'Doubled Fire · Photonic Clarity' },
    upper: 'li',
    lower: 'li',
    essence: {
      zh: '双重光明相续不绝、外刚中虚，揭示光明的本质在于“附丽”（依托载体）与“中虚”（保持澄明包容）。',
      en: 'Sustained doubled radiance—revealing that clarity both illuminates reality and depends on humble grounding ("clinging" to fuel and hollow openness at its heart).'
    },
    meaning: {
      zh: '火焰无法凭空燃烧，日月亦依附天轨运行。越是才华耀眼、洞见清晰，越需要保持内心虚怀柔顺（畜牝牛吉）并扎根可靠根基，光芒才能绵延不绝。',
      en: 'Flame shines only by clinging to fuel; stars gleam along celestial paths. Brilliant insight endures only when paired with a calm, receptive center.'
    },
    judgment: {
      zh: '利贞，亨，畜牝牛吉：守正澄明、培养温顺包容的内在定力，则光明长久。',
      en: 'Steadfast clarity flourishes when paired with gentle, grounded receptivity.'
    },
    image: {
      zh: '明两作，离；大人以继明照于四方。',
      en: 'Brightness rises upon brightness; luminous minds sustain clarity to illuminate all four directions.'
    },
    opticsInsight: {
      zh: '101101 双缝对称结构，正是经典的“杨氏双缝干涉与光学成像腔”：亮边夹暗心造就高反差清晰度，令电磁波转化为人眼可辨的斑斓光谱！',
      en: 'Its mirror-symmetric 101101 architecture evokes Young’s double-slit aperture—bright borders framing open centers generate high-contrast interference and vivid imaging.'
    },
    chemInsight: {
      zh: '宛如受激荧光与持续燃烧反应：电子在能级跃迁中释放光子，必须依赖持续稳定的底物耦合维持稳态发光。',
      en: 'Mirrors steady luminescence and combustion—photons radiate cleanly only while excited transitions remain coupled to a nourishing substrate.'
    },
    astroInsight: {
      zh: '象征日月相继丽乎天际，白昼阳光与夜晚月华接力照亮行星表面，构建生命感知宇宙的视觉之窗。',
      en: 'Symbolizes Sun and Moon shining in unbroken relay across the sky, opening the electromagnetic window through which life perceives the cosmos.'
    }
  },
  {
    id: 31,
    unicode: '䷞',
    name: { zh: '咸', en: 'Xian · Mutual Resonance' },
    pinyin: 'Xián',
    subtitle: { zh: '山上有泽 · 虚心感应', en: 'Lake Over Mountain · Sympathetic Resonance' },
    upper: 'dui',
    lower: 'gen',
    essence: {
      zh: '无心之感是为“咸”——高山沉静而顶上润泽，象征两个独立系统凭借开放与真诚产生天然的情感与信息共鸣。',
      en: 'A mountain cradling a clear lake at its crest—spontaneous attraction, empathy, and resonant coupling born from quiet openness.'
    },
    meaning: {
      zh: '《易经》下经以“咸”开篇，点明人类与万物连接的核心是“虚受人”：唯有内心留出空明余地而不塞满偏见，才能敏锐感应彼此的微妙信号。',
      en: 'Opening the Second Canon, Xian shows that true connection requires inner spaciousness. Clear away rigid preconceptions so subtle signals can resonate genuinely.'
    },
    judgment: {
      zh: '亨，利贞，取女吉：真诚相感、守正相待，自然成就和谐美满的联结。',
      en: 'Unimpeded resonance—when grounded in sincerity and steadiness, union blossoms naturally.'
    },
    image: {
      zh: '山上有泽，咸；君子以虚受人。',
      en: 'A lake rests high upon the mountain; the wise keep an open heart to receive others genuinely.'
    },
    opticsInsight: {
      zh: '下卦艮山与上卦兑泽的三对爻位（初四、二五、三上）全部阴阳相应！宛如两个固有频率精准匹配的光学微腔，发生零延迟量子纠缠般的共振耦合。',
      en: 'All three line pairs (1↔4, 2↔5, 3↔6) are perfectly complementary! Like two frequency-matched optical microcavities locking into instantaneous sympathetic resonance.'
    },
    chemInsight: {
      zh: '恰似分子识别中的锁钥互补与氢键配对（如DNA碱基互补），电荷与空间构型精准契合而自发结合。',
      en: 'Mirrors lock-and-key molecular recognition and complementary base pairing—opposing charges and geometries attract into effortless union.'
    },
    astroInsight: {
      zh: '如月球与海洋之间的引潮感应：相隔三十八万公里，却以无声引力牵动潮汐日夜呼吸。',
      en: 'Like lunar gravity stirring Earth’s oceans across 384,000 kilometers—silent, wireless attraction orchestrating daily tidal breath.'
    }
  },
  {
    id: 32,
    unicode: '䷟',
    name: { zh: '恒', en: 'Heng · Enduring Rhythm' },
    pinyin: 'Héng',
    subtitle: { zh: '雷风相与 · 动态守恒', en: 'Thunder Over Wind · Sustained Oscillation' },
    upper: 'zhen',
    lower: 'xun',
    essence: {
      zh: '雷动于上、风散于下，彼此相辅相成，揭示真正的“恒久”不是僵死不变，而是在持续循环中保持方向与节奏。',
      en: 'Thunder paired with steady wind—revealing that endurance is never rigid stasis, but a self-sustaining dynamic cycle anchored in direction.'
    },
    meaning: {
      zh: '万物唯有持续运动才能长久：就像心跳与四季，既需要不变的价值核心（立不易方），又需要随境微调的灵活节律（终则有始）。',
      en: 'Lasting stability lives through motion—like a steady heartbeat or returning seasons, blending an unwavering core compass with continuous renewal.'
    },
    judgment: {
      zh: '亨，无咎，利贞，利有攸往：在稳固节奏中持续演进，行稳致远。',
      en: 'Smooth endurance without error—steadfast rhythm empowers long-range journeys.'
    },
    image: {
      zh: '雷风，恒；君子以立不易方。',
      en: 'Thunder and wind sustain one another; the wise stand firm in their core orientation.'
    },
    opticsInsight: {
      zh: '三对爻位亦全数阴阳相应！震脉冲与巽衍射波互为反馈回路，恰如稳频激光器中的自持简谐振荡，输出极高时间相干性的恒定光波。',
      en: 'All three inner-outer pairs resonate in complementary harmony! Impulse and diffusion form a self-stabilizing feedback loop like a frequency-locked continuous oscillator.'
    },
    chemInsight: {
      zh: '对应非平衡稳态（耗散结构）与化学振荡反应（如BZ振荡）：体系借由持续物质能量交换维持长久稳定的节律。',
      en: 'Embodies a non-equilibrium steady state—a living dissipative rhythm maintained through continuous, balanced exchange of energy and matter.'
    },
    astroInsight: {
      zh: '如日月得天而能久照、四时变化而能久成：角动量守恒令行星在数十亿年间周而复始、历久弥新。',
      en: 'Mirrors conservation of angular momentum keeping planets orbiting in graceful, unbroken rhythm across billions of years.'
    }
  }
];
