/**
 * Custom Canvas Ribbon & Magnetic Bevel Ring Cursor
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 */

export function initCustomCursor() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const ringEl = document.getElementById('js-cursor');
  const labelEl = document.getElementById('js-cursor-label');
  const ribbonCanvas = document.getElementById('js-cursor-ribbon');

  let tx = -100;
  let ty = -100;
  let cx = -100;
  let cy = -100;

  const trail = Array.from({ length: 14 }, () => ({ x: -100, y: -100 }));
  let ctx = null;
  if (ribbonCanvas) {
    ctx = ribbonCanvas.getContext('2d');
    const resize = () => {
      ribbonCanvas.width = window.innerWidth;
      ribbonCanvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
  }

  window.addEventListener('pointermove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    if (ringEl) {
      const target = e.target.closest('[data-cursor]');
      if (target) {
        ringEl.classList.add('is-active');
        if (labelEl) labelEl.textContent = target.dataset.cursor || '';
      } else {
        ringEl.classList.remove('is-active');
        if (labelEl) labelEl.textContent = '';
      }
    }
  }, { passive: true });

  const tick = () => {
    requestAnimationFrame(tick);
    cx += (tx - cx) * 0.22;
    cy += (ty - cy) * 0.22;

    if (ringEl) {
      ringEl.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    }

    if (ctx && ribbonCanvas) {
      ctx.clearRect(0, 0, ribbonCanvas.width, ribbonCanvas.height);
      trail.pop();
      trail.unshift({ x: cx, y: cy });

      const isDark = document.body.dataset.bg === 'black';
      ctx.beginPath();
      trail.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.strokeStyle = isDark ? 'rgba(220, 86, 72, 0.45)' : 'rgba(30, 31, 31, 0.22)';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  };
  tick();
}
