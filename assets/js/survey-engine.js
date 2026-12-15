/**
 * Conversational Idea & Requirements Studio
 * Replaces traditional forms with an interactive, glassmorphic dialogue flow.
 * Copyright (c) 2026 Kaushal & Contributors — MIT License
 */

import { CONFIG } from './config.js';

const STEPS = [
  {
    id: 'category',
    label: 'STEP 1 OF 6',
    prompt: 'Hey! Instead of a boring survey form, let’s co-design our next open-source build together. What kind of creation should we build next?',
    placeholder: 'Or type a custom category (e.g., Browser Extension, Game Engine)...',
    mode: 'single',
    chips: [
      'Website / Web App',
      'Mobile / Cross-Platform App',
      'System / Infrastructure',
      'AI / Agent Tool',
      'Developer CLI / SDK',
      'Wild Experimental'
    ]
  },
  {
    id: 'problem',
    label: 'STEP 2 OF 6',
    prompt: 'Love that direction. Give it a working title or describe the exact pain point & audience in 1–2 sentences.',
    placeholder: 'e.g., "PulseBoard — A zero-config privacy analytics dashboard for indie makers"',
    mode: 'text',
    chips: [
      'Interactive portfolio builder for creators & devs',
      'Privacy-first study & habit tracker for students',
      'Open-source webhook & API debugger in the browser',
      'AI workflow visualizer for small engineering teams'
    ]
  },
  {
    id: 'vibes',
    label: 'STEP 3 OF 6',
    prompt: 'What capabilities or aesthetic vibes matter most? Pick one or more chips (then hit Confirm), or type your own.',
    placeholder: 'Add custom stack/vibe tags (comma-separated)...',
    mode: 'multi',
    chips: [
      '3D / WebGL',
      'Local-First / Privacy',
      'AI-Assisted',
      'Real-Time Collab',
      'Minimal & Fast',
      'Data Visualization',
      'Automation'
    ]
  },
  {
    id: 'requirements',
    label: 'STEP 4 OF 6',
    prompt: 'What are the must-have features or technical requirements so we scope it cleanly?',
    placeholder: 'e.g., Offline sync, keyboard shortcuts, export to Markdown, REST/GraphQL...',
    mode: 'text',
    chips: [
      'Zero login required + instant local export',
      'GitHub Actions / CLI automation support',
      'Accessible keyboard-first UI + dark/light mode',
      'Plugin architecture for community extensions'
    ]
  },
  {
    id: 'scope',
    label: 'STEP 5 OF 6',
    prompt: 'How ambitious should v1 be, and which open-source license fits best?',
    placeholder: 'Or describe your preferred release scope & license...',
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
    label: 'STEP 6 OF 6',
    prompt: 'Last step! Drop your name, LinkedIn URL, or GitHub/X handle so we can credit you when we build it (or click Skip / Anonymous).',
    placeholder: 'e.g., @yourhandle or https://linkedin.com/in/yourname',
    mode: 'text',
    chips: [
      'Anonymous Contributor',
      'Open to co-building & testing'
    ]
  }
];

function sanitizeText(str, maxLen) {
  return String(str || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function deriveTitleAndProblem(raw, fallbackCat) {
  const clean = sanitizeText(raw, CONFIG.limits.maxInputLength);
  if (!clean) {
    return {
      title: `Untitled ${fallbackCat || 'Open-Source'} Concept`,
      problem: 'Awaiting problem statement.'
    };
  }
  const split = clean.split(/\s+[—–-]\s+|:\s+/);
  if (split.length >= 2 && split[0].length <= 65) {
    return {
      title: split[0].slice(0, CONFIG.limits.maxTitleLength),
      problem: split.slice(1).join(' — ')
    };
  }
  const firstSentence = clean.split(/[.!?]/)[0].slice(0, 62);
  return {
    title: firstSentence.length > 6 ? firstSentence : clean.slice(0, 62),
    problem: clean
  };
}

export class ConversationalStudio {
  constructor({ onPulse, onToast }) {
    this.onPulse = onPulse || (() => {});
    this.onToast = onToast || (() => {});
    this.mounts = new Set();
    this.miniElements = null;
    this.fullBlueprintMount = null;
    this.lastSubmitAt = 0;

    this.state = this._loadState();
    this.selectedMulti = new Set(this.state.answers.vibes || []);
    this.isTyping = false;
  }

  _defaultState() {
    return {
      stepIndex: 0,
      completed: false,
      answers: {
        category: '',
        title: '',
        problem: '',
        vibes: [],
        requirements: '',
        scope: '',
        handle: ''
      },
      messages: [
        { role: 'assistant', text: STEPS[0].prompt }
      ]
    };
  }

  _loadState() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKey);
      if (!raw) return this._defaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.answers) {
        return this._defaultState();
      }
      return parsed;
    } catch {
      return this._defaultState();
    }
  }

  _saveState() {
    try {
      localStorage.setItem(CONFIG.storageKey, JSON.stringify(this.state));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }

  bindMiniPreview(els) {
    this.miniElements = els;
    this._renderMiniPreview();
  }

  bindFullBlueprint(el) {
    this.fullBlueprintMount = el;
    this._renderFullBlueprint();
  }

  mount(container) {
    if (!container) return;
    this.mounts.add(container);
    this._renderInto(container);
  }

  reset() {
    this.state = this._defaultState();
    this.selectedMulti.clear();
    this._saveState();
    this.onPulse(1.1);
    this.renderAll();
    this.onToast('Studio draft reset');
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
      },
      messages: [
        { role: 'assistant', text: `Remixing "${seed.title}" (${seed.category}).` },
        { role: 'user', text: `${seed.title} — ${seed.problem}` },
        { role: 'assistant', text: STEPS[3].prompt }
      ]
    };
    this.selectedMulti = new Set(this.state.answers.vibes);
    this._saveState();
    this.onPulse(1.3);
    this.renderAll();
    this.onToast(`Loaded "${seed.title}" into Studio`);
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
    if (cat.includes('Website') || vibes.includes('3D / WebGL')) stack.push('TypeScript / Vite / Three.js');
    if (cat.includes('Mobile')) stack.push('React Native or PWA');
    if (cat.includes('System')) stack.push('Go / Rust / Docker + OpenTelemetry');
    if (cat.includes('AI')) stack.push('Python / TypeScript + MCP / LLM SDK');
    if (cat.includes('CLI')) stack.push('Node.js / Rust CLI');
    if (vibes.includes('Local-First / Privacy')) stack.push('IndexedDB / CRDTs');
    if (vibes.includes('Data Visualization')) stack.push('D3 / Canvas2D');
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
      `- **Vibes / Capabilities:** ${(a.vibes && a.vibes.length) ? a.vibes.join(', ') : 'TBD'}`,
      `- **Suggested Stack:** ${this._suggestStack()}`,
      `- **Contributor:** ${a.handle || 'Anonymous'}`,
      '',
      '## Problem & Audience',
      a.problem || 'TBD',
      '',
      '## Must-Have Requirements',
      a.requirements || 'TBD',
      '',
      '---',
      `_Generated via [What Can We Build Next?](${CONFIG.siteUrl})_`
    ].join('\n');
  }

  openGitHubIssue() {
    const a = this.state.answers;
    const title = `[Idea] ${a.title || a.category || 'New Open-Source Proposal'}`.slice(0, CONFIG.limits.maxTitleLength);
    const body = this.buildMarkdownSpec();
    const params = new URLSearchParams({
      title,
      body,
      labels: CONFIG.issueLabels.join(',')
    });
    const url = `https://github.com/${encodeURIComponent(CONFIG.repoOwner)}/${encodeURIComponent(CONFIG.repoName)}/issues/new?${params.toString()}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    this.onToast('Opened pre-filled GitHub Issue');
  }

  downloadSpec(format = 'md') {
    const slug = (this.state.answers.title || 'open-source-idea')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'idea';

    const content = format === 'json'
      ? JSON.stringify({
          generatedAt: new Date().toISOString(),
          suggestedStack: this._suggestStack(),
          ...this.state.answers
        }, null, 2)
      : this.buildMarkdownSpec();

    const mime = format === 'json' ? 'application/json' : 'text/markdown';
    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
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
    try {
      await navigator.clipboard.writeText(this.buildMarkdownSpec());
      this.onToast('Blueprint Markdown copied to clipboard');
    } catch {
      this.onToast('Clipboard unavailable — use Download Spec');
    }
  }

  shareToLinkedIn() {
    const a = this.state.answers;
    const summary = `I just co-designed an open-source ${a.category || 'project'} idea ("${a.title || 'What Can We Build Next'}") in this interactive WebGL studio. Pitch yours too:`;
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(CONFIG.siteUrl)}&summary=${encodeURIComponent(summary)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  async submitOptionalWebhook(honeypotValue) {
    if (honeypotValue) return; // Silent honeypot drop
    if (!CONFIG.optionalWebhookUrl || !CONFIG.optionalWebhookUrl.startsWith('https://')) {
      this.openGitHubIssue();
      return;
    }

    const now = Date.now();
    if (now - this.lastSubmitAt < CONFIG.limits.submitCooldownMs) {
      this.onToast('Please wait a few seconds before submitting again');
      return;
    }
    this.lastSubmitAt = now;

    try {
      const res = await fetch(CONFIG.optionalWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          ...this.state.answers,
          suggestedStack: this._suggestStack(),
          source: CONFIG.siteUrl
        })
      });
      if (!res.ok) throw new Error('Webhook failed');
      this.onToast('Blueprint submitted! Thank you.');
    } catch {
      this.onToast('Webhook unreachable — opening GitHub Issue fallback');
      this.openGitHubIssue();
    }
  }

  _advance(rawValue) {
    const step = STEPS[this.state.stepIndex];
    if (!step || this.isTyping) return;

    const clean = sanitizeText(rawValue, CONFIG.limits.maxInputLength);
    if (!clean) return;

    if (step.id === 'category') {
      this.state.answers.category = clean;
    } else if (step.id === 'problem') {
      const parsed = deriveTitleAndProblem(clean, this.state.answers.category);
      this.state.answers.title = parsed.title;
      this.state.answers.problem = parsed.problem;
    } else if (step.id === 'vibes') {
      const items = clean.split(',').map((s) => sanitizeText(s, 40)).filter(Boolean);
      this.state.answers.vibes = Array.from(new Set(items)).slice(0, 8);
    } else if (step.id === 'requirements') {
      this.state.answers.requirements = clean;
    } else if (step.id === 'scope') {
      this.state.answers.scope = clean;
    } else if (step.id === 'handle') {
      this.state.answers.handle = clean.slice(0, CONFIG.limits.maxHandleLength);
    }

    this.state.messages.push({ role: 'user', text: clean });
    this.selectedMulti.clear();
    this.onPulse(0.95);

    const nextIndex = this.state.stepIndex + 1;
    this.isTyping = true;
    this._saveState();
    this.renderAll();

    window.setTimeout(() => {
      this.isTyping = false;
      if (nextIndex < STEPS.length) {
        this.state.stepIndex = nextIndex;
        this.state.messages.push({ role: 'assistant', text: STEPS[nextIndex].prompt });
      } else {
        this.state.completed = true;
        this.state.messages.push({
          role: 'assistant',
          text: 'Your open-source blueprint is ready! Review the spec below, submit it straight as a GitHub Issue, download it, or share on LinkedIn.',
          isBlueprintCard: true
        });
        this.onPulse(1.5);
      }
      this._saveState();
      this.renderAll();
    }, 340);
  }

  _renderMiniPreview() {
    if (!this.miniElements) return;
    const a = this.state.answers;
    const step = STEPS[this.state.stepIndex];

    if (this.miniElements.stepLabel) {
      this.miniElements.stepLabel.textContent = this.state.completed ? 'COMPLETE / READY' : step.label;
    }
    if (this.miniElements.category) {
      this.miniElements.category.textContent = a.category || 'UNASSIGNED';
    }
    if (this.miniElements.title) {
      this.miniElements.title.textContent = a.title || 'Untitled Open-Source Concept';
    }
    if (this.miniElements.problem) {
      this.miniElements.problem.textContent = a.problem || 'Answer the prompts in the studio to watch your specification assemble in real time.';
    }
    if (this.miniElements.scope) {
      this.miniElements.scope.textContent = `SCOPE: ${a.scope || 'TBD'}`;
    }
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

    const rows = [
      ['Problem', a.problem || '—'],
      ['Vibes / Capabilities', (a.vibes && a.vibes.length) ? a.vibes.join(', ') : '—'],
      ['Requirements', a.requirements || '—'],
      ['Suggested Stack', this._suggestStack()],
      ['Contributor', a.handle || 'Anonymous']
    ];

    rows.forEach(([k, v]) => {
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

    const ghBtn = document.createElement('button');
    ghBtn.type = 'button';
    ghBtn.className = 'bp-btn primary';
    ghBtn.textContent = 'Submit via GitHub Issue';
    ghBtn.addEventListener('click', () => this.openGitHubIssue());
    row.appendChild(ghBtn);

    if (CONFIG.optionalWebhookUrl && CONFIG.optionalWebhookUrl.startsWith('https://')) {
      const whBtn = document.createElement('button');
      whBtn.type = 'button';
      whBtn.className = 'bp-btn primary';
      whBtn.textContent = 'Direct Submit';
      whBtn.addEventListener('click', () => this.submitOptionalWebhook(''));
      row.appendChild(whBtn);
    }

    const mdBtn = document.createElement('button');
    mdBtn.type = 'button';
    mdBtn.className = 'bp-btn';
    mdBtn.textContent = 'Download .MD';
    mdBtn.addEventListener('click', () => this.downloadSpec('md'));

    const jsonBtn = document.createElement('button');
    jsonBtn.type = 'button';
    jsonBtn.className = 'bp-btn';
    jsonBtn.textContent = 'Download .JSON';
    jsonBtn.addEventListener('click', () => this.downloadSpec('json'));

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'bp-btn';
    copyBtn.textContent = 'Copy Spec';
    copyBtn.addEventListener('click', () => this.copyMarkdown());

    const liBtn = document.createElement('button');
    liBtn.type = 'button';
    liBtn.className = 'bp-btn';
    liBtn.textContent = 'Share on LinkedIn';
    liBtn.addEventListener('click', () => this.shareToLinkedIn());

    row.append(mdBtn, jsonBtn, copyBtn, liBtn);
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
    label.textContent = 'LIVE ARCHITECTURAL BLUEPRINT';
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'mini-reset';
    resetBtn.textContent = 'Reset Draft';
    resetBtn.addEventListener('click', () => this.reset());
    head.append(label, resetBtn);

    this.fullBlueprintMount.append(head, this._createBlueprintNode());
  }

  _renderInto(container) {
    container.replaceChildren();

    // Topbar
    const topbar = document.createElement('div');
    topbar.className = 'chat-topbar';

    const persona = document.createElement('div');
    persona.className = 'chat-persona';

    const avatar = document.createElement('div');
    avatar.className = 'chat-avatar';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 54 54');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#i-spark');
    svg.appendChild(use);
    avatar.appendChild(svg);

    const meta = document.createElement('div');
    const name = document.createElement('div');
    name.style.fontWeight = '500';
    name.style.fontSize = '0.9rem';
    name.textContent = 'Spark / Studio Guide';
    const sub = document.createElement('div');
    sub.className = 'mono-tag';
    sub.textContent = this.state.completed ? 'BLUEPRINT COMPLETE' : STEPS[this.state.stepIndex].label;
    meta.append(name, sub);
    persona.append(avatar, meta);

    const dots = document.createElement('div');
    dots.className = 'chat-step-dots';
    STEPS.forEach((_, idx) => {
      const dot = document.createElement('span');
      dot.className = 'step-dot';
      if (this.state.completed || idx < this.state.stepIndex) dot.classList.add('is-done');
      else if (idx === this.state.stepIndex) dot.classList.add('is-current');
      dots.appendChild(dot);
    });

    topbar.append(persona, dots);

    // Message stream
    const msgWrap = document.createElement('div');
    msgWrap.className = 'chat-messages';

    this.state.messages.forEach((m) => {
      const row = document.createElement('div');
      row.className = `chat-msg ${m.role === 'user' ? 'is-user' : 'is-assistant'}`;

      const bubble = document.createElement('div');
      bubble.className = 'chat-bubble';
      bubble.textContent = m.text;
      row.appendChild(bubble);
      msgWrap.appendChild(row);

      if (m.isBlueprintCard) {
        msgWrap.appendChild(this._createBlueprintNode());
      }
    });

    if (this.isTyping) {
      const typingRow = document.createElement('div');
      typingRow.className = 'chat-msg is-assistant';
      const bubble = document.createElement('div');
      bubble.className = 'chat-bubble';
      const dotsAnim = document.createElement('div');
      dotsAnim.className = 'chat-typing';
      dotsAnim.append(document.createElement('span'), document.createElement('span'), document.createElement('span'));
      bubble.appendChild(dotsAnim);
      typingRow.appendChild(bubble);
      msgWrap.appendChild(typingRow);
    }

    // Quick-Reply QA chips
    const step = STEPS[this.state.stepIndex];
    const qaBar = document.createElement('div');
    qaBar.className = 'chat-qa-bar';

    if (!this.state.completed && step) {
      const hintRow = document.createElement('div');
      hintRow.className = 'qa-hint-row';
      const hint = document.createElement('span');
      hint.className = 'mono-tag';
      hint.textContent = step.mode === 'multi' ? 'SELECT ONE OR MORE, THEN CONFIRM' : 'QUICK PICKS (OR TYPE BELOW)';
      hintRow.appendChild(hint);

      if (this.state.stepIndex > 0) {
        const restartBtn = document.createElement('button');
        restartBtn.type = 'button';
        restartBtn.className = 'mini-reset';
        restartBtn.textContent = 'Start Over';
        restartBtn.addEventListener('click', () => this.reset());
        hintRow.appendChild(restartBtn);
      }

      const chipsWrap = document.createElement('div');
      chipsWrap.className = 'qa-chips';

      step.chips.forEach((chipText) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'qa-chip';
        chip.textContent = chipText;

        if (step.mode === 'multi' && this.selectedMulti.has(chipText)) {
          chip.classList.add('is-selected');
        }

        chip.addEventListener('click', () => {
          if (step.mode === 'multi') {
            if (this.selectedMulti.has(chipText)) this.selectedMulti.delete(chipText);
            else this.selectedMulti.add(chipText);
            this._renderInto(container);
          } else {
            this._advance(chipText);
          }
        });
        chipsWrap.appendChild(chip);
      });

      qaBar.append(hintRow, chipsWrap);

      if (step.mode === 'multi' && this.selectedMulti.size > 0) {
        const confirmBtn = document.createElement('button');
        confirmBtn.type = 'button';
        confirmBtn.className = 'qa-confirm-btn';
        confirmBtn.textContent = `Confirm (${this.selectedMulti.size}) ->`;
        confirmBtn.addEventListener('click', () => {
          this._advance(Array.from(this.selectedMulti).join(', '));
        });
        qaBar.appendChild(confirmBtn);
      }
    } else {
      const doneRow = document.createElement('div');
      doneRow.className = 'qa-hint-row';
      const doneLabel = document.createElement('span');
      doneLabel.className = 'mono-tag';
      doneLabel.textContent = 'READY TO PUBLISH OR PITCH ANOTHER IDEA';
      const newBtn = document.createElement('button');
      newBtn.type = 'button';
      newBtn.className = 'qa-confirm-btn';
      newBtn.textContent = 'Pitch Another Idea';
      newBtn.addEventListener('click', () => this.reset());
      doneRow.append(doneLabel, newBtn);
      qaBar.appendChild(doneRow);
    }

    // Composer Form
    const composer = document.createElement('form');
    composer.className = 'chat-composer';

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
    textarea.rows = 1;
    textarea.maxLength = CONFIG.limits.maxInputLength;
    textarea.placeholder = this.state.completed
      ? 'Blueprint complete — click "Pitch Another Idea" to start a fresh one.'
      : (step ? step.placeholder : 'Type your answer...');
    textarea.disabled = this.state.completed;

    const sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    sendBtn.className = 'chat-send-btn';
    sendBtn.setAttribute('aria-label', 'Send response');
    sendBtn.disabled = this.state.completed;

    const arrowSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    arrowSvg.setAttribute('viewBox', '0 0 100 100');
    const arrowUse = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    arrowUse.setAttribute('href', '#i-arrow');
    arrowSvg.appendChild(arrowUse);
    sendBtn.appendChild(arrowSvg);

    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        composer.requestSubmit();
      }
    });

    composer.addEventListener('submit', (e) => {
      e.preventDefault();
      if (hp.value) return;
      const val = textarea.value;
      textarea.value = '';
      this._advance(val);
    });

    inputWrap.append(textarea, sendBtn);
    composer.append(hp, inputWrap);

    container.append(topbar, msgWrap, qaBar, composer);

    requestAnimationFrame(() => {
      msgWrap.scrollTop = msgWrap.scrollHeight;
    });
  }
}
