// After a battle: who did more, what everybody has left and has learnt, and why hearts moved.
import { playMusic, playSfx } from '../audio/index.js';
import { figure, lookId, mini } from '../ui/figure.js';
import { bar, dim, icon, rect } from '../ui/paint.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { drawLine } from '../ui/text.js';
import { C, hpColor, SIDE } from '../ui/theme.js';
import { explain, resultText, signed, STATS } from '../ui/words.js';

/** @param {any} fight see src/scenes/battle.js @param {() => void} onDone the battle below may close */
export function resultScene(app, fight, onDone) {
  const { ask, content, session } = app;
  const { input, ended: { result, exp }, extras } = fight;
  const won = result.winner === 'left';
  const title = { left: 'Your side has won', right: 'Your side was beaten', draw: 'Nobody has won' }[result.winner];
  let clock = 0;
  const done = () => {
    onDone();
    app.scenes.pop();
  };
  const of = (id, type) => extras.filter((event) => event.type === type && event.unitId === id);
  const rows = input.left.units.map((unit) => {
    const now = session.game.units[unit.id];
    const changes = extras.filter(({ type, change }) => type === 'change' && change.unitId === unit.id).map(({ change }) => change);
    return {
      unit, now, dead: result.dead.includes(unit.id), hp: now?.hp ?? result.hp[unit.id] ?? 0, // a new level has added some
      exp: exp?.[unit.id] ?? 0, levels: of(unit.id, 'levelUp'), changed: of(unit.id, 'classChanged')[0], changes,
    };
  });
  const spoils = extras.filter(({ type }) => type === 'spoils');

  return createScene(app, {
    name: 'result',
    toasts: false,
    enter() {
      playMusic(won ? 'victory' : 'defeat');
      if (rows.some(({ levels }) => levels.length)) playSfx(SFX.levelUp);
    },
    exit: () => playMusic(ask.mapDef()?.music ?? 'camp'),
    under: (ctx) => dim(ctx, 0.45),
    update(dt) { clock += dt; },
    late(event) {
      if (event.type === 'keydown' && ['Space', 'Enter'].includes(event.code) && !event.repeat) done();
    },
    back: done,
    view: () => ({ winner: result.winner, reason: result.reason }),
    build(ui) {
      const rowH = 39;
      // Without a new level or a change of heart there is nothing to put at the right, and the window is narrower.
      const w = rows.some(({ levels, changed, changes }) => levels.length || changed || changes.length) || spoils.length ? 408 : 300;
      const span = w - 188; // of the bar
      const h = 108 + rows.length * rowH + (spoils.length ? 18 : 0);
      const y = Math.max(4, Math.round(180 - h / 2));
      const box = ui.window(320 - w / 2, y, w, h, { title, side: won ? 'player' : result.winner === 'draw' ? 'neutral' : 'enemy' });
      // Damage, ours against theirs.
      const { left, right } = result.damage;
      const mine = left + right ? left / (left + right) : 0.5;
      ui.paint((ctx) => {
        const top = box.y + 5;
        drawLine(ctx, `We did ${left}`, box.x + 2, top, { color: '#ffffff' });
        drawLine(ctx, `They did ${right}`, box.x + box.w - 2, top, { align: 'right', color: '#ffffff' });
        rect(ctx, box.x + 80, top + 3, span + 2, 8, C.ink);
        rect(ctx, box.x + 81, top + 4, span * mine, 6, SIDE.player.color);
        rect(ctx, box.x + 81 + span * mine, top + 4, span * (1 - mine), 6, SIDE[input.right.side].color);
        rect(ctx, box.x + 80.5 + span / 2, top + 1, 1, 12, '#ffffff');
      });
      ui.text(resultText(result), box.x, box.y + 21, { w: box.w, align: 'center', color: C.gold });
      rows.forEach((row, i) => oneRow(ui, row, box.x, box.y + 38 + i * rowH, box.w, rowH - 1));
      let low = box.y + 40 + rows.length * rowH;
      if (spoils.length) {
        ui.paint((ctx) => spoils.forEach(({ itemId }, i) => icon(ctx, itemId, box.x + 76 + i * 130, low - 1, 16)));
        ui.text('Left behind', box.x + 2, low, { color: C.label });
        spoils.forEach(({ itemId }, i) => ui.text(content.items[itemId].name, box.x + 96 + i * 130, low, { w: 108 }));
        low += 18;
      }
      ui.button({ id: 'continue', x: box.x + box.w - 122, y: y + h - 28, w: 122, h: 20, label: 'Go on', style: 'primary', onClick: done });
      if (w > 300) ui.text('Point at a change to see why.', box.x + 2, y + h - 24, { font: 'small', color: C.faint, w: 158 });
    },
  });

  function oneRow(ui, row, x, y, w, h) {
    const { unit, dead, hp, levels, changed, changes, now } = row;
    const cls = content.classes[unit.class];
    const max = levels.length && now ? now.stats.hp : unit.stats.hp;
    ui.paint((ctx) => {
      rect(ctx, x, y, w, h, dead ? '#3a1c2c' : C.shade);
      if (levels.length && !dead) figure(ctx, lookId(unit), x + 20, y + h - 3, { time: clock, scale: 0.5 });
      else mini(ctx, lookId(unit), x + 20, y + h - 4, { height: 30, dead });
      drawLine(ctx, unit.name, x + 42, y + 3, { color: unit.id === input.left.leaderId ? C.gold : C.text, w: 108 });
      drawLine(ctx, dead ? 'Fallen' : cls.undead ? 'Undead' : `${hp}/${max}`, x + 42, y + 20, { font: 'small', color: dead ? C.bad : C.text });
      if (!cls.undead && !dead) bar(ctx, x + 88, y + 22, 60, 5, hp, max, hpColor(hp, max), { ghost: Math.min(unit.hp, max) });
      if (row.exp) drawLine(ctx, `+${row.exp} exp`, x + 156, y + 4, { font: 'small', color: C.info });
      if (now && !dead) bar(ctx, x + 156, y + 22, w > 300 ? 46 : w - 164, 4, now.exp, 100, C.exp);
    });
    if (levels.length) {
      const total = {};
      for (const { gains } of levels) for (const [key, n] of Object.entries(gains)) total[key] = (total[key] ?? 0) + n;
      ui.text(`Level ${levels.at(-1).level}`, x + 210, y + 3, { color: C.gold });
      ui.text(Object.entries(total).filter(([, n]) => n).map(([key, n]) => `${STATS[key][1]} ${signed(n)}`).join('  '), x + 210, y + 20, { font: 'small', color: C.good, w: 100 });
    } else if (changed) ui.text(`Now a ${content.classes[changed.to].name}`, x + 210, y + 3, { color: C.gold, w: 100 });
    ['ali', 'cha'].forEach((what, i) => {
      const mine = changes.filter((change) => change.what === what);
      const left = x + w - 80 + i * 40;
      if (!mine.length) return;
      const sum = mine.reduce((n, change) => n + change.amount, 0);
      ui.paint((ctx) => {
        icon(ctx, what, left, y + 3, 14);
        drawLine(ctx, signed(sum), left + 16, y + 4, { color: sum > 0 ? C.good : sum < 0 ? C.bad : C.text });
        drawLine(ctx, `now ${mine.at(-1).value}`, left, y + 21, { font: 'small', color: C.dim });
      });
      ui.tip(`why:${unit.id}:${what}`, left - 2, y, 38, h, () => ({
        title: `${unit.name}: ${STATS[what][0].toLowerCase()} ${signed(sum)}`,
        lines: mine.map((change) => {
          const [short, long] = explain(content, session.game, change);
          return { text: `${signed(change.amount)}  ${short}. ${long}` };
        }),
      }));
    });
  }
}
