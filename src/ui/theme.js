// Colours shared by every screen: dark worn stone in bronze frames, cream text, pale green labels.
export const C = {
  ink: '#08090f',
  shade: '#141a2e',
  panel: '#242e4b',
  panelUp: '#33405f',
  panelLit: '#465683',
  chosen: '#74501f', // whatever is picked in a list
  veil: 'rgba(12,15,28,0.8)', // behind text that lies on a picture
  edge: '#8b6a35',
  edgeDark: '#38260f',
  edgeLit: '#cfae66',
  text: '#f2eddc',
  dim: '#c0c5d6',
  faint: '#8f97b4',
  label: '#a6cf9c',
  gold: '#f2cf74',
  good: '#9fd98a',
  bad: '#f79a84',
  info: '#a5cde8',
  hp: '#5da85a',
  hpMid: '#dcae44',
  hpLow: '#d9503a',
  exp: '#6f9cd0',
};

/** Whose a window or a mark is. The colour never stands alone: a shape or a word goes with it. */
export const SIDE = {
  player: { name: 'Ours', color: '#86b0e6', panel: C.panel, deep: C.shade, up: C.panelUp, lit: C.panelLit },
  enemy: { name: 'The Empress', color: '#f08a72', panel: '#4b2022', deep: '#2b1114', up: '#6a2d2a', lit: '#8d413a' },
  neutral: { name: 'Nobody', color: '#a4cf90', panel: '#233b2c', deep: '#12241a', up: '#33523d', lit: '#4a7355' },
};

export const hpColor = (now, max) => (now * 4 <= max ? C.hpLow : now * 2 <= max ? C.hpMid : C.hp);
