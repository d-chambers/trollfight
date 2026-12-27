# Formulas and numbers of the original

These win over the best guesses in `PLAN.md` and over `REFERENCE.md` where they differ. Written in our own words; numbers only.

Sources: **[G]** the Japanese analysis site https://gcgx.games/ogrebattle/ (Super Famicom version; saved pages are in `.scratch/research/gcgx`, readable with `.scratch/research/t.py`). **[D]** Deathlike2's unit analysis guide, as written into the fan simulator https://github.com/zudijyr/ogbat_sim, read as text and never run. [D] is the work of players, not of the game's makers, and the simulator marks parts as unfinished. The SNES and Super Famicom versions may differ in places.

## Battle [D]

`rand(a,b)` includes both ends. `move` is the terrain number in the table below. `time` is the distance between the unit's alignment and the time of day on a 0 to 100 scale (which hour gives which value is not stated).

- **Order:** `AGI + LUK/2 + move + rand(3,10)`, highest first, rolled each round.
- **Attack:** `power/2 + 2*move - time/5 + tactic + rand(1,8)`, power is STR for blows, INT for magic.
- **Absorbed:** `(power/2 + 2*move - time/5 + rand(3,10)) * resistance/100 + tactic`, with the target's STR or INT and its resistance to the element.
- **Damage:** attack minus absorbed, at least 1.
- **Tactic:** Weak +4 to own attack and -4 to own absorption; Strong the reverse; Best and Leader 0.
- **Hit:** `d = (speed + LUK/2 + move + rand(0,7))` of the attacker minus the same for the target; speed is AGI for blows, INT for magic; +10 for the target if both are on the same side (charmed).

| d | -49 or less | -48 to -33 | -32 to -17 | -16 to -1 | 0 to 15 | 16 to 31 | 32 or more |
| --- | --- | --- | --- | --- | --- | --- | --- |
| hit | 40% | 50% | 60% | 70% | 80% | 90% | 100% |

- **Harder effects:** the halving attack is 10 points less likely, petrify 30, stun and charm 40. They leave out `move` and roll `rand(3,10)`.
- **Healing:** `(INT + ALI/2 - time/4 + rand(0,7)) / 4`.
- **Swordsman's back row strike:** 1.5 times damage is intended by the author; it costs the striker half the raw attack.
- **Reach:** blows hit the front row while anyone stands there. If only one front fighter is left, on the far side, the back fighter directly opposite can be hit. Magic, healing and the swordsman's strike reach anyone.
- **Undead:** immune to everything but holy, healing, petrify and halving.

## Terrain: speed on the map and the battle bonus [G], agrees with [D]

0 cannot enter.

| Move | shallows | deep | reef | plain | snow | forest | snow forest | waste | swamp | hill | snow hill | snow peak | volcano | cliff | desert | road | snow road | sky | wall | town |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| slow | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 0 | 0 | 3 |
| deep sea | 5 | 7 | 3 | 2 | 1 | 1 | 1 | 1 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 0 | 0 | 3 |
| shallows | 7 | 5 | 4 | 3 | 1 | 1 | 1 | 1 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 3 | 2 | 0 | 0 | 3 |
| swamp | 4 | 3 | 6 | 4 | 3 | 3 | 2 | 2 | 6 | 1 | 1 | 1 | 1 | 1 | 1 | 4 | 3 | 0 | 0 | 3 |
| snow | 1 | 1 | 1 | 4 | 6 | 5 | 5 | 4 | 2 | 3 | 4 | 4 | 1 | 1 | 1 | 6 | 7 | 0 | 0 | 4 |
| mountain | 1 | 1 | 1 | 3 | 3 | 5 | 3 | 5 | 1 | 4 | 3 | 3 | 4 | 3 | 3 | 6 | 5 | 0 | 0 | 4 |
| forest | 1 | 1 | 1 | 4 | 3 | 6 | 5 | 5 | 3 | 3 | 2 | 2 | 2 | 1 | 2 | 6 | 5 | 0 | 0 | 5 |
| plains | 1 | 1 | 1 | 5 | 4 | 4 | 3 | 3 | 1 | 2 | 2 | 1 | 1 | 1 | 3 | 6 | 5 | 0 | 0 | 6 |
| low sky | 5 | 5 | 5 | 6 | 6 | 6 | 6 | 6 | 6 | 5 | 4 | 5 | 4 | 4 | 5 | 6 | 6 | 6 | 1 | 4 |
| high sky | 6 | 6 | 6 | 7 | 7 | 7 | 7 | 7 | 7 | 6 | 5 | 6 | 5 | 5 | 6 | 7 | 7 | 7 | 5 | 5 |

The unit moves as its member with the most carrying power does; on a tie, the faster-listed type (high sky first). The dead count as slow but keep their carrying power, so a dead dragon slows everyone.

## Time [G]

A day lasts about 3 minutes 16 seconds, see "Timed in play". Accounts are settled at noon.

## Experience [G]

100 points make a level and the counter returns to 0: anything over is lost. Highest level 99. After any fight, won, lost or fled, each living member gets 1. For each enemy killed, every living member gets, by enemy level minus own level:

| 4 or more | 3 | 2 | 1 | 0 | -1 | -2 | -3 | -4 | -5 or less |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 99 | 66 | 49 | 33 | 24 | 19 | 14 | 11 | 9 | 1 |

Kills by card give experience only to the main leader, and change nobody's alignment or charisma.

## Alignment and charisma [G], agrees with the calculator in `REFERENCE.md`

Only the killer changes. Charisma: `(enemy level - own level + 2) * 2`, from -8 to +8. Fleeing: -1 for each member. Alignment: `enemy level - own level + t`, where `t` depends on own alignment minus the enemy class's starting alignment: 30 or more +3, 20 to 29 +2, 10 to 19 +1, 0 to 9 0, -10 to -1 -1, -20 to -11 -2, -21 or less -3.

## Reputation [G]

0 to 100, starts at 50. At 75 every good event is open.

- Freeing a town or base, not a temple: `(average alignment of the unit - town morale - |leader's affinity - town's favour|) / 20`.
- Losing a town, temple or base: -5.
- Each noon past the stage's deadline: -1. Each noon spent on a stage already won: -1.
- Winning a stage: `deadline - days taken + average match / 20`, from -5 to +5, where match is `100 - |main leader's affinity - town's favour|`. In the original a bug turns a negative result into +5. We do not copy the bug, unless the owner wants it.
- Events: listed one by one on the saved page `g_chaosframe.html`.

## Money [G]

Each town pays at noon: `population * match / 200 * (reputation + 150) / 200`, with `match = 100 - |main leader's affinity - favour| + morale`. Population, morale, favour, shops, deadlines, enemy squads and bosses of every stage are on the saved `g_map_*.html` pages.

## Finds [G]

- Freeing a temple may turn up equipment, by the leader's LUK: 0-10 10%, 11-25 20%, 26-40 30%, 41-50 40%, 51-60 50%, 61-75 60%, 76-90 70%, 91 or more 80%.
- Destroying a whole enemy unit: 10% for an ordinary item.

## Wild creatures [G]

Every ten game minutes one of the ten unit places is picked at random. If that unit is moving on the right terrain, each of the stage's three creatures is rolled, by the leader's LUK minus the creature's: -48 or less 0%, to -32 1%, to -16 3%, to 0 5%, to 16 10%, to 32 15%, to 48 20%, more 25%.

Persuading: `leader CHA - creature CHA + LUK/2 - |affinities apart| + 30`: 0 or less 0%, to 16 20%, to 32 35%, to 48 50%, to 64 60%, to 80 75%, to 96 90%, more 100%. In the original the leader's affinity is read from the next class in the list by mistake.

## Recruiting [G]

In a freed town, a unit with room can hire what its leader's class allows, two levels below the leader, at least level 1. The full list, starting units, the scoring of the opening questions and the leader types are on the saved `g_unit.html`, `g_early.html` and `g_making.html` pages.

## Cards [G]

At most 14 held. Blows (Chariot, Hermit, Devil, Tower) grow with the main leader's STR; magic (Magician, Justice, Judgement) with INT. Strength: defence +30%. Hanged Man: enemy defence -30%. Star: AGI +50. Sun: `(100 - ALI)^2 / 50 - 20 + rand(0,7)` to everyone. Death fells those at half HP or below. Sleep, charm, death and sun do not work on bosses.

## Stage order [G]

Winning a stage opens its neighbours. The saved `g_map_.html` page holds the full diagram, with deadlines and the number of enemy units at once.

## Timed in play [V]

Measured from a video of the American SNES version, World of Longplays 177 part 1, https://www.youtube.com/watch?v=KpTVRl-IKuQ. Times are positions in the video.

- **Day length:** the dial has eight steps a day. One unbroken step, 5022.5 to 5047, took 24.5 seconds: a day of 196 seconds, 8.2 an hour. This replaces the site's rough figure of one second for ten minutes.
- **Money at the start:** 30,000.
- **Accounts:** first noon (1435) shows 6,672 in and 620 out. Our formula gives about 6,676 for the base and one town at reputation 50, and exactly 620 for three fighters and a cleric. So upkeep is the hiring formula, the leader is free, and the income formula holds.
- **Money for a victory:** read off the same long video, seconds in brackets, for stages 1 to 7 in the order won: 4,508 (1785), 30,624 (4341), 38,964 (9956), 61,605 (17153), 46,332 (22972), 47,336 (28602), 69,764 (36373). A published report of another run of stage 2 has only 3,700, so it is no fixed sum for a stage. Against a day's income of the stage's own places by our formula (without the enemy base, at reputation 50, Leader of the Sword) the seven are about 0.5, 0.7, 0.6, 1.05, 0.95, 0.8 and 1.0. The original's exact rule is unknown. Our rule is a guess fitted to these: 80% of a day's income of the places held at the moment of victory.
- **March:** about 1.4% of the screen's width a second for each point of the terrain number, so a foot squad crosses the screen on open ground in 13 to 15 seconds. Give or take a fifth.
- **Pushed back:** the loser ends 10 to 15% of the screen's width away, and is there as soon as the map returns.
- **Enemy squads:** several are on the march within the first few hours of a stage.
- **Attack cards:** the Devil card (3162 to 3176) took 32 from a griffin of 98 and 47 from its leader of 95. Our formula gives about 35 and 39 with assumed statistics of 65 for the caster and 50 and 57 for the targets, so 75% of the leader's statistic stays. No source publishes the amounts.
- **Large units:** two fit side by side in one row (the owner's memory of the game).
- **Shop** of the second stage: 400, 700, 2000, 2000, 3000, as in the tables.

## Still unknown

How much a squad heals per hour in a town or temple, how far it sees, and how the time of day becomes a number.
