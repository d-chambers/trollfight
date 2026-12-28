/**
 * Shared data shapes. Typedefs only: this file has no runtime code.
 * Conventions (ids, ranges, coordinates) are in docs/ARCHITECTURE.md section 3; the rules are in docs/GDD.md.
 * `?` marks an optional field; leave it out rather than writing null, except where a type says `|null`.
 *
 * Use from another file: `@param {import('../core/types.js').Unit} unit`
 */

// ---------------------------------------------------------------- basics

/** @typedef {string} Id lowercase snake_case, always starting with a letter */
/** @typedef {'player'|'enemy'|'neutral'} Side neutral: wild creatures */
/** @typedef {'physical'|'fire'|'ice'|'lightning'|'dark'|'holy'} Element */
/** @typedef {'high_sky'|'low_sky'|'plains'|'forest'|'mountain'|'snow'|'swamp'|'shallows'|'deep_sea'|'slow'} MoveType */
/** @typedef {'best'|'strong'|'weak'|'leader'} Tactic the biggest threat, the most hit points, the fewest, or the enemy leader */
/** @typedef {'stun'|'sleep'|'charm'|'petrify'|'kissed'} Status all end with the battle */
/** @typedef {'easy'|'normal'|'hard'} Difficulty */
/** @typedef {'m'|'f'} Sex of the leader; changes the pictures and some endings, never a number */
/** @typedef {'dialogue'|'questionnaire'|'battle'|'march'|'victory'|'defeat'|'camp'|'ended'} Activity */
/** @typedef {{x: number, y: number}} Point tile units, centre of tile (3,5) is {3.5, 5.5} */
/** @typedef {{s: number}} Rng state of a seeded generator, see src/core/rng.js */
/** @typedef {Object<string, boolean|number|string>} Flags */
/** @typedef {{hp: number, str: number, agi: number, int: number, cha: number, ali: number, luk: number}} Stats hp is the maximum; cha, ali and luk run 0-100 */
/** @typedef {{hp: number, str: number, agi: number, int: number}} Growth the least a level brings; each stat gains 0 to 2 more */
/** @typedef {Object<Element, number>} Resist percent of the target's own power that is taken off a blow; 100 is not immune, below 0 makes it worse */

// ---------------------------------------------------------------- content

/**
 * @typedef {Object} Content
 * @property {Object} rules                          every shared number, see src/data/rules.js
 * @property {Object<Id, ClassDef>} classes
 * @property {Object<Id, ActionDef>} actions
 * @property {Object<Id, ItemDef>} items
 * @property {Object<Id, CardDef>} cards
 * @property {Object<Id, TerrainDef>} terrain
 * @property {Object<Id, CharacterDef>} characters   named people, including dialogue-only ones
 * @property {Object<Id, LeaderTypeDef>} leaders     outcomes of the opening questions
 * @property {Object<Id, SquadTemplate>} squads      starting squads
 * @property {Object<Id, MapDef>} maps
 * @property {Story} story
 * @property {Endings} endings
 */

/**
 * @typedef {Object} ClassDef
 * @property {Id} id                    also the portrait id; for the sprite id ask `spriteOf(unit)`
 * @property {string} name
 * @property {string} text
 * @property {'male'|'female'|'beast'|'leader'} kind
 * @property {'S'|'L'} size             L takes two of the five places and two cells side by side
 * @property {boolean} [human]          can go back to an earlier class
 * @property {boolean} [undead]         has no hit points; only holy power, healing and halving destroy it
 * @property {boolean} canLead
 * @property {MoveType} move
 * @property {number} carry             the member with the most decides how the squad moves
 * @property {number} affinity          compared with a town's favour and with wild creatures
 * @property {{first: number, perLevel: number}} cost  first + perLevel * (level - 1), paid at deployment and each noon
 * @property {Stats} base
 * @property {Growth} growth
 * @property {Resist} resist
 * @property {[RowAction, RowAction]} rows  front, back
 * @property {Id[]} [from]              classes that can become this one
 * @property {{level?: number, ali?: [number, number], cha?: number, item?: Id}} [needs]  with an item: use the item on the unit
 * @property {Id[]} [hires]             classes a squad led by this one can hire in a freed town
 * @property {Id} [dayForm]             a shape changer's class while the sun is up; the unit keeps its own class id
 * @property {Id} [formOf]              set on the day form
 * @property {boolean} [bites]          its blows can pass the curse on to a fighter
 * @property {number} [leaderBonus]     more actions for everybody in a squad it leads
 */

/**
 * `turns`: instead of the same thing every time, one of the first list first, one of the second next, and so on round again.
 * @typedef {{action: Id, count: number, turns?: Id[][]}} RowAction
 */

/**
 * @typedef {Object} ActionDef
 * @property {Id} id
 * @property {string} name
 * @property {'blow'|'special'|'magic'|'drain'|'strike'|'halve'|'petrify'|'stun'|'charm'|'heal'|'kiss'|'none'} type
 *   blow, halve, petrify: STR and AGI, reach the front row first. special: STR and AGI, reaches anyone. magic, drain, stun, charm: INT, reach anyone.
 *   strike: a blow that reaches anyone, does more, and hurts the striker.
 * @property {Element[]} elements       more than one: whichever hurts the first target most
 * @property {boolean} all              the whole enemy squad
 * @property {boolean} [death]          fells whoever is at half their hit points or less, and does nothing to others
 * @property {boolean} [joint]          needs another of the same class, who strikes too
 * @property {'attack'|'cast'} anim
 * @property {Id} fx
 * @property {Id} sfx
 */

/**
 * @typedef {Object} ItemDef
 * @property {Id} id                    also the icon id
 * @property {string} name
 * @property {string} text
 * @property {'equipment'|'consumable'|'story'} type  story: for events and endings, cannot be used
 * @property {number} price             sold for half
 * @property {string} [kind]            equipment: sword spear axe staff bow necklace ring armour helmet glove shield bag
 * @property {Element} [element]        equipment that arms: its element goes into the wearer's blows
 * @property {{str?: number, int?: number}} [stats]
 * @property {Partial<Resist>} [resist]
 * @property {true} [rare]              never found by chance
 * @property {'unit'|'squad'|'site'|'enemy'|'none'} [target]  consumables: which field `useItem` needs; site: squadId and siteId; enemy: targetId
 * @property {ItemUse} [use]
 */

/**
 * @typedef {{type: 'heal', amount: number} | {type: 'healSquad', amount: number} | {type: 'revive'} | {type: 'level'}
 *   | {type: 'stat', stat: keyof Stats, min: number, max: number} | {type: 'change'} | {type: 'squash'}
 *   | {type: 'card'} | {type: 'home'} | {type: 'gather'} | {type: 'warp'} | {type: 'clock', hour: number}
 *   | {type: 'findBuried'} | {type: 'findHidden'} | {type: 'breakWalls'} | {type: 'callWild'} | {type: 'winOver'}
 *   | {type: 'join', of: {class: Id, weight: number}[], small?: Id} | {type: 'trader'}} ItemUse
 */

/**
 * @typedef {Object} CardDef
 * @property {Id} id                    also the icon id
 * @property {number} number            0-21
 * @property {string} name
 * @property {string} drawText
 * @property {string} battleText
 * @property {CardDraw} draw
 * @property {CardBattle} battle
 * @property {Partial<Stats>} bonus     as the last card of the opening: each stat changes by 0 up to this
 */

/**
 * @typedef {{type: 'stat', stat: keyof Stats, amount: number} | {type: 'reputation', min: number, max: number}
 *   | {type: 'clock', hour: number} | {type: 'world'}} CardDraw
 */

/**
 * @typedef {{type: 'attack', stat: 'str'|'int', element: Element, ground?: boolean} | {type: 'heal', amount: number|'full'}
 *   | {type: 'action'} | {type: 'status', status: Status} | {type: 'defence', side: 'own'|'enemy', percent: number}
 *   | {type: 'dismiss'} | {type: 'death'} | {type: 'cure'} | {type: 'agility', amount: number} | {type: 'swap'}
 *   | {type: 'sun'} | {type: 'ward'} | {type: 'scatter'}} CardBattle
 */

/**
 * @typedef {Object} TerrainDef
 * @property {Id} id
 * @property {string} name
 * @property {string} char              one character, used in MapDef.terrain
 * @property {boolean} [snowy]           a road over it is a snow road
 * @property {Object<MoveType, number>} speed  0-7: pace on the map, and the bonus in battle; 0 cannot be entered
 */

/**
 * @typedef {Object} CharacterDef
 * @property {Id} id                    also the portrait id
 * @property {string} name
 * @property {string} title
 * @property {Id} [class]               missing: appears only in dialogue
 * @property {number} [level]
 * @property {Stats} [stats]            exact, at `level`
 * @property {Object<Element, number>} [resist]  this and the next three take the place of what the class has
 * @property {number} [affinity]
 * @property {[RowAction, RowAction]} [rows]
 * @property {Id[]} [hires]
 * @property {(Partial<CharacterDef> & {level: number})[]} [later]  what they are when met again at a higher level
 * @property {Side} [side]              whose colours they wear in conversation until they join; `enemy` when missing
 * @property {boolean} [faithful]       gets away when a squad surrenders: the story needs them
 * @property {boolean} [unique]         sleep, charm, death and sun cards do nothing to them; they cannot be won over
 */

/**
 * @typedef {Object} LeaderTypeDef
 * @property {Id} id                    sword dark ice beast
 * @property {string} name
 * @property {string} text
 * @property {Id} class
 * @property {Id} own                   the leader's own squad
 * @property {[Id, Id, Id]} squads      all three join if this is the highest type, the first two if the second, the first if the third
 * @property {Id[]} reserve             classes that join the reserve with the highest type, at level 1
 */

/** @typedef {{id: Id, name: string, tactic: Tactic, members: MemberDef[]}} SquadTemplate */
/** @typedef {{class?: Id, character?: Id, level?: number, row: 0|1, col: 0|1|2, leader?: boolean}} MemberDef class `leader` stands for the player */

// ---------------------------------------------------------------- maps

/**
 * @typedef {Object} MapDef
 * @property {Id} id
 * @property {string} name
 * @property {string} briefing
 * @property {number} width             tiles
 * @property {number} height
 * @property {string[]} terrain         `height` strings of `width` TerrainDef chars
 * @property {string[]} overlay         same size: '.' none, '#' road (a snow road on snow)
 * @property {Id} music
 * @property {number} startHour
 * @property {boolean} [noGroundRoute]  no way on foot joins the two bases, and that is meant: the enemy's foot squads never leave
 * @property {number} deadline          noons after which each further noon costs reputation
 * @property {number} enemyLimit        enemy squads on the map at once, the boss not counted
 * @property {number} spawnHours        between two enemy squads leaving their base
 * @property {boolean} [noHire]
 * @property {ReadyArmy} [army]         only for the game of its own: this map is then not part of the campaign
 * @property {SiteDef[]} sites
 * @property {{id: Id, x: number, y: number, item?: Id}[]} buried  without an item: a random piece of equipment
 * @property {{class: Id, level: number, terrain: Id}[]} wild      terrain null: only when called
 * @property {EnemySquadDef[]} enemies
 * @property {MapEvent[]} events
 * @property {{text: string, when: Condition}[]} goals
 * @property {Effect[]} [onWin]
 * @property {Id} [intro]               scene on arrival
 * @property {Id} [outro]               scene on victory
 * @property {Id} [camp]                scene on reaching camp afterwards
 * @property {Id[]} unlocks
 */

/**
 * @typedef {Object} SiteDef
 * @property {Id} id
 * @property {string} name
 * @property {'base'|'town'|'temple'|'gate'} type  gate: a Raven Gate, a hidden ring of stones that nobody owns
 * @property {number} x                 tile column, integer; squads stand at its centre
 * @property {number} y
 * @property {Side} owner               at the start; not for gates
 * @property {string} text              what people say when it is freed
 * @property {string} [textAfter]       what they say on a visit after the stage is won; ask `siteText` for the right one
 * @property {Id} [opens]               gates: the map it leads to, open for good once a squad finds it with the sword in the stock
 * @property {boolean} [needsFlight]    only fliers can get there, for it stands in walls or on an island in the sky
 * @property {number} [population]      not for temples
 * @property {number} [morale]
 * @property {number} [favour]
 * @property {Id[]} [shop]
 * @property {boolean} [hidden]         not shown until a squad passes over it
 * @property {boolean} [smoke]          smoke rises over it while it is hidden
 * @property {boolean} [walled]         for the picture
 * @property {Id} [look]                the picture, instead of the one for its type: a name from `STANDING_IDS` in src/art/standing.js
 * @property {Effect[]} [onFree]        once in a game, when the player first frees it, during the stage or on a later visit
 * @property {Effect[]} [onVisit]       each time a squad of the player's arrives at the place when it is his already
 */

/**
 * @typedef {Object} EnemySquadDef
 * @property {Id} id                    unique in the map; on the map its squads are called `<id>_1`, `<id>_2`
 * @property {string} name
 * @property {MemberDef[]} members
 * @property {Tactic} tactic
 * @property {number} times             how often it comes in all; 255 is without end
 * @property {'hold'|'capture'|'hunt'} order  hold: stays. capture: goes for the player's nearest place. hunt: goes for the main leader
 * @property {boolean} [boss]           its fall wins the map; stands on the enemy base
 * @property {Effect[]} [onMeet]        each time a squad of the player's touches it, before the first blow
 * @property {Effect[]} [onBeaten]      when its leader falls; for a boss, before the stage is won
 * @property {EnemySquadDef} [next]     for a boss: who takes his place at once. The stage is won only after the last. Also a boss, whatever it says
 */

/** @typedef {{id: Id, when: Condition, effects: Effect[], once: boolean}} MapEvent once false: fires each time the condition turns true */

/**
 * @typedef {{type: 'always'} | {type: 'all', of: Condition[]} | {type: 'any', of: Condition[]} | {type: 'not', of: Condition}
 *   | {type: 'flag', flag: string, is?: boolean|number|string} | {type: 'reputation', min?: number, max?: number}
 *   | {type: 'leaderAlignment', min?: number, max?: number} | {type: 'gold', min: number}
 *   | {type: 'hasCharacter', characterId: Id} | {type: 'hasItem', itemId: Id, stock?: true} | {type: 'mapWon', mapId: Id}
 *   | {type: 'time', day?: number, hour?: number} | {type: 'siteOwner', siteId: Id, side: Side}
 *   | {type: 'siteFound', siteId: Id} | {type: 'squadNear', siteId: Id, radius: number}
 *   | {type: 'inBattle', enemyId?: Id} | {type: 'bossFallen'} | {type: 'inSquad', characterId: Id} | {type: 'night'}
   | {type: 'sex', is: Sex} | {type: 'cleared'} | {type: 'assets', min?: number, max?: number}
   | {type: 'leaderCharisma', min?: number, max?: number} | {type: 'endingPoints', min?: number, max?: number}
   | {type: 'armyFull'}} Condition
 * enemyId: EnemySquadDef id. hasCharacter: in the army, fallen or not, or waiting for room in it. hasItem: in the stock, worn or waiting for room; with `stock: true` only in the stock.
 * inSquad: the squad that caused this holds that character, alive; `leader` for the player's own. cleared: this map was won before, or just now.
 * assets: gold and what everything would sell for. endingPoints: see `Endings`. armyFull: no room for one more unit.
 */

/**
 * @typedef {{type: 'flag', flag: string, value: boolean|number|string, until?: 'mapWon'} | {type: 'reputation', amount: number}
 *   | {type: 'gold', amount: number} | {type: 'item', itemId: Id, count: number} | {type: 'card', cardId?: Id}
 *   | {type: 'recruit', characterId: Id} | {type: 'squadJoins', squad: SquadTemplate} | {type: 'startingSquads'}
 *   | {type: 'dialogue', sceneId: Id} | {type: 'revealSite', siteId: Id} | {type: 'message', text: string}
   | {type: 'when', if: Condition, then: Effect[], else?: Effect[]} | {type: 'takeItem', itemId: Id, count?: number}
   | {type: 'leaderAlignment', amount: number} | {type: 'openMap', mapId: Id} | {type: 'squadSurrenders'} | {type: 'squadDies'}
   | {type: 'breakWalls'} | {type: 'loseAllGold'} | {type: 'randomGear'}} Effect
 * card without an id: a random one. startingSquads: the squads and reserves the opening questions gave.
 * flag until mapWon: the flag is forgotten when the next new stage is won. takeItem: from the stock, else from what waits for room, else from whoever wears it.
 * when: decided at the moment it is reached. squadSurrenders, squadDies: the squad that caused this. Its members leave the army
 * for good, or fall. The main leader's squad never surrenders. squadJoins, recruit: nobody joins twice, or when the army is full.
 */

// ---------------------------------------------------------------- story

/** @typedef {{scenes: Object<Id, DialogueScene>, questions: Object<Id, Question>, names: {male: string[], female: string[], beast: string[]}}} Story questions by card id */
/** @typedef {{id: Id, start: string, background?: Id, music?: Id, nodes: Object<string, DialogueNode>}} DialogueScene */
/** @typedef {{lines: DialogueLine[], choices?: DialogueChoice[], branches?: {when: Condition, next: string}[], next?: string, effects?: Effect[]}} DialogueNode */
/** @typedef {{speaker: Id|null, text: string, mood?: string}} DialogueLine speaker: a character id, `leader`, or null for narration; `{leader}` is replaced */
/** @typedef {{id: string, text: string, when?: Condition, effects?: Effect[], next?: string}} DialogueChoice */
/** @typedef {{card: Id, text: string, answers: {id: string, text: string, points: Object<Id, number>}[]}} Question three answers; points for each LeaderTypeDef */

// ---------------------------------------------------------------- endings

/**
 * @typedef {Object} Endings
 * @property {Id[]} maps                winning one of these ends the game
 * @property {Id[]} points              each of these in the army counts one point, beside reputation and the leader's alignment
 * @property {EndingDef[]} list         tested from the top; the last one takes whatever is left
 * @property {Object<Id, string>} partings  the short scene of each recruit in the good endings
 */

/**
 * @typedef {Object} EndingDef
 * @property {Id} id
 * @property {Id} card
 * @property {'good'|'middling'|'bad'} kind  blue sky, sunset, blood red
 * @property {string} title
 * @property {Condition} when
 * @property {string[]} text            paragraphs; `{leader}` and `{companion}` are replaced by names
 */

/**
 * The army of a game of its own (MapDef.army). It is asked for by giving the leader the name `password`.
 * @typedef {Object} ReadyArmy
 * @property {string} password
 * @property {string} leaderName        what the leader is called then
 * @property {number} gold
 * @property {Object<Id, SquadTemplate>} own          the leader's own squad, by leader type
 * @property {Object<Id, SquadTemplate[]>} squads     three by leader type: all of the highest type join, two of the second, one of the third
 * @property {{class: Id, level: number}[]} reserve
 */

// ---------------------------------------------------------------- game state (this is what gets saved)

/**
 * @typedef {Object} NewGameOptions
 * @property {number} seed
 * @property {string} leaderName
 * @property {Sex} [sex]                default 'm'
 * @property {Difficulty} [difficulty]  default 'normal'
 * @property {string[]} [answers]       six answer ids: skips the opening scene, the questions and the last card
 * @property {'campaign'|'trial'} [mode]  trial: a ready army and the map `rules.trialMap`, no questions
 * @property {Id} [leaderType]          for trial, default 'sword'
 */

/**
 * @typedef {Object} GameState
 * @property {number} seed
 * @property {Rng} rng
 * @property {number} steps             effective steps so far; replay timestamp
 * @property {number} nextId
 * @property {'campaign'|'trial'|'bonus'} mode  bonus: the map with an army of its own, and nothing else
 * @property {Difficulty} difficulty
 * @property {string} leaderName
 * @property {Sex} sex
 * @property {Id[]} questions           the six cards drawn; the question of number `answers.length` is next
 * @property {string[]} answers
 * @property {Id} lastCard              what the face-down card will be. Never show it before `leaderType` is set
 * @property {Id|null} leaderType       null until the opening is done
 * @property {Id[]} typeOrder           leader types from the highest score down; empty until then
 * @property {Id|null} leaderId         unit id of the player's character; no army exists while null
 * @property {number} gold
 * @property {number} reputation        0-100
 * @property {number} lossCarry         half points of reputation still to be lost on Easy
 * @property {Object<Id, Unit>} units   the player's army, the dead included
 * @property {Object<Id, Squad>} squads
 * @property {Object<Id, number>} items not worn, and counts, never 0
 * @property {Id[]} cards               the hand; the same card can be there twice
 * @property {Flags} flags
 * @property {Id[]} mapsWon
 * @property {Id[]} mapsOpen            can be started from camp; won ones can be visited again
 * @property {Object<Id, {gave: Id[], sites: Object<Id, {owner: Side, found: boolean, freed: boolean}>|null}>} places
 *   what maps remember between visits: which places have given what `onFree` holds, and since the victory whose each is
 * @property {({itemId: Id, count: number} | {characterId: Id} | {squad: SquadTemplate})[]} owed  things and people for whom there was no room: they come as soon as there is
 * @property {string[]} passing         flags to be forgotten when the next new stage is won
 * @property {Ended|null} ended         set when the last battle of the game is won
 * @property {MapState|null} map
 * @property {DialogueState|null} dialogue
 * @property {({sceneId: Id, squadId: Id|null} | {visit: Id, squadId: Id, asked?: true})[]} dialogueQueue  scenes, and places just taken whose `onVisit` comes after them
 * @property {{battles: number, won: number, kills: number, losses: number, freed: number, days: number}} stats
 * @property {Change[]} changes         the latest changes, oldest first, at most `rules.maxChanges`
 * @property {GameEvent[]} events       not yet drained
 */

/**
 * @typedef {Object} Ended
 * @property {Id} id                    EndingDef id
 * @property {Id} card
 * @property {'good'|'middling'|'bad'} kind
 * @property {number} points
 * @property {number} reputation
 * @property {number} days              spent on all stages, visits included
 * @property {Id[]} partings            recruits who have a scene of their own, in the order they joined
 * @property {Id|null} companion        who travels with the leader, if the ending has somebody do so: Garrick Stroud, else Aldous Fenn
 */

/** @typedef {{sceneId: Id, nodeId: string, line: number, background: Id|null, music: Id|null, squadId: Id|null}} DialogueState line equal to lines.length means choosing */

/**
 * Why a number moved. `parts` are the terms of the formula, for the player to read.
 * @typedef {Object} Change
 * @property {'gold'|'reputation'|'ali'|'cha'} what
 * @property {number} amount
 * @property {number} value             afterwards
 * @property {ChangeCause} cause
 * @property {number} step
 * @property {Id|null} mapId
 * @property {number} day
 * @property {number} hour
 * @property {Id} [unitId]
 * @property {Id} [siteId]
 * @property {Id} [cardId]
 * @property {Id} [itemId]
 * @property {Object<string, number>} [parts]
 */

/**
 * @typedef {'deployed'|'income'|'upkeep'|'bought'|'sold'|'hired'|'revived'|'site_freed'|'site_lost'|'late'|'lingering'|'map_won'
 *   |'kill'|'fled'|'card'|'item'|'temple_rest'|'story'} ChangeCause
 */

/**
 * @typedef {Object} Unit
 * @property {Id} id
 * @property {Id} class                 a shape changer keeps its night class; ask `unitStats` for what it is now
 * @property {string} name
 * @property {Id|null} character        CharacterDef id, `leader` for the player
 * @property {Sex} [sex]                the player's character only
 * @property {number} level
 * @property {number} exp               0-99
 * @property {number} hp                always 0 for the undead
 * @property {boolean} dead             ask this, not hp
 * @property {Stats} stats              own stats without equipment
 * @property {Id|null} equip            one piece
 * @property {number} kills
 * @property {boolean} [squash]         can hire squash heads
 */

/** @typedef {{id: Id, name: string, leaderId: Id, tactic: Tactic, members: {unitId: Id, row: 0|1, col: 0|1|2}[]}} Squad */

/**
 * @typedef {Object} MapState
 * @property {Id} id
 * @property {number} tick              since the map began
 * @property {number} noons             settled so far
 * @property {'running'|'won'|'lost'} status
 * @property {'boss_fallen'|'leader_fallen'|'base_lost'|null} reason
 * @property {boolean} revisit          a map won before: no enemies, leave when you like
 * @property {{left: Id, right: Id}|null} meeting  two squads about to fight, once the talk between them is over
 * @property {boolean} wallsBroken
 * @property {boolean} world            the World was drawn: later cards touch every deployed squad
 * @property {number} traderUntil       tick until which the travelling trader is here
 * @property {Object<Id, {owner: Side, found: boolean, freed: boolean}>} sites
 * @property {Id[]} dug                 buried things found
 * @property {Object<Id, Unit>} units   enemy and neutral units
 * @property {Object<Id, Squad>} squads enemy and neutral squads
 * @property {Object<Id, MapSquad>} deployed  everything on the map, both sides
 * @property {Object<Id, number>} waves  EnemySquadDef id to how often it has come
 * @property {number} nextSpawn         tick
 * @property {Id[]} met                 enemy squads fought at least once
 * @property {boolean} bossFallen
 * @property {Object<Id, boolean>} events
 * @property {BattleState|null} battle
 * @property {{left: Id, right: Id, siteId: Id|null}|null} contact
 */

/**
 * @typedef {Object} MapSquad
 * @property {Id} id                    same as the squad's id
 * @property {Side} side
 * @property {Id} [enemyId]             EnemySquadDef id
 * @property {number} x
 * @property {number} y
 * @property {Point[]} path             next first; empty is standing still
 * @property {'idle'|'moving'|'pushed'} state
 * @property {'left'|'right'} facing
 * @property {number} readyTick         no battle before this tick
 * @property {Id|null} siteId           site it stands on
 * @property {Id|null} visited          the site it stands on, if its arrival there has been noticed
 * @property {boolean} leaderless       walks home by itself and takes no orders
 * @property {Id|null} pursuing
 */

// ---------------------------------------------------------------- battle

/**
 * Complete and self-contained: `resolveBattle(content, input)` needs nothing else.
 * @typedef {Object} BattleInput
 * @property {number} seed
 * @property {Id} terrain
 * @property {number} light             0 midnight, 100 noon
 * @property {boolean} night
 * @property {boolean} wild             against wild creatures: the leader can persuade
 * @property {BattleSide} left          the player's squad in the campaign
 * @property {BattleSide} right
 */

/**
 * @typedef {Object} BattleSide
 * @property {Side} side
 * @property {Id} squadId
 * @property {string} name
 * @property {Tactic} tactic
 * @property {Id} leaderId
 * @property {Id|null} vital            when this unit falls the battle ends: a boss, or the main leader
 * @property {boolean} boss
 * @property {{id: Id, str: number, int: number}|null} caster  the main leader, whose strength is behind the cards
 * @property {BattleUnit[]} units
 */

/**
 * @typedef {Object} BattleUnit
 * @property {Id} id
 * @property {Id} class                 the form it fights in
 * @property {string} name
 * @property {Id|null} character
 * @property {Sex} [sex]
 * @property {boolean} unique
 * @property {number} level
 * @property {number} row
 * @property {number} col
 * @property {number} hp
 * @property {Stats} stats              with equipment
 * @property {Resist} resist
 * @property {Element|null} arms        element of its weapon
 * @property {number} move              its terrain number
 * @property {[number, number]} actions  front and back counts, with the leader's bonus
 */

/**
 * @typedef {Object} BattleState
 * @property {BattleInput} input        never changed
 * @property {Rng} rng
 * @property {{left: Tactic, right: Tactic}} tactics
 * @property {Object<Id, Fighter>} fighters
 * @property {Id[]} order               units still to act this round
 * @property {number} round             from 1
 * @property {number} rounds            after which it ends
 * @property {{left: number, right: number}} damage  done for each side, cards not counted
 * @property {{left: number, right: number}} defence percent of the usual
 * @property {{left: number, right: number}} agility added by cards
 * @property {{left: boolean, right: boolean}} ward  magic against this side fails
 * @property {boolean} persuaded        the attempt has been made
 * @property {{victim: Id, killer: Id|null, card: boolean}[]} kills
 * @property {Object<Id, Id>} bitten    unit to the class it will become
 * @property {BattleEvent[]} log
 * @property {BattleResult|null} result
 */

/** @typedef {{side: 'left'|'right', row: number, col: number, hp: number, dead: boolean, away: boolean, actionsLeft: number, done: number, statuses: Status[]}} Fighter away: sent out of the battle by a card. done: turns taken in this battle */

/**
 * @typedef {Object} BattleResult
 * @property {'left'|'right'|'draw'} winner
 * @property {'wiped_out'|'leader_fallen'|'damage'|'boss_stands'|'retreat'|'card'|'joined'} reason
 * @property {{left: number, right: number}} damage
 * @property {Id[]} dead
 * @property {Object<Id, number>} hp
 */

/**
 * @typedef {{type: 'round', round: number}
 *   | {type: 'turn', unitId: Id, actionId: Id, targets: Id[], actionsLeft: number}
 *   | {type: 'skip', unitId: Id, reason: 'no_target'}
 *   | {type: 'hit', source: Id|null, target: Id, amount: number, element: Element, hpAfter: number}
 *   | {type: 'miss', source: Id, target: Id, reason: 'dodged'|'undead'|'warded'}
 *   | {type: 'recoil', unitId: Id, amount: number, hpAfter: number}
 *   | {type: 'heal', source: Id|null, target: Id, amount: number, hpAfter: number}
 *   | {type: 'status', target: Id, status: Status, on: boolean}
 *   | {type: 'bitten', target: Id}
 *   | {type: 'death', unitId: Id, killer: Id|null}
 *   | {type: 'away', unitId: Id}
 *   | {type: 'moved', unitId: Id, row: number, col: number}
 *   | {type: 'card', cardId: Id}
 *   | {type: 'persuade', target: Id, percent: number, success: boolean}
 *   | {type: 'tactic', side: 'left'|'right', tactic: Tactic}
 *   | {type: 'end', result: BattleResult}} BattleEvent
 * source and killer null: a card.
 */

// ---------------------------------------------------------------- commands and events

/** @typedef {{type: string} & Object<string, any>} Command types and fields are listed in docs/GDD.md */
/** @typedef {{ok: true, path?: Point[], hours?: number} | {ok: false, reason: ReasonCode}} CommandResult path and hours: only from check, for move and pursue */
/** @typedef {string} ReasonCode a key of `REASONS` in src/sim/reasons.js, which explains each */

/**
 * @typedef {{type: 'mapStarted', mapId: Id} | {type: 'mapWon', mapId: Id, bonus: number} | {type: 'mapLost', mapId: Id, reason: string}
 *   | {type: 'hour', day: number, hour: number} | {type: 'dawn', day: number} | {type: 'dusk', day: number}
 *   | {type: 'noon', income: number, upkeep: number}
 *   | {type: 'deployed', squadId: Id, side: Side, x: number, y: number}
 *   | {type: 'arrived', squadId: Id, siteId: Id|null}
 *   | {type: 'pursuitEnded', squadId: Id, targetId: Id, reason: 'gone'|'unreachable'}
 *   | {type: 'recalled', squadId: Id, reason: 'ordered'|'no_leader'|'no_base'|'item'}
 *   | {type: 'leaderless', squadId: Id, side: Side}
 *   | {type: 'squadLost', squadId: Id, side: Side, name: string, reason: 'wiped_out'|'went_home'|'joined'|'boss_fallen'|'left'|'fell'|'surrendered'|'killed'}
 *   | {type: 'visited', siteId: Id, squadId: Id} | {type: 'gateOpened', siteId: Id, mapId: Id} | {type: 'mapOpened', mapId: Id}
 *   | {type: 'armyFull', name: string} | {type: 'taken', itemId: Id, count: number} | {type: 'ended', ended: Ended}
 *   | {type: 'siteFreed', siteId: Id, squadId: Id, first: boolean}
 *   | {type: 'siteLost', siteId: Id, squadId: Id}
 *   | {type: 'siteFound', siteId: Id} | {type: 'dug', buriedId: Id, itemId: Id, squadId: Id|null}
 *   | {type: 'templeFind', siteId: Id, itemId: Id} | {type: 'spoils', itemId: Id}
 *   | {type: 'cardDrawn', cardId: Id, kept: boolean, squadId: Id|null}
 *   | {type: 'battleStarted', input: BattleInput} | {type: 'battle', event: BattleEvent}
 *   | {type: 'battleEnded', result: BattleResult, exp: Object<Id, number>}
 *   | {type: 'levelUp', unitId: Id, level: number, gains: Growth}
 *   | {type: 'classChanged', unitId: Id, from: Id, to: Id}
 *   | {type: 'unitDied', unitId: Id} | {type: 'unitRevived', unitId: Id}
 *   | {type: 'recruited', unitId: Id} | {type: 'left', unitId: Id, name: string}
 *   | {type: 'squadJoined', squadId: Id}
 *   | {type: 'change', change: Change} | {type: 'item', itemId: Id, count: number}
 *   | {type: 'trader', here: boolean} | {type: 'message', text: string}
 *   | {type: 'dialogueStarted', sceneId: Id} | {type: 'dialogueEnded', sceneId: Id}
 *   | {type: 'leaderChosen', leaderType: Id, scores: Object<Id, number>, lastCard: Id}} GameEvent
 * change: every move of gold, reputation, alignment and charisma, as it goes into `game.changes`.
 */

// ---------------------------------------------------------------- selectors

/** @typedef {Stats & {hpNow: number, dead: boolean, form: Id, resist: Resist, affinity: number, move: MoveType, carry: number, cost: number, canLead: boolean, arms: Element|null}} UnitStats form: the class it is now, by day or night */

/** @typedef {{slots: number, cost: number, move: MoveType, carrierId: Id, ali: number, affinity: number, valid: boolean, problems: ReasonCode[]}} SquadInfo carrierId: the member that decides how it moves */

/** @typedef {{classId: Id, ok: boolean, back: boolean, needs: Object, missing: ('level'|'ali_low'|'ali_high'|'cha'|'item')[]}} Promotion back: a return to an earlier class */

/** @typedef {{sceneId: Id, background?: Id, music: Id|null, line: DialogueLine, choices: {id: string, text: string}[]}} DialogueView */

/** @typedef {{type: string, examples: Command[]}} LegalCommand every example would be accepted now */

// ---------------------------------------------------------------- platform

/**
 * @typedef {Object} Frame a piece of a canvas or image
 * @property {CanvasImageSource} image
 * @property {number} sx
 * @property {number} sy
 * @property {number} sw                size in the image, in image pixels
 * @property {number} sh
 * @property {number} w                 size on the screen, in logical pixels
 * @property {number} h
 * @property {number} ax                anchor inside the frame, in logical pixels
 * @property {number} ay
 */

/**
 * @typedef {{type: 'down'|'up'|'move', x: number, y: number, button: number, shift: boolean, time: number}
 *   | {type: 'wheel', x: number, y: number, dy: number}
 *   | {type: 'keydown'|'keyup', key: string, code: string, shift: boolean, ctrl: boolean, repeat: boolean}
 *   | {type: 'cancel'}} InputEvent
 */

/**
 * @typedef {Object} Scene
 * @property {string} name
 * @property {(params?: any) => void} [enter]
 * @property {() => void} [exit]
 * @property {() => void} [covered]
 * @property {(result?: any) => void} [uncovered]
 * @property {(event: InputEvent) => void} [onInput]
 * @property {(dt: number) => void} [update]
 * @property {(ctx: CanvasRenderingContext2D) => void} [draw]
 * @property {() => Target[]} [targets]
 * @property {() => any} [view]
 * @property {() => void} [resync]
 */

/** @typedef {{id: string, x: number, y: number, w: number, h: number, enabled: boolean, label: string}} Target */

/** @typedef {{leaderName: string, mapId: Id|null, day: number, reputation: number, activity: Activity}} SaveMeta */

/**
 * @typedef {Object} Settings
 * @property {number} master            volumes 0-1
 * @property {number} music
 * @property {number} sfx
 * @property {1|2|4} battleSpeed
 * @property {1|2|4} mapSpeed
 * @property {1|2|4|99} textSpeed      99: instant
 * @property {boolean} screenShake
 * @property {boolean} autoPause        pause the map on important events
 * @property {boolean} tips             tutorial tips
 */

export {};
