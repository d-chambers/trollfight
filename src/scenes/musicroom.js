// Every piece of music by name, to be played at leisure. The name MUSICROOM for a new leader opens the door.
import { getBackground } from '../art/index.js';
import { playMusic, playSfx } from '../audio/index.js';
import { blit } from '../core/draw.js';
import { dim, rect } from '../ui/paint.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { C } from '../ui/theme.js';

export const PIECES = [
  ['title', 'Title'], ['questionnaire', 'The crossing by night'], ['camp', 'In camp'], ['chart', 'The chart'],
  ['map1', 'March'], ['map2', 'Forced march'], ['siege', 'Before the walls'], ['sea', 'Open water'], ['sands', 'The sands'], ['frost', 'Snow'], ['sky', 'Above the clouds'], ['bonus', 'Off the chart'],
  ['battle', 'Battle'], ['battle_winning', 'The upper hand'], ['battle_losing', 'Hard pressed'], ['battle_boss', 'A great enemy'], ['villain', 'The Black Prince'], ['last_boss', 'The last battle'],
  ['card', 'A card is drawn'], ['liberation', 'A town is free'], ['temple', 'Temple'], ['sorrow', 'Sorrow'], ['victory', 'Victory'], ['defeat', 'Defeat'],
  ['ending', 'Ending: peace'], ['ending_middle', 'Ending: the road'], ['ending_bad', 'Ending: darkness'], ['credits', 'Credits'],
];
export const isMusicRoom = (name) => name.trim().toUpperCase() === 'MUSICROOM';
const ROW = 20;

export function musicRoomScene(app) {
  let playing = 'title';
  const leave = () => app.flow.turnTo();
  const play = (id) => {
    playing = id;
    playMusic(id, { fade: 0.4 });
  };
  const turn = (by) => {
    playSfx(SFX.page);
    play(PIECES[(PIECES.findIndex(([id]) => id === playing) + by + PIECES.length) % PIECES.length][0]);
  };
  return createScene(app, {
    name: 'musicroom',
    opaque: true,
    music: 'title',
    back: leave,
    view: () => ({ playing }),
    under(ctx) {
      blit(ctx, getBackground('title_empty'), 0, 0);
      dim(ctx, 0.35);
    },
    build(ui) {
      const box = ui.window(150, 24, 340, 312, { title: 'The music room' });
      ui.list({
        id: 'pieces', x: box.x, y: box.y + 2, w: box.w, h: 242, rowH: ROW, count: PIECES.length,
        row(i, x, y, w) {
          const [id, name] = PIECES[i];
          const isOn = id === playing;
          ui.hot({
            id: `piece:${id}`, x, y, w, h: ROW, label: name, sfx: null, onClick: () => play(id),
            draw: (ctx, { hover, focus }) => rect(ctx, x, y, w, ROW - 1, isOn ? C.chosen : hover || focus ? C.panelLit : C.shade),
          });
          ui.text(`${i + 1}`, x + 6, y + 5, { font: 'small', color: C.faint });
          ui.text(name, x + 30, y + 3, { color: isOn ? C.gold : C.text });
          if (isOn) ui.text('Playing', x, y + 5, { font: 'small', color: C.dim, w: w - 8, align: 'right' });
        },
      });
      const bottom = box.y + 252;
      ui.button({ id: 'before', x: box.x, y: bottom, w: 80, h: 20, label: 'Before', sfx: null, onClick: () => turn(-1) });
      ui.button({ id: 'after', x: box.x + 86, y: bottom, w: 80, h: 20, label: 'Next', sfx: null, onClick: () => turn(1) });
      ui.button({ id: 'title', x: box.x + box.w - 110, y: bottom, w: 110, h: 20, label: 'To the title', style: 'primary', onClick: leave });
    },
  });
}
