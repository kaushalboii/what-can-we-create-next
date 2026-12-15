/**
 * Main Application Entry & Kinetic Interactions
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 */

import { CONFIG } from './config.js';
import { BackgroundScene } from './webgl-scene.js';
import { ConversationalStudio } from './survey-engine.js';
import { fetchCommunityBlueprints, renderMarquee, renderBlueprintsGrid, SEED_BLUEPRINTS } from './blueprints.js';

const ROUTES = ['home', 'studio', 'blueprints', 'about', 'legal'];

function showToast(message) {
  const el = document.getElementById('js-toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('is-shown');
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => el.classList.remove('is-shown'), 2600);
}

function runIntroCurtain() {
  const html = document.documentElement;
  window.setTimeout(() => html.classList.add('is-loading-b'), 320);
  window.setTimeout(() => {
    html.classList.remove('is-loading-a');
    initReveals();
  }, 950);
}

function initReveals() {
  const targets = document.querySelectorAll('.js-iv');
  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach((el) => observer.observe(el));
}

function initMagneticCursor() {
  const cursor = document.getElementById('js-cursor');
  const label = document.getElementById('js-cursor-label');
  if (!cursor || window.matchMedia('(pointer: coarse)').matches) return;

  let cx = -100;
  let cy = -100;
  let tx = -100;
  let ty = -100;

  window.addEventListener('pointermove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    const target = e.target.closest('[data-cursor]');
    if (target) {
      cursor.classList.add('is-active');
      if (label) label.textContent = target.dataset.cursor || '';
    } else {
      cursor.classList.remove('is-active');
      if (label) label.textContent = '';
    }
  }, { passive: true });

  const tick = () => {
    cx += (tx - cx) * 0.18;
    cy += (ty - cy) * 0.18;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(tick);
  };
  tick();
}

function initScrollEffects(bgScene) {
  const scrollBtn = document.getElementById('js-scroll-btn');
  const progressCircle = document.getElementById('js-scroll-progress');
  const footerTrigger = document.querySelector('[data-bg-trigger="black"]');
  const circumference = 2 * Math.PI * 58;

  const update = () => {
    const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.max(0, Math.min(1, window.scrollY / docHeight));

    if (progressCircle) {
      progressCircle.style.strokeDashoffset = String(circumference * (1 - pct));
    }
    if (scrollBtn) {
      scrollBtn.classList.toggle('is-bottom', pct > 0.72);
    }

    bgScene.setScrollProgress(pct);

    const activeView = document.body.dataset.view;
    if (activeView === 'home' && footerTrigger) {
      const rect = footerTrigger.getBoundingClientRect();
      const isDark = rect.top < window.innerHeight * 0.52;
      document.body.dataset.bg = isDark ? 'black' : 'white';
      bgScene.setDarkTheme(isDark);
    } else {
      document.body.dataset.bg = 'white';
      bgScene.setDarkTheme(false);
    }
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();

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

  const topBtn = document.getElementById('js-scroll-top');
  if (topBtn) {
    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  return update;
}

function bootstrap() {
  runIntroCurtain();

  const canvas = document.getElementById('js-back');
  const bgScene = new BackgroundScene(canvas);
  const updateScroll = initScrollEffects(bgScene);

  const studio = new ConversationalStudio({
    onPulse: (s) => bgScene.pulse(s),
    onToast: showToast
  });

  studio.bindMiniPreview({
    stepLabel: document.getElementById('js-inline-step-label'),
    category: document.getElementById('js-mini-category'),
    title: document.getElementById('js-mini-title'),
    problem: document.getElementById('js-mini-problem'),
    scope: document.getElementById('js-mini-scope'),
    tags: document.getElementById('js-mini-tags')
  });

  studio.mount(document.getElementById('js-chat-mount-home'));
  studio.mount(document.getElementById('js-chat-mount-full'));
  studio.bindFullBlueprint(document.getElementById('js-blueprint-full'));

  const resetDraftBtn = document.getElementById('js-reset-draft');
  if (resetDraftBtn) {
    resetDraftBtn.addEventListener('click', () => studio.reset());
  }

  const menuBtn = document.getElementById('js-menu-toggle');
  const navOverlay = document.getElementById('js-nav-overlay');
  const setMenuOpen = (open) => {
    document.body.dataset.menuOpened = String(open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
    if (navOverlay) navOverlay.setAttribute('aria-hidden', String(!open));
  };

  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      const currentlyOpen = document.body.dataset.menuOpened === 'true';
      setMenuOpen(!currentlyOpen);
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.dataset.menuOpened === 'true') {
      setMenuOpen(false);
    }
  });

  const views = document.querySelectorAll('.page-view');
  const navigateTo = (routeName) => {
    const target = ROUTES.includes(routeName) ? routeName : 'home';
    document.body.dataset.view = target;
    views.forEach((v) => {
      const match = v.dataset.page === target;
      v.hidden = !match;
      v.classList.toggle('is-active', match);
    });
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
    bgScene.pulse(0.8);
    updateScroll();
    initReveals();
  };

  document.addEventListener('click', (e) => {
    const routeEl = e.target.closest('[data-route]');
    if (!routeEl) return;
    e.preventDefault();
    const target = routeEl.dataset.route;
    if (window.location.hash !== `#${target}`) {
      window.location.hash = target;
    } else {
      navigateTo(target);
    }
  });

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    if (ROUTES.includes(hash)) {
      navigateTo(hash);
    }
  });

  const initialHash = window.location.hash.replace('#', '');
  if (ROUTES.includes(initialHash) && initialHash !== 'home') {
    navigateTo(initialHash);
  }

  const jumpStudioBtn = document.getElementById('js-jump-studio');
  if (jumpStudioBtn) {
    jumpStudioBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById('studio-inline');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
      bgScene.pulse(1.0);
    });
  }

  let loadedItems = SEED_BLUEPRINTS;
  let currentFilter = 'all';
  const marqueeEl = document.getElementById('js-marquee-list');
  const gridEl = document.getElementById('js-blueprints-grid');

  const handleRemix = (seed) => {
    studio.remixSeed(seed);
    if (document.body.dataset.view !== 'home') {
      navigateTo('studio');
    } else {
      const target = document.getElementById('studio-inline');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  renderMarquee(marqueeEl, loadedItems, handleRemix);
  renderBlueprintsGrid(gridEl, loadedItems, currentFilter, handleRemix);

  fetchCommunityBlueprints().then((items) => {
    loadedItems = items;
    renderMarquee(marqueeEl, loadedItems, handleRemix);
    renderBlueprintsGrid(gridEl, loadedItems, currentFilter, handleRemix);
  });

  const filterBar = document.getElementById('js-blueprint-filters');
  if (filterBar) {
    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      currentFilter = btn.dataset.filter;
      filterBar.querySelectorAll('.filter-pill').forEach((p) => p.classList.toggle('is-active', p === btn));
      renderBlueprintsGrid(gridEl, loadedItems, currentFilter, handleRemix);
    });
  }

  document.querySelectorAll('[data-share]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const platform = btn.dataset.share;
      const text = encodeURIComponent('Skip boring survey forms — pitch what open-source website, app, or system we should build next:');
      const url = encodeURIComponent(CONFIG.siteUrl);
      if (platform === 'linkedin') {
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank', 'noopener,noreferrer');
      } else if (platform === 'x') {
        window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank', 'noopener,noreferrer');
      }
    });
  });

  const copyLinkBtn = document.getElementById('js-copy-link');
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Studio URL copied for LinkedIn / Social');
      } catch {
        showToast(CONFIG.siteUrl);
      }
    });
  }

  initReveals();
  initMagneticCursor();
}

document.addEventListener('DOMContentLoaded', bootstrap);
