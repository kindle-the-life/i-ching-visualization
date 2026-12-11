import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  HEXAGRAMS,
  HEXAGRAM_BY_ID,
  HYPERCUBE_EDGES,
  computeTopologyPositions
} from '../utils/ichingMath';
import {
  HexagramComputed,
  Locale,
  RelationType,
  TopologyMode,
  Vec3
} from '../types/iching';
import { UI_COPY } from '../data/i18n';
import { TRIGRAMS, TRIGRAM_ORDER_FUXI } from '../data/trigrams';

interface Scene3DProps {
  topology: TopologyMode;
  locale: Locale;
  selectedId: number | null;
  hoveredId: number | null;
  previewTargetId: number | null;
  activeRelations: Record<RelationType, boolean>;
  cameraResetTrigger: number;
  onSelect: (id: number | null) => void;
  onHover: (id: number | null) => void;
}

interface NodeVisual {
  id: number;
  hex: HexagramComputed;
  group: THREE.Group;
  facingGroup: THREE.Group;
  shellMesh: THREE.Mesh;
  shellMat: THREE.MeshStandardMaterial;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  haloMesh: THREE.Mesh;
  haloMat: THREE.MeshBasicMaterial;
  barMats: THREE.MeshBasicMaterial[];
  labelSprite: THREE.Sprite;
  labelMat: THREE.SpriteMaterial;
  hitMesh: THREE.Mesh;
  currentPos: THREE.Vector3;
  startPos: THREE.Vector3;
  targetPos: THREE.Vector3;
}

interface BeamVisual {
  curve: THREE.QuadraticBezierCurve3;
  line: THREE.Line;
  photon: THREE.Mesh;
  speed: number;
  phase: number;
  targetId: number;
}

function createLabelTexture(
  hex: HexagramComputed,
  locale: Locale,
  emphasized = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const shortEn = hex.name.en.split('·')[0].trim();
    const primaryTitle =
      locale === 'zh'
        ? `${String(hex.id).padStart(2, '0')} ${hex.name.zh}`
        : `${String(hex.id).padStart(2, '0')} ${shortEn}`;
    const subLabel =
      locale === 'zh'
        ? `${hex.upperTrigram.nature.zh}${hex.lowerTrigram.nature.zh}`
        : `${hex.upperTrigram.nature.en}/${hex.lowerTrigram.nature.en}`;

    // Subtle pill backing for crisp readability over 3D beams
    ctx.fillStyle = emphasized ? 'rgba(10, 14, 24, 0.82)' : 'rgba(8, 11, 19, 0.45)';
    ctx.beginPath();
    ctx.roundRect(22, 16, 212, 64, 16);
    ctx.fill();

    if (emphasized) {
      ctx.strokeStyle = 'rgba(232, 184, 102, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = emphasized
      ? '600 28px "Noto Serif SC", "Inter", serif'
      : '500 25px "Noto Serif SC", "Inter", serif';
    ctx.fillStyle = emphasized ? '#F8E6C0' : '#DCE2EE';
    ctx.fillText(primaryTitle, 128, 39);

    ctx.font = '400 17px "JetBrains Mono", "Noto Sans SC", monospace';
    ctx.fillStyle = emphasized ? '#8AD9D4' : '#8D98AD';
    ctx.fillText(subLabel, 128, 65);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createAxisCaptionSprite(
  text: string,
  color = '#CBB282',
  scaleW = 5.4
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '500 28px "JetBrains Mono", "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, 256, 48);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scaleW, scaleW * (96 / 512), 1);
  return sprite;
}

function createSoftGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      2,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(255, 244, 214, 0.55)');
    grad.addColorStop(0.65, 'rgba(120, 210, 205, 0.14)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function getCameraHomeForTopology(mode: TopologyMode): { pos: THREE.Vector3; target: THREE.Vector3 } {
  switch (mode) {
    case 'matrix':
      return { pos: new THREE.Vector3(0, 20.5, 22.5), target: new THREE.Vector3(0, 0, 0) };
    case 'hypercube':
      return { pos: new THREE.Vector3(21, 9.5, 24), target: new THREE.Vector3(0, 0, 0) };
    case 'prism':
      return { pos: new THREE.Vector3(0, 7.5, 31), target: new THREE.Vector3(0, 0, 0) };
    case 'armillary':
    default:
      return { pos: new THREE.Vector3(0, 12.5, 29.5), target: new THREE.Vector3(0, 0, 0) };
  }
}

export const Scene3D: React.FC<Scene3DProps> = ({
  topology,
  locale,
  selectedId,
  hoveredId,
  previewTargetId,
  activeRelations,
  cameraResetTrigger,
  onSelect,
  onHover
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Refs to keep latest props accessible inside Three.js event & animation loops
  const propsRef = useRef({
    topology,
    locale,
    selectedId,
    hoveredId,
    previewTargetId,
    activeRelations,
    onSelect,
    onHover
  });
  propsRef.current = {
    topology,
    locale,
    selectedId,
    hoveredId,
    previewTargetId,
    activeRelations,
    onSelect,
    onHover
  };

  // Persistent Three.js handles across prop updates
  const engineRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    controls: OrbitControls;
    nodes: Map<number, NodeVisual>;
    hitMeshes: THREE.Mesh[];
    beamsGroup: THREE.Group;
    seqLine: THREE.Line | null;
    hypercubeLattice: THREE.LineSegments | null;
    scaffolds: Record<TopologyMode, THREE.Group>;
    activeBeams: BeamVisual[];
    morphProgress: number;
    camFlight: {
      active: boolean;
      progress: number;
      startPos: THREE.Vector3;
      endPos: THREE.Vector3;
      startTarget: THREE.Vector3;
      endTarget: THREE.Vector3;
    };
    rebuildBeams: () => void;
    updateNodeHighlights: () => void;
    updateLabels: (loc: Locale) => void;
    flyToHexagram: (id: number | null, topo: TopologyMode) => void;
  } | null>(null);

  // Initialize Three.js WebGL Observatory once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#06080E');
    scene.fog = new THREE.FogExp2('#06080E', 0.0115);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 220);
    const initialHome = getCameraHomeForTopology(propsRef.current.topology);
    camera.position.copy(initialHome.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.9;
    controls.panSpeed = 0.75;
    controls.minDistance = 4.5;
    controls.maxDistance = 64;
    controls.target.copy(initialHome.target);

    // Subtle atmospheric lighting
    const ambient = new THREE.AmbientLight(0xd9e3f5, 0.65);
    scene.add(ambient);

    const warmLight = new THREE.PointLight(0xf3c26f, 2.1, 90);
    warmLight.position.set(16, 22, 18);
    scene.add(warmLight);

    const coolLight = new THREE.PointLight(0x52c1bd, 1.8, 90);
    coolLight.position.set(-18, -12, -16);
    scene.add(coolLight);

    const coreLight = new THREE.PointLight(0x9b8afb, 1.0, 45);
    coreLight.position.set(0, 0, 0);
    scene.add(coreLight);

    // Starfield / ambient photon dust
    const particleCount = 1050;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color('#D9A55B'),
      new THREE.Color('#4FA9A4'),
      new THREE.Color('#9B8AFB'),
      new THREE.Color('#CFD8EA')
    ];
    for (let i = 0; i < particleCount; i++) {
      const r = 24 + Math.random() * 68;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pPositions[i * 3 + 1] = r * Math.cos(phi) * 0.75;
      pPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const col = palette[i % palette.length];
      pColors[i * 3] = col.r;
      pColors[i * 3 + 1] = col.g;
      pColors[i * 3 + 2] = col.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const glowTex = createSoftGlowTexture();
    const starMat = new THREE.PointsMaterial({
      size: 0.42,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // ---- Build Topology-Adaptive Calibration Scaffolds ----
    const scaffolds: Record<TopologyMode, THREE.Group> = {
      armillary: new THREE.Group(),
      matrix: new THREE.Group(),
      hypercube: new THREE.Group(),
      prism: new THREE.Group()
    };

    // 1. Armillary rings + subtle central optical core
    {
      const g = scaffolds.armillary;
      const ringMatGold = new THREE.MeshBasicMaterial({
        color: 0xd9a55b,
        transparent: true,
        opacity: 0.22
      });
      const ringMatTeal = new THREE.MeshBasicMaterial({
        color: 0x4fa9a4,
        transparent: true,
        opacity: 0.16
      });

      const eqRing = new THREE.Mesh(new THREE.TorusGeometry(13.8, 0.032, 10, 128), ringMatGold);
      eqRing.rotation.x = Math.PI / 2;
      g.add(eqRing);

      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.02, 8, 96), ringMatTeal);
      innerRing.rotation.x = Math.PI / 2;
      g.add(innerRing);

      const meridianA = new THREE.Mesh(new THREE.TorusGeometry(13.8, 0.018, 8, 120), ringMatTeal);
      meridianA.rotation.y = Math.PI / 4;
      g.add(meridianA);

      const meridianB = new THREE.Mesh(new THREE.TorusGeometry(13.8, 0.018, 8, 120), ringMatGold);
      meridianB.rotation.y = -Math.PI / 4;
      meridianB.rotation.x = Math.PI / 6;
      g.add(meridianB);

      // Subtle glowing center optical core (represents origin of polarity & interference)
      const coreGeo = new THREE.OctahedronGeometry(0.95, 2);
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0xe6c385,
        wireframe: true,
        transparent: true,
        opacity: 0.26
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.name = 'armillaryCore';
      g.add(coreMesh);

      const coreSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: 0xd9a55b,
          transparent: true,
          opacity: 0.34,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      coreSprite.scale.set(5.5, 5.5, 1);
      g.add(coreSprite);
    }

    // 2. 8x8 Matrix translucent floor grid + pure-hexagram diagonal
    {
      const g = scaffolds.matrix;
      const grid = new THREE.GridHelper(22, 8, 0xd9a55b, 0x2a3b54);
      grid.position.y = -3.4;
      const mats = Array.isArray(grid.material) ? grid.material : [grid.material];
      mats.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.28;
      });
      g.add(grid);

      const diagPts = [
        new THREE.Vector3(-10.5, -3.35, -10.5),
        new THREE.Vector3(10.5, -3.35, 10.5)
      ];
      const diagGeo = new THREE.BufferGeometry().setFromPoints(diagPts);
      const diagLine = new THREE.Line(
        diagGeo,
        new THREE.LineBasicMaterial({ color: 0xe8b866, transparent: true, opacity: 0.45 })
      );
      g.add(diagLine);
    }

    // 3. Hypercube Q6 orbital rings + full 192-edge wireframe lattice
    let hypercubeLattice: THREE.LineSegments | null = null;
    {
      const g = scaffolds.hypercube;
      const shells = [
        { y: -6.4, r: 5.8 },
        { y: -3.2, r: 9.8 },
        { y: 0.0, r: 12.2 },
        { y: 3.2, r: 9.8 },
        { y: 6.4, r: 5.8 }
      ];
      shells.forEach((s) => {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(s.r, 0.018, 8, 96),
          new THREE.MeshBasicMaterial({
            color: s.y >= 0 ? 0xd9a55b : 0x4fa9a4,
            transparent: true,
            opacity: 0.16
          })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = s.y;
        g.add(ring);
      });

      // Vertical polarity spine from Kun(0) to Qian(6)
      const spineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, -10.4, 0),
        new THREE.Vector3(0, 10.4, 0)
      ]);
      g.add(
        new THREE.Line(
          spineGeo,
          new THREE.LineBasicMaterial({ color: 0x9b8afb, transparent: true, opacity: 0.26 })
        )
      );

      // 192 Q6 Hypercube edges connecting every Hamming-1 pair
      const q6Pos = computeTopologyPositions('hypercube');
      const edgeVerts: number[] = [];
      for (const [a, b] of HYPERCUBE_EDGES) {
        const pa = q6Pos[a];
        const pb = q6Pos[b];
        edgeVerts.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z);
      }
      const latticeGeo = new THREE.BufferGeometry();
      latticeGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgeVerts, 3));
      hypercubeLattice = new THREE.LineSegments(
        latticeGeo,
        new THREE.LineBasicMaterial({
          color: 0x6783ab,
          transparent: true,
          opacity: 0.14
        })
      );
      g.add(hypercubeLattice);
    }

    // 4. Prism central mirror symmetry plane
    {
      const g = scaffolds.prism;
      const planeGeo = new THREE.PlaneGeometry(18, 22);
      const planeMat = new THREE.MeshBasicMaterial({
        color: 0x9b8afb,
        transparent: true,
        opacity: 0.055,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const mirrorPlane = new THREE.Mesh(planeGeo, planeMat);
      mirrorPlane.rotation.y = Math.PI / 2;
      g.add(mirrorPlane);

      const frameGeo = new THREE.EdgesGeometry(planeGeo);
      const frame = new THREE.LineSegments(
        frameGeo,
        new THREE.LineBasicMaterial({ color: 0x9b8afb, transparent: true, opacity: 0.28 })
      );
      frame.rotation.y = Math.PI / 2;
      g.add(frame);
    }

    // Bilingual spatial coordinate caption subgroups for each topology
    const captionGroups: Record<TopologyMode, THREE.Group> = {
      armillary: new THREE.Group(),
      matrix: new THREE.Group(),
      hypercube: new THREE.Group(),
      prism: new THREE.Group()
    };
    scaffolds.armillary.add(captionGroups.armillary);
    scaffolds.matrix.add(captionGroups.matrix);
    scaffolds.hypercube.add(captionGroups.hypercube);
    scaffolds.prism.add(captionGroups.prism);

    const rebuildScaffoldCaptions = (loc: Locale) => {
      // Dispose old caption sprites
      Object.values(captionGroups).forEach((cg) => {
        while (cg.children.length > 0) {
          const obj = cg.children[0];
          cg.remove(obj);
          if (obj instanceof THREE.Sprite) {
            obj.material.map?.dispose();
            obj.material.dispose();
          }
        }
      });

      // 1. Armillary cardinal solar/energy markers
      const armMarkers = [
        {
          pos: [0, 5.8, -16.8],
          text: loc === 'zh' ? '夏至 · 纯阳波峰 (乾 111111)' : 'SUMMER PEAK · QIAN (111111)',
          color: '#E8B866'
        },
        {
          pos: [0, -5.6, 16.8],
          text: loc === 'zh' ? '冬至 · 阴极来复 (坤/复)' : 'WINTER SOLSTICE · KUN / FU',
          color: '#5CCBC4'
        },
        {
          pos: [-17.2, 0.4, 0],
          text: loc === 'zh' ? '阳升半周 · 晨春渐长' : 'ASCENDING YANG HALF',
          color: '#D9C08B'
        },
        {
          pos: [17.2, 0.4, 0],
          text: loc === 'zh' ? '阴生半周 · 秋收蓄藏' : 'DESCENDING YIN HALF',
          color: '#7CC6C2'
        }
      ];
      armMarkers.forEach((m) => {
        const sp = createAxisCaptionSprite(m.text, m.color, 6.2);
        sp.position.set(m.pos[0], m.pos[1], m.pos[2]);
        captionGroups.armillary.add(sp);
      });

      // 2. 8x8 Matrix Trigram X (Lower) & Z (Upper) axis labels
      const spacing = 2.75;
      TRIGRAM_ORDER_FUXI.forEach((tKey, idx) => {
        const tr = TRIGRAMS[tKey];
        const coord = (idx - 3.5) * spacing;
        const label =
          loc === 'zh'
            ? `${tr.symbol} ${tr.name.zh}·${tr.nature.zh}`
            : `${tr.symbol} ${tr.nature.en}`;

        const xSprite = createAxisCaptionSprite(label, tr.optics.colorHex, 3.2);
        xSprite.position.set(coord, -3.0, 12.6);
        captionGroups.matrix.add(xSprite);

        const zSprite = createAxisCaptionSprite(label, tr.optics.colorHex, 3.2);
        zSprite.position.set(-12.9, -3.0, coord);
        captionGroups.matrix.add(zSprite);
      });

      const xAxisTitle = createAxisCaptionSprite(
        loc === 'zh' ? 'X 轴 · 下卦（内源波）→' : 'X-AXIS · LOWER TRIGRAM (INNER WAVE) →',
        '#E5BF78',
        6.8
      );
      xAxisTitle.position.set(0, -3.2, 14.4);
      captionGroups.matrix.add(xAxisTitle);

      const zAxisTitle = createAxisCaptionSprite(
        loc === 'zh' ? 'Z 轴 · 上卦（外场波）' : 'Z-AXIS · UPPER TRIGRAM (OUTER FIELD)',
        '#69C7C1',
        6.8
      );
      zAxisTitle.position.set(-15.5, -3.2, 0);
      captionGroups.matrix.add(zAxisTitle);

      // 3. Hypercube Q6 Binomial Energy Shell labels
      const q6Labels = [
        { y: 11.4, text: loc === 'zh' ? '能级 k=6 · 纯阳顶极 (1态)' : 'SHELL k=6 · PURE YANG (1)', color: '#E8B866' },
        { y: 0.4, x: 14.8, text: loc === 'zh' ? '能级 k=3 · 阴阳平衡带 (20态)' : 'SHELL k=3 · EQUILIBRIUM (20)', color: '#B4A9FB' },
        { y: -11.4, text: loc === 'zh' ? '能级 k=0 · 纯阴基底 (1态)' : 'SHELL k=0 · PURE YIN (1)', color: '#5CCBC4' }
      ];
      q6Labels.forEach((l) => {
        const sp = createAxisCaptionSprite(l.text, l.color, 6.2);
        sp.position.set(l.x ?? 0, l.y, 0);
        captionGroups.hypercube.add(sp);
      });

      // 4. Prism Chiral Mirror Symmetry labels
      const prismTop = createAxisCaptionSprite(
        loc === 'zh' ? '光学镜面对称轴 · 8 个回文不变卦' : 'MIRROR SYMMETRY AXIS · 8 PALINDROMIC STATES',
        '#B4A9FB',
        7.8
      );
      prismTop.position.set(0, 12.0, 0);
      captionGroups.prism.add(prismTop);

      const prismLeft = createAxisCaptionSprite(
        loc === 'zh' ? '← 左手性态（综卦互为镜像）' : '← LEFT CHIRAL DUALS',
        '#D9A55B',
        6.0
      );
      prismLeft.position.set(-10.5, 11.2, 0);
      captionGroups.prism.add(prismLeft);

      const prismRight = createAxisCaptionSprite(
        loc === 'zh' ? '右手性态（180° 倒置）→' : 'RIGHT CHIRAL DUALS →',
        '#5CCBC4',
        6.0
      );
      prismRight.position.set(10.5, 11.2, 0);
      captionGroups.prism.add(prismRight);
    };

    rebuildScaffoldCaptions(propsRef.current.locale);

    Object.entries(scaffolds).forEach(([key, grp]) => {
      grp.visible = key === propsRef.current.topology;
      scene.add(grp);
    });

    // ---- Build 64 Sculpted 3D Hexagram Optical Totems ----
    const initialPositions = computeTopologyPositions(propsRef.current.topology);
    const nodes = new Map<number, NodeVisual>();
    const hitMeshes: THREE.Mesh[] = [];

    const shellGeo = new THREE.CylinderGeometry(0.56, 0.56, 1.56, 6, 1, false);
    const ringGeo = new THREE.RingGeometry(0.62, 0.72, 32);
    const haloGeo = new THREE.RingGeometry(0.78, 0.94, 36);
    const yangBarGeo = new THREE.BoxGeometry(0.76, 0.085, 0.085);
    const yinSegGeo = new THREE.BoxGeometry(0.31, 0.085, 0.085);
    const hitGeo = new THREE.CylinderGeometry(0.88, 0.88, 1.95, 8);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    for (const hex of HEXAGRAMS) {
      const group = new THREE.Group();
      const posObj: Vec3 = initialPositions[hex.id];
      const posVec = new THREE.Vector3(posObj.x, posObj.y, posObj.z);
      group.position.copy(posVec);

      const accent = new THREE.Color(hex.accentColor);

      // Translucent faceted quartz-obsidian crystal housing
      const shellMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#131B2E'),
        emissive: accent.clone().multiplyScalar(0.28),
        roughness: 0.22,
        metalness: 0.35,
        transparent: true,
        opacity: 0.44
      });
      const shellMesh = new THREE.Mesh(shellGeo, shellMat);
      group.add(shellMesh);

      // Spectral base ring
      const ringMat = new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.62,
        side: THREE.DoubleSide
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.y = -0.82;
      group.add(ringMesh);

      // Expandable highlight halo ring
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xf7d897,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.rotation.x = -Math.PI / 2;
      haloMesh.position.y = -0.82;
      group.add(haloMesh);

      // Facing sub-group holds the 6 luminous Yao optical light-bars so they always face viewer cleanly
      const facingGroup = new THREE.Group();
      const barMats: THREE.MeshBasicMaterial[] = [];

      for (let i = 0; i < 6; i++) {
        const bit = hex.lines[i];
        const y = -0.52 + i * 0.208;
        const barMat = new THREE.MeshBasicMaterial({
          color: bit === 1 ? 0xf3cb7d : 0x5ccbc4,
          transparent: true,
          opacity: 0.96
        });
        barMats.push(barMat);

        if (bit === 1) {
          const bar = new THREE.Mesh(yangBarGeo, barMat);
          bar.position.set(0, y, 0.34);
          facingGroup.add(bar);
        } else {
          const leftSeg = new THREE.Mesh(yinSegGeo, barMat);
          leftSeg.position.set(-0.225, y, 0.34);
          const rightSeg = new THREE.Mesh(yinSegGeo, barMat);
          rightSeg.position.set(0.225, y, 0.34);
          facingGroup.add(leftSeg);
          facingGroup.add(rightSeg);
        }
      }
      group.add(facingGroup);

      // Floating billboard label
      const labelTex = createLabelTexture(hex, propsRef.current.locale, false);
      const labelMat = new THREE.SpriteMaterial({
        map: labelTex,
        transparent: true,
        opacity: 0.62,
        depthWrite: false
      });
      const labelSprite = new THREE.Sprite(labelMat);
      labelSprite.position.set(0, 1.24, 0);
      labelSprite.scale.set(2.35, 0.88, 1);
      group.add(labelSprite);

      // Generous invisible raycast hitbox
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData.hexagramId = hex.id;
      group.add(hitMesh);
      hitMeshes.push(hitMesh);

      scene.add(group);

      nodes.set(hex.id, {
        id: hex.id,
        hex,
        group,
        facingGroup,
        shellMesh,
        shellMat,
        ringMesh,
        ringMat,
        haloMesh,
        haloMat,
        barMats,
        labelSprite,
        labelMat,
        hitMesh,
        currentPos: posVec.clone(),
        startPos: posVec.clone(),
        targetPos: posVec.clone()
      });
    }

    // ---- Dynamic Optical Relationship Beams Group ----
    const beamsGroup = new THREE.Group();
    scene.add(beamsGroup);
    let activeBeams: BeamVisual[] = [];
    let seqLine: THREE.Line | null = null;

    const photonGeo = new THREE.SphereGeometry(0.14, 12, 12);

    const clearBeams = () => {
      while (beamsGroup.children.length > 0) {
        const child = beamsGroup.children[0];
        beamsGroup.remove(child);
        if (child instanceof THREE.Line || child instanceof THREE.Mesh) {
          if (child.geometry !== photonGeo) {
            child.geometry.dispose();
          }
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => m.dispose());
          } else {
            child.material.dispose();
          }
        }
      }
      activeBeams = [];
      seqLine = null;
    };

    const addBeam = (
      fromId: number,
      toId: number,
      colorHex: string,
      arcLift: number,
      isEmphasized: boolean,
      speed: number
    ) => {
      const fromNode = nodes.get(fromId);
      const toNode = nodes.get(toId);
      if (!fromNode || !toNode) return;

      const p0 = fromNode.currentPos.clone();
      const p2 = toNode.currentPos.clone();

      if (fromId === toId) {
        // Self-symmetric palindromic mirror loop around the prism!
        const loopGeo = new THREE.TorusGeometry(1.18, isEmphasized ? 0.045 : 0.025, 10, 48);
        const loopMat = new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: isEmphasized ? 0.95 : 0.65
        });
        const loop = new THREE.Mesh(loopGeo, loopMat);
        loop.position.copy(p0);
        loop.rotation.x = Math.PI / 3;
        beamsGroup.add(loop);
        return;
      }

      const mid = p0.clone().add(p2).multiplyScalar(0.5);
      const dist = p0.distanceTo(p2);
      // Graceful curved elevation away from origin or upward
      const liftDir = mid.length() > 0.5 ? mid.clone().normalize() : new THREE.Vector3(0, 1, 0);
      mid.addScaledVector(liftDir, Math.min(dist * 0.16, 2.4) * arcLift);
      mid.y += Math.min(dist * 0.14, 2.8) * Math.abs(arcLift);

      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
      const points = curve.getPoints(44);
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      const mat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: isEmphasized ? 0.96 : 0.58
      });
      const line = new THREE.Line(geo, mat);
      beamsGroup.add(line);

      // Animated traveling photon pulse along the curve
      const pMat = new THREE.MeshBasicMaterial({
        color: isEmphasized ? 0xffffff : colorHex,
        transparent: true,
        opacity: isEmphasized ? 1.0 : 0.9
      });
      const photon = new THREE.Mesh(photonGeo, pMat);
      if (isEmphasized) photon.scale.setScalar(1.45);
      beamsGroup.add(photon);

      activeBeams.push({
        curve,
        line,
        photon,
        speed,
        phase: Math.random(),
        targetId: toId
      });
    };

    const rebuildBeams = () => {
      clearBeams();
      const { selectedId: sel, hoveredId: hov, activeRelations: rels, previewTargetId: preview } =
        propsRef.current;

      // Optional King Wen Sequential narrative ribbon (#1 -> #64)
      if (rels.seq) {
        const seqPts: THREE.Vector3[] = [];
        for (let i = 1; i <= 64; i++) {
          const n = nodes.get(i);
          if (n) seqPts.push(n.currentPos.clone());
        }
        const seqGeo = new THREE.BufferGeometry().setFromPoints(seqPts);
        const seqMat = new THREE.LineBasicMaterial({
          color: UI_COPY.relations.seq.color,
          transparent: true,
          opacity: sel ? 0.18 : 0.36
        });
        seqLine = new THREE.Line(seqGeo, seqMat);
        beamsGroup.add(seqLine);
      }

      const focusId = sel ?? hov;
      if (!focusId) return;

      const hex = HEXAGRAM_BY_ID[focusId];
      if (!hex) return;

      if (rels.cuo) {
        addBeam(
          focusId,
          hex.cuoId,
          UI_COPY.relations.cuo.color,
          0.7,
          preview === hex.cuoId,
          0.36
        );
      }
      if (rels.zong) {
        addBeam(
          focusId,
          hex.zongId,
          UI_COPY.relations.zong.color,
          1.15,
          preview === hex.zongId,
          0.42
        );
      }
      if (rels.hu) {
        addBeam(
          focusId,
          hex.huId,
          UI_COPY.relations.hu.color,
          -0.8,
          preview === hex.huId,
          0.48
        );
      }
      if (rels.zhi) {
        hex.zhiIds.forEach((nId, idx) => {
          addBeam(
            focusId,
            nId,
            UI_COPY.relations.zhi.color,
            0.35 + (idx % 3) * 0.15,
            preview === nId,
            0.55 + idx * 0.04
          );
        });
      }
    };

    const updateNodeHighlights = () => {
      const { selectedId: sel, hoveredId: hov, activeRelations: rels, previewTargetId: preview } =
        propsRef.current;
      const focusId = sel ?? hov;
      const connectedIds = new Set<number>();

      if (focusId) {
        const hex = HEXAGRAM_BY_ID[focusId];
        if (hex) {
          if (rels.cuo) connectedIds.add(hex.cuoId);
          if (rels.zong) connectedIds.add(hex.zongId);
          if (rels.hu) connectedIds.add(hex.huId);
          if (rels.zhi) hex.zhiIds.forEach((id) => connectedIds.add(id));
        }
      }

      nodes.forEach((n) => {
        const isSelected = n.id === sel;
        const isHovered = n.id === hov;
        const isPreview = n.id === preview;
        const isConnected = connectedIds.has(n.id);
        const hasFocus = focusId !== null;

        const targetScale = isSelected
          ? 1.38
          : isPreview || isHovered
          ? 1.24
          : isConnected
          ? 1.08
          : hasFocus
          ? 0.88
          : 1.0;
        n.group.scale.setScalar(targetScale);

        const accent = new THREE.Color(n.hex.accentColor);
        if (isSelected || isHovered || isPreview) {
          n.shellMat.opacity = 0.72;
          n.shellMat.emissive.copy(accent).multiplyScalar(0.75);
          n.ringMat.opacity = 0.98;
          n.haloMat.opacity = 0.78;
          n.labelMat.opacity = 1.0;
          n.barMats.forEach((m) => (m.opacity = 1.0));
        } else if (isConnected) {
          n.shellMat.opacity = 0.56;
          n.shellMat.emissive.copy(accent).multiplyScalar(0.45);
          n.ringMat.opacity = 0.82;
          n.haloMat.opacity = 0.3;
          n.labelMat.opacity = 0.92;
          n.barMats.forEach((m) => (m.opacity = 0.96));
        } else if (hasFocus) {
          n.shellMat.opacity = 0.18;
          n.shellMat.emissive.copy(accent).multiplyScalar(0.1);
          n.ringMat.opacity = 0.22;
          n.haloMat.opacity = 0.0;
          n.labelMat.opacity = 0.22;
          n.barMats.forEach((m) => (m.opacity = 0.34));
        } else {
          n.shellMat.opacity = 0.44;
          n.shellMat.emissive.copy(accent).multiplyScalar(0.28);
          n.ringMat.opacity = 0.62;
          n.haloMat.opacity = 0.0;
          n.labelMat.opacity = 0.62;
          n.barMats.forEach((m) => (m.opacity = 0.94));
        }
      });
    };

    const updateLabels = (loc: Locale) => {
      const sel = propsRef.current.selectedId;
      nodes.forEach((n) => {
        const oldMap = n.labelMat.map;
        const newTex = createLabelTexture(n.hex, loc, n.id === sel);
        n.labelMat.map = newTex;
        n.labelMat.needsUpdate = true;
        if (oldMap) oldMap.dispose();
      });
      rebuildScaffoldCaptions(loc);
    };

    const camFlight = {
      active: false,
      progress: 1,
      startPos: camera.position.clone(),
      endPos: camera.position.clone(),
      startTarget: controls.target.clone(),
      endTarget: controls.target.clone()
    };

    const flyToHexagram = (id: number | null, topo: TopologyMode) => {
      camFlight.startPos.copy(camera.position);
      camFlight.startTarget.copy(controls.target);

      if (id === null) {
        const home = getCameraHomeForTopology(topo);
        camFlight.endPos.copy(home.pos);
        camFlight.endTarget.copy(home.target);
      } else {
        const node = nodes.get(id);
        if (!node) return;
        const targetPos = node.targetPos.clone();

        // Keep viewing direction natural (from outside looking smoothly at the prism)
        const outward =
          targetPos.length() > 1.2
            ? targetPos.clone().normalize()
            : camera.position.clone().sub(targetPos).normalize();
        const viewDist = 11.5;
        const desiredCamPos = targetPos
          .clone()
          .addScaledVector(outward, viewDist)
          .add(new THREE.Vector3(0, 3.2, 0));

        // Slightly shift look-target right on wide desktop screens so prism sits left-of-drawer
        const isDesktop = window.innerWidth >= 1024;
        const offsetTarget = targetPos.clone();
        if (isDesktop) {
          const forward = targetPos.clone().sub(desiredCamPos).normalize();
          const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
          offsetTarget.addScaledVector(right, 2.35);
        }

        camFlight.endPos.copy(desiredCamPos);
        camFlight.endTarget.copy(offsetTarget);
      }

      camFlight.progress = 0;
      camFlight.active = true;
    };

    // Cancel camera autopilot gracefully if user manually interacts
    const onControlStart = () => {
      camFlight.active = false;
    };
    controls.addEventListener('start', onControlStart);

    // ---- Pointer Raycasting (Hover & Click with drag threshold) ----
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHovered: number | null = null;

    const getHitHexagramId = (clientX: number, clientY: number): number | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        return (hits[0].object.userData.hexagramId as number) ?? null;
      }
      return null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const id = getHitHexagramId(e.clientX, e.clientY);
      renderer.domElement.style.cursor = id !== null ? 'pointer' : 'grab';
      if (id !== lastHovered) {
        lastHovered = id;
        propsRef.current.onHover(id);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return; // Ignore orbit drags
      const id = getHitHexagramId(e.clientX, e.clientY);
      if (id !== null) {
        propsRef.current.onSelect(id);
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    // Handle Resize cleanly
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    engineRef.current = {
      scene,
      camera,
      renderer,
      controls,
      nodes,
      hitMeshes,
      beamsGroup,
      seqLine,
      hypercubeLattice,
      scaffolds,
      activeBeams,
      morphProgress: 1,
      camFlight,
      rebuildBeams,
      updateNodeHighlights,
      updateLabels,
      flyToHexagram
    };

    // ---- Main Animation Loop ----
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const eng = engineRef.current;
      if (!eng) return;

      // 1. Smooth topology position morphing (cubic ease-in-out)
      if (eng.morphProgress < 1) {
        eng.morphProgress = Math.min(1, eng.morphProgress + dt * 1.15);
        const t = eng.morphProgress;
        const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        nodes.forEach((n) => {
          n.currentPos.lerpVectors(n.startPos, n.targetPos, ease);
          n.group.position.copy(n.currentPos);
        });
        // Keep active optical arcs synced during morph
        if (propsRef.current.selectedId || propsRef.current.hoveredId || propsRef.current.activeRelations.seq) {
          rebuildBeams();
        }
      }

      // 2. Smooth camera flight interpolation
      if (camFlight.active) {
        camFlight.progress = Math.min(1, camFlight.progress + dt * 1.35);
        const t = camFlight.progress;
        const ease = 1 - Math.pow(1 - t, 3);
        camera.position.lerpVectors(camFlight.startPos, camFlight.endPos, ease);
        controls.target.lerpVectors(camFlight.startTarget, camFlight.endTarget, ease);
        if (camFlight.progress >= 1) {
          camFlight.active = false;
        }
      }

      // 3. Subtle ambient breathing, Yao billboard facing & armillary core drift
      starField.rotation.y = elapsed * 0.012;
      const armCore = scaffolds.armillary.getObjectByName('armillaryCore');
      if (armCore) {
        armCore.rotation.y = elapsed * 0.25;
        armCore.rotation.x = Math.sin(elapsed * 0.35) * 0.25;
      }

      const sel = propsRef.current.selectedId;
      nodes.forEach((n) => {
        // Gentle float when settled
        if (eng.morphProgress >= 1) {
          n.group.position.y =
            n.currentPos.y + Math.sin(elapsed * 1.2 + n.id * 0.45) * 0.08;
        }
        // Keep the 6 luminous light-bars always facing horizontally toward the camera!
        const dx = camera.position.x - n.group.position.x;
        const dz = camera.position.z - n.group.position.z;
        n.facingGroup.rotation.y = Math.atan2(dx, dz);

        // Pulse highlight halo on selected node
        if (n.id === sel) {
          const pulse = 1 + Math.sin(elapsed * 3.4) * 0.14;
          n.haloMesh.scale.set(pulse, pulse, 1);
        } else {
          n.haloMesh.scale.set(1, 1, 1);
        }
      });

      // 4. Animate traveling photons along active optical relationship beams
      for (const beam of activeBeams) {
        beam.phase = (beam.phase + dt * beam.speed) % 1;
        const pt = beam.curve.getPoint(beam.phase);
        beam.photon.position.copy(pt);
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('resize', handleResize);
      clearBeams();
      photonGeo.dispose();
      controls.dispose();
      renderer.dispose();
      glowTex.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      engineRef.current = null;
    };
  }, []);

  // Morph 3D coordinates smoothly when topology changes
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;

    const newPositions = computeTopologyPositions(topology);
    eng.nodes.forEach((n) => {
      n.startPos.copy(n.currentPos);
      const target = newPositions[n.id];
      n.targetPos.set(target.x, target.y, target.z);
    });
    eng.morphProgress = 0;

    // Cross-switch calibration scaffolds
    Object.entries(eng.scaffolds).forEach(([key, grp]) => {
      grp.visible = key === topology;
    });

    // Glide camera cleanly to frame the new topology (or re-frame selected hexagram)
    eng.flyToHexagram(selectedId, topology);
  }, [topology]);

  // Update camera focus when selectedId changes
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.flyToHexagram(selectedId, topology);
    eng.updateNodeHighlights();
    eng.rebuildBeams();
    eng.updateLabels(locale);
  }, [selectedId]);

  // Explicit camera reset trigger
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng || cameraResetTrigger === 0) return;
    eng.flyToHexagram(null, topology);
  }, [cameraResetTrigger]);

  // Refresh beams & visual focus on hover, relation filters, or preview target
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.updateNodeHighlights();
    eng.rebuildBeams();
  }, [hoveredId, activeRelations, previewTargetId]);

  // Re-render crisp bilingual labels on locale switch
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.updateLabels(locale);
  }, [locale]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-full h-full touch-none select-none"
      aria-label="Interactive 3D 64 Hexagrams Spatial Observatory"
    />
  );
};
