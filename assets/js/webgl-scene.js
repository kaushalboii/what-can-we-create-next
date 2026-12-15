/**
 * Living 3D Botanical Trilogy (Three.js + 2D Fallback)
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 *
 * Three living sculptures that blossom from dormant stone/wood (0.0) into
 * lush moss, leaves, and coral-gold-ivory wildflowers (1.0):
 *   1. MIND (Hero): Sculpted stone bust + dead-to-blossom tree growing from mind.
 *   2. HAND (Studio): Arched mossy stone hand + fingers blossoming with coral/white flowers.
 *   3. BACKBONE (Dark Footer): Porcelain vertebral spine overgrown with grass & blossoms.
 */

import { CONFIG } from './config.js';

const THREE_BASE = 'https://cdn.jsdelivr.net/npm/three@0.170.0';
const THREE_CDN = `${THREE_BASE}/build/three.module.min.js`;
const ROOM_ENV_CDN = `${THREE_BASE}/examples/jsm/environments/RoomEnvironment.js`;
const GLTF_LOADER_CDN = `${THREE_BASE}/examples/jsm/loaders/GLTFLoader.js`;
const DRACO_LOADER_CDN = `${THREE_BASE}/examples/jsm/loaders/DRACOLoader.js`;
const DRACO_DECODER_PATH = `${THREE_BASE}/examples/jsm/libs/draco/`;

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export class BackgroundScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    this.scrollProgress = 0;
    this.bloomTarget = 0.22;
    this.bloomCurrent = 0.08;
    this.pulseEnergy = 0;
    this.isDark = false;
    this.forcedSculpture = null; // null | 'mind' | 'hand' | 'backbone'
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
    this.forcedSculpture = mode || null;
    this.pulse(0.9);
  }

  setDarkTheme(isDark) {
    this.isDark = Boolean(isDark);
  }

  pulse(strength = 0.9) {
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
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.15, 9.6);

    try {
      const { RoomEnvironment } = await import(ROOM_ENV_CDN);
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environmentIntensity = 0.78;
    } catch {
      // Fallback lights handle shading
    }

    const amb = new THREE.AmbientLight(0xfff9f2, 0.95);
    scene.add(amb);

    const sunLight = new THREE.DirectionalLight(0xfff4e0, 2.3);
    sunLight.position.set(6, 8, 7);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xdc5648, 1.3);
    rimLight.position.set(-7, 2, -4);
    scene.add(rimLight);

    const bioLight = new THREE.DirectionalLight(0x8bb86c, 1.15);
    bioLight.position.set(-4, 6, 6);
    scene.add(bioLight);

    let customGlb = null;
    if (CONFIG.customGlbUrl && typeof CONFIG.customGlbUrl === 'string') {
      customGlb = await this._tryLoadCustomGlb(THREE, CONFIG.customGlbUrl);
      if (customGlb) scene.add(customGlb);
    }

    const bustScene = customGlb ? null : this._buildBlossomBustScene(THREE);
    if (bustScene) scene.add(bustScene.group);

    const handScene = customGlb ? null : this._buildHandScene(THREE);
    if (handScene) {
      handScene.group.visible = false;
      scene.add(handScene.group);
    }

    const backboneScene = this._buildBackboneScene(THREE);
    backboneScene.group.visible = false;
    scene.add(backboneScene.group);

    // Floating pollen / seed spores
    const sporeCount = 120;
    const sporePos = new Float32Array(sporeCount * 3);
    const rand = seededRand(8801);
    for (let i = 0; i < sporeCount; i++) {
      sporePos[i * 3] = (rand() - 0.5) * 14;
      sporePos[i * 3 + 1] = (rand() - 0.5) * 10;
      sporePos[i * 3 + 2] = (rand() - 0.5) * 7 - 1;
    }
    const sporeGeo = new THREE.BufferGeometry();
    sporeGeo.setAttribute('position', new THREE.BufferAttribute(sporePos, 3));
    const sporeMat = new THREE.PointsMaterial({
      color: 0xe6c35c,
      size: 0.055,
      transparent: true,
      opacity: 0.45
    });
    const spores = new THREE.Points(sporeGeo, sporeMat);
    scene.add(spores);

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }, { passive: true });

    const dummy = new THREE.Object3D();
    const clock = new THREE.Clock();

    const animate = () => {
      requestAnimationFrame(animate);
      const t = this.reducedMotion ? 0 : clock.getElapsedTime();

      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.05;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.05;
      this.bloomCurrent += (this.bloomTarget - this.bloomCurrent) * 0.05;
      this.pulseEnergy *= 0.93;

      const bloom = clamp01(this.bloomCurrent + this.pulseEnergy * 0.06);

      // Determine active sculpture: forced override OR scroll-driven trilogy
      let activeMode = this.forcedSculpture;
      if (!activeMode) {
        if (this.isDark) activeMode = 'backbone';
        else if (this.scrollProgress >= 0.23) activeMode = 'hand';
        else activeMode = 'mind';
      }

      if (customGlb) {
        customGlb.visible = activeMode !== 'backbone';
        customGlb.rotation.y = t * 0.22 + this.mouse.x * 0.45;
        customGlb.position.y = this.mouse.y * 0.25;
      }

      // 1. MIND (Bust + Tree)
      if (bustScene) {
        bustScene.group.visible = activeMode === 'mind';
        if (bustScene.group.visible) {
          bustScene.group.position.x = 1.15 + this.mouse.x * 0.42;
          bustScene.group.position.y = -1.05 + this.mouse.y * 0.28 - this.scrollProgress * 0.4;
          bustScene.group.rotation.y = -0.35 + this.mouse.x * 0.28 + Math.sin(t * 0.25) * 0.06;

          bustScene.stoneMat.color.copy(bustScene.dormantColor).lerp(bustScene.livingStoneColor, smoothstep(0.05, 0.75, bloom));
          bustScene.barkMat.color.copy(bustScene.deadBarkColor).lerp(bustScene.liveBarkColor, smoothstep(0.1, 0.8, bloom));

          const grassScale = smoothstep(0.08, 0.55, bloom);
          bustScene.grassInstances.forEach((item, idx) => {
            const sway = Math.sin(t * 1.9 + item.phase) * 0.14 * grassScale;
            dummy.position.copy(item.pos);
            dummy.rotation.set(item.rot.x + sway, item.rot.y, item.rot.z + sway * 0.7);
            const s = Math.max(0.0001, item.scale * grassScale);
            dummy.scale.set(s, s * (0.65 + 0.55 * grassScale), s);
            dummy.updateMatrix();
            bustScene.grassMesh.setMatrixAt(idx, dummy.matrix);
          });
          bustScene.grassMesh.instanceMatrix.needsUpdate = true;

          const leafGrowth = smoothstep(0.3, 0.78, bloom);
          bustScene.leafInstances.forEach((item, idx) => {
            const delay = clamp01((leafGrowth - item.delay * 0.35) / 0.65);
            const flutter = Math.sin(t * 2.4 + item.phase) * 0.18 * delay;
            dummy.position.copy(item.pos);
            dummy.rotation.set(item.rot.x + flutter, item.rot.y + flutter, item.rot.z);
            dummy.scale.setScalar(Math.max(0.0001, item.scale * delay));
            dummy.updateMatrix();
            bustScene.leafMesh.setMatrixAt(idx, dummy.matrix);
          });
          bustScene.leafMesh.instanceMatrix.needsUpdate = true;

          const flowerGrowth = smoothstep(0.58, 1.0, bloom);
          bustScene.flowerInstances.forEach((item, idx) => {
            const pop = clamp01((flowerGrowth - item.delay * 0.35) / 0.65);
            const sway = Math.sin(t * 1.7 + item.phase) * 0.12 * pop;
            dummy.position.copy(item.pos);
            dummy.rotation.set(item.rot.x + sway, item.rot.y + t * 0.25, item.rot.z + sway);
            dummy.scale.setScalar(Math.max(0.0001, item.scale * pop));
            dummy.updateMatrix();
            bustScene.flowerMesh.setMatrixAt(idx, dummy.matrix);
          });
          bustScene.flowerMesh.instanceMatrix.needsUpdate = true;
        }
      }

      // 2. HAND (Mossy Hand + Coral/White Flowers)
      if (handScene) {
        handScene.group.visible = activeMode === 'hand';
        if (handScene.group.visible) {
          handScene.group.position.x = -0.35 + this.mouse.x * 0.4;
          handScene.group.position.y = -0.25 + this.mouse.y * 0.24 + Math.sin(t * 0.5) * 0.08;
          handScene.group.rotation.y = 0.25 + this.mouse.x * 0.22;
          handScene.group.rotation.z = -0.14 + Math.sin(t * 0.35) * 0.04;

          handScene.skinMat.color.copy(handScene.dormantColor).lerp(handScene.mossStoneColor, smoothstep(0.05, 0.7, bloom));

          const mossScale = smoothstep(0.1, 0.6, bloom);
          handScene.mossInstances.forEach((item, idx) => {
            const sway = Math.sin(t * 2.0 + item.phase) * 0.12 * mossScale;
            dummy.position.copy(item.pos);
            dummy.rotation.set(item.rot.x + sway, item.rot.y, item.rot.z + sway * 0.6);
            dummy.scale.setScalar(Math.max(0.0001, item.scale * mossScale));
            dummy.updateMatrix();
            handScene.mossMesh.setMatrixAt(idx, dummy.matrix);
          });
          handScene.mossMesh.instanceMatrix.needsUpdate = true;

          const flowerGrowth = smoothstep(0.42, 0.98, bloom);
          handScene.coralInstances.forEach((item, idx) => {
            const pop = clamp01((flowerGrowth - item.delay * 0.35) / 0.65);
            const sway = Math.sin(t * 1.8 + item.phase) * 0.12 * pop;
            dummy.position.copy(item.pos);
            dummy.rotation.set(item.rot.x + sway, item.rot.y + t * 0.2, item.rot.z);
            dummy.scale.setScalar(Math.max(0.0001, item.scale * pop));
            dummy.updateMatrix();
            handScene.coralMesh.setMatrixAt(idx, dummy.matrix);
          });
          handScene.coralMesh.instanceMatrix.needsUpdate = true;

          handScene.whiteInstances.forEach((item, idx) => {
            const pop = clamp01((flowerGrowth - item.delay * 0.35) / 0.65);
            const sway = Math.sin(t * 1.6 + item.phase) * 0.12 * pop;
            dummy.position.copy(item.pos);
            dummy.rotation.set(item.rot.x + sway, item.rot.y - t * 0.2, item.rot.z);
            dummy.scale.setScalar(Math.max(0.0001, item.scale * pop));
            dummy.updateMatrix();
            handScene.whiteMesh.setMatrixAt(idx, dummy.matrix);
          });
          handScene.whiteMesh.instanceMatrix.needsUpdate = true;
        }
      }

      // 3. BACKBONE (Dark Footer Vertebral Bridge)
      backboneScene.group.visible = activeMode === 'backbone';
      if (backboneScene.group.visible) {
        backboneScene.group.position.x = this.mouse.x * 0.45;
        backboneScene.group.position.y = -0.15 + this.mouse.y * 0.25;
        backboneScene.group.rotation.y = this.mouse.x * 0.16 + Math.sin(t * 0.25) * 0.05;
        backboneScene.group.rotation.x = 0.18 - this.mouse.y * 0.12;

        const spineBloom = Math.max(0.55, bloom);
        backboneScene.grassInstances.forEach((item, idx) => {
          const sway = Math.sin(t * 2.1 + item.phase) * 0.16;
          dummy.position.copy(item.pos);
          dummy.rotation.set(item.rot.x + sway, item.rot.y, item.rot.z + sway * 0.6);
          dummy.scale.setScalar(Math.max(0.0001, item.scale * spineBloom));
          dummy.updateMatrix();
          backboneScene.grassMesh.setMatrixAt(idx, dummy.matrix);
        });
        backboneScene.grassMesh.instanceMatrix.needsUpdate = true;

        backboneScene.flowerInstances.forEach((item, idx) => {
          const sway = Math.sin(t * 1.8 + item.phase) * 0.12;
          dummy.position.copy(item.pos);
          dummy.rotation.set(item.rot.x + sway, item.rot.y + t * 0.2, item.rot.z);
          dummy.scale.setScalar(Math.max(0.0001, item.scale * smoothstep(0.25, 0.95, spineBloom)));
          dummy.updateMatrix();
          backboneScene.flowerMesh.setMatrixAt(idx, dummy.matrix);
        });
        backboneScene.flowerMesh.instanceMatrix.needsUpdate = true;
      }

      spores.rotation.y = t * 0.03 + this.mouse.x * 0.08;
      spores.position.y = Math.sin(t * 0.2) * 0.15;
      sporeMat.opacity = 0.12 + bloom * 0.55;

      renderer.render(scene, camera);
    };

    animate();
  }

  _buildBlossomBustScene(THREE) {
    const rand = seededRand(4207);
    const group = new THREE.Group();

    const dormantColor = new THREE.Color(0x6d6a64);
    const livingStoneColor = new THREE.Color(0x495b3c);
    const stoneMat = new THREE.MeshStandardMaterial({
      color: dormantColor.clone(),
      roughness: 0.92,
      metalness: 0.04,
      flatShading: true
    });

    const deadBarkColor = new THREE.Color(0x4e4640);
    const liveBarkColor = new THREE.Color(0x3f2e21);
    const barkMat = new THREE.MeshStandardMaterial({
      color: deadBarkColor.clone(),
      roughness: 0.88,
      metalness: 0.05,
      flatShading: true
    });

    const bustGroup = new THREE.Group();
    const torsoGeo = new THREE.SphereGeometry(1.42, 22, 18);
    torsoGeo.scale(1.05, 1.35, 0.82);
    const torso = new THREE.Mesh(torsoGeo, stoneMat);
    torso.position.set(-0.55, -0.75, 0);
    torso.rotation.z = -0.18;
    bustGroup.add(torso);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 1.05, 14), stoneMat);
    neck.position.set(0.28, 0.62, 0);
    neck.rotation.z = -0.68;
    bustGroup.add(neck);

    const headGeo = new THREE.IcosahedronGeometry(0.68, 2);
    headGeo.scale(0.92, 1.16, 0.84);
    const head = new THREE.Mesh(headGeo, stoneMat);
    head.position.set(0.76, 1.28, 0);
    head.rotation.z = -0.48;
    bustGroup.add(head);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 6), stoneMat);
    nose.position.set(1.32, 1.15, 0);
    nose.rotation.z = -1.65;
    bustGroup.add(nose);
    group.add(bustGroup);

    const branchTips = [];
    const addBranch = (start, dir, length, radius, depth) => {
      const end = start.clone().addScaledVector(dir, length);
      const mid = start.clone().lerp(end, 0.5);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.65, radius, length, 7), barkMat);
      cyl.position.copy(mid);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      group.add(cyl);

      if (depth >= 2) branchTips.push(end.clone());
      if (depth >= 4) return;

      const children = depth === 0 ? 3 : 2;
      for (let i = 0; i < children; i++) {
        const spreadX = (rand() - 0.5) * 0.9 - 0.22;
        const spreadY = 0.55 + rand() * 0.45;
        const spreadZ = (rand() - 0.5) * 0.85;
        const nextDir = new THREE.Vector3(dir.x + spreadX, dir.y + spreadY, dir.z + spreadZ).normalize();
        addBranch(end, nextDir, length * (0.68 + rand() * 0.14), radius * 0.64, depth + 1);
      }
    };

    const crownOrigin = new THREE.Vector3(0.32, 1.55, 0);
    addBranch(crownOrigin, new THREE.Vector3(-0.75, 0.72, 0.08).normalize(), 0.92, 0.085, 0);
    addBranch(crownOrigin, new THREE.Vector3(-0.42, 0.92, -0.15).normalize(), 0.78, 0.065, 1);

    const grassCount = 720;
    const bladeGeo = new THREE.ConeGeometry(0.028, 0.34, 4);
    bladeGeo.translate(0, 0.17, 0);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x5c8a36, roughness: 0.72, flatShading: true });
    const grassMesh = new THREE.InstancedMesh(bladeGeo, bladeMat, grassCount);
    const grassInstances = [];

    for (let i = 0; i < grassCount; i++) {
      const targetPart = i < 460 ? 'torso' : 'head';
      const u = rand() * Math.PI * 2;
      const v = Math.acos(2 * rand() - 1);
      const nx = Math.sin(v) * Math.cos(u);
      const ny = Math.cos(v);
      const nz = Math.sin(v) * Math.sin(u);

      const pos = targetPart === 'torso'
        ? new THREE.Vector3(nx * 1.44 * 1.05 - 0.55, ny * 1.44 * 1.32 - 0.75, nz * 1.44 * 0.82)
        : new THREE.Vector3(nx * 0.69 * 0.92 + 0.76, ny * 0.69 * 1.15 + 1.28, nz * 0.69 * 0.84);

      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx, ny, nz).normalize());
      grassInstances.push({ pos, rot: new THREE.Euler().setFromQuaternion(q), scale: 0.65 + rand() * 0.85, phase: rand() * Math.PI * 2 });
    }
    group.add(grassMesh);

    const leafCount = 340;
    const leafGeo = new THREE.OctahedronGeometry(0.11, 0);
    leafGeo.scale(1.2, 0.45, 0.85);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x6ea644, roughness: 0.58, flatShading: true });
    const leafMesh = new THREE.InstancedMesh(leafGeo, leafMat, leafCount);
    const leafInstances = [];

    for (let i = 0; i < leafCount; i++) {
      const tip = branchTips[i % Math.max(1, branchTips.length)] || new THREE.Vector3(-0.6, 2.5, 0);
      leafInstances.push({
        pos: tip.clone().add(new THREE.Vector3((rand() - 0.5) * 0.55, (rand() - 0.5) * 0.48, (rand() - 0.5) * 0.55)),
        rot: new THREE.Euler(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI),
        scale: 0.65 + rand() * 0.95,
        phase: rand() * Math.PI * 2,
        delay: rand()
      });
    }
    group.add(leafMesh);

    const flowerCount = 135;
    const flowerGeo = new THREE.DodecahedronGeometry(0.068, 0);
    flowerGeo.scale(1.25, 0.6, 1.25);
    const flowerMat = new THREE.MeshStandardMaterial({ color: 0xf4c84c, emissive: 0x5c4208, emissiveIntensity: 0.35, roughness: 0.4, flatShading: true });
    const flowerMesh = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
    const flowerInstances = [];

    for (let i = 0; i < flowerCount; i++) {
      const pos = i < 75
        ? new THREE.Vector3(-1.25 + rand() * 1.1, 0.52 + rand() * 0.55, (rand() - 0.5) * 0.95)
        : (branchTips[i % Math.max(1, branchTips.length)] || new THREE.Vector3(-0.5, 2.6, 0)).clone().add(new THREE.Vector3((rand() - 0.5) * 0.45, rand() * 0.35, (rand() - 0.5) * 0.45));
      flowerInstances.push({ pos, rot: new THREE.Euler(rand() * 0.5, rand() * Math.PI * 2, rand() * 0.5), scale: 0.75 + rand() * 0.95, phase: rand() * Math.PI * 2, delay: rand() });
    }
    group.add(flowerMesh);

    return { group, stoneMat, barkMat, dormantColor, livingStoneColor, deadBarkColor, liveBarkColor, grassMesh, grassInstances, leafMesh, leafInstances, flowerMesh, flowerInstances };
  }

  _buildHandScene(THREE) {
    // Recreates Image 3 metaphor: arched mossy hand with fingers curved & coral/white wildflowers
    const rand = seededRand(7723);
    const group = new THREE.Group();

    const dormantColor = new THREE.Color(0x3a3934);
    const mossStoneColor = new THREE.Color(0x2f3b22);
    const skinMat = new THREE.MeshStandardMaterial({
      color: dormantColor.clone(),
      roughness: 0.9,
      metalness: 0.05,
      flatShading: true
    });

    // Palm & wrist arch
    const palmGeo = new THREE.BoxGeometry(2.3, 0.62, 1.65, 6, 3, 5);
    const palm = new THREE.Mesh(palmGeo, skinMat);
    palm.position.set(0.35, 0.25, 0);
    palm.rotation.z = 0.08;
    group.add(palm);

    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 1.9, 10), skinMat);
    wrist.rotation.z = Math.PI / 2 - 0.14;
    wrist.position.set(2.1, 0.45, 0);
    group.add(wrist);

    // 4 curving fingers + thumb
    const fingerSpecs = [
      { z: -0.62, len: 1.45, scale: 0.22, rotZ: 0.52 },
      { z: -0.22, len: 1.68, scale: 0.24, rotZ: 0.62 },
      { z: 0.2, len: 1.56, scale: 0.23, rotZ: 0.58 },
      { z: 0.6, len: 1.28, scale: 0.2, rotZ: 0.48 },
      { z: 0.95, len: 1.02, scale: 0.24, rotZ: 0.35 }
    ];

    const flowerAnchors = [];
    fingerSpecs.forEach((f, idx) => {
      const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(f.scale, f.len * 0.52, 4, 8), skinMat);
      seg1.position.set(-0.92, 0.08, f.z);
      seg1.rotation.z = Math.PI / 2 + f.rotZ * 0.6;
      group.add(seg1);

      const seg2 = new THREE.Mesh(new THREE.CapsuleGeometry(f.scale * 0.88, f.len * 0.48, 4, 8), skinMat);
      seg2.position.set(-1.58 - idx * 0.02, -0.52, f.z);
      seg2.rotation.z = Math.PI / 2 + f.rotZ * 1.45;
      group.add(seg2);

      flowerAnchors.push(new THREE.Vector3(-0.6, 0.48, f.z));
    });

    // Velvet moss tufts covering the back of the hand & fingers
    const mossCount = 680;
    const mossGeo = new THREE.ConeGeometry(0.032, 0.24, 4);
    mossGeo.translate(0, 0.12, 0);
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x628c35, roughness: 0.8, flatShading: true });
    const mossMesh = new THREE.InstancedMesh(mossGeo, mossMat, mossCount);
    const mossInstances = [];

    for (let i = 0; i < mossCount; i++) {
      const onFinger = i < 240;
      let pos;
      if (onFinger) {
        const f = fingerSpecs[i % fingerSpecs.length];
        const t = rand();
        pos = new THREE.Vector3(-0.7 - t * 1.0, 0.25 - t * 0.72, f.z + (rand() - 0.5) * 0.26);
      } else {
        pos = new THREE.Vector3(-0.65 + rand() * 2.5, 0.54 + (rand() - 0.3) * 0.18, (rand() - 0.5) * 1.55);
      }
      mossInstances.push({
        pos,
        rot: new THREE.Euler((rand() - 0.5) * 0.65, rand() * Math.PI, (rand() - 0.5) * 0.65),
        scale: 0.7 + rand() * 0.9,
        phase: rand() * Math.PI * 2
      });
    }
    group.add(mossMesh);

    // Coral-orange & ivory wildflowers blooming across the knuckles & dorsal hand (matching Image 3!)
    const coralCount = 85;
    const whiteCount = 95;
    const fGeo = new THREE.DodecahedronGeometry(0.064, 0);
    fGeo.scale(1.2, 0.65, 1.2);
    const coralMat = new THREE.MeshStandardMaterial({ color: 0xdc5648, emissive: 0x4d1812, emissiveIntensity: 0.28, roughness: 0.45, flatShading: true });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, emissive: 0x423e36, emissiveIntensity: 0.25, roughness: 0.45, flatShading: true });

    const coralMesh = new THREE.InstancedMesh(fGeo, coralMat, coralCount);
    const whiteMesh = new THREE.InstancedMesh(fGeo, whiteMat, whiteCount);
    const coralInstances = [];
    const whiteInstances = [];

    for (let i = 0; i < coralCount; i++) {
      coralInstances.push({
        pos: new THREE.Vector3(-0.45 + rand() * 2.1, 0.62 + rand() * 0.28, (rand() - 0.5) * 1.3),
        rot: new THREE.Euler(rand() * 0.4, rand() * Math.PI * 2, rand() * 0.4),
        scale: 0.7 + rand() * 0.85,
        phase: rand() * Math.PI * 2,
        delay: rand()
      });
    }
    for (let i = 0; i < whiteCount; i++) {
      const anchor = flowerAnchors[i % flowerAnchors.length];
      whiteInstances.push({
        pos: anchor.clone().add(new THREE.Vector3(rand() * 1.9, 0.14 + rand() * 0.3, (rand() - 0.5) * 0.45)),
        rot: new THREE.Euler(rand() * 0.4, rand() * Math.PI * 2, rand() * 0.4),
        scale: 0.65 + rand() * 0.9,
        phase: rand() * Math.PI * 2,
        delay: rand()
      });
    }
    group.add(coralMesh, whiteMesh);

    return { group, skinMat, dormantColor, mossStoneColor, mossMesh, mossInstances, coralMesh, coralInstances, whiteMesh, whiteInstances };
  }

  _buildBackboneScene(THREE) {
    const rand = seededRand(9104);
    const group = new THREE.Group();

    const boneMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8dce2,
      roughness: 0.55,
      metalness: 0.08,
      clearcoat: 0.35,
      flatShading: true
    });

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.2, 0.85, -0.5),
      new THREE.Vector3(-1.8, -0.25, 0.2),
      new THREE.Vector3(0.4, -0.45, 0.4),
      new THREE.Vector3(2.4, 0.1, 0.1),
      new THREE.Vector3(4.2, 1.1, -0.6)
    ]);

    const vertebraeCount = 15;
    const vertGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.34, 8);
    const spinousGeo = new THREE.BoxGeometry(0.14, 0.46, 0.24);
    const spinePoints = [];

    for (let i = 0; i < vertebraeCount; i++) {
      const u = i / (vertebraeCount - 1);
      const pt = curve.getPoint(u);
      const tangent = curve.getTangent(u);
      spinePoints.push(pt);

      const vert = new THREE.Group();
      const body = new THREE.Mesh(vertGeo, boneMat);
      body.rotation.z = Math.PI / 2;
      vert.add(body);

      const proc = new THREE.Mesh(spinousGeo, boneMat);
      proc.position.set(0, 0.36, 0);
      proc.rotation.x = -0.35;
      vert.add(proc);

      const transL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.68), boneMat);
      vert.add(transL);

      vert.position.copy(pt);
      vert.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tangent);
      group.add(vert);
    }

    const grassCount = 560;
    const bladeGeo = new THREE.ConeGeometry(0.026, 0.42, 4);
    bladeGeo.translate(0, 0.21, 0);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x629642, roughness: 0.72, flatShading: true });
    const grassMesh = new THREE.InstancedMesh(bladeGeo, bladeMat, grassCount);
    const grassInstances = [];

    for (let i = 0; i < grassCount; i++) {
      const base = spinePoints[i % spinePoints.length];
      grassInstances.push({
        pos: base.clone().add(new THREE.Vector3((rand() - 0.5) * 0.55, 0.18 + (rand() - 0.35) * 0.38, (rand() - 0.5) * 0.65)),
        rot: new THREE.Euler((rand() - 0.5) * 0.6, rand() * Math.PI, (rand() - 0.5) * 0.6),
        scale: 0.65 + rand() * 0.95,
        phase: rand() * Math.PI * 2
      });
    }
    group.add(grassMesh);

    const flowerCount = 110;
    const flowerGeo = new THREE.DodecahedronGeometry(0.072, 0);
    flowerGeo.scale(1.25, 0.6, 1.25);
    const flowerMat = new THREE.MeshStandardMaterial({ color: 0xf7e7a9, emissive: 0x6b5614, emissiveIntensity: 0.35, roughness: 0.4, flatShading: true });
    const flowerMesh = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
    const flowerInstances = [];

    for (let i = 0; i < flowerCount; i++) {
      const base = spinePoints[i % spinePoints.length];
      flowerInstances.push({
        pos: base.clone().add(new THREE.Vector3((rand() - 0.5) * 0.5, 0.35 + rand() * 0.42, (rand() - 0.5) * 0.6)),
        rot: new THREE.Euler(rand() * 0.5, rand() * Math.PI * 2, rand() * 0.5),
        scale: 0.75 + rand() * 0.9,
        phase: rand() * Math.PI * 2
      });
    }
    group.add(flowerMesh);

    return { group, grassMesh, grassInstances, flowerMesh, flowerInstances };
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

      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 3.4 / maxDim;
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
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.58;
      const cy = h * 0.62;
      const bloom = this.bloomCurrent;

      const drawBranch = (x, y, len, angle, depth) => {
        if (depth > 4) return;
        const nx = x + Math.cos(angle) * len;
        const ny = y + Math.sin(angle) * len;
        ctx.strokeStyle = this.isDark ? 'rgba(219,214,208,0.28)' : 'rgba(63,46,33,0.35)';
        ctx.lineWidth = Math.max(1, 5 - depth);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(nx, ny);
        ctx.stroke();

        if (depth >= 2 && bloom > 0.35) {
          ctx.fillStyle = `rgba(110,166,68,${bloom * 0.55})`;
          ctx.beginPath();
          ctx.arc(nx, ny, 7 * bloom, 0, Math.PI * 2);
          ctx.fill();
        }
        if (depth >= 3 && bloom > 0.65) {
          ctx.fillStyle = `rgba(244,200,76,${bloom * 0.8})`;
          ctx.beginPath();
          ctx.arc(nx + 4, ny - 4, 4 * bloom, 0, Math.PI * 2);
          ctx.fill();
        }

        const sway = Math.sin(t + depth) * 0.06;
        drawBranch(nx, ny, len * 0.72, angle - 0.38 + sway, depth + 1);
        drawBranch(nx, ny, len * 0.72, angle + 0.34 + sway, depth + 1);
      };

      drawBranch(cx, cy, Math.min(w, h) * 0.12, -Math.PI * 0.65, 0);
    };
    draw();
  }
}
