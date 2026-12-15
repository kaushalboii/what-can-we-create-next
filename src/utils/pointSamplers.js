/**
 * Pure-Code 44,000-Point 3D Sculpture Generators (Zero GLBs / Zero Images)
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 *
 * Generates 5 aligned 44,000-point Float32Array morph targets + per-point color palettes:
 *   0: Dormant Mind Silhouette & Bare L-System Fractal Tree
 *   1: Full-Blossom Botanical Canopy & Fibonacci Idea Globe
 *   2: Double-Helix DNA Idea Waveform
 *   3: Receding 3D Vertebral Backbone Tunnel
 *   4: Normalized Rectangular Frame Template (scaled in shader/world to target DOM box)
 */

function makeRng(seed = 44000) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateMorphTargets(count = 44000) {
  const rand = makeRng(202604);

  const pos0 = new Float32Array(count * 3); // Dormant Mind + Bare Tree
  const pos1 = new Float32Array(count * 3); // Living Blossom Canopy + Fibonacci Globe
  const pos2 = new Float32Array(count * 3); // Double-Helix DNA Waveform
  const pos3 = new Float32Array(count * 3); // Vertebral Backbone & 3D Tunnel
  const pos4 = new Float32Array(count * 3); // Normalized Screen-Space Frame (-0.5..0.5)

  const col0 = new Float32Array(count * 3);
  const col1 = new Float32Array(count * 3);
  const phases = new Float32Array(count);

  // Precompute recursive 3D L-system tree segments for Target 0 & Target 1
  const segments = [];
  const leafAnchors = [];
  const buildBranch = (x, y, z, dx, dy, dz, len, depth) => {
    const ex = x + dx * len;
    const ey = y + dy * len;
    const ez = z + dz * len;
    segments.push({ x, y, z, ex, ey, ez, depth });
    if (depth >= 2) leafAnchors.push({ x: ex, y: ey, z: ez, depth });
    if (depth >= 5) return;
    const branches = depth === 0 ? 3 : 2;
    for (let i = 0; i < branches; i++) {
      const spreadX = (rand() - 0.5) * 0.95 - 0.14;
      const spreadY = 0.52 + rand() * 0.42;
      const spreadZ = (rand() - 0.5) * 0.9;
      const ndx = dx + spreadX;
      const ndy = dy + spreadY;
      const ndz = dz + spreadZ;
      const norm = Math.hypot(ndx, ndy, ndz) || 1;
      buildBranch(ex, ey, ez, ndx / norm, ndy / norm, ndz / norm, len * (0.68 + rand() * 0.14), depth + 1);
    }
  };
  buildBranch(0.15, 0.72, 0.0, -0.45, 0.88, 0.05, 0.78, 0);
  buildBranch(0.28, 0.65, -0.1, -0.18, 0.95, -0.18, 0.66, 1);

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const u = i / count;
    phases[i] = rand() * Math.PI * 2;

    // ------------------------------------------------------------------
    // TARGET 0: Dormant Profile Silhouette + Bare Fractal Tree
    // ------------------------------------------------------------------
    if (i < count * 0.42) {
      // Sculpted Bust (torso + neck + head profile)
      const part = rand();
      if (part < 0.52) {
        // Shoulders/Torso ellipsoid
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        const r = 0.92 + rand() * 0.08;
        pos0[i3] = -0.35 + Math.sin(phi) * Math.cos(theta) * 1.15 * r;
        pos0[i3 + 1] = -1.25 + Math.cos(phi) * 0.95 * r;
        pos0[i3 + 2] = Math.sin(phi) * Math.sin(theta) * 0.72 * r;
      } else if (part < 0.68) {
        // Curved neck
        const t = rand();
        const ang = rand() * Math.PI * 2;
        const rad = 0.34 + (1 - t) * 0.14;
        pos0[i3] = 0.05 + t * 0.3 + Math.cos(ang) * rad;
        pos0[i3 + 1] = -0.35 + t * 0.68;
        pos0[i3 + 2] = Math.sin(ang) * rad;
      } else {
        // Meditative head facing right
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        const r = 0.94 + rand() * 0.06;
        pos0[i3] = 0.42 + Math.sin(phi) * Math.cos(theta) * 0.56 * r;
        pos0[i3 + 1] = 0.46 + Math.cos(phi) * 0.68 * r;
        pos0[i3 + 2] = Math.sin(phi) * Math.sin(theta) * 0.52 * r;
      }
      // Ash-stone dormant color (#5c5852)
      col0[i3] = 0.36; col0[i3 + 1] = 0.345; col0[i3 + 2] = 0.32;
    } else {
      // Bare Tree Branches
      const seg = segments[i % segments.length];
      const t = rand();
      const jitter = (0.045 / (seg.depth + 1));
      pos0[i3] = seg.x + (seg.ex - seg.x) * t + (rand() - 0.5) * jitter;
      pos0[i3 + 1] = seg.y + (seg.ey - seg.y) * t + (rand() - 0.5) * jitter;
      pos0[i3 + 2] = seg.z + (seg.ez - seg.z) * t + (rand() - 0.5) * jitter;
      // Dark dormant bark (#3c3028)
      col0[i3] = 0.24; col0[i3 + 1] = 0.19; col0[i3 + 2] = 0.16;
    }

    // ------------------------------------------------------------------
    // TARGET 1: Living Blossom Tree Canopy + Fibonacci Idea Globe
    // ------------------------------------------------------------------
    if (i < count * 0.35) {
      // Fibonacci Sphere (Working Globally / Living Idea Core)
      const y = 1 - (i / (count * 0.35)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const R = 1.65;
      pos1[i3] = Math.cos(theta) * radiusAtY * R;
      pos1[i3 + 1] = y * R - 0.2;
      pos1[i3 + 2] = Math.sin(theta) * radiusAtY * R;

      // Emerald moss & ivory
      col1[i3] = 0.36; col1[i3 + 1] = 0.56; col1[i3 + 2] = 0.24;
    } else {
      // Blossoming Tree Canopy + Wildflower Crown around anchors
      const anchor = leafAnchors[i % leafAnchors.length];
      const spread = 0.42 + rand() * 0.55;
      const ang1 = rand() * Math.PI * 2;
      const ang2 = Math.acos(2 * rand() - 1);
      pos1[i3] = anchor.x * 1.15 + Math.sin(ang2) * Math.cos(ang1) * spread;
      pos1[i3 + 1] = anchor.y * 1.05 - 0.25 + Math.cos(ang2) * spread * 0.72;
      pos1[i3 + 2] = anchor.z * 1.15 + Math.sin(ang2) * Math.sin(ang1) * spread;

      // 25% Golden/Coral blossoms, 75% Vibrant Leaf Green
      const roll = rand();
      if (roll < 0.14) {
        col1[i3] = 0.86; col1[i3 + 1] = 0.34; col1[i3 + 2] = 0.28; // #dc5648 coral
      } else if (roll < 0.32) {
        col1[i3] = 0.96; col1[i3 + 1] = 0.78; col1[i3 + 2] = 0.29; // golden blossom
      } else {
        col1[i3] = 0.42; col1[i3 + 1] = 0.68; col1[i3 + 2] = 0.28; // lush leaf
      }
    }

    // ------------------------------------------------------------------
    // TARGET 2: Double-Helix DNA Idea Waveform
    // ------------------------------------------------------------------
    const helixSpan = (u - 0.5) * 6.8;
    const strand = i % 5;
    if (strand < 2) {
      const angle = helixSpan * 2.1 + (strand === 0 ? 0 : Math.PI);
      const radius = 1.05 + (rand() - 0.5) * 0.14;
      pos2[i3] = helixSpan;
      pos2[i3 + 1] = Math.sin(angle) * radius;
      pos2[i3 + 2] = Math.cos(angle) * radius;
    } else if (strand === 2) {
      // Base-pair rung bridges
      const rungIdx = Math.floor(u * 26);
      const rx = (rungIdx / 26 - 0.5) * 6.4;
      const angle = rx * 2.1;
      const bridgeT = rand() * 2 - 1;
      pos2[i3] = rx + (rand() - 0.5) * 0.04;
      pos2[i3 + 1] = Math.sin(angle) * bridgeT * 1.02;
      pos2[i3 + 2] = Math.cos(angle) * bridgeT * 1.02;
    } else {
      // Ambient harmonic wave halo
      const angle = helixSpan * 1.4 + rand() * Math.PI * 2;
      const rad = 1.6 + rand() * 0.9;
      pos2[i3] = helixSpan;
      pos2[i3 + 1] = Math.sin(angle) * rad * 0.7;
      pos2[i3 + 2] = Math.cos(angle) * rad * 0.7;
    }

    // ------------------------------------------------------------------
    // TARGET 3: Curved Vertebral Open-Source Backbone & Receding Tunnel
    // ------------------------------------------------------------------
    if (i < count * 0.62) {
      // 18 articulated curved vertebrae along sinusoidal spine
      const t = i / (count * 0.62);
      const sx = (t - 0.5) * 6.8;
      const sy = Math.sin(t * Math.PI * 1.6) * 0.75 - 0.1;
      const sz = Math.cos(t * Math.PI * 1.2) * 0.55;
      const ringA = rand() * Math.PI * 2;
      const ringR = 0.42 + (rand() < 0.25 ? rand() * 0.42 : (rand() - 0.5) * 0.08);
      pos3[i3] = sx + (rand() - 0.5) * 0.09;
      pos3[i3 + 1] = sy + Math.sin(ringA) * ringR;
      pos3[i3 + 2] = sz + Math.cos(ringA) * ringR;
    } else {
      // Receding 3D Architectural Tunnel Rings behind the spine
      const ring = i % 16;
      const rz = -1.5 - ring * 0.85;
      const ra = rand() * Math.PI * 2;
      const rRad = 2.4 + (rand() - 0.5) * 0.18;
      pos3[i3] = Math.cos(ra) * rRad;
      pos3[i3 + 1] = Math.sin(ra) * rRad * 0.72;
      pos3[i3 + 2] = rz;
    }

    // ------------------------------------------------------------------
    // TARGET 4: Exact Rectangular Particle Frame (-0.5..0.5 normalized)
    // ------------------------------------------------------------------
    const edge = i % 4;
    const along = rand() - 0.5;
    const thick = (rand() - 0.5) * 0.028;
    const zJitter = (rand() - 0.5) * 0.12;
    if (edge === 0) { // Top edge
      pos4[i3] = along; pos4[i3 + 1] = 0.5 + thick; pos4[i3 + 2] = zJitter;
    } else if (edge === 1) { // Bottom edge
      pos4[i3] = along; pos4[i3 + 1] = -0.5 + thick; pos4[i3 + 2] = zJitter;
    } else if (edge === 2) { // Left edge
      pos4[i3] = -0.5 + thick; pos4[i3 + 1] = along; pos4[i3 + 2] = zJitter;
    } else { // Right edge
      pos4[i3] = 0.5 + thick; pos4[i3 + 1] = along; pos4[i3 + 2] = zJitter;
    }
  }

  return { pos0, pos1, pos2, pos3, pos4, col0, col1, phases };
}
