# What players say about Ogre Battle: The March of the Black Queen

This is design research for an original game, with its own name, characters, art, look, levels and music. It records which kinds of decision players enjoy or resent, in paraphrase. It is not a source of story, names, maps, class art or text to reuse.

## How to read this

- **Repeated**: seen in three or more independent sources. **Some**: two sources. **Single**: one person's view.
- **[S]** marks a source read only through a search summary, because the site refused automated access. That covers all GameFAQs threads, Romhacking.net pages, StrategyWiki, TV Tropes, Destructoid and Giant in the Playground. Check these before relying on a detail.
- Rankings are a hand count over roughly 25 sources, not a survey. Published reviewers and surviving fans are over-represented; people who quit early are under-represented.

## 1. What people love, ranked by how often it comes up

1. **Building squads (repeated).** Class variety, front and back rows doing different things, and seeing a composition pay off in automatic fights.
2. **The live map above the squad fights (repeated).** Dispatching several units, terrain, flyers, interception and pausing to give orders. Reviewers often say little else plays like it.
3. **Choices with consequences (repeated).** Recruit or refuse, forgive or execute, hidden recruits and many endings. This drives replays.
4. **Tarot cards (repeated).** The opening reading sets the tone; later, cards are a scarce rescue in a losing fight and a small reward for each liberation.
5. **Music and atmosphere (repeated).** Praise is strong, though one review found tracks repetitive and the speech muffled.
6. **Day and night tied to alignment (some).** It makes timing part of the plan.
7. **Growth and promotion (some).** Ordinary recruits become rare, powerful classes.
8. **Discovery (some).** Hidden towns, treasure and secrets reward exploration and repeat runs.

Sources: [RPGFan, Wii](https://www.rpgfan.com/review/ogre-battle-the-march-of-the-black-queen-2/), [RPGFan, PlayStation](https://www.rpgfan.com/review/ogre-battle-the-march-of-the-black-queen-4/), [Digitally Downloaded](https://www.digitallydownloaded.net/?p=53679), [Power Up Gaming](https://powerupgaming.co.uk/?p=6538), [Nintendo Life review and comments](https://www.nintendolife.com/games/snes/ogre_battle_the_march_of_the_black_queen/review), [Hardcore Gaming 101](https://www.hardcoregaming101.net/ogre-battle/), [Game Developer](https://gamedeveloper.com/design/the-ogre-battle-games-srpgs-of-lordly-caliber), [Chasing Dings](https://chasingdings.com/2020/10/17/ogre-battle-the-march-of-the-black-queen-how-to-win-the-game/).

## 2. What frustrates them

1. **Reputation and alignment are opaque and hard to repair (repeated).** Players see the number fall without knowing why. A few kills of weaker enemies can push a character off course, and recovery is slow. One blogger resorted to a cheat for reputation while playing the rest normally.
2. **Unexplained rules (repeated).** There is no tutorial, equipment effects are hard to judge, and fatigue and alignment are unclear. Printed and online guides also contain errors.
3. **Slow pace and repetition (repeated).** Marching takes a long time, a map can last an hour, and late maps feel alike. The 32-bit ports add loading around each fight.
4. **Little control in battle (repeated, but divisive).** Newcomers call it watching rather than playing. Fans treat it as the point.
5. **Returning enemy waves (some).** Beaten units retreat, heal and come back, so careful play can feel like treading water while reputation drains.
6. **Unwinnable or badly damaged saves (single).** One player restarted after about ten hours.
7. **Thin story delivery (some).** Few scenes, many proper names.
8. **Moral lock-out (single).** One reviewer objects that most secrets need a noble run although dark characters are the strongest.

Sources: those in section 1, plus the [Locke N. mechanics FAQ](https://gopherproxy.meulie.net/gopher.endangeredsoft.org/0/gamefaqs-archive/snes/ogre-battle-the-march-of-the-black-queen/Mechanics-FAQ-by--Locke-N..txt) on returning enemies.

## 3. Dominant strategies and why they work

| Strategy | Why it wins | Evidence |
|---|---|---|
| A squad leader who grants extra attacks, two all-target casters and one large flyer | Extra actions multiply whole-squad damage, the enemy dies before replying, and flight ignores terrain | Repeated: [TASVideos](https://tasvideos.org/Forum/Topics/604), [RPG Classics](https://shrines.rpgclassics.com/shrines/snes/ogrebattle/strategy.shtml), GameFAQs [S] |
| Rush the boss with fast units and leave one guard at base | Winning needs only the boss; waves, upkeep and reputation loss all grow with time | Repeated: TASVideos, [Chasing Dings](https://chasingdings.com/2020/10/17/ogre-battle-the-march-of-the-black-queen-how-to-win-the-game/), speedrun route [S] |
| Hoard cards for bosses | Card damage bypasses squad strength | Repeated: same sources |
| Separate killers from liberators | Killing weak enemies lowers alignment; liberation is judged on the liberating unit's alignment | Repeated: [RetroAchievements guide](https://github-wiki-see.page/m/RetroAchievements/guides/wiki/Ogre-Battle:-March-of-the-Black-Queen-(SNES)), RPG Classics |
| Hold a town on the enemy's route | Defenders heal in towns and the AI keeps attacking the same place | Some: RPG Classics, RetroAchievements guide |
| Target the enemy leader | A leaderless squad goes home; the drawback is that it returns later | Some: RPG Classics, Locke N. |

**Design reading (inference):** the problem is less any one unit than three multipliers stacking: extra actions, all-target attacks and first strike. Separately, the liberator squad turns a moral system into bookkeeping.

## 4. Bugs, exploits and hidden mechanics

- **Level gap matters for alignment.** A [2024 fan test sheet](https://docs.google.com/spreadsheets/d/1r3tLjmlCbHe3RTOnB8GVTyE_3S8J7WaKYfKthRLXksg/) [S] says English guides omitted it from their formula. Older sources agree on the direction: killing weaker or nobler targets hurts, killing stronger or darker ones helps.
- **Only the killer's alignment changes**, while the whole squad gains experience (RetroAchievements guide, single).
- **Reputation decays with time.** Locke N. estimates about one point a day after a grace period of four or five days. The display is coarse, so small changes are invisible.
- **Myth: fighting changes reputation directly.** A [TV Tropes trivia page](https://tvtropes.org/pmwiki/pmwiki.php/Trivia/OgreBattleTheMarchOfTheBlackQueen) [S] calls this false; the effect passes through alignment and liberation.
- **Temples** are reported not to change reputation when liberated (Locke N. and GameFAQs [S]). Losing one may still hurt, according to the RetroAchievements guide.
- **Luck is poorly understood.** Its evasion effect is unverified, and one forum theory says drops ignore it [S].
- **Money timing.** Liberating just before the daily payment, or using an item to advance the clock, yields extra income (TASVideos, RPG Classics).
- **Randomness can be steered** by timing and game state, and reloading for treasure is common advice (TASVideos, RetroAchievements guide).
- **Reported faults [S], unverified:** magic, random drops and a character-size table, all targeted by a [fix patch](https://www.romhacking.net/hacks/649/); one shield that cannot be found; and a fault in obtaining a key story item, fixed in the [Nintendo Power version's translation](https://cdromance.org/snes-rom/ogre-battle-the-march-of-the-black-queen-np/).

## 5. Fan patches as evidence of what players want

All of this section is [S]: Romhacking.net refused access.

| Patch | Reported changes | What it suggests |
|---|---|---|
| [Hardtype](https://www.romhacking.net/games/1244/) | Sensible enemy squads, tougher late game, stronger female class line | Players want opponents who use the same rules well. The best received of the group |
| [Army Balancing Mod](https://www.romhacking.net/hacks/605/) | Lifts neglected classes, new promotions, wider monster attacks | Players want more viable squads. Mixed reception: one player found a new overpowered tank |
| [Reloaded](https://www.romhacking.net/hacks/2077/) | More classes and items, changed healing, movement and fatigue | Interest in depth; no player reviews found |
| [Gameplay fixes](https://www.romhacking.net/hacks/649/) | Repairs magic, drops and size data | Players want rules that do what they claim |
| [Nintendo Power version translation](https://cdromance.org/snes-rom/ogre-battle-the-march-of-the-black-queen-np/) | Exact mid-map save, unit reordering | Demand for convenience without altering rules |

No patch found removes the live map or automatic combat.

## 6. How later games handled the same ideas

- **Ogre Battle 64** dropped deployment costs and town income, replaced cards with a charged team attack, added stamina and fuller scenes, and hid its morality score. Opinion is split: one forum poster finds it a big improvement, while a Game Developer writer prefers the earlier game and calls the later one unbalanced. The hidden score can still surprise players with a bad ending, so hiding the number did not cure the confusion. Players also report a slow start, long tutorials and fleeing enemies.
- **Unicorn Overlord** kept live movement with pause and automatic squad fights, and added programmable tactics, battle forecasts and clearer systems. Critics received it very well as a cleaner successor. Forum complaints are that Normal is too easy, late fights drag, and the story has less political weight. No solid evidence was found that fans broadly miss reputation or day and night.
- **Symphony of War** kept squad building and automatic fights but made the map turn-based. Several Steam posters say it satisfies the craving, others place it closer to Fire Emblem. The squad layer therefore survives without live movement, but players notice the change of genre.

Sources: [HG101 on the N64 game](https://www.hardcoregaming101.net/ogre-battle-64-person-of-lordly-caliber/), [Nintendo Life forum](https://www.nintendolife.com/forums/wii/ogre_battle_64), [Game Developer](https://gamedeveloper.com/design/the-ogre-battle-games-srpgs-of-lordly-caliber), [Shacknews](https://shacknews.com/article/139042/unicorn-overlord-review-score), [ResetEra](https://www.resetera.com/threads/does-unicorn-overlord-get-better.1197987/), [Steam discussion](https://steamcommunity.com/app/1488200/discussions/0/598518216964199246), [West Karana blog](https://tipa16384.github.io/wkblog/2022/06/symphony-of-war-the-nephilim-saga/). The tactics and forecast features of Unicorn Overlord are from general knowledge, not these pages.

## 7. How newcomers fail, and what they needed to be told

| Failure | What to tell them |
|---|---|
| The hero kills everything and turns dark | Kills of weaker enemies cost alignment; share or avoid them |
| Any nearby unit liberates towns | The liberator's alignment decides whether people welcome you |
| Towns are left open and retaken | Losing a town costs more than taking it gained; guard the route |
| Waiting for income or grinding waves | Reputation falls once a map runs long |
| Whole army leaves base | Losing the base loses the map and much reputation |
| Cards spent early | Save strong ones for bosses |
| Everyone is recruited and deployed | Upkeep is daily and the roster is capped |
| Large monsters fill a squad | Each takes two of five places |
| Promotion never appears | It needs alignment and charisma as well as level |

GameFAQs veterans [S] add a useful reassurance: reputation matters mainly for endings and some recruits, so an early dip does not ruin a run.

Sources: [Chasing Dings](https://chasingdings.com/2020/10/17/ogre-battle-the-march-of-the-black-queen-how-to-win-the-game/), [Power Up Gaming](https://powerupgaming.co.uk/?p=6538), [RPG Classics](https://shrines.rpgclassics.com/shrines/snes/ogrebattle/strategy.shtml), [TASVideos](https://tasvideos.org/Forum/Topics/604), [GameFAQs beginner thread](https://gamefaqs.gamespot.com/boards/588541-ogre-battle-the-march-of-the-black-queen/80142709) [S].

## Keep exactly

These are rules and structures to preserve; their presentation should be original.

1. Several units moving live on one map, with pause. Most cited as distinctive (section 1).
2. Automatic squad fights steered by broad tactics. Divisive, but no patch found removes them and two successors kept them (sections 5, 6).
3. Five places, two rows, row-dependent actions and large creatures taking two places. Squad building ranks first (section 1).
4. Alignment linked to time of day, kills and promotion. It gives timing and target choice meaning (sections 1, 4).
5. Liberation judged by who liberates. It joins the moral and military layers (section 3).
6. Scarce, dramatic single-use cards earned by liberation. Widely praised (section 1).
7. Recruitment choices, secrets and multiple endings. The main reason to replay (section 1).
8. Pressure from time, upkeep and base defence. It opposes turtling, which players otherwise favour (section 3).

## Safe to modernise

1. Explain every alignment and reputation change when it happens, and preview it before liberation. The top complaint (section 2).
2. Show exact values and promotion requirements. Coarse bars hide small changes (section 4).
3. Add faster map speeds, skippable fights and no loading breaks. Pace is a repeated complaint (section 2).
4. Allow saving anywhere, unit reordering and route lines. Ports and a patch added these (sections 1, 5).
5. Give enemies sensible squads and optional higher difficulty. Hardtype's reception and Unicorn Overlord's "too easy" complaints agree (sections 5, 6).
6. Lift weak classes and restrain stacked extra actions with all-target attacks. Balance patches and the dominant squad point here (sections 3, 5).
7. Teach through short in-context hints, not a long tutorial. The original had none; the N64 game's was found tiring (sections 2, 6).
8. Make recovery possible: slower alignment spirals and a clear way back. Players report cheating or restarting (section 2).
