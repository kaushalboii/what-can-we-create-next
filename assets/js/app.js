/**
 * Garden Eight Faithful Recreation — Main Application & Animations
 */

import { I18N, PROJECTS, TEAM, AWARDS, ARCHIVES } from './data.js';
import { GardenWebGL, createCapsuleVisual } from './webgl-scene.js';
import { FAQ_ITEMS, renderRichTokens, answerHachiQuery } from './hachi-ai.js';

const VALID_PAGES = ['home', 'cases', 'case-detail', 'about', 'archives', 'contact', 'ai', 'faq'];

let currentLang = 'en';
let currentPage = 'home';
let currentCaseSlug = PROJECTS[0].slug;
let webgl = null;

function runLoadingCurtain() {
  const html = document.documentElement;
  window.setTimeout(() => {
    html.classList.add('is-loading-b');
  }, 420);
  window.setTimeout(() => {
    html.classList.remove('is-loading-a');
    document.querySelectorAll('[data-page-name="home"] .js-iv, [data-page-name="home"] .clip-y').forEach((el) => {
      el.classList.add('is-shown');
    });
  }, 1250);
}

function initReveals() {
  const els = document.querySelectorAll('.js-iv, .clip-y, .hr');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-shown'));
    return;
  }

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-shown');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  els.forEach((el) => obs.observe(el));
}

function mountSitemaps() {
  const tpl = document.getElementById('js-sm-template');
  if (!tpl) return;
  document.querySelectorAll('[data-sm-mount]').forEach((mount) => {
    mount.replaceChildren(tpl.content.cloneNode(true));
  });
}

function copyMail(buttonOrEmail, optionalEmail) {
  const email = typeof buttonOrEmail === 'string' ? buttonOrEmail : (optionalEmail || buttonOrEmail.dataset.email);
  if (navigator.clipboard) {
    navigator.clipboard.writeText(email).catch(() => {});
  }
  if (typeof buttonOrEmail !== 'string' && buttonOrEmail.classList) {
    buttonOrEmail.classList.add('is-copied');
    window.setTimeout(() => buttonOrEmail.classList.remove('is-copied'), 2000);
  }
}

function createMarqueeTitleRow(project, onOpenCase) {
  const article = document.createElement('article');
  article.className = 'pickup-li';

  const a = document.createElement('a');
  a.href = `#cases/${project.slug}`;
  a.className = 'pickup-a';
  a.setAttribute('aria-label', project.title);

  const mq = document.createElement('div');
  mq.className = 'mq pickup-h1 cases-h1 serif';

  const ul = document.createElement('div');
  ul.className = 'mq-ul';

  // Build 4 repeated units so loop is seamless across ultra-wide monitors
  for (let rep = 0; rep < 4; rep++) {
    const unit = document.createElement('div');
    unit.className = 'mq-t';

    project.titles.forEach((line, lineIdx) => {
      line.forEach((word, wordIdx) => {
        const w = document.createElement('span');
        w.className = 'w';
        if (lineIdx === 0 && wordIdx === 0) {
          const thumb = document.createElement('span');
          thumb.className = 'thumb';
          thumb.appendChild(createCapsuleVisual(project.palette));
          const b = document.createElement('span');
          b.className = 'b';
          thumb.appendChild(b);
          w.appendChild(thumb);
        }
        const l = document.createElement('span');
        l.className = 'l';
        l.textContent = word;
        w.appendChild(l);
        unit.appendChild(w);
      });
    });

    ul.appendChild(unit);
  }

  mq.appendChild(ul);
  a.appendChild(mq);
  a.addEventListener('click', (e) => {
    e.preventDefault();
    onOpenCase(project.slug);
  });

  article.appendChild(a);
  return article;
}

function renderPickupMarquee(onOpenCase) {
  const container = document.getElementById('js-pickup-marquee');
  if (!container) return;
  container.replaceChildren();
  PROJECTS.filter((p) => p.pickup).forEach((proj) => {
    container.appendChild(createMarqueeTitleRow(proj, onOpenCase));
  });
}

function renderCases(filterCat = 'All', onOpenCase) {
  const container = document.getElementById('js-cases-list');
  if (!container) return;
  container.replaceChildren();

  const items = filterCat === 'All'
    ? PROJECTS
    : PROJECTS.filter((p) => p.category.includes(filterCat));

  items.forEach((proj, idx) => {
    const a = document.createElement('a');
    a.href = `#cases/${proj.slug}`;
    a.className = `cases-a ${idx % 2 === 1 ? 'odd' : 'even'}`;

    const h = document.createElement('div');
    h.className = 'cases-h1 serif';

    const w = document.createElement('span');
    w.className = 'w';
    const thumb = document.createElement('span');
    thumb.className = 'thumb';
    thumb.appendChild(createCapsuleVisual(proj.palette));
    const b = document.createElement('span');
    b.className = 'b';
    thumb.appendChild(b);

    const l = document.createElement('span');
    l.className = 'l';
    l.textContent = proj.title;

    w.append(thumb, l);
    h.appendChild(w);

    const meta = document.createElement('div');
    meta.className = 'case-meta-line';
    meta.textContent = `${proj.year} — ${proj.category.join(' / ')}`;

    a.append(h, meta);
    a.addEventListener('click', (e) => {
      e.preventDefault();
      onOpenCase(proj.slug);
    });
    container.appendChild(a);
  });
}

function renderCaseDetail(slug, navigate) {
  const mount = document.getElementById('js-case-detail-mount');
  if (!mount) return;
  mount.replaceChildren();

  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  const proj = PROJECTS[idx >= 0 ? idx : 0];
  const nextProj = PROJECTS[(Math.max(0, idx) + 1) % PROJECTS.length];

  const wrap = document.createElement('div');
  wrap.className = 'body';

  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'ui-btn ui-btn-b f-s';
  backBtn.textContent = '<- ALL CASES';
  backBtn.addEventListener('click', () => navigate('cases'));

  const title = document.createElement('h2');
  title.className = 'page-h2 h2 serif case-detail-hero';
  title.textContent = proj.title;

  const visual = document.createElement('div');
  visual.className = 'case-detail-visual';
  const art = createCapsuleVisual(proj.palette);
  art.style.width = '100%';
  art.style.height = '100%';
  visual.appendChild(art);

  const grid = document.createElement('div');
  grid.className = 'case-detail-grid';

  const left = document.createElement('div');
  const yr = document.createElement('p');
  yr.className = 'f-s';
  yr.textContent = `YEAR: ${proj.year}`;
  const cat = document.createElement('p');
  cat.className = 'f-s';
  cat.textContent = `SCOPE: ${proj.category.join(' · ')}`;
  left.append(yr, cat);

  const right = document.createElement('div');
  const desc = document.createElement('p');
  desc.className = 'about-lead';
  desc.textContent = proj.description;
  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'ui-btn ui-btn-b f-s';
  nextBtn.textContent = `NEXT CASE: ${nextProj.title} ->`;
  nextBtn.addEventListener('click', () => openCase(nextProj.slug));
  right.append(desc, nextBtn);

  grid.append(left, right);
  wrap.append(backBtn, title, visual, grid);
  mount.appendChild(wrap);
}

function renderAbout() {
  const teamGrid = document.getElementById('js-team-grid');
  const activeAnimalLabel = document.getElementById('js-active-animal-label');
  if (teamGrid) {
    teamGrid.replaceChildren();
    TEAM.forEach((member, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `team-li ${idx === 0 ? 'is-active' : ''}`;

      const tag = document.createElement('span');
      tag.className = 'team-animal-tag';
      tag.textContent = `TOTEM / ${member.animal.toUpperCase()}`;

      const h3 = document.createElement('h3');
      h3.className = 'team-name';
      h3.textContent = currentLang === 'ja' ? member.nameJa : member.name;

      const post = document.createElement('div');
      post.className = 'team-post';
      post.textContent = member.post;

      card.append(tag, h3, post);

      const activate = () => {
        teamGrid.querySelectorAll('.team-li').forEach((c) => c.classList.remove('is-active'));
        card.classList.add('is-active');
        if (webgl) webgl.setAnimal(member.animal);
        if (activeAnimalLabel) activeAnimalLabel.textContent = `ACTIVE: ${member.animal.toUpperCase()}`;
      };

      card.addEventListener('mouseenter', activate);
      card.addEventListener('click', activate);
      teamGrid.appendChild(card);
    });
  }

  const awardsTable = document.getElementById('js-awards-table');
  if (awardsTable) {
    awardsTable.replaceChildren();
    AWARDS.forEach((aw) => {
      const row = document.createElement('div');
      row.className = 'tr';
      const c1 = document.createElement('div');
      c1.className = 'w400';
      c1.textContent = aw.title;
      const c2 = document.createElement('div');
      c2.textContent = aw.detail;
      row.append(c1, c2);
      awardsTable.appendChild(row);
    });
  }
}

function renderArchives() {
  const grid = document.getElementById('js-archive-grid');
  if (!grid) return;
  grid.replaceChildren();

  ARCHIVES.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'archive-li';

    const preview = document.createElement('div');
    preview.className = 'archive-preview';
    const art = createCapsuleVisual(item.palette);
    art.style.width = '100%';
    art.style.height = '100%';
    preview.appendChild(art);

    const cat = document.createElement('span');
    cat.className = 'f-s';
    cat.textContent = item.category;

    const title = document.createElement('h3');
    title.className = 'team-name';
    title.textContent = item.title;

    card.append(preview, cat, title);
    grid.appendChild(card);
  });
}

function renderFAQ(navigate) {
  const container = document.getElementById('js-faq-content');
  if (!container) return;
  container.replaceChildren();

  FAQ_ITEMS.forEach((item) => {
    const block = document.createElement('div');
    block.className = 'faq-item';
    const h3 = document.createElement('h3');
    h3.textContent = item.question[currentLang] || item.question.en;
    const p = document.createElement('p');
    renderRichTokens(p, item.answer[currentLang] || item.answer.en, navigate, (mail) => copyMail(mail));
    block.append(h3, p);
    container.appendChild(block);
  });
}

function initHachiChat(navigate) {
  const pillsWrap = document.getElementById('js-chat-qa-pills');
  const outputEl = document.getElementById('js-chat-output');
  const headerEl = document.getElementById('js-chat-header');
  const msgsEl = document.getElementById('js-chat-messages');
  const formEl = document.getElementById('js-hachi-form');
  const inputEl = document.getElementById('js-hachi-input');

  const renderPills = () => {
    if (!pillsWrap) return;
    pillsWrap.replaceChildren();
    FAQ_ITEMS.slice(0, 4).forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chat-qa-pill';
      btn.textContent = item.question[currentLang] || item.question.en;
      btn.addEventListener('click', () => submitQuery(btn.textContent));
      pillsWrap.appendChild(btn);
    });
  };

  const submitQuery = (raw) => {
    const text = String(raw || '').trim();
    if (!text) return;
    if (headerEl) headerEl.classList.add('is-hidden');
    if (outputEl) outputEl.classList.add('is-active');

    const userWrap = document.createElement('div');
    userWrap.className = 'chat-output-c-c';
    const userRow = document.createElement('div');
    userRow.className = 'chat-user';
    const userBox = document.createElement('div');
    userBox.className = 'chat-box';
    userBox.textContent = text;
    userRow.appendChild(userBox);
    userWrap.appendChild(userRow);
    msgsEl.appendChild(userWrap);

    if (webgl) webgl.pulse(1.0);

    window.setTimeout(() => {
      const botWrap = document.createElement('div');
      botWrap.className = 'chat-output-c-c';
      const botRow = document.createElement('div');
      botRow.className = 'chat-assistant';

      const icon = document.createElement('div');
      icon.className = 'chat-icon';
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 53.84 53.72');
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', '#i-start');
      svg.appendChild(use);
      icon.appendChild(svg);

      const box = document.createElement('div');
      box.className = 'chat-box';
      const reply = answerHachiQuery(text, currentLang);
      renderRichTokens(box, reply, navigate, (mail) => copyMail(mail));

      botRow.append(icon, box);
      botWrap.appendChild(botRow);
      msgsEl.appendChild(botWrap);
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }, 320);
  };

  if (formEl && inputEl) {
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        formEl.requestSubmit();
      }
    });
    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = inputEl.value;
      inputEl.value = '';
      submitQuery(val);
    });
  }

  renderPills();
  return { renderPills };
}

function applyLanguage(lang, hachiControls) {
  currentLang = lang;
  document.documentElement.lang = lang;
  const dict = I18N[lang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });
  const langLabel = document.getElementById('js-lang-label');
  if (langLabel) langLabel.textContent = dict.langSwitch;
  renderAbout();
  renderFAQ(navigate);
  if (hachiControls) hachiControls.renderPills();
}

function openCase(slug) {
  currentCaseSlug = slug;
  window.location.hash = `cases/${slug}`;
}

function navigate(pageName, slug) {
  const target = VALID_PAGES.includes(pageName) ? pageName : 'home';
  currentPage = target;
  document.body.dataset.currentName = target;
  document.body.dataset.menuOpened = 'false';

  document.querySelectorAll('.route-view').forEach((v) => {
    const match = v.dataset.pageName === target;
    v.hidden = !match;
    v.classList.toggle('is-active', match);
  });

  document.querySelectorAll('.ui-navi a[data-to]').forEach((a) => {
    a.classList.toggle('is-current', a.dataset.to === target);
  });

  if (target === 'case-detail') {
    renderCaseDetail(slug || currentCaseSlug, navigate);
  }

  if (webgl) webgl.setPage(target);
  window.scrollTo({ top: 0, behavior: 'instant' });
  updateScrollState();
  initReveals();
}

function initCustomCursor() {
  const cursor = document.getElementById('js-cursor');
  if (!cursor || window.matchMedia('(pointer: coarse)').matches) return;

  let cx = -100, cy = -100, tx = -100, ty = -100;
  window.addEventListener('pointermove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    const hit = e.target.closest('[data-cursor-type]');
    document.body.dataset.cursorType = hit ? hit.dataset.cursorType : 'default';
  }, { passive: true });

  const loop = () => {
    cx += (tx - cx) * 0.22;
    cy += (ty - cy) * 0.22;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(loop);
  };
  loop();
}

function updateScrollState() {
  const scrollBtn = document.getElementById('js-scroll-btn');
  const progressPath = document.getElementById('js-sc-progress');
  const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const pct = Math.max(0, Math.min(1, window.scrollY / docHeight));

  if (progressPath) {
    progressPath.style.strokeDashoffset = String(377 * (1 - pct));
  }
  if (scrollBtn) {
    scrollBtn.classList.toggle('is-bottom', pct > 0.72);
  }
  if (webgl) webgl.setScrollProgress(pct);

  const activeSection = document.querySelector(`.route-view[data-page-name="${currentPage}"] [data-bg="black"]`);
  if (activeSection) {
    const rect = activeSection.getBoundingClientRect();
    const isDark = rect.top < window.innerHeight * 0.52;
    document.body.dataset.bg = isDark ? 'black' : 'white';
    if (webgl) webgl.setDarkTheme(isDark);
  } else {
    document.body.dataset.bg = 'white';
    if (webgl) webgl.setDarkTheme(false);
  }
}

function startTokyoClock() {
  const el = document.getElementById('js-tokyo-clock');
  if (!el) return;
  const tick = () => {
    try {
      const now = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Tokyo',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(new Date());
      el.textContent = `TOKYO JST — ${now}`;
    } catch {
      el.textContent = 'TOKYO JST';
    }
  };
  tick();
  window.setInterval(tick, 1000);
}

function bootstrap() {
  mountSitemaps();

  const canvas = document.getElementById('js-back');
  webgl = new GardenWebGL(canvas);

  renderPickupMarquee(openCase);
  renderCases('All', openCase);
  renderAbout();
  renderArchives();

  const hachiControls = initHachiChat(navigate);
  renderFAQ(navigate);
  startTokyoClock();

  // Route clicks
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-to]');
    if (link) {
      e.preventDefault();
      const target = link.dataset.to;
      window.location.hash = target;
      return;
    }

    const mailBtn = e.target.closest('.js-copy-mail, .contact-mail-btn');
    if (mailBtn) {
      copyMail(mailBtn);
    }

    if (e.target.closest('.js-scroll-top')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  // Cases filter chips
  const filterWrap = document.getElementById('js-cases-filters');
  if (filterWrap) {
    filterWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      filterWrap.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderCases(btn.dataset.cat, openCase);
    });
  }

  // Menu toggle (mobile/tablet)
  const menuToggle = document.getElementById('js-menu-toggle');
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const opened = document.body.dataset.menuOpened === 'true';
      document.body.dataset.menuOpened = String(!opened);
      menuToggle.setAttribute('aria-expanded', String(!opened));
    });
  }

  // Language toggle (EN <-> JA)
  const langBtn = document.getElementById('js-lang-toggle');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      applyLanguage(currentLang === 'en' ? 'ja' : 'en', hachiControls);
    });
  }

  // Scroll ring click
  const scrollBtn = document.getElementById('js-scroll-btn');
  if (scrollBtn) {
    scrollBtn.addEventListener('click', () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY / Math.max(1, docHeight) > 0.72) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        window.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' });
      }
    });
  }

  // Hash routing
  const syncHash = () => {
    const raw = window.location.hash.replace(/^#/, '');
    if (raw.startsWith('cases/')) {
      const slug = raw.slice('cases/'.length);
      navigate('case-detail', slug);
    } else if (VALID_PAGES.includes(raw)) {
      navigate(raw);
    } else {
      navigate('home');
    }
  };
  window.addEventListener('hashchange', syncHash);
  syncHash();

  window.addEventListener('scroll', updateScrollState, { passive: true });
  window.addEventListener('resize', updateScrollState, { passive: true });

  initCustomCursor();
  initReveals();
  runLoadingCurtain();
}

document.addEventListener('DOMContentLoaded', bootstrap);
