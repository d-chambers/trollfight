# Story

Owner: Narrative Director. Ids here are stable; the script in `src/data/story/` uses them exactly. Where a rule needs numbers (reputation, alignment), both scales are assumed to run 0 to 100 with a neutral start at 50.

## The one-page version

When a troll dies, somebody who loved them puts two pennies on the table and says "You're paid up. Cross over." This is called the last toll. It is said once, and it cannot be taken back. A troll nobody pays up for has not finished.

Thirty-one years ago Osk Underspan broke the chains that held trolls under other people's bridges. The winter after he won, eleven hundred and four free trolls starved. The ground was too hard to dig, so the dead were stood in a line in the snow to wait for the thaw. Osk walked the line every night and read their names. One night, somebody answered.

He never said the last toll again. He is the White King, and he is still reading.

The player starts the game by saying the last toll for their predecessor. They end it holding the roll of names, and decide what to do with it.

## The rules of the dead

These stay fixed, so the ending is earned rather than explained.

1. A troll whose last toll is unsaid gets up when the Parade's drums come near.
2. The steady (the Paraders' polite word for the walking dead) do not eat, sleep, sicken or grieve. They are not cruel and they are not in pain.
3. They keep nothing new. First they lose songs, then the names of things, then what they were walking toward. They stop asking for anything.
4. They must keep moving or be called by name. A steady who stops and is not called lies down.
5. The last toll releases them. Anyone who knew them can say it. It works on a stranger only if someone tells you the name.
6. The power was never in Osk. It is in anyone who will not say it. This is why killing him is not enough, and why the player can take his place.

## The land

**Murrow** is one long slope. Water runs down it from the snow, through the Turnip Hills, into the marshes of the Low Bridges, and off the edge of anybody's interest. Trolls live along the water because that is where the bridges are.

- **The Low Bridges** (`map1`): marsh, reeds, forty-one bridges and an argument about a forty-second. Everything is damp, including the bread.
- **The Turnip Hills** (`map2`): red clay, hedges, beech woods. The hills feed the whole country and mention it often.
- **The Long White Road** (`map3`): a straight causeway through snowfields, built by the Parade to march on. There are no inns on it.
- **Halt** (`finale`): the capital, named by the King. Its hall is the Standing Court. It has no chairs.

## A short history

- **The Pier Years.** Two centuries. The Causeway Barons, human bridge-owners, chained trolls beneath their spans as living supports. A troll born there took the surname Underspan.
- **The Breaking**, thirty-three years ago. Osk Underspan slipped a pier chain, went back for the next troll, and kept going back. Every night he called the roll to be sure he had everyone. It took two years. The Barons left and burned the granaries on the way.
- **The Free Winter**, thirty-one years ago. More trolls died free in four months than in both years of war. The songs say Osk died of it too. Those who knew better let the songs stand.
- **The Quiet.** Three decades of ordinary troll life: bridges, soup, lawsuits. A pale column was sometimes seen in the far north. People preferred not to discuss it.
- **The Parade.** Two years ago it came south. It does not burn towns. It walks through, drums going, and in the morning fewer people live there and more people are walking.

## The Hearthfolk

Trolls who want an ordinary life, including the end of it. They keep bridges, take tolls, feed whoever turns up, and hold grudges over generations because a grudge is a way of remembering someone. They have no king and no headquarters. They have a **reeve**: whoever last said the toll for the previous reeve.

**Their case.** A life you can lose is the only kind that has anything in it. Grief is what you owe for having been fed. The steady are safe because there is nobody there to hurt.

**What is wrong with them.** They are quarrelsome, provincial and bad at planning. They did let people starve. Several have used "that's the way of things" to avoid carrying a sack uphill.

**Sayings.** "Paid up." "Mind the step." "Have you eaten?" (which means sorry, hello, and I was worried).

## The Paraders

Living trolls who walk with the King. They wear undyed cloth and one strip of white at the left wrist, where a pier chain used to go.

**Their case.** They have stood at a small grave. No child has starved in a Parade town in two years. There are no orphans, because nobody is gone. If someone offered to give your sister back tonight, a bit quiet, able to hold your hand, what argument would you make to her about the turning of the seasons?

**What is wrong with them.** They need everyone to agree. One unwalked town is a town where someone may die, so they cannot leave it alone. And the steady do go quiet, then quieter. Paraders notice this. They do not say it to one another.

**Sayings.** "Walk easy." "Nobody left behind." "The steady" for the dead, "the settled" for the paid-up, said with pity.

Write every Parader as someone the player might have been with a worse winter. They never cackle. They offer you a coat.

## The White King

**Osk Underspan** (`white_king`), he/him. Pier-born, one wrist thinner than the other. A gentle, exact man with a clerk's memory. He knew everyone's name and their mother's name, and that was the whole of his leadership.

He is not mad and has not forgotten himself. He has not slept in thirty-one years, because the eleven hundred and four in the Standing Court are stood still, and must be called every hour. Once, he coughed during the name of Perrin Slate, and Perrin Slate lay down. He has not coughed since.

He sent the Parade south because he heard people were still dying there.

**What he wants from the player:** someone to take the next hour. He would never say so. The player should work it out one line before he does.

### How the player learns it

| Stage | Where | What the player learns | How |
| --- | --- | --- | --- |
| 0 | Opening | The last toll works. Unpaid dead get up. The King is said to be a foreign thing from the north. | Dunnock's wake |
| 1 | `map1` | He is a troll. Paraders sing pier songs. An old chain cuff bears his mark, a tally of five. | The Toll House Under; Marshal Marrable: "He cut my chain." |
| 2 | Camp 1 | Grumma knows whose mark it is, and changes the subject to onions. | `camp1` |
| 3 | `map2` | The mark belongs to Osk Underspan, whom every child learns a song about. The song's last verse is a lie. | The sexton's ledger, or Marshal Harrow |
| 4 | Camp 2 | How it starts: a name, called because you could not stand not to. The player may do it themselves. | Dob |
| 5 | `map3` | The Free Winter, the line in the snow, the first answer. Grumma's son Wick is in that line. | Grumma, on the main path in `map3_intro`; more in `map3_reading`, `map3_mittens`, The First Camp |
| 6 | `finale` | He cannot stop. He wants to be relieved. | The King |

## Cast

Speech habits are load-bearing: a line should be attributable with the name covered.

### The player

`leader`. The new reeve, they/them, named by the player (`{leader}` in text). Their class is Hearthlord. They speak only through choices, which are short and plain. *Visual:* a broad troll in a patched oilskin with the reeve's ladle at the belt and Dunnock's two pennies on a cord.

### Hearthfolk companions

| Id | Name | Class, pronouns | Role and personality | Speech | Visual |
| --- | --- | --- | --- | --- | --- |
| `grumma` | Grumma Sedge | `souptender`, she/her | Company cook, about seventy, unflappable. Marched with Osk and has hidden it for thirty-one years. Her son Wick is in the first line. | Statements. Feeds people instead of answering. Never says "dead". | Small, wide, moss-grey hair in a knot with a wooden spoon through it; apron with burn marks. |
| `hodd` | Hodd Causey | `tollwarden`, he/him | Bridge officer. Charges every traveller, including invaders. Believes that a thing written down has been treated fairly. | Regulations, exact sums, no contractions. Never knowingly funny. | Tall, square, slate-blue skin; bridge-iron armour, receipt book chained to the breastplate. |
| `nettle` | Nettle Crake | `slinger`, she/her | Scout, nineteen, first to argue and first across. Her brother Rush joined the Parade last autumn. | Fast, interrupts, asks the question everybody is avoiding. | Lean, bark-brown, one torn ear; sling as a headband, too many pockets. |
| `pell` | Pell Oddment | `hedgewitch`, they/them | Card reader and hoarder. Several of their tarot cards are replacements drawn on turnip labels. Frightened most of the time and present all of the time. | Qualifies everything. Prices things. Honest when it is inconvenient. | Thin, greenish, big spectacles; coat hung with keys, spoons and one door handle. |

`dob`, Dob Fennel, he/him, about twenty: the pot-carrier. Not a squad unit. Cheerful, and collecting the names of soups. He dies in `map2`. *Visual:* round-faced, freckled moss, an enormous pot on his back like a shell.

`dunnock`, Reeve Dunnock, she/her: seen once, on her own kitchen table.

### Recruits

| Id | Name | Class | Where and condition | Personality and speech | Visual |
| --- | --- | --- | --- | --- | --- |
| `tansy` | Tansy Mire, she/her | `beastkeeper` | `map1`, liberate Eelmarket. Always willing, and the mossback (a level 3 `mossback`) comes too. | Talks to people the way she talks to cattle, calmly and with one hand on them. Trusts a troll by how they stand near an animal. | Big shoulders, reed hat, a mossback calf asleep on her boots. |
| `isk` | Isk Sexton, they/them | `gravedancer` | `map2`, find Sexton's Rest. **Refuses below reputation 40, or with two or more deals open.** If refused, comes to camp 2 on their own if Dob is paid up and reputation has reached 40. Leaves at camp 2 if Dob was called, and returns at camp 3 if he is then let go. | Out of work, professionally offended by the Parade. Precise and courteous. Measures people by eye. | Long, charcoal skin, a black coat brushed clean; spade ground to a sword edge. |
| `mump` | Mump Tarrow, he/him | `dollwright` | `map2`, liberate Rootmarket and pay his bill (300), or half at reputation 60. Any reputation. Asks again at camp 2. | Sells to both sides and says so. Finds conviction embarrassing. Is kind only when he thinks it looks like business. | Round, ochre, waxed moustache, clay to the elbows, a doll the size of a hand on his shoulder. |
| `rush` | Rush Crake, he/him | `stonefist` | `map2`, meet him at Hollowell. Defects at reputation 45 or more, **or** if Marrable was spared. Parader drummer. | Nettle's older brother. Careful sentences, as if carrying something full. Joined because their father was dying. | Nettle's face, better fed; white wrist strip, drumsticks in belt, knuckles bandaged. |
| `ottoline` | Ottoline Kerb, she/her | `banneret` | `map3`, liberate Coldkettle. Needs the old tally cuff, the sexton's ledger, or reputation 55. Refuses with three or more deals open. | Osk's quartermaster in the Breaking. Drily furious for three decades. Speaks in inventories. | Iron-haired, one arm, faded red war-banner worn as a shawl. |
| `olm` | Olm, he/him | `barrow_giant` | `map3`, find Olm's Barrow. Joins if the player says to let the drums pass quietly, not if they try to order him. | Asleep since before the Pier Years. The drums woke him. Wants them stopped. Three to five words at a time. | Hill-sized, turf hair with a small tree in it, stone teeth, a nightcap made from a sail. |

### Parade commanders

| Id | Name | Map | Who they are | Speech | Visual |
| --- | --- | --- | --- | --- | --- |
| `marrable` | Marshal Ebba Marrable, she/her, living | `map1` | Schoolteacher of the Widewater. Seven of her pupils went through the ice two winters ago. They walk behind her in order of height. She taught Nettle and Rush to read. | Patient, complete sentences, praises effort. | Neat, silver-green, chalk-dusted cloak, white slate slung like a shield. |
| `harrow` | Marshal Jonas Harrow, he/him, living | `map2` | Farmer. The steady pick his fields day and night and he feeds three valleys with them. Has never lost an argument about yields. | Quantities. Answers a moral question with a number. | Huge, red-clay skin, straw cape, pale-iron pitchfork. |
| `linnet` | Marshal Linnet Rook, she/her, steady | `map3` | Osk's second in the Breaking, and the first to answer the roll. She guards the road because he asks her to, every morning. She has started to lose nouns. | Short, exact, with gaps where a word is gone. | Slight, frost-white, old red war coat bleached pink, holes where medals were. |
| `prim` | Prim, Keeper of the Hour, they/them, living | `finale` | Stands beside the King and touches his sleeve when it is time. Loves him, and is helping to destroy him. | Whispers. Always knows what time it is. | Narrow, wax-pale, white livery, an hourglass on a chain. |
| `white_king` | The White King, Osk Underspan, he/him, living | `finale` | See above. | Quiet and courteous. Uses everyone's full name. Breaks off to say a name from the roll. | Very tall, chalk-white, crown of broken chain links, the roll wound round one arm like a bandage. |

Bit parts with portraits if there is room, otherwise the generic `townsfolk`, `parader` and `steady` heads: `wick` (Wick Sedge, Grumma's son, nine, steady).

## Places

Ids are for map data. Flavour text is in `src/data/story/towns.js`.

**`map1`, base Mudwick Span, enemy base Widewater School.** Towns: Soakham, Pennywade, Eelmarket, Crook Ferry, Nether Tilt, Upper Ditch. Temples: the Drowned Bell, Chapel of the Second Helping. Hidden: the Toll House Under (the tally cuff), Grudge Island.

**`map2`, base Stygate, enemy base Harrow Grange.** Towns: Hollowell, Rootmarket, Great Turnip, Lesser Turnip, Cider End, Fallow Cross. Temples: Shrine of the Good Spade, the Stooped Oak. Hidden: Sexton's Rest (Isk and the ledger), the Dry Cellar.

**`map3`, base Last Chimney, enemy base Halt Gate.** Towns: Coldkettle, Mile Nine, Candle Row, Oxbell, Frostpenny, Sledgewright. Temples: House of Folded Hands, the Warm Stone. Hidden: Olm's Barrow, the First Camp (where the line stood).

**`finale`.** The Standing Court.

## Branches

Kindness goes wrong a step at a time. Each map offers a deal a sensible, struggling player would take. It pays at once and in full. It costs 5 reputation when it is made, and most of its price comes later, when somebody notices. No choice announces its price beforehand, because that would mark the right answer. Paying a deal off gives back part of what it cost, never all.

**`story_kept`** counts the "just until" deals still open, from 0 to 6. Every deal marked * below adds one. Closing it takes one away. Three or more closes `hearth`, turns Ottoline away, and makes the King, the finale and the `crown` ending speak of it as a habit. Two or more when the player meets Isk turns them away too.

| Choice | Temptation, paid now | Price, paid later | Where it echoes | Way back |
| --- | --- | --- | --- | --- |
| Dunnock's last toll: say it, or wait | A moment longer | None | The King quotes it | None needed |
| * The wounded boy (`map1_rout`): fetch Grumma, or do as he asks | 250 gold | Reputation -3 at `map2_intro` | He is hoeing beside his mother; the King; if helped, he is in the line in `hearth` | None |
| * The night watch (`map1_night_watch`): eleven of the dead guard the base, or are paid up | Second Bell never comes | Reputation -5 in `camp1` | People go round by the ford; the King; the bridge in `ashes` | 200 gold, any camp |
| * Marrable's class: pay them up, or leave them "just for now" | 400 gold | Reputation -6 at `map2_intro` | A letter; `pupils` squad in the finale; the King; `hearth` | 400 gold, `camp2` or `camp3` |
| Marrable: spare or banish | None | None | Rush listens if she is spared; `hearth` | None needed |
| Rush: go to his father, take him, or send him home | A recruit | Refused, he drums at Halt | `rush_drums` squad; endings | None |
| The seed corn (`map2_dry_cellar`): send it on, or sell it | 400 gold | Reputation -2 in `camp3` | Ottoline counts forty sacks | None |
| * Harrow's harvest: release them, or "just until the crop is in" | 600 gold | Reputation -10 and alignment -4 at `map3_intro`. Released, a cart of bread comes instead: reputation +4 | Bread nobody will take; the King; `hearth`, `ashes` | 900 gold, `camp3` |
| * Dob: say the toll, or say his name | Dob back, and 6 soup flasks | Isk leaves at once. Reputation -8 and alignment -6 at `map3_intro` | `camp3`, the King, `crown`. `hearth` needs him released | Free, `camp3` |
| The Frostpenny tray (`lib_frostpenny`): spend it, or carry it to the King | 700 gold | None | The King; who has pennies in `hearth` | None needed |
| * The fallen (`map3_call`): read the list, or carry them to a temple | Every fallen troll stands at 50% | Reputation -9 in `camp3` | They never ask for seconds; the King | 1200 gold, `camp3` |
| Linnet: pay her up, or ask her to come | The left aisle stands aside in the finale | She has to get up again | She tells the King; `hearth` | None needed |

The kind answers give a little reputation at once (1 to 4).

**Closing deals.** `camp1` offers the night watch alone. In `camp2` and `camp3`, "Go over Hodd's open receipts" lists every open deal the player can pay for. Ottoline comes to `camp3` by herself if she was put off by `story_kept` and it has fallen below 3.

**Changing a price.** Closing prices are in the `accounts` node of `camp2` and `camp3`, and in the `relieve` choice of `camp1`'s `hub`. Each appears three times in its choice: the text, the `gold` condition and the `gold` effect.

### Endings

After the King falls to one knee, the roll is on the floor and the next hour is due.

- **`hearth`**, "Ask them to help you read." Needs reputation 60 or more, leader alignment 35 or more, Dob released, and `story_kept` of 2 or less. Otherwise the player can still ask, and sees why it cannot be done before choosing again. The people the player freed come up the road. It takes three days to read everyone out. The last name is Osk's.
- **`crown`**, "Read the next name. Just this hour." Always offered. After three or more open deals the text treats it as what the player always does; after none, as a surprise. Below reputation 30 it is the only option other than breaking the roll, and nobody is in the hall to object. Years later a small company with a soup pot crosses a bridge toward the player.
- **`ashes`**, "Tear the roll." Always offered. The drums stop everywhere at once. The steady lie down in fields, doorways and rivers, and nobody got to say anything. The war is won. The Hearthfolk and Paraders cannot look at each other, and the bridges stand empty.

The player should be able to defend each choice at the moment they make it.

All story flags carry the prefix `story_` in data (`story_dob_paid`). The ending is a string flag: `story_end` is `hearth`, `crown` or `ashes`.

## Wiring

`story_kept` is a number. Scenes hold their own recruits, reputation, alignment and gold effects. Maps only need to start them.

| Scene | Start it when |
| --- | --- |
| `opening`, `departure` | `rules.openingScene`, `rules.departureScene`. `departure` queues `departure_bridge` and `departure_dawn` itself. |
| `<map>_intro`, `<map>_outro` | The map's `intro` and `outro`, for all four maps. |
| `camp1`, `camp2`, `camp3` | `camp` of `map1`, `map2`, `map3` |
| `<map>_boss`, `finale_king` | Once, as a battle against the commander's squad begins (`inBattle` with that squad's id) |
| `lib_<site id>` | `onLiberate` of each town and temple that has one (every one except the four recruit towns) |
| `map1_tansy`, `map2_rush`, `map2_mump`, `map3_ottoline` | `onLiberate` of `eelmarket`, `hollowell`, `rootmarket`, `coldkettle` |
| `map1_toll_house`, `map1_grudge_island`, `map2_isk`, `map2_dry_cellar`, `map3_olm`, `map3_first_camp` | `onReveal` of `toll_house_under` (add 300 gold), `grudge_island` (add a card), `sextons_rest`, `dry_cellar` (add gold and an item), `olms_barrow`, `first_camp` |
| `map1_rout` | One small living-Parader squad on `map1` is defeated |
| `map2_dob` | `map2`, day 2, at dusk. If the map is won first, `camp2` covers it. |
| `map1_night_watch` | `map1`, once, day 1 at 21:00, not in battle. `second_bell` and its message appear only without `story_night_watch`. |
| `map3_call` | `map3`, once, when a large share of the army has fallen, not in battle |
| `map3_letter`, `map3_drummer`, `map3_reading`, `map3_mittens` | `map3`, once each, in this order, on successive days before the marshal marches, not in battle. `map3_mittens` not once she is defeated. |
| `map1_base_taken`, `map2_base_taken`, `map3_base_taken` | Once, when the player takes the commander's base while the commander is out and not defeated |
| `finale_prim` | Prim's squad is defeated. The `left_aisle` squad appears only without `story_linnet_sent`. |
| `finale_glass`, `finale_warning` | `finale`, day 5, and day 8 at 20:00, while neither Prim nor the King has been beaten. They say, in the company's words, that the hall moves only at Prim's word. |
| `finale_alone`, `finale_walks` | `finale`: dusk of day 9 if Prim is beaten and the hall stays; when the King sets out for the door. |
| `finale_rises`, `finale_rises_far` | `finale`: the King is beaten the first time at his place, or after he has set out (`finale_king_out`). In both he is back at his place and heads for the door. |
| `ending_hearth`, `ending_crown`, `ending_ashes` | `rules.endings`, on `story_end`, with `ashes` as the last always-matching entry. Each queues its own last scene. |
| `tut_deploy`, `tut_move`, `tut_liberate`, `tut_card`, `tut_battle`, `tut_result`, `tut_formation`, `tut_night`, `tut_income`, `tut_temple`, `tut_shop`, `tut_enemy_near`, `tut_base_empty` | `map1` only, one at a time. See `src/data/story/map1.js`. |

Site names and flavour are `places[<site id>]`, and names, titles and pronouns are `people[<character id>]`, both exported from `src/data/story/index.js`. `parader`, `townsfolk`, `dob` and `dunnock` are dialogue-only.

Named characters who fall in battle are laid out, not dead: they can be revived at a temple and turn up in camp hurt. Dob is the only companion the story kills. The four companions should not be dismissable.

### Who is there to speak

Anyone in the army can be laid out, dismissed or never recruited. A line by one of them carries `or`: another line, by somebody else or by nobody, that is said in its place, or `null` to leave it out. A line needs no `or` only where every way to it has made sure of the speaker (`hasCharacter` with `alive: true`, or the scene that recruits them), or before the first battle. The leader can be laid out too: `finale_king` has them hear the King from the floor by the door.

A commander met away from home gets another opening, chosen by whether one of our squads is near the base (`squadNear`), not by the date.

## Side maps

Four optional journeys, each opened in a camp and closed for good when the next main map starts. Everything later must also make sense to a player who never went. What joins the first three: somebody kind kept quiet. The fourth is there for the fun of it.

- **`side1`, the Drowned Toll** (camp 1). For thirty years Dunnock sent the King one letter each winter: the names of the marsh's drowned whom nobody had paid up for. In return the drums never crossed at Mudwick Span. She could have said the words herself. The letter two winters ago had Marrable's seven on it, and that is why he came south. His replies are under the loose step. Flags: `side1_rope`; then `side1_told`, `side1_burned` or `side1_letter` (one more letter, for 300); `side1_sib`.
- **`side2`, the Night Fair** (camp 2). Hodd's second copies go to a Bridge Office that has not existed since the Pier Years, and from there to the King's roll. He never knew. Flags: `side2_copies`; then `side2_burned` or `side2_sent` (400); `side2_mags`.
- **`side3`, the Quiet Quarry** (camp 3). Linnet Rook was alive when she first said "Here". She died five nights later and asked the cutters not to tell Osk. The next name on the roll was Wick Sedge: he was the first of the dead to answer, and nobody says so. Flags: `side3_stone`; then `side3_carry` or `side3_leave`.
- **`side4`, the Bridge That Walked** (camp 3, beside the quarry, in either order or not at all). Patience, a bridge wyrm who had held up a village's bridge for so long that everybody forgot she was one, has got up and walked off with it. Bartle Plumb wants her for the Parade. No twist, and nothing later depends on it. Flags: `side4_met`; then `side4_joined` or `side4_home`.

Side maps set no `story_` flag and never touch `story_kept`. Their echoes in the main story:

- **Camp 2:** sit with Hodd (any `side1_rope`).
- **Camp 3:** `letter` (`side1_letter`, 4 reputation lost), `carter` (`side2_sent`, 4 reputation lost), and what Hodd says about the second copy.
- **`finale_king`:** `letters` or `letter`, `copies_burned` or `copies_sent`, `letters_burned`, and `breath`, `breath_linnet` or `breath_paid` (`side3_carry`): he saw Linnet's breath on the first night, and never said so.
- **Hearth:** the rope, the copies or the unlisted, Linnet's "I started it" (`side3_stone`), and Osk telling it himself (`side3_leave`).
- **Crown:** a breath in the front row, a letter from the marsh, a box from the fair.
- **Ashes:** the copies, and the empty place under the step.

Sib and Mags are optional recruits. When they are on their feet, each has one line in a later camp (Sib `camp2`, Mags `camp3`), one at `finale_intro`, one in `hearth` and one in `crown`.

Seeds that read innocently without them: Hodd's second copy (`camp1`), Grumma's soup (`map3_first_camp`), the step, the mooring knot, and "Was it quick?"

`story_ever_kept` is set by every "just until", and by paying one off. It stays set, so that the crown ending never says the player had not done it before.

## Style rules

- A text box is 3 lines of 50 characters. One idea per box.
- Jokes come from what a character cares about. Hodd is serious about receipts.
- After a loss, leave the next box plain.
- No prophecy, chosen one, ancient evil or "darkness". Nobody explains the theme.
- Instructions are spoken by the person whose job it is: Hodd on tolls and money, Nettle on movement, Pell on cards, Grumma on healing and rest.
