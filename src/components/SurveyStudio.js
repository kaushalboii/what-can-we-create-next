/**
 * Natural Tactile Fieldbook Studio (No AI Bot Persona — Pure Human Requirement Intake)
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 */

import { CONFIG } from '../config.js';

const STEPS = [
  {
    id: 'category',
    label: '01 / SEED TYPE',
    prompt: 'What kind of open-source creation should we grow next?',
    hint: 'Pick one or write your own idea format.',
    placeholder: 'e.g., Browser Extension, Local Desktop App, Hardware Kit...',
    mode: 'single',
    chips: [
      'Website / Web App',
      'Mobile / Cross-Platform App',
      'System / Infrastructure',
      'Developer CLI / SDK',
      'Creative WebGL Tool',
      'Community Platform'
    ]
  },
  {
    id: 'problem',
    label: '02 / THE FRICTION',
    prompt: 'Who is it for, and what real-world problem does it solve?',
    hint: 'Give it a working title and 1–2 sentences on why it should exist.',
    placeholder: 'e.g., "QuietLog — A distraction-free study & reading journal with local Markdown sync"',
    mode: 'text',
    chips: [
      'Interactive portfolio builder for makers & designers',
      'Offline-first habit & reading journal for students',
      'Visual webhook & API inspector right in the browser',
      'Lightweight sprint & changelog page for small teams'
    ]
  },
  {
    id: 'vibes',
    label: '03 / QUALITIES',
    prompt: 'Which qualities or principles matter most in how it feels?',
    hint: 'Select as many as fit, then press Continue.',
    placeholder: 'Add any custom qualities (comma-separated)...',
    mode: 'multi',
    chips: [
      'Fast & Lightweight',
      'Local-First / Private',
      'Tactile & Visual',
      'Real-Time Collab',
      'Accessible',
      'Zero Sign-Up',
      'Keyboard-First'
    ]
  },
  {
    id: 'requirements',
    label: '04 / CORE ROOTS',
    prompt: 'What are the essential capabilities for version 1?',
    hint: 'Keep it focused—what must work on day one?',
    placeholder: 'e.g., Export to Markdown/JSON, offline IndexedDB, clean REST webhooks...',
    mode: 'text',
    chips: [
      'Instant local draft + 1-click export',
      'GitHub Actions / CLI integration',
      'Dark & light theme + reduced motion',
      'Open plugin hooks for contributors'
    ]
  },
  {
    id: 'scope',
    label: '05 / SCOPE & LICENSE',
    prompt: 'How big should we scope the first release, and under which open license?',
    hint: 'Choose a realistic starting footprint.',
    placeholder: 'Or describe your preferred scope & license...',
    mode: 'single',
    chips: [
      'Weekend Prototype (MIT)',
      'Full Open-Source App (MIT)',
      'Modular System (Apache-2.0)',
      'Community Commons (GPL-3.0)'
    ]
  },
  {
    id: 'handle',
    label: '06 / ATTRIBUTION',
    prompt: 'How should we credit you when this gets built?',
    hint: 'Optional — drop your name, LinkedIn link, or GitHub handle.',
    placeholder: 'e.g., @yourhandle or https://linkedin.com/in/yourname',
    mode: 'text',
    chips: [
      'Anonymous Contributor',
      'Happy to test early builds'
    ]
  }
];

function sanitizeText(str, maxLen) {
  return String(str || '').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

function deriveTitleAndProblem(raw, fallbackCat) {
  const clean = sanitizeText(raw, CONFIG.limits.maxInputLength);
  if (!clean) return { title: `Untitled ${fallbackCat || 'Open-Source'} Concept`, problem: 'Awaiting problem statement.' };
  const split = clean.split(/\s+[—–-]\s+|:\s+/);
  if (split.length >= 2 && split[0].length <= 65) {
    return { title: split[0].slice(0, CONFIG.limits.maxTitleLength), problem: split.slice(1).join(' — ') };
  }
  const firstSentence = clean.split(/[.!?]/)[0].slice(0, 62);
  return { title: firstSentence.length > 6 ? firstSentence : clean.slice(0, 62), problem: clean };
}

export class ConversationalStudio {
  constructor({ onPulse, onToast, onBloom }) {
    this.onPulse = onPulse || (() => {});
    this.onToast = onToast || (() => {});
    this.onBloom = onBloom || (() => {});
    this.mounts = new Set();
    this.miniElements = null;
    this.fullBlueprintMount = null;
    this.lastSubmitAt = 0;

    this.state = this._loadState();
    this.selectedMulti = new Set(this.state.answers.vibes || []);
  }

  _defaultState() {
    return {
      stepIndex: 0,
      completed: false,
      answers: { category: '', title: '', problem: '', vibes: [], requirements: '', scope: '', handle: '' }
    };
  }

  _loadState() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKey);
      if (!raw) return this._defaultState();
      const parsed = JSON.parse(raw);
      return parsed && parsed.answers ? parsed : this._defaultState();
    } catch {
      return this._defaultState();
    }
  }

  _saveState() {
    try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(this.state)); } catch {}
  }

  bindMiniPreview(els) { this.miniElements = els; this._renderMiniPreview(); }
  bindFullBlueprint(el) { this.fullBlueprintMount = el; this._renderFullBlueprint(); }
  mount(container) { if (!container) return; this.mounts.add(container); this._renderInto(container); }

  reset() {
    this.state = this._defaultState();
    this.selectedMulti.clear();
    this._saveState();
    this.onPulse(1.1);
    this.onBloom(0.28);
    this.renderAll();
    this.onToast('Fieldbook cleared');
  }

  stepBack() {
    if (this.state.completed) {
      this.state.completed = false;
      this.state.stepIndex = STEPS.length - 1;
    } else if (this.state.stepIndex > 0) {
      this.state.stepIndex -= 1;
    }
    this._saveState();
    this.onBloom(Math.max(0.25, 0.28 + this.state.stepIndex * 0.14));
    this.renderAll();
  }

  remixSeed(seed) {
    this.state = {
      stepIndex: 3,
      completed: false,
      answers: {
        category: seed.category || 'Website / Web App',
        title: seed.title || 'Remixed Open-Source Idea',
        problem: seed.problem || '',
        vibes: Array.isArray(seed.vibes) ? [...seed.vibes] : [],
        requirements: '',
        scope: '',
        handle: ''
      }
    };
    this.selectedMulti = new Set(this.state.answers.vibes);
    this._saveState();
    this.onPulse(1.2);
    this.onBloom(0.7);
    this.renderAll();
    this.onToast(`Loaded "${seed.title}" into Fieldbook`);
  }

  renderAll() {
    this.mounts.forEach((el) => this._renderInto(el));
    this._renderMiniPreview();
    this._renderFullBlueprint();
  }

  _suggestStack() {
    const cat = this.state.answers.category || '';
    const vibes = this.state.answers.vibes || [];
    const stack = [];
    if (cat.includes('Website') || cat.includes('WebGL') || vibes.includes('Tactile & Visual')) stack.push('Vanilla ES / Three.js / GLSL');
    if (cat.includes('Mobile')) stack.push('React Native or PWA');
    if (cat.includes('System')) stack.push('Go / Rust / Docker');
    if (cat.includes('CLI')) stack.push('Node.js / Rust CLI');
    if (vibes.includes('Local-First / Private')) stack.push('IndexedDB / CRDTs');
    if (stack.length === 0) stack.push('Modern Web Standards + GitHub Actions');
    return stack.join(' · ');
  }

  buildMarkdownSpec() {
    const a = this.state.answers;
    return [
      `# [Idea] ${a.title || 'Untitled Open-Source Concept'}`,
      '',
      `- **Category:** ${a.category || 'TBD'}`,
      `- **Scope & License:** ${a.scope || 'MIT Open Source'}`,
      `- **Qualities:** ${(a.vibes && a.vibes.length) ? a.vibes.join(', ') : 'TBD'}`,
      `- **Suggested Stack:** ${this._suggestStack()}`,
      `- **Contributor:** ${a.handle || 'Anonymous'}`,
      '',
      '## Problem & Audience',
      a.problem || 'TBD',
      '',
      '## Core Requirements (v1)',
      a.requirements || 'TBD',
      '',
      '---',
      `_Captured via [What Can We Build Next?](${CONFIG.siteUrl})_`
    ].join('\n');
  }

  openGitHubIssue() {
    const a = this.state.answers;
    const title = `[Idea] ${a.title || a.category || 'New Open-Source Proposal'}`.slice(0, CONFIG.limits.maxTitleLength);
    const params = new URLSearchParams({ title, body: this.buildMarkdownSpec(), labels: CONFIG.issueLabels.join(',') });
    window.open(`https://github.com/${encodeURIComponent(CONFIG.repoOwner)}/${encodeURIComponent(CONFIG.repoName)}/issues/new?${params.toString()}`, '_blank', 'noopener,noreferrer');
    this.onToast('Opened pre-filled GitHub Issue');
  }

  downloadSpec(format = 'md') {
    const slug = (this.state.answers.title || 'open-source-idea').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'idea';
    const content = format === 'json'
      ? JSON.stringify({ generatedAt: new Date().toISOString(), suggestedStack: this._suggestStack(), ...this.state.answers }, null, 2)
      : this.buildMarkdownSpec();
    const blob = new Blob([content], { type: `${format === 'json' ? 'application/json' : 'text/markdown'};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug}-blueprint.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    this.onToast(`Downloaded .${format} blueprint`);
  }

  async copyMarkdown() {
    try { await navigator.clipboard.writeText(this.buildMarkdownSpec()); this.onToast('Blueprint copied to clipboard'); }
    catch { this.onToast('Clipboard unavailable — use Download Spec'); }
  }

  shareToLinkedIn() {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(CONFIG.siteUrl)}`, '_blank', 'noopener,noreferrer');
  }

  _advance(rawValue) {
    const step = STEPS[this.state.stepIndex];
    if (!step) return;
    const clean = sanitizeText(rawValue, CONFIG.limits.maxInputLength);
    if (!clean) return;

    if (step.id === 'category') this.state.answers.category = clean;
    else if (step.id === 'problem') {
      const parsed = deriveTitleAndProblem(clean, this.state.answers.category);
      this.state.answers.title = parsed.title;
      this.state.answers.problem = parsed.problem;
    } else if (step.id === 'vibes') {
      this.state.answers.vibes = Array.from(new Set(clean.split(',').map((s) => sanitizeText(s, 40)).filter(Boolean))).slice(0, 8);
    } else if (step.id === 'requirements') this.state.answers.requirements = clean;
    else if (step.id === 'scope') this.state.answers.scope = clean;
    else if (step.id === 'handle') this.state.answers.handle = clean.slice(0, CONFIG.limits.maxHandleLength);

    this.selectedMulti.clear();
    this.onPulse(1.1);

    const nextIndex = this.state.stepIndex + 1;
    if (nextIndex < STEPS.length) {
      this.state.stepIndex = nextIndex;
      this.onBloom(Math.min(0.92, 0.28 + nextIndex * 0.14));
    } else {
      this.state.completed = true;
      this.onBloom(1.0);
    }
    this._saveState();
    this.renderAll();
  }

  _renderMiniPreview() {
    if (!this.miniElements) return;
    const a = this.state.answers;
    const step = STEPS[this.state.stepIndex];
    if (this.miniElements.stepLabel) this.miniElements.stepLabel.textContent = this.state.completed ? 'READY TO SHARE' : step.label;
    if (this.miniElements.category) this.miniElements.category.textContent = a.category || 'UNASSIGNED';
    if (this.miniElements.title) this.miniElements.title.textContent = a.title || 'Untitled Open-Source Concept';
    if (this.miniElements.problem) this.miniElements.problem.textContent = a.problem || 'Select cards or write notes in the fieldbook to shape your open-source spec live.';
    if (this.miniElements.scope) this.miniElements.scope.textContent = `SCOPE: ${a.scope || 'TBD'}`;
    if (this.miniElements.tags) {
      this.miniElements.tags.replaceChildren();
      (a.vibes || []).forEach((v) => {
        const span = document.createElement('span');
        span.className = 'bp-tag';
        span.textContent = v;
        this.miniElements.tags.appendChild(span);
      });
    }
  }

  _createBlueprintNode() {
    const a = this.state.answers;
    const card = document.createElement('div');
    card.className = 'bp-result-card';
    const tag = document.createElement('span');
    tag.className = 'mono-tag';
    tag.textContent = `${a.category || 'OPEN SOURCE'} · ${a.scope || 'MIT'}`;
    const h4 = document.createElement('h4');
    h4.textContent = a.title || 'Untitled Open-Source Concept';
    const ul = document.createElement('ul');
    ul.className = 'bp-spec-list';
    [
      ['Problem', a.problem || '—'],
      ['Qualities', (a.vibes && a.vibes.length) ? a.vibes.join(', ') : '—'],
      ['Core v1 Roots', a.requirements || '—'],
      ['Suggested Stack', this._suggestStack()],
      ['Contributor', a.handle || 'Anonymous']
    ].forEach(([k, v]) => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = `${k}: `;
      const span = document.createElement('span');
      span.textContent = v;
      li.append(strong, span);
      ul.appendChild(li);
    });

    const row = document.createElement('div');
    row.className = 'bp-action-row';
    const mkBtn = (text, primary, fn) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `bp-btn js-disintegrate ${primary ? 'primary' : ''}`;
      b.textContent = text;
      b.addEventListener('click', fn);
      return b;
    };
    row.append(
      mkBtn('Publish via GitHub Issue', true, () => this.openGitHubIssue()),
      mkBtn('Download .MD', false, () => this.downloadSpec('md')),
      mkBtn('Download .JSON', false, () => this.downloadSpec('json')),
      mkBtn('Copy Spec', false, () => this.copyMarkdown()),
      mkBtn('Share on LinkedIn', false, () => this.shareToLinkedIn())
    );
    card.append(tag, h4, ul, row);
    return card;
  }

  _renderFullBlueprint() {
    if (!this.fullBlueprintMount) return;
    this.fullBlueprintMount.replaceChildren();
    const head = document.createElement('div');
    head.className = 'bp-head';
    const label = document.createElement('span');
    label.className = 'mono-tag';
    label.textContent = 'LIVE FIELDBOOK BLUEPRINT';
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'mini-reset';
    resetBtn.textContent = 'Clear Draft';
    resetBtn.addEventListener('click', () => this.reset());
    head.append(label, resetBtn);
    this.fullBlueprintMount.append(head, this._createBlueprintNode());
  }

  _renderInto(container) {
    container.replaceChildren();

    // Top Progress Bar & Navigation
    const topbar = document.createElement('div');
    topbar.className = 'chat-topbar';

    const left = document.createElement('div');
    left.className = 'fieldbook-head-meta';
    const stepTag = document.createElement('span');
    stepTag.className = 'mono-tag';
    stepTag.textContent = this.state.completed ? 'COMPLETE / BLUEPRINT READY' : STEPS[this.state.stepIndex].label;
    left.appendChild(stepTag);

    const dots = document.createElement('div');
    dots.className = 'chat-step-dots';
    STEPS.forEach((_, idx) => {
      const dot = document.createElement('span');
      dot.className = 'step-dot';
      if (this.state.completed || idx < this.state.stepIndex) dot.classList.add('is-done');
      else if (idx === this.state.stepIndex) dot.classList.add('is-current');
      dots.appendChild(dot);
    });
    topbar.append(left, dots);

    // Body: Active Natural Prompt + Interactive Option Cards OR Completed Blueprint
    const body = document.createElement('div');
    body.className = 'fieldbook-body';

    if (this.state.completed) {
      const doneTitle = document.createElement('h3');
      doneTitle.className = 'fieldbook-prompt serif';
      doneTitle.textContent = 'Your open-source blueprint is ready to plant.';

      const doneSub = document.createElement('p');
      doneSub.className = 'fieldbook-hint';
      doneSub.textContent = 'Review your specification below, publish directly as a GitHub Issue, download locally, or start a fresh pitch.';

      const actions = document.createElement('div');
      actions.className = 'fieldbook-nav-row';
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'mini-reset';
      backBtn.textContent = '<- Edit Last Answer';
      backBtn.addEventListener('click', () => this.stepBack());

      const freshBtn = document.createElement('button');
      freshBtn.type = 'button';
      freshBtn.className = 'qa-confirm-btn';
      freshBtn.textContent = 'Pitch Another Idea';
      freshBtn.addEventListener('click', () => this.reset());
      actions.append(backBtn, freshBtn);

      body.append(doneTitle, doneSub, this._createBlueprintNode(), actions);
      container.append(topbar, body);
      return;
    }

    const step = STEPS[this.state.stepIndex];

    // Summary breadcrumb of already-answered fields
    const historyTrail = document.createElement('div');
    historyTrail.className = 'fieldbook-trail';
    const a = this.state.answers;
    [
      a.category && `Type: ${a.category}`,
      a.title && `Idea: ${a.title}`,
      a.vibes.length && `Qualities: ${a.vibes.join(', ')}`,
      a.requirements && `v1: ${a.requirements.slice(0, 44)}`,
      a.scope && `Scope: ${a.scope}`
    ].filter(Boolean).forEach((entry) => {
      const pill = document.createElement('span');
      pill.className = 'trail-pill';
      pill.textContent = entry;
      historyTrail.appendChild(pill);
    });

    const promptEl = document.createElement('h3');
    promptEl.className = 'fieldbook-prompt serif';
    promptEl.textContent = step.prompt;

    const hintEl = document.createElement('p');
    hintEl.className = 'fieldbook-hint';
    hintEl.textContent = step.hint;

    const chipsWrap = document.createElement('div');
    chipsWrap.className = 'fieldbook-grid';
    step.chips.forEach((chipText) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'fieldbook-option js-disintegrate';
      card.textContent = chipText;
      if (step.mode === 'multi' && this.selectedMulti.has(chipText)) card.classList.add('is-selected');
      card.addEventListener('click', () => {
        if (step.mode === 'multi') {
          if (this.selectedMulti.has(chipText)) this.selectedMulti.delete(chipText);
          else this.selectedMulti.add(chipText);
          this.onPulse(0.7);
          this._renderInto(container);
        } else {
          this._advance(chipText);
        }
      });
      chipsWrap.appendChild(card);
    });

    // Free-form natural input composer
    const composer = document.createElement('form');
    composer.className = 'fieldbook-composer';

    const hp = document.createElement('input');
    hp.type = 'text';
    hp.name = 'company_website';
    hp.tabIndex = -1;
    hp.autocomplete = 'off';
    hp.className = 'hp-field';
    hp.setAttribute('aria-hidden', 'true');

    const inputWrap = document.createElement('div');
    inputWrap.className = 'chat-input-wrap';
    const textarea = document.createElement('textarea');
    textarea.className = 'chat-textarea';
    textarea.rows = 2;
    textarea.maxLength = CONFIG.limits.maxInputLength;
    textarea.placeholder = step.placeholder;

    const sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    sendBtn.className = 'chat-send-btn';
    sendBtn.setAttribute('aria-label', 'Save and continue');
    const arrowSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    arrowSvg.setAttribute('viewBox', '0 0 100 100');
    const arrowUse = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    arrowUse.setAttribute('href', '#i-arrow');
    arrowSvg.appendChild(arrowUse);
    sendBtn.appendChild(arrowSvg);

    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); composer.requestSubmit(); }
    });
    composer.addEventListener('submit', (e) => {
      e.preventDefault();
      if (hp.value) return;
      if (step.mode === 'multi' && !textarea.value.trim() && this.selectedMulti.size > 0) {
        this._advance(Array.from(this.selectedMulti).join(', '));
        return;
      }
      const val = textarea.value;
      textarea.value = '';
      this._advance(val);
    });

    inputWrap.append(textarea, sendBtn);
    composer.append(hp, inputWrap);

    const navRow = document.createElement('div');
    navRow.className = 'fieldbook-nav-row';
    if (this.state.stepIndex > 0) {
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'mini-reset';
      backBtn.textContent = '<- Previous';
      backBtn.addEventListener('click', () => this.stepBack());
      navRow.appendChild(backBtn);
    } else {
      navRow.appendChild(document.createElement('span'));
    }

    if (step.mode === 'multi' && this.selectedMulti.size > 0) {
      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'button';
      confirmBtn.className = 'qa-confirm-btn';
      confirmBtn.textContent = `Continue (${this.selectedMulti.size} selected) ->`;
      confirmBtn.addEventListener('click', () => this._advance(Array.from(this.selectedMulti).join(', ')));
      navRow.appendChild(confirmBtn);
    }

    body.append(historyTrail, promptEl, hintEl, chipsWrap, composer, navRow);
    container.append(topbar, body);
  }
}
