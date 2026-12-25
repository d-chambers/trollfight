/**
 * Shared data shapes. Typedefs only: this file has no runtime code.
 * Conventions (ids, ranges, coordinates) are in docs/ARCHITECTURE.md section 3.
 * `?` marks an optional field; leave it out rather than writing null, except where a type says `|null`.
 *
 * Use from another file: `@param {import('../core/types.js').Unit} unit`
 */

// ---------------------------------------------------------------- basics

/** @typedef {string} Id lowercase snake_case, always starting with a letter */
/** @typedef {'player'|'enemy'|'neutral'} Side */
/** @typedef {'physical'|'fire'|'frost'|'storm'|'earth'|'light'|'dark'} Element */
/** @typedef {'foot'|'heavy'|'forest'|'water'|'snow'|'mountain'|'air'} MoveType */
/** @typedef {'best'|'strong'|'weak'|'leader'} Tactic target the most effective, the strongest, the weakest, or the leader */
/** @typedef {'weapon'|'armor'|'shield'|'accessory'} Slot */
/** @typedef {'poison'|'sleep'|'stun'|'charm'|'weaken'|'shielded'|'inspired'} Status */
/** @typedef {'dialogue'|'questionnaire'|'battle'|'march'|'victory'|'defeat'|'ending'|'camp'} Activity */
/** @typedef {{x: number, y: number}} Point tile units, centre of tile (3,5) is {3.5, 5.5} */
/** @typedef {{s: number}} Rng state of a seeded generator, see src/core/rng.js */
/** @typedef {Object<string, boolean|number|string>} Flags */

/**
 * @typedef {Object} Stats
 * @property {number} hp   maximum hit points
 * @property {number} str  physical attack
 * @property {number} vit  physical defence
 * @property {number} int  magical attack and healing
 * @property {number} men  magical defence
 * @property {number} agi  turn order and evasion
 * @property {number} dex  accuracy and critical hits
 */

// ---------------------------------------------------------------- content

/**
 * @typedef {Object} Content
 * @property {Rules} rules
 * @property {Object<Id, ClassDef>} classes
 * @property {Object<Id, ActionDef>} actions
 * @property {Object<Id, ItemDef>} items
 * @property {Object<Id, CardDef>} cards
 * @property {Object<Id, TerrainDef>} terrain
 * @property {Object<Id, CharacterDef>} characters  named people, including `leader` and dialogue-only ones
 * @property {Object<Id, LeaderTypeDef>} leaders    questionnaire outcomes
 * @property {Object<Id, SquadTemplate>} squads     reusable squad line-ups
 * @property {Object<Id, MapDef>} maps
 * @property {Story} story
 */

/**
 * Numbers every rule shares. The Systems Designer may add fields; document them in docs/GDD.md.
 * @typedef {Object} Rules
 * @property {Id} openingScene        dialogue that starts a new game, before the questionnaire
 * @property {Id} departureScene      dialogue after the questionnaire, before the first camp
 * @property {Id} firstMap
 * @property {number} ticksPerHour     20 ticks are one second at normal speed
 * @property {number} dawnHour         first hour of day
 * @property {number} duskHour         first hour of night
 * @property {number} startReputation
 * @property {number} startGold
 * @property {number} maxLevel
 * @property {number} maxDeployed      player squads on a map at once
 * @property {number} maxTurns         combat actions before a battle is called on damage
 * @property {Object} battle, prep, unit, exp, conduct, reputation, map, economy  numbers for each system; see src/data/rules.js and docs/GDD.md
 * @property {{count: number, from: Id[]}} firstCards  the first cards of a game are drawn from this list
 * @property {Object[]} campShop       stock sold in camp
 * @property {Object[]} campHire       classes for hire in camp
 * @property {{when: Condition, ending: Id, sceneId: Id}[]} endings  first match wins; the last must always match
 */

/**
 * @typedef {Object} ClassDef
 * @property {Id} id                    also the sprite and generic portrait id
 * @property {string} name
 * @property {string} description
 * @property {'player'|'enemy'|'both'} side
 * @property {1|2} size                 slots used; 2 also covers two cells in a row
 * @property {string[]} tags            e.g. 'undead', 'beast', 'dragon', 'giant', 'construct', 'holy'
 * @property {MoveType} move
 * @property {boolean} canLead
 * @property {Stats} base               at level 1
 * @property {Stats} growth             average gain per level
 * @property {Object<Element, number>} resist  percent removed; missing is 0, negative is weak
 * @property {[RowAction, RowAction, RowAction]} rows  front, middle, back
 * @property {Slot[]} slots
 * @property {Object<Slot, string[]>} equipKinds  ItemDef.kind values each slot accepts
 * @property {string[]} abilities       passive rule codes defined in docs/GDD.md, e.g. 'shield_allies'
 * @property {number} alignment         starting value for new recruits, 0-100
 * @property {number} charisma
 * @property {number} cost              deployment cost added per unit
 * @property {number} [hireCost]        missing: cannot be hired
 * @property {Promotion[]} promotions   classes this one can become
 */

/** @typedef {{action: Id, count: number}} RowAction */

/**
 * @typedef {Object} Promotion
 * @property {Id} to
 * @property {number} level             minimum
 * @property {number} [alignMin]
 * @property {number} [alignMax]
 * @property {number} [charisma]        minimum
 * @property {Id} [item]                needed and used up
 */

/**
 * What a unit does on its turn.
 * @typedef {Object} ActionDef
 * @property {Id} id
 * @property {string} name
 * @property {'melee'|'ranged'|'magic'|'heal'|'status'|'buff'|'raise'} kind  melee may hit anyone, but a target behind a living squadmate in its column is covered (GDD)
 * @property {Element} element
 * @property {number} power             percent of the attacking stat
 * @property {number} accuracy          percent before evasion
 * @property {'one'|'row'|'column'|'all'|'self'} area
 * @property {'enemy'|'ally'} target
 * @property {Status} [status]
 * @property {number} [statusChance]    percent
 * @property {'attack'|'cast'} anim
 * @property {Id} fx                    art effect sprite
 * @property {Id} sfx                   audio effect
 */

/**
 * @typedef {Object} ItemDef
 * @property {Id} id                    also the icon id
 * @property {string} name
 * @property {string} description
 * @property {'equipment'|'consumable'|'key'} type
 * @property {string} [kind]            equipment family, matched against ClassDef.equipKinds, e.g. 'blade'
 * @property {Slot} [slot]
 * @property {Partial<Stats>} [stats]   added while equipped
 * @property {Element} [element]        changes physical attacks to this element; for classes with ability `channel`, changes magic instead
 * @property {Object<Element, number>} [resist]
 * @property {Effect[]} [use]           consumables; `unit` effects hit the chosen unit
 * @property {number} price             0: cannot be bought or sold
 */

/**
 * @typedef {Object} CardDef
 * @property {Id} id                    also the icon id
 * @property {number} number            0-21
 * @property {string} name
 * @property {string} drawText          what drawing it does, for the player
 * @property {string} battleText        what playing it does
 * @property {Effect[]} onDraw
 * @property {CardBattleEffect} battle
 */

/**
 * @typedef {Object} CardBattleEffect
 * @property {'damage'|'heal'|'status'|'stats'|'end'|'swap'} type  `end` stops the battle now, `swap` reverses the enemy's rows
 * @property {'enemies'|'allies'|'all'} target
 * @property {number} [power]           damage or healing amount
 * @property {Element} [element]
 * @property {Status} [status]
 * @property {Partial<Stats>} [stats]   percent changes for the rest of the battle
 */

/**
 * @typedef {Object} TerrainDef
 * @property {Id} id                    also the tile id
 * @property {string} name
 * @property {string} char              one character, used in MapDef.terrain
 * @property {Object<MoveType, number>} speed  percent of normal speed; 0 is impassable
 * @property {number} defence           percent damage reduction for a squad fighting here
 * @property {Id} backdrop              battle background id
 */

/**
 * @typedef {Object} CharacterDef
 * @property {Id} id                    also the portrait id
 * @property {string} name
 * @property {string} title             short description for the profile screen
 * @property {Id} [class]               missing: appears only in dialogue
 * @property {number} [level]
 * @property {number} [alignment]
 * @property {number} [charisma]
 * @property {number} [luck]
 * @property {Partial<Stats>} [stats]   added to the class's stats
 * @property {boolean} [canLead]        overrides the class
 * @property {boolean} [essential]     cannot be dismissed
 * @property {Object<Slot, Id>} [equip]
 * @property {string} [palette]
 */

/**
 * @typedef {Object} LeaderTypeDef
 * @property {Id} id
 * @property {string} name
 * @property {string} description
 * @property {number} alignment
 * @property {number} charisma
 * @property {Partial<Stats>} stats     added to hearthlord's stats
 * @property {[RowAction, RowAction, RowAction]} rows  replaces hearthlord's rows
 * @property {Id[]} squads              starting squads (SquadTemplate ids); the first contains `leader`
 * @property {Id[]} reserve             class ids of starting units outside squads
 * @property {Object<Id, number>} items
 * @property {Id[]} cards
 */

/**
 * @typedef {Object} SquadTemplate
 * @property {Id} id
 * @property {string} name
 * @property {MemberDef[]} members      exactly one has `leader: true`
 */

/**
 * @typedef {Object} MemberDef
 * @property {Id} [class]               give class or character, not both
 * @property {Id} [character]
 * @property {number} [level]           default: the character's, else 1
 * @property {0|1|2} row
 * @property {0|1|2} col                left cell for a large unit
 * @property {boolean} [leader]
 * @property {Object<Slot, Id>} [equip]
 */

// ---------------------------------------------------------------- maps

/**
 * @typedef {Object} MapDef
 * @property {Id} id
 * @property {string} name
 * @property {string} briefing          goal in one or two sentences
 * @property {number} width             tiles
 * @property {number} height
 * @property {string[]} terrain         `height` strings of `width` TerrainDef chars
 * @property {string[]} overlay         same size: '.' none, '#' road, '=' bridge
 * @property {Id} theme                 tile theme for art, e.g. 'marsh', 'hills', 'snow'
 * @property {Id} music
 * @property {number} startHour
 * @property {SiteDef[]} sites
 * @property {EnemySquadDef[]} enemies
 * @property {MapEvent[]} events
 * @property {{text: string, when: Condition}[]} goals  shown to the player, ticked when true
 * @property {Condition} win
 * @property {Condition} lose
 * @property {Effect[]} [onWin]         rewards
 * @property {Id} [intro]               dialogue scene on arrival
 * @property {Id} [outro]               dialogue scene on victory
 * @property {Id} [camp]                dialogue scene on reaching camp afterwards
 * @property {Id[]} unlocks             maps opened by winning; empty on the last map
 * @property {{after: Id, before: Id}} [opens]  an optional map: open in camp from winning `after` until `before` starts; its `unlocks` is empty
 * @property {{when: Condition, music: Id}[]} [musicWhen]  other music while a condition holds; the first match wins
 * @property {{day: number, reputation: number}[]} [deadlines]  reputation change on passing each day
 */

/**
 * @typedef {Object} SiteDef
 * @property {Id} id
 * @property {string} name
 * @property {'base'|'town'|'temple'|'hidden'} type
 * @property {number} x                 tile column, integer; squads stand at its centre
 * @property {number} y
 * @property {Side} owner               at the start
 * @property {string} [text]            flavour text
 * @property {number} [income]          gold per day to its owner
 * @property {number} [alignment]       the town's leaning, compared with its liberator's
 * @property {boolean} [hiddenUntilFound]  not shown until revealed; always true for type 'hidden'
 * @property {Id} [look]                 draws the site as `site_<look>_<owner>` instead of by its type
 * @property {number} [searchRadius]    tiles within which a player squad reveals it; missing: only an effect can
 * @property {Effect[]} [onReveal]      once
 * @property {Effect[]} [onLiberate]    first time the player takes it
 * @property {Id[]} [shop]              item ids sold
 * @property {Id[]} [hire]              class ids offered
 * @property {boolean} [revives]        the fallen can be revived here, as at a temple
 */

/**
 * @typedef {Object} EnemySquadDef
 * @property {Id} id                    unique in the map, starts with a letter, not `s<n>` or `u<n>`
 * @property {string} [name]
 * @property {Id} [template]            use a SquadTemplate, or give members
 * @property {MemberDef[]} [members]
 * @property {Side} [side]              default 'enemy'; 'neutral' for monsters
 * @property {number} x
 * @property {number} y
 * @property {Tactic} [tactic]          default 'best'
 * @property {AiOrder} order
 * @property {boolean} [boss]
 * @property {Condition} [when]         appears when first true; missing: from the start
 * @property {number} [gold]            for defeating it
 * @property {Id[]} [drops]             item ids
 */

/**
 * @typedef {{type: 'hold'}
 *   | {type: 'guard', radius: number}
 *   | {type: 'patrol', points: Point[]}
 *   | {type: 'capture', sites: Id[]}
 *   | {type: 'hunt', target: 'nearest'|'leader'}} AiOrder
 * hold: never moves. guard: chases within radius of its start, then returns. patrol: walks points in a loop,
 * fighting what it meets. capture: takes the listed sites in order, retaking lost ones, then holds the last.
 * hunt: goes after a player squad.
 */

/**
 * Checked every tick and after every battle and capture.
 * @typedef {Object} MapEvent
 * @property {Id} id
 * @property {Condition} when
 * @property {Effect[]} effects
 * @property {boolean} once             false: fires each time the condition turns from false to true
 */

/**
 * @typedef {{type: 'always'}
 *   | {type: 'all', of: Condition[]}
 *   | {type: 'any', of: Condition[]}
 *   | {type: 'not', of: Condition}
 *   | {type: 'flag', flag: string, is?: boolean|number|string}
 *   | {type: 'reputation', min?: number, max?: number}
 *   | {type: 'leaderAlignment', min?: number, max?: number}
 *   | {type: 'gold', min: number}
 *   | {type: 'hasCharacter', characterId: Id, alive?: boolean}
 *   | {type: 'hasItem', itemId: Id}
 *   | {type: 'hasCard', cardId: Id}
 *   | {type: 'mapWon', mapId: Id}
 *   | {type: 'time', day?: number, hour?: number}
 *   | {type: 'siteOwner', siteId: Id, side: Side}
 *   | {type: 'sitesOwned', side: Side, min: number}
 *   | {type: 'siteFound', siteId: Id}
 *   | {type: 'squadDefeated', squadId: Id}
 *   | {type: 'squadNear', siteId: Id, radius: number, characterId?: Id}
 *   | {type: 'playerDeployed', min: number}
 *   | {type: 'leaderDead'}
 *   | {type: 'battlesFought', min: number}
 *   | {type: 'inBattle', squadId?: Id}
 *   | {type: 'armyFallen', min: number}
 *   | {type: 'armyLeft', max: number}
 *   | {type: 'enemyNear', siteId: Id, radius: number}} Condition
 * flag: `is` defaults to true. min and max are inclusive. time: at or after that day (from 1) and hour.
 * squadDefeated: wiped out or removed. squadNear: any player squad, or the one holding characterId.
 * battlesFought: finished battles in the campaign (game.stats.battles). inBattle: a battle is waiting for its next action, against that enemy squad if squadId is given.
 * enemyNear: any deployed enemy squad that is not routed. armyFallen: at least this percent of the army has fallen. armyLeft: living trolls are at most this percent of those living when the map began.
 * From siteOwner to leaderDead, and inBattle and enemyNear, are false when no map is active.
 */

/**
 * @typedef {{type: 'flag', flag: string, value: boolean|number|string}
 *   | {type: 'addFlag', flag: string, amount: number}
 *   | {type: 'reputation', amount: number}
 *   | {type: 'gold', amount: number}
 *   | {type: 'item', itemId: Id, count: number}
 *   | {type: 'card', cardId: Id}
 *   | {type: 'drawCard'}
 *   | {type: 'recruit', characterId: Id}
 *   | {type: 'recruitClass', class: Id, level: number}
 *   | {type: 'leave', characterId: Id}
 *   | {type: 'unit', scope: UnitScope, change: UnitChange}
 *   | {type: 'dialogue', sceneId: Id}
 *   | {type: 'revealSite', siteId: Id}
 *   | {type: 'setOwner', siteId: Id, side: Side}
 *   | {type: 'spawn', squad: EnemySquadDef}
 *   | {type: 'removeSquad', squadId: Id}
 *   | {type: 'order', squadId: Id, order: AiOrder}
 *   | {type: 'message', text: string}
 *   | {type: 'win'}
 *   | {type: 'lose'}} Effect
 * item: negative count removes. Several dialogue effects queue. Gold never goes below 0.
 */

/** @typedef {'target'|'leader'|'squad'|'deployed'|'army'} UnitScope target: the item's target; squad: the one that triggered it */

/**
 * @typedef {Object} UnitChange
 * @property {number} [heal]            percent of max hp, living units only
 * @property {number} [damage]          percent of max hp, never kills
 * @property {boolean} [revive]         dead units return with `heal` percent, default 50
 * @property {number} [exp]
 * @property {number} [alignment]
 * @property {number} [charisma]
 * @property {number} [luck]
 * @property {Partial<Stats>} [stats]   permanent
 */

// ---------------------------------------------------------------- story

/**
 * @typedef {Object} Story
 * @property {Object<Id, DialogueScene>} scenes
 * @property {Question[]} questionnaire
 * @property {Object<string, string>} text  other strings by key, e.g. tutorial tips
 * @property {string[]} names           for ordinary units, given name and surname, at most 14 characters
 */

/**
 * @typedef {Object} DialogueScene
 * @property {Id} id
 * @property {string} start             node id
 * @property {Id} [background]
 * @property {Id} [music]
 * @property {Object<string, DialogueNode>} nodes
 */

/**
 * @typedef {Object} DialogueNode
 * @property {DialogueLine[]} lines     at least one
 * @property {DialogueChoice[]} [choices]  offered after the last line; at least one has no `when`
 * @property {{when: Condition, next: string}[]} [branches]  without choices: first match wins
 * @property {string} [next]            otherwise go here; missing: the scene ends
 * @property {Effect[]} [effects]       applied on entering the node
 * @property {Id} [background]          replaces the current one from here on
 * @property {Id|null} [music]          likewise; null is silence
 */

/**
 * @typedef {Object} DialogueLine
 * @property {Id|null} speaker          a character id, or null for narration
 * @property {string} text              `{leader}` is replaced
 * @property {string} [mood]            portrait variant
 * @property {string} [palette]         portrait palette, default the character's
 * @property {'left'|'right'} [side]    default: leader left, others right
 * @property {DialogueLine|null} [or]   instead, when the speaker is not a living unit of the army; null skips the line
 */

/**
 * @typedef {Object} DialogueChoice
 * @property {string} id                unique in the node
 * @property {string} text
 * @property {Condition} [when]         hidden when false
 * @property {Effect[]} [effects]
 * @property {string} [next]            node id; missing: the scene ends
 */

/**
 * @typedef {Object} Question
 * @property {Id} id
 * @property {Id} card                  tarot card shown
 * @property {string} text
 * @property {{id: string, text: string, points: Object<Id, number>}[]} answers  points per LeaderTypeDef id
 */

// ---------------------------------------------------------------- game state (this is what gets saved)

/**
 * @typedef {Object} NewGameOptions
 * @property {number} seed
 * @property {string} leaderName
 * @property {string[]} [answers]       answer id per question, in order; skips the opening, questionnaire and departure (for bots)
 */

/**
 * @typedef {Object} GameState
 * @property {number} seed
 * @property {Rng} rng
 * @property {number} steps             effective steps so far; replay timestamp
 * @property {number} nextId
 * @property {string} leaderName
 * @property {Id|null} leaderType        null until the questionnaire is done
 * @property {string[]} answers         questionnaire answers so far
 * @property {Id|null} leaderId          unit id of the player's character; no army exists while null
 * @property {number} gold
 * @property {number} reputation        0-100
 * @property {Object<Id, Unit>} units   the player's army, dead included until dismissed
 * @property {Object<Id, Squad>} squads the player's squads
 * @property {Object<Id, number>} items unequipped items and counts, never 0
 * @property {Id[]} cards               tarot hand
 * @property {Id[]} deck                cards left to draw; reshuffled from those not in hand when empty
 * @property {Flags} flags
 * @property {Id[]} mapsWon
 * @property {Id[]} mapsOpen            can be started from camp
 * @property {MapState|null} map
 * @property {DialogueState|null} dialogue
 * @property {{sceneId: Id, squadId: Id|null}[]} dialogueQueue  scenes waiting to start
 * @property {Id|null} ending
 * @property {GameStats} stats
 * @property {GameEvent[]} events       not yet drained
 */

/** @typedef {{battles: number, won: number, kills: number, losses: number, liberated: number, days: number, drawn: number}} GameStats */
/**
 * @typedef {{sceneId: Id, nodeId: string, line: number, background: Id|null, music: Id|null, squadId: Id|null, shown?: DialogueLine|null}} DialogueState
 * line equal to lines.length means choosing. squadId: the squad that triggered the scene, for effects with scope 'squad'.
 * shown: the last line that played; missing in older saves.
 */

/**
 * @typedef {Object} Unit
 * @property {Id} id
 * @property {Id} class
 * @property {string} name
 * @property {Id|null} character        CharacterDef id, `leader` for the player
 * @property {number} level
 * @property {number} exp               towards the next level, 0-99; a level takes 100
 * @property {number} hp                0 is dead
 * @property {Stats} stats              own stats before equipment; stats.hp is maximum hp
 * @property {number} alignment         0-100
 * @property {number} charisma          0-100
 * @property {number} luck              0-100, starts at 50
 * @property {Object<Slot, Id>} equip   empty slots are missing
 * @property {string} palette
 * @property {number} kills
 */

/**
 * @typedef {Object} Squad
 * @property {Id} id
 * @property {string} name
 * @property {Id} leaderId              unit id
 * @property {Id} [formerLeaderId]      who led before he fell and takes the lead back once revived; gone when the player picks a leader
 * @property {Tactic} tactic
 * @property {{unitId: Id, row: number, col: number}[]} members  leader included
 */

/**
 * @typedef {Object} MapState
 * @property {Id} id                    MapDef id
 * @property {number} tick              since the map began; hour = startHour + tick / ticksPerHour
 * @property {'running'|'won'|'lost'} status
 * @property {'boss_defeated'|'base_lost'|null} reason  why the map ended
 * @property {number} setbacks          reputation already lost to setbacks on this map, capped by rules.reputation.setbackLimit
 * @property {number} army              living trolls when the map began
 * @property {Object<Id, SiteState>} sites
 * @property {Object<Id, Unit>} units   enemy and neutral units
 * @property {Object<Id, Squad>} squads enemy and neutral squads
 * @property {Object<Id, MapSquad>} deployed  everything on the map, by squad id, both sides
 * @property {Id[]} defeated            enemy squad ids
 * @property {Object<Id, boolean>} events  id to: has fired (once) or was true last time (repeating)
 * @property {Id[]} spawned             EnemySquadDef ids that have appeared
 * @property {BattleState|null} battle
 * @property {{left: Id, right: Id, siteId: Id|null}|null} contact  squads in the current battle
 */

/**
 * @typedef {{owner: Side, found: boolean, liberated: boolean, siegeTick: number|null, lost: number,
 *   changedTick: number|null, fit: 'great'|'good'|'poor'|null, retaken: number}} SiteState
 * liberated: the player has taken it at least once. siegeTick: when enemies began taking the player's base, or null. retaken: times the enemy took it back after the player freed it.
 * lost: times the player has lost it. changedTick: when it last changed hands. fit: how well the liberators suited it.
 */

/**
 * @typedef {Object} MapSquad
 * @property {Id} id                    same as the squad's id
 * @property {Side} side
 * @property {number} x
 * @property {number} y
 * @property {Point[]} path             remaining points, next first; empty is standing still
 * @property {'idle'|'moving'|'pushed'} state  pushed: being driven back, cannot be ordered or attacked
 * @property {'left'|'right'} facing
 * @property {Id} [takes]             site it goes on to take once the pursuit is over
 * @property {number} readyTick         no battle before this tick, whatever anybody does
 * @property {number} captureTick       cannot take a site before this tick
 * @property {Id|null} lastFoe          squad it fought last
 * @property {number} losses            battles lost on this map; a second defeat ends an enemy squad
 * @property {Id|null} siteId           site it stands on
 * @property {AiOrder|null} order       null for the player's
 * @property {Point} home               where it started
 * @property {number} orderStep         index into patrol points or capture sites
 * @property {boolean} routed           the player's: nobody left in it can lead; the enemy's: its leader fell. Walks home by itself, cannot be ordered or capture
 * @property {number|null} restingSince tick at which it began resting, or null
 * @property {Id|null} pursuing         enemy squad it was ordered to follow, or null
 */

// ---------------------------------------------------------------- battle

/**
 * Complete and self-contained: `resolveBattle(content, input)` needs nothing else.
 * @typedef {Object} BattleInput
 * @property {number} seed
 * @property {Id} terrain               under the defender
 * @property {boolean} night
 * @property {number} defence          percent less damage to the defender: the higher of terrain and site
 * @property {'left'|'right'} attacker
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
 * @property {boolean} canRetreat
 * @property {BattleUnit[]} units
 */

/**
 * @typedef {Object} BattleUnit
 * @property {Id} id
 * @property {Id} class
 * @property {string} name
 * @property {Id|null} character
 * @property {string} palette
 * @property {number} level
 * @property {number} row
 * @property {number} col
 * @property {number} hp
 * @property {Stats} stats              final: equipment, night, alignment, luck, leader charisma and banner already counted
 * @property {Element} element          of its physical attacks, or of its magic for classes with ability `channel`
 * @property {Object<Element, number>} resist
 * @property {[RowAction, RowAction, RowAction]} rows
 * @property {number} alignment
 */

/**
 * @typedef {Object} BattleState
 * @property {BattleInput} input        never changed
 * @property {Rng} rng
 * @property {{left: Tactic, right: Tactic}} tactics  current
 * @property {Object<Id, Fighter>} fighters
 * @property {Id[]} order               units still to act this round
 * @property {number} round             from 1
 * @property {number} turns             actions taken
 * @property {{left: number, right: number}} damage  dealt by each side
 * @property {Id[]} cardsPlayed
 * @property {BattleEvent[]} log        everything so far
 * @property {BattleResult|null} result set when over
 * @property {number|null} swapEnds    round in which a row-swap card wears off
 */

/**
 * @typedef {Object} Fighter
 * @property {'left'|'right'} side
 * @property {number} row               can change during battle
 * @property {number} col
 * @property {number} hp
 * @property {number} actionsLeft
 * @property {{status: Status, rounds: number}[]} statuses
 * @property {Partial<Stats>} percent   stat changes from cards and buffs, in percent
 * @property {boolean} raised           fell and was raised
 * @property {boolean} raiseUsed        has spent its one raise this battle
 * @property {boolean} burned           last hit taken was fire or light, so `unquiet` undead stay down
 */

/**
 * @typedef {Object} BattleResult
 * @property {'left'|'right'|'draw'} winner
 * @property {'wiped_out'|'damage'|'retreat'|'card'|'leader_lost'} reason
 * @property {{left: number, right: number}} damage
 * @property {Id[]} dead
 * @property {Object<Id, number>} hp    final hp of every unit
 * @property {Object<Id, Id[]>} kills   killer to victims
 * @property {number} rounds
 * @property {Object<Id, {reason: 'fell'|'asleep'|'stunned'|'charmed'|'missed'|'immune'|'cut_short', times: number}>} idle  why each unit that did nothing useful did not
 */

/**
 * @typedef {{type: 'round', round: number}
 *   | {type: 'turn', unitId: Id, actionId: Id, targets: Id[], actionsLeft: number}
 *   | {type: 'skip', unitId: Id, reason: Status|'no_target'}
 *   | {type: 'hit', source: Id|null, target: Id, amount: number, element: Element, critical: boolean, hpAfter: number}
 *   | {type: 'miss', source: Id, target: Id}
 *   | {type: 'guard', unitId: Id, target: Id}
 *   | {type: 'heal', source: Id|null, target: Id, amount: number, hpAfter: number}
 *   | {type: 'status', target: Id, status: Status, on: boolean}
 *   | {type: 'stats', target: Id, stats: Partial<Stats>}
 *   | {type: 'death', unitId: Id, killer: Id|null}
 *   | {type: 'raise', source: Id, target: Id, hpAfter: number}
 *   | {type: 'moved', unitId: Id, row: number, col: number}
 *   | {type: 'card', cardId: Id}
 *   | {type: 'tactic', side: 'left'|'right', tactic: Tactic}
 *   | {type: 'end', result: BattleResult}} BattleEvent
 * source null: poison or a card. guard: unitId takes the next hit meant for target.
 */

// ---------------------------------------------------------------- commands and events

/**
 * `type` and fields are listed in docs/ARCHITECTURE.md section 5.
 * @typedef {{type: string} & Object<string, any>} Command
 */

/**
 * path and hours: only from check, for move and pursue. takes: the site it would go on to take, for pursue.
 * @typedef {{ok: true, path?: Point[], hours?: number, takes?: Id} | {ok: false, reason: ReasonCode}} CommandResult
 */

/**
 * @typedef {'wrong_activity'|'not_found'|'not_yours'|'not_enough_gold'|'squad_deployed'|'squad_not_deployed'
 *   |'squad_full'|'squad_empty'|'too_many_deployed'|'cell_taken'|'bad_cell'|'needs_leader'|'cannot_lead'
 *   |'leader_required'|'unit_dead'|'unit_alive'|'unreachable'|'not_at_site'|'not_sold_here'|'not_enough_items'
 *   |'cannot_equip'|'requirements_not_met'|'no_effect'|'card_already_played'|'cannot_retreat'|'squad_busy'
 *   |'map_locked'|'bad_value'|'army_full'|'hand_full'|'leader_in_the_way'} ReasonCode
 * leader_required: the player's own character and essential characters cannot be dismissed. army_full: rules.maxUnits reached. squad_busy: being pushed back.
 */

/** @typedef {'wiped_out'|'broke'|'commander_fell'|'no_base'|'story'} LossReason why a squad left the map for good */

/** @typedef {'site_freed'|'site_lost'|'site_retaken'|'leader_fell'|'unpaid'|'deadline'|'card'|'item'|'talk'|'map_won'|'story'} ReputationCause */

/**
 * Commands also produce events, in the order things happened.
 * @typedef {{type: 'mapStarted', mapId: Id}
 *   | {type: 'mapWon', mapId: Id, reason: 'boss_defeated'}
 *   | {type: 'siege', siteId: Id, squadId: Id, losesMap: boolean}
 *   | {type: 'stronghold', siteId: Id}
 *   | {type: 'freed', siteId: Id, squadId: Id, fit: 'great'|'good'|'poor'}
 *   | {type: 'ready', squadId: Id}
 *   | {type: 'routeLost', squadId: Id}
 *   | {type: 'pursuitEnded', squadId: Id, targetId: Id, reason: string, takes?: Id}
 *   | {type: 'mapLost', mapId: Id, reason: 'base_lost'}
 *   | {type: 'hour', day: number, hour: number}
 *   | {type: 'dawn', day: number}
 *   | {type: 'dusk', day: number}
 *   | {type: 'income', amount: number, upkeep: number}
 *   | {type: 'deployed', squadId: Id, side: Side, x: number, y: number}
 *   | {type: 'arrived', squadId: Id, siteId: Id|null}
 *   | {type: 'recalled', squadId: Id, reason: 'ordered'|'no_leader'|'no_base'|'story'}
 *   | {type: 'leaderChanged', squadId: Id, side: Side, unitId: Id, formerId: Id}
 *   | {type: 'rallied', squadId: Id}
 *   | {type: 'squadLost', squadId: Id, side: Side, name: string, reason: LossReason}
 *   | {type: 'siteTaken', siteId: Id, side: Side, squadId: Id|null, liberated: boolean}
 *   | {type: 'siteFound', siteId: Id}
 *   | {type: 'cardDrawn', cardId: Id}
 *   | {type: 'battleStarted', input: BattleInput}
 *   | {type: 'battle', event: BattleEvent}
 *   | {type: 'battleEnded', result: BattleResult, exp: Object<Id, number>, gold: number, items: Id[], gone: {left: LossReason|null, right: LossReason|null}}
 *   | {type: 'levelUp', unitId: Id, level: number, gains: Stats}
 *   | {type: 'promoted', unitId: Id, from: Id, to: Id}
 *   | {type: 'unitDied', unitId: Id}
 *   | {type: 'unitRevived', unitId: Id}
 *   | {type: 'recruited', unitId: Id}
 *   | {type: 'left', unitId: Id, name: string}
 *   | {type: 'reputation', amount: number, value: number, cause: ReputationCause, siteId?: Id, cardId?: Id, itemId?: Id}
 *   | {type: 'gold', amount: number, value: number}
 *   | {type: 'item', itemId: Id, count: number}
 *   | {type: 'message', text: string}
 *   | {type: 'dialogueStarted', sceneId: Id}
 *   | {type: 'dialogueEnded', sceneId: Id}
 *   | {type: 'leaderChosen', leaderType: Id, scores: Object<Id, number>}
 *   | {type: 'ending', ending: Id}} GameEvent
 */

// ---------------------------------------------------------------- selectors

/** @typedef {Stats & {hpNow: number, resist: Object<Element, number>}} UnitStats */

/**
 * @typedef {Object} SquadInfo
 * @property {number} slots             used, of 5
 * @property {number} cost              to deploy
 * @property {MoveType} move
 * @property {number} speed             tiles per hour on a road
 * @property {number} alignment         average
 * @property {number} charisma          the leader's
 * @property {boolean} valid            can be deployed
 * @property {ReasonCode[]} problems
 */

/**
 * @typedef {Object} DialogueView
 * @property {Id} sceneId
 * @property {Id} [background]          current, after any changes by nodes
 * @property {Id|null} [music]
 * @property {DialogueLine} line        text already filled in; the last line while choosing
 * @property {{id: string, text: string}[]} choices  empty: send `dialogueNext`
 */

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
