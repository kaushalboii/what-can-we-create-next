/**
 * Real-Time Natural 44,000-Point WebGL Scene (Rain Ripples + Wind Gusts)
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 *
 * Pure mathematical particle physics in GLSL:
 *   - Stage 0: Quiet Rolling Soil & Dormant Seed
 *   - Stage 1: Sprouting Living Tree & Wildflower Canopy (with real-time wind gusts)
 *   - Stage 2: Natural Water Pond Surface (reacts in real-time to click/pointer/survey ripples!)
 *   - Stage 3: Drifting Dandelion / Flock Murmuration
 *   - Stage 4: Fireflies Framing the Collaboration Hearth
 */

import { CONFIG } from '../config.js';
import { generateNaturalTargets } from '../utils/pointSamplers.js';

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
  uniform float uStage;
  uniform float uBloom;
  uniform float uWind;
  uniform vec2 uMouse;
  uniform vec4 uRipple;       // xy = origin in world XZ, z = startTime, w = strength
  uniform vec2 uFrameCenter;
  uniform vec2 uFrameSize;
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

    // Real-time natural wind gust sweeping across canopy & murmuration
    float gust = sin(uTime * 1.15 - basePos.x * 0.85 + aPhase * 0.4);
    float breezeAmp = (0.025 + uWind * 0.14) * (1.0 - smoothstep(3.2, 4.0, uStage) * 0.75);
    basePos.x += gust * breezeAmp * max(0.0, basePos.y + 0.9) * 0.45;
    basePos.z += cos(uTime * 0.9 + aPhase + basePos.y) * breezeAmp * 0.35;

    // Real-time concentric water ripple propagation (strongest around Stage 2 pond, felt gently everywhere)
    float rAge = max(0.0, uTime - uRipple.z);
    float dist = length(basePos.xz - uRipple.xy);
    float ringFront = rAge * 3.2;
    float rippleEnv = exp(-abs(dist - ringFront) * 1.8) * exp(-rAge * 0.85) * uRipple.w;
    float pondWeight = 0.25 + 0.85 * (1.0 - abs(clamp(uStage - 2.0, -1.0, 1.0)));
    basePos.y += sin((dist - ringFront) * 9.0) * 0.22 * rippleEnv * pondWeight;

    // Natural pointer breeze deflection
    basePos.x += uMouse.x * 0.26 * (1.0 - smoothstep(3.3, 4.0, uStage) * 0.8);
    basePos.y += uMouse.y * 0.18 * (1.0 - smoothstep(3.3, 4.0, uStage) * 0.8);

    // Natural organic color transitions (no harsh neon)
    vec3 foliage = mix(aCol0, aCol1, clamp(uBloom + smoothstep(0.15, 0.95, uStage) * 0.75, 0.0, 1.0));
    vec3 waterCol = mix(vec3(0.24, 0.36, 0.38), vec3(0.42, 0.58, 0.54), clamp(rippleEnv * 2.5 + 0.3, 0.0, 1.0));
    vec3 seedFlock = mix(vec3(0.32, 0.38, 0.28), vec3(0.92, 0.84, 0.62), step(0.65, fract(aPhase)));
    vec3 fireflyCol = mix(vec3(0.86, 0.82, 0.74), vec3(0.95, 0.66, 0.28), step(0.55, fract(aPhase)));

    vec3 col = foliage;
    if (uStage >= 1.2 && uStage < 2.6) {
      float wMix = 1.0 - abs(uStage - 2.0) / 0.8;
      col = mix(foliage, waterCol, clamp(wMix, 0.0, 1.0));
    } else if (uStage >= 2.4 && uStage < 3.4) {
      col = mix(waterCol, seedFlock, smoothstep(2.4, 3.0, uStage));
    }
    if (uStage >= 3.1 || uIsDark > 0.5) {
      col = mix(col, fireflyCol, max(smoothstep(3.1, 3.8, uStage), uIsDark));
    }

    vColor = col;
    vAlpha = 0.74 + 0.26 * sin(aPhase + uTime * 1.4);

    vec4 mvPos = modelViewMatrix * vec4(basePos, 1.0);
    float size = (1.65 + uBloom * 0.55 + rippleEnv * 1.8) * uPixelRatio * (5.4 / max(1.0, -mvPos.z));
    gl_PointSize = clamp(size, 1.2, 6.2);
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
    float soft = 1.0 - smoothstep(0.15, 0.5, dist);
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
    this.bloomTarget = 0.35;
    this.bloomCurrent = 0.35;
    this.forcedStage = null;
    this.stageCurrent = 0;
    this.activeBucket = 0;
    this.isDark = false;
    this.darkCurrent = 0;
    this.frameTargetEl = null;
    this.rippleQueue = { x: 0, z: 0, time: -10, strength: 0 };
    this.clockTime = 0;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.addEventListener('pointermove', (e) => {
      this.mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    window.addEventListener('pointerdown', (e) => {
      const wx = ((e.clientX / window.innerWidth) * 2 - 1) * 3.0;
      const wz = ((e.clientY / window.innerHeight) * 2 - 1) * 2.0;
      this.dropRipple(wx, wz, 1.2);
    }, { passive: true });

    this._init();
  }

  bindFrameTarget(el) { this.frameTargetEl = el; }

  setScrollState({ progress, velocity }) {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
    this.scrollVelocity = Math.min(2.2, Math.abs(velocity) * 0.03);
  }

  setBloom(val) { this.bloomTarget = Math.max(0, Math.min(1, val)); }
  setStageMode(stageIndexOrNull) { this.forcedStage = stageIndexOrNull; this.dropRipple(0, 0, 1.0); }
  setDarkTheme(dark) { this.isDark = Boolean(dark); }

  dropRipple(x = 0, z = 0, strength = 1.0) {
    this.rippleQueue = { x, z, time: this.clockTime, strength };
  }

  pulse(strength = 1.0) {
    this.dropRipple((Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.2, strength);
  }

  _computeTargetStage() {
    if (this.forcedStage !== null) return this.forcedStage;
    const p = this.scrollProgress;
    if (p < 0.18) return (p / 0.18) * 1.0;                 // 0 -> 1 (Soil/Seed -> Sprouting Tree)
    if (p < 0.46) return 1.0 + ((p - 0.18) / 0.28) * 1.0;   // 1 -> 2 (Tree -> Rippling Pond)
    if (p < 0.76) return 2.0 + ((p - 0.46) / 0.30) * 1.0;   // 2 -> 3 (Pond -> Wind Murmuration)
    return 3.0 + ((p - 0.76) / 0.24) * 1.0;                 // 3 -> 4 (Murmuration -> Firefly Frame)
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
    const renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.4, 6.2);
    camera.lookAt(0, -0.1, 0);

    const { pos0, pos1, pos2, pos3, pos4, col0, col1, phases } = generateNaturalTargets(CONFIG.pointCount);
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
      uBloom: { value: 0.35 },
      uWind: { value: 0.2 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uRipple: { value: new THREE.Vector4(0, 0, -10, 0) },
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
      if (!this.frameTargetEl) return;
      const rect = this.frameTargetEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const cxNdc = ((rect.left + rect.width * 0.5) / window.innerWidth) * 2 - 1;
      const cyNdc = -((rect.top + rect.height * 0.5) / window.innerHeight) * 2 + 1;
      uniforms.uFrameCenter.value.set(cxNdc * (worldW * 0.5), cyNdc * (worldH * 0.5));
      uniforms.uFrameSize.value.set((rect.width / window.innerWidth) * worldW + 0.18, (rect.height / window.innerHeight) * worldH + 0.16);
    };

    const animate = () => {
      requestAnimationFrame(animate);
      const t = this.reducedMotion ? 0 : clock.getElapsedTime();
      this.clockTime = t;

      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.055;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.055;
      this.bloomCurrent += (this.bloomTarget - this.bloomCurrent) * 0.06;
      this.darkCurrent += ((this.isDark ? 1 : 0) - this.darkCurrent) * 0.08;

      const targetStage = this._computeTargetStage();
      this.stageCurrent += (targetStage - this.stageCurrent) * 0.07;

      const bucket = Math.min(4, Math.round(this.stageCurrent));
      if (bucket !== this.activeBucket) {
        this.activeBucket = bucket;
        this.onStageChange(bucket);
      }

      const frameLock = Math.max(0, Math.min(1, (this.stageCurrent - 3.2) / 0.8));
      points.rotation.y = (t * 0.06 + this.mouse.x * 0.16) * (1 - frameLock);

      updateFrameProjection();

      uniforms.uTime.value = t;
      uniforms.uStage.value = this.stageCurrent;
      uniforms.uBloom.value = Math.min(1, this.bloomCurrent + Math.min(0.6, this.stageCurrent * 0.3));
      uniforms.uWind.value = 0.22 + this.scrollVelocity * 0.7;
      uniforms.uMouse.value.set(this.mouse.x, this.mouse.y);
      uniforms.uRipple.value.set(this.rippleQueue.x, this.rippleQueue.z, this.rippleQueue.time, this.rippleQueue.strength);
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
    const draw = () => {
      requestAnimationFrame(draw);
      if (!this.reducedMotion) t += 0.015;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.fillStyle = this.isDark ? 'rgba(219,214,208,0.4)' : 'rgba(60,90,45,0.35)';
      for (let i = 0; i < 120; i++) {
        const x = window.innerWidth * 0.5 + Math.cos(i * 0.5 + t * 0.4) * (90 + (i % 8) * 18);
        const y = window.innerHeight * 0.5 + Math.sin(i * 0.7 + t * 0.3) * 110;
        ctx.fillRect(x, y, 2, 2);
      }
    };
    draw();
  }
}
