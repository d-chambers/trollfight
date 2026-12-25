# Canon: shared ids and ownership

Every department uses these ids exactly. Display names may be improved by Narrative; ids may not change without the PM.

## Player classes (id: display name, archetype)

Small units: `bridgehand`: Bridgehand, basic fighter. `tollwarden`: Tollwarden, armoured knight who shields. `ragemaw`: Ragemaw, berserker. `stonefist`: Stonefist, unarmed brawler. `duskblade`: Duskblade, ranged-capable ninja type. `gravedancer`: Gravedancer, elite dark swordsman. `slinger`: Slinger, basic archer. `thornbow`: Thornbow, advanced archer. `stiltwader`: Stiltwader, shields the squad from up on stilts. `hedgewitch`: Hedgewitch, status caster. `mudcaller`: Mudcaller, basic elemental mage. `stormcaller`: Stormcaller, advanced elemental mage. `souptender`: Souptender, healer. `hearthmother`: Hearthmother, advanced healer (title for any gender). `beastkeeper`: Beastkeeper, strengthens beasts. `banneret`: Banneret, high-charisma knight leader. `dollwright`: Dollwright, golem maker and acid caster. `hearthlord`: Hearthlord, the player leader's class.

Large units (two slots): `mossback`: Mossback, giant tortoise-boar. `bridgewyrm`: Bridgewyrm, dragon. `cragling`: Cragling, golem. `gloomgriff`: Gloomgriff, flying griffin type. `barrow_giant`: Barrow Giant, giant.

## Enemy classes

`paleling`: Paleling, risen commoner. `pale_guard`: Pale Guard, risen knight. `candlebearer`: Candlebearer, Parade priest who raises the fallen. `drummer`: Drummer, keeps the march in step and buffs. `mourner`: Mourner, wailing ghost caster. `bonewagon`: Bonewagon, large undead construct. `pale_bell`: Pale Bell, a walking bell that rings squads to sleep. `paradesman`: Paradesman, living troll zealot fighter. `parade_marshal`: Parade Marshal, enemy commander. `white_king`: The White King, final boss. Paraders also use player classes with a pale palette.

## Maps

`map1` Low Bridges: marsh and river crossings, the tutorial map. `map2` Turnip Hills: farmland, forest and hills, contested between the factions. `map3` The Long White Road: snowfields and causeways to the capital. `finale` The Standing Court: the final battles. Optional journeys: `side1` after `map1`, `side2` after `map2`, `side3` after `map3`.

## Elements

`physical`, `fire`, `frost`, `storm`, `earth`, `light`, `dark`.

## Endings

`hearth` (good), `crown` (the player becomes the new White King), `ashes` (won, but the trolls are scattered). More are allowed.

## Ownership

| Role | Owns |
| --- | --- |
| Technical Director | `docs/ARCHITECTURE.md`, `index.html`, `src/main.js`, `src/core/`, `tools/` (shared), `package.json` |
| Systems Designer | `docs/GDD.md`, later `src/data/` balance tables |
| Narrative Director | `docs/STORY.md`, `docs/STORYBOARD.md`, `src/data/story/` |
| Art Director | `docs/ART.md`, `src/art/`, `tools/art/` |
| Audio Director | `docs/AUDIO.md`, `src/audio/`, `tools/audio/` |
| Simulation Engineer | `src/sim/`, `test/sim/` |
| UI Engineer | `src/scenes/`, `src/ui/` |
