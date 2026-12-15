/**
 * Smooth Inertia Scroller (Lenis-style lerp + scroll velocity emitter)
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 */

export class SmoothScrollController {
  constructor({ onUpdate } = {}) {
    this.onUpdate = onUpdate || (() => {});
    this.currentY = window.scrollY || 0;
    this.targetY = window.scrollY || 0;
    this.velocity = 0;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.rafId = null;

    window.addEventListener('scroll', () => {
      this.targetY = window.scrollY || 0;
    }, { passive: true });

    this._tick();
  }

  _tick() {
    this.rafId = requestAnimationFrame(() => this._tick());

    const prev = this.currentY;
    if (this.reducedMotion) {
      this.currentY = this.targetY;
    } else {
      this.currentY += (this.targetY - this.currentY) * 0.12;
    }

    const delta = this.currentY - prev;
    this.velocity = this.velocity * 0.85 + delta * 0.15;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, this.currentY / maxScroll));

    this.onUpdate({
      y: this.currentY,
      progress,
      velocity: this.velocity
    });
  }

  scrollTo(target, offset = 0) {
    let top = 0;
    if (typeof target === 'number') {
      top = target;
    } else if (target && typeof target.getBoundingClientRect === 'function') {
      top = target.getBoundingClientRect().top + window.scrollY + offset;
    }
    window.scrollTo({ top: Math.max(0, top), behavior: this.reducedMotion ? 'auto' : 'smooth' });
  }
}
