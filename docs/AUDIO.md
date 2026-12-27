# Audio

Owner: Music. Code in `src/audio/`, tools in `tools/audio/`. The interface is section 8 of `docs/ARCHITECTURE.md`; this file lists the ids and explains the score. All music is original and written for this game: do not add a melody that quotes or closely imitates an existing one.

## Calling it

`initAudio`, `playMusic`, `stopMusic`, `playSfx`, `setVolumes` and `setPaused` work as in the architecture document. `src/audio/index.js` also exports:

| Function | Use |
| --- | --- |
| `setMuted(bool)` | Options screen. Keeps the volume settings. |
| `setNight(bool)` | Call when map time crosses into night or day. `map1` and `map2` change players without restarting. |
| `setIntensity(0..3)` | In `questionnaire`, adds timpani, then trembling strings, then a bass drum as the questions go on. Reset it to 0 afterwards. |
| `MUSIC_IDS`, `SFX_IDS` | Every accepted id, aliases included. |

- Tracks with `resume: true` (`map1`, `map2`, `camp`) pick up where they left off when they return after another track.
- `card` and `liberation` play once, pausing the current track, which then returns by itself. Calling `playMusic` for the interrupted track meanwhile does nothing.
- Everything else loops. The opening plays once and is not repeated.
- `playMusic('silence')` fades out.

## Music

| Id | Aliases | Where | Length |
| --- | --- | --- | --- |
| `title` | | Title screen. Solo horn, full strings, a broad major close. | intro + 104 s |
| `questionnaire` | | Opening questions. Harp, celesta, distant choir, in three. | intro + 80 s |
| `camp` | `world`, `army` | World map, army screen, shops, talk | intro + 84 s |
| `map1` | `march` | March for our own land: horns, trumpets, a hymn in the middle. Night: solo winds, harp and strings, no snare or heavy brass. | intro + 115 s |
| `map2` | `march_pressing` | The second, more pressing march. Night version as above. | intro + 96 s |
| `battle` | | Battle | intro + 87 s |
| `battle_boss` | `boss` | Boss battle: low brass, organ, choir | intro + 91 s |
| `card` | `card_drawn` | Card drawn | 5 s, once |
| `liberation` | `town_freed` | Town or temple freed | 7 s, once |
| `victory` | `stage_won` | Stage won | fanfare + 60 s |
| `defeat` | `stage_lost` | Stage lost: a slow procession | intro + 73 s |
| `ending` | | Ending card | intro + 102 s |

## Effects

- Interface: `ui_move`, `ui_confirm`, `ui_cancel`, `ui_error`, `save`, `coin`, `item_found`
- Map: `squad_select`, `march_order` (`order`), `squad_deploy` (`squad_depart`), `contact` (`battle_start`), `town_freed` (`town_captured`), `town_lost`, `day_break`, `night_fall`
- Cards: `card_draw`, `card_play`
- Weapons: `sword` (`physical`, `slash`), `blunt`, `arrow`, `claw`, `bite`, `guard`, `miss`, `critical`
- Magic: `fire`, `ice`, `lightning`, `dark`, `holy`, `earth`, `heal`, `stun`, `charm`, `buff`, `debuff` (`poison`), `raise_dead`
- Results: `level_up`, `class_change` (`promotion`), `death` (one unit), `squad_beaten`, `knockback` (`pushback`)
- Dialogue: `text_low`, `text_mid`, `text_high`, a pen on paper, one call per letter or two; repeats faster than 45 ms are ignored

At most 14 effects sound at once and 3 of the same kind. Extra ones replace the least important. Effects have their own bus and can never silence or thin out music.

## The score

One motif ties it together: a held note, a drop of a fifth and a step back up (`A4:3 D4:1 F4:2`). It opens the title in minor, both marches, the freed town and the class change, and returns in major at the end of the title and in `ending`.

Tracks are data in `src/audio/tracks.js`: named sections, each with key, metre, tempo, chords and parts, and a `form` that orders them. The notation is described at the top of `src/audio/theory.js`. Bars that do not add up throw an error. Notes land up to 9 ms late and vary by 5% in loudness, the same way every time.

## Adding a tune

1. In `src/audio/tracks.js`, copy the track that is most like the new one, change its name and its notes, and add it to `TRACKS`. A looping piece needs three different sections and 60 to 120 seconds. A map tune also needs `resume: true`, so that it goes on after a battle, and every part of it inside `day(…)` or `night(…)`, with another melody instrument and no snare, crash, trumpets or trombones at night.
2. Run `tools/limited.sh node tools/audio/check.mjs --write-levels`, which measures its loudness and writes `src/audio/levels.js`.
3. Name it in `music` of a map or scene. Add it to the table above.
4. Run `node --test test/audio/*.test.js test/content/*.test.js`: they name each wrong bar, note out of key and unknown id. Then listen to it in the jukebox.

A new effect is an entry in `SFX` in `src/audio/sfx.js`, followed by step 2.

## The orchestra

`src/audio/instruments.js`. Strings, brass sections, choir and organ are generated two-second stereo loops of a whole section, one source per note. Solo flute, oboe, clarinet, bassoon and horn are oscillators with vibrato. Harp, celesta, pizzicato, tubular bell, timpani and drums are generated samples. Samples are built a few milliseconds at a time, ahead of need.

## Checking

| Command | Does |
| --- | --- |
| `node --test test/audio/*.test.js` | Score: ids, key, instrument ranges, chord tones and clashes on strong beats, form, failure behaviour |
| `tools/limited.sh node --test test/browser/audio.browser.mjs` | Renders everything for silence, clipping and loop joins, and drives the live engine |
| `tools/limited.sh node tools/audio/check.mjs` | Full measurement, under a minute. `--wav` writes `.scratch/audio/*.wav`; `--only map1,coin` narrows it. `bands` is the share in dB below 90, 300, 1200, 4000 Hz and above. |
| `tools/limited.sh node tools/audio/check.mjs --write-levels` | After changing a sound: re-levels everything into `src/audio/levels.js` |
| `tools/limited.sh node tools/audio/balance.mjs map1` | How far each section's tune stands out from its backing |
| `tools/limited.sh node tools/audio/cost.mjs` | Processor share of each track, and time spent building samples |
| `npm start`, then `/tools/audio/jukebox.html` | Listen to everything through the real engine |

Loudness targets: music −17 LUFS, battles and the freed town up to 1.5 louder, quiet pieces 1 to 2 quieter; effects −14 LUFS over their loudest 100 ms, offset per effect by `loud` in `src/audio/sfx.js`.
