/**
 * Interactive 3D WebGL Background Scene (with 2D Canvas Fallback)
 * Copyright (c) 2026 Kaushal & Contributors — MIT License
 */

const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

export class BackgroundScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    this.scrollProgress = 0;
    this.pulseEnergy = 0;
    this.isDark = false;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.rafId = null;

    this._bindEvents();
    this._init();
  }

  _bindEvents() {
    window.addEventListener('pointermove', (e) => {
      this.mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });
  }

  setScrollProgress(p) {
    this.scrollProgress = Math.max(0, Math.min(1, p));
  }

  setDarkTheme(isDark) {
    this.isDark = Boolean(isDark);
  }

  pulse(strength = 1) {
    this.pulseEnergy = Math.min(1.6, this.pulseEnergy + strength);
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 9.5);

    const ambient = new THREE.AmbientLight(0xffffff, 1.15);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff4eb, 2.2);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdc5648, 1.9);
    rimLight.position.set(-6, -4, 4);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Central faceted crystal totem
    const coreGeo = new THREE.OctahedronGeometry(1.55, 0);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbd6d0,
      metalness: 0.15,
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.15,
      flatShading: true,
      transparent: true,
      opacity: 0.88
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x1e1f1f,
      wireframe: true,
      transparent: true,
      opacity: 0.24
    });
    const coreWire = new THREE.Mesh(new THREE.OctahedronGeometry(1.58, 0), wireMat);
    group.add(coreWire);

    // Orbiting sculptural low-poly shards
    const shards = [];
    const shardDefs = [
      { geo: new THREE.IcosahedronGeometry(0.58, 0), pos: [-3.1, 1.4, -0.8], color: 0xdc5648, speed: 0.7 },
      { geo: new THREE.TetrahedronGeometry(0.62, 0), pos: [3.2, -1.1, -0.6], color: 0x1e1f1f, speed: 0.9 },
      { geo: new THREE.DodecahedronGeometry(0.45, 0), pos: [2.4, 1.9, -1.6], color: 0xdbd6d0, speed: 0.55 },
      { geo: new THREE.OctahedronGeometry(0.42, 0), pos: [-2.5, -1.7, -1.4], color: 0xdc5648, speed: 0.8 },
      { geo: new THREE.TorusGeometry(0.5, 0.14, 6, 12), pos: [0.3, 2.55, -2.0], color: 0x1e1f1f, speed: 0.65 }
    ];

    shardDefs.forEach((def, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: def.color,
        roughness: 0.35,
        metalness: 0.25,
        flatShading: true
      });
      const mesh = new THREE.Mesh(def.geo, mat);
      mesh.position.set(...def.pos);
      mesh.userData = { basePos: [...def.pos], phase: idx * 1.3, speed: def.speed };
      group.add(mesh);
      shards.push(mesh);
    });

    // Subtle floating vertex dust
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
    }
    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const ptsMat = new THREE.PointsMaterial({
      color: 0x1e1f1f,
      size: 0.045,
      transparent: true,
      opacity: 0.35
    });
    const points = new THREE.Points(ptsGeo, ptsMat);
    scene.add(points);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const clock = new THREE.Clock();
    const animate = () => {
      this.rafId = requestAnimationFrame(animate);
      const t = this.reducedMotion ? 0 : clock.getElapsedTime();

      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.05;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.05;
      this.pulseEnergy *= 0.94;

      const scaleBoost = 1 + this.pulseEnergy * 0.14;
      coreMesh.scale.setScalar(scaleBoost);
      coreWire.scale.setScalar(scaleBoost * 1.02);

      coreMesh.rotation.y = t * 0.22 + this.mouse.x * 0.45 + this.scrollProgress * Math.PI * 1.5;
      coreMesh.rotation.x = t * 0.14 - this.mouse.y * 0.35;
      coreWire.rotation.copy(coreMesh.rotation);

      group.position.x = this.mouse.x * 0.45;
      group.position.y = this.mouse.y * 0.32 - (this.scrollProgress - 0.5) * 0.7;

      shards.forEach((shard) => {
        const { basePos, phase, speed } = shard.userData;
        shard.rotation.x = t * speed * 0.45;
        shard.rotation.y = t * speed * 0.55 + this.scrollProgress * 2.2;
        shard.position.y = basePos[1] + Math.sin(t * 0.9 + phase) * 0.25;
        shard.position.x = basePos[0] + Math.cos(t * 0.6 + phase) * 0.16;
      });

      points.rotation.y = t * 0.03 + this.mouse.x * 0.12;
      wireMat.color.setHex(this.isDark ? 0xdbd6d0 : 0x1e1f1f);
      ptsMat.color.setHex(this.isDark ? 0xdbd6d0 : 0x1e1f1f);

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
      this.rafId = requestAnimationFrame(draw);
      if (!this.reducedMotion) t += 0.012;

      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.06;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.06;
      this.pulseEnergy *= 0.94;

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5 + this.mouse.x * 40;
      const cy = h * 0.48 + this.mouse.y * 30;
      const r = Math.min(w, h) * (0.2 + this.pulseEnergy * 0.03);

      const strokeCol = this.isDark ? 'rgba(219,214,208,0.22)' : 'rgba(30,31,31,0.16)';
      ctx.strokeStyle = strokeCol;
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
      pts.forEach(([x, y]) => {
        ctx.moveTo(cx, cy);
        ctx.lineTo(x, y);
      });
      ctx.stroke();
    };

    draw();
  }
}
