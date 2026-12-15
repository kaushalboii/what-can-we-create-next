/**
 * Studio-Grade Refractive 3D Three.js Engine + Drop-in GLB/Draco Support
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 *
 * Uses PMREM RoomEnvironment + MeshPhysicalMaterial (transmission, iridescence, clearcoat)
 * for an iridescent glass kinetic sculpture out of the box, AND automatically loads
 * CONFIG.customGlbUrl via GLTFLoader + DRACOLoader when you provide your own .glb!
 */

import { CONFIG } from './config.js';

const THREE_BASE = 'https://cdn.jsdelivr.net/npm/three@0.170.0';
const THREE_CDN = `${THREE_BASE}/build/three.module.min.js`;
const ROOM_ENV_CDN = `${THREE_BASE}/examples/jsm/environments/RoomEnvironment.js`;
const GLTF_LOADER_CDN = `${THREE_BASE}/examples/jsm/loaders/GLTFLoader.js`;
const DRACO_LOADER_CDN = `${THREE_BASE}/examples/jsm/loaders/DRACOLoader.js`;
const DRACO_DECODER_PATH = `${THREE_BASE}/examples/jsm/libs/draco/`;

export class BackgroundScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    this.scrollProgress = 0;
    this.pulseEnergy = 0;
    this.isDark = false;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.addEventListener('pointermove', (e) => {
      this.mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    this._init();
  }

  setScrollProgress(p) {
    this.scrollProgress = Math.max(0, Math.min(1, p));
  }

  setDarkTheme(isDark) {
    this.isDark = Boolean(isDark);
  }

  pulse(strength = 1) {
    this.pulseEnergy = Math.min(1.8, this.pulseEnergy + strength);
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
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 9.2);

    // Studio IBL Environment Reflections via RoomEnvironment (zero external HDR assets!)
    try {
      const { RoomEnvironment } = await import(ROOM_ENV_CDN);
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environmentIntensity = 0.9;
    } catch {
      // Fallback lights handle shading if RoomEnvironment import fails
    }

    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff5eb, 2.4);
    keyLight.position.set(5, 7, 8);
    scene.add(keyLight);

    const coralRim = new THREE.DirectionalLight(0xdc5648, 2.1);
    coralRim.position.set(-6, -4, 5);
    scene.add(coralRim);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    let customModelGroup = null;
    if (CONFIG.customGlbUrl && typeof CONFIG.customGlbUrl === 'string') {
      customModelGroup = await this._tryLoadCustomGlb(THREE, CONFIG.customGlbUrl);
      if (customModelGroup) {
        rootGroup.add(customModelGroup);
      }
    }

    // Procedural Refractive Kinetic Sculpture (default when no customGlbUrl is set)
    const sculpture = customModelGroup ? null : this._buildRefractiveSculpture(THREE);
    if (sculpture) {
      rootGroup.add(sculpture.group);
    }

    // Subtle floating crystalline dust
    const dustCount = 110;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 16;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 11;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.5;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0x1e1f1f,
      size: 0.04,
      transparent: true,
      opacity: 0.35
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }, { passive: true });

    const clock = new THREE.Clock();
    const animate = () => {
      requestAnimationFrame(animate);
      const t = this.reducedMotion ? 0 : clock.getElapsedTime();

      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.055;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.055;
      this.pulseEnergy *= 0.94;

      rootGroup.position.x = this.mouse.x * 0.55;
      rootGroup.position.y = this.mouse.y * 0.35 - (this.scrollProgress - 0.5) * 0.65;
      rootGroup.scale.setScalar(1 + this.pulseEnergy * 0.12);

      if (customModelGroup) {
        customModelGroup.rotation.y = t * 0.25 + this.mouse.x * 0.45 + this.scrollProgress * Math.PI * 1.4;
        customModelGroup.rotation.x = Math.sin(t * 0.3) * 0.14 - this.mouse.y * 0.3;
      }

      if (sculpture) {
        sculpture.core.rotation.y = t * 0.22 + this.mouse.x * 0.5 + this.scrollProgress * Math.PI * 1.6;
        sculpture.core.rotation.x = t * 0.14 - this.mouse.y * 0.35;
        sculpture.shell.rotation.copy(sculpture.core.rotation);
        sculpture.ringA.rotation.z = t * 0.18 + this.scrollProgress * 2.0;
        sculpture.ringA.rotation.x = 0.6 + Math.sin(t * 0.4) * 0.2;
        sculpture.ringB.rotation.z = -t * 0.15;
        sculpture.ringB.rotation.y = t * 0.24;

        sculpture.satellites.forEach((sat) => {
          const { orbitR, speed, phase, tilt } = sat.userData;
          const angle = t * speed + phase + this.scrollProgress * 1.8;
          sat.position.set(
            Math.cos(angle) * orbitR,
            Math.sin(angle * 1.3) * (orbitR * 0.48),
            Math.sin(angle) * orbitR * tilt
          );
          sat.rotation.x = t * speed * 1.4;
          sat.rotation.y = t * speed * 1.1;
        });

        sculpture.wireMat.color.setHex(this.isDark ? 0xdbd6d0 : 0x1e1f1f);
      }

      dust.rotation.y = t * 0.025 + this.mouse.x * 0.1;
      dustMat.color.setHex(this.isDark ? 0xdbd6d0 : 0x1e1f1f);

      renderer.render(scene, camera);
    };

    animate();
  }

  _buildRefractiveSculpture(THREE) {
    const group = new THREE.Group();

    const glassCrystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4eee6,
      metalness: 0.05,
      roughness: 0.12,
      transmission: 0.72,
      thickness: 1.4,
      ior: 1.48,
      iridescence: 0.85,
      iridescenceIOR: 1.3,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      flatShading: true
    });

    const coralCrystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xdc5648,
      metalness: 0.15,
      roughness: 0.2,
      clearcoat: 0.9,
      iridescence: 0.45,
      flatShading: true
    });

    const obsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e1f1f,
      metalness: 0.45,
      roughness: 0.22,
      clearcoat: 1.0,
      flatShading: true
    });

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x1e1f1f,
      wireframe: true,
      transparent: true,
      opacity: 0.2
    });

    // Twisted TorusKnot crystal heart wrapped in faceted wireframe shell
    const core = new THREE.Mesh(new THREE.TorusKnotGeometry(1.05, 0.34, 96, 12, 2, 3), glassCrystalMat);
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.72, 0), wireMat);
    group.add(core, shell);

    // Subtle kinetic orbital bands
    const ringGeo = new THREE.TorusGeometry(2.35, 0.016, 8, 72);
    const ringA = new THREE.Mesh(ringGeo, obsidianMat);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.012, 8, 72), coralCrystalMat);
    ringB.rotation.x = Math.PI / 3;
    group.add(ringA, ringB);

    // Orbiting low-poly faceted shards
    const satellites = [];
    const geos = [
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.TetrahedronGeometry(0.34, 0),
      new THREE.IcosahedronGeometry(0.28, 0),
      new THREE.DodecahedronGeometry(0.26, 0)
    ];

    for (let i = 0; i < 6; i++) {
      const mat = i % 3 === 0 ? coralCrystalMat : (i % 2 === 0 ? glassCrystalMat : obsidianMat);
      const mesh = new THREE.Mesh(geos[i % geos.length], mat);
      mesh.userData = {
        orbitR: 2.5 + (i % 3) * 0.55,
        speed: 0.28 + (i % 4) * 0.08,
        phase: (i / 6) * Math.PI * 2,
        tilt: i % 2 === 0 ? 0.75 : -0.65
      };
      group.add(mesh);
      satellites.push(mesh);
    }

    return { group, core, shell, ringA, ringB, satellites, wireMat };
  }

  async _tryLoadCustomGlb(THREE, url) {
    try {
      const [{ GLTFLoader }, { DRACOLoader }] = await Promise.all([
        import(GLTF_LOADER_CDN),
        import(DRACO_LOADER_CDN)
      ]);
      const draco = new DRACOLoader();
      draco.setDecoderPath(DRACO_DECODER_PATH);
      const loader = new GLTFLoader();
      loader.setDRACOLoader(draco);

      const gltf = await loader.loadAsync(url);
      const model = gltf.scene;

      // Auto-center & normalize scale to fit hero viewport cleanly
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 3.2 / maxDim;
      model.position.sub(center).multiplyScalar(scale);
      model.scale.setScalar(scale);

      const wrapper = new THREE.Group();
      wrapper.add(model);
      return wrapper;
    } catch {
      return null;
    }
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
      if (!this.reducedMotion) t += 0.012;
      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.06;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.06;
      this.pulseEnergy *= 0.94;

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5 + this.mouse.x * 40;
      const cy = h * 0.48 + this.mouse.y * 30;
      const r = Math.min(w, h) * (0.21 + this.pulseEnergy * 0.03);

      ctx.strokeStyle = this.isDark ? 'rgba(219,214,208,0.22)' : 'rgba(30,31,31,0.16)';
      ctx.lineWidth = 1.2;

      const pts = [];
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + t + this.scrollProgress * 2.5;
        pts.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * 0.85]);
      }

      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(220,86,72,0.38)';
      ctx.beginPath();
      pts.forEach(([x, y]) => { ctx.moveTo(cx, cy); ctx.lineTo(x, y); });
      ctx.stroke();
    };

    draw();
  }
}
