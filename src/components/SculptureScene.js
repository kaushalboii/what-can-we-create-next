/**
 * Precision-Aligned Kinetic 3D Sculpture Engine (Three.js + RoomEnvironment IBL)
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 *
 * Pure mathematical solid/bevelled 3D geometries (zero dot-clouds, zero GLBs, zero images):
 *   Stage 0: Faceted Architectural Seed Core + 3 Aligned Gyroscopic Rings
 *   Stage 1: 12-Petal Bevelled Botanical Origami Blossom (hinges open 0% -> 100% in real time)
 *   Stage 2: 24x16 Kinetic Wave-Matrix Installation (ripples in real time on Fieldbook clicks)
 *   Stage 3: 9-Frame Aligned Perspective Archway Corridor
 *   Stage 4: Luminous Corner Monoliths Framing the Dark Footer Collaboration Box
 */

const THREE_BASE = 'https://cdn.jsdelivr.net/npm/three@0.170.0';
const THREE_CDN = `${THREE_BASE}/build/three.module.min.js`;
const ROOM_ENV_CDN = `${THREE_BASE}/examples/jsm/environments/RoomEnvironment.js`;

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

export class SculptureScene {
  constructor(canvas, { onStageChange } = {}) {
    this.canvas = canvas;
    this.onStageChange = onStageChange || (() => {});
    this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    this.scrollProgress = 0;
    this.bloomTarget = 0.38;
    this.bloomCurrent = 0.2;
    this.forcedStage = null;
    this.stageCurrent = 0;
    this.activeBucket = 0;
    this.isDark = false;
    this.ripple = { x: 0, z: 0, time: -10, strength: 0 };
    this.clockTime = 0;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.addEventListener('pointermove', (e) => {
      this.mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    window.addEventListener('pointerdown', (e) => {
      const wx = ((e.clientX / window.innerWidth) * 2 - 1) * 3.0;
      const wz = ((e.clientY / window.innerHeight) * 2 - 1) * 2.0;
      this.triggerRipple(wx, wz, 1.2);
    }, { passive: true });

    this._init();
  }

  setScrollState({ progress }) {
    this.scrollProgress = clamp01(progress);
  }

  setBloom(val) {
    this.bloomTarget = clamp01(val);
  }

  setStageMode(stageIndexOrNull) {
    this.forcedStage = stageIndexOrNull;
    this.triggerRipple(0, 0, 1.1);
  }

  setDarkTheme(dark) {
    this.isDark = Boolean(dark);
  }

  triggerRipple(x = 0, z = 0, strength = 1.0) {
    this.ripple = { x, z, time: this.clockTime, strength };
  }

  pulse(strength = 1.0) {
    this.triggerRipple((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.0, strength);
  }

  _resolveStageIndex() {
    if (this.forcedStage !== null) return this.forcedStage;
    const p = this.scrollProgress;
    if (this.isDark || p >= 0.78) return 4;
    if (p >= 0.54) return 3;
    if (p >= 0.3) return 2;
    if (p >= 0.14) return 1;
    return 0;
  }

  async _init() {
    try {
      const THREE = await import(THREE_CDN);
      await this._initThree(THREE);
    } catch {
      this._initFallback2D();
    }
  }

  async _initThree(THREE) {
    const renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.25, 8.6);
    camera.lookAt(0, 0, 0);

    try {
      const { RoomEnvironment } = await import(ROOM_ENV_CDN);
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environmentIntensity = 0.85;
    } catch {}

    scene.add(new THREE.AmbientLight(0xfffaf3, 0.9));
    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
    keyLight.position.set(6, 9, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdc5648, 1.5);
    rimLight.position.set(-7, -3, 4);
    scene.add(rimLight);

    // Shared crisp architectural materials
    const stoneMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6e0d8,
      roughness: 0.28,
      metalness: 0.08,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18
    });
    const darkMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e1f1f,
      roughness: 0.32,
      metalness: 0.35,
      clearcoat: 0.8
    });
    const coralMat = new THREE.MeshPhysicalMaterial({
      color: 0xdc5648,
      roughness: 0.24,
      metalness: 0.12,
      clearcoat: 0.9
    });
    const sageMat = new THREE.MeshPhysicalMaterial({
      color: 0x5c7d48,
      roughness: 0.35,
      metalness: 0.06,
      clearcoat: 0.5
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x1e1f1f,
      transparent: true,
      opacity: 0.26
    });

    // ------------------------------------------------------------------
    // STAGE 0: Precision Seed Core + 3 Aligned Gyroscopic Rings
    // ------------------------------------------------------------------
    const seedGroup = new THREE.Group();
    const coreGeo = new THREE.OctahedronGeometry(0.95, 0);
    const coreMesh = new THREE.Mesh(coreGeo, stoneMat);
    const coreEdges = new THREE.LineSegments(new THREE.EdgesGeometry(coreGeo), edgeMat);
    const innerSeed = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), coralMat);
    seedGroup.add(coreMesh, coreEdges, innerSeed);

    const rings = [1.55, 2.05, 2.55].map((r, idx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 12, 96), idx === 1 ? coralMat : darkMat);
      ring.rotation.set(idx * 0.55, idx * 0.4, 0);
      seedGroup.add(ring);
      return ring;
    });
    scene.add(seedGroup);

    // ------------------------------------------------------------------
    // STAGE 1: 12-Petal Bevelled Origami Blossom (Hinges Open Smoothly)
    // ------------------------------------------------------------------
    const blossomGroup = new THREE.Group();
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.quadraticCurveTo(0.42, 0.65, 0, 1.55);
    petalShape.quadraticCurveTo(-0.42, 0.65, 0, 0);

    const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 2
    });
    petalGeo.translate(0, 0.15, -0.03);

    const blossomCenter = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), coralMat);
    blossomGroup.add(blossomCenter);

    const petals = [];
    for (let i = 0; i < 12; i++) {
      const pivot = new THREE.Group();
      pivot.rotation.y = (i / 12) * Math.PI * 2;
      const mat = i % 3 === 0 ? coralMat : (i % 2 === 0 ? sageMat : stoneMat);
      const mesh = new THREE.Mesh(petalGeo, mat);
      const wire = new THREE.LineSegments(new THREE.EdgesGeometry(petalGeo), edgeMat);
      const holder = new THREE.Group();
      holder.add(mesh, wire);
      holder.position.y = 0.08;
      pivot.add(holder);
      blossomGroup.add(pivot);
      petals.push({ holder, layer: i % 2 });
    }
    blossomGroup.visible = false;
    scene.add(blossomGroup);

    // ------------------------------------------------------------------
    // STAGE 2: 24x14 Aligned Kinetic Wave-Matrix Sculpture (Ripples Live)
    // ------------------------------------------------------------------
    const matrixGroup = new THREE.Group();
    const cols = 22;
    const rows = 14;
    const totalBars = cols * rows;
    const barGeo = new THREE.BoxGeometry(0.24, 0.65, 0.24);
    const barMesh = new THREE.InstancedMesh(barGeo, stoneMat, totalBars);
    const barCoords = [];
    const barColor = new THREE.Color();

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const x = (c - (cols - 1) / 2) * 0.36;
        const z = (r - (rows - 1) / 2) * 0.36;
        barCoords.push({ x, z });
        const distCenter = Math.hypot(x, z);
        if (distCenter < 1.1) barColor.setHex(0xdc5648);
        else if (distCenter < 2.2) barColor.setHex(0x5c7d48);
        else barColor.setHex(0xdbd6d0);
        barMesh.setColorAt(idx, barColor);
      }
    }
    if (barMesh.instanceColor) barMesh.instanceColor.needsUpdate = true;
    matrixGroup.add(barMesh);
    matrixGroup.rotation.x = 0.55;
    matrixGroup.position.y = -0.35;
    matrixGroup.visible = false;
    scene.add(matrixGroup);

    // ------------------------------------------------------------------
    // STAGE 3: 9-Frame Aligned Perspective Archway Corridor
    // ------------------------------------------------------------------
    const archGroup = new THREE.Group();
    const arches = [];
    for (let i = 0; i < 9; i++) {
      const frameGeo = new THREE.TorusGeometry(1.75, 0.055, 6, 4);
      const mat = i % 3 === 0 ? coralMat : darkMat;
      const arch = new THREE.Mesh(frameGeo, mat);
      arch.rotation.z = Math.PI / 4 + i * 0.06;
      arch.position.z = 1.6 - i * 0.72;
      archGroup.add(arch);
      arches.push(arch);
    }
    archGroup.visible = false;
    scene.add(archGroup);

    // ------------------------------------------------------------------
    // STAGE 4: Luminous Corner Pillars Framing the Dark Collaboration Footer
    // ------------------------------------------------------------------
    const monolithGroup = new THREE.Group();
    const pillarGeo = new THREE.BoxGeometry(0.18, 2.2, 0.18);
    const offsets = [[-3.1, 0.2, 0.5], [3.1, 0.2, 0.5], [-2.5, -0.4, -0.6], [2.5, -0.4, -0.6]];
    const pillars = offsets.map((pos, idx) => {
      const m = new THREE.Mesh(pillarGeo, idx < 2 ? coralMat : stoneMat);
      m.position.set(...pos);
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(pillarGeo), edgeMat));
      monolithGroup.add(m);
      return m;
    });
    monolithGroup.visible = false;
    scene.add(monolithGroup);

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }, { passive: true });

    const dummy = new THREE.Object3D();
    const clock = new THREE.Clock();
    const stages = [seedGroup, blossomGroup, matrixGroup, archGroup, monolithGroup];

    const animate = () => {
      requestAnimationFrame(animate);
      const t = this.reducedMotion ? 0 : clock.getElapsedTime();
      this.clockTime = t;

      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.055;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.055;
      this.bloomCurrent += (this.bloomTarget - this.bloomCurrent) * 0.06;

      const stageIdx = this._resolveStageIndex();
      if (stageIdx !== this.activeBucket) {
        this.activeBucket = stageIdx;
        this.onStageChange(stageIdx);
      }

      stages.forEach((grp, idx) => {
        grp.visible = idx === stageIdx;
      });

      edgeMat.color.setHex(this.isDark ? 0xdbd6d0 : 0x1e1f1f);

      // Animate Stage 0: Gyroscopic Seed Core
      if (seedGroup.visible) {
        seedGroup.position.x = this.mouse.x * 0.45;
        seedGroup.position.y = this.mouse.y * 0.28;
        coreMesh.rotation.y = t * 0.35 + this.mouse.x * 0.4;
        coreMesh.rotation.x = t * 0.2 - this.mouse.y * 0.3;
        coreEdges.rotation.copy(coreMesh.rotation);
        innerSeed.rotation.y = -t * 0.55;
        const coreScale = 0.85 + this.bloomCurrent * 0.35;
        innerSeed.scale.setScalar(coreScale);
        rings.forEach((ring, i) => {
          ring.rotation.x += 0.004 * (i + 1);
          ring.rotation.y += 0.003 * (i % 2 === 0 ? 1 : -1);
        });
      }

      // Animate Stage 1: Hinged Botanical Origami Blossom
      if (blossomGroup.visible) {
        blossomGroup.position.x = this.mouse.x * 0.45;
        blossomGroup.position.y = -0.35 + this.mouse.y * 0.28;
        blossomGroup.rotation.y = t * 0.22 + this.mouse.x * 0.35;
        blossomGroup.rotation.x = 0.28 - this.mouse.y * 0.2;
        petals.forEach(({ holder, layer }) => {
          const openAngle = (0.18 + this.bloomCurrent * (layer === 0 ? 1.15 : 0.78));
          holder.rotation.x = openAngle + Math.sin(t * 1.4 + layer) * 0.04;
        });
      }

      // Animate Stage 2: Kinetic Wave Matrix
      if (matrixGroup.visible) {
        matrixGroup.rotation.y = this.mouse.x * 0.22;
        const rAge = Math.max(0, t - this.ripple.time);
        barCoords.forEach((pt, idx) => {
          const dist = Math.hypot(pt.x - this.ripple.x, pt.z - this.ripple.z);
          const wave = Math.sin(pt.x * 1.1 + pt.z * 0.9 - t * 2.0) * 0.24;
          const ringFront = rAge * 3.4;
          const rip = Math.exp(-Math.abs(dist - ringFront) * 1.6) * Math.exp(-rAge * 0.9) * this.ripple.strength;
          const h = 0.65 + wave + Math.sin((dist - ringFront) * 8.0) * 0.55 * rip + this.bloomCurrent * 0.35;
          dummy.position.set(pt.x, (h - 0.65) * 0.5, pt.z);
          dummy.scale.set(1, Math.max(0.2, h), 1);
          dummy.updateMatrix();
          barMesh.setMatrixAt(idx, dummy.matrix);
        });
        barMesh.instanceMatrix.needsUpdate = true;
      }

      // Animate Stage 3: Perspective Archway Corridor
      if (archGroup.visible) {
        archGroup.position.x = this.mouse.x * 0.4;
        archGroup.position.y = this.mouse.y * 0.25;
        arches.forEach((arch, idx) => {
          arch.rotation.z = Math.PI / 4 + idx * 0.07 + Math.sin(t * 0.6 + idx * 0.3) * 0.14 + this.mouse.x * 0.12;
        });
      }

      // Animate Stage 4: Dark Footer Monoliths
      if (monolithGroup.visible) {
        pillars.forEach((p, idx) => {
          p.rotation.y = t * 0.3 * (idx % 2 === 0 ? 1 : -1) + this.mouse.x * 0.3;
          p.position.y = (idx < 2 ? 0.2 : -0.4) + Math.sin(t * 0.9 + idx) * 0.15;
        });
      }

      renderer.render(scene, camera);
    };

    animate();
  }

  _initFallback2D() {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = window.innerWidth * dpr;
      this.canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    let t = 0;
    const draw = () => {
      requestAnimationFrame(draw);
      if (!this.reducedMotion) t += 0.015;
      const w = window.innerWidth, h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = this.isDark ? 'rgba(219,214,208,0.28)' : 'rgba(30,31,31,0.2)';
      ctx.lineWidth = 1.4;
      const cx = w * 0.5, cy = h * 0.5, r = Math.min(w, h) * 0.22;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * (1 - i * 0.22), r * (0.55 + i * 0.15), t * 0.3 + i * 0.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    };
    draw();
  }
}
