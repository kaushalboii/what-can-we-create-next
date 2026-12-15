/**
 * Pure-Code 44,000-Point Natural Phenomena Generators (Zero GLBs / Zero Images)
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 *
 * Five original organic real-time point fields:
 *   0: Quiet Rolling Earth & Dormant Seed (Hero)
 *   1: Sprouting Root-to-Canopy Living Tree (Growth)
 *   2: Natural Rippling Pond Surface (Fieldbook Studio — reacts to real-time drops)
 *   3: Wind-Swept Dandelion / Bird Murmuration (Blueprints Showcase)
 *   4: Warm Fireflies Framing the Collaboration Hearth (Dark Footer)
 */

function makeRng(seed = 7391) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateNaturalTargets(count = 44000) {
  const rand = makeRng(202612);

  const pos0 = new Float32Array(count * 3); // Rolling Terrain + Dormant Seed
  const pos1 = new Float32Array(count * 3); // Sprouting Living Tree & Roots
  const pos2 = new Float32Array(count * 3); // Natural Pond Water Plane
  const pos3 = new Float32Array(count * 3); // Dandelion / Flocking Murmuration
  const pos4 = new Float32Array(count * 3); // Normalized Firefly Frame (-0.5..0.5)

  const col0 = new Float32Array(count * 3);
  const col1 = new Float32Array(count * 3);
  const phases = new Float32Array(count);

  // Build organic 3D L-system tree (roots downward + canopy upward)
  const treeSegs = [];
  const canopyTips = [];

  const growBranch = (x, y, z, dx, dy, dz, len, depth, isRoot) => {
    const ex = x + dx * len;
    const ey = y + dy * len;
    const ez = z + dz * len;
    treeSegs.push({ x, y, z, ex, ey, ez, depth, isRoot });
    if (!isRoot && depth >= 2) canopyTips.push({ x: ex, y: ey, z: ez });
    if (depth >= (isRoot ? 3 : 5)) return;

    const kids = depth === 0 ? 3 : 2;
    for (let i = 0; i < kids; i++) {
      const spreadX = (rand() - 0.5) * 0.92;
      const spreadY = isRoot ? -(0.45 + rand() * 0.4) : (0.52 + rand() * 0.45);
      const spreadZ = (rand() - 0.5) * 0.88;
      const ndx = dx + spreadX;
      const ndy = dy + spreadY;
      const ndz = dz + spreadZ;
      const n = Math.hypot(ndx, ndy, ndz) || 1;
      growBranch(ex, ey, ez, ndx / n, ndy / n, ndz / n, len * (0.68 + rand() * 0.14), depth + 1, isRoot);
    }
  };

  // Trunk & upward canopy
  growBranch(0, -0.75, 0, 0.04, 0.98, 0.02, 0.72, 0, false);
  // Subtle underground root system
  growBranch(0, -0.75, 0, -0.55, -0.65, 0.15, 0.52, 0, true);
  growBranch(0, -0.75, 0, 0.52, -0.68, -0.18, 0.48, 0, true);

  // Dandelion / Murmuration flock centers
  const flockCenters = Array.from({ length: 18 }, (_, k) => ({
    x: Math.cos(k * 1.1) * (1.2 + (k % 3) * 0.75),
    y: Math.sin(k * 0.85) * 1.1,
    z: Math.sin(k * 1.7) * 1.15
  }));

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const u = i / count;
    phases[i] = rand() * Math.PI * 2;

    // ------------------------------------------------------------------
    // STAGE 0: Rolling Quiet Soil Ridges + Single Breathing Seed Core
    // ------------------------------------------------------------------
    if (i < count * 0.14) {
      // Dormant Seed Kernel at center
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const r = 0.28 + rand() * 0.08;
      pos0[i3] = Math.sin(phi) * Math.cos(theta) * r * 0.85;
      pos0[i3 + 1] = -0.35 + Math.cos(phi) * r * 1.25;
      pos0[i3 + 2] = Math.sin(phi) * Math.sin(theta) * r * 0.85;
      col0[i3] = 0.86; col0[i3 + 1] = 0.34; col0[i3 + 2] = 0.28; // warm coral seed spark
    } else {
      // Undulating natural earth contour waves
      const gx = (rand() - 0.5) * 7.6;
      const gz = (rand() - 0.5) * 4.8;
      const hill = Math.sin(gx * 0.75) * Math.cos(gz * 0.8) * 0.38 - 0.85;
      pos0[i3] = gx;
      pos0[i3 + 1] = hill + (rand() - 0.5) * 0.06;
      pos0[i3 + 2] = gz;
      const shade = 0.22 + (hill + 1.2) * 0.14;
      col0[i3] = shade; col0[i3 + 1] = shade * 0.96; col0[i3 + 2] = shade * 0.9;
    }

    // ------------------------------------------------------------------
    // STAGE 1: Living Tree (Roots, Bark, Moss & Wildflower Canopy)
    // ------------------------------------------------------------------
    if (i < count * 0.42) {
      const seg = treeSegs[i % treeSegs.length];
      const t = rand();
      const jitter = 0.045 / (seg.depth + 1);
      pos1[i3] = seg.x + (seg.ex - seg.x) * t + (rand() - 0.5) * jitter;
      pos1[i3 + 1] = seg.y + (seg.ey - seg.y) * t + (rand() - 0.5) * jitter;
      pos1[i3 + 2] = seg.z + (seg.ez - seg.z) * t + (rand() - 0.5) * jitter;
      // Warm organic bark
      col1[i3] = 0.28; col1[i3 + 1] = 0.21; col1[i3 + 2] = 0.16;
    } else {
      const tip = canopyTips[i % canopyTips.length];
      const rad = 0.28 + rand() * 0.48;
      const a1 = rand() * Math.PI * 2;
      const a2 = Math.acos(2 * rand() - 1);
      pos1[i3] = tip.x + Math.sin(a2) * Math.cos(a1) * rad;
      pos1[i3 + 1] = tip.y + Math.cos(a2) * rad * 0.68;
      pos1[i3 + 2] = tip.z + Math.sin(a2) * Math.sin(a1) * rad;

      const pick = rand();
      if (pick < 0.16) {
        col1[i3] = 0.95; col1[i3 + 1] = 0.78; col1[i3 + 2] = 0.3; // golden pollen blossom
      } else if (pick < 0.26) {
        col1[i3] = 0.86; col1[i3 + 1] = 0.34; col1[i3 + 2] = 0.28; // coral petal
      } else {
        col1[i3] = 0.34 + rand() * 0.14; col1[i3 + 1] = 0.56 + rand() * 0.16; col1[i3 + 2] = 0.24; // living foliage
      }
    }

    // ------------------------------------------------------------------
    // STAGE 2: Calm Natural Pond Plane (ripples live in GLSL shader!)
    // ------------------------------------------------------------------
    const px = ((i % 220) / 220 - 0.5) * 7.2 + (rand() - 0.5) * 0.05;
    const pz = (Math.floor(i / 220) / 200 - 0.5) * 5.2 + (rand() - 0.5) * 0.05;
    pos2[i3] = px;
    pos2[i3 + 1] = -0.35;
    pos2[i3 + 2] = pz;

    // ------------------------------------------------------------------
    // STAGE 3: Wind-Swept Dandelion Seeds / Natural Flock Murmuration
    // ------------------------------------------------------------------
    const fc = flockCenters[i % flockCenters.length];
    const wing = (rand() - 0.5) * 1.1;
    const spread = 0.35 + rand() * 0.85;
    const ang = rand() * Math.PI * 2;
    pos3[i3] = fc.x + Math.cos(ang) * spread + wing * 0.5;
    pos3[i3 + 1] = fc.y + Math.sin(ang * 2) * spread * 0.55;
    pos3[i3 + 2] = fc.z + Math.sin(ang) * spread;

    // ------------------------------------------------------------------
    // STAGE 4: Warm Fireflies Tracing the Collaboration Hearth Frame
    // ------------------------------------------------------------------
    const edge = i % 4;
    const along = rand() - 0.5;
    const flutter = (rand() - 0.5) * 0.045;
    const zFloat = (rand() - 0.5) * 0.22;
    if (edge === 0) {
      pos4[i3] = along; pos4[i3 + 1] = 0.5 + flutter; pos4[i3 + 2] = zFloat;
    } else if (edge === 1) {
      pos4[i3] = along; pos4[i3 + 1] = -0.5 + flutter; pos4[i3 + 2] = zFloat;
    } else if (edge === 2) {
      pos4[i3] = -0.5 + flutter; pos4[i3 + 1] = along; pos4[i3 + 2] = zFloat;
    } else {
      pos4[i3] = 0.5 + flutter; pos4[i3 + 1] = along; pos4[i3 + 2] = zFloat;
    }
    // Scatter 25% of fireflies drifting gently around the hearth
    if (u > 0.75) {
      pos4[i3] += (rand() - 0.5) * 0.35;
      pos4[i3 + 1] += (rand() - 0.5) * 0.35;
    }
  }

  return { pos0, pos1, pos2, pos3, pos4, col0, col1, phases };
}
