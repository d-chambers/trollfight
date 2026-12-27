// Somebody joins the army, or something is given to it: a panel with who or what it is.
import { playSfx } from '../audio/index.js';
import { figure, portrait } from '../ui/figure.js';
import { dim, itemIcon, rect } from '../ui/paint.js';
import { membersOf, squadPanel, unitTip } from '../ui/parts.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { C } from '../ui/theme.js';
import { MOVES, STATS } from '../ui/words.js';
import { gives } from './unit.js';

/** A small window that is read and put away. */
function notice(app, { name, sound, build }) {
  const done = () => app.scenes.pop();
  return createScene(app, {
    name,
    toasts: false,
    under: (ctx) => dim(ctx, 0.45),
    enter: () => playSfx(sound),
    back: done,
    late(event) {
      if (event.type === 'keydown' && ['Space', 'Enter', 'NumpadEnter'].includes(event.code) && !event.repeat) done();
    },
    build: (ui) => build(ui, (x, y) => ui.button({ id: 'continue', x, y, w: 110, h: 20, label: 'Go on', style: 'primary', onClick: done })),
  });
}

/** Null when they are gone again already. @param {{squadId?: string, unitId?: string}} who */
export function joinedScene(app, { squadId, unitId }) {
  const { ask, content, session } = app;
  const squad = squadId && session.game.squads[squadId];
  const lead = squad ? squad.leaderId : unitId;
  if (!session.game.units[lead]) return null;
  return notice(app, {
    name: 'joined',
    sound: SFX.recruit,
    build(ui, goOn) {
      const unit = ask.unit(lead);
      if (!unit) return;
      const person = content.characters[unit.character];
      const h = squad ? 260 : 156;
      const y = Math.round(180 - h / 2);
      const box = ui.window(140, y, 360, h, { title: squad ? `${squad.name} joins you` : `${unit.name} joins you` });
      ui.paint((ctx) => portrait(ctx, ask.look(unit), box.x + 4, box.y + 5, { size: 96 }));
      const x = box.x + 112;
      ui.text(unit.name, x, box.y + 4, { color: C.gold, w: 150 });
      if (person?.title) ui.text(person.title, x, box.y + 20, { font: 'small', color: C.dim, w: 170 });
      ui.text(`${ask.formOf(unit).name}, level ${unit.level}`, x, box.y + 34, { w: 170 });
      ['str', 'agi', 'int', 'ali'].forEach((key, i) => ui.text(`${STATS[key][1]} ${unit.stats[key]}`, x + (i % 2) * 70, box.y + 54 + Math.floor(i / 2) * 15, { color: C.label }));
      ui.text(`${unit.stats.hp} hit points`, x, box.y + 86, {});
      ui.paint((ctx) => {
        rect(ctx, box.x + box.w - 62, box.y + 4, 58, 66, C.shade);
        figure(ctx, ask.look(unit), box.x + box.w - 33, box.y + 64, { time: ui.time });
      });
      if (squad) {
        squadPanel(ui, { x: box.x + 4, y: box.y + 112, w: box.w - 8, lane: 30, members: membersOf(app, squadId), leaderId: squad.leaderId, prefix: 'joined', tip: (id) => unitTip(app, ask.unit(id)) });
        ui.text(`${MOVES[ask.squad(squadId).move][0]}. Send it out from your base.`, box.x + 4, y + h - 26, { font: 'small', color: C.dim, w: 220 });
      } else ui.text('Waits in the reserve.', box.x + 4, y + h - 26, { font: 'small', color: C.dim, w: 220 });
      goOn(box.x + box.w - 110, y + h - 29);
    },
  });
}

/** @param {{itemId: string, count: number}[]} given */
export function giftScene(app, given) {
  const { content } = app;
  const things = given.slice(0, 4);
  return notice(app, {
    name: 'gift',
    sound: SFX.found,
    build(ui, goOn) {
      const h = 58 + things.length * 48;
      const y = Math.round(170 - h / 2);
      const box = ui.window(150, y, 340, h, { title: 'You are given' });
      things.forEach(({ itemId, count }, i) => {
        const item = content.items[itemId];
        const top = box.y + 3 + i * 48;
        ui.paint((ctx) => {
          rect(ctx, box.x + 2, top, 42, 42, C.shade);
          itemIcon(ctx, item, box.x + 7, top + 5, 32);
        });
        ui.text(count > 1 ? `${item.name}, ${count} of them` : item.name, box.x + 52, top, { color: C.gold, w: 260 });
        ui.block(item.type === 'equipment' ? `${item.text} ${gives(item)}.` : item.text, box.x + 52, top + 15, box.w - 54, { lines: 2, color: C.dim });
      });
      goOn(box.x + box.w - 110, y + h - 29);
    },
  });
}
