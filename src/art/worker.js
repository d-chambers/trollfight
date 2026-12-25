// Draws full-screen pictures away from the game, so that a new scene does not make it stutter.
import { renderBackground } from './library.js';

self.addEventListener('message', ({ data: id }) => {
  const { w, h, density, px } = renderBackground(id).bmp;
  self.postMessage({ id, bmp: { w, h, density, px } }, [px.buffer]);
});
