# Art

Everything is generated in code by `src/art/` and reached through `src/art/index.js`. `tools/art/` holds the contact sheet.

## Look

A 16-bit console strategy game: 640x360, small sprites with dark outlines, muted earth against bone white. Trolls are people first: every head has a big nose, tusks, long ears and heavy hands.

| | Hearthfolk | Parade |
| --- | --- | --- |
| Posture | Hunched, leaning in, wide stance | Upright, vertical, feet together |
| Shape | Lumpy, uneven, oversized props | Narrow, symmetrical, matching cloth |
| Surface | Patches, moss, mushrooms, cookware | Shroud, bone, gilt, no patches |
| Mark | None; no two hats match | A lit candle on every figure |
| Colour | Warm, saturated mid-tones | Bone, ash and candle gold |

The first four rows hold in greyscale. Never tell the sides apart by colour alone.

## Rules

- **Palette:** `src/art/palette.js` is the master. Each ramp has six steps: 0 line, 1 deep shade, 2 shade, 3 base, 4 light, 5 highlight. Shadows lean violet, lights lean yellow. Never draw a colour that is not in a ramp, except tile grounds and skies.
- **Light:** upper left, slightly in front, always. A sprite facing left is relit, not flipped.
- **Outline:** one pixel of ink around the figure; on lit upper edges it takes the ramp's step 0. Parts overlap with their own step 0 line and a one-step contact shadow. Glows have no outline.
- **Size:** small units about 32x40, large about 64x56, the White King about 80 tall. Trolls are about three heads high. Frames are larger than the figure so weapons fit; always place by `ax`, `ay`.
- **Texture:** flat bands. Dither only for ghosts, glows and skies.

## Images

| Call | Ids | Size |
| --- | --- | --- |
| `getSprite` | class ids; `fx_<element>`, `fx_heal`, `fx_buff`, `fx_status`, `fx_raise` | battle 108x94 small, 156x142 large; `size: 'map'` 52x46; effects 72x72 |
| `getTile` | terrain ids, `ice`, overlays `road` and `bridge` | 16x16 |
| `getIcon` | items, elements, stats, statuses, interface names; cards; sites | 16x16; cards 48x80; sites 38x34 |
| `getPortrait` | characters and classes; moods `neutral`, `alarmed`, `grim`, `pale` | 64x64 |
| `getBackground` | storyboard ids, `title`, `battle_*` | 640x360 |

Animations: idle 4 frames, walk 4, attack 6 (contact on 2), cast 5 (release on 3), hurt 2, dead 3 (the last holds). Effects have 8 frames in half a second and are placed by the middle of the target.

**Tiles.** Themes `marsh`, `hills`, `snow`, `court`. Tiles are opaque except the overlays. Spread `tileEdges(id, near)` into the options for ground tiles: water, shallows, marsh and ice then share one bank. The overlays' `mask` counts neighbouring road or bridge as the same. Pass a `variant` from 0 to 15 and, for water and marsh, a `frame` from 0 to 3.

**Sites.** `site_<base|town|temple|hidden>`, then optionally `_player`, `_enemy` or `_neutral`, then optionally `_night` for lit windows.

**Time of day.** Fill the map with `skyTint(hour)` using the `multiply` blend, then draw night sites and tokens over it.

**Interface icons.** `gold upkeep reputation alignment charisma luck exp level time day night`, `hp str vit int men agi dex`, `melee ranged magic heal status buff raise`, `best strong weak leader`, `weapon armor shield accessory`, `foot heavy forest water snow mountain air`, `shop army camp cards save options help lock check warning delete pause play fast faster retreat move deploy recall music sound crown skull soup penny mushroom`, `cursor` (hotspot top left) and `cursor_target` (hotspot centre).

## Interface frame

Ink panels, a one-pixel brass edge, bright brass corners. The title strip is one step lighter than the panel. Buttons are leather with a light top edge that moves to the bottom when pressed. `src/ui/theme.js` holds the colours, all taken from the ramps. Text is linen on ink; `small` is for labels only.

## Checking

`node tools/art/units.mjs all 4 line` writes a quick sheet without a browser. `tools/limited.sh node tools/art/shots.mjs name='view=units&zoom=2'` goes through the public interface. Both write to `.scratch/art/`. Look at 1x and 4x, and at `sil` for silhouettes, before calling a sprite finished.
