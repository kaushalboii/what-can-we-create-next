/**
 * Application Entry: 44K Particle Morphing + Kinetic Typography + Idea Studio
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 */

import { CONFIG } from './config.js';
import { runOrbitalPreloader } from './components/Preloader.js';
import { ParticleScene } from './components/ParticleScene.js';
import { initCustomCursor } from './components/CustomCursor.js';
import { initParticleDisintegrate } from './components/ParticleDisintegrate.js';
import { initFilmGrain } from './components/FilmGrain.js';
import { ConversationalStudio } from './components/SurveyStudio.js';
import { fetchCommunityBlueprints, renderMarquee, renderBlueprintsGrid, SEED_BLUEPRINTS } from './components/BlueprintsMarquee.js';
import { SmoothScrollController } from './utils/smoothScroll.js';
import { initRevealObservers } from './utils/observers.js';

const ROUTES = ['home', 'studio', 'blueprints', 'about', 'legal'];

function showToast(message) {
  const el = document.getElementById('js-toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('is-shown');
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => el.classList.remove('is-shown'), 2600);
}

function bootstrap() {
  initFilmGrain();
  initCustomCursor();
  initParticleDisintegrate();

  const canvas = document.getElementById('js-back');
  const stageTabs = document.querySelectorAll('.hud-tab[data-stage]');
  let isAutoStage = true;

  const particleScene = new ParticleScene(canvas, {
    onStageChange: (bucket) => {
      if (!isAutoStage) return;
      stageTabs.forEach((tab) => {
        tab.classList.toggle('is-active', tab.dataset.stage === 'auto' || Number(tab.dataset.stage) === bucket);
      });
    }
  });

  const frameTarget = document.getElementById('js-contact-frame-target');
  particleScene.bindFrameTarget(frameTarget);

  const progressCircle = document.getElementById('js-scroll-progress');
  const scrollBtn = document.getElementById('js-scroll-btn');
  const footerTrigger = document.querySelector('[data-bg-trigger="black"]');
  const circumference = 2 * Math.PI * 58;

  const scroller = new SmoothScrollController({
    onUpdate: ({ progress, velocity }) => {
      particleScene.setScrollState({ progress, velocity });
      if (progressCircle) progressCircle.style.strokeDashoffset = String(circumference * (1 - progress));
      if (scrollBtn) scrollBtn.classList.toggle('is-bottom', progress > 0.72);

      const activeView = document.body.dataset.view;
      if (activeView === 'home' && footerTrigger) {
        const rect = footerTrigger.getBoundingClientRect();
        const isDark = rect.top < window.innerHeight * 0.55;
        document.body.dataset.bg = isDark ? 'black' : 'white';
        particleScene.setDarkTheme(isDark);
      } else {
        document.body.dataset.bg = 'white';
        particleScene.setDarkTheme(false);
      }
    }
  });

  runOrbitalPreloader({
    onComplete: () => {
      document.querySelectorAll('#home-hero .js-iv, #home-hero .split, #home-hero .blur-anim').forEach((el) => el.classList.add('is-visible'));
      initRevealObservers();
    }
  });

  // Bloom / Stage HUD controls
  const bloomSlider = document.getElementById('js-bloom-slider');
  const bloomStageText = document.getElementById('js-bloom-stage-text');
  const bloomToggleBtn = document.getElementById('js-bloom-toggle');
  const bloomBtnLabel = document.getElementById('js-bloom-btn-label');

  const applyBloom = (val) => {
    const v = Math.max(0, Math.min(1, val));
    particleScene.setBloom(v);
    const pct = Math.round(v * 100);
    if (bloomSlider) bloomSlider.value = String(pct);
    const stageName = pct < 25 ? 'DORMANT' : pct < 55 ? 'SPROUTING' : pct < 85 ? 'CANOPY' : 'FULL BLOSSOM';
    if (bloomStageText) bloomStageText.textContent = `BLOOM: ${stageName} (${pct}%)`;
    if (bloomBtnLabel) bloomBtnLabel.textContent = pct >= 90 ? 'Reset to Dormant' : 'Blossom 44K Points ->';
  };

  if (bloomSlider) bloomSlider.addEventListener('input', () => applyBloom(Number(bloomSlider.value) / 100));
  if (bloomToggleBtn) {
    bloomToggleBtn.addEventListener('click', () => {
      const current = bloomSlider ? Number(bloomSlider.value) / 100 : 0.22;
      applyBloom(current >= 0.9 ? 0.08 : 1.0);
      particleScene.pulse(1.2);
    });
  }

  stageTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const raw = tab.dataset.stage;
      isAutoStage = raw === 'auto';
      stageTabs.forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      particleScene.setStageMode(isAutoStage ? null : Number(raw));
    });
  });

  const studio = new ConversationalStudio({
    onPulse: (s) => particleScene.pulse(s),
    onToast: showToast,
    onBloom: applyBloom
  });

  if (studio.state && studio.state.completed) applyBloom(1.0);
  else if (studio.state && studio.state.stepIndex > 0) applyBloom(Math.min(0.9, 0.22 + studio.state.stepIndex * 0.14));
  else applyBloom(0.22);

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
  if (resetDraftBtn) resetDraftBtn.addEventListener('click', () => studio.reset());

  // Menu Overlay
  const menuBtn = document.getElementById('js-menu-toggle');
  const navOverlay = document.getElementById('js-nav-overlay');
  const setMenuOpen = (open) => {
    document.body.dataset.menuOpened = String(open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
    if (navOverlay) navOverlay.setAttribute('aria-hidden', String(!open));
  };
  if (menuBtn) menuBtn.addEventListener('click', () => setMenuOpen(document.body.dataset.menuOpened !== 'true'));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.dataset.menuOpened === 'true') setMenuOpen(false); });

  // SPA Routing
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
    particleScene.pulse(0.8);
    initRevealObservers();
  };

  document.addEventListener('click', (e) => {
    const routeEl = e.target.closest('[data-route]');
    if (!routeEl) return;
    e.preventDefault();
    const target = routeEl.dataset.route;
    if (window.location.hash !== `#${target}`) window.location.hash = target;
    else navigateTo(target);
  });

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    if (ROUTES.includes(hash)) navigateTo(hash);
  });

  const initialHash = window.location.hash.replace('#', '');
  if (ROUTES.includes(initialHash) && initialHash !== 'home') navigateTo(initialHash);

  const jumpStudioBtn = document.getElementById('js-jump-studio');
  if (jumpStudioBtn) {
    jumpStudioBtn.addEventListener('click', (e) => {
      e.preventDefault();
      scroller.scrollTo(document.getElementById('studio-inline'));
      particleScene.pulse(1.0);
    });
  }

  if (scrollBtn) {
    scrollBtn.addEventListener('click', () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY / Math.max(1, docHeight) > 0.72) scroller.scrollTo(0);
      else window.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' });
    });
  }

  const topBtn = document.getElementById('js-scroll-top');
  if (topBtn) topBtn.addEventListener('click', () => scroller.scrollTo(0));

  // Blueprints & Marquee
  let loadedItems = SEED_BLUEPRINTS;
  let currentFilter = 'all';
  const marqueeEl = document.getElementById('js-marquee-list');
  const gridEl = document.getElementById('js-blueprints-grid');

  const handleRemix = (seed) => {
    studio.remixSeed(seed);
    if (document.body.dataset.view !== 'home') navigateTo('studio');
    else scroller.scrollTo(document.getElementById('studio-inline'));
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

  // Share & Contact Links
  document.querySelectorAll('[data-share]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = encodeURIComponent('Skip boring survey forms — pitch what open-source website, app, or system we should build next:');
      const url = encodeURIComponent(CONFIG.siteUrl);
      if (btn.dataset.share === 'linkedin') window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank', 'noopener,noreferrer');
      else window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank', 'noopener,noreferrer');
    });
  });

  const copyLinkBtn = document.getElementById('js-copy-link');
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(window.location.href); showToast('Studio URL copied for LinkedIn / Social'); }
      catch { showToast(CONFIG.siteUrl); }
    });
  }

  const copyMailBtn = document.getElementById('js-copy-email');
  if (copyMailBtn) {
    copyMailBtn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(CONFIG.contactEmail); showToast(`Copied ${CONFIG.contactEmail}`); }
      catch { showToast(CONFIG.contactEmail); }
    });
  }

  initRevealObservers();
}

document.addEventListener('DOMContentLoaded', bootstrap);
