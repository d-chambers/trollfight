// Paints large pictures away from the game, so that a new scene does not make it stutter.
import { renderBackground, renderCard, renderField, renderLand, landOf } from './library.js';

self.addEventListener('message', ({ data: { key, part, job } }) => {
  if (!job) return practise();
  const { bmp: { w, h, density, px }, ...rest } = job.field ? renderField(...job.field) : job.land ? renderLand(landOf(job.land), job.rows) : job.card ? renderCard(job.card) : renderBackground(job.background);
  self.postMessage({ key, part, made: { ...rest, bmp: { w, h, density, px } } }, [px.buffer]);
});

/** Paints a small land of everything and throws it away: the browser compiles the painter for speed, so the first stage comes sooner. */
function practise() {
  const ids = ['plain', 'forest', 'cliff', 'deep', 'swamp', 'hill', 'snow', 'volcano', 'shallows', 'desert'], idAt = (x, y) => (x < 0 || y < 0 || x > 23 || y > 17 ? undefined : ids[((x >> 2) + (y >> 2) * 3) % ids.length]);
  renderLand({ width: 24, height: 18, idAt, road: (x, y) => y === 9 });
}
