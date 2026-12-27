// Colours shared by every screen: solid blue windows in gold frames, white text, pale green labels.
export const C = {
  ink: '#0a0c18',
  shade: '#182650',
  panel: '#24397c',
  panelUp: '#2f4a98',
  panelLit: '#4767bd',
  edge: '#a87726',
  edgeDark: '#4a3012',
  edgeLit: '#f0ca62',
  text: '#f8f5e8',
  dim: '#c9d2f0',
  faint: '#98a8dc',
  label: '#a9e5a4',
  gold: '#ffd970',
  good: '#a4e88c',
  bad: '#ffa48c',
  info: '#a8dcff',
  hp: '#5fc264',
  hpMid: '#f0c04a',
  hpLow: '#ee5a40',
  exp: '#7fb4f4',
};

/** Whose a window or a mark is. The colour never stands alone: a shape or a word goes with it. */
export const SIDE = {
  player: { name: 'Ours', color: '#7fb0f4', panel: C.panel, deep: C.shade, up: C.panelUp, lit: C.panelLit },
  enemy: { name: 'The Empress', color: '#ff8a70', panel: '#7c2826', deep: '#481519', up: '#963632', lit: '#b9544a' },
  neutral: { name: 'Nobody', color: '#a4d890', panel: '#2a5c3c', deep: '#173824', up: '#387449', lit: '#549a63' },
};

export const hpColor = (now, max) => (now * 4 <= max ? C.hpLow : now * 2 <= max ? C.hpMid : C.hp);
