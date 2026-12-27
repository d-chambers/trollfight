# The rules as built

Trollfight follows the rules and numbers of March of the Black Queen (`REFERENCE_FORMULAS.md`), with art, music, names, people, story, question wording and map drawings of its own. Values marked **chosen** are guesses, because no source gives them.

## 1. Units

Stats: `hp str agi int cha ali luk`; the last three run 0-100. Resistances take a percent off a blow. A level needs 100 experience, what is over is lost, and each of HP, STR, AGI and INT grows by the class's growth plus 0 to 2. Own stats survive a class change; resistances, movement, affinity and cost come with the class. Class stats, growth, resistances, costs and promotion needs in `classes.js` were set by the project lead from the reference tables.

Humans may go back to an earlier class at any time, others never. A class with an item in `needs` is reached by using the item. Shape changers use `dayForm` from 6 to 18: weaker, with the same hit points and cost. A fighter who survives a bite turns with a chance of 1 in 8. The undead have 0 hit points, so ask `unit.dead`.

Dragon Master keeps its promotion alignment range of 40–60.

## 2. Squads

Five places in two rows of three; a large unit takes two side by side, and two large ones fit in one row, as in the original. The main leader always leads their own squad. A squad moves as its member with the most carrying power; the dead count as `slow`. Squads on the map cannot be rearranged. **Chosen:** 100 units, 25 squads.

## 3. Battle

- Order each round: `AGI + LUK/2 + terrain + 3..10`. There are as many rounds as anybody has actions.
- Raw attack: `power/2 + 2 x terrain - time/5 + tactic + 1..8`. Absorbed: `(power/2 + 2 x terrain - time/5 + 3..10) x resistance - tactic`. At least 1. `time` is the distance between alignment and the hour (0 midnight, 100 noon). Weak gives +4 attack and 4 less absorbed, Strong the reverse.
- Hit: the difference of `AGI or INT + LUK/2 + terrain + 0..7`, from 40% to 100% in steps. Cap the base chance at 100% before subtracting penalties: halving is 10 points harder, petrifying 30, stun and charm 40, even above a difference of 48.
- Healing: `(INT + ALI/2 - time/4 + 0..7) / 4`, to the most wounded (**chosen**). Best makes healers tend allies; other tactics turn their healing on enemy undead first.
- Blows reach the front row; behind a lone fighter on the far side, also whoever stands straight ahead. Everything else reaches anyone.
- Only holy power, healing and halving destroy the undead. Petrifying only stops them.
- The reckless cut does 1.5 times the damage and costs half the raw attack, rounded down. Recoil may kill its user, including the squad leader; it gives the enemy no damage credit.
- More damage wins; cards do not count. A boss still standing wins. The fall of a boss or of the main leader ends the battle.
- **Chosen:** a kiss adds 5 attack; sleep ends on a hit; charm and stone last the battle; a card does `75% of the leader's STR or INT + 1..8`, less what the target absorbs, and always hits.

The sword leader's rear cut hits one target. The beast leader's rear lightning spell hits all targets and uses INT. A Lich strikes with a holy blow in front and chooses physical, fire, ice, lightning or dark magic against the first target's weakest resistance from behind. A Princess strikes physically in front.

## 4. The map

- An hour is 164 ticks, 8.2 seconds at normal speed, as timed in the original. Pace is the terrain number x 1.8 tiles an hour, estimated from marches in the original.
- The leader's squad starts on the base for nothing. Up to ten squads; each pays its cost at deployment and every noon.
- **Chosen:** sight 7 tiles; the loser is driven back 3 tiles, both 1 after a draw; squads fight again as soon as they touch, after a breath of 12 minutes; healing 4 an hour in towns, 8 in temples and at the base; a temple gives +1 alignment every 12 hours; hidden and buried things turn up within 1.2 tiles.
- A squad without its leader walks home and takes no orders.
- Lost: the main leader falls, or the base is gone and no squad is on the map. Winning heals and revives everybody on leaving, for nothing, as two sources on the original confirm.
- A map that was won can be visited again, without enemies, and left at any time. Each noon there costs 1 reputation.

## 5. Enemies

Winning a stage pays 80% of a day's income of the places held at that moment, once. A stage is lost when the main leader falls or an enemy takes the player's base, as in the original. One boss on the enemy base, and squads that come `times` times, at most `enemyLimit` at once, one every `spawnHours`. Orders: `hold`, `capture` (the nearest place of the player's) and `hunt` (the main leader). Wild creatures: every ten minutes one of ten squad places is looked at; if a squad moves there on the right ground, a creature may come, by luck. Persuading works once in a battle.

Greywatch has no walking encounters. Bait Bell can call a level-8 Dragon, Wyrm or Cockatrice there; `terrain: null` marks these summon-only entries. In the trial, Stonebow starts hidden, with a short hint near the eastern hills, and is discovered by passing close enough like other hidden towns.

## 6. Money, reputation and character

- Income at noon: `population x (match + morale) / 200 x (reputation + 150) / 200`, with `match = 100 - |leader's affinity - favour|`.
- Freeing a town: `(squad's alignment - morale - |affinity - favour|) / 20`. Losing a place: -5. Each noon past the deadline: -1. Winning: `deadline - noons + match / 20`, from -5 to 5.
- Kills: experience by level gap to the whole squad; charisma `(gap + 2) x 2` and alignment `gap + step` to the killer. Running away costs everybody 1 charisma. Kills by cards give experience to the main leader only.
- `game.changes` keeps the last 60 changes with cause and parts.
- 30,000 gold at the start (seen in play of the original). A temple brings back only the fallen of squads that stand in it. **Chosen:** revival costs three times the unit's cost; hired units are two levels below their leader and cost their deployment price.
- Destroying an entire enemy squad rolls a 10% chance for ordinary spoils, including a boss squad. Killing only its leader is insufficient.

Easy, Normal and Hard: enemy level -1, 0, +2; income 125, 100, 80 percent; lost reputation half, full, full.

## 7. Cards

Freeing a place for the first time draws one of 22 cards; the same card can come again. Its first effect works at once, on the squad that freed the place. The hand holds 14; a card that finds no room still has its first effect. Any number can be played in a battle. Sleep, charm, death and sun do nothing to named people, and a boss cannot be dismissed or turned round.

Fortune ends the fight by driving back only the enemy squad, leaving the player's squad in place.

## 8. The opening

Six cards ask one question each. Every answer gives 1 to 5 points to each of the four leader types; the highest decides. Compare sword with dark and ice with beast, keeping the first of each pair on a tie; compare the winners, then the losers, then the remaining middle pair, keeping the runner-up ahead on a middle tie. Equal totals give sword, ice, dark, beast. A seventh card moves the leader's stats by up to its `bonus`. All seven go into the hand. After the first map all three squads of the highest type join, two of the second, one of the third, and the reserve. Question wording is ours; the points of the World card are **chosen**, because the original's are a known fault. **Chosen:** where the hound stands in a squad with a giant, pending video confirmation.

## 9. Things

One piece of equipment each. Swords, spears, axes, staves, bows, necklaces, rings and bags confer their element on blows, reckless strikes and arrows; armour, helmets, gloves and shields do not. Spells and other special attacks keep their own elements. Consumables are used with `useItem`; `target` says which field it needs. 63 kinds fit in the bag, and things sell for half. Prices and effects are the original's; all 100 pieces of equipment are in. Seven are `rare`: they come only from events, never from chance finds. The travelling trader stays three hours.

Hiring Notice and Striped Claw require a selected squad with room, in camp or on the map, and place the recruit in its formation at the main leader's level minus two (minimum one). Hiring Notice keeps the original chances: Golem or Dragon together 30%, Fairy 30%, Demon 40%; if the large recruit cannot fit, a Fairy takes its place. Full squads refuse without consuming the item or rolling. Glass Squash grants Squash Head hiring only while its recipient is a Witch; the permission resumes on returning to that class.

Bridge Whistle cannot return the main leader's squad. Rally Drum needs no selected squad: it gathers the other eligible deployed squads around the deployed main leader. Ferry Token accepts only a discovered, liberated town still held by the player.

Dismissing a character returns their equipment to the bag. This is a deliberate comfort retained by the owner's decision, differing from the original's loss of equipped items.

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
