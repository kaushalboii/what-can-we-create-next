/**
 * Kinetic Word-Split (.split), Character-Blur (.blur-anim) & Reveal Observers
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 */

export function prepareTextAnimations() {
  // Word-level split for .split elements
  document.querySelectorAll('.split:not([data-split-ready])').forEach((el) => {
    const text = el.textContent.trim();
    el.dataset.splitReady = 'true';
    el.replaceChildren();
    text.split(/\s+/).forEach((word, idx, arr) => {
      const mask = document.createElement('span');
      mask.className = 'split-mask';
      const inner = document.createElement('span');
      inner.className = 'split-word';
      inner.style.transitionDelay = `${Math.min(idx * 45, 420)}ms`;
      inner.textContent = word + (idx < arr.length - 1 ? '\u00A0' : '');
      mask.appendChild(inner);
      el.appendChild(mask);
    });
  });

  // Character-blur split for .blur-anim elements
  document.querySelectorAll('.blur-anim:not([data-blur-ready])').forEach((el) => {
    const text = el.textContent;
    el.dataset.blurReady = 'true';
    el.replaceChildren();
    Array.from(text).forEach((ch, idx) => {
      const span = document.createElement('span');
      span.className = 'blur-char';
      span.style.transitionDelay = `${Math.min(idx * 18, 480)}ms`;
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      el.appendChild(span);
    });
  });
}

export function initRevealObservers() {
  prepareTextAnimations();

  const targets = document.querySelectorAll('.js-iv, .split, .blur-anim');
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
  }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });

  targets.forEach((el) => observer.observe(el));
}
