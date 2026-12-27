# Audio

Owner: Music. Code in `src/audio/`, tools in `tools/audio/`. The interface is section 8 of `docs/ARCHITECTURE.md`; this file lists the ids and explains the score. All music is original and written for this game: do not add a melody that quotes or closely imitates an existing one.

## Calling it

`initAudio`, `playMusic`, `stopMusic`, `playSfx`, `setVolumes` and `setPaused` work as in the architecture document. `src/audio/index.js` also exports:

| Function | Use |
| --- | --- |
| `setMuted(bool)` | Options screen. Keeps the volume settings. |
| `setNight(bool)` | Call when map time crosses into night or day. The stage pieces change players without restarting. |
| `setIntensity(0..3)` | In `questionnaire`, adds timpani, then trembling strings, then a bass drum as the questions go on. Reset it to 0 afterwards. |
| `MUSIC_IDS`, `SFX_IDS` | Every accepted id, aliases included. |

- Tracks with `resume: true` (the stage pieces, `camp`, `chart`, `bonus`) pick up where they left off when they return after another track.
- `card` and `liberation` play once, pausing the current track, which then returns by itself. Calling `playMusic` for the interrupted track meanwhile does nothing.
- Everything else loops. The opening plays once and is not repeated.
- `playMusic('silence')` fades out.

## Music

Stage music. The `Music` column of `docs/CAMPAIGN.md` uses these names.

| Id | Aliases | Character | Loop |
| --- | --- | --- | --- |
| `map1` | `march` | The war in the open field. D minor, 4/4, 112. A sixteen-bar tune for horns, then trumpets; strings in F; a brass bridge in A flat with triplets; a hymn in B flat. | 146 s |
| `map2` | `advance`, `march_pressing` | A forced march. C minor, 4/4, 132, galloping strings; A flat and E major in the middle. | 116 s |
| `siege` | | Before the walls. E minor, a heavy 3/4 at 72. A passacaglia over a falling bass, with hammers and low brass. Its two tunes are heard apart, then together. | 120 s |
| `sea` | | Open water. E flat, 12/8, harp swells, a long tune for strings and horns, winds in G, a squall in C minor. | 120 s |
| `sands` | | Heat. Five beats, 126, on A with the wide second step; hand drums, oboe, muted brass. | 114 s |
| `frost` | | Snow. F sharp minor, 4/4, 66. Solo horn, celesta and high strings, a slow tread; low brass in B flat minor. | 116 s |
| `sky` | | Above the clouds. E major with a raised fourth, 3/4 at 168, long lines over running strings. | 120 s |
| `bonus` | | A stage off the map. D major, piccolo and bassoon. | 76 s |

Everything else.

| Id | Aliases | Where | Loop |
| --- | --- | --- | --- |
| `title` | | Title screen. Solo horn, full strings, a broad major close. | 104 s |
| `questionnaire` | | Opening questions. Harp, celesta, distant choir, in three. | 80 s |
| `camp` | `world`, `army` | Army screens, shops, talk | 84 s |
| `chart` | | Choosing the next stage | 75 s |
| `temple` | | Temples. Choir and organ. | 91 s |
| `battle` | `battle_even` | Battle | 87 s |
| `battle_winning` | | Battle, our side ahead | 78 s |
| `battle_losing` | | Battle, our side behind | 70 s |
| `battle_boss` | `boss` | Boss battle: low brass, organ, choir | 91 s |
| `villain` | | Corvane, the Black Prince: his scenes and his battles | 87 s |
| `last_boss` | | Malvern and Baalgrim, stage 25 | 99 s |
| `card` | `card_drawn` | Card drawn | once, 5 s |
| `liberation` | `town_freed` | Town or temple freed | once, 7 s |
| `sorrow` | | Sad scenes, a farewell | 69 s |
| `victory` | `stage_won` | Stage won | 60 s |
| `defeat` | `stage_lost` | Stage lost: a slow procession | 73 s |
| `ending` | `ending_good` | The good endings: the title theme in major, at last with everybody | 139 s |
| `ending_middle` | | The endings where the leader goes away | 101 s |
| `ending_bad` | | The dark endings | 87 s |
| `credits` | | The tunes of the war, one after another | 150 s |

## Effects

- Interface: `ui_move`, `ui_confirm`, `ui_cancel`, `ui_error`, `save`, `coin`, `item_found`, `page`
- Map: `squad_select`, `march_order` (`order`), `squad_deploy` (`squad_depart`), `marching` (`march_feet`), `enemy_sighted` (`enemy_horn`), `contact` (`battle_start`), `town_freed` (`town_captured`), `cheer`, `town_lost`, `day_break`, `night_fall`
- Cards: `card_draw`, `card_play`
- Weapons: `sword` (`blade`, `physical`, `slash`), `blunt` (`blow`), `arrow`, `claw`, `bite`, `guard`, `miss`, `critical`
- Magic: `fire`, `ice`, `lightning`, `dark`, `holy`, `earth`, `heal`, `stun`, `charm`, `buff`, `debuff` (`poison`), `raise_dead`, and `special` (`boss_special`), the deep blow of a boss's special attack
- Results: `level_up`, `class_change` (`promotion`), `death` (one unit), `squad_beaten`, `knockback` (`pushback`)
- Dialogue: `text_low`, `text_mid`, `text_high`, a pen on paper, one call per letter or two; repeats faster than 45 ms are ignored

At most 14 effects sound at once and 3 of the same kind. Extra ones replace the least important. Effects have their own bus and can never silence or thin out music.

## The score

`src/audio/tracks.js` lists the pieces. The notes are in `src/audio/score/`: `stages.js`, `battle.js`, `scenes.js`, `verdicts.js`, `endings.js`, and `parts.js` for metres and accompaniment that several pieces share. One motif ties much of it together: a held note, a drop of a fifth and a step back up (`A4:3 D4:1 F4:2`). It opens the title in minor, the march, `ending` in major, and the bright moment in `last_boss`.

A track is data: named sections, each with key, metre, tempo, chords and parts, and a `form` that orders them. The notation is described at the top of `src/audio/theory.js`. Bars that do not add up throw an error. Notes land up to 9 ms late and vary by 5% in loudness, the same way every time; tunes swell a little towards the middle of each four bars.

Tunes, tenor lines and most basses are written out. Held chords use `pad(…)`, whose voices go to the nearest notes of the next chord and avoid parallel fifths. In a pattern bass, `w` is a step that leads into the next chord.

## Adding a tune

1. Copy the piece in `src/audio/score/` that is most like the new one, change its name and its notes, and add it to `TRACKS` in `src/audio/tracks.js`. A looping piece needs three different sections and 60 to 150 seconds, a stage piece at least 90. A stage piece also needs `resume: true`, so that it goes on after a battle, and every part of it inside `day(…)` or `night(…)`, with another melody instrument and no snare, crash, trumpets or trombones at night; list it in `STAGE_TRACKS`.
2. Run `tools/limited.sh node tools/audio/check.mjs --write-levels`, which measures its loudness and writes `src/audio/levels.js`.
3. Name it in `music` of a map or scene. Add it to the table above.
4. Run `node --test test/audio/*.test.js test/content/*.test.js`: they name each wrong bar, note out of key and unknown id. Then listen to it in the jukebox.

A new effect is an entry in `SFX` in `src/audio/sfx.js`, followed by step 2.

## The orchestra

`src/audio/instruments.js`. Strings, brass, choir and organ are generated two-second stereo loops of a whole section, one source per note. Every player in the loop has his own tuning, seat and vibrato. Brass opens up as it gets louder. Solo flute, piccolo, oboe, clarinet, bassoon and horn are oscillators with vibrato. Harp, celesta, glockenspiel, pizzicato, tubular bell, timpani and drums are generated samples. The snare has drags (`d`), and snare, timpani, cymbal and bass drum have rolls that last as long as they are written (`r---`, or the instrument `timproll`). Samples are built a few milliseconds at a time, ahead of need.

## Checking

| Command | Does |
| --- | --- |
| `node --test test/audio/*.test.js` | Score: ids, key, instrument ranges, chord tones and clashes on strong beats, form, singable tunes, parallels with the bass, stage pieces that differ, failure behaviour |
| `tools/limited.sh node --test test/browser/audio.browser.mjs` | Renders everything for silence, clipping and loop joins, and drives the live engine |
| `tools/limited.sh node tools/audio/check.mjs` | Full measurement, about two minutes. `--wav` writes `.scratch/audio2/*.wav`; `--only map1,coin` narrows it. `bands` is the share in dB below 90, 300, 1200, 4000 Hz and above. |
| `tools/limited.sh node tools/audio/check.mjs --write-levels` | After changing a sound: re-levels everything into `src/audio/levels.js` |
| `tools/limited.sh node tools/audio/balance.mjs map1` | How far each section's tune stands out from its backing, and the share of its notes that are not masked |
| `tools/limited.sh node tools/audio/cost.mjs` | Processor share of each track, and time spent building samples |
| `npm start`, then `/tools/audio/jukebox.html` | Listen to everything through the real engine |

Loudness targets: music −17 LUFS, battles and the freed town up to 1.5 louder, quiet pieces 1 to 2 quieter; effects −14 LUFS over their loudest 100 ms, offset per effect by `loud` in `src/audio/sfx.js`.
