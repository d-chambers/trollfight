# Trollfight game design

Owner: Systems Designer. Shapes are in `src/core/types.js`; numbers live in `src/data/` and this document explains the rules that use them. If a table here and a data file differ, the data file wins and the difference is a bug to report. Names of actions and items may be changed by Narrative; ids may not.

Rounding: work in full precision, round to the nearest integer only where a rule says so. Every random draw uses the seeded generator. "Roll p%" succeeds when `random * 100 < p`.

## 1. The core loop

1. **Camp.** Build squads, buy, hire, promote, then start the open map. Interesting because the best equipment, the most units and the best promotions cannot all be afforded, and every unit used in one squad is missing from another.
2. **Map, in real time with pause.** Deploy squads from the base for money, march, free towns for income and reputation, hold what is held, and reach the commander. Interesting because each extra squad costs upkeep every noon, day and night favour different squads, and a squad sent forward is a squad not guarding the base.
3. **Battle, automatic.** The player chose the squad, its formation and its tactic beforehand, and can change tactic, play a card or retreat during the fight. The side that dealt more damage wins and holds the ground.
4. **Aftermath.** Experience, alignment, charisma and reputation move according to who did what. Then camp again, with a changed army.

Three tensions run through it: strong leaders free towns well but should not be risked in front; finishing off weak enemies is the fastest experience and the surest way to a darker troll; money spent on a sixth squad is money not spent on promotions' items.

## 2. Units

### Stats

| Stat | Does |
| --- | --- |
| `hp` | Maximum hit points. |
| `str` | Melee damage, half of ranged damage. |
| `vit` | Defence against melee and ranged. |
| `int` | Magic damage, healing, status chance and resistance to status. |
| `men` | Defence against magic. |
| `agi` | Turn order and evasion of melee and ranged. |
| `dex` | Accuracy, critical hits, half of ranged damage. |
| `alignment` 0-100 | Power by day and night, promotions, how towns take to a liberator. |
| `charisma` 0-100 | As leader: squad power and liberation. Promotions. |
| `luck` 0-100, normally 50 | A small shift to `agi` and `dex` in battle. Changed only by cards, items and characters. |

### Creating a unit

A generic unit of class C at level L has `stat = round(base + growth * (L - 1))` for each stat, plus a personal roll of -1, 0 or +1 on `str`, `vit`, `int`, `agi` and `dex` (player army and neutral recruits only; enemies have none). Alignment and charisma are the class values, each shifted by a random integer from -6 to +6 for player recruits. A character uses the class numbers, then adds `CharacterDef.stats`; its alignment, charisma, luck and level are its own.

### Levels

- 100 experience is one level. Experience above 100 carries over; several levels can come at once. Maximum level 30, where experience stays at 0.
- On level-up each stat grows by the class growth. The whole part is certain; the fraction is the chance of one more (2.4 is +2, and +3 on 40%). Current `hp` rises by the same amount as maximum `hp`. Charisma rises by 1 on every third level (levels 3, 6, 9 and so on).
- Leaving a map with victory: every living unit more than 3 levels below the Hearthlord gains 200 experience once. This keeps reserves usable.

### Experience from a battle

Each unit alive at the end gets, rounded to an integer and capped at 200:

`(won ? 24 : 12) * m(averageEnemyLevel) + sum over each enemy felled (killer ? 44 : 24) * m(enemyLevel)`, with `m(level) = clamp(1 + 0.2 * (level - unitLevel), 0.1, 2)`

Both parts shrink as a unit outgrows its enemies: at 5 levels above them a win is worth a tenth, and 5 levels below, double. One squad that fights everything soon stops gaining, while late arrivals catch up quickly.

A draw counts as lost. An enemy raised and felled again counts once. Fallen units get nothing. Damage by cards has no killer, so everyone gets the 24 share. Enemies get nothing.

**The bench learns too.** Every living player unit that was not in the battle gets `exp.bench` 0.2 of the rounded average gained by those who were, times `m(averageEnemyLevel)` for its own level. Reserves and second squads stay within reach of the first; a unit far above the enemy gains almost nothing.

### Alignment and charisma

Applied after a battle to player units, then clamped to 0-100.

| Event | Who | Change |
| --- | --- | --- |
| Felled an undead | the killer | alignment +1 |
| Felled a living enemy with alignment 36-64 | the killer | alignment -1 |
| Felled a living enemy with alignment 65 or more | the killer | alignment -2 |
| Felled a living enemy with alignment 35 or less | the killer | alignment +1 |
| Felled an enemy 3 or more levels below | the killer | a further alignment -1, charisma -1 |
| Felled an enemy above own level | the killer | charisma +1 |
| Won, against an enemy average level at least equal to the squad's | the leader | charisma +1 |
| Retreated | the leader | charisma -1 |
| A town or temple freed for the first time with reputation gain | the leader | charisma +1, alignment +1 |

At most 3 points of alignment change by kills per unit per battle. Neutral beasts have no alignment effect.

### Alignment by day and night

Day is `dawnHour` 6 to `duskHour` 18. `D` is +1 by day and -1 by night. `str` and `int` are multiplied by

`light = 1 + D * (0.10 * (alignment - 50) / 50 + (day_blood ? 0.05 : 0) - (night_blood ? 0.05 : 0))`

So a paleling (alignment 20, `night_blood`) is at 0.89 by day and 1.11 by night, and a hearthmother (68, `day_blood`) is the reverse at 1.09 and 0.91.

### Final battle stats

The simulation puts final numbers in `BattleUnit.stats`, in this order:

1. Own stats, plus `ItemDef.stats` of everything worn.
2. `str` and `int` times `light`, times `lead`, then rounded. `lead = 1 + (leaderCharisma - 50) / 600`, plus 0.02 if the leader has `banner`. The leader gets it too.
3. `agi` and `dex` plus `round((luck - 50) / 5)`.

The minimum of any stat is 0 (`hp` 1). This is fixed at the start of battle, so the leader's bonus stays if he falls; his loss is punished separately (section 3).

### Reputation

One number, 0 to 100, starting at 50.

| Cause | Change |
| --- | --- |
| Town or temple freed for the first time | +2, +1 or -1 by `fit`, below |
| A site freed before is retaken by the enemy (`lostSite`) | -2 |
| The player takes that site back | what losing it cost, returned |
| Main map won (in the map's `onWin`) | +3 |
| Hearthlord falls in battle | -2, setback |
| Upkeep cannot be paid at noon | -1, setback |
| Mornings of days 7, 8 and 9 on a main map (`deadlines`) | -2 each, setback |
| Story choices | as written in the scenes, -8 to +7 |
| Cards `devil`, `world` | -3, +3 |

**Setbacks** are misfortune, not choice. All of them together cost at most `reputation.setbackLimit` 6 on one map, counted in `MapState.setbacks`. An ordinary player who is as slow as possible on all three maps still ends at about 50 - 18 + 9 + 18 (towns) + 4 (story) = 63, above the `hearth` line. Choices, badly matched liberators and towns left in enemy hands are not capped.

**Near the top it gets harder.** From `reputation.softCap` 70 on, every gain is halved, rounding down. Giving back what a lost site cost is exempt.

`fit = 100 - abs(leader.alignment - site.alignment) + (leader.charisma - 50) / 2`. At `fitGreat` 88 or more it is a great match, from `fitGood` 72 a good one, below that a poor one. The scene shown is the cold one if reputation is under 40. Alignments of towns run from 18 to 94, so each suits some squads and not others: more than a quarter of the pairs of named leaders and towns are poor. Base sites have no fit and give nothing.

**Who frees a town matters.** The grade is kept for the map (`SiteState.fit`) and can be seen before a squad is sent:

| Grade | Fit | Reputation | Income there | Cards from a town | Hiring there |
| --- | --- | --- | --- | --- | --- |
| great | 88 or more | +3 | 150% | 2 | 50% |
| good | 72 to below 88 | +2 | 125% | 2 | 80% |
| poor | below 72 | 0 | 90% | 1 | 120% |

The numbers are `economy.fitIncome`, `reputation.fitCards` and `economy.fitHire`. A good match is a reward; a poor one is a smaller reward, not a trap. With harsher grades, first-try wins on `map3` fell by about 28 points.

What it unlocks: recruits (section 9), shop price (below 30: +20%; 70 or more: -10%, both for buying only), and endings (section 11). The HUD always shows a word with the number on hover: 0-29 "feared", 30-44 "doubted", 45-59 "tolerated", 60-79 "welcomed", 80-100 "sung about, badly". The word turns gold at 60, the `hearth` line, and red below 30, the `crown` line.

## 3. Battle

### Grid and large units

The grid is 3 rows by 3 columns. A small unit covers one cell. A large unit covers `(row, col)` and `(row, col + 1)`, so its `col` is 0 or 1; it uses two of the five slots. In every rule below, "in column c" is true for a large unit if either of its cells is in c, and "in a row" is plain. A row or column attack hits a large unit once. Two large units and one small unit fill a squad, and need different rows.

### Rounds

A battle has up to 3 rounds. Each unit starts with `actionsLeft` equal to the `count` of its row. At the start of a round, order every living unit with actions left by `agi + random * 12`, highest first; ties by unit id. Each acts once, using one action. The battle ends after round 3, when one side has no living units, on a retreat, or on an `end` card. `rules.maxTurns` is 40, a safety limit that a legal battle (30 at most) never reaches. A unit raised mid-round acts from the next round if it has actions left. Attack counts are therefore 1 to 3, and a unit with 1 acts only in round 1.

### A unit's turn

In order: spend the action; if poisoned take 6% of maximum hp, never below 1; if stunned remove stun and skip; if asleep, roll 35% to wake, otherwise skip; if charmed remove charm and make a `cudgel` attack of power 80 on a random living squadmate (cannot miss or crit; skip if alone); otherwise perform the row's action.

### Tactics

A tactic scores every living enemy and the action takes the highest; ties by lowest unit id. `expected(t)` is damage before random and critical, times hit chance. For area attacks it is summed over everything hit. A column attack also chooses between a large target's two columns.

| Tactic | Score | Good for |
| --- | --- | --- |
| `best` | sum of `min(expected damage, target hp) * hit chance` | Winning on damage. |
| `weak` | fewest blows to fell: `-ceil(hp / damage) * 1000 / hitPercent` | Reducing the enemy's actions. Better as levels rise. |
| `strong` | threat times the share of the target's hp this blow removes. Threat is attacking stat times `max(power, 60)%` times actions per battle. Melee considers only uncovered targets if there are any. | Taking apart large units and commanders. |
| `leader` | the leader, always. Single-target attacks have accuracy -8. If the leader is down, as `best`. | Routing a squad for good, at the cost of losing more exchanges. |

Healing, buffs and raising ignore tactics. The player changes tactic at any time; it applies from the next turn.

### Cover

A unit is **covered** while a living squadmate stands in a nearer row in one of its columns. Melee can choose any enemy, but against a covered one accuracy is -15 and damage x0.7. Ranged and magic ignore cover. A large unit covers both of its columns. This is the reason to put a fighter in front of every archer.

### Hitting

- Melee and ranged: `accuracy + 0.6 * (dex - target.agi)`
- Magic, status and raise-as-attack: `accuracy + 0.3 * (int - target.int)`
- Then: covered melee -15, `leader` tactic -8, own leader fallen -5. Clamp to 25-98. A sleeping or stunned target is hit at 100 before the clamp, minus those penalties.

### Damage

`raw = stat * power / 100`, where stat is `str` for melee, `(str + dex) / 2` for ranged and `int` for magic and status.

`damage = 1.35 * raw * raw / (raw + defence)`, where defence is the target's `vit` for melee and ranged, `men` for magic and status.

Then multiply by all that apply and round, minimum 1:

| Factor | When |
| --- | --- |
| `1 - resist[element] / 100` | always; negative resist is weakness |
| `1 - terrainDefence / 100` | target is in the defending squad |
| 0.7 | melee on a covered target |
| 1.2 | attacker is inspired |
| 0.8 | attacker is weakened |
| 1.15 | target is weakened |
| 0.8 | target is shielded |
| 0.9 | attacker's leader has fallen (1.1 instead with `zeal`) |
| 1.2 | `beast_friend` or `doll_friend` applies |
| 1.25 | `rage` applies |
| 0.7 | the blow was taken by a `shield_allies` unit |
| random 0.9 to 1.1 | always |
| 1.5 | critical; melee and ranged only |

Critical chance is `4 + 0.15 * max(0, dex - 20)` percent, +8 with `keen`. Damage is capped at the target's remaining hp, both when applied and when counted.

The element is the action's. Physical attacks (`element: 'physical'`) take the weapon's element if it has one. A unit with `channel` uses its weapon's element for magic, or else its accessory's, or else the action's.

### Status effects

A status is rolled only when the blow lands and the target survives: `chance = statusChance + 0.4 * (int - target.int)`, halved by `steadfast` or `steady`, clamped to 2-90; `unmoved` is immune. One of each at a time; a new one refreshes. All end with the battle.

| Status | Effect | Lasts |
| --- | --- | --- |
| `poison` | 6% of maximum hp at the start of each own turn, never fatal. Counts for the other side. | battle |
| `sleep` | Turn skipped; 35% to wake at each turn. Any damage wakes. | until woken |
| `stun` | Next turn lost. | one turn |
| `charm` | Next turn is an attack on a squadmate. The damage counts for the other side. | one turn |
| `weaken` | Deals x0.8, takes x1.15. | battle |
| `shielded` | Takes x0.8. Only cards give it. | 2 rounds |
| `inspired` | Deals x1.2. | battle |

### Healing, buffs, raising

- **Heal.** `one`: the living ally with the lowest hp share below 90%, `round(int * power% * random(0.95 to 1.05) + 6)`. `all`: every living ally when at least one is below 90%, same with +2 instead of +6. If nobody needs it, the action becomes a light magic attack of power 60, accuracy 92, on one enemy chosen by tactic. This is how souptenders fight the risen.
- **Buff.** Inspires the nearest row that has another living, uninspired ally with actions left. If there is none, it becomes `brick` at power 60.
- **Raise.** Once per caster per battle: the first fallen small undead ally (lowest id) not yet raised and not `burned` stands with 35% hp, keeping its actions left. Otherwise, a magic attack on one enemy with the action's power, element and accuracy.
- Living units are never raised in battle.

### Who wins

Each side's score is the hp it removed, plus 75% of the hp it healed, rounded to a whole point for each heal. Card damage counts. So does poison. Raising does not. Annihilation wins outright. Otherwise the higher score wins, and equal scores are a draw. The UI must show both scores all through the battle.

### Leaders

When a leader falls the squad deals x0.9 damage and has -5 accuracy for the rest of the battle, whatever the result. What happens afterwards is in section 5.

### Retreat

Allowed for the player from the end of round 1, once per battle, and it always works. The battle ends at once and counts as lost, the enemy side's damage standing. The leader loses 1 charisma. Enemies do not retreat.

### After the battle

1. Apply hp. An undead with `unquiet` that fell but is not `burned` (its last hit was not fire or light) gets up with 25% hp, if anyone in its squad is still standing.
2. Experience, alignment, charisma. Drops and gold if the enemy squad is destroyed, or finished for good (section 5).
3. **Pushback.** The loser is driven 3 tiles directly away from the winner, at 8 tiles an hour, stopping early at terrain it cannot enter. In a draw both go 1.5 tiles. A pushed squad cannot be ordered or attacked and loses its path. A squad on a site it holds can still be pushed off, and the winner then takes the site if it steps on it.
4. **Recovery.** Neither squad can be fought until `map.recoverHours` 0.5 after the slide (`readyTick`), without exception. The beaten squad cannot capture or besiege for `map.captureRest` 3 hours (`captureTick`), and its count of lost battles goes up.
5. A squad with no living members leaves the map. The player's returns to camp and can be redeployed when somebody in it is revived.

### Abilities

| Code | Rule |
| --- | --- |
| `shield_allies` | When a living squadmate in the same row and next column, or directly behind in the same column, is the target of a single-target melee or ranged attack: 35% to take it instead, at x0.7. Not while asleep or stunned. The first eligible shielder by id rolls; one roll per attack. |
| `rage` | x1.25 damage below half hp. |
| `keen` | +8% critical chance. |
| `steadfast`, `steady` | Status chance against it is halved. |
| `unmoved` | Immune to status and to the `swap` card effect. |
| `channel` | Magic takes the element of the weapon or accessory. |
| `banner` | As leader: +2% squad `str` and `int`. |
| `beast_friend` | While alive, squadmates tagged `beast` deal x1.2. Does not stack. |
| `doll_friend` | The same for `construct`. |
| `zeal` | Leader fallen: deals x1.1 instead of x0.9. |
| `unquiet` | Gets up after battle, see above. |
| `day_blood`, `night_blood` | 5% stronger by day or night, and weaker otherwise. |

## 4. Classes and actions

`(2)` marks a large unit. `both` classes also serve the Parade, with the same numbers.

### Hearthfolk classes

| Class | Base hp/str/vit/int/men/agi/dex | Growth per level | Move | Cost | Hire | Align | Cha |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `bridgehand` | 96/30/14/12/7/20/20 | 6/1.5/0.5/0.5/0.2/1/1 | foot | 20 | 60 | 50 | 45 |
| `slinger` | 80/25/11/14/9/27/28 | 4.8/1.2/0.4/0.6/0.2/1.4/1.4 | forest | 20 | 60 | 50 | 45 |
| `mudcaller` | 70/16/6/30/19/18/18 | 4.2/0.7/0.3/1.6/0.6/0.9/0.9 | foot | 30 | 90 | 45 | 42 |
| `souptender` | 74/17/7/28/17/19/19 | 4.5/0.8/0.3/1.5/0.5/1/1 | foot | 30 | 90 | 62 | 52 |
| `tollwarden` | 114/33/23/12/8/18/20 | 7/1.6/0.6/0.5/0.2/0.8/1 | heavy | 40 | 180 | 55 | 45 |
| `ragemaw` | 112/34/14/10/4/20/20 | 7/1.9/0.6/0.3/0.1/1/1 | mountain | 40 | 160 | 42 | 40 |
| `stonefist` | 106/33/14/15/13/25/24 | 6.4/1.6/0.55/0.8/0.3/1.4/1.3 | mountain | 35 | 150 | 52 | 45 |
| `duskblade` | 86/31/13/14/10/28/29 | 5.4/1.5/0.5/0.7/0.25/1.7/1.6 | forest | 45 | 180 | 36 | 42 |
| `beastkeeper` | 104/31/15/14/9/22/24 | 6/1.5/0.5/0.6/0.2/1.2/1.2 | forest | 35 | 150 | 55 | 48 |
| `gravedancer` | 110/35/18/18/12/28/29 | 6.4/1.9/0.65/1/0.35/1.5/1.6 | forest | 80 | 800 | 26 | 42 |
| `thornbow` | 86/27/13/14/10/31/32 | 5.2/1.5/0.5/0.7/0.25/1.7/1.7 | forest | 50 | 220 | 55 | 46 |
| `stiltwader` | 92/29/14/16/12/30/26 | 5.5/1.5/0.5/0.7/0.3/1.6/1.4 | water | 40 | - | 52 | 46 |
| `hedgewitch` | 74/16/7/32/20/20/20 | 4.8/0.8/0.35/2/0.65/1.3/1.1 | water | 45 | 180 | 42 | 42 |
| `stormcaller` | 74/16/7/34/23/20/20 | 4.4/0.7/0.3/1.9/0.7/1/1 | foot | 80 | 800 | 48 | 44 |
| `hearthmother` | 82/17/9/32/23/21/20 | 5/0.8/0.3/1.8/0.6/1.1/1.1 | foot | 70 | 700 | 68 | 56 |
| `banneret` | 120/35/24/18/15/20/23 | 7/1.8/0.65/1/0.35/1.1/1.2 | heavy | 90 | 900 | 65 | 62 |
| `dollwright` | 76/16/8/32/20/20/19 | 4.6/0.8/0.3/1.6/0.55/1/1 | foot | 45 | 200 | 48 | 42 |
| `hearthlord` | 112/31/18/26/17/23/23 | 6.6/1.5/0.5/1.3/0.45/1.2/1.2 | foot | 0 | - | 55 | 58 |
| `mossback` (2) | 205/36/22/8/4/15/18 | 14/2.1/0.7/0.3/0.2/0.8/1.1 | water | 50 | 220 | 50 | 30 |
| `bridgewyrm` (2) | 200/36/23/32/13/17/19 | 13/2/0.7/1.8/0.35/1/1 | mountain | 80 | 360 | 45 | 40 |
| `cragling` (2) | 215/36/29/4/0/8/12 | 15/2.3/0.75/0.2/0.3/0.6/1 | heavy | 55 | 240 | 50 | 20 |
| `gloomgriff` (2) | 178/34/17/14/9/28/28 | 12.5/2/0.6/0.6/0.3/1.3/1.3 | air | 75 | 340 | 55 | 40 |
| `barrow_giant` (2) | 230/40/21/8/3/11/14 | 14/1.9/0.65/0.3/0.1/0.7/0.9 | mountain | 85 | - | 40 | 35 |

| Class | Front / middle / back | Resist % | Abilities |
| --- | --- | --- | --- |
| `bridgehand` | `cudgel` x2 / `cudgel` x1 / `brick` x1 | none | none |
| `slinger` | `sling_swat` x1 / `sling_stone` x2 / `sling_stone` x2 | none | none |
| `mudcaller` | `staff_poke` x1 / `mudbolt` x1 / `mudbolt` x2 | none | `channel` |
| `souptender` | `hot_ladle` x1 / `good_soup` x1 / `good_soup` x2 | light 20 | none |
| `tollwarden` | `toll_hammer` x2 / `toll_hammer` x1 / `brick` x1 | none | `shield_allies` |
| `ragemaw` | `wild_axe` x3 / `wild_axe` x2 / `bellow` x1 | none | `rage` |
| `stonefist` | `knuckles` x3 / `knuckles` x2 / `ground_slap` x1 | none | `steadfast` |
| `duskblade` | `two_knives` x2 / `two_knives` x2 / `dusk_darts` x2 | dark 15 | `keen`, `night_blood` |
| `beastkeeper` | `goad` x2 / `long_whip` x1 / `long_whip` x1 | none | `beast_friend` |
| `gravedancer` | `grave_step` x3 / `grave_step` x2 / `black_furrow` x1 | dark 30, light -20 | `keen`, `night_blood` |
| `thornbow` | `sling_swat` x1 / `thorn_arrow` x2 / `thorn_arrow` x3 | none | `keen` |
| `stiltwader` | `stilt_kick` x2 / `stand_over` x1 / `stand_over` x2 | none | none |
| `hedgewitch` | `broom` x1 / `sharp_hex` x2 / `drowse_hex` x2 | dark 20 | none |
| `stormcaller` | `staff_poke` x1 / `skybreak` x1 / `skybreak` x2 | none | `channel` |
| `hearthmother` | `hearthlight` x1 / `great_soup` x2 / `table_for_all` x2 | light 40, dark 10 | `day_blood` |
| `banneret` | `lance` x2 / `short_lance` x2 / `rally_horn` x1 | light 20 | `shield_allies`, `banner`, `day_blood` |
| `dollwright` | `mallet` x1 / `acid_flask` x1 / `acid_pot` x2 | none | `doll_friend` |
| `hearthlord` | `bridge_blade` x2 / `bridge_cut` x2 / `ember_hand` x2 | none | `steadfast` |
| `mossback` | `gore` x2 / `short_gore` x2 / `mudquake` x1 | earth 20, fire -15 | none |
| `bridgewyrm` | `wyrm_bite` x2 / `breath_line` x2 / `breath_wide` x1 | fire 40, frost -20 | `channel` |
| `cragling` | `boulder_fist` x2 / `boulder_fist` x2 / `lobbed_rock` x1 | physical 10, storm -20, earth 30 | `steadfast` |
| `gloomgriff` | `talons` x2 / `dive` x2 / `wingstorm` x1 | earth 50, storm -20 | none |
| `barrow_giant` | `uprooted_tree` x2 / `tree_reach` x2 / `barrow_stone` x1 | none | none |

`hearthlord` rows are replaced by the leader type (section 8).

### Parade classes

| Class | Base hp/str/vit/int/men/agi/dex | Growth per level | Move | Cost | Hire | Align | Cha |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `paleling` | 84/29/12/6/3/13/15 | 5.4/1.45/0.5/0.3/0.1/0.6/0.8 | snow | 10 | - | 20 | 15 |
| `pale_guard` | 108/32/23/8/6/13/16 | 6.8/1.6/0.55/0.4/0.15/0.7/0.9 | snow | 35 | - | 15 | 25 |
| `candlebearer` | 78/17/7/29/19/18/18 | 4.6/0.8/0.3/1.5/0.5/1/1 | snow | 45 | - | 35 | 50 |
| `drummer` | 86/24/11/18/11/20/20 | 5.2/1.2/0.4/0.9/0.3/1/1 | snow | 35 | - | 35 | 45 |
| `mourner` | 62/14/5/30/20/22/20 | 3.8/0.6/0.2/1.6/0.55/1.2/1.1 | snow | 45 | - | 10 | 20 |
| `pale_bell` | 104/26/22/26/14/12/16 | 6.2/1.3/0.6/1.4/0.4/0.6/0.8 | snow | 45 | - | 25 | 40 |
| `bonewagon` (2) | 215/37/24/4/1/9/14 | 14/1.8/0.65/0.2/0.1/0.5/0.8 | snow | 70 | - | 10 | 10 |
| `paradesman` | 100/31/16/14/9/20/20 | 6.3/1.6/0.55/0.6/0.2/1/1 | foot | 25 | - | 40 | 45 |
| `parade_marshal` | 150/35/23/24/17/23/24 | 9/1.7/0.6/1.2/0.4/1.1/1.2 | snow | 100 | - | 35 | 65 |
| `white_king` (2) | 400/44/30/40/26/24/28 | 14/1.2/0.45/1.2/0.4/0.8/1 | snow | 0 | - | 50 | 90 |

| Class | Front / middle / back | Resist % | Abilities |
| --- | --- | --- | --- |
| `paleling` | `cold_hands` x2 / `cold_hands` x1 / `cold_reach` x1 | light -50, fire -25, frost 30, dark 50 | `unquiet`, `steady`, `night_blood` |
| `pale_guard` | `halberd` x2 / `halberd_reach` x2 / `cold_reach` x1 | light -40, fire -15, frost 30, dark 50 | `unquiet`, `steady`, `night_blood`, `shield_allies` |
| `candlebearer` | `taper` x1 / `candle_rite` x2 / `candle_rite` x2 | dark 30 | none |
| `drummer` | `drumstick` x1 / `keep_step` x2 / `keep_step` x2 | none | none |
| `mourner` | `cold_touch` x1 / `wail` x1 / `wail` x2 | physical 40, light -60, dark 60, frost 30 | `steady`, `night_blood` |
| `pale_bell` | `bell_swing` x2 / `bedtime_bell` x1 / `bedtime_bell` x2 | light -40, fire -20, dark 40 | `steady` |
| `bonewagon` | `trample` x2 / `trample` x1 / `bone_hail` x1 | light -35, fire -35, frost 30, dark 50 | `steady`, `night_blood` |
| `paradesman` | `pike` x2 / `long_pike` x2 / `hurled_torch` x1 | none | `zeal` |
| `parade_marshal` | `marshal_mace` x3 / `marshal_mace` x2 / `order_of_march` x2 | none | `banner`, `steadfast` |
| `white_king` | `pale_sceptre` x3 / `long_winter` x3 / `call_the_roll` x3 | physical 10, frost 60, dark 30, light -10, fire -10 | `banner`, `steady`, `unmoved` |

### Actions

| Action | Kind | Element | Power | Accuracy | Area | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `cudgel` | melee | physical | 100 | 88 | one | - |
| `brick` | ranged | physical | 70 | 84 | one | - |
| `sling_swat` | melee | physical | 80 | 88 | one | - |
| `sling_stone` | ranged | physical | 80 | 84 | one | - |
| `staff_poke` | melee | physical | 80 | 88 | one | - |
| `mudbolt` | magic | earth | 85 | 92 | one | - |
| `hot_ladle` | melee | fire | 130 | 88 | one | - |
| `good_soup` | heal | light | 100 | 92 | one | - |
| `great_soup` | heal | light | 110 | 92 | one | - |
| `table_for_all` | heal | light | 70 | 92 | all | - |
| `toll_hammer` | melee | physical | 105 | 88 | one | - |
| `wild_axe` | melee | physical | 88 | 82 | one | - |
| `bellow` | status | physical | 35 | 92 | row | weaken 60% |
| `knuckles` | melee | physical | 80 | 88 | one | - |
| `ground_slap` | ranged | earth | 75 | 84 | one | - |
| `two_knives` | melee | physical | 100 | 88 | one | - |
| `dusk_darts` | ranged | physical | 78 | 84 | one | poison 30% |
| `grave_step` | melee | physical | 87 | 88 | one | - |
| `black_furrow` | ranged | dark | 65 | 90 | row | - |
| `thorn_arrow` | ranged | physical | 85 | 84 | one | - |
| `broom` | melee | physical | 85 | 88 | one | weaken 40% |
| `sharp_hex` | magic | dark | 55 | 92 | one | stun 75% |
| `drowse_hex` | magic | dark | 42 | 92 | row | sleep 42% |
| `skybreak` | magic | storm | 40 | 92 | all | - |
| `hearthlight` | magic | light | 75 | 92 | row | - |
| `goad` | melee | physical | 95 | 88 | one | - |
| `long_whip` | ranged | physical | 85 | 84 | one | - |
| `lance` | melee | physical | 120 | 88 | one | - |
| `short_lance` | melee | physical | 105 | 88 | one | - |
| `rally_horn` | buff | light | 0 | 92 | row | inspired 100% |
| `mallet` | melee | physical | 95 | 88 | one | - |
| `acid_flask` | magic | earth | 75 | 92 | one | weaken 60% |
| `acid_pot` | magic | earth | 58 | 92 | column | weaken 55% |
| `bridge_blade` | melee | physical | 110 | 88 | one | - |
| `bridge_cut` | melee | physical | 95 | 88 | one | - |
| `ember_hand` | magic | fire | 53 | 92 | row | - |
| `sky_finger` | magic | storm | 105 | 92 | one | - |
| `stone_word` | magic | earth | 72 | 92 | column | - |
| `dusk_word` | magic | dark | 38 | 92 | row | weaken 30% |
| `gore` | melee | physical | 175 | 88 | one | - |
| `short_gore` | melee | physical | 145 | 88 | one | - |
| `mudquake` | ranged | earth | 95 | 88 | row | - |
| `wyrm_bite` | melee | physical | 170 | 88 | one | - |
| `breath_line` | magic | fire | 85 | 92 | column | - |
| `breath_wide` | magic | fire | 100 | 92 | row | - |
| `boulder_fist` | melee | physical | 160 | 88 | one | - |
| `lobbed_rock` | ranged | physical | 125 | 84 | one | - |
| `talons` | melee | physical | 175 | 88 | one | - |
| `dive` | ranged | physical | 140 | 84 | one | - |
| `wingstorm` | ranged | storm | 95 | 88 | row | - |
| `uprooted_tree` | melee | physical | 75 | 80 | row | - |
| `tree_reach` | melee | physical | 68 | 78 | row | - |
| `barrow_stone` | ranged | physical | 130 | 84 | one | - |
| `cold_hands` | melee | physical | 100 | 88 | one | - |
| `cold_reach` | melee | physical | 80 | 88 | one | - |
| `halberd` | melee | physical | 105 | 88 | one | - |
| `halberd_reach` | melee | physical | 90 | 88 | one | - |
| `taper` | melee | fire | 130 | 88 | one | - |
| `candle_rite` | raise | dark | 80 | 92 | one | - |
| `drumstick` | melee | physical | 90 | 88 | one | - |
| `keep_step` | buff | physical | 0 | 92 | row | inspired 100% |
| `cold_touch` | magic | dark | 75 | 92 | one | charm 30% |
| `wail` | magic | dark | 45 | 92 | row | weaken 45% |
| `trample` | melee | physical | 110 | 84 | column | - |
| `bone_hail` | ranged | physical | 110 | 84 | one | - |
| `pike` | melee | physical | 100 | 88 | one | - |
| `long_pike` | melee | physical | 85 | 88 | one | - |
| `hurled_torch` | ranged | fire | 70 | 84 | one | - |
| `marshal_mace` | melee | physical | 100 | 88 | one | - |
| `order_of_march` | magic | frost | 50 | 92 | row | - |
| `pale_sceptre` | melee | physical | 95 | 88 | row | - |
| `long_winter` | magic | frost | 48 | 92 | all | - |
| `call_the_roll` | raise | dark | 70 | 92 | one | - |
| `plain_light` | magic | light | 60 | 92 | one | - |
| `candle_bolt` | magic | dark | 80 | 92 | one | - |
| `idle_brick` | ranged | physical | 60 | 84 | one | - |
| `stilt_kick` | melee | physical | 100 | 88 | one | - |
| `stand_over` | buff | earth | 0 | 92 | all | shielded 100% |
| `bell_swing` | melee | physical | 100 | 84 | one | - |
| `bedtime_bell` | status | dark | 30 | 92 | all | sleep 35% |

### Promotions

| From | To | Level | Alignment | Charisma | Item |
| --- | --- | --- | --- | --- | --- |
| `bridgehand` | `tollwarden` | 4 | 45-100 | 40 | - |
| `bridgehand` | `ragemaw` | 4 | 0-50 | 0 | - |
| `bridgehand` | `stonefist` | 4 | 40-100 | 35 | - |
| `bridgehand` | `duskblade` | 4 | 0-45 | 0 | - |
| `bridgehand` | `beastkeeper` | 4 | 30-100 | 40 | - |
| `slinger` | `thornbow` | 8 | 30-100 | 40 | - |
| `slinger` | `duskblade` | 4 | 0-45 | 0 | - |
| `slinger` | `hedgewitch` | 4 | 0-55 | 0 | - |
| `slinger` | `beastkeeper` | 4 | 30-100 | 40 | - |
| `slinger` | `stiltwader` | 8 | 30-100 | 0 | `long_stilts` |
| `mudcaller` | `stormcaller` | 9 | 0-100 | 40 | - |
| `mudcaller` | `dollwright` | 6 | 20-100 | 0 | - |
| `mudcaller` | `hedgewitch` | 4 | 0-55 | 0 | - |
| `souptender` | `hearthmother` | 9 | 60-100 | 50 | - |
| `tollwarden` | `banneret` | 10 | 55-100 | 55 | `old_banner` |
| `ragemaw` | `gravedancer` | 10 | 0-35 | 0 | `grave_ribbon` |
| `duskblade` | `gravedancer` | 10 | 0-35 | 0 | `grave_ribbon` |

Promotion is allowed in camp and, on a map, for units that are not deployed. All conditions are minimums or ranges on the unit itself; an item is used up. On changing class, add `newClass.base - oldClass.base` to every own stat, keep level, experience, alignment and charisma, and keep the hp share. Growth from then on is the new class's. A unit may also return to the class it came from in the table, on the same terms and with no requirement, so a mistake can be undone (the item is not refunded). Equipment that no longer fits returns to the store. Large units have no promotions. Alignment and charisma are needed only at the moment of change.

Strong classes ask for different trolls: `gravedancer` wants a killer of the living (35 or less), `banneret` and `hearthmother` want a kind one, so one army rarely gets all of them.

## 5. The map

Paths in code font below, such as `map.pushDistance`, are under `content.rules`.

### Clock

`ticksPerHour` 200, so an hour is 10 seconds and a day 4 minutes at normal speed; the UI offers 1x, 2x and 4x and pause with orders allowed. Maps start on day 1 at hour 8. The clock stops for battles and dialogue. There is no fatigue: wounds, daylight and upkeep already limit how long a squad can stay out, and a fourth meter would hide them.

### Movement

Speed in tiles per hour is `map.moveSpeed[type]` times the terrain percent of the tile under the squad's centre. A road or bridge replaces the terrain.

| | foot | heavy | forest | water | snow | mountain | air |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `map.moveSpeed` | 2.2 | 1.8 | 2.2 | 2.0 | 1.9 | 2.0 | 2.6 |
| road, bridge | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| plain | 80 | 75 | 80 | 70 | 80 | 75 | 100 |
| farm | 65 | 55 | 70 | 60 | 65 | 65 | 100 |
| forest | 45 | 35 | 80 | 40 | 45 | 55 | 100 |
| hill | 45 | 35 | 50 | 35 | 45 | 85 | 100 |
| mountain | 0 | 0 | 0 | 0 | 0 | 50 | 100 |
| marsh | 35 | 20 | 40 | 85 | 35 | 30 | 100 |
| shallows | 25 | 15 | 30 | 100 | 30 | 25 | 100 |
| water | 0 | 0 | 0 | 80 | 0 | 0 | 100 |
| snow | 45 | 35 | 45 | 40 | 90 | 55 | 100 |
| stone | 100 | 100 | 90 | 80 | 100 | 90 | 100 |

**Squad movement type**, using living members only: if it has a large unit that does not fly, that unit's type (with two, the one slower on plain; ties by lower unit id). Otherwise, if it has a `gloomgriff`, `air`. Otherwise the leader's. So one gloomgriff carries three small trolls, but not a cragling.

Paths take the quickest route for the squad's type. A squad whose type changes on the way plans its route again, or stops with the event `routeLost` if there is none. If a squad's type changes while it stands somewhere it cannot enter (its gloomgriff died over a lake), it moves at `map.stuckSpeed` 20% over forbidden tiles until it reaches a legal one, and pathfinding allows forbidden tiles at that cost for such a squad only. The same allowance applies to pushed and routed squads. No squad can be stranded.

### Deploying, upkeep and recall

- Up to 5 slots a squad, `maxDeployed` 8 squads on a map, `maxUnits` 40 in the army, counting the fallen; trolls who join in the story may exceed it.
- A squad's cost is the sum of `cost` of its living members. **A squad containing the Hearthlord costs nothing, ever.** This is the floor that keeps a bankrupt player in the game.
- Deploy at any base the player owns, paying the cost at once. Squads must have a living leader.
- At `economy.payHour` 12 each day, first income arrives from every owned site (from `economy.fadeDay` 6 of a map on, only `economy.fadePercent` 50% of it, so waiting is not free), then upkeep is taken: `economy.upkeepPercent` 50% of the cost of every deployed squad, routed ones included, each rounded up.
- If gold does not cover it: gold becomes 0, reputation -1, and every deployed unit outside the Hearthlord's squad loses `economy.unpaidDamage` 10% of maximum hp, never fatally. Nobody deserts.
- Recall a squad standing on an owned base to free its deployment slot and stop its upkeep. There is no refund.

### Sites

- A squad that is not pushed or routed takes a site by coming within `map.captureRadius` 0.4 of its centre, when no squad of the owner's side that can still fight is within `map.contactRadius`. It is instant for the player. The player's own places hold out (below). Neutral squads take nothing.
- **Siege.** An enemy standing unopposed on a player's base starts a siege: event `siege`, and `SiteState.siegeTick` records when. After `map.siegeHours` 6 the base falls. A squad below `map.siegeHealth` 40% of its hp (fallen members as 0) cannot besiege, commanders excepted, and a squad just beaten must rest first. The count goes back to nothing as soon as no enemy stands there unopposed: a squad deployed there, one walking home, or the besieger being lured or beaten away all break it.
- **A freed town holds, and stays free.** An enemy must stand unopposed in one for `map.holdHours` 3, with the same `siege` event, to take it back. Each place can be retaken `map.retakeLimit` 1 time (`SiteState.retaken`); freed again, it stays free. Bases are not covered.
- **No flip-flop.** A site that has changed hands cannot be captured again for `map.settleHours` 2, and losing one held for less than `map.briefHours` 6 costs no reputation.
- **Taking the enemy base** while the commander lives does not win the map, but while the player holds it no reinforcements appear (commanders' second forms excepted), no enemy heals, and routed enemies have nowhere to go and are finished. If the enemy retakes it, waiting reinforcements may come.
- On the first liberation: reputation by fit (section 2), cards by the same grade (towns only), then `onLiberate` effects. Later recaptures give the income back at the grade of the first liberation, but no new cards or scene. Losing a site costs reputation 2 each time, and taking it back returns that.
- A temple works like a town: small income, faster healing, revival.
- **Healing.** A squad standing still on an owned site heals `map.healPerHour` percent of maximum hp each hour, spread per tick: base 12, town 8, temple 15. Moving or standing elsewhere heals nothing. Undeployed units heal at the base rate. The living are at full hp on reaching camp. Enemies heal `map.enemyHealPerHour` 5% standing still, but never once they have lost a battle, and commanders never.
- **Revival.** In camp, at an owned temple that a player squad stands on, or at a site with `revives` (the Court Door): `economy.reviveCostPerLevel` 25 x level gold, back at `economy.reviveHealth` 50% hp, into the unit's old cell or the reserve. A Second Helping does the same anywhere, for 450 (405 in a welcomed army's shop), about what the dearest revivals cost. The dead stay on the army list until dismissed and use no slots in cost or movement. On victory the four essential companions are revived free.
- **Shops** sell what `shop` lists, whenever a player squad stands on the owned site; the base and camp sell `campShop[main maps won]`. Buying in camp and at base is always possible. Selling returns `economy.sellPercent` 50%.
- **Hiring** costs `hireCost + economy.hirePerLevel (35) * (level - 1)`, which is always more than reviving a fallen troll of the same level; the level is `economy.hireLevelBelow` 1 under the rounded average level of the living army, at least 1. The fallen count towards the army limit of `maxUnits` 40 until they are dismissed.
- Defence: a defending squad on a site takes `map.siteDefence` percent less damage (base 20, town and temple 10) in place of the terrain's, if higher.

### Contact

Two hostile squads fight when their centres are within `map.contactRadius` 0.75 and neither is protected (below). If several pairs touch, the nearest fights first, and a commander before anyone. The attacker is the one that is moving; if both or neither are, the player's. The defender's tile gives the terrain. Squads of one side may overlap.

- **No walking through.** A squad that would come within `map.blockRadius` 0.6 of an opponent stops there. Touching means a fight, except under protection.
- **Protection.** A squad that has fought is in no battle at all while it slides and for `map.recoverHours` 0.5 after: not by moving, not by chasing, not with the squad it just fought. It still counts as present, so it holds a site and blocks its capture. When a player squad takes orders again, the event `ready` says so.
- **Pursuit.** The player can order a squad to follow an enemy squad. The route is planned again every 20 ticks. It ends with the reason `gone` or `unreachable`; a beaten or drawn squad drops its pursuit, a winner keeps it.
- **Beaten squads** cannot capture or besiege for `map.captureRest` 3 hours. They still defend a site they stand on. A draw does not count as beaten.
- **Victories last.** Every enemy and neutral squad except commanders breaks up at its lost battle number `map.breakAfter` 2, however many are left standing: it counts as defeated and pays its gold and drops. No patrol needs a third fight.

### When a leader falls

**Player squads** go on under a substitute: the living member allowed to lead with the highest charisma, then level, then lowest id. A won battle with a fallen leader is no loss, and the squad keeps its orders. The old leader takes the lead back when revived, unless the player has chosen another. Only a squad in which nobody living can lead (a mossback alone) is `routed`.

- A routed squad drops its orders, walks by the quickest route to the nearest base of its side, and cannot be ordered, take or hold a site. Reviving anyone who can lead ends the march. At the base it leaves the map as if recalled; `deploy` answers `needs_leader` until it has one.
- If the Hearthlord was the one who fell: he is not dead. He stands up at `map.leaderReturnHour` 6 the next morning with 50% hp, free. A temple or Second Helping can raise him sooner. Reputation -2.

**Enemy squads** follow one voice. If their leader is down when the battle ends they are routed, even after a win, and it counts as a lost battle, once. At their base they reform once: the highest level living member leads, everyone living goes to at least `map.reformPercent` 60% hp, and the squad guards the base (radius 4). The next lost battle, or a rout with no base left, removes it. The fall of a commander finishes his squad at once.

### Winning and losing

A map is won when its commander's squad is defeated. It is lost when the player's base is taken by the enemy. There is no other way to lose: no time limit, and no loss for the Hearthlord falling. Why the player always has a move: the Hearthlord's squad deploys free, he always comes back in the morning, the army heals at base for nothing, enemy squads are finite and never respawn.

**A map that goes badly resolves itself**, with every step announced (`src/data/maps/helpers.js`):

- **Warning.** `watch` shows a message each time an enemy squad comes within 8 tiles of the player's base. Then there are 6 hours of siege. Every main map's briefing says to leave a squad at home, and why.
- **Help.** `relief` puts four volunteers in the reserve with some gold when no more than 60% of those who were alive when the map began still are (`armyLeft`), or 80% with an enemy at the base. A second group comes at 50% (70%), after a night has passed. A player who is not losing gets neither. A share, because a count would give the help at once to anyone with a small army. Trolls who are dismissed do not count as lost.
- **Sorties.** Some garrisons do not sit for ever: from a set day, one marches to retake a named town the player has freed (`sortie`), with a message. They never go for the base, and leave their own town open.
- **Pressure.** On `map2` and `map3` one squad is announced the evening before and leaves at 08:00 on day 5 to hunt the Hearthlord's own squad. The commander announces a day ahead that he is done waiting, then marches on the player's base at 08:00 with his escort (`lastMarch`): on day 12, 11 and 9 on the three main maps. The escort matters: a commander who comes alone is easier to beat at one's own gate than at his.
- **The finale does not wait.** Holding the door used to win every time. Now, if Prim still stands, they give the word: after a hint on day 5 and a warning at 20:00 on day 8 the whole hall marches together at 20:00 on day 9, and from noon on day 10 two squads more come every six hours, each stronger than the last. Beat Prim before that, or the King once, and the hall stays where it is. Either way the King walks to the door at 20:00 on day 10. His second form always appears at his place: if he was beaten after setting out (`finale_king_out`), a scene has the front row carry him back there. While the hall is out he is nearly alone, so a late assault is still open.

Losing returns the player to the autosave taken at `startMap`, or any manual save. Nothing carries over from a lost map. Autosaves are also made on every dawn, so a bad day can be replayed.

A won map leads to camp by `outro` then `camp` scenes, pays `onWin`, and carries over army, items, cards and gold.

### Damage and squads per map, for pacing

A battle averages 13 to 17 actions at 0.7 seconds each at normal battle speed: about 11 seconds. A main map takes 25 to 45 battles in the prototype (sections 10 and 12).

## 6. Enemy behaviour

Decisions are made once per game hour per squad, staggered by squad index, and on arrival, after battle, or when a site changes hands.

| Order | Behaviour |
| --- | --- |
| `hold` | Stays put until it is beaten or gets another order. |
| `guard` | When a player squad comes within `radius` of its start, moves to meet it; gives up when the target is more than `radius + 2` from the start, and walks back. |
| `patrol` | Walks its points in a loop at normal speed. Diverts to a player squad within `map.captureChase` 3 tiles, and returns to the loop after. |
| `capture` | Walks to the first listed site not owned by its side. Diverts only for a player squad within 3 tiles. When all are owned, holds the last. Putting the player's base last makes an attack on it. |
| `hunt` | `nearest`: goes for the player squad with the shortest straight distance within `map.huntRange` 14, preferring one below half hp by treating its distance as halved; with none in range, returns home. `leader`: always goes for the Hearthlord's squad, and behaves as `nearest` when it is not deployed. |

**Falling back.** A `patrol`, `capture`, `guard` or `hunt` squad whose average hp share (fallen members as 0) is below `map.fleeBelow` 35% falls back until 80% (`map.fleeUntil`) or until it has rested 12 hours, then resumes. A squad beaten in battle always falls back, `hold` included, and rests at least `map.captureRest` hours. It chooses the owned site that is quickest to reach, with `map.crowdPenalty` 10 tiles of travel added for each squad of its side already there, and once if the squad that beat it is nearer to that site. Commanders never fall back.

Enemies heal `map.enemyHealPerHour` 5% an hour standing still, on a site or off it. **Commanders never heal on the map:** what the player takes off them stays off.

**Reading the player.** Enemies see every player squad. They choose no tactics other than the one in their data, play no cards and never retreat from battle. Enemy squads do not coordinate; map data creates combined attacks by giving two squads the same target and time.

**Reinforcements** are `EnemySquadDef.when` conditions: a day and hour, a town lost, or a squad defeated. They appear at the enemy base with the message shown to the player, never on top of the player. Boss squads ignore that wait (`map.spawnClear`): `king_last` appears even while the player stands on the throne.

## 7. Cards

Freeing a town for the first time draws two cards or one, by how well the liberator suits it (`reputation.fitCards`, section 2). Temples draw none. The 22 cards are shuffled into `deck`; a draw is uniform among the cards left. The first `firstCards.count` 4 draws of a campaign come only from the cards that do the player no harm (`firstCards.from`), so that the first rewards feel like rewards. The figures below leave that rule out. Any given card has turned up with chance n/22 after n draws: 27% after `map1` (6 towns), 55% after `map2`, 82% after all three. Of the 22, seven do damage, seven cause a status, five change stats, and one each heals, reverses rows or ends the battle, so a first draw is a damage card 32% of the time.

The drawing effect happens at once to the squad that freed the town (`squad`) or as written. The card then joins the hand. With `handLimit` 8 cards held, a drawn card still joins the hand, and the player must give one up (`giveUpCard`) before playing any card in battle. A played card leaves the hand and is available again when the deck runs out and is reshuffled from everything not in hand.

One card can be played per battle (`cardsPerBattle` 1), at any point before the end, between two turns. It does not use a unit's action.

- `damage`: `raw = power + battle.cardPerLevel (1) * highest level on the player's side`, then the magic damage formula against each target's `men` with resistance, never missing, no critical, no spread. Counts towards the score. `all` also hits the player's own squad, and that part counts for the enemy.
- `heal`: `round(power + highest level)` to each living ally; 75% counts towards the score.
- `status`: allies always; each enemy on the card's `power` as a percentage, or `battle.cardStatusChance` 70 if it has none, halved by `steadfast` and `steady`.
- `stats`: percent change to final stats for the rest of the battle; two changes to one stat add.
- `swap`: front and back rows change places; each unit keeps its actions left unchanged and uses its new row's action. The rows turn back at the start of the next round (`battle.swapRounds` 1). `unmoved` units do not move, nor does anyone whose new cell an `unmoved` unit occupies.
- `end`: the battle ends on the scores as they stand. Played while ahead, it secures the win.

| # | Id | Name | When drawn | In battle |
| --- | --- | --- | --- | --- |
| 0 | `fool` | The Turnip | Found money: 150. | The enemy turns round for one round: front row to back.  |
| 1 | `magician` | The Cook | The squad gains 1 intelligence. | Fire strikes every enemy. (fire, power 10) |
| 2 | `priestess` | The Listener | The squad gains 1 mind and 3 luck. | Your squad is shielded for two rounds.  |
| 3 | `empress` | The Grandmother | Heals every deployed squad by 40%. | Heals your whole squad. (heal, power 25) |
| 4 | `emperor` | The Big Chair | The squad gains 3 charisma. | Your squad fights harder: strength and intelligence +15%.  |
| 5 | `hierophant` | The Rule Reader | The squad gains 4 alignment. | Plain light strikes every enemy. (light, power 8) |
| 6 | `lovers` | The One Coat | The squad gains 2 charisma and heals fully. | Enemies may turn on each other. (35% each) |
| 7 | `chariot` | The Wheelbarrow | The squad gains 1 agility. | Your squad is quicker: agility and dexterity +30%.  |
| 8 | `strength` | The Beast by the Ear | The squad gains 1 strength. | Your squad is inspired.  |
| 9 | `hermit` | The Lamp | The squad gains 25 experience. | Enemies may fall asleep.  |
| 10 | `fortune` | The Mill Wheel | The squad gains 8 luck. | Enemies may be stunned. (40% each) |
| 11 | `justice` | The Fair Toll | Backdated tolls: 200. | Lightning strikes every enemy. (storm, power 10) |
| 12 | `hanged_man` | The One Foot | Hurts the squad by 20%, and gives 50 experience. | Enemies are slow and clumsy: agility and dexterity -30%.  |
| 13 | `death` | The Open Door | The squad loses 4 alignment and 3 luck. | Darkness strikes every enemy. (dark, power 12) |
| 14 | `temperance` | The Slow Pot | Heals the squad fully. | The battle ends now, on the damage so far.  |
| 15 | `devil` | The Bracelet | Gain 400 gold. Reputation -3. | Enemies are weakened.  |
| 16 | `tower` | The Last One | Falling stone hurts the squad by 30%. Everyone in it gains 1 vitality. | Stone falls on everyone, friends too. (earth, power 20) |
| 17 | `star` | The Star | The squad gains 1 mind and 1 dexterity. | Your squad is harder to hurt: vitality and mind +30%.  |
| 18 | `moon` | The Moon | The squad loses 4 alignment and gains 1 agility. | Enemies are poisoned. (100% each) |
| 19 | `sun` | The Sun | The squad gains 4 alignment and heals by half. | Enemies lose heart: strength and intelligence -15%.  |
| 20 | `judgement` | The Horn | The whole army gains 15 experience. | Bright light strikes every enemy. (light, power 12) |
| 21 | `world` | The Thumbprint | Reputation up to +3. Heals every deployed squad fully. | The ground strikes every enemy, hard. (earth, power 14) |

## 8. The opening reading

Six questions, four answers each, in `src/data/story/questionnaire.js`. Every answer gives 2 points to one leader type and 1 to another. The highest total wins; a tie goes to the tied type that most recently received a 2. All 4,096 answer paths were enumerated: `stone` 24%, `sky` 25%, `ember` 23%, `dusk` 28%. Nothing on screen says which answer leads where.

The class is `hearthlord` for all four, level 3. The type sets back-row art, small stat changes, alignment, charisma, the fourth squad, one card and one item (`src/data/leaders.js`).

| Type | Stats added | Align / Cha | Back row, 2 actions | Fourth squad's large unit | Card | Also |
| --- | --- | --- | --- | --- | --- | --- |
| `ember` | str +2, int +1, men -1 | 52 / 58 | `ember_hand`: a row, fire | `bridgewyrm` | `magician` | old cleaver, spare bridgehand |
| `sky` | agi +2, dex +2, hp -4 | 55 / 56 | `sky_finger`: one, storm | `gloomgriff` | `chariot` | yew sling, spare slinger |
| `stone` | hp +10, vit +2, agi -2 | 60 / 60 | `stone_word`: a column, earth | `cragling` | `star` | oilskin, spare bridgehand |
| `dusk` | int +2, men +2, hp -4 | 46 / 56 | `dusk_word`: a row, dark, weakens | `mossback` | `moon` | rime bead, spare slinger |

Front and middle rows are `bridge_blade` x2 and `bridge_cut` x2 for everyone. So a reeve in front is a solid fighter at real risk, and one at the back is a caster with two actions either way.

Everyone starts with 1200 gold, two soup flasks and these squads, generic units at level 2:

| Squad | Leader | Others | Deploy cost |
| --- | --- | --- | --- |
| The Reeve's Own | reeve, front | 2 bridgehands in front, `grumma` at the back | 0 |
| Bridge Office | `hodd`, front | 2 bridgehands in front, slinger at the back | 100 |
| First Across | `nettle`, back | 2 bridgehands in front, mudcaller at the back | 90 |
| Pell's Company | `pell`, back | large unit and bridgehand in front, slinger at the back | 135 to 165 |

## 9. Equipment, shops and recruits

Each unit has the slots its class lists, one item each. `kind` must be in `equipKinds` for the slot. Swords and hammers trade `agi` for `str`; heavy armour does the same for `vit`. An item's `element` replaces the element of physical attacks, or of magic for `channel` classes; the beads are the cheap way to turn a mudcaller, stormcaller or bridgewyrm to a new element before a map. Elemental weapons on fighters exist only as finds, since light weapons beat half of map 3.

| Item | Kind | Effect | Price |
| --- | --- | --- | --- |
| `old_cleaver` | blade | str +3 | 120 |
| `bridge_iron` | hammer | str +4, agi -1 | 140 |
| `yew_sling` | bow | str +2, dex +3 | 120 |
| `ash_staff` | staff | int +3 | 130 |
| `good_ladle` | ladle | int +3, men +1 | 130 |
| `knuckle_rags` | claw | str +2, dex +2 | 120 |
| `hill_axe` | blade | str +6 | 380 |
| `pier_hammer` | hammer | str +8, agi -1 | 400 |
| `thorn_bow` | bow | str +4, dex +6 | 380 |
| `willow_staff` | staff | int +6, men +1 | 390 |
| `silver_ladle` | ladle | int +6, men +2 | 390 |
| `iron_knuckles` | claw | str +5, dex +3 | 380 |
| `ember_staff` | staff | int +5; element fire | 420 |
| `sky_staff` | staff | int +5; element storm | 420 |
| `pier_maul` | hammer | str +11, agi -2 | 850 |
| `causeway_blade` | blade | str +9, dex +1 | 850 |
| `moon_bow` | bow | str +6, dex +9 | 850 |
| `star_staff` | staff | int +9, men +2 | 850 |
| `grandmothers_ladle` | ladle | int +9, men +4 | 850 |
| `hearth_blade` | blade | str +7; element light | 0 |
| `sextons_spade` | blade | str +8, dex +2; element dark | 0 |
| `thick_shawl` | cloth | vit +1, men +3 | 100 |
| `oilskin` | light | vit +3 | 110 |
| `moss_robe` | cloth | vit +3, men +6 | 340 |
| `quilted_coat` | light | vit +5, men +3 | 340 |
| `chain_apron` | heavy | vit +7, agi -1 | 360 |
| `snow_cloak` | light | vit +6, men +6; resist frost +25% | 780 |
| `pier_plate` | heavy | vit +11, men +2, agi -2 | 820 |
| `pot_lid` | shield | vit +2 | 90 |
| `toll_shield` | shield | vit +4, men +2 | 320 |
| `gate_shield` | shield | vit +7, men +3, agi -1 | 760 |
| `ember_bead` | charm | element fire | 60 |
| `rime_bead` | charm | element frost | 60 |
| `sky_bead` | charm | element storm | 60 |
| `clay_bead` | charm | element earth | 60 |
| `lucky_penny` | charm | agi +2, dex +2 | 150 |
| `warm_scarf` | charm | men +1; resist frost +25% | 250 |
| `hearth_charm` | charm | men +1; resist dark +25% | 250 |
| `pale_ribbon` | charm | str +4, vit -3 | 0 |
| `saddle_bells` | harness | str +3, vit +2 | 260 |
| `iron_harness` | harness | str +6, vit +5, agi -1 | 700 |
| `soup_flask` | consumable | heals 50% | 60 |
| `second_helping` | consumable | revives; heals 50% | 450 |
| `sharp_onion` | consumable | exp +60 | 250 |
| `honest_bread` | consumable | alignment +6 | 120 |
| `bitter_root` | consumable | alignment -6 | 120 |
| `songbook` | consumable | charisma +5 | 200 |
| `four_leaf_nettle` | consumable | luck +10 | 0 |
| `giant_turnip` | consumable | hp +12, str +1, vit +1 | 0 |
| `chalk_slate` | consumable | int +2, men +2 | 0 |
| `grave_ribbon` | key | promotion item, used up | 600 |
| `old_banner` | key | promotion item, used up | 700 |
| `long_stilts` | key | promotion item, used up | 500 |

Prices: 0 is a find that shops do not sell and will not buy. Tiers are roughly 120 (map 1), 380 (map 2) and 850 (map 3). Expected income leaves enough to equip about half the army at each tier, which is what the difficulty assumes.

### Hidden and buried things

A hidden site is revealed by a player squad passing within `searchRadius`, and marked on the map from then on.

| Map | Where | What |
| --- | --- | --- |
| `map1` | `toll_house_under`, south of Crook Ferry at (24, 28) | 300 gold, the tally cuff |
| `map1` | `grudge_island`, in a lake at (22, 3): needs `water` or `air` | a card |
| `map1` | (3, 27), forest | Four-leaf Nettle |
| `map2` | `sextons_rest`, south at (24, 33) | gravedancer recruit, the ledger |
| `map2` | `dry_cellar`, beside the Cider End road at (36, 26) | 400 gold, Silver Ladle |
| `map2` | (8, 11), fields | two Giant Turnips |
| `map2` | (33, 2), forest | Hearth Blade |
| `map3` | `olms_barrow`, (14, 28) | giant recruit |
| `map3` | `first_camp`, (56, 29), mountains to one side | Hearth Charm, story |
| `map3` | (9, 4), forest | two Sharp Onions |
| `map3` | (38, 4), below the mountains | Snow Cloak, 300 gold |

Towns hint at these in their flavour text or liberation scenes where Narrative chooses.

### Recruits

Generic hires come one level under the average of the living army from camp and from towns with a `hire` list. Neutral squads are beaten to win them over: when the last one falls and reputation is high enough, one joins at its level, unhurt, for no gold. If the army is full (`maxUnits`), recruits of any kind still join; only hiring is blocked.

| Recruit | Class, level | Map and condition |
| --- | --- | --- |
| `tansy` | beastkeeper 4, with a mossback 3 | `map1`, free Eelmarket |
| wild mossback | mossback 3 | `map1`, defeat it at (9, 27), reputation 40+ |
| `rush` | stonefist 8 | `map2`, free Hollowell, per scene: reputation 45+ or Marrable spared |
| `mump` | dollwright 8 | `map2`, free Rootmarket, 300 gold (half at reputation 60) |
| `isk` | gravedancer 9 | `map2`, find Sexton's Rest, reputation 40+, fewer than two deals open |
| wild gloomgriff | gloomgriff 8 | `map2`, defeat it at (44, 6), reputation 50+ |
| a stray | ragemaw 6 | `map2`, defeat the strays at (7, 30), reputation 45+ |
| `ottoline` | banneret 12 | `map3`, free Coldkettle, with cuff, ledger or reputation 55, and fewer than three deals open |
| `olm` | barrow giant 13 | `map3`, find the barrow, by choice |
| wild bridgewyrm | bridgewyrm 13 | `map3`, defeat it at (57, 5), reputation 50+ |

Mump's 300 is right as it stands. A generic dollwright of level 5 costs 280 and a cragling to go with him is on sale in the same town; his level and +3 `int` are the bargain, and 300 is about two towns' daily pay at that point, so it competes with one weapon.

## 10. Maps

Coordinates are tiles from the top left. All sites are joined by road, so every movement type can reach everything needed to win. Shortcuts across country favour particular types: rivers for `water`, hills for `mountain`, woods for `forest`, snow for the Parade.

| | `map1` | `map2` | `map3` | `finale` |
| --- | --- | --- | --- | --- |
| Size | 48 x 32 | 56 x 36 | 64 x 32 | 28 x 18 |
| Enemy squads (from start / later) | 8 / 3 | 10 / 6 | 11 / 7 | 6 / 3 to 5 |
| Enemy levels, commander | 2-5, 6 | 8-12, 13 | 12-17, 18 | 16-20, 20 |
| Full daily income | 640 | 1100 | 1710 | 400 |
| Gold from squads, on winning | 1100, 1000 | 3080, 1800 | 6320, 2500 | 500, - |
| Expected player level, start to end | 2 to 6 | 6 to 11 | 11 to 16 | 16 to 19 |
| Battles expected | 29 | 53 | 60 | 38 |
| Intended time at mixed speed | 10-15 min | 20-27 min | 25-30 min | 10-15 min |
| Player's squads | 4 | 5-6 | 6-8 | 6-8 |

**`map1`, the Low Bridges.** Two rivers cut the map in three; bridges at rows 9-10 (north), 17 (middle, first river) and 21-26 (south). Mudwick Span is far west, the school far east. Teaches, in order: deploying and paying, moving, a first fight that cannot be lost by a sensible squad (three level 1 palelings by daylight at Soakham), liberation and cards, formation, noon wages, night, temples, elements (the beads at Crook Ferry before the pale guard at Nether Tilt). At 14:00 on day 1 the Collectors come west to retake towns: the reason for keeping someone home. At 10:00 on day 2 a second squad follows, and at 16:00 a third by the south road. Living Paraders and risen come in separate squads here so each can be read. The commander's squad holds the school behind the Yard Line, and stays until day 12, so the player attacks when ready. Difficulty target: a first-time player wins about 80% of first attempts.

**`map2`, the Turnip Hills.** Three roads: north by Hollowell and Lesser Turnip (forest), centre over the hills by Great Turnip, south by Rootmarket and Cider End. Towns lean differently: Fallow Cross (22) and Rootmarket (28) half like the Parade and are best freed by a grey leader; Lesser Turnip (92) and Great Turnip (84) want a kind one. Living enemies use player classes and mirror the player's own tricks. Teaches: choosing who frees what, counters to large units, defending against hunters who go for leaders (keep a shield beside the leader), and fighting on two fronts, since attacks come in pairs by different roads: First Wagon and its escort at 08:00 on day 2, the Wrestling Club at 08:00 on day 3. Its Seconds leave on day 5, announced, for the Hearthlord's squad. The Night Choir hunts from 20:00 on day 1 and is much weaker if held off until morning. Target: 60% of first attempts won by a first-time player.

**`map3`, the Long White Road.** One fast causeway from end to end, held at Mile Nine, the Warm Stone and the second river by the strongest defensive squads, with slower town roads north and south that go round them. Snow halves the pace of everyone but the Parade. Teaches nothing new; tests all of it with advanced classes, storm and frost strikes on all targets, and enemies that hunt the reeve. A pair leaves Halt Gate at 08:00 on day 2, the giant on day 4 and the second drum, announced, on day 5, and two hunters come together in the dark at 20:00 on day 2. Frost resistance is on sale before and during it. Target: 45% of first attempts by a first-time player.

**`finale`, the Standing Court.** One door, one hall, no towns, 400 gold a day. Two guarding squads at the door, Prim in the middle, one squad in each aisle, the King at the end. A last squad marches on the door at 06:00 on day 2. After 18:00 those who stayed begin to hunt, so an early push is rewarded. Earlier choices add squads: the pupils if they were left walking, the drums if Rush was refused. The King fights twice, each time with about 640 hp that he keeps between battles. First he stands in front: `pale_sceptre` hits a row three times. Beaten, he gets up behind three pale guards and casts `long_winter`, frost on everyone, three times. His squad does not heal, so squads can take turns: the prototype needed about seven battles for both forms, taking turns between squads. He is never affected by status or rows being turned. Light and fire help, frost does almost nothing. Target: 45% of first attempts by a first-time player.

Enemy line-ups, orders and times are in `src/data/maps/`. A reinforcement appears at its listed point, a base or a site of its own; if a player squad is within 2 tiles, it waits until none is.

## 11. Endings

`finale_outro` offers the choices and sets the flag `story_end`; `rules.endings` maps it. What must be true to be offered each:

| Ending | Needs | Choice |
| --- | --- | --- |
| `hearth` | reputation 60 or more, Hearthlord's alignment 35 or more, Dob not still walking (`story_dob_called` without `story_dob_paid`), and `story_kept` 2 or less | ask them to help you read |
| `crown` | always offered; with reputation 29 or less, `hearth` can never be | read the next name |
| `ashes` | always offered, and the fallback | tear the roll |

**Is `hearth` reachable by an ordinary decent player?** Yes, with room. Reputation starts at 50.

| Player | Towns and temples (24) | Maps won | Towns lost again | Days late | Story | Total |
| --- | --- | --- | --- | --- | --- | --- |
| Careful and kind | 24 freed at +2 or +1: +34 | +9 | 0 | 0 | about +15 | 100 (capped) |
| Ordinary | 16 freed, mostly +1: +18 | +9 | 3: -6 | 2: -4 | about +4 | 71 |
| Hasty, grey leaders | 14 freed, half of them badly: +2 | +9 | 5: -10 | 4: -6 | about 0 | 45 |
| Brutal | 14 freed badly: -14 | +9 | 5: -10 | 4: -6 | about -14 | 15 |

Alignment 35 is a low bar for the Hearthlord, who starts at 46 to 60: it takes a dozen or more living trolls felled personally, and few undead, to go under it. Each freed town adds 1. A player who sees it coming can buy Honest Bread (+6).

**Deals.** Six tempting choices pay at once and cost reputation or alignment later, when somebody notices. `story_kept` counts those still open; three or more close `hearth`. Most can be closed for gold in camp (Hodd's receipts). The list and prices are in `docs/STORY.md`, "Branches". Two map squads depend on them: `second_bell` never comes after the night watch deal, and `left_aisle` stands aside if Linnet was sent.

**Knowing where you stand.** The HUD word and colour (section 2) show reputation at all times; the leader's profile shows alignment on a bar with a mark at 35. At each camp one line states the direction in plain words: at 60 or more "People come out to meet you", 30 to 59 "People watch from the windows", under 30 "People have stopped coming out". No screen names an ending.

The harvest reward of 600 at the end of `map2` is a third of that map's prize, and buys most of one top-tier weapon (850) or a tier of armour for two trolls. That tempts without deciding `map3`: a whole army with no equipment at all loses only 12 points of battle win rate there (85% to 73%). Keep it.

## 12. Balance: what was tested and what the simulator must hold

### Tested

A seeded prototype of section 3 with the class and action tables of section 4 (`.scratch/proto2`, not part of the game). Reference squads of five slots, equal levels, no equipment, half by day and half by night, each pair 300 battles.

| Level 5 squad | Win % | Level 12 squad | Win % |
| --- | --- | --- | --- |
| militia: 3 bridgehand, 2 slinger | 16 | bannerline: banneret, 2 tollwarden, thornbow, hearthmother | 69 |
| shieldwall: 2 tollwarden, bridgehand, souptender, slinger | 45 | dancers: 2 gravedancer, ragemaw, hedgewitch, duskblade | 47 |
| ragers: 3 ragemaw, slinger, souptender | 63 | storm: 2 tollwarden, stormcaller (fire), stormcaller (storm), hearthmother | 47 |
| fists: 3 stonefist, slinger, souptender | 52 | volley: 2 tollwarden, 3 thornbow | 54 |
| dusk: 4 duskblade, bridgehand | 44 | fists: 3 stonefist, thornbow, hearthmother | 38 |
| archers: tollwarden, bridgehand, 3 slinger | 31 | ragers: 3 ragemaw, thornbow, hearthmother | 44 |
| mages: tollwarden, bridgehand, mudcaller (fire), mudcaller (storm), mudcaller (earth) | 43 | dolls: dollwright, cragling, tollwarden, stormcaller (storm) | 59 |
| hexers: tollwarden, 2 bridgehand, hedgewitch, slinger | 67 | twodolls: dollwright, 2 cragling | 32 |
| beasts: beastkeeper, mossback, slinger, souptender | 59 | wyrms: beastkeeper, bridgewyrm, stormcaller (frost), hearthmother | 54 |
| twobeast: beastkeeper, 2 mossback | 66 | griff: gravedancer, gloomgriff, thornbow, hearthmother | 59 |
| golem: tollwarden, cragling, mudcaller (storm), souptender | 57 | twobeast: beastkeeper, gloomgriff, bridgewyrm | 36 |
| griff: duskblade, gloomgriff, slinger, souptender | 53 | giant: banneret, barrow_giant, thornbow, hearthmother | 51 |
| wyrm: beastkeeper, bridgewyrm, slinger, souptender | 59 | hexers: 2 tollwarden, stonefist, hedgewitch, thornbow | 32 |
| giant: tollwarden, barrow_giant, slinger, souptender | 49 | mixed: banneret, stonefist, gravedancer, stormcaller (earth), thornbow | 77 |

- **Composition, not level.** At equal level a pairing ranges from 6% to 97%. One extra level for the whole squad wins 63% at level 5 and 58% at level 12; two levels 72% and 68%; three 80% and 74%.
- **Position.** The same squads with front and back rows exchanged win 4% (level 5) and 1% (level 12) of battles. A squad with its archers covered won 30% against the level 5 field; the same five in one column, 5%; archers in front, 2%.
- **Tactics**, one side changed and the other on `best`: `best` 51% / 50%, `weak` 43% / 56%, `strong` 53% / 55%, `leader` 44% / 52% at levels 5 / 12. In the campaign run, `weak` and `strong` win about 90% of battles against 86% for `best`.
- **Elements and time.** Against pale guards with a candlebearer, a tollwarden's squad with two slingers won 72%, two fire mudcallers 94%, two frost mudcallers 68%, two souptenders 78%. The same risen squad beat a shield squad 33% of the time at night and 2% by day.
- **Leaders.** In a mirror match, alignment 80 by day wins 62% and alignment 20, 33%; charisma 80 wins 63%, 20 wins 38%; luck 70 wins 59%, 30 wins 41%.
- **Hearthlord types** in a common squad: 47% to 53%.
- **Cards**, played before the first action of an average 50% battle, on the game's own `battle.js` with the rules of section 7: damage cards 64-81%, status and stat cards 61-83%, the row swap 74% / 70%, `tower` 50%. `empress` and `temperance` do nothing at that moment and are for later in the fight.
- **Cross-check.** `src/sim/battle.js`, written separately from the GDD, was run on the same 28 squads: win rates agree with the prototype within 8 points, most within 3. Battles average 18 actions at level 5 and 20 at level 12.
- **Campaign.** 100 runs per case of the enemy lists in order, four squads growing to seven, each fight taken by the healthiest squad, some rest between, no cards, no map tactics:

| Case | Battles won, maps 1 / 2 / 3 / finale | Deaths | Level at end of each |
| --- | --- | --- | --- |
| Any starting type | 83 / 87 / 85 / 87% | 2 / 3 / 6 / 2 | 5.7 / 10.6 / 15.9 / 17.8 |
| No equipment ever | 84 / 79 / 73 / 72% | 1 / 4 / 10 / 3 | same |
| Enemies 3 levels higher | 75 / 81 / 81 / 85% | 4 / 5 / 9 / 3 | 6.9 / 12.3 / 18.0 / 19.9 |

The Hearthlord fell 0.0 to 0.4 times per map. No starting type is more than 2 points from another.

The campaign figures above come from the prototype, before the map rules existed. The whole game is measured with bots:

**Bot campaigns** (`tools/bot.mjs`, players version 1, 48 campaigns a style, seeds 9001 to 9048). No attempt stalled. The seeds were also used to settle the finale's last rule, so its figures may flatter it a little. The new squads in the finale were later moved from 04:00 to noon on day 10: on 32 of the same seeds that gives 38 / 94 / 78%, and 72 / 100 / 91% within three.

| Map | First attempt: naive / cautious / aggressive | Within three | Median minutes |
| --- | --- | --- | --- |
| `map1` | 100 / 100 / 100% | 100 / 100 / 100% | 10 / 11 / 8 |
| `map2` | 94 / 98 / 90% | 100 / 100 / 100% | 21 / 20 / 18 |
| `map3` | 54 / 92 / 98% | 90 / 100 / 100% | 29 / 23 / 21 |
| `finale` | 42 / 88 / 90% | 86 / 100 / 98% | 18 / 13 / 10 |

On other seeds the naive player won `map2` 81% of the time (32 campaigns), so single figures move by 10 points or more.

**Waiting at the base** (`--sits`). At the Court Door it wins 22% of first attempts with an ordinary army (32 campaigns); before the hall marched together it won every time. With 12,000 more gold to prepare with, an almost identical earlier version gave 44% (16 campaigns). On the three main maps it still wins every time, on the day after the commander marches, but slowly and with little reputation. That is accepted.

Bots forget no rule and misread no map, so they are an upper bound for people.

**What makes the game hard.** Enemy levels alone do nothing: experience grows with them and the army catches up. Lower experience alone, or more squads alone, hardly shows either (16 campaigns a style each). Lower experience, squads that arrive in pairs and moderately higher levels do it together. Help given to everyone makes the game easier for those who do not need it, so `relief` is tied to losses. An earlier version of this file said so when it was not true: the threshold was a head count that fired in every campaign.

**Story deals.** With 24 campaigns a style, on an earlier build, players who took every deal won `map3` at the first try 96 / 96 / 48% (aggressive / cautious / naive), those who refused them all 63 / 75 / 48%. So the deals do help, more than chance explains for the first two. Their price is the ending: every one of the 61 winners who took them all had more than two deals open and was shut out of `hearth`; those who paid them off in camp were not.

**Not tested:** how often each ending is reached; equipment beyond a flat bonus.

### Targets for `tools/` batches

Use `resolveBattle`, at least 300 seeded battles a pairing, half by day.

1. Every reference squad above of promoted or large units wins 30-70% against the field of its level, and none over 78%. Militia and all-slinger squads are allowed to be worse: they are what promotion is for.
2. No tactic averages above 60% against `best` over the reference field.
3. One level is worth 55-65%, three levels no more than 82%.
4. Rows exchanged: under 15%.
5. Average battle 14 to 24 actions. Fewer than 10% end with a side wiped out at level 5.
6. In bot campaigns (`tools/bot.mjs`, 40 or more seeds a style), maps won at the first attempt: `naive`, standing for a first-time player, about 80 / 60 / 50 / 45% on `map1` / `map2` / `map3` / finale, and at least 90% within three attempts; `cautious` and `aggressive`, standing for a competent player, about 95 / 85 / 75 / 65%. Main maps take 15 to 25 real minutes. No attempt may stall. Leader types within 5 points.
7. Of 10,000 random answer sheets, each leader type between 20% and 30%.
8. No bot policy that uses a single squad for everything wins `map3` more often than a policy that spreads battles. If it does, lower `exp.maxScale` or raise the cost of resting before touching class numbers.
