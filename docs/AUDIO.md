# Audio

Owner: Audio Director. Code in `src/audio/`, tools in `tools/audio/`. The interface is section 8 of `docs/ARCHITECTURE.md`; this file lists the ids and explains the score.

## Calling it

`initAudio`, `playMusic`, `stopMusic`, `playSfx`, `setVolumes` and `setPaused` work as in the architecture document. `src/audio/index.js` also exports:

| Function | Use |
| --- | --- |
| `setMuted(bool)` | Options screen. Keeps the volume settings. |
| `setNight(bool)` | Call when map time crosses into night or day. The six map tracks change instruments without restarting. |
| `setIntensity(0..3)` | In `questionnaire`, adds a drum layer per step (storyboard: "the drums grow by one layer every two questions"). Reset it to 0 afterwards. |
| `MUSIC_IDS`, `SFX_IDS` | Every accepted id, aliases included. |

- `map1` to `map3`, `side1` to `side3` and `camp` pick up where they left off when they return after another track.
- `liberation` plays once (9 seconds), pausing the current track, which then returns by itself. Calling `playMusic` for the map again meanwhile does nothing.
- `revelation` works the same way in a story scene: 10 seconds, then the scene's earlier music returns. Set it on the node where the discovery lands. Setting the earlier mood again on the next node does not cut it off; a different mood does.
- Everything else loops. Openings marked "intro" play once and are not repeated.
- `playMusic('silence')` fades out, so storyboard moods can be passed straight through.

## Music

| Id | Aliases | Where | Loop |
| --- | --- | --- | --- |
| `title` | | Title screen. The march, then the dance made from the same notes. | intro + 83 s |
| `questionnaire` | | Opening tarot | intro + 69 s |
| `briefing` | `resolve` | Before a map; forward, plain story scenes | intro + 77 s |
| `camp` | | Army management, shops | intro + 79 s |
| `map1` | | Low Bridges | intro + 107 s |
| `map2` | | Turnip Hills. The Parade's march interrupts the reel halfway. | intro + 108 s |
| `map3` | | The Long White Road | intro + 109 s |
| `side1` | | The Drowned Toll. The `map1` tune in a rocking minor. The ferry bell rings once where two are owed; halfway, the Parade's march is under the boat, and there it rings twice. | intro + 90 s |
| `side2` | | The Night Fair. The Hearthfolk tune forced into 3+3+2 and a harmonic minor. Thin by day, a full band at night. A march walks through it at 1:05. | intro + 87 s |
| `side2_broken` | | The same dance once the truce is off. Ask for it with `playMusic`; no map uses it by itself. | intro + 65 s |
| `side3` | | The Quiet Quarry. Chisel strokes, and the march with notes missing. The missing notes come later, alone. The last note never comes. | intro + 87 s |
| `battle` | | Ordinary battles | intro + 90 s |
| `battle_boss` | `boss` | Marshals | intro + 96 s |
| `finale` | | The Standing Court battles | intro + 99 s |
| `king` | | The White King's scenes. The reveal starts at 1:05; the music box dance is at 1:18. | intro + 135 s |
| `victory` | | Map won | fanfare + 44 s |
| `defeat` | | Map lost | intro + 90 s |
| `liberation` | | Town or temple freed, once | 9 s, once |
| `story_quiet` | `dialogue`, `hearth` | Warm talk | 90 s |
| `story_tense` | `dread` | Low, sparse | 65 s |
| `story_march` | `march` | The Parade nearby | intro + 50 s |
| `story_grief` | `grief` | One voice | 57 s |
| `revelation` | | A twist lands: one bar of the tune as you know it, the same bar in minor, no answer | 10 s, once |
| `ending_hearth` | | Good ending | intro + 79 s |
| `ending_crown` | | The player becomes the King | intro + 116 s |
| `ending_ashes` | | The drums stop in the second bar | intro + 87 s |

## Effects

- Interface: `ui_move`, `ui_confirm`, `ui_cancel`, `ui_error`, `save`, `coin`, `item_found`, `card_draw`, `card_play`
- Map: `squad_select`, `squad_deploy`, `march_order`, `town_captured`, `town_lost`, `day_break`, `night_fall`, `battle_start`
- Battle: `melee_light`, `melee_heavy`, `arrow`, `guard`, `miss`, `critical`, `death`, `heal`, `buff`, `debuff`, `raise_dead`, `pushback`, and `hit_<element>` for every element in the canon (`hit_physical` is `melee_light`)
- Growth: `level_up`, `promotion` (the Hearthfolk tune's first notes)
- Dialogue, one call per letter or two; repeats faster than 45 ms are ignored: `blip_gruff`, `blip_warm`, `blip_small`, `blip_old`, `blip_huge` (Olm, giants), `blip_pale` (the risen: always exactly the same pitch)

At most 14 effects sound at once and 3 of the same kind. Extra ones replace the least important. Effects have their own bus and can never silence or thin out music.

## The leitmotifs

`src/audio/motifs.js` stores one tune as scale degrees: `5 3 4 6 | 5 2 3 | 4 2 1 3 | 2 5`.

- **Hearthfolk:** 7/8 (2+2+3), major, dance tempo. In the story it is the children's song about Osk.
- **The Parade:** the same degrees in the same order, 4/4, minor, every step the same length, half the speed.

Nothing states this until `king`: the march on organ, then the same notes warmed to major, then the dance on a music box, then ironed flat again. A test holds the two to the same notes. The Parade also has eight bars that are only the King's (`PARADE_TRIO`), so that he is not just a thief. `ending_hearth` opens with the tune at his pace and lets it speed up; `ending_crown` plays it in major at his tempo with nobody dancing; `ending_ashes` leaves the ends off the phrases.

## Writing music

Tracks are data in `src/audio/tracks.js`: named sections, each with key, metre, tempo, chords and parts, and a `form` that orders them. The notation is described at the top of `src/audio/theory.js`. Bars that do not add up throw an error.

## Checking

| Command | Does |
| --- | --- |
| `npm test` | Score: ids, key, chord tones and clashes on strong beats, form, failure behaviour |
| `npm run test:browser` | Renders everything for silence, clipping and loop joins, and drives the live engine |
| `tools/limited.sh node tools/audio/check.mjs` | Full measurement, about a minute. `--wav` writes `.scratch/audio/*.wav`; `--only map1,coin` narrows it. |
| `tools/limited.sh node tools/audio/check.mjs --write-levels` | After changing a sound: re-levels everything into `src/audio/levels.js` |
| `tools/limited.sh node tools/audio/balance.mjs map1` | How far each section's tune stands out from its backing |
| `npm start`, then `/tools/audio/jukebox.html` | Listen to everything through the real engine |

Loudness targets: music −17 LUFS, with battles and fanfares up to 1.5 louder and story tracks 2 to 3 quieter; effects −14 LUFS over their loudest 100 ms, offset per effect by `loud` in `src/audio/sfx.js`.
