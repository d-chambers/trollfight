# Art

Trollfight is an original game, and so is all of its art: its own cast, places, emblem, cards and lettering, drawn for it in code. Nothing is traced, sampled or copied from another game, and new work must keep to that. `docs/REFERENCE_LOOK.md` lists what not to resemble.

Everything is made by `src/art/` and reached through `src/art/index.js`. No image files are loaded.

## Look

- 640x360 logical pixels, two image pixels to each (`DETAIL`). Dark ink outline, six colour steps per material, light from the upper left, shadow to the lower right.
- People are four heads tall, seen from a little above, front or back. They are modelled once as simple solids and turned, so front and back always agree.
- Ours: blue, cream and gold, forked square banner, round marker base. Theirs: crimson, slate and steel, long pennant, pointed base. Shape tells the sides apart as well as colour.
- The land is darker, browner and quieter than what walks on it. It has ramps of its own (`L` in `palette.js`, eight steps each), one light from the upper left, and no outlines.
- The badge is a crowned raven. Ravens, mist and moonlight run through the cards and the title.

## Interface

All positions and sizes are logical pixels. A **frame** is `{ image, sx, sy, sw, sh, w, h, ax, ay }`; `drawFrame(ctx, frame, x, y, { flip, alpha, scale })` from `src/core/draw.js` puts its anchor at `x, y`. Everything is cached. An unknown id gives a magenta square, or the nearest thing there is, and one console warning.

| Call | Gives | Size | Anchor |
| --- | --- | --- | --- |
| `initArt()` | promise; starts the painter | | |
| `prepare({ maps, fields, backgrounds })` | promise; paints large pictures in a worker | | |
| `getLand(map)` | the painted ground, for `drawLand` | 48 image px a tile | |
| `getStandingPlan(map)` | the walls of a map and the firs of its snows, `[{ id, x, y }]` in map pixels, back to front; other woods and all heights are part of the painted ground | | |
| `getStanding(id, { side, scale, lit })` | a picture standing on the map | varies | its foot |
| `getMarker(id, { side, role, facing, frame })` | a squad on the map; `frame` 0 to 3 | 60x62 | 28, 50 |
| `getField(terrain, time)` | a battle ground; `day`, `dusk`, `night`. Besides the terrains: `hall`, `sanctum` (a temple floor), `court` and `pit` (the last battle; the same at every hour) | 640x360 | 0, 0 |
| `timeOf(hour)` | the `time` for an hour | | |
| `fieldSpot(side, row, col, large)` | `{ x, y }` where a unit stands | | |
| `getSprite(id, { side, anim, frame, facing, time })` | a fighter; with `time` `dusk` or `night`, in a third of that light | trimmed | between the feet |
| `headOf(id)` | `{ x, y }` of its head from its feet, seen from the front | | |
| `getSprite('fx_…', { frame })` | an effect, frames 0 to 7 | 72x80 | middle of the target |
| `getAnim(id, anim)` | `{ frames, fps, loop }` | | |
| `lookOf(unit)` | the sprite and portrait id of a unit: the character's own, else the class | | |
| `getPortrait(id, { side, mood })` | a face | 64x64 | 0, 0 |
| `getCard(id)` | a card painting; `card_back` | 48x80 | 0, 0 |
| `getIcon(id, { side, kind })` | an icon | 16x16 | 0, 0 |
| `getBackground(id)` | `title`, `title_empty`, `camp`, `chart`, `sky_blue`, `sky_sunset`, `sky_blood`, `throne_room`, `temple_inside`, `harbour`, `road`, or a ground with an optional time, as `forest_night` | 640x360 | 0, 0 |
| `CHART_SPOTS[mapId]`, `chartPlace(id)` | where a stage lies on the chart: `{ x, y }`, `[x, y]` | | |
| `drawBirds(ctx, seconds)` | draws ravens slowly crossing an open sky, for the endings | | |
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
- Site pictures: `town village borough hilltown harbour city city1 city2 city3 temple hidden keep camp stones tower ruin gate chest tent`, `walltower wally wallx`, and the names `base castle treasure`. `townOf(site, idAt)` in `standing.js` picks the picture of a town, always the same for one place: one of four cities if it is walled, a harbour by the sea, a hill town in the hills, else by its id. A map may give `sites`, `[{ x, y, type, walled }]`: the land is then firm under their whole foot.
- `prepare` shares a map out among up to four workers, each painting a band of rows (`renderLand(map, [from, to])`); the bands join to the same picture as one painted whole. The workers practise on a small land while the title is shown, because a browser runs new code slowly at first.
- The picture of the land thins out into mist at the edge of the map. Its frame has `glows`, `[x, y, radius]` in map pixels: fires to light at night.

### A battle

```js
const spot = fieldSpot('enemy', row, col, isLarge(id)); // row 0 is the front; col 0 to 2, left to right as that side sees it
blit(ctx, getField(terrain, timeOf(hour)), 0, 0);
drawFrame(ctx, getSprite(id, { side: 'enemy', facing: 'front', anim, frame }), spot.x, spot.y); // back to front by y
```

A large unit takes `col` and `col + 1`. The lower left and upper right corners are kept clear for readouts. Put an effect about 28 above the feet of a person and 45 above those of a large creature.

### Icons

Every item has a drawing under its own id. Pass `kind` for new items: an unknown id falls back to its kind, then to a word in its name (`some_blade` shows a sword). Besides items: elements (`physical fire ice lightning dark holy`), statistics (`hp str agi int cha ali luk`), statuses (`stun sleep charm petrify kissed`), tactics (`best strong weak leader`), ways of moving, and interface names listed by `catalogue().icons` in `library.js`. `getIcon` returns the painting for card ids; `strength`, `priestess` and `devil` are cards there. Use `getCard` in new code.

## Adding things

Content is data in `src/data/`, and its shapes are in `src/core/types.js`. A picture belongs to an id: use the same id in the data and in the art. Copy the entry that is most like the new one and change it. `npm run -s export:art -- .scratch/export figures,portraits my_id` writes a new figure and face as PNG files; the tools at the end of this page draw larger sheets.

| New | Data | Picture | Also |
| --- | --- | --- | --- |
| Class | `classes.js`; name it in the `hires` or `from` of others, or nobody meets it | `PEOPLE` in `people.js`, `RANKS` in `face/ranks.js` | a woman's version is `<id>_f` in both |
| Named character | `characters.js`: `class`, `level`, `stats`; without `class` they only talk | `PEOPLE`, and `STORY` in `face/cast.js`, under the character's id; `role: 'boss'` in the figure of a commander | in talk they wear enemy colours until they join; `side: 'player'` or `'neutral'` changes that |
| Beast | `classes.js`, with `size: 'L'` if it is large | `BEASTS` in `beasts.js`; a variant is one line, such as `hound({ ramp, belly, mane, breath, room })` | its portrait is a close-up of the figure: `room` is the colour behind it and must be given, `close` is `[scale, x, y]`. If its head is not where that of its `kin` is, small cells need a line in `HEADS` in `library.js` |
| Item | `items.js` | the group in `icons.js` that fits, such as `WEAPONS`; shapes are in `shapes.js` | an item that changes a class is named in that class's `needs.item` |
| Terrain | `terrain.js`, with a `char` no other terrain has | one record in `TERRAINS` in `terrains.js`, with `map` and `field`, which are described at the top of that file | `snowy: true` in `terrain.js` turns roads on it snowy |
| Thing on the map | a site's `look: 'ruin'` shows any name of `STANDING_IDS` instead of the picture for its type | `PICTURES` in `standing.js`: `[width, height, draw]` | |
| Action or effect | `actions.js`: `fx`, `sfx`, `anim` | `effects.js` for a new `fx_…` | |
| Tune, sound | `music` of a map or scene, `sfx` of an action | | "Adding a tune" in `docs/AUDIO.md` |
| Stage | see below | | |

Colours are the ramps in `palette.js`; `team`, `team2` and `trim` change with the side, and every figure needs some `team`.

### A stage

1. Copy `src/data/maps/stage01.js` to a new file, change `id`, and add it to `src/data/maps/index.js`.
2. Draw `terrain` with the letters from `terrain.js`, and `overlay` with `#` for roads; both are `height` rows of `width` letters. It needs one base for each side, one enemy with `boss: true`, and every place must be reachable on foot.
3. Write its scenes in a file of its own in `src/data/story/`, add it to `index.js` there, and name them in `intro`, `outro` and `camp`; leave a field out if there is no scene. `background` is `title`, `title_empty`, `camp`, or a terrain with an optional time: `forest_night`. `mood` is `neutral`, `grim`, `alarmed`, `pale` or `glad`.
4. Add its id to `unlocks` of the stage before it, and its place to `CHART_SPOTS` in `src/art/chart.js`, 34 or more from every other. Without a place it gets a spare one.

### Checking

Run these after every addition. They fail with the id of whatever was forgotten:

```sh
node --test test/content/*.test.js test/audio/*.test.js   # references, maps, tunes
tools/limited.sh node --test test/art/*.test.js           # every id has a figure, face, icon, ground and background of its own
```

In the running game a missing picture does not stop anything: something else is shown and the console says once `art: unknown figure "…"`.

## Using the pictures elsewhere

`npm run export:art -- <folder>` writes sprite sheets as PNG files and one `art.json` with rectangles, anchors and animation timing; add kinds and ids to write fewer: `npm run export:art -- out figures,portraits knight,dragon`. The format is described at the top of `tools/art/export.mjs`. The code itself is just as free: `src/art/` needs only `src/core/draw.js`, and `src/audio/` needs nothing else.

## Files

`solid.js` is the modeller; `rig.js` poses people; `wardrobe.js` dresses them; `people.js` and `beasts.js` hold the cast; `figures.js` puts them together. `face/` models the portraits: `cast.js` the people of the story, `ranks.js` the classes and beasts, `head.js`, `hair.js`, `wear.js` and `pieces.js` what they are made of, `relief.js` and `paint.js` how it is lit and painted; `portraits.js` hands them out and paints the close-ups. `terrains.js` says how each ground looks; `land.js`, `standing.js` and `markers.js` make the map, `growth.js` the trees and rocks that stand as pictures, `strew.js` the small trees and stones stamped into the land, `fields.js` the battle grounds, `chart.js` the chart, `views.js` the pictures behind scenes and endings, `cards.js`, `icons.js`, `effects.js` and `title.js` the rest. `library.js` returns plain pixels and needs no canvas; the worker, tools and tests use it.

## Looking at it

Sheets go to `.scratch/art/`: `node tools/art/figs.mjs out knight,dragon 2 anims`, `faces.mjs`, `cards.mjs`, `icons.mjs icons|effects`, `mapscene.mjs out stage04 12,18,23 0,1.6` (any stage, by hours and zooms; `sample` and `grounds` are made-up lands), `battlescene.mjs`, `logo.mjs` (also writes `docs/logo.png`). `tools/limited.sh node tools/art/browser.mjs` draws a map, a battle and portraits through the real interface and times a frame.
