/**
 * Particle-Disintegration Hover Links (Canvas Micro-Particle Burst)
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 */

export function initParticleDisintegrate() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.getElementById('js-disintegrate-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const particles = [];

  const spawnForElement = (el) => {
    const rect = el.getBoundingClientRect();
    const isDark = document.body.dataset.bg === 'black';
    const count = 24;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: rect.left + Math.random() * rect.width,
        y: rect.top + Math.random() * rect.height,
        vx: (Math.random() - 0.5) * 2.2,
        vy: -0.6 - Math.random() * 1.6,
        size: 1.5 + Math.random() * 2,
        life: 1.0,
        color: i % 3 === 0 ? '#dc5648' : (isDark ? '#dbd6d0' : '#1e1f1f')
      });
    }
  };

  document.addEventListener('pointerenter', (e) => {
    const target = e.target.closest('.js-disintegrate');
    if (target) spawnForElement(target);
  }, true);

  const tick = () => {
    requestAnimationFrame(tick);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.028;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  };
  tick();
}
