# Architecture

Exact data shapes are JSDoc typedefs in `src/core/types.js`. This document says who owns what, how the pieces talk, and the rules the types cannot express. If the two disagree, `types.js` wins and the disagreement is a bug to report.

Rules and numbers (damage, income, promotion levels) belong to `docs/GDD.md`. If the GDD needs something these shapes cannot hold, ask the PM for a shape change; do not invent a parallel structure.

## 1. Overview

```
 input ──> scene (src/scenes) ──command──> session ──> sim (src/sim) ──> GameState
                 ^                                          │
                 └──────────── events, read-only state ─────┘
```

- One plain JSON object, `GameState`, holds everything that matters: campaign, army, current map, current battle, current dialogue, RNG. Saving is serialising it.
- The UI changes it only by issuing **commands**. Time moves only through `step`. The sim reports what happened as **events**.
- Same start state + same commands at the same step numbers = same result. Playtest bots, replays, tests and the real UI all use this one path.
- No build step, frameworks or ECS. Native ES modules, relative imports with the `.js` extension, no bare imports in anything the browser loads.

## 2. Modules and allowed imports

| Module | Contents | May import | Must not |
| --- | --- | --- | --- |
| `src/core/` | RNG, loop, clock, scenes, input, screen, storage, session, test hook, typedefs | `src/core/` | import any other module |
| `src/data/` | Plain content objects, `src/data/story/` for text | `src/data/` | contain functions, dates or randomness |
| `src/sim/` | All game rules | `src/core/rng.js`, `src/sim/` | touch the DOM, `Date`, `Math.random`, timers, storage, `src/data/` |
| `src/art/` | Sprites, tiles, portraits, icons, fonts | `src/art/`, `src/core/rng.js`, `src/core/draw.js` | read game state |
| `src/audio/` | Music and effects | `src/audio/`, `src/core/rng.js` | read game state |
| `src/ui/` | Widgets, HUD helpers | `src/core/`, `src/art/index.js`, `src/audio/index.js`, `src/sim/index.js` | mutate `GameState` |
| `src/scenes/` | One file per scene, `index.js` boots the game | any `src/ui/` file, and everything else above through its `index.js` | mutate `GameState`, compute rules |
| `src/main.js` | Creates the platform, calls `start(app)` | `src/core/`, `src/scenes/index.js` | know about the game |

Outside a module, import only its `index.js`; the exceptions are `src/core/` and, for scenes, `src/ui/`, whose files are imported individually. `test/core/boundaries.test.js` enforces this table.

The sim never imports data. Every sim function takes `content` as its first argument, so tests use small fixtures and balance scripts can try altered numbers.

### Determinism rules for `src/sim`

- All randomness goes through `src/core/rng.js` with an `Rng` stored in state (`game.rng`, `battle.rng`). The UI never draws from these; it makes its own with `createRng`.
- Only `+ - * / %`, `Math.sqrt`, `abs`, `min`, `max`, `floor`, `ceil`, `round`, `sign`, `trunc`. Other `Math` functions and `**` with fractional exponents may differ between browsers.
- State is JSON-safe: no classes, `Map`, `Set`, `undefined` in arrays, `NaN`, `Infinity`, functions or cycles. Store ids, not references.
- Iterate arrays, or objects with non-numeric string keys (insertion order survives JSON). Ids therefore always start with a letter: `u12`, never `12`.

## 3. Conventions

- Ids are lowercase snake_case and come from `docs/CANON.md`. Generated ids: units `u<n>`, squads `s<n>`, numbered by `game.nextId`. Authored enemy squads use their map-file id. Unit ids are unique across both sides.
- Card ids are the traditional names: `fool magician priestess empress emperor hierophant lovers chariot strength hermit fortune justice hanged_man death temperance devil tower star moon sun judgement world`.
- Sides: `player`, `enemy`, `neutral`.
- Map positions are in **tile units** as floats; tile (3, 5) has its centre at `{x: 3.5, y: 5.5}`. `x` goes right, `y` goes down. A tile is 16x16 logical pixels.
- Alignment and charisma run 0 to 100 (0 is dark, 100 is light). Reputation runs 0 to 100, starting near 50.
- Percentages in data are integers (`25` is 25%). `resist` is percent of damage removed: 0 normal, 50 half, 100 immune, negative is weak.
- Display text is in data. Sim results use codes (`reason: 'not_enough_gold'`); the UI maps codes to words.

### Formation grid

`row` 0 is the front, 1 the middle, 2 the back. `col` 0 to 2 runs left to right **as the squad itself sees it, facing the enemy**. The UI mirrors for display.

A squad holds at most five slots. A small unit uses one slot and one cell. A large unit uses two slots and two side-by-side cells in one row: its `col` is the left cell, so it is 0 or 1. Every squad has one leader, whose class or character must have `canLead`.

## 4. Content (`src/data/index.js`)

```js
export const content = {
  rules, classes, actions, items, cards, terrain, characters, leaders, squads, // Systems
  maps,                                                                         // Systems: src/data/maps/<id>.js
  story,   // Narrative: { scenes, questionnaire, text } from src/data/story/index.js
};
```

Each is keyed by id (`content.classes.bridgehand`), and each entry repeats its `id`. The type of the whole object is `Content`. The Systems Designer owns `src/data/index.js`; Narrative owns `src/data/story/`.

The Simulation Engineer provides `validateContent(content) -> string[]`, listing every broken reference (unknown class, item, scene, card, terrain letter; bad grid; unreachable dialogue node). A test asserts it is empty for the real content.

### Maps

Terrain is authored as one string per row, one character per tile, using the `char` of each entry in `content.terrain`. `overlay` has the same size: `.` nothing, `#` road, `=` bridge. A road or bridge replaces the tile's movement cost with that of terrain `road` or `bridge`.

Everything that can be stood on is a **site**: `base`, `town`, `temple` or `hidden`. A hidden site is invisible until revealed; its `onReveal` effects run once. Shops and hiring are lists on a site.

### Conditions and effects

One small language serves map events, dialogue, hidden sites, victory and endings. A `Condition` tests; an `Effect` changes. The full lists are in `types.js`, implemented once in `src/sim/script.js`.

```js
{ id: 'ferryman', once: true,
  when: { type: 'all', of: [{ type: 'siteOwner', siteId: 'mill', side: 'player' }, { type: 'reputation', min: 40 }] },
  effects: [{ type: 'dialogue', sceneId: 'map1_ferryman' }] }
```

Story memory is `game.flags` (string to boolean, number or string). Prefix flags with the map id, or `story_` for the whole campaign. A missing flag tests as `false`.

### Dialogue

A scene is a set of nodes. A node shows `lines`, then offers `choices`, or goes to `next`, or ends. Choices can have a condition and effects.

```js
map1_ferryman: { id: 'map1_ferryman', start: 'open', nodes: {
  open: { lines: [{ speaker: 'ferryman', text: 'You again.' }], choices: [
    { id: 'pay', text: 'Pay him.', when: { type: 'gold', min: 50 }, effects: [{ type: 'gold', amount: -50 }], next: 'thanks' },
    { id: 'leave', text: 'Walk away.' } ] },
  thanks: { lines: [{ speaker: 'ferryman', text: 'Hm.' }] } } }
```

`{leader}` in text becomes the player's name. At least one choice in every node must have no condition, so dialogue cannot dead-end. `speaker` is a character id, or `null` for narration. The sim walks the scene; the UI only draws `dialogueView`.

## 5. Simulation API (`src/sim/index.js`)

```js
export const SAVE_VERSION;                       // integer, raised when GameState changes shape
export const migrations;                         // { [fromVersion]: (data) => data }

createGame(content, options) -> GameState        // options: NewGameOptions
issue(content, game, command) -> CommandResult   // applies it, or changes nothing and says why
check(content, game, command) -> CommandResult   // same answer, never changes anything; for move and pursue also { path, hours }
step(content, game) -> boolean                   // advance one step; false if waiting for a command
drainEvents(game) -> GameEvent[]                 // returns and clears game.events
activity(game) -> Activity                       // what is going on, see below

createBattle(content, input) -> BattleState      // standalone battle, for balance tools
stepBattle(content, battle) -> boolean           // one combat action; false when over
resolveBattle(content, input) -> BattleState     // createBattle + stepBattle until over

validateContent(content) -> string[]
validateGame(content, data) -> string[]          // used after loading a save

// Read-only questions the UI asks. None change state.
clockOf(content, game) -> { day, hour, minute, night }
unitStats(content, game, unitId) -> UnitStats    // after equipment, night and alignment
unitActions(content, game, unitId) -> { action, count }[]   // indexed by row
squadInfo(content, game, squadId) -> SquadInfo
promotions(content, game, unitId) -> { classId, ok, reasons }[]
previewPath(content, game, squadId, to) -> { path, hours } | null   // to: a point, or an enemy squad's id
dialogueView(content, game) -> DialogueView | null
startingLeader(content, answers) -> { leaderId }  // LeaderTypeDef id these answers would give; previews the reading
trade(content, game, siteId?) -> { items: { itemId, buy }[], hires: { classId, level, cost }[] }   // no site: camp; final prices
sellPrice(content, game, itemId) -> number
reviveCost(content, game, unitId) -> number
goals(content, game) -> { text, done }[]         // MapDef.goals of the active map
upkeep(content, game) -> { income, upkeep }      // expected at the next pay hour
fitFor(content, game, squadId, siteId) -> 'great' | 'good' | 'poor'  // how a town would receive this squad
siteIncome(content, game, siteId) -> number
```

`issue` never throws for a bad command from the player: it returns `{ ok: false, reason }`. It throws only on programmer errors such as an unknown command type.

### Activity: what the game is doing now

`activity(game)` is derived from state and is the only thing the UI uses to choose a scene. First match wins:

| Activity | Meaning | `step` does | Leaves by |
| --- | --- | --- | --- |
| `dialogue` | `game.dialogue` is set | nothing, returns false | `dialogueNext`, `dialogueChoose` |
| `questionnaire` | `game.leaderType` is null | nothing, returns false | `answer`, once per question |
| `battle` | `game.map.battle` is set | one combat action | battle ending |
| `march` | map running | one map tick | victory or defeat |
| `victory` | map won | nothing | `leaveMap` |
| `defeat` | map lost | nothing | the UI loads a save |
| `ending` | `game.ending` is set | nothing | new game |
| `camp` | between maps | nothing | `startMap` |

Because `step` does the right thing in each case, a headless bot is just a loop: step, and answer when it returns false. World time stops during battle and dialogue. Several contacts on one tick are fought one after another, in squad id order.

When the last map is won, its `outro` scene lets the player choose and records the choice as a flag. `leaveMap` then picks the first match in `content.rules.endings`, sets `game.ending`, and starts that ending's scene.

A new game runs: `createGame` starts `rules.openingScene`; when it ends, the questionnaire; the last answer picks the leader type, builds the army, emits `leaderChosen` and starts `rules.departureScene`; then camp, with `rules.firstMap` open. The player's name is asked before `createGame`. The UI may collect all the answers first, preview them with `startingLeader` and let the player change them, then issue the `answer` commands together. Bots can pass `answers` to start directly in camp.

### Time

A map tick is 1/20 s at normal speed (`TICKS_PER_SECOND = 20` in `src/core/clock.js`). `content.rules.ticksPerHour` sets the length of the day. Data states speeds in tiles per game hour, never per tick. `game.steps` counts every effective step, both ticks and combat actions, and is the timestamp for replays.

### Commands

All are `{ type, ...fields }`. `where` says in which activities they are legal; elsewhere they return `wrong_activity`.

| Command | Fields | Where |
| --- | --- | --- |
| `startMap` | `mapId` | camp |
| `leaveMap` | | victory |
| `deploy` | `squadId, siteId` | march |
| `move` | `squadId, to: {x, y}, append?` (append adds a waypoint) | march |
| `pursue` | `squadId, targetId` (follows an enemy squad until contact; stops with an event if it is lost) | march |
| `stop` | `squadId` | march |
| `recall` | `squadId` (must stand on an owned base) | march |
| `useItem` | `itemId, unitId` | march, camp |
| `revive` | `unitId, siteId` (temple; none or `null` in camp) | march, camp |
| `buy`, `sell` | `itemId, count, siteId?` (site omitted in camp) | march, camp |
| `hire` | `classId, siteId?` | march, camp |
| `setTactic` | `squadId, tactic` | march, battle, camp |
| `playCard` | `cardId` | battle |
| `giveUpCard` | `cardId` (only while the hand is over the limit) | march, battle, camp |
| `retreat` | | battle |
| `dialogueNext` | | dialogue |
| `dialogueChoose` | `choiceId` | dialogue |
| `answer` | `answerId` (for question number `game.answers.length`) | questionnaire |
| `createSquad` | `unitId, row, col` (the unit becomes leader) | march, camp |
| `disbandSquad` | `squadId` | march, camp |
| `placeUnit` | `unitId, squadId, row, col` (moves or swaps) | march, camp |
| `removeUnit` | `unitId` (back to reserve) | march, camp |
| `setLeader` | `squadId, unitId` | march, camp |
| `renameSquad`, `renameUnit` | `squadId` or `unitId`, `name` | march, camp |
| `equip` | `unitId, slot, itemId` (`null` to remove) | march, camp |
| `promote` | `unitId, classId` | march, camp |
| `dismiss` | `unitId` | march, camp |

During `march`, squad-editing commands work only on squads that are not deployed (`squad_deployed`).

### Events

Events are for animation, sound and log text. State is always already up to date when an event is read, and a scene must be able to draw correctly from state alone, because fast-forwarding and loading skip events. `types.js` lists every event and its fields.

### Battles

On contact the sim creates `game.map.battle` and emits `battleStarted` with the full `BattleInput`, enough to draw the opening. Each `step` then appends that action's `BattleEvent`s, both to `game.events` (wrapped as `{ type: 'battle', event }`) and to `battle.log`. The UI calls `session.step()` when it has finished animating the previous action, so between steps the player can change tactic, play a card or retreat. Skipping means stepping until the activity changes.

- `left` is the player's squad, `right` the opponent. In standalone battles either can be anything.
- One `step` = one unit's turn, starting with `turn`. Everything until the next `turn` belongs to it. Each `hit` carries `hpAfter`, so the UI never does arithmetic.
- The final step emits `end` with the `BattleResult`, then the sim applies experience, deaths, pushback and alignment, clears `map.battle`, and emits `battleEnded`. The UI keeps showing the result screen from that event until the player dismisses it, and does not step meanwhile.

## 6. Session (`src/core/session.js`)

Scenes never call `sim.issue` or `sim.step` directly. They use `app.session`, which also records replays and serves the test hook.

```js
session.game                  // GameState or null. Read only.
session.start(game, mapStart) // after createGame or a load; begins a new replay
session.end()                 // back to no game, on the title screen
session.mapStart              // copy of the game at the start of its map, or null. Read only.
session.changes               // a number that goes up with every change, to tell whether to save
session.issue(command)        // -> CommandResult
session.check(command)        // -> CommandResult
session.step()                // -> boolean
session.activity()            // -> Activity or null
session.takeEvents()          // events since last call, for the active scene, once per update
session.replay()              // { initial: GameState, commands: [{ at, command }], steps }
```

`playReplay(sim, content, replay, untilSteps?)` in the same file rebuilds the state headlessly, by default up to where the replay was taken.

## 7. Art interface (`src/art/index.js`)

```js
initArt() -> Promise<void>                     // builds sheets; call once before anything else
getSprite(id, { palette, anim, frame, facing, size }) -> Frame
getAnim(id, anim) -> { frames, fps, loop }     // to choose a frame from elapsed time
getTile(terrainId, { theme, variant, mask, same, frame }) -> Frame
tileEdges(terrainId, near) -> { mask, same }   // near(dx, dy): neighbour's terrain id, or undefined off the map
skyTint(hour) -> css colour                    // laid over the map with 'multiply' for dusk and night
getPortrait(id, { palette, mood }) -> Frame
getIcon(id) -> Frame
getBackground(id) -> Frame                     // 640x360, battle and dialogue backdrops; the latest 24 are kept
prepareBackgrounds(ids) -> void                // draws pictures that will soon be wanted in a worker; only saves a wait
drawText(ctx, text, x, y, { font, color, align, shadow, maxWidth }) -> void
measureText(text, { font }) -> { width, height }
```

The game is laid out in 640x360 logical pixels. The canvas and every picture have `DETAIL` (2, in `src/core/draw.js`) image pixels to each, every way. Shapes, anchors and positions are always in logical pixels, so only code that sets single pixels needs to know.

`Frame` is `{ image, sx, sy, sw, sh, w, h, ax, ay }`. `sw, sh` is its size in the image, `w, h` its size in logical pixels; draw it with `drawFrame` or `blit`, never with a bare `drawImage`. `ax, ay` is the anchor inside the frame (feet for sprites, 0,0 otherwise). `drawFrame(ctx, frame, x, y, { flip, alpha, scale })` in `src/core/draw.js` puts the anchor at x, y.

- Every function is synchronous after `initArt`, cheap enough to call each frame, and safe to call with an unknown id: it returns a visible placeholder and warns once with `console.warn`.
- Sprite ids are class ids. Default palettes: `hearth` (player), `parade` (enemy), `neutral`. Animations every unit has: `idle`, `walk`, `attack`, `cast`, `hurt`, `dead`. `facing` is `left` or `right`; default `right`. `size` is `battle` (default) or `map`, a token about 24 pixels tall for the 16-pixel tile map, which needs only `idle` and `walk`.
- Portrait ids are class ids and character ids. Icon ids are item ids, card ids, element ids, site types and UI names listed in `docs/ART.md`. Battle effect sprites are `fx_<element>`, `fx_heal`, `fx_buff`, `fx_status`, `fx_raise`.
- Backgrounds are the ids in `docs/STORYBOARD.md` plus each terrain's `backdrop`.
- `mask` and `same` describe a tile's neighbours, so banks and edges join up. Always take them from `tileEdges`; never build them by hand. `theme` is the map's `theme`. Overlay ids are `road` and `bridge`.
- Fonts are `small`, `body` and `title`. Do not use `ctx.fillText`: browser text is anti-aliased and looks wrong when scaled. In `drawText`, `y` is the top of the first line, `\n` breaks lines, and `maxWidth` wraps.

## 8. Audio interface (`src/audio/index.js`)

```js
initAudio() -> Promise<void>                   // call from the first click or key; safe to repeat
playMusic(id, { fade = 1 }) -> void            // same id already playing: does nothing
stopMusic({ fade = 1 }) -> void
playSfx(id, { volume = 1, pan = 0 }) -> void
setVolumes({ master, music, sfx }) -> void     // each 0 to 1, omitted ones unchanged
setPaused(paused) -> void                      // tab hidden
```

Every function is safe before `initAudio`: music asked for early starts once audio does, effects are dropped. Unknown ids warn once and never throw. Audio failure must never stop the game. Ids are listed in `docs/AUDIO.md`; expected music: `title camp map1 map2 map3 finale battle boss victory defeat`, one `ending_<id>` each, and the storyboard moods used in dialogue.

## 9. Platform (`src/core`)

**Screen.** Logical size 640x360. The canvas is scaled by the largest whole number of device pixels that fits, centred on black; windows smaller than 640x360 scale down fractionally. Draw at whole logical pixels.

**App.** `src/main.js` builds `app` and calls `start(app)` from `src/scenes/index.js`, which prepares art and content, creates the session and pushes the first scene.

```js
app = { screen, input, scenes, storage, session: null, test /* boolean */, seed() }
```

**Scenes.** `app.scenes` is a stack. All scenes draw from the bottom up; only the top one gets `update` and `onInput`. A scene is a plain object; every method but `name` is optional.

```js
{ name, enter(params), exit(), covered(), uncovered(result),
  onInput(event), update(dt), draw(ctx),
  targets(), view(), resync() }   // the last three serve the test hook
scenes.replace(scene, params) / push(scene, params) / pop(result)
```

Changes asked for during an update or input handler take effect immediately, and the rest of that frame's input goes to the new top scene.

**Loop.** `update(dt)` runs at a fixed 60 per second, `dt` = 1/60, then `draw` once per display frame. After a stall it runs at most five updates and drops the rest. An exception, or a module that fails to load, shows a recovery message with a reload button instead of a frozen canvas.

**Speed.** `createClock()` in `src/core/clock.js`: `clock.speed` is 1, 2 or 4, `clock.paused` is a boolean, and `clock.advance(dt)` returns how many sim steps to run now. The map scene owns one:

```js
update(dt) { for (let n = clock.advance(dt); n > 0 && session.activity() === 'march'; n--) session.step(); }
```

**Input.** Events in logical pixels, delivered once each to `onInput`: `down`, `up`, `move` with `{ x, y, button, shift, time }`, `wheel` with `{ x, y, dy }`, and `keydown`, `keyup` with `{ key, code, shift, ctrl, repeat }`. `button` is 0 left, 1 middle, 2 right. `cancel` means focus was lost: drop any drag. `input.x`, `input.y` and `input.isDown(code)` give current state. The browser context menu is off.

**Storage.** `localStorage`, JSON, keys `trollfight.save.<slot>` and `trollfight.settings`.

```js
storage.save(slot, { version, migrations, validate, data, meta, start? }) -> { ok, reason? }
storage.load(slot, { version, migrations, validate }) -> { ok, data, start, meta, savedAt, recovered? } | { ok: false, reason }
storage.read(slot, options)   // the same, but never repairs the slot
storage.claim() / storage.owned / storage.onTaken(callback)   // which tab may save
storage.list() -> { slot, meta, savedAt, ok }[]
storage.remove(slot)
storage.loadSettings(defaults) / storage.saveSettings(settings)
```

- `src/scenes/saving.js` decides when to save and is the only caller of `save`, `load` and `claim`. Scenes use `flow.save`, `flow.autosave`, `flow.load`, `flow.continueGame` and `flow.retry`.
- Slots: `auto`, `checkpoint` (start of the map last played, offered in the load window), and `1`, `2`, `3`. `meta` is `SaveMeta`, what the load screen shows. `auto` is written when a game begins, at the start of each map, each game day, after each battle, choice and won map, on arrival in camp, and when the page is hidden, closed or loses focus. A lost map is never autosaved.
- Every save of a game on a map also holds `start`, the game at the start of that map. Retry uses that and no shared slot, so it always returns to this map of this game, also when storage is full. Saves of version 1 lack it; the `checkpoint` slot stands in when it belongs to the same game and map, and otherwise Retry is disabled.
- Only one tab saves: the one that last began or loaded a game. `save` returns `elsewhere` in any other tab, which then offers to take over or leave. When there is no room to record which tab that is, no tab saves, and the player is told that storage is full.
- Each save has a checksum, and the previous save is kept as a backup if it would load. If the newest is damaged, `load` returns the backup with `recovered: true` and the UI says so. If both are bad it returns `corrupt`; nothing is deleted without the player asking.
- `version` is the sim's `SAVE_VERSION`. Older saves pass through `migrations[n]` one version at a time. Newer ones return `too_new`. `validate` returns a list of problems; any problem counts as corrupt.
- Saving is legal at any time, including mid-battle. When storage is full or blocked, `save` returns `{ ok: false, reason: 'full' | 'unavailable' }` and the UI warns that progress will not be kept.

## 10. Test hook

With `?test=1`, `window.__game` exists. Playwright agents use it to observe and speed up the real game; they should still click through the real UI for anything a player would do. `&seed=<n>` fixes the seed of new games (`app.seed()` returns it, or a random one without the parameter; use it when calling `createGame`).

```js
__game.state            // copy of GameState, or null
__game.activity         // sim activity, or null
__game.scene            // name of the top scene;  __game.scenes is the whole stack
__game.view             // the top scene's view(): whatever it wants to expose
__game.targets          // [{ id, x, y, w, h, enabled, label }] in logical pixels, from the top scene
__game.toPage(x, y)     // logical to page pixels, for page.mouse
__game.seed             // seed of the current game
__game.issue(command)   // -> CommandResult
__game.step(n = 1)      // -> { steps, activity, events }: stops early when a command is needed
__game.fastForward({ maxSteps = 20000, until })   // same result plus `matched`; until: an activity name or event type
__game.setLoop(running) // stop or resume real time
__game.runFrames(n)     // run n updates and one draw while stopped
__game.replay()         // for bug reports
__game.errors           // uncaught errors so far
```

`step` and `fastForward` return the events instead of giving them to the scene, then call the scene's `resync()`, which must rebuild its display from state. Every clickable widget must appear in `targets()` with a stable `id`; the UI Engineer's widget layer should do this automatically.

## 11. Running and testing

| Command | Does |
| --- | --- |
| `npm start -- 8080` | static server at the given port (default 8080) |
| `npm test` | all `test/**/*.test.js` in Node |
| `npm run test:browser` | `test/browser/*.browser.mjs` through `tools/limited.sh`, each with its own server on a free port |

Browser tests use `openGame()` from `test/browser/harness.mjs`: it starts the server and Chromium, opens the game with `?test=1`, and records console errors, page errors and failed requests. Sim tests live in `test/sim/`, and UI tests in `test/browser/`.

## 12. Build order

1. **Simulation Engineer**: write `src/sim/index.js` with the full API early, against a small fixture content in `test/sim/`, then fill in rules.
2. **UI Engineer**: `src/scenes/index.js` is a stub from the Technical Director; take it over. Build against `types.js` and the same fixture until the real content lands. Never fake rules in the UI: a missing answer is a missing selector in the sim.
