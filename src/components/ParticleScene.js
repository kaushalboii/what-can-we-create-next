/**
 * 44,000-Point Three.js GLSL Morphing Scene (Pure Mathematical Code)
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 *
 * Morphs 44,000 GPU points across 5 chapters:
 *   0: Dormant Mind + Bare Fractal Tree
 *   1: Living Botanical Canopy + Fibonacci Idea Globe
 *   2: Double-Helix DNA Idea Waveform (uTurbulence reactive to scroll velocity)
 *   3: Receding 3D Vertebral Backbone Tunnel
 *   4: Exact Screen-Space Rectangular Particle Outline around Contact/Action Box
 */

import { CONFIG } from '../config.js';
import { generateMorphTargets } from '../utils/pointSamplers.js';

const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const VERTEX_SHADER = `
  attribute vec3 aPos1;
  attribute vec3 aPos2;
  attribute vec3 aPos3;
  attribute vec3 aPos4;
  attribute vec3 aCol0;
  attribute vec3 aCol1;
  attribute float aPhase;

  uniform float uTime;
  uniform float uStage;       // 0.0 -> 4.0 continuous morph stage
  uniform float uBloom;       // 0.0 -> 1.0 botanical vibrancy
  uniform float uTurbulence;  // reactive to scroll velocity & interaction pulse
  uniform vec2 uMouse;
  uniform vec2 uFrameCenter;  // world XY center of contact frame
  uniform vec2 uFrameSize;    // world WH size of contact frame
  uniform float uIsDark;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  vec3 getStagePos(float st) {
    vec3 p0 = position;
    vec3 p1 = aPos1;
    vec3 p2 = aPos2;
    vec3 p3 = aPos3;
    vec3 p4 = vec3(
      aPos4.x * uFrameSize.x + uFrameCenter.x,
      aPos4.y * uFrameSize.y + uFrameCenter.y,
      aPos4.z
    );

    if (st < 1.0) return mix(p0, p1, smoothstep(0.0, 1.0, st));
    if (st < 2.0) return mix(p1, p2, smoothstep(1.0, 2.0, st));
    if (st < 3.0) return mix(p2, p3, smoothstep(2.0, 3.0, st));
    return mix(p3, p4, smoothstep(3.0, 4.0, st));
  }

  void main() {
    vec3 basePos = getStagePos(uStage);

    // Scroll-velocity turbulence + subtle organic breathing
    float wave = sin(uTime * 1.4 + aPhase + basePos.y * 1.8);
    float swirl = cos(uTime * 1.1 + aPhase * 1.3 + basePos.x * 1.6);
    float frameDampen = 1.0 - smoothstep(3.4, 4.0, uStage) * 0.82;

    basePos.x += wave * (0.025 + uTurbulence * 0.28) * frameDampen;
    basePos.y += swirl * (0.025 + uTurbulence * 0.28) * frameDampen;
    basePos.z += sin(uTime * 0.9 + aPhase) * (0.03 + uTurbulence * 0.32) * frameDampen;

    // Gentle pointer parallax
    basePos.x += uMouse.x * 0.32 * frameDampen;
    basePos.y += uMouse.y * 0.22 * frameDampen;

    // Color blending: Dormant -> Blossom -> Coral/Bone (DNA/Backbone/Frame)
    vec3 darkAccent = vec3(0.8588, 0.8392, 0.8157);
    vec3 coralAccent = vec3(0.8627, 0.3372, 0.2823);

    vec3 lifeCol = mix(aCol0, aCol1, clamp(uBloom + smoothstep(0.25, 1.1, uStage) * 0.7, 0.0, 1.0));
    vec3 stageCol = lifeCol;

    if (uStage >= 1.5) {
      float techMix = smoothstep(1.5, 2.5, uStage);
      vec3 dnaCol = mix(vec3(0.14, 0.15, 0.16), coralAccent, step(0.75, fract(aPhase)));
      stageCol = mix(lifeCol, dnaCol, techMix);
    }
    if (uStage >= 2.6 || uIsDark > 0.5) {
      float darkMix = max(smoothstep(2.8, 3.6, uStage), uIsDark);
      vec3 brightCol = mix(darkAccent, coralAccent, step(0.84, fract(aPhase)));
      stageCol = mix(stageCol, brightCol, darkMix);
    }

    vColor = stageCol;
    vAlpha = 0.72 + 0.28 * sin(aPhase + uTime);

    vec4 mvPos = modelViewMatrix * vec4(basePos, 1.0);
    float size = (1.65 + uBloom * 0.65 + uTurbulence * 1.4) * uPixelRatio * (5.5 / max(1.0, -mvPos.z));
    gl_PointSize = clamp(size, 1.2, 6.5);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float soft = 1.0 - smoothstep(0.18, 0.5, dist);
    gl_FragColor = vec4(vColor, soft * vAlpha);
  }
`;

export class ParticleScene {
  constructor(canvas, { onStageChange } = {}) {
    this.canvas = canvas;
    this.onStageChange = onStageChange || (() => {});
    this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    this.scrollProgress = 0;
    this.scrollVelocity = 0;
    this.bloomTarget = 0.25;
    this.bloomCurrent = 0.25;
    this.forcedStage = null; // null | 0..4
    this.stageCurrent = 0;
    this.activeBucket = 0;
    this.isDark = false;
    this.darkCurrent = 0;
    this.pulseEnergy = 0;
    this.frameTargetEl = null;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.addEventListener('pointermove', (e) => {
      this.mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    this._init();
  }

  bindFrameTarget(el) {
    this.frameTargetEl = el;
  }

  setScrollState({ progress, velocity }) {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
    this.scrollVelocity = Math.min(2.5, Math.abs(velocity) * 0.035);
  }

  setBloom(val) {
    this.bloomTarget = Math.max(0, Math.min(1, val));
  }

  setStageMode(stageIndexOrNull) {
    this.forcedStage = stageIndexOrNull;
    this.pulse(0.9);
  }

  setDarkTheme(dark) {
    this.isDark = Boolean(dark);
  }

  pulse(strength = 0.9) {
    this.pulseEnergy = Math.min(1.5, this.pulseEnergy + strength);
  }

  _computeTargetStage() {
    if (this.forcedStage !== null) return this.forcedStage;
    const p = this.scrollProgress;
    if (p < 0.18) return (p / 0.18) * 1.0;                 // 0 -> 1 (Dormant Mind -> Living Blossom/Globe)
    if (p < 0.45) return 1.0 + ((p - 0.18) / 0.27) * 1.0;   // 1 -> 2 (Blossom -> DNA Idea Waveform)
    if (p < 0.76) return 2.0 + ((p - 0.45) / 0.31) * 1.0;   // 2 -> 3 (DNA -> Vertebral Backbone & Tunnel)
    return 3.0 + ((p - 0.76) / 0.24) * 1.0;                 // 3 -> 4 (Backbone -> Screen-Space Contact Frame)
  }

  async _init() {
    try {
      const THREE = await import(THREE_CDN);
      this._initThree(THREE);
    } catch {
      this._initFallback2D();
    }
  }

  _initThree(THREE) {
    const renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    const { pos0, pos1, pos2, pos3, pos4, col0, col1, phases } = generateMorphTargets(CONFIG.pointCount);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos0, 3));
    geo.setAttribute('aPos1', new THREE.BufferAttribute(pos1, 3));
    geo.setAttribute('aPos2', new THREE.BufferAttribute(pos2, 3));
    geo.setAttribute('aPos3', new THREE.BufferAttribute(pos3, 3));
    geo.setAttribute('aPos4', new THREE.BufferAttribute(pos4, 3));
    geo.setAttribute('aCol0', new THREE.BufferAttribute(col0, 3));
    geo.setAttribute('aCol1', new THREE.BufferAttribute(col1, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const uniforms = {
      uTime: { value: 0 },
      uStage: { value: 0 },
      uBloom: { value: 0.25 },
      uTurbulence: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uFrameCenter: { value: new THREE.Vector2(0, 0) },
      uFrameSize: { value: new THREE.Vector2(3.8, 1.8) },
      uIsDark: { value: 0 },
      uPixelRatio: { value: dpr }
    };

    const mat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }, { passive: true });

    const clock = new THREE.Clock();

    const updateFrameProjection = () => {
      const fovRad = (camera.fov * Math.PI) / 180;
      const worldH = 2 * Math.tan(fovRad / 2) * camera.position.z;
      const worldW = worldH * camera.aspect;

      if (!this.frameTargetEl) {
        uniforms.uFrameCenter.value.set(0, 0);
        uniforms.uFrameSize.value.set(worldW * 0.56, worldH * 0.34);
        return;
      }

      const rect = this.frameTargetEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const cxNdc = ((rect.left + rect.width * 0.5) / window.innerWidth) * 2 - 1;
      const cyNdc = -((rect.top + rect.height * 0.5) / window.innerHeight) * 2 + 1;
      uniforms.uFrameCenter.value.set(cxNdc * (worldW * 0.5), cyNdc * (worldH * 0.5));
      uniforms.uFrameSize.value.set(
        (rect.width / window.innerWidth) * worldW + 0.18,
        (rect.height / window.innerHeight) * worldH + 0.16
      );
    };

    const animate = () => {
      requestAnimationFrame(animate);
      const t = this.reducedMotion ? 0 : clock.getElapsedTime();

      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.06;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.06;
      this.bloomCurrent += (this.bloomTarget - this.bloomCurrent) * 0.06;
      this.darkCurrent += ((this.isDark ? 1 : 0) - this.darkCurrent) * 0.08;
      this.pulseEnergy *= 0.92;

      const targetStage = this._computeTargetStage();
      this.stageCurrent += (targetStage - this.stageCurrent) * 0.075;

      const bucket = Math.min(4, Math.round(this.stageCurrent));
      if (bucket !== this.activeBucket) {
        this.activeBucket = bucket;
        this.onStageChange(bucket);
      }

      // Gently slow rotation as particles lock into the rectangular contact frame
      const frameLock = Math.max(0, Math.min(1, (this.stageCurrent - 3.2) / 0.8));
      points.rotation.y = (t * 0.08 + this.mouse.x * 0.18) * (1 - frameLock);
      points.rotation.x = (this.mouse.y * 0.1) * (1 - frameLock);

      updateFrameProjection();

      uniforms.uTime.value = t;
      uniforms.uStage.value = this.stageCurrent;
      uniforms.uBloom.value = Math.min(1, this.bloomCurrent + Math.min(0.65, this.stageCurrent * 0.35));
      uniforms.uTurbulence.value = Math.min(1.6, this.scrollVelocity + this.pulseEnergy * 0.45);
      uniforms.uMouse.value.set(this.mouse.x, this.mouse.y);
      uniforms.uIsDark.value = this.darkCurrent;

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
    const pts = Array.from({ length: 220 }, (_, i) => ({ a: (i / 220) * Math.PI * 2, r: 90 + (i % 7) * 18 }));
    const draw = () => {
      requestAnimationFrame(draw);
      if (!this.reducedMotion) t += 0.015;
      const w = window.innerWidth, h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = this.isDark ? 'rgba(219,214,208,0.45)' : 'rgba(30,31,31,0.35)';
      pts.forEach((p, idx) => {
        const x = w * 0.5 + Math.cos(p.a + t * 0.4) * p.r;
        const y = h * 0.5 + Math.sin(p.a * 2 + t * 0.5) * p.r * 0.6;
        ctx.fillRect(x, y, idx % 5 === 0 ? 3 : 2, idx % 5 === 0 ? 3 : 2);
      });
    };
    draw();
  }
}
