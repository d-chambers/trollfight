// Somebody joins the army, or something is given to it: a panel with who or what it is.
import { playSfx } from '../audio/index.js';
import { figure, mini, portrait } from '../ui/figure.js';
import { dim, itemIcon, rect } from '../ui/paint.js';
import { membersOf, squadPanel, unitTip } from '../ui/parts.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { blockHeight } from '../ui/text.js';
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

export const PER_MUSTER = 5;
/** Many at once: a line for each squad, or for somebody who comes alone. @param {{squadId?: string, unitId?: string}[]} come */
export function musterScene(app, come) {
  const { ask, session } = app;
  const rowH = 46;
  return notice(app, {
    name: 'joined',
    sound: SFX.recruit,
    build(ui, goOn) {
      const { units, squads } = session.game;
      const there = come.map(({ squadId, unitId }) => ({ squad: squads[squadId], lead: units[squads[squadId]?.leaderId ?? unitId] })).filter(({ lead }) => lead);
      const h = 62 + there.length * rowH;
      const y = Math.round(180 - h / 2);
      const box = ui.window(110, y, 420, h, { title: 'They join you' });
      there.forEach(({ squad, lead }, i) => {
        const top = box.y + 2 + i * rowH;
        ui.paint((ctx) => {
          rect(ctx, box.x, top, box.w, rowH - 2, C.shade);
          portrait(ctx, ask.look(lead), box.x + 1, top + 1, { size: 42 });
        });
        ui.text(squad?.name ?? lead.name, box.x + 50, top + 4, { color: C.gold, w: 176 });
        ui.text(squad ? `${lead.name}, level ${lead.level}` : 'Waits in the reserve', box.x + 50, top + 18, { w: 176 });
        ui.text(squad ? MOVES[ask.squad(squad.id).move][0] : `${ask.formOf(lead).name}, level ${lead.level}`, box.x + 50, top + 32, { font: 'small', color: C.dim, w: 176 });
        (squad ? membersOf(app, squad.id) : [{ id: lead.id, look: ask.look(lead) }]).forEach(({ id, look }, k) => {
          const left = box.x + 232 + k * 33;
          ui.paint((ctx) => mini(ctx, look, left + 16, top + rowH - 5, { width: 32, height: 36 }));
          ui.tip(`muster:${id}`, left, top + 2, 32, rowH - 6, () => unitTip(app, ask.unit(id)));
        });
      });
      ui.text('They wait at your camp and can be sent out from your base.', box.x + 2, y + h - 25, { font: 'small', color: C.dim, w: 270 });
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
      const words = ({ itemId }) => (content.items[itemId].type === 'equipment' ? `${content.items[itemId].text} ${gives(content.items[itemId])}.` : content.items[itemId].text);
      const heights = things.map((thing) => Math.max(48, 19 + blockHeight(words(thing), 'body', 268)));
      const h = 58 + heights.reduce((sum, one) => sum + one, 0);
      const y = Math.round(170 - h / 2);
      const box = ui.window(150, y, 340, h, { title: 'You are given' });
      things.forEach((thing, i) => {
        const { itemId, count } = thing;
        const item = content.items[itemId];
        const top = box.y + 3 + heights.slice(0, i).reduce((sum, one) => sum + one, 0);
        ui.paint((ctx) => {
          rect(ctx, box.x + 2, top, 42, 42, C.shade);
          itemIcon(ctx, item, box.x + 7, top + 5, 32);
        });
        ui.text(count > 1 ? `${item.name}, ${count} of them` : item.name, box.x + 52, top, { color: C.gold, w: 260 });
        ui.block(words(thing), box.x + 52, top + 15, 268, { color: C.dim });
      });
      goOn(box.x + box.w - 110, y + h - 29);
    },
  });
}
