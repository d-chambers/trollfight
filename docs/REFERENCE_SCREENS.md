# Reference: screen layouts and proportions

What the screens of the SNES original look like, in words and numbers, so that our own game can match the arrangement with entirely new art. This extends `REFERENCE_LOOK.md`, which rested on three small images. No picture from the original is stored in this project and no game text is quoted.

**Basis.** About 260 published screenshots were looked at on 2026-12-27: about 245 of the SNES or Super Famicom version, 14 of the PlayStation version, none of the Saturn version. Most SNES shots are at the console's own size of 256 by 224 pixels, so positions could be read off directly.

**Marks.** **[M]** measured on a native-size shot, good to about 1%. **[V]** seen in a shot, not measured. **[I]** inferred. **[S]** stated by the source's author. All percentages are of the full screen, given as left-right across and top-bottom down. Source letters are listed at the end.

**Not seen, to be filled from video:** the stage map's own menu, the list of deployed squads, the options panel, the save screen, the equipment and item-use screens, the shop's quantity and confirm steps, a lost battle, the push-back in motion, any animation or timing, and the ending. These are repeated under "Still unseen".

## Rules that hold on every screen

- One idea at a time: a full-screen picture with small framed windows laid over it. The picture is never shrunk to make room for a sidebar. [V]
- Two kinds of window. **Data windows** are solid mid-blue with a thick gold frame, square corners and white text; labels on the status sheet are light green. **Speech windows** have a thin white double line and a see-through dark blue fill, so the map stays visible behind them. [V] A, B
- Side is told by window colour: blue for the player, brick red for the enemy, green for neutral creatures. [V] C, D
- Side is told by figurine metal: gold for the player, silver-grey for the enemy. [V] all
- A text line is about 7% of the height apart in lists and about 11% apart in speech. Letters are 3 to 4% high. [M] C
- Icon commands are square tiles about 5.5% wide and 6% high, set side by side. The name of the pointed-at command is written once, underneath, in white with a black outline. The pointer is a small white hand. [M] C
- The map cursor is a small sword, pointing up and left, about 6% wide. [M] D

## Title [V] A, F, G

Dark blue smoky background. Logo across the full width in the upper third; two choices side by side at about 60% down, with a small tilted card marking the chosen one; a small lit castle on the horizon; copyright lines in the bottom quarter.

## Opening questions [M] A

- Black below, deep blue fading in at the top. The adviser stands small in the middle: 43-55% across, 40-77% down. Under him a glowing red circle on a floating rock: 30-70% across, 72-98% down.
- The drawn card is at the left, 13-37% across and 7-64% down. A face-down card of the same size is at the right, 63-87%. Cards are far larger than the person. Small bits of rock drift upwards.
- The question replaces the lower part as three plain lines without a frame at about 70-90% down, over a dimmed picture. [V] F, G Three numbered answers are listed the same way, with the hand. [V] on PlayStation, H
- Last step: a face-down row of cards, the first shown whole and the others overlapping to its right, 16-87% across and 7-64% down. The adviser stands in front of it.
- Name entry: entered name in a small box at 32-68% across, 4-20% down; letter grid in a large box below, 13-87% across, 26-93% down. [V]
- Absent: any score, progress mark or hint of what an answer does.

```
+--------------------------------+
|  +-----+              +-----+  |
|  |card |      .  .    |back |  |
|  |drawn|     adviser  |     |  |
|  +-----+       |      +-----+  |
|   question line one            |
|   question line two (circle)   |
+--------------------------------+
```

## World map [M] C, F, G

- An unrolled scroll seen flat from above on a dark brown fur or wood surface. The two rolls are upright bars at 7-19% and 82-94% across. The parchment between them carries a cream, brown and slate-blue chart with coastlines and mountains but no names.
- A stone plate at the top (34-65% across, 7-14% down) names the age. A larger one at the bottom (28-72% across, 83-92% down) names the region under the cursor, or the pointed-at menu entry.
- Region marks are tiny, about 3 to 4% wide: crossed swords for open regions, a dark flag for finished ones. The sword cursor is slightly larger. Marks sit directly on the chart, with no lines between them.
- The menu is a small stone plaque in the centre, 38-62% across and 40-55% down, with three icons. The first is army editing. [V] G
- Absent: money, date, army summary, routes, difficulty or region details.

```
+--------------------------------+
| ||      [ age plate ]       || |
| ||                          || |
| ||   chart     x       f    || |
| ||        [i][i][i]    f    || |
| ||     x             f      || |
| ||    [ region name ]       || |
+--------------------------------+
   x open   f finished
```

## Stage map, near view [M] B, C, D, E

This is the normal playing view.

- **Angle:** ground drawn as one tilted plane receding upwards. Things at the top are about half as wide as at the bottom. [I] The horizon is above the screen, so land normally fills it to the top edge. At the region's edge the plane simply stops against black or deep blue, with a straight sloping side.
- **Distance colour:** the far part (top 20 to 25%) turns pale turquoise. Nearer ground is bright green, sea is mid-blue with darker deep patches, coastlines have a light blue rim. Hills are tan and grey mounds. This haze does much of the work of showing depth.
- **Drawn flat:** roads, rivers and forest dots belong to the plane. Roads are thin pale-green lines, 1 to 2% wide. Trees are small separate dots, thicker in forests.
- **Squad markers:** upright figurines of the leader's class with a black base shadow, about 6% wide and 8% high. They stay the same size at any distance, so they stand out more the farther away they are.
- **Sites:** a town is a low block about 7% wide and 6% high in mid-screen; a base is about 13% wide and 7% high. They shrink with distance. Roof colour tells the state: red-pink before, blue-green after freeing. [I] from before-and-after shots. An enemy base with its commander carries a dark figure with a question mark. [V]
- **Marks:** a small flag stands at the chosen destination. No line shows the route. A skull marks a squad whose leader has fallen [I].
- **Always visible:** only money and the dial, top right. Money is a black strip of eight digits at 81-94% across, 7-10% down. Below it the dial and the hanging sword-shaped gauge fill 82-94% across, 11-34% down. The dial and gauge together are about 12% wide and 24% high.
- **Dial:** a sun and a moon opposite each other turn clockwise once a day. The sun is at the top at noon, when the daily accounts appear. [M] The gauge under it is probably reputation. [I]
- **Absent:** squad names, health, a minimap, a roster, a button bar, a log, site names, grid, sight circles, and any sign of map speed or pause.

```
+--------------------------------+
|~ pale far land ~~~~~~~~~ 00000 |
|   t      ____   t          (O) |
|     E  E     \  __          |  |
|  ~~~~~        t   \         V  |
|  ~~ river   P      BASE        |
|       trees      P             |
|  near land, bright green  +    |
+--------------------------------+
 t town  P gold  E silver  + cursor  (O) dial
```

### Day and night [V] B, D, E

The entire ground is recoloured; markers, windows and dial are not. Day: green and blue. Dusk: orange and rust land, mauve water, yellow haze at the top. Shortly before and after: dull violet and olive. Night: near-black green land, indigo water, tiny lit windows in towns. Only gold and silver markers and roofs stay bright, so night looks dark but plays clearly. Battle floors are recoloured too.

### Stage map, far view [M] C, D

The whole region at once. The plane becomes a visible slab: its top edge at 19% down spans about 16-83% across; the bottom edge at 91% is wider than the screen. Above it is black fading to blue, below it a plain blue strip. Markers keep their full size and so cover several towns. Towns shrink to 2 or 3% wide, roads to a single pixel. Money and dial stay in place.

```
+--------------------------------+
|            black         00000 |
|       ____________________(O)  |
|      /  whole region   P  \|   |
|     /   E                  \   |
|    /        tiny towns      \  |
|   /__________________________\ |
|            blue strip          |
+--------------------------------+
```

## Stage start [V] B

The view shows the enemy base with a small orange capital-letter tag above it, then the player's base with a similar tag. Tags are about 11% wide. No title card for the region was found in the shots.

## Squad selected [M] C, D

- A blue window at 34-65% across, 12-48% down, just above the squad, which is brought to the centre of the screen. A notch in the top frame holds the squad number; the leader's name follows (left out in battle).
- Members appear as gold figurines in formation: front rank in the left column, rear rank in the right, three lanes from top to bottom. Each has a bar about 6% wide with its number below. The leader's number has a small cross-shaped mark.
- Directly below, 38-62% across and 50-56% down, are three command tiles: move, tactics, and a third that shows two helmets or shields [I: member status]. A fourth, for buying, appears in a town with a shop; another extra tile appears at the home base. The command's name is at 61-65% down.
- Choosing a destination: the window closes and the flag follows the cursor.
- Pointing at an enemy: a red window at 25-75% across, 21-50% down with only the leader's figurine, name, class, size, level and health. The other members are not shown. [M] E

```
          +--- 2 ---+
          | name    |
          | F==  R==|     F front rank
          | F==  R==|     R rear rank
          | F==  R==|     == bar and number
          +---------+
          [m][t][b][s]
            command name
```

## Deploying a squad [M] C, E

The same window at the same place, with movement type instead of the name. The speech window below it states the cost and asks for agreement. The map stays visible.

## Speech and events [M] B, C

- Speech window: always 5-95% across and 65-92% down, three lines, a small marker on the lower edge when it waits for the player.
- A speaker's half-length portrait stands without a frame directly on the map, in the middle, about 22% wide and 27% high, its lower edge at about 57% down. Portraits are detailed and heavily shaded. In scenes with two speakers they stand left and right. [V] I
- Short events use a jagged white shout balloon, about 22% wide and 9% high, above the squad: battle met, town freed, something found, thanks after a good card. Nothing pauses the picture visually beyond this.

## Town or temple [M] B, E

- There is no separate town screen. On arrival come the balloon, a naming line in the speech window, the offer of a card, and then a hint.
- The place is shown as an unrolled parchment with a small sepia town view, 25-75% across and 21-50% down, over the squad. A hooded local's portrait may take the same place.
- Hidden places are announced as found, then as freed, in two steps.

## Card drawn [M] B, C

The card stands at the left, 9-34% across and 3-60% down: a quarter of the width and over half the height, cream border, numeral above and name below. The speech window below names the card, then its effect. The squad stays visible in the centre with its balloon. The choice to draw is an ordinary yes or no in the speech window.

```
+--------------------------------+
| +-----+                  00000 |
| |  X  |     <balloon>      (O) |
| | art |        P            |  |
| |name |                     V  |
| +-----+                        |
| +----------------------------+ |
| | effect in words            | |
| +-------------v--------------+ |
+--------------------------------+
```

## Daily accounts [M] B, D

A blue window at 25-74% across and 21-79% down with four pairs of lines: town aid, upkeep, money carried over, new total. Labels sit at the left, signed amounts at the right on the line below. The map stands still behind it at noon.

## Shop [M] C

One blue window at 19-81% across, 8-50% down, straight over the map. Five lines are visible, item at the left and price at the right, with the hand before the current line. Money remains readable at its usual place. No shopkeeper, picture or description is shown on this step.

## Battle [M] C, D

- **View:** fixed, from above and to one side, at the classic two-to-one slope (about 27 degrees on screen). The floor is a long rectangular slab with a brown wooden rim lying on a dim brown still life. Its back corner is at 31% across and 18% down, its front corner at 69% across and 96% down. The left and right corners are cut off by the screen.
- **Sides:** the enemy is at the upper left, facing down and right. The player is at the lower right, seen from behind and to the side, facing up and left. This was the same in every battle shot, also when the enemy attacked. [V]
- **Ranks:** a rank runs parallel to the short side, from lower left to upper right. Neighbours are about 12% across and 7% up apart. The rear rank stands about 9% farther back in each direction. The gap between the two front ranks is about 30% across and 18% down, enough for an attacker to be seen crossing it.
- **Size:** a person is 13-15% high and 9-11% wide. Golems, griffins and wolves are 17-19% high and 14-16% wide. Everyone is on screen at once, even with five a side.
- **Player's panel:** upper right, 66-97% across, 4-32% down, blue. **Enemy's panel:** lower left, 3-34% across, 68-96% down, red or green. Each fills the corner its own side does not use. Both show the formation, turned to match the field: the player's front rank is on the left of its panel, the enemy's on the right of its own.
- **Caption:** a blue box at 55-95% across, 78-91% down holds the tactic at the start, then the name of a spell or special attack, and the winner at the end. It is red when the enemy casts. [V] F, G Plain blows have none.
- **Damage:** white digits about 4% high pop up over the target's head. Misses, stunning, shields and level gains are written there in small capitals. [V] This corrects `REFERENCE_LOOK.md`, which had not seen a number.
- **Magic:** the floor darkens while figures keep their colours; sparks or shards cover about half the opposing side. Cards can light the whole screen. [V]
- **Fallen members** vanish from the floor; their figurine stays in the panel with an empty bar and a zero. [V]
- **Floor:** changes with terrain: grey cobbles at a base, yellow flagstones with grass on a road, grass, bare soil, water. [V]
- **Absent:** turn order, score or damage share, names of members, time left, a log, or any button until the menu is called.

```
+--------------------------------+
|  still life         +--------+ |
|        /\           | player | |
|   E   /   \         | panel  | |
|  E  E /      \      +--------+ |
|  /  e            \             |
| <        gap         p   \     |
|  \            p    P           |
| +--------+  p   P       /      |
| | enemy  |    P  +-----------+ |
| | panel  |       | caption   | |
| +--------+       +-----------+ |
+--------------------------------+
 E, P rear rank   e, p front rank
```

### Battle menu [M] C, D

- Four tiles in the middle, 38-62% across, 50-56% down: card, tactics, flee, animation on or off. Against neutral creatures a fifth is added, for recruiting.
- Tactics opens a list of four lines in a blue box at the upper left, about 9-48% across and 8-38% down.
- Cards open a list at the same place, seven lines deep and down to 56%. The effect is explained in a box at the lower right, 41-93% across, 68-92% down. Several cards can be used in one fight. The lists are allowed to cover the enemy.

### Battle result [V] C, D, E

No report. The caption changes to the winner's word, level gains pop up over the members, both panels show the remaining health, and the map returns.

## Stage won [M] C, D

Two pictures over the darkened map. First the parchment view of the captured base with the speech window. Then no window at all: a large silver-blue heading across the full width at 16-28% down, an orange line at 44-49%, and the bonus money in two lines at 62-78%. No statistics, rating or list of the fallen.

## Army overview [M] C, D, G

- A wall of rough stone, light at the top and black at the bottom, behind everything.
- A blue header hangs from the top edge, 9-91% across, 0-14% down. With nothing chosen it shows squads, characters and money; with a squad chosen, its number, leader, cost and movement type.
- Squads are panels of 31% by 28%, laid out in columns: 1 to 3 down the first column, 4 to 6 down the second, and so on. Three columns fit and the edge of a fourth shows that it scrolls. Only the chosen panel is at full brightness; all others are dimmed. Reserves form a tall double column at the right.
- Commands are a row of eight tiles across the middle, 25-74% across, 50-56% down, laid over the panels.

```
+--------------------------------+
|  [ no. leader | cost, move  ]  |
| +--1--+  +--4--+  +--7--+  +-- |
| |F= R=|  |F= R=|  |F= R=|  |   |
| +-----+  +-----+  +-----+  +-- |
| +--2--+ [][][][][][][][]+  +-- |
| +-----+  +-----+  +-----+  +-- |
| +--3--+  +--6--+  +--9--+  +-- |
| +-----+  +-----+  +-----+  +-- |
+--------------------------------+
```

### Status sheet [M] A, C

The squad's panel stays at the left, 4-34% across, 14-42% down, with the hand on the member. The sheet fills 41-96% across and 7-99% down. From the top: figurine with size letter, name, class; level and health; six abilities in two columns of three; cost; experience still needed; front attack with its count; rear attack with its count; movement type; item; and whether the person may lead. No portrait or large figure. PlayStation adds the battle figure under the small panel. [V] H

## Class change [M] D, [V] J

There is no separate screen. On the army overview the bars are replaced beside every member of every squad at once by three signs: an arrow for an advance now possible, a circle for another possible class, and a cross for none ([I] for the exact meanings). So the whole army can be checked at a glance. On the stage map the same signs fill the squad window, and a yes or no question follows in the speech window. How the list of target classes looks was not seen.

## PlayStation differences [V] H

Fourteen small shots. The arrangement is the same almost to the pixel. The still life is a sharper painted book on a dark table and the battle floor is stone slabs or planks; map colours are darker and hazier; a red line joins a squad to its destination and enemy target; panel frames have small ornaments; lettering is in a decorative capital face. The minimap, the top view and the city list were not among the shots.

## Numbers found

- **Card damage, one case.** [M] D Attack card number 19, the Sun, which strikes by low alignment. Between the shot of it being chosen and the next menu, two enemy wizards fell from 96 to 51 and from 95 to 54, that is by 45 and 41, and the enemy leader stayed at 120. On the player's side three fighters lost 58, 25 and 20, the leader 4 and the cleric 1. Some of the player's losses may be from ordinary enemy blows in between. The player's leader was probably at level 2 [I]. One case cannot show how damage grows with level.
- **Deciding the winner.** [S] K, citing the manual: the side that dealt more damage wins, and neither damage from cards nor health restored by magic counts. On a tie both sides fall back a little. `GDD.md` section on scoring counts card damage and 75% of healing, so this conflicts with it and should be checked against video or the code notes.
- **Push-back.** [S] D: the loser is thrown opposite to the winner's direction of travel, so the side from which a squad attacks decides where the enemy goes. The distance is given only as a little. No clean pair of shots before and after was found, so it remains **unmeasured**.
- **Leader lost.** [S] D, K: the squad can no longer be steered and returns to its base.
- **Marching pace.** [M] from the dial, B: in the first stage a plains squad left its base at noon, went to the island at the south, and reached the hidden town in the far northeast at about midnight, by way of the middle of the map. A tour of a small region thus takes about half a day. In the second stage squads left at noon and had fought their way to the last town before the enemy base by the next morning [I]. Seconds per day are unknown.
- **Healing in towns.** [S] C, K: gradual, in towns, temples and bases. The rate is **not found**.
- **Healing items.** [S] C: the two common items restore 50 and 100 health and cost 400 and 700. The return-to-base and revival items cost 2,000 each; a fifth, whose use was not explained, costs 3,000. [M]
- **Limits.** [S] K: 25 squads, 10 in the field, 100 characters. The home base being taken loses the stage; the main leader's death ends the game.
- **Deployment and upkeep.** [M] C, D: one squad cost 1,790 to send out; the daily bill was 620 for the leader's squad alone and 10,510 with five squads out.

## Still unseen

| Wanted | State |
| --- | --- |
| Stage map menu, list of deployed squads, options, save, pause sign | not seen |
| Equipment, item use, shop amount and confirmation, hiring | not seen |
| Class list during a class change | not seen; the signs were |
| Lost or drawn battle, push-back distance and speed | not seen |
| Length of a day, march speed per terrain, healing rate | no number found |
| Order and length of battle movements, camera moves, zoom | needs video |
| PlayStation minimap, top view and city list; all Saturn screens | not seen |
| Ending | not seen |

## Sources

Shots are by native size unless noted. The Japanese diary is of the Super Famicom version, which has the same layouts as the American one wherever both were seen.

- **A** [Poppo diary 1](https://studiopoppo.jp/poppoblog/game-play/107943/): title, questions, status sheet
- **B** [Poppo diary 2](https://studiopoppo.jp/poppoblog/game-play/108040/): stage 1, day and night, towns, cards, accounts
- **C** [Poppo diary 3](https://studiopoppo.jp/poppoblog/game-play/108087/): battle and its menu, army, world map, far view, deploying, shop
- **D** [Poppo diary 4](https://studiopoppo.jp/poppoblog/game-play/108153/) and [5](https://studiopoppo.jp/poppoblog/game-play/108198/): many squads, battles, cards in battle, class change signs
- **E** [Poppo diary 34](https://studiopoppo.jp/poppoblog/game-play/110375/): enemy window, town views, late battles
- **F** [Nintendo Life, 9 shots](https://www.nintendolife.com/games/snes/ogre_battle_the_march_of_the_black_queen/screenshots)
- **G** [RPGFan gallery, 15 shots](https://www.rpgfan.com/gallery/ogre-battle-the-march-of-the-black-queen-screenshots/)
- **H** [PSX Data Center](https://psxdatacenter.com/games/U/O/SLUS-00467.html): PlayStation, 14 shots
- **I** [Super Famicom RPGs, 11 shots](https://superfamicomrpgs.blogspot.com/2018/02/game-21-ogre-battle.html), and one battle shot at [Digitally Downloaded](https://www.digitallydownloaded.net/?p=53679)
- **J** [Poppo diary 6](https://studiopoppo.jp/poppoblog/game-play/108211/) and [15](https://studiopoppo.jp/poppoblog/game-play/109283/): class change on the map, towns after victory
- **K** [Ceciry, notes from the manual](https://ceciry.com/2013/11/27/381300176-html/), with three photographs of a television screen

MobyGames, GameSpot, StrategyWiki, TCRF and several others refuse automated access and were not used. LParchive and Hardcore Gaming 101 ask AI agents to stay away in their robots rules; four of their pages were fetched before this was noticed, then deleted, and nothing here comes from them.
