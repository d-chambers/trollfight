# Rules reference: 1993 real-time squad strategy

This is a study of how the rules of "Ogre Battle: The March of the Black Queen" (SNES and PlayStation) work, in our own words. Our game is an original one: it uses its own name, characters, factions, classes' names and looks, levels, art, story, text and music. Class labels below only identify which rule is meant; rename them. Named characters, maps, dialogue, item lore and the opening questions are left out on purpose, and so is any stage-by-stage content. Numbers are recorded as plain facts in our own layout.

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
| Mermaid | base | - | - | - | stab x2 | ice, one x1 | water 2 | S | 900+130 |
| Nixie | Mermaid | 11 | 50+ | 50+ | stab x2 | ice, all x1 | water 2 | S | 1150+210 |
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

Giants: the good branch needs level 10 and ALI 50-80 (starts at ALI 70, terrain snow 5); the evil one needs level 8 and ALI 0-40 (starts at 27, terrain mountain 5). RPGClassics calls the good one Fire; Almar gives the evil numbers to Fire. The numbers agree, only the names are swapped. [C for numbers, U for names]

Undead have zero HP: no normal attack hurts them, and any holy attack, or healing magic turned on them, destroys them outright. [C]

### Enemy-only and unique classes

[Source](https://shrines.rpgclassics.com/shrines/snes/ogrebattle/classes/unique.shtml). The player's leader is a unique class with x2 in front (one variant x3) and x1 whole-unit magic in the back. [C] Elite sword classes attack x3 from the front; some join the player, others are bosses. [C] End bosses have far more actions, x5 or x6 from either row. [S] One boss pair has a joint attack that stops when one of them dies. [S] The last boss has over 400 HP and an instant-kill attack. [S]

### Stat model

- Stats: HP, STR (physical attack and defence), AGI (accuracy, evasion, speed), INT (magic), CHA, ALI, LUK, plus six resistances: physical, fire, ice, lightning, dark, holy. [C]
- Each class sets its own base and per-level gain for HP, STR, AGI and INT. [C] CHA, ALI and LUK do not grow by level. [S]
- Because growth depends on the current class, the order and timing of promotion shapes the final character. Resistances sit mostly between 20 and 60. ALI pushes the dark and holy resistances apart: good characters shrug off holy and fear dark, evil ones the reverse. [C]

### Starting values and growth

`a+b` is base value plus average gain per level. Resistances run physical, fire, ice, lightning, dark, holy. CHA, ALI and LUK are starting values. Source for this whole table: [RPGClassics class pages](https://shrines.rpgclassics.com/shrines/snes/ogrebattle/classes.shtml), an explicit data table, **[S]** except that Fighter, Amazon, Giant, Mermaid, Nixie, Greater Pumpkin and the evil giant branch match [Almar](https://almarsguides.com/retro/walkthroughs/snes/games/ogrebattle/misc/lists/classes-1-a-h/) **[C]** (evil giant: except its fire and ice resistances, below).

| Class | HP | STR | AGI | INT | CHA | ALI | LUK | Resist P/F/I/L/D/H |
|---|---|---|---|---|---|---|---|---|
| Fighter | 77+5 | 45+2 | 47+2 | 40+1 | 46 | 50 | 45 | 44/36/40/34/40/40 |
| Knight | 76+5 | 49+3 | 52+2 | 44+1 | 55 | 62 | 50 | 47/39/43/37/34/46 |
| Paladin | 67+6 | 56+3 | 56+2 | 45+2 | 62 | 78 | 50 | 53/41/46/40/26/54 |
| Wild Man | 71+6 | 52+3 | 53+2 | 41+1 | 54 | 41 | 54 | 48/43/38/36/46/34 |
| Evil One | 74+6 | 58+3 | 57+2 | 42+2 | 58 | 23 | 62 | 54/46/40/39/55/25 |
| Samurai | 86+5 | 50+3 | 54+2 | 51+2 | 56 | 61 | 47 | 46/32/37/34/39/51 |
| Samurai Master | 96+5 | 55+3 | 59+2 | 54+2 | 64 | 79 | 54 | 52/34/35/37/21/69 |
| Ninja | 76+4 | 46+3 | 50+3 | 50+2 | 47 | 38 | 48 | 45/50/44/43/43/37 |
| Ninja Master | 77+5 | 51+3 | 52+4 | 55+3 | 56 | 22 | 56 | 47/52/46/45/68/2 |
| Wizard | 86+2 | 37+1 | 51+1 | 45+4 | 50 | 45 | 50 | 20/32/32/37/45/35 |
| Mage | 81+2 | 38+1 | 49+1 | 45+4 | 55 | 35 | 48 | 24/34/35/38/51/29 |
| Sorcerer | 73+3 | 39+1 | 47+1 | 55+4 | 60 | 21 | 45 | 28/36/38/39/59/21 |
| Lich | 88+2 | 35+1 | 46+2 | 59+4 | 62 | 9 | 42 | 100/100/100/100/100/10 |
| Doll Mage | 78+3 | 40+1 | 54+2 | 53+3 | 52 | 53 | 47 | 28/44/39/27/37/43 |
| Doll Master | 78+3 | 38+1 | 57+2 | 57+3 | 58 | 69 | 42 | 26/47/41/29/21/59 |
| Beast Man | 85+5 | 51+3 | 47+2 | 38+1 | 50 | 45 | 43 | 44/28/31/35/46/34 |
| Beast Master | 79+5 | 53+4 | 49+2 | 36+1 | 56 | 33 | 46 | 48/27/35/39/55/25 |
| Dragoner | 83+4 | 48+3 | 51+2 | 49+2 | 55 | 50 | 58 | 43/26/54/40/40/40 |
| Dragon Master | 85+3 | 52+3 | 53+3 | 51+2 | 63 | 50 | 65 | 45/22/58/47/40/40 |
| Werewolf (night) | 79+6 | 53+3 | 54+3 | 44+1 | 31 | 38 | 49 | 71/72/77/78/92/11 |
| Tiger Man | 77+6 | 59+4 | 58+3 | 45+1 | 28 | 36 | 52 | 74/76/71/75/94/14 |
| Vampire (night) | 45+4 | 42+3 | 45+2 | 61+4 | 50 | 19 | 62 | 82/78/85/48/80/10 |
| Vampire (day coffin) | 45+4 | 42+3 | 45+2 | 61+4 | 50 | 19 | 2 | 100 in all six |
| Amazon | 83+4 | 42+2 | 50+3 | 52+2 | 46 | 50 | 48 | 38/32/36/43/38/42 |
| Valkyrie | 81+4 | 45+2 | 52+3 | 54+3 | 53 | 54 | 52 | 42/34/44/52/32/48 |
| Muse | 76+4 | 48+3 | 55+3 | 56+3 | 62 | 75 | 64 | 46/38/52/60/15/65 |
| Witch | 80+3 | 38+1 | 49+2 | 58+4 | 53 | 47 | 67 | 25/30/28/31/48/50 |
| Cleric | 87+4 | 41+2 | 54+1 | 52+3 | 57 | 65 | 49 | 24/23/21/25/25/55 |
| Shaman | 83+4 | 43+2 | 57+2 | 58+4 | 64 | 76 | 53 | 28/27/25/27/18/62 |
| Monk | 74+4 | 45+2 | 61+2 | 61+4 | 68 | 87 | 56 | 32/31/29/29/10/70 |
| Princess | 70+2 | 37+1 | 48+2 | 57+4 | 72 | 81 | 63 | 27/21/22/25/20/65 |
| Hawk Man | 87+5 | 45+2 | 55+3 | 52+1 | 40 | 50 | 42 | 39/36/40/44/40/40 |
| Eagle Man | 86+6 | 49+2 | 60+4 | 58+2 | 60 | 66 | 56 | 42/39/43/80/34/56 |
| Raven Man | 95+6 | 52+2 | 62+4 | 55+2 | 55 | 31 | 48 | 40/70/46/47/69/21 |
| Angel | 70+4 | 40+2 | 43+2 | 50+3 | 50 | 65 | 50 | 27/39/40/37/35/55 |
| Cherub | 71+4 | 45+2 | 46+2 | 55+4 | 60 | 76 | 54 | 31/42/44/41/24/66 |
| Seraph | 76+4 | 49+2 | 49+3 | 60+4 | 70 | 87 | 57 | 35/45/48/45/17/77 |
| Imp | 68+5 | 45+2 | 45+2 | 48+3 | 50 | 25 | 48 | 44/37/44/38/55/35 |
| Demon | 69+6 | 49+3 | 48+3 | 53+3 | 60 | 15 | 52 | 47/40/49/44/65/25 |
| Devil | 70+6 | 56+3 | 51+3 | 58+4 | 70 | 5 | 55 | 53/42/52/48/86/4 |
| Faerie | 48+3 | 38+2 | 52+4 | 49+4 | 25 | 50 | 62 | 30/20/23/28/40/50 |
| Pixie | 56+3 | 43+2 | 57+5 | 53+4 | 37 | 55 | 65 | 32/28/25/26/40/55 |
| Sylph | 64+4 | 40+3 | 63+5 | 47+4 | 49 | 60 | 68 | 35/36/27/22/30/60 |
| Mermaid | 93+5 | 49+2 | 52+2 | 51+3 | 53 | 57 | 44 | 29/26/52/21/43/48 |
| Nixie | 85+5 | 51+3 | 55+3 | 57+4 | 57 | 74 | 41 | 34/31/60/23/47/62 |
| Pumpkin | 98+3 | 45+2 | 45+2 | 31+1 | 0 | 45 | 72 | 33/11/37/34/5/38 |
| Greater Pumpkin | 88+4 | 50+3 | 48+3 | 37+2 | 0 | 18 | 82 | 60/37/56/64/69/22 |
| Skeleton | 0+0 | 43+3 | 42+2 | 32+1 | 0 | 0 | 55 | immune; holy destroys |
| Wraith | 0+0 | 51+4 | 57+3 | 50+4 | 0 | 0 | 55 | immune; holy destroys |
| Ghost | 0+0 | 35+2 | 57+3 | 50+4 | 0 | 0 | 48 | immune; holy destroys |
| Phantom | 0+0 | 45+2 | 62+3 | 53+4 | 0 | 0 | 50 | immune; holy destroys |
| Giant | 89+7 | 54+3 | 40+2 | 30+2 | 33 | 50 | 44 | 48/42/37/41/40/40 |
| Giant, good branch | 94+8 | 57+4 | 38+3 | 37+2 | 38 | 70 | 48 | 52/80/15/54/35/60 |
| Giant, evil branch | 75+8 | 59+4 | 49+3 | 36+2 | 36 | 27 | 47 | 57/5/80/37/54/32 |
| Titan | 85+8 | 62+4 | 45+3 | 40+3 | 47 | 75 | 41 | 54/47/39/52/15/80 |
| Golem | 45+2 | 56+4 | 31+1 | 30+2 | 20 | 50 | 39 | 69/38/63/61/55/43 |
| Rock Golem | 53+2 | 60+4 | 32+1 | 30+2 | 30 | 55 | 40 | 43/33/48/53/55/5 |
| Iron Golem | 67+2 | 63+4 | 33+2 | 30+2 | 48 | 73 | 45 | 82/41/81/72/63/90 |
| Hellhound | 87+6 | 51+3 | 59+3 | 32+3 | 17 | 44 | 51 | 46/49/40/37/58/22 |
| Cerberus | 83+7 | 56+4 | 62+4 | 48+4 | 23 | 30 | 53 | 51/52/40/36/65/15 |
| Gryphon | 80+7 | 50+2 | 58+4 | 37+1 | 30 | 45 | 53 | 43/33/48/53/55/5 |
| Cockatrice | 74+6 | 54+3 | 63+4 | 42+1 | 40 | 36 | 55 | 46/37/3/57/64/26 |
| Wyrm | 92+8 | 58+4 | 47+3 | 31+1 | 30 | 42 | 47 | 45/47/39/38/48/32 |
| Wyvern | 89+9 | 63+4 | 51+3 | 36+1 | 37 | 30 | 49 | 43/35/3/42/50/20 |
| Octopus | 78+9 | 51+3 | 38+2 | 47+1 | 20 | 50 | 50 | 64/54/53/20/50/50 |
| Kraken | 86+10 | 57+4 | 47+2 | 50+1 | 20 | 57 | 50 | 67/59/58/17/43/57 |
| Dragon | 93+8 | 60+4 | 37+2 | 42+1 | 40 | 50 | 50 | 52/50/46/47/44/44 |
| Red tier 1 | 91+9 | 62+4 | 40+2 | 44+2 | 50 | 50 | 50 | 54/58/44/60/44/44 |
| Red tier 2 | 87+10 | 67+4 | 43+2 | 48+3 | 53 | 50 | 53 | 59/67/25/63/48/48 |
| Red tier 3 | 80+11 | 61+5 | 47+3 | 44+4 | 57 | 50 | 56 | 62/86/11/67/51/51 |
| Silver tier 1 | 95+9 | 64+4 | 38+2 | 46+2 | 52 | 71 | 50 | 53/28/58/64/37/66 |
| Silver tier 2 | 90+10 | 69+4 | 41+3 | 50+3 | 62 | 77 | 51 | 57/23/69/66/27/71 |
| Silver tier 3 | 83+11 | 63+5 | 45+3 | 46+4 | 67 | 82 | 53 | 61/11/88/69/17/76 |
| Black tier 1 | 97+9 | 65+4 | 36+2 | 43+2 | 48 | 29 | 50 | 55/49/51/69/64/35 |
| Black tier 2 | 86+10 | 70+4 | 39+3 | 47+3 | 51 | 23 | 48 | 59/53/54/76/69/30 |
| Zombie dragon | 78+11 | 64+5 | 43+4 | 53+3 | 47 | 0 | 63 | 73/79/78/86/83/15 |

Doubtful cells [U]: Rock Golem holy 5, Gryphon holy 5, Pumpkin dark 5, Wyvern and Cockatrice ice 3 look like dropped digits. Rock Golem and Gryphon print the same six resistances, so one may be a copying slip. Evil giant branch: Almar gives fire 80, ice 15, the reverse of RPGClassics. Bases are not values at level 1 of an advanced class: how base and level combine is not stated.

Leaders and special classes, from [Almar](https://almarsguides.com/retro/walkthroughs/snes/games/ogrebattle/misc/lists/classes-2-h-r/) **[S]**. That page does not say which leader block belongs to which type; three attacks marks A as the sword type, and the rest is a guess (B dark or ice, C lightning, D ice or dark) [U].

| Class | HP | STR | AGI | INT | CHA | ALI | LUK | Resist P/F/I/L/D/H | Actions front/back |
|---|---|---|---|---|---|---|---|---|---|
| Leader A | 77+7 | 49+4 | 50+2 | 43+2 | 50 | 50 | 50 | 47/40/44/35/40/40 | 3/1 |
| Leader B | 95+6 | 39+2 | 57+2 | 58+4 | 50 | 45 | 50 | 28/40/46/39/45/35 | 2/1 |
| Leader C | 78+6 | 43+3 | 56+2 | 54+3 | 50 | 65 | 50 | 35/32/30/47/25/55 | 2/1 |
| Leader D | 76+8 | 50+3 | 55+3 | 52+2 | 50 | 45 | 50 | 45/28/56/52/40/40 | 2/1 |
| Elite guest swordsman | 230+6 | 177+3 | 155+2 | 148+2 | 58 | 50 | 63 | 70/56/58/62/50/50 | 3/1 |
| Boss, warrior type | 275 | 212 | 185 | 181 | 64 | 72 | 50 | 53/41/46/40/26/54 | 5/5 |
| Boss, sovereign type | 287 | 146 | 184 | 247 | 69 | 45 | 63 | 35/40/38/41/58/40 | 5/5 |

Hire and upkeep: the `first+second` cost in the class tables above. Which number is hiring, deployment or upkeep is not stated clearly [U]. The three dragon lines in full [S]: red 1100+150, 1350+200, 1700+250; silver 1400+160, 1650+230, 2000+250; black 300+150 (probably a typo for a four-digit number), 1550+210.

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
- A seventh bonus card shifts starting stats, each by a random amount from zero up to that card's limit. The PlayStation version also adds 1 to STR, AGI and INT of every unit leader. [S]
- The four types are sword (x3 in front, self-damaging back strike), ice, lightning and dark, each with a one-use back-row spell on the whole enemy unit. Types differ in base stats. [C for the types, S for details]
- Exact starting armies per type: not found. [U]

Bonus-card limits, from [the code](https://github.com/aus101/OgreBattle/blob/main/ogrebattle/tarot/pojo/TarotBonusCardStats.java) [C]. Magician, Priestess and World rows were matched by name; the others assume the usual card order with Fool next to last [U].

| Card | HP | STR | AGI | INT | CHA | ALI | LUK |
|---|---|---|---|---|---|---|---|
| Magician | -4 | -8 | -2 | 8 | 3 | -8 | 5 |
| Priestess | 3 | -2 | 1 | -3 | 4 | 5 | -3 |
| Empress | 5 | 2 | 3 | 4 | 7 | 3 | 7 |
| Emperor | 7 | 5 | 4 | 2 | 7 | 4 | 3 |
| Hierophant | 3 | -5 | -3 | 4 | 2 | -5 | -3 |
| Lovers | 4 | 2 | -3 | -4 | 3 | 7 | 4 |
| Chariot | 7 | 3 | 7 | -5 | 6 | 7 | -5 |
| Strength | 4 | 7 | 3 | -7 | 2 | 3 | -7 |
| Hermit | -4 | -2 | -3 | 7 | 5 | 7 | 2 |
| Fortune | -4 | -5 | 7 | -2 | 4 | 6 | -1 |
| Justice | 2 | 2 | 3 | 4 | 2 | 7 | 1 |
| Hanged Man | -3 | -7 | -4 | 5 | 6 | 7 | -1 |
| Death | -5 | -3 | -4 | -1 | 2 | -7 | 7 |
| Temperance | 1 | 1 | 1 | -1 | 1 | -1 | -1 |
| Devil | 3 | 7 | 1 | -5 | 4 | -7 | -2 |
| Tower | -4 | 3 | -7 | 5 | 5 | -1 | -2 |
| Star | 2 | 4 | 7 | 1 | 2 | 3 | 7 |
| Moon | -3 | -2 | -4 | 5 | 2 | 6 | 7 |
| Sun | 4 | 3 | -4 | 5 | 3 | 7 | 1 |
| Judgment | -1 | -2 | -3 | -1 | 7 | 2 | -1 |
| Fool | -4 | -3 | -2 | -4 | 3 | -3 | -2 |
| World | -4 | 7 | -7 | 7 | 1 | -7 | -7 |

Battle numbers for cards: healing is 50 HP each for the Priestess [C]; Death takes those below half HP [S]. No source gives damage for the attack cards.

## 6. Experience and levels

Every member present gains experience even if only one lands the kill. [S, RetroAchievements] 100 points per level, with more for stronger enemies, is commonly stated but was not verified. [U] Levels raise stats by the current class's gains and unlock classes. [C] An item raises one level directly. [C] Whether the dead or the losing side gain experience: not found. [U]

## 7. Economy

Sources: [RPGClassics items](https://shrines.rpgclassics.com/shrines/snes/ogrebattle/items.shtml), [Almar items](https://almarsguides.com/retro/walkthroughs/snes/games/ogrebattle/misc/lists/items/).

- Income: a fixed sum per freed town each noon, differing by town, plus a large bonus for finishing a stage. [S] Spending: deployment, daily upkeep, items, revival. [C]
- Shops are in towns. Healing items restore 50 or 100 HP to one character, or 100 to a unit. Permanent boosts exist for every stat. Others: level up, revive, send a unit home, warp to a freed town, jump to noon, reveal a hidden town or treasure. [C]
- Prices by function [S, RPGClassics]: raise one level 13,600; reveal a hidden town 36,000; reveal a treasure 25,000; break castle walls 100. Class-change items: undead 30,000; magic staff 16,800; dragon 20,000; vampire 62,000 (match to the item inferred [U]); tiger man 3,600. Trade treasures run from 8,400 to 417,900, most between 30,000 and 200,000. Quest items are priced at a token 10.
- Prices of healing, revival, warp and stat-boost items, and the size of the boosts: not found. [U]
- Weapons [S, [RPGClassics](https://shrines.rpgclassics.com/shrines/snes/ogrebattle/weapons.shtml)], as price and STR bonus: sword 300-248,000, +3 to +24; axe 12,300-37,300, +11 to +18; spear 4,200-34,500, +7 to +14; claw 720-4,680, +5 to +8; bow 660-1,780, +3 to +7; staff 500-1,200, about +4; hammer 8,800, +12; glaive 13,700, +12; mace 7,100, +2; whip 2,100, +6; dagger 150, +3. Some change INT by -16 to +14. Each has one of six elements.
- Protection [S, [RPGClassics](https://shrines.rpgclassics.com/shrines/snes/ogrebattle/armor.shtml)]: body armour 450-32,000, physical +3 to +16; shield 1,200-67,000, physical +6 to +19; accessory 720-53,000, mostly one resistance +3 to +23. Many trade a bonus for a loss of 3 to 16 elsewhere.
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

## Numbers we need but could not find

Each needs a best guess, shown to the owner as such.

1. Damage formula for blows and for magic, and the random spread.
2. Hit and dodge formula, critical hits, and what Luck adds.
3. Size of the day and night bonus, and of terrain bonuses in battle.
4. Damage of each attack card, and strength and duration of the defence, agility and sleep effects.
5. Healing amount of the healer classes; damage taken by the self-damaging strikes; chances of stun, charm, petrify and recruit.
6. How base stats and level combine, including after a class change.
7. Experience per kill, per fight and per level, and whether losers and the dead get any. (100 per level is unverified.)
8. Real seconds per game day, and lengths of day and night.
9. Speed of each movement type on each terrain, and knock-back distance.
10. HP and ALI recovered per hour in towns and temples.
11. Income per town, clearing bonus, starting money.
12. Which cost number is hiring, deployment and upkeep; three cost cells that look like typos (Doll Master, black dragon tier 1, and the vampire's day form at 1600+250).
13. Prices of healing, revival, warp and stat items, and the size of the stat boosts.
14. Reputation gained or lost per town, the ALI and CHA thresholds, the cost per slow day, and the starting value.
15. Neutral encounter odds and which creatures appear on which terrain.
16. Enemy spawn timing, unit count and level curve.
17. Starting army for each leader type; which leader stat block is dark, ice or lightning.
18. Point values of the opening answers were not copied; we write our own questions and points.
19. Army size cap (96 or 100), Ninja and Princess requirements, and level required for the item-made golems.
20. Whether losing the base ends the stage, and whether there are 10 or 13 endings.
