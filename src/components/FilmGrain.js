/**
 * Procedural Animated Film-Grain Overlay (Zero External Texture Files)
 * Copyright (c) 2026 M Kaushal Maran & Contributors — MIT License
 */

export function initFilmGrain() {
  const canvas = document.getElementById('js-film-grain');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const size = 128;
  canvas.width = size;
  canvas.height = size;
  const imgData = ctx.createImageData(size, size);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderFrame = () => {
    const buf = imgData.data;
    for (let i = 0; i < buf.length; i += 4) {
      const v = Math.random() * 255;
      buf[i] = v;
      buf[i + 1] = v;
      buf[i + 2] = v;
      buf[i + 3] = 15;
    }
    ctx.putImageData(imgData, 0, 0);
  };

  renderFrame();
  if (!reduced) {
    window.setInterval(renderFrame, 95);
  }
}
