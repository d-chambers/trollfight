// The sound effect for each interface event, in one place. Ids come from src/audio/sfx.js.
export const SFX = {
  click: 'ui_confirm', move: 'ui_move', tab: 'ui_move', back: 'ui_cancel', deny: 'ui_error', pick: 'squad_select', drop: 'ui_confirm',
  save: 'save',
  select: 'squad_select', order: 'march_order', deploy: 'squad_deploy', arrive: 'march_order',
  dawn: 'day_break', dusk: 'night_fall', lost: 'town_lost', siteLost: 'town_lost', siteTaken: 'town_captured', 
  found: 'item_found', promote: 'promotion', revive: 'heal', recruit: 'level_up', levelUp: 'level_up',
  card: 'card_draw', cardPlay: 'card_play', coin: 'coin', equip: 'ui_confirm', encounter: 'battle_start', alarm: 'town_lost', won: 'promotion',
};

const VOICES = { leader: 'blip_warm', hodd: 'blip_gruff', grumma: 'blip_old', dunnock: 'blip_old', nettle: 'blip_small', pell: 'blip_small', dob: 'blip_warm', olm: 'blip_huge' };
/** The mumble for a speaker. The risen all sound the same. */
export function voiceOf(content, speaker, palette) {
  const cls = content.classes[content.characters[speaker]?.class];
  if (palette === 'parade' || cls?.tags.includes('undead')) return 'blip_pale';
  if (VOICES[speaker]) return VOICES[speaker];
  if (cls?.size === 2) return 'blip_huge';
  // Others keep one voice each, chosen by name.
  const voices = ['blip_gruff', 'blip_warm', 'blip_small', 'blip_old'];
  return voices[[...speaker].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % voices.length];
}
