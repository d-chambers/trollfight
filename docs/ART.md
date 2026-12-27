# Art

The Raven Empress is an original game, and so is all of its art: its own cast, places, emblem, cards and lettering, drawn for it in code. Nothing is traced, sampled or copied from another game, and new work must keep to that. `docs/REFERENCE_LOOK.md` lists what not to resemble.

Everything is made by `src/art/` and reached through `src/art/index.js`. No image files are loaded.

## Look

- 640x360 logical pixels, two image pixels to each (`DETAIL`). Dark ink outline, six colour steps per material, light from the upper left, shadow to the lower right.
- People are four heads tall, seen from a little above, front or back. They are modelled once as simple solids and turned, so front and back always agree.
- Ours: blue, cream and gold, forked square banner, round marker base. Theirs: crimson, slate and steel, long pennant, pointed base. Shape tells the sides apart as well as colour.
- The badge is a crowned raven. Ravens, mist and moonlight run through the cards and the title.

## Interface

All positions and sizes are logical pixels. A **frame** is `{ image, sx, sy, sw, sh, w, h, ax, ay }`; `drawFrame(ctx, frame, x, y, { flip, alpha, scale })` from `src/core/draw.js` puts its anchor at `x, y`. Everything is cached. An unknown id gives a magenta square and one console warning.

| Call | Gives | Size | Anchor |
| --- | --- | --- | --- |
| `initArt()` | promise; starts the painter | | |
| `prepare({ maps, fields, backgrounds })` | promise; paints large pictures in a worker | | |
| `getLand(map)` | the painted ground, for `drawLand` | 48 image px a tile | |
| `getStandingPlan(map)` | `[{ id, x, y }]` in map pixels, back to front | | |
| `getStanding(id, { side, scale, lit })` | a picture standing on the map | varies | its foot |
| `getMarker(id, { side, role, facing, frame })` | a squad on the map; `frame` 0 to 3 | 60x62 | 28, 50 |
| `getField(terrain, time)` | a battle ground; `day`, `dusk`, `night` | 640x360 | 0, 0 |
| `timeOf(hour)` | the `time` for an hour | | |
| `fieldSpot(side, row, col, large)` | `{ x, y }` where a unit stands | | |
| `getSprite(id, { side, anim, frame, facing })` | a fighter | trimmed | between the feet |
| `getSprite('fx_…', { frame })` | an effect, frames 0 to 7 | 72x80 | middle of the target |
| `getAnim(id, anim)` | `{ frames, fps, loop }` | | |
| `lookOf(unit)` | the sprite and portrait id of a unit | | |
| `getPortrait(id, { side, mood })` | a face | 64x64 | 0, 0 |
| `getCard(id)` | a card painting; `card_back` | 48x80 | 0, 0 |
| `getIcon(id, { side, kind })` | an icon | 16x16 | 0, 0 |
| `getBackground(id)` | `title`, `title_empty`, `camp`, or `forest_night` | 640x360 | 0, 0 |
| `getLogo()` | the lettering | 380x154 | 190, 0 |
| `lightAt(hour)` | a colour to multiply over the map | | |
| `drawText`, `measureText` | text; fonts as in `src/art/font.js` | | |

`side` is `player`, `enemy` or `neutral`. `facing` is `front` or `back`: enemies are shown from the front, ours from behind. `frame` counts from 0; `anim` is `idle`, `walk`, `attack`, `cast`, `hurt` or `dead`. The blow of `attack` and the release of `cast` come 0.3 s in. `mood` is `neutral`, `grim`, `alarmed`, `pale` or `glad`; closed helmets and beasts have one face.

### The map

A map for the art is `{ id, width, height, idAt(x, y), road?(x, y), busy?(x, y), seed? }` in tiles of `TILE` = 16 map pixels. `idAt` returns a terrain id, or undefined outside. `busy` is true where nothing may grow: roads and sites. `id` is the cache key, so give a changed map (a fallen wall) a new `id`.

```js
await prepare({ maps: [map] });
const cam = clampCamera(makeCamera({ x: 340, y: 300, zoom: 1.6 }), map.width * TILE, map.height * TILE);
ctx.save(); drawLand(ctx, getLand(map), cam); ctx.restore();
const things = [...getStandingPlan(map), ...sites].sort((a, b) => a.y - b.y); // sites: { id: 'town', side, x, y } in map pixels
for (const t of things) {
  const p = project(cam, t.x, t.y); // { x, y, scale } on the screen
  drawFrame(ctx, getStanding(t.id, { side: t.side, scale: p.scale }), p.x, p.y);
}
ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = lightAt(hour); ctx.fillRect(0, 0, 640, 360);
ctx.globalCompositeOperation = 'source-over'; // then, at night, the same sites again with lit: true, and the markers
```

- `makeCamera({ x, y, zoom, tilt, w, h })`: `x, y` is the map pixel at the middle of the view; `tilt` 0 is flat, 1 fully tilted. A camera is plain data and may be animated.
- `project(cam, mapX, mapY, height = 0)` gives `{ x, y, scale }`; `unproject(cam, screenX, screenY)` gives the map pixel under the mouse. They are exact inverses at height 0.
- `drawLand` sets its own transform, so wrap it in `save` and `restore`.
- Site pictures: `town city temple hidden keep camp walltower wally wallx gate ruin chest`, and the names `base castle village treasure`.

### A battle

```js
const spot = fieldSpot('enemy', row, col, isLarge(id)); // row 0 is the front; col 0 to 2, left to right as that side sees it
blit(ctx, getField(terrain, timeOf(hour)), 0, 0);
drawFrame(ctx, getSprite(id, { side: 'enemy', facing: 'front', anim, frame }), spot.x, spot.y); // back to front by y
```

A large unit takes `col` and `col + 1`. The lower left and upper right corners are kept clear for readouts. Put an effect about 28 above the feet of a person and 45 above those of a large creature.

### Icons

Every item has a drawing under its own id. Pass `kind` for new items: an unknown id falls back to its kind, then to a word in its name (`some_blade` shows a sword). Besides items: elements (`physical fire ice lightning dark holy`), statistics (`hp str agi int cha ali luk`), statuses (`stun sleep charm petrify kissed`), tactics (`best strong weak leader`), ways of moving, and interface names listed by `catalogue().icons` in `library.js`. `getIcon` returns the painting for card ids; `strength`, `priestess` and `devil` are cards there. Use `getCard` in new code.

### Kept for the old screens

`getTile`, `getScenery`, `tileEdges`, `skyTint` and `prepareBackgrounds` still exist so that the old map screen loads. They draw plain squares. Remove them with that screen. `palette` is still read as `side` (`parade` is `enemy`).

## Files

`solid.js` is the modeller; `rig.js` poses people; `wardrobe.js` dresses them; `people.js` and `beasts.js` hold the cast; `figures.js` puts them together. `face.js` carves faces for `portraits.js`. `land.js`, `standing.js` and `markers.js` make the map, `fields.js` the battle grounds, `cards.js`, `icons.js`, `effects.js` and `title.js` the rest. `library.js` returns plain pixels and needs no canvas; the worker, tools and tests use it.

## Looking at it

Sheets go to `.scratch/art/`: `node tools/art/figs.mjs out knight,dragon 2 anims`, `faces.mjs`, `cards.mjs`, `icons.mjs icons|effects`, `mapscene.mjs`, `battlescene.mjs`, `logo.mjs` (also writes `docs/logo.png`). `tools/limited.sh node tools/art/browser.mjs` draws a map, a battle and portraits through the real interface and times a frame.
