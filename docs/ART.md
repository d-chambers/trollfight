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

## Who wears what

One idea each, taken from their trade and story, that nobody else has and that still reads as a silhouette at game size. A promotion is the same troll with the same idea grown: the scout's ears, the cook's pot, the bridge.

| Class | The idea | Grows into |
| --- | --- | --- |
| `bridgehand` | Two spare planks on the shoulder, longer than they are | the bridge becomes the gate |
| `tollwarden` | A toll booth that walks: shingled roof, gate for a shield, striped pole that drops when they strike | |
| `ragemaw` | A jaw like a drawer left open, and the signpost they got lost at | |
| `stonefist` | One hand never stopped growing | |
| `slinger` | Ears as long as an arm; a net of river stones | the ears, bandaged or nested in |
| `stiltwader` | The same ears, higher up: striped measuring stilts, and a heron that took the hat for a post | |
| `duskblade` | The same ears bandaged down so they make no noise | |
| `thornbow` | Stands so still that a bird has nested on them | |
| `hedgewitch` | Wears a hedge clipped into a hen, and carries the shears | |
| `mudcaller` | A mudbank with reeds and a resident frog | wind instead of mud |
| `stormcaller` | An umbrella blown inside out; hair and beard in a wind nobody else feels | |
| `souptender` | Soup for forty on the back, a ladle as tall as the cook | the pot becomes a stove |
| `hearthmother` | Stove and chimney on the back, fire in the ladle | |
| `beastkeeper` | This year's mossback calf, carried | |
| `gravedancer` | Their own headstone, with the date left off | |
| `banneret` | A quilt everybody gave a square for; the best saucepan as a helm | |
| `dollwright` | A rack of spare clay limbs | |
| `hearthlord` | Sou'wester, and the lamp off Mudwick Span on its bracket | |
| `mossback`, `barrow_giant` | A garden on a shell; a hillside that sat up | |
| `cragling` | It was a cottage: front door ajar in its chest, chimney on its shoulder | |
| `bridgewyrm` | Surfaced under a bridge and kept it, toll house and all | |
| `gloomgriff` | A laundry basket with two passengers | |

The Parade are kept a little too neat. What was somebody's is still there, pressed and labelled.

| Class | The idea |
| --- | --- |
| `paleling` | Wrapped like a present: ironed sheet, bow, label on the wrist |
| `pale_guard` | Guards the front door they were carried out of; its old paint is the only colour allowed. Helm: a candle snuffer |
| `candlebearer` | Wears somebody's chandelier; the wax has made a cape |
| `drummer` | A metronome for a hat, so that somebody keeps the drummer in time |
| `mourner` | Every handkerchief she was ever lent, knotted corner to corner |
| `pale_bell` | A whitewashed church bell with feet, and somebody looking out of the crack |
| `bonewagon` | Its own dead for a team |
| `paradesman` | A good coat on a pole, for whoever comes along next |
| `parade_marshal` | A collar starched until it stands up without them |

| Named | The idea |
| --- | --- |
| `leader` | As `hearthlord`; the portrait wears the same hat |
| `grumma` | Wooden spoon through her knot of hair, and the ladle |
| `hodd` | A green roof, and every receipt he ever wrote trailing from the book |
| `nettle`, `rush` | The family ears; hers is torn. He has bandaged hands and drumsticks he no longer uses |
| `pell` | A rack of spoons for a staff, spectacles, the last real hat in Murrow |
| `tansy`, `isk`, `mump` | Reed hat and calf; stovepipe hat and a brushed coat; moustache and the doll that is not for sale |
| `ottoline` | The war-banner as a shawl, one sleeve empty |
| `olm` | A nightcap made from a sail, with his tree through it |
| `marrable` | A slate as big as a door, today's sum on it, and the handbell |
| `harrow` | A haystack with a man in it |
| `linnet` | A red coat gone pink and too big, a long braid, holes where the medals were |
| `prim` | Carries the hour on their back: an hourglass as tall as they are |
| `patience` | A village's whole bridge on her back, lamp lit and washing out; a duck's nest, a knitted scarf, sorry to have kept you |
| `plumb` | A builder with a spirit level where others carry a sword, and a plumb line on his belt |
| `sib`, `mags` | Her boat as a hat and an oar for a staff; a magpie hood and a sack of keepsakes, clock and all |
| `lull`, `verity`, `orla` | Some of the chain, and a boathook; a head full of quills and one as long as she is; a stone she would rather you did not read |

`people.js` dresses named people. They take their head from the portrait in `portraits.js`, so change it there and both follow. `lookOf(unit)` gives the picture id for a unit: the person while they keep their trade, otherwise one of four looks of the class picked from the unit's id (skin, nose, ears, jaw; for a pale guard, the door).

## Rules

- **Palette:** `src/art/palette.js` is the master. Each ramp has six steps: 0 line, 1 deep shade, 2 shade, 3 base, 4 light, 5 highlight. Shadows lean violet, lights lean yellow. Never draw a colour that is not in a ramp, except tile grounds and skies.
- **Light:** upper left, slightly in front, always. A sprite facing left is relit, not flipped.
- **Outline:** one pixel of ink around the figure; on lit upper edges it takes the ramp's step 0. Parts overlap with their own step 0 line and a one-step contact shadow. Glows have no outline.
- **Size:** small units about 32x40, large about 64x56, the White King about 80 tall. Trolls are about three heads high. Frames are larger than the figure so weapons fit; always place by `ax`, `ay`.
- **Texture:** flat bands. Dither only for ghosts, glows and skies.

## Images

| Call | Ids | Size |
| --- | --- | --- |
| `getSprite` | class ids, `<class>~1` to `~3` for other trolls of that trade, named people; `fx_<element>`, `fx_heal`, `fx_buff`, `fx_status`, `fx_raise` | battle 108x94 small, 156x142 large; `size: 'map'` 52x46; effects 72x72 |
| `getTile` | terrain ids, `ice`, overlays `road` and `bridge` | 16x16 |
| `getIcon` | items, elements, stats, statuses, interface names; cards; sites | 16x16; cards 48x80; sites 38x34 |
| `getPortrait` | characters and classes; moods `neutral`, `alarmed`, `grim`, `pale` | 64x64 |
| `getBackground` | storyboard ids, `title`, `battle_*` | 640x360 |

**Story pictures.** `backgrounds.js` holds the places; `places.js` holds the same places after something has happened, and the towns by name; `moments.js` holds single moments, with the named cast from `cast.js`; `side.js` holds the three side maps. A picture never contradicts its text: check who is there, the hour, the weather and the place. Keep what matters above y 200: the text box covers the bottom and choices cover the middle down to there. Anyone the text says has gone, lain down or arrived must have done so in the picture. `storyshot.mjs` shows a scene behind the real text box.

| Id | Moment |
| --- | --- |
| `bridge_parade`, `bridge_crown` | the Parade arrives, met by Hodd; the same shot in `crown`, met by somebody with a ladle |
| `bridge_lamp` | the last shot of `ashes`: one lamp, one troll |
| `schoolhouse_empty`, `schoolhouse_back_room` | the class laid to rest; the class hidden |
| `camp_marsh_school` | seven small shapes in the lit window |
| `eelmarket`, `grudge_island`, `roadside_fallen`, `roadside_grumma` | Tansy; the hermit; the wounded boy, alone and then with Grumma |
| `rook_kneeling`, `rook_snow`, `rook_coat`, `rook_up` | Rook beaten: on her knees, on her back, only the coat, on her feet. Open snowfield, because she may fall anywhere on the causeway |
| `causeway_row`, `causeway_called` | the laid-out under blankets; the same row answering. A blizzard, so it fits any hour |
| `standing_court`, `standing_court_class`, `court_prim`, `court_king`, `court_king_out` | Osk reading; the seven by the door; the glass broken and nobody reading; Osk close, leaning on the wall; Osk close, out on the open floor |
| `court_crown`, `court_crown_winter` | you have the paper and he is asleep; he answers with the rest |
| `court_fallen_last` | he lies down on the end of the row |
| `court_last_night`, `court_empty_dawn`, `court_empty` | the third night; first light, with his pennies on the step; the bare hall |
| `bridge_reeds`, `bridge_watch`, `bridge_eleven` | the eleven in the reeds, on the bridge, and lying on it |
| `camp_marsh_day`, `camp_road` | the first morning, with the school in sight; a camp in the snow away from Halt |
| `schoolhouse_after`, `hollowell_lane`, `grange_fallen` | Marrable beaten; Aldous Crake behind the mill; Harrow down among the loaves |
| `hill_grave_plain`, `camp_dob_flasks` | the burial without Isk; the six flasks |
| `halt_town`, `white_road_fallen`, `white_road_fallen_alone` | the town with no smoke; the road after the paper is torn, with Hodd or without |
| `marsh_road_class`, `hill_road_carts`, `rook_road` | a marshal met on the road and not at the base: Marrable, Harrow, Rook |
| `schoolhouse_left`, `grange_empty` | a base taken with nobody in it |
| `milestone_drummer`, `mittens_post` | the drummer without a drum; Wick's mittens |
| `hollowell`, `rootmarket`, `dry_cellar`, `hill_lane_dusk` | Rush; Mump; the seed corn; Dob on his way down |
| `hill_farm_rest` | the four hundred lying in the furrows |
| `camp_dob`, `camp_dob_called`, `hill_grave` | Dob dead; Dob answering; his burial |
| `coldkettle`, `halt_gate_open`, `camp_snow_dob` | Ottoline; Linnet's coat in the snow; Dob at the edge of the light |
| `court_prim_hall` | Prim halfway down the hall with the glass, Osk still reading behind |
| `drowned_toll`, `toll_ledgers`, `toll_rope`, `step_letters`, `camp_drowned` | side1: the chain house at dusk; its books and one open letter; a knot for every name, the last two lengths in a beginner's hand; the step lifted, at night; the camp |
| `night_fair`, `night_fair_broken`, `paper_stall`, `camp_fair` | side2: both sides at the same counters; the lamps just out and nobody there; receipts being copied into a book; the camp |
| `quarry`, `quarry_night`, `quarry_shed`, `camp_quarry` | side3: the names on the cut face; the same with one lamp; Orla among the headstones, one of them turned round; the camp |
| `bridge_walked` | side4: Patience on the hill road at dusk, with a goat on the bridge, and a road in the valley that stops at the river |
| `court_roll`, `court_fallen`, `court_queue` | heads drooping; the paper torn; the living in line |

Animations: idle 4 frames, walk 4, attack 16 at 20 fps (the blow lands 0.3 s in), cast 7 at 10 fps (release at 0.3 s), hurt 4, dead 4 (the last holds). Attack, cast and hurt show fewer drawings than frames: `keys` in `rig.js` says which drawing each frame holds, so a wind-up and a follow-through can linger without more images. An attack has eight drawings: dip, wind up, hold, strike, full reach, weight, recover, settle.

Every large unit attacks in its own way: the mossback paws the ground and tosses its tusks, the bridgewyrm coils its neck and strikes low, the cragling brings down both fists, the gloomgriff climbs and lands talons first, the barrow giant fells a tree on you, the bonewagon rears and drops its load, and the King's chain of candles arrives a beat after his staff.

 Effects have 8 frames in half a second and are placed by the middle of the target.

**Tiles.** Themes `marsh`, `hills`, `snow`, `court`, and `drowned`, `fair`, `quarry` for the side maps: each dresses one of the first three (`LOOKS` in `tiles.js`) in its own colours and scenery, and in `quarry` a `mountain` is a sawn cliff. Tiles are opaque except the overlays. Spread `tileEdges(id, near)` into the options for ground tiles: water, shallows, marsh and ice then share one bank. The overlays' `mask` counts neighbouring road or bridge as the same. Pass a `variant` of 0 or more (forests and hills have 8 to 12 forms) and, for water and marsh, a `frame` from 0 to 3.

**Sites.** `site_<base|town|temple|hidden>`, or `site_<fair|chain|cutting>` for a site whose data has that `look`, then optionally `_player`, `_enemy` or `_neutral`, then optionally `_night` for lit windows.

**Time of day.** Fill the map with `skyTint(hour)` using the `multiply` blend, then draw night sites and tokens over it.

**Interface icons.** `gold upkeep reputation alignment charisma luck exp level time day night`, `hp str vit int men agi dex`, `melee ranged magic heal status buff raise`, `best strong weak leader`, `weapon armor shield accessory`, `foot heavy forest water snow mountain air`, `shop army camp cards save options help lock check warning delete pause play fast faster retreat move deploy recall music sound crown skull soup penny mushroom`, `cursor` (hotspot top left) and `cursor_target` (hotspot centre).

**Scenery.** `getScenery` places what is bigger than a tile: tree clumps, long hills and landmarks, off roads and sites, the same way every time for a given map. Draw its pieces over the finished ground in the order given. The marsh has willows, stilt huts and wrecks; the hills have orchards, windmills, haystacks and a chalk turnip; the snow has dead trees, cairns, a lost cart, bones and rows of candles, and nothing that lives.

**The Standing Court.** In the `court` theme `mountain` is a building and `stone` its floor. `court.js` reads the walls, towers, gate and columns out of the terrain and places them as scenery; the tiles themselves are only paving, so a map in this theme must draw `getScenery`. The people along the walls are decoration: small, grey, without the ring, badge or health bar of a squad.

**The Parade as people.** `person` and `row` in `crowd.js` draw the crowds in story pictures. Height, hat, cloth, tool and one thing kept in its old colour differ for each person; posture and candle never do. In the Standing Court one place in the third row on the left is empty, with a light on the floor.

## Interface frame

Ink panels, a one-pixel brass edge, bright brass corners. The title strip is one step lighter than the panel. Buttons are leather with a light top edge that moves to the bottom when pressed. `src/ui/theme.js` holds the colours, all taken from the ramps. Text is linen on ink; `small` is for labels only.

## Checking

`node tools/art/units.mjs all 4 line` writes a quick sheet without a browser. `tools/limited.sh node tools/art/shots.mjs name='view=units&zoom=2'` goes through the public interface. Both write to `.scratch/art/`. Look at 1x and 4x, and at `sil` for silhouettes, before calling a sprite finished.
