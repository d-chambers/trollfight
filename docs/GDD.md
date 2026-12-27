# The rules as built

The Raven Empress follows the rules and numbers of March of the Black Queen (`REFERENCE_FORMULAS.md`), with art, music, names, people, story, question wording and map drawings of its own. Values marked **chosen** are guesses, because no source gives them.

## 1. Units

Stats: `hp str agi int cha ali luk`; the last three run 0-100. Resistances take a percent off a blow. A level needs 100 experience, what is over is lost, and each of HP, STR, AGI and INT grows by the class's growth plus 0 to 2. Own stats survive a class change; resistances, movement, affinity and cost come with the class. Class stats, growth, resistances, costs and promotion needs in `classes.js` were set by the project lead from the reference tables.

Humans may go back to an earlier class at any time, others never. A class with an item in `needs` is reached by using the item. Shape changers use `dayForm` from 6 to 18: weaker, with the same hit points and cost. A fighter who survives a bite turns with a chance of 1 in 8. The undead have 0 hit points, so ask `unit.dead`.

## 2. Squads

Five places in two rows of three; a large unit takes two side by side. The main leader always leads their own squad. A squad moves as its member with the most carrying power; the dead count as `slow`. Squads on the map cannot be rearranged. **Chosen:** 100 units, 25 squads.

## 3. Battle

- Order each round: `AGI + LUK/2 + terrain + 3..10`. There are as many rounds as anybody has actions.
- Raw attack: `power/2 + 2 x terrain - time/5 + tactic + 1..8`. Absorbed: `(power/2 + 2 x terrain - time/5 + 3..10) x resistance - tactic`. At least 1. `time` is the distance between alignment and the hour (0 midnight, 100 noon). Weak gives +4 attack and 4 less absorbed, Strong the reverse.
- Hit: the difference of `AGI or INT + LUK/2 + terrain + 0..7`, from 40% to 100% in steps. Halving is 10 points harder, petrifying 30, stun and charm 40.
- Healing: `(INT + ALI/2 - time/4 + 0..7) / 4`, to the most wounded (**chosen**).
- Blows reach the front row; behind a lone fighter on the far side, also whoever stands straight ahead. Everything else reaches anyone.
- Only holy power, healing and halving destroy the undead. Petrifying only stops them.
- The reckless cut does 1.5 times the damage and costs half the raw attack, never the last hit point (**chosen**).
- More damage wins; cards do not count. A boss still standing wins. The fall of a boss or of the main leader ends the battle.
- **Chosen:** a kiss adds 5 attack; sleep ends on a hit; charm and stone last the battle; a card does `75% of the leader's STR or INT + 1..8`, less what the target absorbs, and always hits.

## 4. The map

- An hour is 120 ticks, six seconds at normal speed. Pace is the terrain number x 0.4 tiles an hour (**chosen**).
- The leader's squad starts on the base for nothing. Up to ten squads; each pays its cost at deployment and every noon.
- **Chosen:** sight 7 tiles; the loser is driven back 2 tiles, both 1 after a draw; an hour without another battle; healing 4 an hour in towns, 8 in temples and at the base; a temple gives +1 alignment every 12 hours; hidden and buried things turn up within 1.2 tiles.
- A squad without its leader walks home and takes no orders.
- Lost: the main leader falls, or the base is gone and no squad is on the map. Winning heals and revives everybody on leaving.
- A map that was won can be visited again, without enemies, and left at any time. Each noon there costs 1 reputation.

## 5. Enemies

One boss on the enemy base, and squads that come `times` times, at most `enemyLimit` at once, one every `spawnHours`. Orders: `hold`, `capture` (the nearest place of the player's) and `hunt` (the main leader). Wild creatures: every ten minutes one of ten squad places is looked at; if a squad moves there on the right ground, a creature may come, by luck. Persuading works once in a battle.

## 6. Money, reputation and character

- Income at noon: `population x (match + morale) / 200 x (reputation + 150) / 200`, with `match = 100 - |leader's affinity - favour|`.
- Freeing a town: `(squad's alignment - morale - |affinity - favour|) / 20`. Losing a place: -5. Each noon past the deadline: -1. Winning: `deadline - noons + match / 20`, from -5 to 5.
- Kills: experience by level gap to the whole squad; charisma `(gap + 2) x 2` and alignment `gap + step` to the killer. Running away costs everybody 1 charisma. Kills by cards give experience to the main leader only.
- `game.changes` keeps the last 60 changes with cause and parts.
- **Chosen:** 9000 gold at the start; revival in a temple costs three times the unit's cost; hired units are two levels below their leader and cost their deployment price; a wiped out squad leaves something 1 time in 10.

Easy, Normal and Hard: enemy level -1, 0, +2; income 125, 100, 80 percent; lost reputation half, full, full.

## 7. Cards

Freeing a place for the first time draws one of 22 cards; the same card can come again. Its first effect works at once, on the squad that freed the place. The hand holds 14; a card that finds no room still has its first effect. Any number can be played in a battle. Sleep, charm, death and sun do nothing to named people, and a boss cannot be dismissed or turned round.

## 8. The opening

Six cards ask one question each. Every answer gives 1 to 5 points to each of the four leader types; the highest decides, and a tie goes to sword, dark, ice, beast in that order. A seventh card moves the leader's stats by up to its `bonus`. All seven go into the hand. After the first map all three squads of the highest type join, two of the second, one of the third, and the reserve. Question wording is ours; the points of the World card are **chosen**, because the original's are a known fault. **Chosen:** where the hound stands in a squad with a giant.

## 9. Things

One piece of equipment each; its element goes into blows. Consumables are used with `useItem`; `target` says which field it needs. 63 kinds fit in the bag, and things sell for half. Prices and effects are the original's; so far about a third of its equipment is in, and the rest comes with later stages. The travelling trader stays three hours.

## 10. Commands

| Where | Commands |
| --- | --- |
| camp | `startMap{mapId}` |
| march | `deploy{squadId}` `move{squadId,to}` `pursue{squadId,targetId}` `stop{squadId}` `recall{squadId}` `hire{squadId,classId}` `revive{unitId,siteId}` `buy{itemId,count,siteId?}` `sell{itemId,count,siteId?}` |
| victory, or march on a revisit | `leaveMap` |
| battle | `playCard{cardId}` `retreat` `persuade` |
| march, battle, camp | `setTactic{squadId,tactic}` `discardCard{cardId}` |
| march, camp | `useItem{itemId,unitId?,squadId?,siteId?,targetId?}` `createSquad{unitId,row,col}` `disbandSquad{squadId}` `placeUnit{unitId,squadId,row,col}` `removeUnit{unitId}` `setLeader{squadId,unitId}` `renameSquad{squadId,name}` `renameUnit{unitId,name}` `equip{unitId,itemId or null}` `promote{unitId,classId}` `dismiss{unitId}` |
| dialogue, questions | `dialogueNext` `dialogueChoose{choiceId}` `answer{answerId}` |

Buying and selling without `siteId` is with the travelling trader. Refusals are codes from `src/sim/reasons.js`. `playerView` is what a player may know, `legalCommands` what they may do. After a defeat there is no command: go back to `session.mapStart`.
