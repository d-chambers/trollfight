// A place the player holds is being taken: the warning, the countdown, and who could still get there.
import { act } from './army.js';
import { outline, rect, windowFrame } from '../ui/paint.js';
import { drawPortrait } from '../ui/parts.js';
import { SFX } from '../ui/sound.js';
import { blockHeight } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { hhmm, lasting, plural, why } from '../ui/words.js';

/** How long is left, and the time of day it means. */
function countdown(app, hours) {
  const minutes = Math.max(1, Math.ceil(hours * 60));
  const { hour, minute } = app.ask.clock();
  const at = Math.floor(hour * 60 + minute + minutes) % (24 * 60);
  return { left: lasting(minutes), at: hhmm({ hour: Math.floor(at / 60), minute: at % 60 }) };
}

/** The last answer. Finding the ways there is slow, and the warning is drawn many times while the clock is stopped. */
let known = { changes: -1, siteId: '', squads: [] };

/** The player's squads by how soon they could be at the gate. */
function helpers(app, site, hours) {
  const { changes } = app.session;
  if (known.changes !== changes || known.siteId !== site.id) known = { changes, siteId: site.id, squads: findHelpers(app, site, hours) };
  return known.squads;
}
function findHelpers(app, site, hours) {
  const { ask, session } = app;
  const to = { x: site.x + 0.5, y: site.y + 0.5 };
  return Object.values(session.game.map.deployed).filter((squad) => squad.side === 'player').map((squad) => {
    const result = session.check({ type: 'move', squadId: squad.id, to });
    const refused = why(result);
    const away = result.ok ? result.hours : Infinity;
    const goal = squad.path.at(-1);
    return { id: squad.id, name: ask.squadData(squad.id).name, refused, away, inTime: away < hours, coming: Boolean(goal) && Math.hypot(goal.x - to.x, goal.y - to.y) < 0.6, to };
  }).sort((a, b) => a.away - b.away);
}

/** Lines across the top of the map for as long as a siege lasts. Returns false when there is none. */
export function siegeBanner(ui, app, { show }) {
  const sieges = app.ask.sieges();
  sieges.forEach(({ siteId, hours }, i) => {
    const { left, at } = countdown(app, hours);
    const y = 28 + i * 20;
    const lit = Math.floor(ui.time * 2) % 2 === 0;
    ui.hot({
      id: `siege:${siteId}`, x: 4, y, w: 300, h: 18, label: `${app.ask.siteDef(siteId).name} under attack`, sfx: null, onClick: () => show(siteId),
      tip: 'Beat the squad at the gate, or get one of yours inside. Click to go there.',
      draw(ctx, { hover }) {
        rect(ctx, 4, y, 300, 18, lit || hover ? '#7c1f26' : '#4a151b');
        outline(ctx, 4, y, 300, 18, C.bad);
      },
    });
    ui.icon('warning', 7, y + 1, { size: 16 });
    ui.text(`${app.ask.siteDef(siteId).name} falls in ${left}, at ${at}`, 26, y + 3, { w: 274 });
  });
  return sieges.length > 0;
}

/** The warning itself. The clock is stopped while it shows. */
export function siegeNotice(ui, app, { siteId, squadId, losesMap = true, onShow, onDeploy, onDone, onStray, space, roomFor }) {
  const { ask, session } = app;
  const site = ask.siteDef(siteId);
  const hours = ask.sieges().find((entry) => entry.siteId === siteId)?.hours ?? 0;
  const { left, at } = countdown(app, hours);
  const all = helpers(app, site, hours);
  const news = `${ask.squadData(squadId)?.name ?? 'The Parade'} is at the gate of ${site.name}. It falls in ${left}, at ${at}${losesMap ? ', and the map is lost with it' : ''}. Beat them, or get a squad there first.`;
  const { text } = app.content.story;
  const mapId = session.game.map.id;
  // The last base the player has, not a hall taken from the enemy.
  const isHome = site.type === 'base' && losesMap;
  const plea = isHome && text[`siege_${mapId}`];
  const speaker = text[`siege_${mapId}_speaker`];
  const w = 340;
  const said = plea ? Math.max(38, blockHeight(plea, 'body', w - 72)) + 8 : 0;
  const tall = blockHeight(news, 'body', w - 24);
  const fixed = 84 + said + tall;
  // The nearest squads that fit. The others are counted, and can be sent from the map.
  const fits = Math.max(1, Math.floor((space - fixed) / 20));
  const rows = all.slice(0, all.length > fits ? Math.max(1, Math.floor((space - fixed - 11) / 20)) : fits);
  const more = all.length - rows.length;
  const h = fixed + rows.length * 20 + (more ? 11 : 0);
  const { x, y } = roomFor(w, h);
  ui.hot({
    id: 'noticePanel', x, y, w, h, label: '', focusable: false, sfx: SFX.deny, onClick: onStray,
    draw(ctx) {
      windowFrame(ctx, x, y, w, h);
      rect(ctx, x + 3, y + 3, w - 6, 20, '#7c1f26');
    },
  });
  ui.icon('warning', x + 8, y + 5, { size: 16 });
  ui.text(isHome ? 'Your base is under attack' : `${site.name} is under attack`, x + 30, y + 7, { w: w - 40 });
  if (plea) {
    ui.paint((ctx) => drawPortrait(ctx, speaker, x + 12, y + 28, 38));
    ui.block(plea, x + 58, y + 30, w - 72, { color: C.gold });
  }
  ui.block(news, x + 12, y + 28 + said, w - 24);
  let top = y + 36 + said + tall;
  ui.text(rows.length ? 'Who can get there' : 'None of your squads are out.', x + 12, top, { font: 'small', color: C.faint, w: w - 24 });
  top += 11;
  for (const { id, name, refused, away, coming, inTime, to } of rows) {
    const line = top;
    ui.text(name, x + 12, line + 3, { w: 136 });
    const word = refused ? 'cannot come' : `${away < 1 ? 'under 1 hour' : plural(Math.round(away), 'hour')}, ${inTime ? 'in time' : 'too late'}`;
    ui.text(word, x + 152, line + 5, { font: 'small', color: inTime ? C.good : C.bad, w: 84 });
    ui.button({
      id: `rescue:${id}`, x: x + w - 100, y: line, w: 90, h: 17, label: coming ? 'On the way' : inTime || refused ? 'Send' : 'Send anyway', tip: inTime ? undefined : 'They will not be there before the enemy.', active: coming, sfx: SFX.order,
      disabled: refused || (coming && 'They are already going there.'), onClick: () => act(app, { type: 'move', squadId: id, to }),
    });
    top += 20;
  }
  if (more) ui.text(`and ${more} more, no nearer than these`, x + 12, top + 1, { font: 'small', color: C.faint, w: w - 24 });
  const waiting = Object.values(session.game.squads).filter((squad) => !ask.deployed(squad.id));
  const ready = waiting.some((squad) => session.check({ type: 'deploy', squadId: squad.id, siteId }).ok);
  const bottom = y + h - 26;
  ui.button({ id: 'defend', x: x + 10, y: bottom, w: 112, h: 19, label: 'Deploy here', style: 'primary', disabled: ready ? false : waiting.length ? why(session.check({ type: 'deploy', squadId: waiting[0].id, siteId })) : 'Every squad is already out.', tip: 'Send a squad out of the base. It meets them at the gate.', onClick: onDeploy });
  ui.button({ id: 'goToBase', x: x + 126, y: bottom, w: 104, h: 19, label: 'Show me', key: 'KeyG', onClick: onShow });
  ui.button({ id: 'continue', x: x + w - 106, y: bottom, w: 96, h: 19, label: 'Carry on', key: ['Enter', 'NumpadEnter'], onClick: onDone });
}
