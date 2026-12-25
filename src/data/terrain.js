// Terrain (TerrainDef). `speed` is percent of the squad's road speed for each movement type; 0 cannot be entered.
export const terrain = {
  road: { id: 'road', name: 'Road', char: '#', speed: { foot: 100, heavy: 100, forest: 100, water: 100, snow: 100, mountain: 100, air: 100 }, defence: 0, backdrop: 'battle_plain' },
  bridge: { id: 'bridge', name: 'Bridge', char: '=', speed: { foot: 100, heavy: 100, forest: 100, water: 100, snow: 100, mountain: 100, air: 100 }, defence: 0, backdrop: 'battle_bridge' },
  plain: { id: 'plain', name: 'Grass', char: '.', speed: { foot: 80, heavy: 75, forest: 80, water: 70, snow: 80, mountain: 75, air: 100 }, defence: 0, backdrop: 'battle_plain' },
  farm: { id: 'farm', name: 'Turnip field', char: 'f', speed: { foot: 65, heavy: 55, forest: 70, water: 60, snow: 65, mountain: 65, air: 100 }, defence: 5, backdrop: 'battle_farm' },
  forest: { id: 'forest', name: 'Forest', char: 'F', speed: { foot: 45, heavy: 35, forest: 80, water: 40, snow: 45, mountain: 55, air: 100 }, defence: 15, backdrop: 'battle_forest' },
  hill: { id: 'hill', name: 'Hill', char: 'h', speed: { foot: 45, heavy: 35, forest: 50, water: 35, snow: 45, mountain: 85, air: 100 }, defence: 10, backdrop: 'battle_hill' },
  mountain: { id: 'mountain', name: 'Mountain', char: 'M', speed: { foot: 0, heavy: 0, forest: 0, water: 0, snow: 0, mountain: 50, air: 100 }, defence: 20, backdrop: 'battle_hill' },
  marsh: { id: 'marsh', name: 'Marsh', char: 'm', speed: { foot: 35, heavy: 20, forest: 40, water: 85, snow: 35, mountain: 30, air: 100 }, defence: 0, backdrop: 'battle_marsh' },
  shallows: { id: 'shallows', name: 'Shallows', char: 's', speed: { foot: 25, heavy: 15, forest: 30, water: 100, snow: 30, mountain: 25, air: 100 }, defence: 0, backdrop: 'battle_marsh' },
  water: { id: 'water', name: 'Deep water', char: 'w', speed: { foot: 0, heavy: 0, forest: 0, water: 80, snow: 0, mountain: 0, air: 100 }, defence: 0, backdrop: 'battle_marsh' },
  snow: { id: 'snow', name: 'Snow', char: '_', speed: { foot: 45, heavy: 35, forest: 45, water: 40, snow: 90, mountain: 55, air: 100 }, defence: 0, backdrop: 'battle_snow' },
  stone: { id: 'stone', name: 'Flagstones', char: 'c', speed: { foot: 100, heavy: 100, forest: 90, water: 80, snow: 100, mountain: 90, air: 100 }, defence: 0, backdrop: 'battle_court' },
};
