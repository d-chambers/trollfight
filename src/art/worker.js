// Paints large pictures away from the game, so that a new scene does not make it stutter.
import { renderBackground, renderField, renderLand, landOf } from './library.js';

self.addEventListener('message', ({ data: { key, job } }) => {
  const { bmp: { w, h, density, px }, ...rest } = job.field ? renderField(...job.field) : job.land ? renderLand(landOf(job.land)) : renderBackground(job.background);
  self.postMessage({ key, made: { ...rest, bmp: { w, h, density, px } } }, [px.buffer]);
});
