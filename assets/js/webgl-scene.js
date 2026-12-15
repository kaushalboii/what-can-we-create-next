/**
 * 5-Chapter WebGL Organic Blossom Shader & 3D Particle Engine (Three.js + 2D Fallback)
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 *
 * Uses custom GLSL FBM noise-dissolve shaders to smoothly blossom Chapter 1 from
 * dormant dead wood/stone into lush moss & wildflowers, cross-fading seamlessly
 * across all 5 architectural story chapters (Mind -> Seed -> Plant -> Craft -> Backbone)
 * with 3D mouse parallax and floating golden spores.
 */

import { CONFIG } from './config.js';

const THREE_BASE = 'https://cdn.jsdelivr.net/npm/three@0.170.0';
const THREE_CDN = `${THREE_BASE}/build/three.module.min.js`;
const GLTF_LOADER_CDN = `${THREE_BASE}/examples/jsm/loaders/GLTFLoader.js`;
const DRACO_LOADER_CDN = `${THREE_BASE}/examples/jsm/loaders/DRACOLoader.js`;
const DRACO_DECODER_PATH = `${THREE_BASE}/examples/jsm/libs/draco/`;

const CHAPTER_ART = {
  mind: { dormant: './assets/art/chapter1-dormant.jpg', bloom: './assets/art/chapter1-bloom.jpg', dark: false },
  passing: { dormant: './assets/art/chapter2-passing.jpg', bloom: './assets/art/chapter2-passing.jpg', dark: false },
  planting: { dormant: './assets/art/chapter3-planting.jpg', bloom: './assets/art/chapter3-planting.jpg', dark: false },
  hand: { dormant: './assets/art/chapter4-hand.jpg', bloom: './assets/art/chapter4-hand.jpg', dark: false },
  backbone: { dormant: './assets/art/chapter5-backbone.jpg', bloom: './assets/art/chapter5-backbone.jpg', dark: true }
};

const VERTEX_SHADER = `
  varying vec2 vUv;
  uniform vec2 uMouse;
  uniform float uTime;
  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.x += uMouse.x * 0.14;
    pos.y += uMouse.y * 0.10 + sin(uTime * 0.5) * 0.03;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uTexA_Dormant;
  uniform sampler2D uTexA_Bloom;
  uniform sampler2D uTexB_Dormant;
  uniform sampler2D uTexB_Bloom;

  uniform float uBloom;
  uniform float uChapterMix;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uTexAspect;
  uniform float uIsDarkA;
  uniform float uIsDarkB;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  vec2 coverUv(vec2 uv, float screenAspect, float imgAspect) {
    vec2 s = uv - 0.5;
    if (screenAspect > imgAspect) {
      s.y *= imgAspect / screenAspect;
    } else {
      s.x *= screenAspect / imgAspect;
    }
    return s + 0.5;
  }

  vec3 sampleChapter(sampler2D tDormant, sampler2D tBloom, vec2 uv, float bloomVal, float n) {
    vec3 colD = texture2D(tDormant, uv).rgb;
    vec3 colB = texture2D(tBloom, uv).rgb;

    // Organic cellular/botanical blossom mask from bottom-center outward
    float radial = 1.0 - smoothstep(0.0, 0.95, distance(uv, vec2(0.45, 0.55)));
    float threshold = bloomVal * 1.35 - 0.2;
    float mask = smoothstep(threshold - 0.18, threshold + 0.12, (1.0 - n) * 0.65 + radial * 0.35);

    // Subtle botanical desaturation when dormant
    float luma = dot(colD, vec3(0.299, 0.587, 0.114));
    vec3 dormantMuted = mix(vec3(luma), colD, 0.25 + 0.75 * bloomVal);
    return mix(dormantMuted, colB, mask);
  }

  void main() {
    float screenAspect = uResolution.x / max(1.0, uResolution.y);
    vec2 uv = coverUv(vUv, screenAspect, uTexAspect.x);

    // Gentle breeze distortion on edges
    float n = fbm(uv * 5.2 + vec2(uTime * 0.04, -uTime * 0.03));
    vec2 swayUv = clamp(uv + vec2(sin(uTime * 0.7 + uv.y * 6.0) * 0.002 * uBloom, 0.0), 0.001, 0.999);

    vec3 colA = sampleChapter(uTexA_Dormant, uTexA_Bloom, swayUv, uBloom, n);
    vec3 colB = sampleChapter(uTexB_Dormant, uTexB_Bloom, swayUv, uBloom, n);
    vec3 col = mix(colA, colB, uChapterMix);

    // Editorial edge wash so hero & studio typography stays ultra legible
    float darkMix = mix(uIsDarkA, uIsDarkB, uChapterMix);
    vec3 bgBase = mix(vec3(0.8588, 0.8392, 0.8157), vec3(0.0784, 0.0784, 0.0784), darkMix);
    float edgeFade = smoothstep(0.55, 0.98, length((vUv - 0.5) * vec2(1.15, 1.3)));
    col = mix(col, bgBase, edgeFade * 0.68);
    col = mix(col, bgBase, darkMix > 0.5 ? 0.12 : 0.22);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

export class BackgroundScene {
  constructor(canvas, { onChapterChange } = {}) {
    this.canvas = canvas;
    this.onChapterChange = onChapterChange || (() => {});
    this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    this.scrollProgress = 0;
    this.bloomTarget = 0.22;
    this.bloomCurrent = 0.08;
    this.pulseEnergy = 0;
    this.isDark = false;
    this.forcedChapter = null;
    this.activeChapter = 'mind';
    this.prevChapter = 'mind';
    this.chapterMix = 1;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.addEventListener('pointermove', (e) => {
      this.mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    this._init();
  }

  setScrollProgress(p) {
    this.scrollProgress = clamp01(p);
  }

  setBloom(val) {
    this.bloomTarget = clamp01(val);
  }

  setSculptureMode(mode) {
    this.forcedChapter = mode || null;
    this.pulse(0.95);
  }

  setDarkTheme(isDark) {
    this.isDark = Boolean(isDark);
  }

  pulse(strength = 0.9) {
    this.pulseEnergy = Math.min(1.8, this.pulseEnergy + strength);
  }

  _resolveChapter() {
    if (this.forcedChapter) return this.forcedChapter;
    if (this.isDark || this.scrollProgress >= 0.8) return 'backbone';
    if (this.scrollProgress >= 0.58) return 'hand';
    if (this.scrollProgress >= 0.34) return 'planting';
    if (this.scrollProgress >= 0.14) return 'passing';
    return 'mind';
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

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 5);

    const texLoader = new THREE.TextureLoader();
    const loadedTextures = {};

    const loadTex = (url) => new Promise((resolve) => {
      texLoader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          resolve(tex);
        },
        undefined,
        () => resolve(null)
      );
    });

    await Promise.all(
      Object.entries(CHAPTER_ART).map(async ([key, cfg]) => {
        const dormant = await loadTex(cfg.dormant);
        const bloom = cfg.bloom === cfg.dormant ? dormant : await loadTex(cfg.bloom);
        loadedTextures[key] = { dormant, bloom, dark: cfg.dark ? 1.0 : 0.0 };
      })
    );

    // Optional Custom GLB override
    let customGlb = null;
    if (CONFIG.customGlbUrl && typeof CONFIG.customGlbUrl === 'string') {
      customGlb = await this._tryLoadCustomGlb(THREE, CONFIG.customGlbUrl);
      if (customGlb) {
        scene.add(new THREE.AmbientLight(0xffffff, 1.4));
        const dl = new THREE.DirectionalLight(0xfff5e0, 2.2);
        dl.position.set(5, 7, 6);
        scene.add(dl, customGlb);
      }
    }

    // Full-screen WebGL Blossom Shader Plane
    const initTex = loadedTextures.mind || { dormant: null, bloom: null, dark: 0.0 };
    const uniforms = {
      uTexA_Dormant: { value: initTex.dormant },
      uTexA_Bloom: { value: initTex.bloom },
      uTexB_Dormant: { value: initTex.dormant },
      uTexB_Bloom: { value: initTex.bloom },
      uBloom: { value: 0.22 },
      uChapterMix: { value: 1.0 },
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uTexAspect: { value: new THREE.Vector2(4 / 3, 1) },
      uIsDarkA: { value: 0.0 },
      uIsDarkB: { value: 0.0 }
    };

    const getPlaneSize = () => {
      const h = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      const w = h * camera.aspect;
      return [w * 1.12, h * 1.12];
    };

    const [pw, ph] = getPlaneSize();
    const planeGeo = new THREE.PlaneGeometry(pw, ph);
    const shaderMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false
    });
    const artPlane = new THREE.Mesh(planeGeo, shaderMat);
    artPlane.position.z = 0;
    if (!customGlb && initTex.dormant) {
      scene.add(artPlane);
    }

    // Floating 3D Golden/Coral Seed Spores in front of the artwork
    const sporeCount = 95;
    const sporePos = new Float32Array(sporeCount * 3);
    for (let i = 0; i < sporeCount; i++) {
      sporePos[i * 3] = (Math.random() - 0.5) * 9.5;
      sporePos[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      sporePos[i * 3 + 2] = 0.6 + Math.random() * 1.6;
    }
    const sporeGeo = new THREE.BufferGeometry();
    sporeGeo.setAttribute('position', new THREE.BufferAttribute(sporePos, 3));
    const sporeMat = new THREE.PointsMaterial({
      color: 0xe6c35c,
      size: 0.045,
      transparent: true,
      opacity: 0.42
    });
    const spores = new THREE.Points(sporeGeo, sporeMat);
    scene.add(spores);

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
      const [nw, nh] = getPlaneSize();
      artPlane.geometry.dispose();
      artPlane.geometry = new THREE.PlaneGeometry(nw, nh);
    }, { passive: true });

    const clock = new THREE.Clock();

    const animate = () => {
      requestAnimationFrame(animate);
      const t = this.reducedMotion ? 0 : clock.getElapsedTime();

      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.055;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.055;
      this.bloomCurrent += (this.bloomTarget - this.bloomCurrent) * 0.05;
      this.pulseEnergy *= 0.93;

      const bloom = clamp01(this.bloomCurrent + this.pulseEnergy * 0.07);
      const next = this._resolveChapter();

      if (next !== this.activeChapter) {
        this.prevChapter = this.activeChapter;
        this.activeChapter = next;
        this.chapterMix = 0;
        const texA = loadedTextures[this.prevChapter];
        const texB = loadedTextures[this.activeChapter];
        if (texA && texB && texA.dormant && texB.dormant) {
          uniforms.uTexA_Dormant.value = texA.dormant;
          uniforms.uTexA_Bloom.value = texA.bloom;
          uniforms.uIsDarkA.value = texA.dark;
          uniforms.uTexB_Dormant.value = texB.dormant;
          uniforms.uTexB_Bloom.value = texB.bloom;
          uniforms.uIsDarkB.value = texB.dark;
          uniforms.uTexAspect.value.x = next === 'backbone' ? 16 / 9 : 4 / 3;
        }
        this.onChapterChange(next);
      }

      this.chapterMix = Math.min(1, this.chapterMix + 0.045);

      uniforms.uTime.value = t;
      uniforms.uBloom.value = bloom;
      uniforms.uChapterMix.value = this.chapterMix;

      if (customGlb) {
        customGlb.rotation.y = t * 0.25 + this.mouse.x * 0.45;
        customGlb.position.y = this.mouse.y * 0.22;
      }

      spores.position.x = this.mouse.x * 0.28;
      spores.position.y = this.mouse.y * 0.22 + Math.sin(t * 0.35) * 0.08;
      spores.rotation.z = t * 0.025;
      sporeMat.opacity = 0.15 + bloom * 0.55;

      renderer.render(scene, camera);
    };

    animate();
  }

  async _tryLoadCustomGlb(THREE, url) {
    try {
      const [{ GLTFLoader }, { DRACOLoader }] = await Promise.all([import(GLTF_LOADER_CDN), import(DRACO_LOADER_CDN)]);
      const draco = new DRACOLoader();
      draco.setDecoderPath(DRACO_DECODER_PATH);
      const loader = new GLTFLoader();
      loader.setDRACOLoader(draco);
      const gltf = await loader.loadAsync(url);
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const scale = 3.2 / (Math.max(size.x, size.y, size.z) || 1);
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
      if (!this.reducedMotion) t += 0.015;
      this.bloomCurrent += (this.bloomTarget - this.bloomCurrent) * 0.05;
      const w = window.innerWidth, h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      const bloom = this.bloomCurrent;
      const drawBranch = (x, y, len, angle, depth) => {
        if (depth > 4) return;
        const nx = x + Math.cos(angle) * len, ny = y + Math.sin(angle) * len;
        ctx.strokeStyle = this.isDark ? 'rgba(219,214,208,0.28)' : 'rgba(63,46,33,0.35)';
        ctx.lineWidth = Math.max(1, 5 - depth);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
        if (depth >= 2 && bloom > 0.35) { ctx.fillStyle = `rgba(110,166,68,${bloom * 0.55})`; ctx.beginPath(); ctx.arc(nx, ny, 7 * bloom, 0, Math.PI * 2); ctx.fill(); }
        if (depth >= 3 && bloom > 0.65) { ctx.fillStyle = `rgba(244,200,76,${bloom * 0.8})`; ctx.beginPath(); ctx.arc(nx + 4, ny - 4, 4 * bloom, 0, Math.PI * 2); ctx.fill(); }
        const sway = Math.sin(t + depth) * 0.06;
        drawBranch(nx, ny, len * 0.72, angle - 0.38 + sway, depth + 1);
        drawBranch(nx, ny, len * 0.72, angle + 0.34 + sway, depth + 1);
      };
      drawBranch(w * 0.58, h * 0.62, Math.min(w, h) * 0.12, -Math.PI * 0.65, 0);
    };
    draw();
  }
}
