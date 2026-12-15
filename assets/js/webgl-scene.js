/**
 * Garden Eight Recreation — WebGL 3D Engine (Three.js + 2D Fallback)
 * Recreates the floating sculptural totems, homeFooterGroup diorama,
 * About interactive animals, and AI Hachi / nuts-half particle scenes.
 */

const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const ANIMAL_COLORS = {
  lizard: 0x4b7f52,
  rabbit: 0xdbd6d0,
  raccoon: 0x6d6f70,
  cat: 0xe0835b,
  fox: 0xdc5648,
  goat: 0xc9c2b8,
  koala: 0x7a8288,
  hachi: 0x945739
};

export class GardenWebGL {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    this.scrollProgress = 0;
    this.currentPage = 'home';
    this.activeAnimal = 'lizard';
    this.isDark = false;
    this.pulseVal = 0;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.threeReady = false;

    window.addEventListener('pointermove', (e) => {
      this.mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    this._init();
  }

  setScrollProgress(p) {
    this.scrollProgress = Math.max(0, Math.min(1, p));
  }

  setPage(name) {
    this.currentPage = name;
    this.pulseVal = 0.8;
  }

  setAnimal(animal) {
    if (ANIMAL_COLORS[animal]) {
      this.activeAnimal = animal;
      this.pulseVal = 1.0;
    }
  }

  setDarkTheme(dark) {
    this.isDark = Boolean(dark);
  }

  pulse(strength = 0.8) {
    this.pulseVal = Math.min(1.5, this.pulseVal + strength);
  }

  async _init() {
    try {
      const THREE = await import(THREE_CDN);
      this._setupThree(THREE);
      this.threeReady = true;
    } catch {
      this._setupFallback2D();
    }
  }

  _buildAnimalTotem(THREE, animalKey) {
    const group = new THREE.Group();
    const color = ANIMAL_COLORS[animalKey] || 0xdbd6d0;
    const mat = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.35,
      metalness: 0.18,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2,
      flatShading: true
    });

    // Stylized faceted origami body + head + ears/tail per animal archetype
    const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), mat);
    body.scale.set(1.0, 0.85, 1.35);
    group.add(body);

    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), mat);
    head.position.set(0, 0.52, 0.55);
    group.add(head);

    const earGeo = new THREE.ConeGeometry(0.14, animalKey === 'rabbit' ? 0.58 : 0.3, 4);
    const earL = new THREE.Mesh(earGeo, mat);
    earL.position.set(-0.2, animalKey === 'rabbit' ? 0.98 : 0.84, 0.52);
    earL.rotation.z = 0.25;
    const earR = earL.clone();
    earR.position.x = 0.2;
    earR.rotation.z = -0.25;
    group.add(earL, earR);

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 5), mat);
    tail.position.set(0, 0.18, -0.78);
    tail.rotation.x = -0.95;
    group.add(tail);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x1e1f1f,
      wireframe: true,
      transparent: true,
      opacity: 0.16
    });
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.18, 0), wireMat);
    group.add(shell);
    group.userData.shellMat = wireMat;
    group.userData.bodyMat = mat;

    return group;
  }

  _buildStudioDiorama(THREE) {
    // Recreates homeFooterGroup / aboutFooterGroup: tilted desktop, phone, frame, plants, rabbit & lizard
    const stage = new THREE.Group();

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbd6d0,
      roughness: 0.18,
      metalness: 0.25,
      clearcoat: 1.0,
      flatShading: true
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0xdc5648,
      roughness: 0.35,
      metalness: 0.2,
      flatShading: true
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x262828,
      roughness: 0.45,
      metalness: 0.4,
      flatShading: true
    });

    // Floating desktop display
    const desktop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.35, 0.08), darkMat);
    desktop.position.set(-0.2, -0.25, -0.4);
    desktop.rotation.set(-0.32, -0.35, -0.42);
    const screenGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 1.18), accentMat);
    screenGlow.position.z = 0.045;
    desktop.add(screenGlow);
    stage.add(desktop);

    // Floating phone
    const phone = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.18, 0.06), glassMat);
    phone.position.set(-1.65, -0.35, 0.9);
    phone.rotation.set(-0.26, -0.28, -0.08);
    stage.add(phone);

    // Botanical sculptural cluster
    for (let i = 0; i < 6; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.9, 5), glassMat);
      const angle = (i / 6) * Math.PI * 2;
      leaf.position.set(Math.cos(angle) * 1.4, -0.6 + (i % 2) * 0.25, -1.2 + Math.sin(angle) * 0.4);
      leaf.rotation.set(Math.sin(angle) * 0.4, 0, Math.cos(angle) * 0.5);
      stage.add(leaf);
    }

    // Rabbit & Lizard totems inside the diorama
    const rabbit = this._buildAnimalTotem(THREE, 'rabbit');
    rabbit.scale.setScalar(0.55);
    rabbit.position.set(1.25, -0.4, 1.2);
    stage.add(rabbit);

    const lizard = this._buildAnimalTotem(THREE, 'lizard');
    lizard.scale.setScalar(0.32);
    lizard.position.set(-0.9, 0.45, 0.2);
    stage.add(lizard);

    stage.userData.animItems = [desktop, phone, rabbit, lizard];
    return stage;
  }

  _setupThree(THREE) {
    const renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 10);

    const amb = new THREE.AmbientLight(0xffffff, 1.15);
    scene.add(amb);

    const spotMain = new THREE.DirectionalLight(0xfff6ed, 2.2);
    spotMain.position.set(-3, 12, 8);
    scene.add(spotMain);

    const spotWarm = new THREE.DirectionalLight(0xe0835b, 1.7);
    spotWarm.position.set(10, -2, 8);
    scene.add(spotWarm);

    // Group 1: Hero / Default Floating Faceted Totems & Nuts Particles
    const heroGroup = new THREE.Group();
    const totem = this._buildAnimalTotem(THREE, 'hachi');
    totem.scale.setScalar(1.15);
    heroGroup.add(totem);

    const nuts = [];
    const nutGeo = new THREE.IcosahedronGeometry(0.24, 0);
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshPhysicalMaterial({
        color: i % 3 === 0 ? 0xdc5648 : (i % 2 === 0 ? 0xdbd6d0 : 0x3c3c3c),
        roughness: 0.28,
        metalness: 0.2,
        clearcoat: 0.8,
        flatShading: true
      });
      const m = new THREE.Mesh(nutGeo, mat);
      const r = 2.4 + (i % 4) * 0.65;
      const a = (i / 14) * Math.PI * 2;
      m.position.set(Math.cos(a) * r, Math.sin(a * 1.4) * 1.7, (i % 3 - 1) * 1.1);
      m.userData = { base: m.position.clone(), speed: 0.4 + (i % 5) * 0.12, phase: i * 0.8 };
      heroGroup.add(m);
      nuts.push(m);
    }
    scene.add(heroGroup);

    // Group 2: Studio Footer Diorama (homeFooterGroup)
    const dioramaGroup = this._buildStudioDiorama(THREE);
    dioramaGroup.visible = false;
    scene.add(dioramaGroup);

    // Group 3: About Animal Spotlight
    const animalGroup = new THREE.Group();
    const animalMesh = this._buildAnimalTotem(THREE, 'lizard');
    animalMesh.scale.setScalar(1.35);
    animalGroup.add(animalMesh);
    animalGroup.visible = false;
    scene.add(animalGroup);

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }, { passive: true });

    const clock = new THREE.Clock();
    let lastAnimal = 'lizard';

    const tick = () => {
      requestAnimationFrame(tick);
      const t = this.reducedMotion ? 0 : clock.getElapsedTime();

      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.055;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.055;
      this.pulseVal *= 0.94;

      camera.position.x = this.mouse.x * 0.65;
      camera.position.y = this.mouse.y * 0.42;
      camera.lookAt(0, 0, 0);

      // Switch visible 3D stage based on active page & scroll position
      const showDiorama = (this.currentPage === 'home' && this.isDark);
      const showAnimal = (this.currentPage === 'about');

      heroGroup.visible = !showDiorama && !showAnimal;
      dioramaGroup.visible = showDiorama;
      animalGroup.visible = showAnimal;

      if (this.activeAnimal !== lastAnimal) {
        lastAnimal = this.activeAnimal;
        const targetColor = ANIMAL_COLORS[lastAnimal] || 0xdbd6d0;
        animalMesh.userData.bodyMat.color.setHex(targetColor);
      }

      // Animate hero group
      totem.rotation.y = t * 0.28 + this.scrollProgress * Math.PI * 2 + this.mouse.x * 0.5;
      totem.rotation.x = Math.sin(t * 0.35) * 0.2 - this.mouse.y * 0.35;
      totem.scale.setScalar(1.15 + this.pulseVal * 0.14);
      totem.userData.shellMat.color.setHex(this.isDark ? 0xdbd6d0 : 0x1e1f1f);

      nuts.forEach((m) => {
        const { base, speed, phase } = m.userData;
        m.position.y = base.y + Math.sin(t * speed + phase) * 0.28;
        m.position.x = base.x + Math.cos(t * speed * 0.7 + phase) * 0.18;
        m.rotation.x = t * speed;
        m.rotation.y = t * speed * 1.1;
      });

      // Animate diorama
      dioramaGroup.rotation.y = Math.sin(t * 0.25) * 0.18 + this.mouse.x * 0.25;
      dioramaGroup.userData.animItems.forEach((obj, idx) => {
        obj.position.y += Math.sin(t * 0.8 + idx) * 0.0012;
      });

      // Animate About animal
      animalMesh.rotation.y = t * 0.45 + this.mouse.x * 0.6;
      animalMesh.rotation.x = Math.sin(t * 0.4) * 0.15;
      animalMesh.scale.setScalar(1.35 + this.pulseVal * 0.15);

      renderer.render(scene, camera);
    };

    tick();
  }

  _setupFallback2D() {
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
      if (!this.reducedMotion) t += 0.014;
      this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.05;
      this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.05;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5 + this.mouse.x * 35;
      const cy = h * 0.5 + this.mouse.y * 25;
      const r = Math.min(w, h) * 0.22;
      ctx.strokeStyle = this.isDark ? 'rgba(219,214,208,0.2)' : 'rgba(30,31,31,0.16)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + t + this.scrollProgress * 2;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    };
    draw();
  }
}

/**
 * Generates animated or stylized SVG/Canvas thumbnail art inside marquee .thumb capsules
 */
export function createCapsuleVisual(palette) {
  const el = document.createElement('span');
  el.className = 'thumb-art';
  const [c1, c2, c3] = palette || ['#1e1f1f', '#dc5648', '#dbd6d0'];
  el.style.background = `radial-gradient(circle at 30% 30%, ${c2}, ${c1} 65%, ${c3 || c1})`;
  return el;
}
