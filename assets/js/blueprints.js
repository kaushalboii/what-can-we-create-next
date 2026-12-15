/**
 * Seed Blueprints & Read-Only GitHub Community Ideas Loader
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 */

import { CONFIG } from './config.js';

export const SEED_BLUEPRINTS = [
  {
    id: 'seed-webgl-portfolio',
    title: 'Kinetic WebGL Portfolio Kit',
    category: 'Website / Web App',
    palette: ['#1e1f1f', '#dc5648', '#dbd6d0'],
    problem: 'Designers & devs want expressive 3D editorial sites without heavy closed-source templates.',
    vibes: ['3D / WebGL', 'Minimal & Fast'],
    requirements: 'Procedural Three.js shaders, masked typography, accessible keyboard nav, zero-build GitHub Pages export.',
    scope: 'Full Open-Source App (MIT)',
    author: 'Seed Archetype',
    sourceUrl: null
  },
  {
    id: 'seed-local-canvas',
    title: 'Local-First Knowledge Canvas',
    category: 'Mobile / Cross-Platform App',
    palette: ['#2e4a3d', '#e4955c', '#dbd6d0'],
    problem: 'Researchers need an offline-first spatial whiteboard that syncs via plain Markdown & Git.',
    vibes: ['Local-First / Privacy', 'Data Visualization'],
    requirements: 'IndexedDB storage, bidirectional links, conflict-free JSON export, zero cloud lock-in.',
    scope: 'Full Open-Source App (MIT)',
    author: 'Seed Archetype',
    sourceUrl: null
  },
  {
    id: 'seed-agent-telemetry',
    title: 'Open Agent Telemetry & Eval Bus',
    category: 'System / Infrastructure',
    palette: ['#141414', '#dc5648', '#8a9ba8'],
    problem: 'Teams building AI workflows lack a lightweight, self-hosted trace inspector for prompts and tools.',
    vibes: ['AI-Assisted', 'Data Visualization', 'Automation'],
    requirements: 'OpenTelemetry collector, replay timeline UI, latency/token cost breakdown, Docker one-liner.',
    scope: 'Modular System (Apache-2.0)',
    author: 'Seed Archetype',
    sourceUrl: null
  },
  {
    id: 'seed-conversational-intake',
    title: 'Formless Conversational Survey SDK',
    category: 'AI / Agent Tool',
    palette: ['#563322', '#e0835b', '#dbd6d0'],
    problem: 'Product builders get <15% completion on long static Google Forms shared on LinkedIn.',
    vibes: ['Minimal & Fast', 'AI-Assisted', 'Automation'],
    requirements: 'Drop-in JSON schema, adaptive quick-pick chips, live Markdown spec generator, GitHub/Webhook adapters.',
    scope: 'Weekend Prototype (MIT)',
    author: 'Seed Archetype',
    sourceUrl: null
  },
  {
    id: 'seed-devtools-accessibility',
    title: 'Live Contrast & Motion Auditor',
    category: 'Website / Web App',
    palette: ['#3c3c3c', '#dc5648', '#f4ede4'],
    problem: 'Creative WebGL websites often break screen readers and reduced-motion accessibility.',
    vibes: ['Minimal & Fast', 'Automation'],
    requirements: 'Automated WCAG contrast check, prefers-reduced-motion simulator, keyboard focus-trap inspector.',
    scope: 'Weekend Prototype (MIT)',
    author: 'Seed Archetype',
    sourceUrl: null
  }
];

function isSafeHttpsUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function fetchCommunityBlueprints() {
  const endpoint = `https://api.github.com/repos/${encodeURIComponent(CONFIG.repoOwner)}/${encodeURIComponent(CONFIG.repoName)}/issues?state=open&per_page=10`;
  try {
    const res = await fetch(endpoint, {
      headers: { Accept: 'application/vnd.github+json' }
    });
    if (!res.ok) return SEED_BLUEPRINTS;
    const issues = await res.json();
    if (!Array.isArray(issues) || issues.length === 0) return SEED_BLUEPRINTS;

    const community = issues
      .filter((item) => item && !item.pull_request && typeof item.title === 'string')
      .map((item) => ({
        id: `gh-${item.number}`,
        title: item.title.replace(/^\[Idea\]\s*/i, '').slice(0, 90),
        category: 'Community Idea',
        palette: ['#1e1f1f', '#dc5648', '#dbd6d0'],
        problem: (item.body || 'Submitted via GitHub Issues').slice(0, 180),
        vibes: (Array.isArray(item.labels) ? item.labels.map((l) => l.name).filter(Boolean).slice(0, 3) : ['Open Source']),
        requirements: 'Open GitHub issue — click GitHub Issue or Remix to expand.',
        scope: 'Community Proposed',
        author: item.user && item.user.login ? `@${item.user.login}` : 'Community',
        sourceUrl: isSafeHttpsUrl(item.html_url) ? item.html_url : null
      }));

    return [...community, ...SEED_BLUEPRINTS];
  } catch {
    return SEED_BLUEPRINTS;
  }
}

export function renderMarquee(container, items, onRemix) {
  if (!container) return;
  container.replaceChildren();

  items.slice(0, 4).forEach((item) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'mq-row';
    row.dataset.cursor = 'REMIX';
    row.setAttribute('aria-label', `Remix ${item.title} in Studio`);

    const track = document.createElement('span');
    track.className = 'mq-track';

    const [c1, c2, c3] = item.palette || ['#1e1f1f', '#dc5648', '#dbd6d0'];

    for (let i = 0; i < 3; i++) {
      const unit = document.createElement('span');
      unit.className = 'mq-item';

      // Signature bevel pill capsule
      const capsule = document.createElement('span');
      capsule.className = 'mq-capsule';
      const art = document.createElement('span');
      art.className = 'capsule-art';
      art.style.background = `radial-gradient(circle at 30% 30%, ${c2}, ${c1} 68%, ${c3 || c1})`;
      const bevel = document.createElement('span');
      bevel.className = 'capsule-bevel';
      capsule.append(art, bevel);

      const title = document.createElement('span');
      title.className = 'mq-title';
      title.textContent = item.title;

      const pill = document.createElement('span');
      pill.className = 'mq-pill';
      pill.textContent = `${item.category} -> Remix`;

      unit.append(capsule, title, pill);
      track.appendChild(unit);
    }

    row.appendChild(track);
    row.addEventListener('click', () => onRemix(item));
    container.appendChild(row);
  });
}

export function renderBlueprintsGrid(container, items, filter, onRemix) {
  if (!container) return;
  container.replaceChildren();

  const filtered = filter === 'all'
    ? items
    : items.filter((item) => item.category === filter);

  if (filtered.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'mono-tag';
    empty.textContent = 'No blueprints match this filter yet — pitch one in the Studio!';
    container.appendChild(empty);
    return;
  }

  filtered.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'glass-card blueprint-card';

    const top = document.createElement('div');
    top.className = 'bp-head';

    const cat = document.createElement('span');
    cat.className = 'mono-tag';
    cat.textContent = item.category;

    const badge = document.createElement('span');
    badge.className = 'bp-badge';
    badge.textContent = item.author;

    top.append(cat, badge);

    const h3 = document.createElement('h3');
    h3.textContent = item.title;

    const p = document.createElement('p');
    p.textContent = item.problem;

    const tags = document.createElement('div');
    tags.className = 'bp-tags';
    item.vibes.forEach((v) => {
      const tag = document.createElement('span');
      tag.className = 'bp-tag';
      tag.textContent = v;
      tags.appendChild(tag);
    });

    const actions = document.createElement('div');
    actions.className = 'bp-action-row';

    const remixBtn = document.createElement('button');
    remixBtn.type = 'button';
    remixBtn.className = 'bp-btn primary';
    remixBtn.textContent = 'Remix in Studio';
    remixBtn.addEventListener('click', () => onRemix(item));
    actions.appendChild(remixBtn);

    if (item.sourceUrl) {
      const ghLink = document.createElement('a');
      ghLink.href = item.sourceUrl;
      ghLink.target = '_blank';
      ghLink.rel = 'noopener noreferrer';
      ghLink.className = 'bp-btn';
      ghLink.textContent = 'GitHub Issue';
      actions.appendChild(ghLink);
    }

    card.append(top, h3, p, tags, actions);
    container.appendChild(card);
  });
}
