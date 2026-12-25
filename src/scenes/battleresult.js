// Who won, why, and what it did to everyone.
import { dim, rect } from '../ui/paint.js';
import { drawUnit, fallenMark, hpBar, leaderMark } from '../ui/parts.js';
import { drawLine } from '../ui/text.js';
import { C, hpColor } from '../ui/theme.js';
import { ROWS, signed } from '../ui/words.js';

/** One or two sentences on who won and why. */
function explain(app, input, { winner, reason, damage }) {
  const { left: { name: ours }, right: { name: theirs } } = input;
  if (winner === 'draw') return `Neither side did better: ${damage.left} to ${damage.right}. Both fall back a little.`;
  const won = winner === 'left';
  const [best, rest] = won ? [ours, theirs] : [theirs, ours];
  const numbers = won ? `${damage.left} to ${damage.right}` : `${damage.right} to ${damage.left}`;
  if (reason === 'wiped_out') return `${best} left nobody standing.`;
  if (reason === 'retreat') return won ? `${theirs} left the field.` : app.content.story.text.retreat;
  const because = {
    card: `A card ended the fight with ${best} ahead, ${numbers}.`,
    leader_lost: `${rest} lost its leader.`,
  }[reason] ?? `${best} did more damage, ${numbers}.`;
  return `${because} ${rest} is pushed back.`;
}

const mean = (list) => list.reduce((sum, n) => sum + n, 0) / list.length;
/** The one thing that most likely cost the fight, as the player could have seen it beforehand. */
function mainReason({ content }, input, { winner, damage, dead, reason }) {
  if (winner !== 'right' || reason === 'retreat') return '';
  const ours = input.left.units;
  const theirs = input.right.units;
  const found = [];
  const gap = mean(theirs.map((unit) => unit.level)) - mean(ours.map((unit) => unit.level));
  if (gap >= 1.5) found.push([gap * 2, `they are about ${Math.round(gap)} levels above us. Fight weaker squads first, or bring your best.`]);
  const health = mean(ours.map((unit) => unit.hp / unit.stats.hp));
  if (health < 0.75) found.push([(1 - health) * 10, `we went in with ${Math.round(health * 100)}% of our health. Rest in a town or temple first.`]);
  if (input.night && theirs.filter((unit) => content.classes[unit.class].tags.includes('undead')).length * 2 >= theirs.length) found.push([4, 'it was night, when the risen hit harder. Meet them by day.']);
  if (dead.includes(input.left.leaderId)) found.push([3.5, 'our leader fell, and the rest lost heart. Try leading from a safer row.']);
  if (theirs.length > ours.length) found.push([(theirs.length - ours.length) * 2, `there were ${theirs.length} of them and ${ours.length} of us. Fill the free slots.`]);
  for (const unit of ours) {
    const best = Math.max(...unit.rows.map((row) => row.count));
    const { count } = unit.rows[unit.row];
    if (count < best) found.push([2.5, `${unit.name} stood in the ${ROWS[unit.row].toLowerCase()} row and got ${count} of ${best} turns. Try the ${ROWS[unit.rows.findIndex((row) => row.count === best)].toLowerCase()} row.`]);
  }
  if (input.attacker === 'left' && input.defence >= 15) found.push([input.defence / 10, `the ground gave them ${input.defence}% less damage. Lure them into the open.`]);
  if (damage.right - damage.left <= (damage.right + damage.left) * 0.06) found.push([5, 'almost nothing. A card, or another choice of whom to attack, could have turned it.']);
  const top = found.sort((a, b) => b[0] - a[0])[0];
  return top ? `Main reason: ${top[1]}` : '';
}

export function battleResult(ui, app, { input, result, tally, before, onDone }) {
  const { content, session } = app;
  const { result: outcome, exp, gold, items } = result;
  const left = (id) => outcome.hp[id] ?? 0;
  ui.paint((ctx) => dim(ctx, 0.6));
  ui.window(50, 12, 540, 336);
  ui.text({ left: 'Victory', right: 'Driven back', draw: 'Nobody gives way' }[outcome.winner], 50, 20, { font: 'title', color: { left: C.gold, right: C.bad, draw: C.info }[outcome.winner], w: 540, align: 'center' });
  ui.block(explain(app, input, outcome), 80, 46, 480, { align: 'center', lines: 2 });

  let y = 78;
  const at = { name: 92, health: 222, dealt: 306, exp: 372, lean: 436, notes: 500 };
  const head = (label, x, w, tip) => {
    ui.text(label, x, y, { font: 'small', color: C.faint, w });
    if (tip) ui.tip(`head:${label}`, x, y - 2, w, 12, tip);
  };
  head(input.left.name, 62, 156);
  head('Health', at.health, 70);
  head('Dealt', at.dealt, 50, 'Damage dealt in this battle, and health given back.');
  head('Experience', at.exp, 60, 'A hundred makes a level.');
  head('Leaning', at.lean, 56, 'Change in alignment. Killing the weak darkens a troll, laying the dead to rest brightens one.');
  y += 11;
  for (const unit of input.left.units) {
    const top = y;
    const real = session.game.units[unit.id];
    const was = before[unit.id] ?? {};
    const hp = left(unit.id);
    const did = tally[unit.id] ?? {};
    ui.paint((ctx) => {
      rect(ctx, 60, top, 520, 27, C.shade);
      ctx.save();
      ctx.beginPath();
      ctx.rect(60, top, 30, 27);
      ctx.clip();
      drawUnit(ctx, unit, 76, top + 24, { size: 'map', alpha: hp > 0 ? 1 : 0.5 });
      ctx.restore();
      if (hp <= 0) fallenMark(ctx, 71, top + 9, 9);
      if (unit.id === input.left.leaderId) leaderMark(ctx, 62, top + 2);
    });
    ui.text(unit.name, at.name, top + 2, { w: 126 });
    ui.text(`${content.classes[unit.class].name}${real ? ` Lv ${real.level}` : ''}`, at.name, top + 16, { font: 'small', color: C.dim, w: 126 });
    hpBar(ui, at.health, top + 5, 72, hp, unit.stats.hp, { label: true });
    ui.text(String(did.dealt ?? 0), at.dealt, top + 2, { w: 54 });
    if (did.healed) ui.text(`${did.healed} healed`, at.dealt, top + 16, { font: 'small', color: C.good, w: 62 });
    ui.text(exp[unit.id] ? `+${exp[unit.id]}` : '-', at.exp, top + 2, { w: 50, color: exp[unit.id] ? C.text : C.faint });
    if (real?.level > was.level) ui.text(`Level ${real.level}!`, at.exp, top + 16, { font: 'small', color: C.gold, w: 60 });
    const lean = real && was.alignment !== undefined ? Math.round((real.alignment - was.alignment) * 10) / 10 : 0;
    ui.text(lean ? signed(lean) : '-', at.lean, top + 2, { w: 50, color: lean > 0 ? C.good : lean < 0 ? C.bad : C.faint });
    if (lean) ui.text(lean > 0 ? 'kinder' : 'grimmer', at.lean, top + 16, { font: 'small', color: C.dim, w: 58 });
    ui.text(hp <= 0 ? 'Fallen' : did.felled ? `Felled ${did.felled}` : '', at.notes, top + 9, { font: 'small', color: hp <= 0 ? C.bad : C.info, w: 76 });
    y += 29;
  }

  y = 238;
  ui.text(input.right.name, 62, y, { font: 'small', color: C.faint, w: 220 });
  y += 11;
  const row = y; // drawing happens after y has moved on
  input.right.units.forEach((unit, i) => {
    const x = 62 + i * 46;
    const hp = left(unit.id);
    ui.paint((ctx) => {
      rect(ctx, x, row, 44, 44, C.shade);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, row, 44, 38);
      ctx.clip();
      drawUnit(ctx, unit, x + 22, row + 34, { size: 'map', facing: 'left', alpha: hp > 0 ? 1 : 0.5 });
      ctx.restore();
      if (hp <= 0) fallenMark(ctx, x + 17, row + 14, 10);
    });
    ui.bar(x + 2, row + 38, 40, 5, hp, unit.stats.hp, hpColor(hp, unit.stats.hp));
    const rose = tally[unit.id]?.rose && hp > 0;
    if (rose) ui.paint((ctx) => {
      rect(ctx, x + 1, row + 1, 42, 10, C.ink);
      drawLine(ctx, 'Got up', x + 22, row + 2, { font: 'small', color: C.magic, align: 'center' });
    });
    ui.tip(`foe:${unit.id}`, x, row, 44, 44, `${unit.name}: ${hp <= 0 ? 'fallen for good' : `${rose ? 'felled, then got up with ' : ''}${hp} of ${unit.stats.hp} health${rose ? '' : ' left'}`}`);
  });
  const foes = input.right.units;
  const gone = foes.filter((unit) => left(unit.id) <= 0).length;
  const up = foes.filter((unit) => tally[unit.id]?.rose && left(unit.id) > 0).length;
  const prizes = [gold && `${gold} gold`, ...items.map((id) => content.items[id].name)].filter(Boolean);
  const x = 344;
  y += 2;
  y += ui.text(up ? `Felled ${gone + up} of ${foes.length}, but ${up} got up` : `Felled ${gone} of ${foes.length}`, x, y, { w: 236, align: 'right', color: C.info }) + 2;
  if (up) y += ui.block('The risen stand up again after a battle while any of their squad still stands. Those felled by fire or light stay down.', x, y, 236, { font: 'small', color: C.magic, align: 'right' }) + 2;
  if (prizes.length) ui.text(`Found: ${prizes.join(', ')}`, x, y, { w: 236, align: 'right', color: C.gold });
  const lesson = mainReason(app, input, outcome);
  if (lesson) ui.text(lesson, 62, 301, { font: 'small', color: C.gold, w: 516, align: 'center' });
  ui.button({ id: 'continue', x: 230, y: 317, w: 180, h: 22, label: 'Carry on', style: 'primary', key: ['Enter', 'Space'], onClick: onDone });
}
