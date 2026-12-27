// The sound effect for each interface event, in one place. Ids come from src/audio/sfx.js.
export const SFX = {
  click: 'ui_confirm', move: 'ui_move', tab: 'ui_move', back: 'ui_cancel', deny: 'ui_error', pick: 'squad_select', drop: 'ui_confirm', save: 'save',
  select: 'squad_select', order: 'marching', deploy: 'squad_deploy', arrive: 'march_order', dawn: 'day_break', dusk: 'night_fall', siteLost: 'town_lost', alarm: 'contact',
  found: 'item_found', promote: 'class_change', revive: 'heal', recruit: 'level_up', levelUp: 'level_up', card: 'card_draw', cardPlay: 'card_play', coin: 'coin', battle: 'contact', cheer: 'cheer', sighted: 'enemy_sighted', page: 'page', special: 'special',
};
/** The pen on paper for a speaker: some write lower, some higher, always the same for the same one. */
export function voiceOf(speaker) {
  if (speaker === 'leader') return 'text_mid';
  return ['text_low', 'text_mid', 'text_high'][[...speaker].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 3];
}
