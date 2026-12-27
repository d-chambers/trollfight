# The campaign: one shared contract

This file wins over `PLAN.md` for names, ids and story. It says who and what stands for whom, so that everybody who works on the campaign uses the same ids. The rule: **the same campaign as the original, with our own names, words, pictures and map drawings.** Do not invent a stage, a recruit, a reward or a condition, and do not drop one.

Facts about each stage: `.scratch/facts/NN.txt` (in Japanese, from a fan site, taken as data; not in the repository), where NN is the original's number, one less than ours for stages 1 to 25. They give the time limit, the number of enemy squads at once, buried treasure, every town with population, morale and favour, the shop, the wild creatures with level and terrain, the recruits with their squads, every enemy squad with formation, levels, tactic and number of appearances, the events with their exact reputation amounts, the boss's statistics, and what happens on a visit after victory. **Use the numbers exactly.** The site's text is never translated into the game: every line people say is newly written.

How to read them: 前衛 front row, 後衛 back row; a cell with several lines lists the row from left to right. 出現数 is `times`. Tactics: いきのねをとめろ `weak`, ガッツをみせろ `strong`, バラバラにせめろ `best`, リーダーをねらえ `leader`. 本拠地 the player's base, 敵本拠地 the enemy's, 隠れ拠点 hidden town, 教会 temple, 隠れ教会 hidden temple, カオスフレーム or CF reputation, 財宝数 buried treasures. "35以上" is 35 or more, 以下 is or less.

## The story

Twenty-five years ago five heroes' heirs ruled five kingdoms. The wisest of the mages, **Malvern**, betrayed his friend, King Edric of Averne. He gave the northern queen **Ysolde** dark power, and she took all five kingdoms in a year: the Raven Empire. Its peace is a cruel one. Averne's last knights live in hiding in the far west. The seer **Osmer** has read in the cards that a leader will come, and tests whoever does. The leader (the player) takes command of the knights, frees the land region by region, finds the lost prince and the three royal treasures, and learns what Malvern wants: to open the Temple Below and wake **Baalgrim**, the god the first heroes sealed away. How the leader behaved decides what comes after.

Tone: serious, medieval, plain, a little weary, short. Dry humour is allowed in townspeople. No letters, couriers, ledgers or debts: that was part 1's own plot and it goes. The leader hardly speaks: choices, not speeches.

## Stages

| Ours | id | Facts | Name | Boss | Opens when won | Music |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `stage01` | 00 | Greywatch Keep | `osmer` | 2 | march |
| 2 | `stage02` | 01 | The Saltmarch | `rusk_tolland` | 3 | march |
| 3 | `stage03` | 02 | Twinroads | `halvard_brock` | 4, 5 | advance |
| 4 | `stage04` | 03 | Wailing Wood | `mordane` | 7 | advance |
| 5 | `stage05` | 04 | Moonmere | `lorcan_vale` | 6, 7 | march |
| 6 | `stage06` | 05 | The Briar Garden | `morwen_thistle` | 7 | march |
| 7 | `stage07` | 06 | Old Averne | `casimir_dray` | 8 | siege |
| 8 | `stage08` | 07 | Saint Orra's Isle | `corvane` | 9, 10 | march |
| 9 | `stage09` | 08 | The Gannet Sea | `nerissa` | 12, 13 | sea |
| 10 | `stage10` | 09 | Shackle Heights | `vesna` | 11 | march |
| 11 | `stage11` | 10 | The Long Spit | `osric_hale` | 15, 16 | frost |
| 12 | `stage12` | 11 | Vale of Three Rivers | `skarn` | 14 | sands |
| 13 | `stage13` | 12 | Drowned Carrow | `silvane` | 14 | march |
| 14 | `stage14` | 13 | The Duchy of Marrowick | `baron_loach` | 17 | advance |
| 15 | `stage15` | 14 | The White Reach | `azhira` | 16, 17 | frost |
| 16 | `stage16` | 15 | Sealfen | `malachar` | | frost |
| 17 | `stage17` | 16 | Highwing | `corvane` | 18 | sky |
| 18 | `stage18` | 17 | The Iron Terrace | `bram` with `bors` | 19, 20 | siege |
| 19 | `stage19` | 18 | The Sere | `iwaro` | 21 | sands |
| 20 | `stage20` | 19 | Lake Hesper | `cardinal_voss` | 22 | sea |
| 21 | `stage21` | 20 | Hammergate | `general_sabran` | 23 | advance |
| 22 | `stage22` | 21 | The Isle of Bells | `general_thorold` | 23 | sea |
| 23 | `stage23` | 22 | Faithful Dorne | `edmund_hask` | 24 | frost |
| 24 | `stage24` | 23 | Ravenhold | `ysolde` | 25 | frost |
| 25 | `stage25` | 24 | The Temple Below | `corvane`, then `malvern`, then `baalgrim` | the ending | siege |
| A | `skyholm` | 25 | Skyholm | `ser_ignace` | B | sky |
| B | `cloudmoor` | 26 | Cloudmoor | `dame_halla` | A | sky |
| C | `stormrest` | 27 | Stormrest | `ser_anselm` | | sky |
| D | `underhall` | 28 | The Underhall | `azgarth` | | siege |
| X | `wyrmrock` | 29 | Wyrmrock | `silvane` | its own ending | march |

**Gates.** A Raven Gate is a hidden place (`type: 'gate'`) in 12 (opens A), 11 and 13 (each opens B), 16 (opens D) and 18 (opens C). It opens for good when a squad finds it while `dawnbringer` is in the stock, not worn. Without the sword it is only an old ring of stones. It can be found on a later visit too.

**X** is a game of its own with the ready army of the original, started from the title by giving the leader the name `WYRMROCK`.

## People

| id | Name | Stands for |
| --- | --- | --- |
| `osmer` | Osmer, seer | the wizard who reads the cards and joins after stage 1 |
| `aldous_fenn` | Aldous Fenn | the knight who joins at the hidden town of stage 1 |
| `kestrin`, `wrenna` | Kestrin the crowman; his sister Wrenna | the wind rider of stage 3, and his sister |
| `halvard_brock` | Halvard Brock | the beast master who may be spared in stage 3 |
| `garrick_stroud` | Garrick Stroud | the old disgraced knight in the walled town of stage 7 |
| `baruk` | Baruk | the beast tamer for hire in stage 7 |
| `nan_tilly` | Nan Tilly | the prince's nurse, stage 7 after victory |
| `ilse_faraday` | Ilse Faraday, daughter of the late abbess Maud | the priestess of stage 8 |
| `vesna` | Vesna | the priestess who may be spared in stage 10 |
| `casimir_dray` | Casimir Dray | the general of stage 7, later a prisoner in stage 17; he and Vesna are in love |
| `rosalind_hask` | Rosalind Hask | the general's daughter who deserted, stage 12 |
| `selwyn_marsh` | Selwyn Marsh | the mage turned to stone, stage 13; Malvern's former pupil |
| `tristam` | Tristam of Averne | the lost prince, stage 14 |
| `liriel` | Liriel | the angel of stage 16, sister of the boss of stage 15 |
| `morwen_thistle` | Morwen Thistle | the witch of stage 6 who may be spared |
| `ser_ignace`, `dame_halla`, `ser_anselm` | | the three dragon knights of the sky isles |
| `azgarth` | Azgarth | the lord of the Underhall who offers a bargain |
| `corvane` | Corvane, the Black Prince | the Empress's son, armour that keeps coming back; his true body is behind the hidden temple of stage 24 |
| `edmund_hask`, `general_sabran`, `general_thorold`, `osric_hale` | | the great general, and with Dray the four generals |
| `pim` | Pim | the crying child of stage 10 |
| `sage_bede`, `sage_ferran`, `witch_quince` | | the three wise ones: stage 4, 19, 20 |
| `witch_damson`, `witch_medlar` | | talkers in stages 3 and 9 |
| `hedge_mage` | Batt Underhill | swaps the grave ring in stage 2 |
| `tobit` | Tobit the pedlar | the dealer who turns up in stage 4, 14, C |
| `collector` | Master Penhallow | the collector of stage 10 |
| `aelune` | Aelune | the goddess of stage 17 |
| `king_ghost` | the first Dorne king's ghost | gives the cup in stage 22 |
| `ser_gawen` | Ser Gawen | the holy knight met in stage 24 |

Bosses not named above are in the stage table. The eighteen recruits with a squad: osmer, aldous_fenn, kestrin, halvard_brock, morwen_thistle, garrick_stroud, baruk, ilse_faraday, vesna, rosalind_hask, selwyn_marsh, tristam, liriel, casimir_dray, ser_ignace, dame_halla, ser_anselm, azgarth.

**Classes of single people** (nobody can change into them): `dark_prince` corvane; `general` casimir_dray, tristam, osric_hale (whose special differs), general_sabran, general_thorold; `highlander` edmund_hask; `freya` rosalind_hask; `noble` baron_loach, cardinal_voss; `throne` liriel; `fallen_seraph` azhira; `gemini` bram, bors; `black_queen` ysolde; `wise_man` malvern; `dark_god`, `dark_god_right`, `dark_god_left` baalgrim and his two heads (characters `baalgrim`, `baalgrim_right`, `baalgrim_left`); `dragoon` the three dragon knights; `archfiend` azgarth. Also `freya` and other special classes where the facts put them in ordinary squads.

## Story items

`type: 'story'` in `items.js`: not usable, sold at half price like anything else, prices from `.scratch/research/gcgx/g_item.html`.

| id | Name | Original (Japanese name in the facts) |
| --- | --- | --- |
| `pole_star` | Pole Star | ティンクルスター |
| `dawnbringer` | Dawnbringer (the sword; also a weapon) | ブリュンヒルド |
| `kings_cup` | The King's Cup | せいはい |
| `queens_bracelet` | The Queen's Bracelet | せいなるうでわ |
| `moon_rose` | Moon Rose | ムーンローズ |
| `beast_plume` | Plume of the Beast Corps | ヒクイドリのハネ |
| `wicked_censer` | Wicked Censer | あくとくのこうろ |
| `horse_idol` | Horse Idol | セントールのぞう |
| `black_psalter` | Black Psalter | ソドムのししゅう |
| `fallen_badge` | Badge of the Fallen | クイックシルバー |
| `dawn_gem` | Gem of Morning | ジェムオブドーン |
| `old_orb` | Old Orb | オールドオーブ |
| `sage_stone` | Sage's Stone | けんじゃのいし |
| `tablet` | Tablet of the Twelve | ヤルのタブレット |
| `golden_bough` | Golden Bough | おうごんのえだ |
| `black_pearl` | Black Pearl | ブラックパール |
| `glory_key` | Key of Averne | えいこうのカギ |
| `moor_jewel` | Bog Jewel | ムーアのジュエル |
| `book_of_manners` | Book of Knightly Conduct | りんりのしょ |
| `golden_comb` | Golden Honeycomb | きんのハチのす |
| `sugar_house` | Sugar House | おかしのいえ |
| `light_bell` | Bell of Light | ひかりのベル |
| `undying_law` | Law of the Undying | アンデッドロウ |
| `gnome_gold` | Gnome's Gold | ノームのきんかい |
| `forest_pendant`, `rat_harp`, `plague_idol` | Forest Pendant, Piper's Harp, Plague Idol | もりのペンダント, レミングのハープ, わざわいのぞう |
| `gold_goblet`, `silver_medal`, `lost_medallion` | | きんのゴブレット, しろがねのメダル, ロストメダリオン |
| `pirate_map`, `book_of_crowns`, `heaven_idol`, `zebra_pelt`, `rainbow_shell`, `star_shard` | | ミュルミのちず, バトルクラウンズ, アマツカミのぞう, ゼブラのけがわ, にじいろのこうら, ほしのやどり |
| `black_lotus`, `time_scales`, `greedy_mill`, `silver_cloak`, `silent_statue` | | ブラックロータス, ときのてんびん, がよくのいしうす, ぎんしのマント, ちんもくのぞう |
| `black_lion_pelt`, `beast_coin`, `empress_cameo`, `ivory_lady`, `sable_fur`, `sky_book` | | くろじしのけがわ, やじゅうのコイン, じょていのカメオ, ぞうげのきふじん, セーブルファー, こくうぞうのしょ |
| `mercy_ark`, `demon_ark`, `forbidden_book`, `big_trophy`, `dragon_pearl`, `fire_crest` | | すくいのせいひつ, ソロモンズアーク, しりょうひほう, ビッグトロフィー, りゅうぎょくせき, ファイアクレスト |

The twelve seals, `seal_*`: `agate` ブラックアゲート, `beryl` イエローベリル, `lapis` ラピスラズリ, `amber` レッドアンバー, `cross` クロスストーン, `onyx` オニックス, `turquoise` ターコイズ, `malachite` マラカイト, `sardonyx` サードニックス, `amethyst` アメシスト, `garnet` カーバンクル, `jade` ブディッサイ.

Equipment that already exists under a name of ours keeps its id; find it by price and numbers in `items.js`.

## What a stage may use

New in `src/core/types.js` (the engine worker builds it; stage writers rely on it as written here).

Sites: `type: 'gate'` for a Raven Gate, with `opens: mapId`. Two lists of effects on any site: `onFree`, once, when the player first frees it, and `onVisit`, each time one of the player's squads arrives at a place that is already the player's, during the stage or after it. A site may have `textAfter`: what people say on a visit after the stage is won.

Effects, besides those there are:

- `{ type: 'when', if: Condition, then: Effect[], else?: Effect[] }`
- `{ type: 'takeItem', itemId, count? }` from the stock, else from whoever wears it
- `{ type: 'leaderAlignment', amount }`
- `{ type: 'openMap', mapId }`
- `{ type: 'recruit', characterId }` and `{ type: 'squadJoins', squad }` as now; the squad's `character` members join under their names
- `{ type: 'squadSurrenders' }` the squad that caused this goes over to the enemy: its members leave the army for good
- `{ type: 'squadDies' }` its members fall
- `{ type: 'breakWalls' }`, `{ type: 'loseAllGold' }`, `{ type: 'cardsAll' }` not needed otherwise
- `{ type: 'randomGear' }` a random piece, as a buried one

Conditions, besides those there are:

- `{ type: 'inSquad', characterId }` the squad that caused this holds that character, alive; `characterId: 'leader'` for the player's own
- `{ type: 'night' }`, `{ type: 'sex', is: 'm' | 'f' }`, `{ type: 'cleared' }` the present stage is already won
- `{ type: 'assets', min?, max? }` gold plus the selling price of everything
- `{ type: 'leaderCharisma', min?, max? }`, `{ type: 'endingPoints', min?, max? }`
- `{ type: 'flag' }` as now, for anything that must happen once

An enemy squad may have `onMeet: Effect[]` (each time a squad of the player's touches it, before the first blow; conditions decide what happens and a flag makes it happen once), `onBeaten: Effect[]` (when its leader falls, before the stage is won), and `next: EnemySquadDef` (the boss who takes its place at once: the stage is won only after the last). `times: 255` is without end.

A choice in a scene has `effects`, so mercy, bargains and gifts are ordinary scenes. Scenes in `src/data/story/stageNN.js`, maps in `src/data/maps/stageNN.js`. Scene ids start with the map id: `stage03_kestrin`. Flags too: `stage03_kestrin_joined`. Flags that other stages read: `morwen_spared`, `morwen_dead`, `azgarth_pact`, `censer_given`, `pearl_sold_back`.

Maps: 48 by 36 tiles for a medium stage (the trial is 48x36), 40x30 small, 64x48 large. All characters of `terrain.js`. `o` is open sky on the isles: a squad that cannot fly and is pushed into it is lost, as in the original. `W` walls can be crossed only by fliers, or by everybody once `miners_powder` has been used. Every place must be reachable by the kind of army the original asks for. The maps are our own drawings: read the character of the stage in `REFERENCE_CAMPAIGN.md` and in the facts, and draw a new land that plays that way. It must look like a real country from above: ragged coasts, rivers from hills to sea, ranges rather than blobs, roads that go from town to town, and no straight edges or rectangles except walls.

## Endings

In `src/data/endings.js`, tested from the top, after the last boss. Points: reputation + the leader's alignment + 1 for each of the three treasures and the twelve seals in the army.

| id | Card | Needs | What happens |
| --- | --- | --- | --- |
| `world` | world | 125+, all 12 seals and 3 treasures, Tristam and Rosalind there, and no Azgarth | they marry and rule; the leader leaves to face the next enemy overseas |
| `emperor` / `empress` | | 125+, 3 treasures, man / woman | the leader rules |
| `hierophant` | | 125+, man, Rosalind there | she rules, and they marry; Tristam goes overseas |
| `priestess` | | 125+, woman, Tristam there | he rules, and they marry |
| `sun` / `moon` | | 125+, man without Rosalind / woman without Tristam | the leader goes travelling, with Garrick, or without him Aldous |
| `chariot` | | 50 to 124, Tristam there | he rules, the leader commands the army |
| `hanged_man` | | 50 to 124, no Tristam | the leader is murdered on the prince's order |
| `devil` | | 49 or less, Azgarth there | he takes the leader's body |
| `death` | | 49 or less, charisma 50 or more | the leader becomes the new Black Prince |
| `tower` | | 49 or less | the prince's rebels beat the leader a year later |
| `fortune` | | stage X | the war has only begun |

Good endings scroll over a blue sky, middling ones over a sunset, bad ones over blood red. Then the card, the reputation and the number of days. In the good ones each recruit who is there and alive has a short scene of their own.
