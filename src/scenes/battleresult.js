// Who won, why, and what it did to everyone.
import { dim, rect } from '../ui/paint.js';
import { drawUnit, fallenMark, hpBar, leaderMark } from '../ui/parts.js';
import { drawLine } from '../ui/text.js';
import { C, hpColor } from '../ui/theme.js';
import { backTo, ROWS, signed } from '../ui/words.js';

/** Whether damage decided it, and only just. */
const isNarrow = ({ winner, reason, damage }) => winner !== 'draw' && !['wiped_out', 'retreat', 'leader_lost'].includes(reason) && Math.abs(damage.left - damage.right) <= (damage.left + damage.right) * 0.08;

/** Whether a result needs explaining: it was close, or more of the losers still stand. */
function looksOdd(input, outcome) {
  const standing = (side) => input[side].units.filter(({ id }) => outcome.hp[id] > 0).length;
  const [won, lost] = outcome.winner === 'left' ? ['left', 'right'] : ['right', 'left'];
  return isNarrow(outcome) || standing(lost) > standing(won);
}

/** One or two sentences on who won and why. */
function explain(app, input, outcome, triumph) {
  const { winner, reason, damage } = outcome;
  const { left: { name: ours }, right: { name: theirs } } = input;
  if (triumph) return `${triumph.name} will not get up again${damage.left > damage.right ? '' : ', and that settles it, whatever the damage says'}.${triumph.won ? ' The Parade here is finished.' : ''}`;
  if (winner === 'draw') return `Neither side did better: ${damage.left} to ${damage.right}. Both fall back a little.`;
  const won = winner === 'left';
  const [best, rest] = won ? [ours, theirs] : [theirs, ours];
  const numbers = won ? `${damage.left} to ${damage.right}` : `${damage.right} to ${damage.left}`;
  if (reason === 'wiped_out') return `${best} left nobody standing.`;
  if (reason === 'retreat') return won ? `${theirs} left the field.` : app.content.story.text.retreat;
  const because = {
    card: `A card ended the fight with ${best} ahead, ${numbers}.`,
    leader_lost: `${rest} lost its leader.`,
  }[reason] ?? (looksOdd(input, outcome) ? `Whoever deals more damage wins, however many still stand: ${numbers}.` : `${numbers}.`);
  return `${because} ${rest} is pushed back.`;
}

const mean = (list) => list.reduce((sum, n) => sum + n, 0) / list.length;
/** The one thing that most likely cost the fight, as the player could have seen it beforehand. */
export function mainReason({ content, ask, session }, input, played, { winner, damage, dead, reason }) {
  if (winner !== 'right' || reason === 'retreat') return '';
  const ours = input.left.units;
  const theirs = input.right.units;
  const found = [];
  const gap = mean(theirs.map((unit) => unit.level)) - mean(ours.map((unit) => unit.level));
  if (gap >= 1.5) found.push([gap * 2, `they are about ${Math.round(gap)} levels above us. Fight weaker squads first, or bring your best.`]);
  const health = mean(ours.map((unit) => unit.hp / unit.stats.hp));
  if (health < 0.75) found.push([(1 - health) * 10, `we went in with ${Math.round(health * 100)}% of our health. Rest ${ask.hasPlace('town') ? 'in a town or temple' : 'at a base'} first.`]);
  if (input.night && theirs.filter((unit) => content.classes[unit.class].tags.includes('undead')).length * 2 >= theirs.length) found.push([4, 'it was night, when the risen hit harder. Meet them by day.']);
  if (dead.includes(input.left.leaderId)) found.push([3.5, 'our leader fell. Try leading from a safer row.']);
  if (theirs.length > ours.length) found.push([(theirs.length - ours.length) * 2, `there were ${theirs.length} of them and ${ours.length} of us. Fill the free slots.`]);
  for (const unit of ours) {
    const best = Math.max(...unit.rows.map((row) => row.count));
    const { count } = unit.rows[unit.row];
    if (count < best) found.push([2.5, `${unit.name} stood in the ${ROWS[unit.row].toLowerCase()} row and got ${count} of ${best} turns. Try the ${ROWS[unit.rows.findIndex((row) => row.count === best)].toLowerCase()} row.`]);
  }
  if (input.attacker === 'left' && input.defence >= 15) found.push([input.defence / 10, `the ground gave them ${input.defence}% less damage. Lure them into the open.`]);
  if (isNarrow({ winner, reason, damage })) found.push([5, played ? 'almost nothing. Another choice of whom to attack could have turned it.' : session.game.cards.length && !ask.tooManyCards() ? 'almost nothing. A card, or another choice of whom to attack, could have turned it.' : 'almost nothing. Another choice of whom to attack, or a card if you had one, could have turned it.']);
  const [weight, told] = found.sort((a, b) => b[0] - a[0])[0] ?? [0, ''];
  // A detail does not explain a rout, and a loss with no reason teaches nothing.
  const rout = damage.right >= damage.left * 2;
  if (told && (weight >= 4 || !rout)) return `Main reason: ${told}`;
  const remedy = health < 0.9 ? 'Rest first, and let another squad wear them down.'
    : !played && session.game.cards.length && !ask.tooManyCards() ? 'Play a card, or let another squad wear them down first.'
      : 'Let another squad wear them down first, or come back a level or two higher.';
  return `Main reason: they were ${rout ? 'simply too strong for us here' : 'a little stronger'}. ${remedy}`;
}

/** A commander who falls is beaten, whoever dealt more: a lost battle is the moment to say so. */
export function marshalHint({ ask }, input, { winner }) {
  const boss = winner !== 'left' && ask.mapDef()?.enemies.some((entry) => entry.id === input.right.squadId && entry.boss);
  if (!boss || ask.squadData(input.left.squadId)?.tactic === 'leader') return '';
  const { name } = input.right.units.find((unit) => unit.id === input.right.leaderId) ?? input.right;
  return `If ${name} falls, that settles it, whatever the damage says. Try the Leader tactic.`;
}

const times = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
/** What the simulation says of those who did nothing: briefly, and in full. */
const IDLE = {
  fell: () => ['fell first', 'they fell before their turn came'],
  missed: (n) => [`missed ${n}x`, `they struck ${times(n)} and missed ${times(n)}`],
  asleep: (n) => ['asleep', `they slept through ${n === 1 ? 'a turn' : `${n} turns`}`],
  stunned: (n) => ['stunned', `they were stunned for ${n === 1 ? 'a turn' : `${n} turns`}`],
  charmed: (n) => ['charmed', `they were charmed for ${n === 1 ? 'a turn' : `${n} turns`}`],
  immune: () => ['no effect', 'nobody they hit can be hurt that way'],
  cut_short: () => ['no turn', 'the battle ended before their turn came'],
};

const NEAR = 4; // tiles within which another enemy makes a pause worth offering

/** What the squad may do next when more enemies are close: stay, or go back to the nearest place we hold. */
function nextSteps({ ask, session }, input) {
  const { map } = session.game;
  const own = map?.deployed[input.left.squadId];
  if (!own || session.activity() !== 'march' || own.state === 'pushed' || own.routed) return null;
  const gap = (other) => Math.hypot(other.x - own.x, other.y - own.y);
  const foe = Object.values(map.deployed).filter((squad) => squad.side !== 'player' && squad.id !== input.right.squadId && gap(squad) <= NEAR).sort((a, b) => gap(a) - gap(b))[0];
  if (!foe) return null;
  const hold = { type: 'stop', squadId: own.id };
  return { foe: ask.squadData(foe.id).name, hold: session.check(hold).ok ? hold : null, back: ask.refuge(own.id), home: ask.isHome(own.id) };
}
/** Looked up once for each result, since it is drawn over and over. */
const steps = new WeakMap();

/** What the screen says at the top, and what our damage is made of. */
export function readResult(app, { input, result, tally, cards, triumph }) {
  const { content } = app;
  const { winner, damage } = result.result;
  const narrow = isNarrow(result.result);
  const heading = triumph ? `${triumph.name} is beaten!` : { left: narrow ? 'Narrow victory' : 'Victory', right: narrow ? 'Narrowly driven back' : 'Driven back', draw: 'Nobody gives way' }[winner];
  const add = (what) => input.left.units.reduce((total, unit) => total + (tally[unit.id]?.[what] ?? 0), 0);
  const units = add('dealt');
  const healing = Math.round(add('healed') * content.rules.battle.healScore);
  // A card adds its damage, and its healing as the score counts it.
  const byCard = cards ? cards.dealt + cards.healed.reduce((total, amount) => total + Math.round(amount * content.rules.battle.healScore), 0) : 0;
  return { heading, said: explain(app, input, result.result, triumph), sum: { units, healing, byCard, other: damage.left - units - healing - byCard } };
}

export function battleResult(ui, app, { input, result, tally, cards, before, triumph, onDone }) {
  const { ask, content, session } = app;
  const { result: outcome, exp, gold, items } = result;
  const left = (id) => outcome.hp[id] ?? 0;
  ui.paint((ctx) => dim(ctx, 0.6));
  ui.window(50, 12, 540, 336);
  const { winner, damage } = outcome;
  const { heading, said, sum } = readResult(app, { input, result, tally, cards, triumph });
  ui.text(heading, 50, 20, { font: 'title', color: triumph ? C.gold : { left: C.gold, right: C.bad, draw: C.info }[winner], w: 540, align: 'center' });
  ui.block(said, 80, 46, 480, { align: 'center', lines: 2 });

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
  head('Alignment', at.lean, 56, 'How it changed. Killing the weak darkens a troll, laying the dead to rest brightens one.');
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
    // Why somebody has nothing to show for the battle.
    const idle = outcome.idle?.[unit.id];
    const [brief, full] = (idle && !did.dealt && !did.healed && IDLE[idle.reason]?.(idle.times)) || [];
    if (brief) {
      ui.text(brief, at.dealt, top + 16, { font: 'small', color: C.dim, w: 62 });
      ui.tip(`idle:${unit.id}`, at.dealt, top, 62, 26, `${unit.name} did nothing, because ${full}.`);
    }
    ui.text(exp[unit.id] ? `+${exp[unit.id]}` : '-', at.exp, top + 2, { w: 50, color: exp[unit.id] ? C.text : C.faint });
    if (real?.level > was.level) ui.text(`Level ${real.level}!`, at.exp, top + 16, { font: 'small', color: C.gold, w: 60 });
    const lean = real && was.alignment !== undefined ? Math.round((real.alignment - was.alignment) * 10) / 10 : 0;
    ui.text(lean ? signed(lean) : '-', at.lean, top + 2, { w: 50, color: lean > 0 ? C.good : lean < 0 ? C.bad : C.faint });
    if (lean) ui.text(lean > 0 ? 'kinder' : 'grimmer', at.lean, top + 16, { font: 'small', color: C.dim, w: 58 });
    ui.text(hp <= 0 ? 'Fallen' : did.felled ? `Felled ${did.felled}` : '', at.notes, top + 9, { font: 'small', color: hp <= 0 ? C.bad : C.info, w: 76 });
    y += 28;
  }
  // Everything that made up our total, so that the column adds up.
  const { byCard, healing, other } = sum;
  const harm = Math.abs(other) > 2;
  const parts = [healing && (harm ? `healing ${healing}` : `healing counts for ${healing}`), harm && `poison and own blows ${other}`].filter(Boolean).join(', ');
  ui.text(cards ? `Card: ${content.cards[cards.id].name}` : 'Together', at.name, y, { font: 'small', color: C.dim, w: 200 });
  ui.text(cards ? String(byCard) : String(damage.left), at.dealt, y, { font: 'small', w: 54, color: cards ? C.text : C.gold });
  ui.text(cards ? `Together ${damage.left}${parts ? `: ${parts}` : ''}` : parts, at.exp - 24, y, { font: 'small', color: cards ? C.gold : C.dim, w: 232 });

  y = 241;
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
  // A squad that won may still break up, when it lost its leader.
  const headless = left(input.right.leaderId) <= 0;
  const leaves = { broke: headless ? 'Their leader fell, so they give up and leave the map for good.' : 'They have been beaten too often, and leave the map for good.', wiped_out: 'That squad is gone for good.', commander_fell: 'Their commander is beaten for good.' }[result.gone.right];
  if (leaves && !triumph) y += ui.block(leaves, x, y, 236, { font: 'small', color: C.good, align: 'right' }) + 2;
  if (up && !leaves) y += ui.block('The risen stand up again after a battle while any of their squad still stands. Those felled by fire or light stay down.', x, y, 236, { font: 'small', color: C.magic, align: 'right' }) + 2;
  if (prizes.length) ui.text(`Found: ${prizes.join(', ')}`, x, y, { w: 236, align: 'right', color: C.gold });
  const heir = session.game.units[ask.squadData(input.left.squadId)?.leaderId];
  const change = !result.gone.left && heir && heir.id !== input.left.leaderId && heir.hp > 0 ? `${heir.name} leads ${input.left.name} now, and the squad can still take orders.` : '';
  const lesson = triumph ? change : marshalHint(app, input, outcome) || change || mainReason(app, input, Boolean(cards), outcome);
  if (lesson) ui.text(lesson, 62, 301, { font: 'small', color: C.gold, w: 516, align: 'center' });
  if (!steps.has(result)) steps.set(result, nextSteps(app, input));
  const next = steps.get(result);
  const go = { id: 'continue', label: 'Carry on', style: 'primary', key: ['Enter', 'Space'], onClick: () => onDone() };
  if (!next) return void ui.button({ ...go, x: 230, y: 317, w: 180, h: 22 });
  const tip = `${next.foe} is close.`;
  const from = next.home ? 187 : 62; // at home there is nowhere to fall back to
  ui.button({ ...go, x: from, y: 317, w: 130, h: 22, tip: `${tip} The squad goes on with what it was doing.` });
  ui.button({ id: 'hold', x: from + 136, y: 317, w: 130, h: 22, label: 'Hold here', key: 'KeyX', disabled: next.hold ? false : 'They are already standing still.', tip: `${tip} The squad stops and waits for orders.`, onClick: () => onDone(next.hold) });
  if (!next.home) ui.button({ id: 'fallBack', x: 334, y: 317, w: 244, h: 22, label: next.back ? backTo(next.back.site) : 'Fall back', key: 'KeyR', disabled: next.back ? false : 'There is no place of ours they can get to.', tip: `${tip} The squad goes to the nearest place you hold, to rest.`, onClick: () => onDone(next.back.command) });
}
