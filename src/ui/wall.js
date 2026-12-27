// The rough stone behind the full-page windows, painted once.
import { DETAIL } from '../core/draw.js';

let wall = null;
function build() {
  const canvas = document.createElement('canvas');
  canvas.width = 640 * DETAIL;
  canvas.height = 360 * DETAIL;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.scale(DETAIL, DETAIL);
  ctx.fillStyle = '#23202c';
  ctx.fillRect(0, 0, 640, 360);
  let n = 12345;
  const dice = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let row = 0, y = 0; y < 360; row++) {
    const h = 24 + Math.floor(dice() * 8);
    for (let x = -dice() * 40; x < 640;) {
      const w = 38 + dice() * 44;
      const tone = 84 + dice() * 30;
      ctx.fillStyle = `rgb(${tone + 6},${tone + 2},${tone + 12})`;
      ctx.beginPath();
      ctx.roundRect(x + 1, y + 1, w - 2, h - 2, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x + 4, y + 1.5, w - 8, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(x + 4, y + h - 3, w - 8, 1.5);
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = dice() < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.12)';
        ctx.fillRect(x + 3 + dice() * (w - 8), y + 3 + dice() * (h - 7), 1 + dice() * 5, 1 + dice() * 2);
      }
      x += w;
    }
    y += h;
  }
  const shade = ctx.createLinearGradient(0, 0, 0, 360);
  shade.addColorStop(0, 'rgba(10,10,24,0.35)');
  shade.addColorStop(1, 'rgba(4,4,14,0.86)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 640, 360);
  return canvas;
}
export function drawWall(ctx) {
  wall ??= build();
  ctx.drawImage(wall, 0, 0, 640, 360);
}
