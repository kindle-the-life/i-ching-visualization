import * as THREE from "three";

const BOX = new THREE.BoxGeometry(1, 1, 1);

export interface HexMeshOpts {
  /** number of lines (3 = trigram, 6 = hexagram) */
  n?: number;
  width?: number;
  thick?: number;
  gap?: number;
  depth?: number;
  /** width of the break in a yin line, as a fraction of total width */
  gapFrac?: number;
}

/**
 * A stack of n bars. Line 0 is the bottom line. A yang line is a solid bar,
 * a yin line is a bar split in two. `yin` values animate smoothly 0 → 1,
 * so a line can visibly "break" or "fuse" when it changes.
 */
export class HexagramMesh {
  readonly group = new THREE.Group();
  readonly inner = new THREE.Group();
  readonly n: number;
  readonly W: number;
  readonly T: number;
  readonly G: number;
  readonly D: number;
  readonly gapW: number;
  yin: number[];
  target: number[];
  mats: THREE.MeshStandardMaterial[] = [];
  private left: THREE.Mesh[] = [];
  private right: THREE.Mesh[] = [];
  private op = 1;
  opTarget = 1;
  private lineColors: THREE.Color[] = [];

  constructor(o: HexMeshOpts = {}) {
    this.n = o.n ?? 6;
    this.W = o.width ?? 1;
    this.T = o.thick ?? 0.13;
    this.G = o.gap ?? 0.065;
    this.D = o.depth ?? 0.13;
    this.gapW = this.W * (o.gapFrac ?? 0.26);
    this.yin = new Array(this.n).fill(0);
    this.target = new Array(this.n).fill(0);
    this.group.add(this.inner);
    for (let i = 0; i < this.n; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.38,
        metalness: 0.25,
        emissive: 0x000000,
      });
      this.mats.push(mat);
      this.lineColors.push(new THREE.Color(0xffffff));
      const y = (i - (this.n - 1) / 2) * (this.T + this.G);
      const l = new THREE.Mesh(BOX, mat);
      const r = new THREE.Mesh(BOX, mat);
      for (const m of [l, r]) {
        m.position.y = y;
        m.scale.y = this.T;
        m.scale.z = this.D;
        this.inner.add(m);
      }
      this.left.push(l);
      this.right.push(r);
    }
    this.layout();
  }

  /** total height of the stack */
  get height() {
    return this.n * this.T + (this.n - 1) * this.G;
  }

  lineY(i: number) {
    return (i - (this.n - 1) / 2) * (this.T + this.G);
  }

  /** bits: bottom → top, '1' = yang */
  setBits(bits: string, instant = false) {
    for (let i = 0; i < this.n; i++) {
      this.target[i] = bits[i] === "1" ? 0 : 1;
      if (instant) this.yin[i] = this.target[i];
    }
    this.layout();
  }

  private layout() {
    for (let i = 0; i < this.n; i++) {
      const gw = this.gapW * this.yin[i];
      const lw = (this.W - gw) / 2;
      this.left[i].scale.x = lw;
      this.left[i].position.x = -(gw / 2 + lw / 2);
      this.right[i].scale.x = lw;
      this.right[i].position.x = gw / 2 + lw / 2;
    }
  }

  setColor(i: number, color: THREE.ColorRepresentation, glow = 0.4) {
    const m = this.mats[i];
    this.lineColors[i].set(color);
    m.color.copy(this.lineColors[i]);
    m.emissive.copy(this.lineColors[i]).multiplyScalar(glow);
  }

  setAllColor(color: THREE.ColorRepresentation, glow = 0.4) {
    for (let i = 0; i < this.n; i++) this.setColor(i, color, glow);
  }

  /** colour each line depending on whether it is yang or yin (as of the current target) */
  setYinYangColors(yang: THREE.ColorRepresentation, yin: THREE.ColorRepresentation, glow = 0.4) {
    for (let i = 0; i < this.n; i++) this.setColor(i, this.target[i] === 0 ? yang : yin, glow);
  }

  setOpacityNow(o: number) {
    this.op = o;
    this.opTarget = o;
    this.applyOpacity();
  }

  private applyOpacity() {
    const transparent = this.op < 0.995;
    for (const m of this.mats) {
      m.transparent = transparent;
      m.opacity = this.op;
      m.depthWrite = !transparent || this.op > 0.5;
    }
  }

  update(dt: number) {
    let changed = false;
    const k = 1 - Math.exp(-dt * 11);
    for (let i = 0; i < this.n; i++) {
      const d = this.target[i] - this.yin[i];
      if (Math.abs(d) > 0.002) {
        this.yin[i] += d * k;
        changed = true;
      } else if (d !== 0) {
        this.yin[i] = this.target[i];
        changed = true;
      }
    }
    if (changed) this.layout();
    const od = this.opTarget - this.op;
    if (Math.abs(od) > 0.003) {
      this.op += od * (1 - Math.exp(-dt * 8));
      this.applyOpacity();
    } else if (od !== 0) {
      this.op = this.opTarget;
      this.applyOpacity();
    }
  }

  dispose() {
    this.mats.forEach((m) => m.dispose());
  }
}
