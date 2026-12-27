# Rules reference: 1993 real-time squad strategy

This is a study of how the rules of "Ogre Battle: The March of the Black Queen" (SNES and PlayStation) work, in our own words. Our game is an original one: it uses its own name, characters, factions, classes' names and looks, levels, art, story, text and music. Class labels below only identify which rule is meant; rename them. Named characters, maps, dialogue, item lore and the opening questions are left out on purpose, and the original's full stat table is summarised as bands so that we author our own numbers.

Marks: **[C]** confirmed (two sources, or an explicit data table or source code), **[S]** single source, **[U]** uncertain, conflicting or from memory. GameFAQs, StrategyWiki, the Fandom wiki and TV Tropes refused automated reading, so nothing here was checked against their pages; a few facts came from search extracts and are marked [S] or [U].

## 1. Classes

Sources: [RPGClassics class pages](https://shrines.rpgclassics.com/shrines/snes/ogrebattle/classes.shtml) and its [legend](https://shrines.rpgclassics.com/shrines/snes/ogrebattle/classes/legend.shtml); attack counts cross-checked with [Almar's class lists](https://almarsguides.com/retro/walkthroughs/snes/games/ogrebattle/misc/lists/classes-1-a-h/); recruiting from the [RPGClassics leader page](https://shrines.rpgclassics.com/shrines/snes/ogrebattle/leaders.shtml).

General rules:

- A class change needs a minimum level plus alignment (ALI) and usually charisma (CHA) inside a range; some need an item used on the character instead. [C]
- The two human trees have the most branches, and humans can change back to a lower class. [S, [Wikipedia](https://en.wikipedia.org/wiki/Ogre_Battle:_The_March_of_the_Black_Queen)]
- The row a character stands in fixes which attack it uses and how many times per battle. [C]
- A leader standing in a town or temple can recruit generic troops tied to its class, two levels below itself. A few leaders can recruit anywhere. [S]
- Costs are given as deployment + upkeep. The legend calls the figure a daily cost; reading the second number as upkeep is an inference. [U]

Requirement, attack and cost data is an explicit table at one site; attack counts are [C] except where noted, the rest [S]. "Pow" is the terrain number, which the source calls relative size: the member with the largest number sets the unit's terrain type. All humans are small.

### Human fighters

| Class | From | Lv | ALI | CHA | Item | Front | Back | Terrain (Pow) | Cost |
|---|---|---|---|---|---|---|---|---|---|
| Fighter | start | - | - | - | - | slash x2 | slash x1 | plains 3 | 100+20 |
| Knight | Fighter | 5 | 50+ | 50+ | - | slash x2 | slash x1 | plains 3 | 600+90 |
| Paladin | Knight | 15 | 70+ | 60+ | - | slash x3 | heal one x1 | plains 4 | 1100+170 |
| Wild Man | Fighter | 6 | 0-49 | 50+ | - | smash x2 | smash x1 | plains 3 | 400+50 |
| Evil One | Wild Man | 16 | 0-30 | 60+ | - | dark slash x2 | fire, one x2 | plains 4 | 900+130 |
| Samurai | Fighter | 7 | 50+ | 50+ | - | slash x2 | self-damaging strike x1 | plains 3 | 700+100 |
| Samurai Master | Samurai | 15 | 70+ | 60+ | - | slash x3 | self-damaging strike x1 | plains 4 | 1200+180 |
| Ninja | Fighter [U] | 6 [S] | ? | ? | - | thrown x3 | element, one x2 | forest 3 | 500+110 |
| Ninja Master | Ninja | 15 | 0-30 | 60+ | - | thrown x3 | element, all x1 | forest 4 | 1300+190 |
| Wizard | Fighter | 4 | 10-60 | 50+ | - | punch x2 | element, one x2 | plains 2 | 400+70 |
| Mage | Wizard | 10 | 10-35 | 60+ | - | punch x2 | element, all x1 | plains 2 | 800+150 |
| Sorcerer | Mage | - | - | - | yes | magic, one x2 | element, all x2 | plains 2 | 1200+180 |
| Lich | Sorcerer | - | - | - | yes | holy-type, one x3 | element, all x3 | plains 2 | 1900+250 |
| Doll Mage | Fighter | 5 | 30-70 | 50+ | - | doll x2 | acid, all x1 | plains 2 | 850+160 |
| Doll Master | Doll Mage | 14 | 50-80 | 60+ | - | doll x2 | acid, all x2 | plains 2 | listed 280+190, looks like a typo [U] |
| Beast Man | Fighter | 5 | 25-65 | 50+ | - | whip x2 | whip x2 | plains 3 | 350+50 |
| Beast Master | Beast Man | 12 | 10-50 | 60+ | - | whip x2 | whip x2 | plains 3 | 850+130 |
| Dragoner | Beast Master | - | - | - | yes | slash x2 | slash x2 | plains 3 | 1370+200 |
| Dragon Master | Dragoner | 20 | 40-60 | 65+ | - | slash x2 | ice, one x2 | plains 3 | 2000+250 |
| Werewolf | Fighter | - | - | - | yes | smash x3 | smash x3 | mountain 4 | 380+80 |
| Tiger Man | ? | - | - | - | yes | smash x2 | smash x2 | forest 4 | 720+120 |
| Vampire | Knight | - | - | - | yes | life drain x2 | charm x2 | forest 4 | 600+250 |

Special time rules: the vampire is active only at night and by day becomes a helpless coffin that does nothing and barely takes damage; the werewolf takes its beast form at night and is weak by day. [C]

### Human archers and casters

| Class | From | Lv | ALI | CHA | Item | Front | Back | Terrain (Pow) | Cost |
|---|---|---|---|---|---|---|---|---|---|
| Amazon | start | - | - | - | - | arrow x1 | arrow x2 | forest 3 | 100+30 |
| Valkyrie | Amazon | 5 | 35+ | 50+ | - | spear x2 | lightning, one x2 | forest 3 | 620+80 |
| Muse | Valkyrie | 15 | 70+ | 60+ | - | spear x2 | lightning x2 | snow 4 | 1350+210 |
| Witch | Amazon | 5 | 0-65 | 50+ | - | slap x2 | stun, all x2 | plains 2 | 510+70 |
| Cleric | Amazon | 4 | 50+ | 50+ | - | holy hit x2 | heal one x2 | plains 2 | 200+60 |
| Shaman | Cleric | 10 | 65+ | 65+ | - | holy hit x2 | heal one x3 | plains 2 | 450+100 |
| Monk | Shaman | 18 | 73+ | 73+ | - | holy hit x2 (one source x3) | heal all x2 | plains 2 | 700+110 |
| Princess | Amazon line [U] | - | - | - | yes | x2 | holy, all x1 | plains 3 | 2000+250 |

A widely repeated rule says a unit led by the Princess class gives every member one extra attack. [U, from memory; not found in a readable source]

### Beasts and non-humans

| Class | From | Lv | ALI | CHA | Front | Back | Terrain (Pow) | Size | Cost |
|---|---|---|---|---|---|---|---|---|---|
| Hawk Man | base | - | - | - | club x2 | club x2 (other source x1) | low sky 4 | S | 400+90 |
| Eagle Man | Hawk Man | 10 | 45+ | 50+ | club x2 | lightning x1 | low sky 4 | S | 700+140 |
| Raven Man | Eagle Man as listed; probably Hawk Man [U] | 12 | 0-55 | 50+ | club x2 | fire x1 | low sky 4 | S | 800+120 |
| Angel | base | - | - | - | holy x1 | holy, one x1 | low sky 2 | S | 300+50 |
| Cherub | Angel | 11 | 60+ | 55+ | holy x2 | holy, one x2 | low sky 2 | S | 800+130 |
| Seraph | Cherub | 22 | 80+ | 60+ | holy x2 | holy, all x1 | low sky 2 | S | 1300+210 |
| Imp | base | - | - | - | dark x2 | dark, one x1 | low sky 3 | S | 300+60 |
| Demon | Imp | 10 | 0-40 | 50+ | dark x2 | dark, one x2 | low sky 3 | S | 800+140 |
| Devil | Demon | 20 | 0-25 | 50+ | dark x2 | dark, all x1 | low sky 4 | S | 1300+220 |
| Faerie | base | - | - | - | slap x2 | buff ally's attack x1 | low sky 1 | S | 100+70 |
| Pixie | Faerie | 10 | 30-70 | - | slap x2 | buff ally x1 (other source x2) | low sky 1 | S | 400+170 |
| Sylph | Pixie | 20 | 40-60 | - | slap x2 | holy, all x1 | low sky 1 | S | 700+250 |
| Mermaid | base | - | - | - | stab x2 | ice, one x1 | water [U] | S | 900+130 |
| Nixie | Mermaid | 11 | 50+ | 50+ | stab x2 | ice, all x1 | water [U] | S | 1150+210 |
| Pumpkin | item or neutral | - | - | - | halve HP x1 | halve HP x1 | forest 2 | S | 100+20 |
| Greater Pumpkin | Pumpkin + item | - | - | - | halve HP x2 | halve HP x2 | forest 2 | S | 100+50 |
| Skeleton | base | - | - | - | slash x2 | slash x1 | plains 3 | S | 100+20 |
| Wraith | base | - | - | - | slash x3 | slash x2 (other source x1) | plains 3 | S | 350+50 |
| Ghost | base | - | - | - | dark x1 | dark x2 | low sky 2 | S | 100+20 |
| Phantom | base | - | - | - | dark x2 | dark x3 | plains 3 | S | 100+20 |
| Giant | base | - | - | - | club x3 | club x2 | plains 5 | L | 200+60 |
| Fire / Ice Giant | Giant | see note | see note | - | club x3 | element, one x2 | see note | L | 750+130 / 630+110 |
| Titan | Giant | 15 | 70+ | - | club x3 | wind x2 | plains 5 | L | 920+190 |
| Golem | base | - | - | - | punch x3 | punch x2 | plains 5 | L | 100+20 |
| Rock / Iron Golem | item [U] | - | - | - | punch x3 | punch x2 | mountain 5 / plains 5 | L | 600+70 / 1700+180 |
| Hellhound | base | - | - | - | bite x3 | fire x2 | mountain 5 | L | 100+30 |
| Cerberus | Hellhound | 13 | 0-60 | - | bite x3 | charm x2 | mountain 5 | L | 570+100 |
| Gryphon | base | - | - | - | charge x2 | wind, all x1 | high sky 5 | L | 200+50 |
| Cockatrice | Gryphon | 9 | 0-60 | - | charge x2 | petrify, one x2 | high sky 5 | L | 890+80 |
| Wyrm | base | - | - | - | tail x2 | tail x2 | high sky 6 | L | 850+170 |
| Wyvern | Wyrm | 13 | 0-55 | - | tail x2 | fire, one x2 | high sky 7 | L | 1700+210 |
| Octopus | base | - | - | - | tentacle x4 | tentacle x2 | water 8 | L | 300+50 |
| Kraken | Octopus | 12 | 55+ | - | tentacle x4 | flood, all x2 in water; plain hits on land | water 8 | L | 700+110 |
| Dragon | base | - | - | - | bite x2 | breath, one x2 | plains 6 | L | 850+100 |
| Red dragon line, 3 tiers | Dragon | 7 / 16 / 23 | 35-65 | - | bite x2; top tier fire x2 | fire x2; top tier hits all | mountain 7-8 | L | 1100 to 1700 |
| Silver dragon line, 3 tiers | Dragon | 7 / 17 / 24 | 65+ | - | bite x2; top tier cold x2 | cold x2; top tier hits all | snow 7-8 | L | 1400 to 2000 |
| Black dragon line, 2 tiers | Dragon | 7 / 15 | 0-35 | - | bite x2; then acid x2 | acid x2; then dark x2 | plains 7-8 | L | 300 (typo? [U]) to 1550 |
| Zombie dragon | black tier 2 + item | - | - | - | acid x2 | dark x2 | swamp 8 | L | 900+250 |

Giants: the two elemental branches need level 8 and level 10, one with ALI 0-40 and one with ALI 50-80. The two sources disagree on which giant is the low-alignment one, so choose freely. [U]

Undead have zero HP: no normal attack hurts them, and any holy attack, or healing magic turned on them, destroys them outright. [C]

### Enemy-only and unique classes

[Source](https://shrines.rpgclassics.com/shrines/snes/ogrebattle/classes/unique.shtml). The player's leader is a unique class with x2 in front (one variant x3) and x1 whole-unit magic in the back. [C] Elite sword classes attack x3 from the front; some join the player, others are bosses. [C] End bosses have far more actions, x5 or x6 from either row. [S] One boss pair has a joint attack that stops when one of them dies. [S] The last boss has over 400 HP and an instant-kill attack. [S]

### Stat model

- Stats: HP, STR (physical attack and defence), AGI (accuracy, evasion, speed), INT (magic), CHA, ALI, LUK, plus six resistances: physical, fire, ice, lightning, dark, holy. [C]
- Each class sets its own base and per-level gain for HP, STR, AGI and INT. [C] CHA, ALI and LUK do not grow by level. [S]
- Bands read off the table [S]. HP: most humans start near 70-90. Gain per level: casters +2 to +3, archers and healers +3 to +5, fighters +5 to +6, beasts +6 to +11, golems only +2. Undead 0.
- STR: about 35-45 and +1 for casters, 45-60 and +2 to +3 for fighters, 50-70 and +3 to +5 for beasts. AGI: large beasts 30-45, fliers and rogues 50-63 with +3 to +5. INT: casters 45-60 and +4, beasts 30-50 and +1 to +2.
- Because growth depends on the current class, the order and timing of promotion shapes the final character. Resistances sit mostly between 20 and 60. ALI pushes the dark and holy resistances apart: good characters shrug off holy and fear dark, evil ones the reverse. [C]

## 2. Battle

Sources: [RPGFan review 3](https://www.rpgfan.com/review/ogre-battle-the-march-of-the-black-queen-3/), [review 4](https://www.rpgfan.com/review/ogre-battle-the-march-of-the-black-queen-4/), [Hardcore Gaming 101](https://www.hardcoregaming101.net/ogre-battle/), [Almar abilities](https://almarsguides.com/retro/walkthroughs/snes/games/ogrebattle/misc/lists/abilities/), Wikipedia.

- A unit holds five small characters in two rows; a large one counts as two. So two large and one small is the heaviest mix. [C]
- Fights start when opposing units touch on the map and then play out by themselves. The player may change tactic, play a tarot card or retreat. [C]
- Turn order follows agility. [S] Each character acts as many times as its class and row allow, then the fight ends, so a fight normally lasts two or three passes. One source says "three rounds", another "one round"; the per-character count explains both. [C for the counts, U for the wording]
- Tactics: Best aims at the biggest threat, Strong at the most HP, Weak at the least HP, Leader at the enemy leader. They can be changed mid-fight. [C]
- Healers strike undead only when the tactic is not Strong. [S]
- Reach: no source describes front rows blocking attacks on the back row, and the Leader tactic implies any target can be picked. Front characters are commonly said to be hit more reliably. [U]
- Winner: if both sides survive, the side that dealt more damage wins. Damage from tarot cards does not count. [C for damage, S for cards] A draw pushes both units back. [S]
- The loser is knocked back on the map; the winner holds its ground. Knock-back distance is not documented. [C / U]
- Retreat always works, counts as a loss, and costs every member 1 CHA. [C]
- Leader dead, others alive: the unit stops taking orders and walks back to base to get a new leader, even if it won. [C]
- Everyone dead: the unit is gone. Dead characters can be revived by an item, or by paying about three times the deployment cost. [S]
- Boss fights: the boss's death ends the fight at once in the player's favour; if the boss lives, the boss's side wins. [C]
- Statuses: stun and sleep (skip actions), charm (fights for the other side), petrify, attack buff. [C]
- Day and night: high ALI fights better by day, low ALI by night. [C] Size of the bonus unknown. [U]
- Damage and hit formula: not found. Known inputs are STR against STR plus physical resistance for blows, INT against the matching resistance for magic, AGI and LUK for hitting and dodging. [S] Design our own from these.

## 3. Map

Sources: [RPGClassics strategy](https://shrines.rpgclassics.com/shrines/snes/ogrebattle/strategy.shtml), RPGFan, Hardcore Gaming 101, Wikipedia, [RetroAchievements guide](https://github.com/RetroAchievements/guides/wiki/Ogre-Battle:-March-of-the-Black-Queen-(SNES)).

- Real time, with day and night. Income and upkeep fall due once a day at noon. [C] Seconds per day not found. [U] Whole stages run from 30 minutes to 4 hours. [S]
- Up to ten units per side on the map at once. [C] The whole army is capped at about 96 to 100. [U]
- Units pay on deployment and again each day. [C]
- Terrain types: plains, forest, mountain, snow, swamp, water, low sky, high sky. A unit uses the type of its highest-Pow member, so one large flier carries the whole unit through the air. [S] High sky ignores terrain; low sky is slower but nearly as free. [U] Exact speeds not found. [U]
- Terrain also affects fighting: sea beasts are hard to kill in water and weak on land. [S]
- Walking into an enemy or neutral town frees it. Freeing a town or temple draws one tarot card. [C] An undefended town can be retaken by the enemy, which costs reputation. [C]
- Hidden towns, temples and buried treasure appear when a unit passes over them, or through an item that reveals one. [C] Treasure can be hunted again on revisits. [S]
- Units in towns recover HP slowly. Units in temples also gain ALI over time. [S] Rates not found. [U]
- Enemy units leave their base in a stream, tend to follow roads, and head for the player's towns and base. A town at a road junction near the enemy draws most attacks. [C] Bosses stay at base. [U]
- Win: beat the boss at the enemy base. Freeing towns is optional but affects income and reputation. [C]
- Lose: the main leader dies. [C] Losing the base: two sources say game over, one says only a reputation loss. [U]

## 4. Alignment, charisma, reputation, luck

Sources: [BoxerN's calculator](https://docs.google.com/spreadsheets/d/1r3tLjmlCbHe3RTOnB8GVTyE_3S8J7WaKYfKthRLXksg/edit), RetroAchievements guide, RPGClassics strategy and [forum](https://discourse.rpgclassics.com/t/ogre-battle/14987?page=3). Direction of each rule is [C]; the exact numbers are [S], one worked calculator.

Only the character who lands the killing blow changes. Let `d = enemy level - killer level`.

- **Charisma** change = `2d + 4`, limited to -8..+8. So an equal-level kill gives +4, one level below +2, two below 0, three below -2, six or more below -8. Retreat: -1 to each member.
- **Alignment** change = `d + t`, where `t` depends on killer ALI minus victim ALI: 30 or more +3, 20 to 29 +2, 10 to 19 +1, 0 to 9 0, -1 to -10 -1, -11 to -20 -2, lower -3. No limit on the level part. Stats stay in 0..100.
- In effect: killing stronger or more wicked enemies makes a character better, while killing weaker or saintly ones makes it worse. Overpowered kills ruin both stats quickly. Good characters also drift further good, and evil ones further evil.
- Some guides add that the victim's CHA matters; the calculator has no such term. [U]
- Tarot attack kills count for the main leader. [S]

**Reputation** is one hidden-number bar for the whole army, read in thirds: low, medium, high. [S]

- Up: freeing towns with a high-ALI, high-CHA unit; some cards; some story choices. [C]
- Down: freeing with low ALI (worse with low CHA); losing towns; taking too long on a stage, because repeated tribute looks like oppression; some cards and choices. [C]
- Size per town, and whether the leader or the unit average is used: not found. [U]
- Ordinary battles do not change it directly. [S, search extract]

**Luck** affects dodging and probably critical results; it changes through cards and items only. [S]

## 5. Tarot

Sources: [RPGClassics tarot](https://shrines.rpgclassics.com/shrines/snes/ogrebattle/tarot.shtml), [Almar tarot](https://almarsguides.com/retro/walkthroughs/snes/games/ogrebattle/misc/lists/tarot-cards/). All [C] unless noted. The 22 cards are the traditional public-domain set; use our own art and effect names.

| Card | When drawn | In battle |
|---|---|---|
| Fool | LUK +1 | removes all enemies but the leader |
| Magician | INT +1 | fire on all |
| Priestess | ALI +1 | heals 50 HP each |
| Empress | CHA +1 or +2 [U] | large or full heal |
| Emperor | CHA +2 | one extra action each |
| Hierophant | ALI +2 | sleep on all |
| Lovers | reputation +2 | enemies hit each other |
| Chariot | STR +2 | heavy physical hit on all |
| Strength | STR +1 | defence up |
| Hermit | INT +2 (one source 1-2) | lightning on all |
| Fortune | reputation -3..+3 | enemy unit leaves, no winner |
| Justice | HP +1 | ice on all |
| Hanged Man | STR -1 | enemy defence down |
| Death | reputation -2 | kills enemies; one source says those below half HP |
| Temperance | reputation +2 | cures statuses |
| Devil | reputation -1 (or -2) | dark damage on all |
| Tower | ALI -2 | earthquake; misses fliers |
| Star | AGI +1 | agility up |
| Moon | clock jumps to midnight | swaps enemy rows |
| Sun | clock jumps to noon | hurts low-ALI characters on both sides; kills undead |
| Judgment | HP +2 | holy damage on all; kills undead |
| World | later draws on this stage apply to all deployed units | shields from magic |

Drawn stat bonuses go to the unit that freed the town. [S] Cards are kept and spent once each. [U]

### Opening questions

Source: [aus101/OgreBattle code](https://github.com/aus101/OgreBattle) [C, explicit code tables].

- Six cards are drawn from 22; each asks one question with three answers. Every answer gives 1 to 5 points to each of four leader types. The highest total decides the type; ties go to a fixed order. The original Super Famicom release uses other values for some cards.
- The second and third highest totals influence the starting units.
- A seventh bonus card shifts starting stats, each by a random amount from zero up to that card's limit (up to about 8).
- The four types are sword (x3 in front, self-damaging back strike), ice, lightning and dark, each with a one-use back-row spell on the whole enemy unit. Types differ in base stats. [C for the types, S for details]
- Exact starting armies per type: not found. [U]

## 6. Experience and levels

Every member present gains experience even if only one lands the kill. [S, RetroAchievements] 100 points per level, with more for stronger enemies, is commonly stated but was not verified. [U] Levels raise stats by the current class's gains and unlock classes. [C] An item raises one level directly. [C] Whether the dead or the losing side gain experience: not found. [U]

## 7. Economy

Sources: [RPGClassics items](https://shrines.rpgclassics.com/shrines/snes/ogrebattle/items.shtml), [Almar items](https://almarsguides.com/retro/walkthroughs/snes/games/ogrebattle/misc/lists/items/).

- Income: a fixed sum per freed town each noon, differing by town, plus a large bonus for finishing a stage. [S] Spending: deployment, daily upkeep, items, revival. [C]
- Shops are in towns. Healing items restore 50 or 100 HP to one character, or 100 to a unit. Permanent boosts exist for every stat. Others: level up, revive, send a unit home, warp to a freed town, jump to noon, reveal a hidden town or treasure. [C]
- Known prices [S]: level up 13,600; reveal a town 36,000; reveal treasure 25,000. Small healing items cost a few hundred at most. [U]
- Each character carries one piece of equipment, which adds stats, resistances and sometimes an element. [U on the limit]
- Neutral encounters: moving units randomly meet wild creatures that fit the terrain. A quick button press at the start tries to recruit them, and it can fail. [C] Odds not found. [U]
- Killing part of a unit sends it back to refill at a friendly town. [S]

## 8. Campaign structure

- 25 main stages plus 4 hidden ones and 1 bonus stage reached by a special start name. [C] Hidden stages open by finding portals on other maps while carrying a key item. [S]
- The world map offers several open stages at a time after the first few, and the game can be finished without clearing them all. [C] Exact unlock graph not recorded here, since our map should be our own.
- Cleared stages can be revisited for shops, treasure and training; each boss is beaten once. [C]
- Special recruits, as a mechanism, need one or more of: visiting a given town or temple; reputation in a given third; main leader's ALI or CHA in a range; a carried item; another recruit present; paying money; sparing or refusing a beaten boss. Some join only a disgraced army, and good and evil recruits can exclude each other. [C]
- Endings: Wikipedia says 13, the RetroAchievements guide lists 10. [U] They depend on reputation third, the main leader's ALI and CHA, which key recruits are present, and whether a set of key treasures was collected. [C]

## 9. Interface

Sources: [Almar controls](https://almarsguides.com/retro/walkthroughs/snes/games/ogrebattle/misc/controls/), RPGFan, Hardcore Gaming 101.

- Screens: world map, army organisation (unit formation, class change, items), stage map, unit list, town, tarot draw, battle. [C]
- Stage map: small unit icons, towns, temples, two bases, a clock and a reputation bar, with zoom in and out. A confirm press gives a destination or starts a fight; X opens the menu, L the unit list, R zooms. [C for controls, U for the clock and bar placement]
- Battle: a side view with both formations facing each other, HP on show, and one button that pauses for tactics, tarot and retreat. [C for the button, U for layout details]
- Saving: SNES between stages only; PlayStation also during a stage. [C] The PlayStation version draws each unit's planned path. [S]

## Most important for the feel

1. Fights resolve themselves; the player's skill is in building units and choosing who meets whom.
2. Row placement changes both the attack and the number of actions.
3. A short, fixed number of actions, then damage totals decide who is pushed back.
4. Kill the leader and the unit is out of the fight, even if it wins.
5. The map never stops: daily tribute, upkeep and advancing enemies all press at once.
6. Good conduct is a resource: who strikes the killing blow and who frees the town both matter.
7. Overpowered units spoil their own morals, so levels must be spread around.
8. Every freed town gives a card: a small boost now and a powerful single use later.
9. One big flier or beast sets how the whole unit moves, so transport is part of unit design.
10. A nonlinear campaign with hidden towns, conditional recruits and endings that judge conduct, not just victory.
