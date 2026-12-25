// node tools/art/crop.mjs background x y w h zoom out: part of a picture, enlarged.
import { savePng, zoom } from './png.js';
import { renderBackground } from '../../src/art/backgrounds.js';
const [id, x, y, w, h, k = 3, out = 'crop'] = process.argv.slice(2);
savePng(`.scratch/art/${out}.png`, zoom(renderBackground(id).bmp.crop(+x, +y, +w, +h), +k));
