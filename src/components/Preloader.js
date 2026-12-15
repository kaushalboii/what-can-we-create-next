/**
 * Preloader: 20-Slot Orbital Dot Spinner over Procedural Starfield
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 */

export function runOrbitalPreloader({ onComplete } = {}) {
  const root = document.getElementById('js-preloader');
  const starCanvas = document.getElementById('js-preloader-stars');
  const dotsWrap = document.getElementById('js-orbital-dots');
  const counterEl = document.getElementById('js-preloader-pct');

  if (!root || !dotsWrap) {
    document.documentElement.classList.remove('is-loading-a');
    if (onComplete) onComplete();
    return;
  }

  // Build 20 orbital dot slots
  const totalSlots = 20;
  const slots = [];
  dotsWrap.replaceChildren();
  for (let i = 0; i < totalSlots; i++) {
    const dot = document.createElement('span');
    dot.className = 'orbital-dot';
    const angle = (i / totalSlots) * Math.PI * 2 - Math.PI / 2;
    const r = 42;
    dot.style.left = `${50 + Math.cos(angle) * r}%`;
    dot.style.top = `${50 + Math.sin(angle) * r}%`;
    dotsWrap.appendChild(dot);
    slots.push(dot);
  }

  // Procedural starfield on canvas
  let rafId = null;
  if (starCanvas) {
    const ctx = starCanvas.getContext('2d');
    const resize = () => {
      starCanvas.width = window.innerWidth;
      starCanvas.height = window.innerHeight;
    };
    resize();
    const stars = Array.from({ length: 140 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 0.6 + Math.random() * 1.4,
      a: 0.2 + Math.random() * 0.7,
      tw: 0.015 + Math.random() * 0.03
    }));

    const drawStars = () => {
      rafId = requestAnimationFrame(drawStars);
      if (!ctx) return;
      ctx.clearRect(0, 0, starCanvas.width, starCanvas.height);
      stars.forEach((s) => {
        s.a += s.tw;
        const alpha = 0.2 + Math.abs(Math.sin(s.a)) * 0.65;
        ctx.fillStyle = `rgba(219, 214, 208, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
    };
    drawStars();
  }

  let step = 0;
  const interval = window.setInterval(() => {
    if (step < totalSlots) {
      slots[step].classList.add('is-lit');
      step += 1;
      if (counterEl) {
        counterEl.textContent = `${Math.round((step / totalSlots) * 100)}%`;
      }
    } else {
      window.clearInterval(interval);
      window.setTimeout(() => {
        if (rafId) cancelAnimationFrame(rafId);
        document.documentElement.classList.remove('is-loading-a');
        root.setAttribute('aria-hidden', 'true');
        if (onComplete) onComplete();
      }, 220);
    }
  }, 42);
}
