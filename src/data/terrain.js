// Terrain (TerrainDef). The number for each way of moving is both the pace on the map and the bonus in battle; 0 cannot be entered.
// `road`, `snow_road` and `town` are never drawn in MapDef.terrain: they come from the overlay and the sites.
export const terrain = {
  shallows: { id: 'shallows', name: 'Shallows', char: 's', speed: { high_sky: 7, low_sky: 6, plains: 2, forest: 2, mountain: 2, snow: 2, swamp: 4, shallows: 7, deep_sea: 6, slow: 1 }, backdrop: 'battle_marsh' },
  deep: { id: 'deep', name: 'Deep water', char: 'w', speed: { high_sky: 7, low_sky: 6, plains: 0, forest: 0, mountain: 0, snow: 0, swamp: 1, shallows: 5, deep_sea: 7, slow: 0 }, backdrop: 'battle_marsh' },
  reef: { id: 'reef', name: 'Reef', char: 'r', speed: { high_sky: 7, low_sky: 6, plains: 1, forest: 1, mountain: 1, snow: 1, swamp: 4, shallows: 5, deep_sea: 5, slow: 1 }, backdrop: 'battle_marsh' },
  plain: { id: 'plain', name: 'Grassland', char: '.', speed: { high_sky: 7, low_sky: 6, plains: 5, forest: 4, mountain: 4, snow: 4, swamp: 4, shallows: 3, deep_sea: 2, slow: 2 }, backdrop: 'battle_plain' },
  snow: { id: 'snow', name: 'Snow', char: '_', speed: { high_sky: 7, low_sky: 6, plains: 3, forest: 3, mountain: 3, snow: 6, swamp: 2, shallows: 2, deep_sea: 1, slow: 1 }, backdrop: 'battle_snow' },
  forest: { id: 'forest', name: 'Forest', char: 'F', speed: { high_sky: 7, low_sky: 5, plains: 3, forest: 6, mountain: 4, snow: 4, swamp: 4, shallows: 2, deep_sea: 1, slow: 1 }, backdrop: 'battle_forest' },
  snow_forest: { id: 'snow_forest', name: 'Snowy forest', char: 'T', speed: { high_sky: 7, low_sky: 5, plains: 2, forest: 5, mountain: 3, snow: 5, swamp: 2, shallows: 1, deep_sea: 1, slow: 1 }, backdrop: 'battle_snow' },
  waste: { id: 'waste', name: 'Wasteland', char: ',', speed: { high_sky: 7, low_sky: 6, plains: 4, forest: 4, mountain: 5, snow: 4, swamp: 3, shallows: 1, deep_sea: 1, slow: 2 }, backdrop: 'battle_plain' },
  swamp: { id: 'swamp', name: 'Swamp', char: 'm', speed: { high_sky: 7, low_sky: 6, plains: 2, forest: 3, mountain: 2, snow: 2, swamp: 6, shallows: 5, deep_sea: 4, slow: 1 }, backdrop: 'battle_marsh' },
  hill: { id: 'hill', name: 'Hills', char: 'h', speed: { high_sky: 6, low_sky: 5, plains: 3, forest: 3, mountain: 6, snow: 4, swamp: 2, shallows: 1, deep_sea: 1, slow: 1 }, backdrop: 'battle_hill' },
  snow_hill: { id: 'snow_hill', name: 'Snowy hills', char: 'H', speed: { high_sky: 6, low_sky: 4, plains: 2, forest: 2, mountain: 5, snow: 5, swamp: 1, shallows: 1, deep_sea: 1, slow: 1 }, backdrop: 'battle_snow' },
  snow_peak: { id: 'snow_peak', name: 'Snowy peak', char: 'P', speed: { high_sky: 5, low_sky: 3, plains: 0, forest: 0, mountain: 3, snow: 4, swamp: 0, shallows: 0, deep_sea: 0, slow: 0 }, backdrop: 'battle_snow' },
  volcano: { id: 'volcano', name: 'Burning mountain', char: 'V', speed: { high_sky: 5, low_sky: 4, plains: 1, forest: 1, mountain: 4, snow: 1, swamp: 1, shallows: 0, deep_sea: 0, slow: 1 }, backdrop: 'battle_hill' },
  cliff: { id: 'cliff', name: 'Cliff', char: 'C', speed: { high_sky: 5, low_sky: 4, plains: 0, forest: 1, mountain: 3, snow: 2, swamp: 0, shallows: 0, deep_sea: 0, slow: 0 }, backdrop: 'battle_hill' },
  desert: { id: 'desert', name: 'Desert', char: 'd', speed: { high_sky: 6, low_sky: 5, plains: 3, forest: 2, mountain: 3, snow: 1, swamp: 2, shallows: 1, deep_sea: 1, slow: 1 }, backdrop: 'battle_plain' },
  road: { id: 'road', name: 'Road', char: '=', speed: { high_sky: 7, low_sky: 6, plains: 6, forest: 6, mountain: 6, snow: 5, swamp: 5, shallows: 4, deep_sea: 3, slow: 3 }, backdrop: 'battle_plain' },
  snow_road: { id: 'snow_road', name: 'Snowy road', char: '-', speed: { high_sky: 7, low_sky: 6, plains: 5, forest: 5, mountain: 5, snow: 6, swamp: 4, shallows: 3, deep_sea: 2, slow: 2 }, backdrop: 'battle_snow' },
  sky: { id: 'sky', name: 'Open sky', char: 'o', speed: { high_sky: 7, low_sky: 6, plains: 0, forest: 0, mountain: 0, snow: 0, swamp: 0, shallows: 0, deep_sea: 0, slow: 0 }, backdrop: 'battle_plain' },
  wall: { id: 'wall', name: 'Wall', char: 'W', speed: { high_sky: 4, low_sky: 2, plains: 0, forest: 0, mountain: 0, snow: 0, swamp: 0, shallows: 0, deep_sea: 0, slow: 0 }, backdrop: 'battle_court' },
  town: { id: 'town', name: 'Settlement', char: 't', speed: { high_sky: 5, low_sky: 5, plains: 6, forest: 5, mountain: 5, snow: 5, swamp: 4, shallows: 4, deep_sea: 4, slow: 3 }, backdrop: 'battle_court' },
};
