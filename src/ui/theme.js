// Colours and spacing shared by every screen. Matches the art ramps: ink and indigo shadows, brass edges, linen text.
export const C = {
  ink: '#0d0a14',
  shade: '#14101c',
  panel: '#1d1826',
  panelUp: '#2a2434',
  panelLit: '#3a3346',
  edge: '#875a22',
  edgeDark: '#33200f',
  edgeLit: '#dfb554',
  text: '#f5eed0',
  dim: '#b3a592',
  faint: '#887862',
  gold: '#f0cf6c',
  good: '#b7c47d',
  bad: '#ea8a5c',
  badDeep: '#9c2c2a',
  info: '#b8ccd4',
  magic: '#e2d6ff',
  player: '#73a994',
  playerDeep: '#27595a',
  enemy: '#c84c38',
  enemyDeep: '#6c1a22',
  neutral: '#b8a684',
  neutralDeep: '#584a42',
  hp: '#7d9c55',
  hpMid: '#e3ba52',
  hpLow: '#c84c38',
  exp: '#8198bd',
};

/** Side colours always travel with a shape or a word, never alone. */
export const SIDE = {
  player: { name: 'Hearthfolk', color: C.player, deep: C.playerDeep, mark: 'pot' },
  enemy: { name: 'Parade', color: C.enemy, deep: C.enemyDeep, mark: 'crown' },
  neutral: { name: 'Nobody', color: C.neutral, deep: C.neutralDeep, mark: 'dash' },
};

export const hpColor = (now, max) => (now * 4 <= max ? C.hpLow : now * 2 <= max ? C.hpMid : C.hp);
