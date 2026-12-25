// Small things for whoever pokes about. They only draw and talk: nothing here gives a command, touches the game's state or
// its random numbers, or is saved. How to find each one is in docs/SECRETS.md.
import { outline, rect } from '../ui/paint.js';
import { drawBlock, drawLine, lineHeight, textWidth, wrap } from '../ui/text.js';
import { C } from '../ui/theme.js';

const STAYS = 5; // seconds
/** The last words shown, for tests. */
export const heard = { text: '' };
const pressed = (event) => event.type === 'down' && event.button === 0;
const within = ({ x, y }, box) => x >= box.x && y >= box.y && x < box.x + box.w && y < box.y + box.h;

/** Something said, which goes away by itself. */
function createNote() {
  let text = null;
  let until = 0;
  return {
    say(next, time) {
      text = next;
      until = time + STAYS;
    },
    hush() {
      text = null;
    },
    at: (time) => (time < until ? text : null),
  };
}

/** Words on a dark strip, `x` being the middle. */
function strip(ctx, text, x, y, w) {
  heard.text = text;
  const rows = wrap(text, 'small', w - 12);
  const wide = Math.max(...rows.map((row) => textWidth(row, 'small'))) + 12;
  const left = Math.round(x - wide / 2);
  const h = rows.length * lineHeight('small') + 7;
  rect(ctx, left, y, wide, h, 'rgba(13,10,20,0.92)');
  outline(ctx, left, y, wide, h, C.edge);
  rows.forEach((row, i) => drawLine(ctx, row, x, y + 4 + i * lineHeight('small'), { font: 'small', color: C.text, align: 'center' }));
}

const picture = (ctx, rows, colors, x, y) => rows.forEach((row, j) => [...row].forEach((char, i) => colors[char] && rect(ctx, x + i, y + j, 1, 1, colors[char])));

// ---------------------------------------------------------------- the title

const KNOCKS = {
  3: 'A voice under the bridge: That is three knocks. The toll is two pennies a knock. You owe six.',
  4: 'A voice under the bridge: Eight. The bridge is not at fault.',
  5: 'A voice under the bridge: Ten. I am writing this down. A thing written down has been treated fairly.',
  7: 'A voice under the bridge: Fourteen. I have known invaders who paid more promptly.',
};
export const RECEIPT_AT = 10;
/** What is said to this many clicks on nothing in particular, or null for no new remark. */
export const knock = (count) => KNOCKS[count] ?? null;

/** Murrow keeps the longest nights of the year. */
export const isLongNight = (date) => date.getMonth() === 11 && date.getDate() >= 20;
export const LANTERN = [
  'A lantern cut from a turnip. On the longest nights every bridge in Murrow hangs one out, for whoever is late.',
  'There is a bowl under it, still warm. It is onion. It is always onion.',
  'Nobody says who it is for, and nobody puts it out. That is the whole of the custom.',
];
/** The middle of each pier, where the lanterns hang. */
export const LANTERNS = [115, 275, 435, 595].map((x) => ({ x: x - 8, y: 232, w: 16, h: 24 }));

function drawLantern(ctx, { x, y }, time) {
  const glow = ctx.createRadialGradient(x + 8, y + 14, 1, x + 8, y + 14, 26);
  glow.addColorStop(0, `rgba(253,200,80,${0.42 + 0.06 * Math.sin(time * 3 + x)})`);
  glow.addColorStop(1, 'rgba(245,138,42,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = glow;
  ctx.fillRect(x - 18, y - 12, 52, 52);
  ctx.restore();
  picture(ctx, [
    '.....k.....', '.....k.....', '..g..k..g..', '...ggkgg...', '..kkkkkkk..', '.kpppppppk.', 'kppyypyyppk', 'kppyypyyppk', 'kpppppppppk', 'kwyyyyyyywk', '.kwyywyywk.', '..kwwwwwk..', '...kkwkk...', '.....k.....',
  ], { k: C.ink, g: '#6f8f3f', p: '#a8577f', w: '#e6d8bf', y: '#ffd860' }, x + 3, y + 4);
  picture(ctx, ['kwwwwwwwk', '.kbbbbbk.', '..kkkkk..'], { k: C.ink, w: '#e6b45a', b: '#b5763f' }, x + 4, y + 47); // on the ledge of the pier
}

function drawReceipt(ctx) {
  heard.text = 'receipt';
  const [x, y, w] = [245, 116, 150];
  rect(ctx, x + 2, y + 2, w, 56, 'rgba(0,0,0,0.5)');
  rect(ctx, x, y, w, 56, '#dccfa8');
  for (let i = 0; i < w; i += 6) rect(ctx, x + i, y + 55, 3, 2, '#dccfa8');
  const ink = { font: 'small', color: '#2b2222' };
  drawLine(ctx, 'RECEIPT', x + w / 2, y + 5, { ...ink, align: 'center' });
  rect(ctx, x + 6, y + 15, w - 12, 1, '#887862');
  drawLine(ctx, `Knocking, ${RECEIPT_AT} at two pennies`, x + 7, y + 19, ink);
  drawLine(ctx, 'Paid: nothing. Owed: twenty', x + 7, y + 30, ink);
  drawLine(ctx, 'H. Causey, Bridge officer', x + 7, y + 42, ink);
}

/** Clicks on the title that no button wanted. */
export function titleSecrets(today = new Date()) {
  const lit = isLongNight(today);
  const note = createNote();
  let knocks = 0;
  let looks = 0;
  return {
    late(event, ui) {
      if (!pressed(event)) return;
      if (lit && LANTERNS.some((box) => within(event, box))) return note.say(LANTERN[looks++ % LANTERN.length], ui.time);
      knocks++;
      const text = knocks >= RECEIPT_AT ? 'receipt' : knock(knocks);
      if (text) note.say(text, ui.time);
    },
    draw(ctx, time) {
      if (lit) for (const spot of LANTERNS) drawLantern(ctx, spot, time);
      const text = note.at(time);
      if (text === 'receipt') drawReceipt(ctx);
      else if (text) strip(ctx, text, 320, 118, 330);
    },
  };
}

// ---------------------------------------------------------------- names

const NAMES = {
  dunnock: "That one's hers. She's only just put it down.",
  osk: "There's a song about one of those. Nine verses. I know about six.",
  'white king': "I'll write that very small, if it's all the same to you. In pencil.",
  hodd: 'We have one. He will want it in writing which of you is which.',
  grumma: "There's only one of those, I think. I wouldn't tell her otherwise.",
  nettle: "You can have it if you can win it off her. You can't, probably.",
  pell: "That's mine. I could let you have it for, say, nine pennies.",
  dob: "There's a Dob. He's got the pot. You could be the other Dob.",
  turnip: "That's a good name. It's on one of my cards. Well, on the label.",
  troll: "Yes. Most of us are. It'll make the post difficult.",
  nobody: "That's awkward. Nobody's name is already on half my bills.",
};
/** What Pell has to say about a name, or null. */
export const nameRemark = (name) => {
  const plain = name.trim().toLowerCase().replace(/\s+/g, ' ').replace(/^the /, '');
  return Object.hasOwn(NAMES, plain) ? NAMES[plain] : null;
};
/** Under the window where the name is typed. */
export function drawNameRemark(ctx, name) {
  const text = nameRemark(name);
  if (text) strip(ctx, `Pell: ${text}`, 320, 183, 262);
}

// ---------------------------------------------------------------- the card that is not in the deck

export const CARD_BOX = { x: 512, y: 62, w: 104, h: 186 };
export const CARD_CLICKS = 5;
export const CARD_WORDS = ["That one isn't in the deck. It's a door handle. I had a gap.", "It's still a door handle. It means a door, probably."];

function drawHandle(ctx) {
  const { x, y, w, h } = CARD_BOX;
  rect(ctx, x + 3, y + 3, w, h, 'rgba(0,0,0,0.5)');
  rect(ctx, x, y, w, h, C.ink);
  rect(ctx, x + 1, y + 1, w - 2, h - 2, '#dccfa8');
  outline(ctx, x + 3, y + 3, w - 6, h - 6, '#887862');
  // A turnip label, stuck on not quite straight.
  rect(ctx, x + 14, y + 22, 76, 112, '#c9a55c');
  rect(ctx, x + 16, y + 24, 72, 108, '#e8d9a6');
  drawBlock(ctx, 'BEST TURNIPS', x + 16, y + 29, 72, { font: 'small', color: '#8a4a6a', align: 'center' });
  // The handle on its plate.
  rect(ctx, x + 42, y + 52, 20, 62, C.ink);
  rect(ctx, x + 43, y + 53, 18, 60, '#8c6a34');
  rect(ctx, x + 43, y + 53, 3, 60, '#c79a4c');
  for (const top of [57, 107]) rect(ctx, x + 51, y + top, 2, 2, C.ink);
  rect(ctx, x + 47, y + 71, 38, 10, C.ink);
  rect(ctx, x + 48, y + 72, 36, 8, '#d6a94f');
  rect(ctx, x + 48, y + 72, 36, 2, '#f6dc8c');
  rect(ctx, x + 50, y + 94, 4, 4, C.ink);
  rect(ctx, x + 51, y + 97, 2, 7, C.ink);
  rect(ctx, x + 4, y + h - 20, w - 8, 1, '#887862');
  drawBlock(ctx, 'The Door Handle', x + 5, y + h - 15, w - 10, { font: 'small', color: '#2b2222', align: 'center', lines: 1 });
}

/** Clicking on one card of the reading, again and again. It is only shown: no rule knows about it. */
export function spareCard() {
  const note = createNote();
  let on = null;
  let clicks = 0;
  let shown = 0;
  return {
    /** @param {number|null} step  the question on the table, or null when there is none */
    early(event, ui, step) {
      if (step !== on) {
        on = step;
        clicks = 0;
        note.hush();
      }
      if (step === null || !pressed(event) || !within(event, CARD_BOX) || note.at(ui.time) || ++clicks < CARD_CLICKS) return;
      clicks = 0;
      note.say(CARD_WORDS[Math.min(shown++, CARD_WORDS.length - 1)], ui.time);
    },
    /** True when it has drawn its own card in place of the real one. */
    draw(ctx, time) {
      const text = note.at(time);
      if (!text) return false;
      drawHandle(ctx);
      strip(ctx, `Pell: ${text}`, 550, 8, 172);
      return true;
    },
  };
}

// ---------------------------------------------------------------- prodding the company

export const PORTRAIT_BOX = { x: 14, y: 40, w: 72, h: 72 };
export const PRODS = 5;
const REPLIES = {
  leader: ['You prod yourself. It is you.', 'Nobody saw. Hodd may have written it down.'],
  grumma: ["You've not eaten.", 'Mind the apron. That stain is older than you are.', "There's soup. Sit down."],
  hodd: ['That is five. There is no charge for prodding. I shall see to that.', 'There is now a charge for prodding. It is two pennies.', 'You have been given a receipt. Kindly stop earning them.'],
  nettle: ["What? What is it? If it's nothing, say it's nothing.", "Is this an order? It's not, is it? You're just poking me.", 'I can hit a gull at sixty paces. Just telling you. Sixty.'],
  pell: ['Careful, that pocket is mostly spoons.', "That was the door handle, I think. It doesn't open anything. I've checked, more or less.", "I'd say twelve pennies for the coat, and it stays on me."],
  tansy: ['Hand out flat. Flat. There you are.', "Steady, now. You're all right. Stand where I can see you."],
  isk: ['You are within reach of a professional. I mention it as information.', 'Five foot eleven. I was not asked. I noticed.'],
  mump: ['The first prod is free. That was the fifth.', 'I could make you a doll to prod. Forty. Arms are extra.'],
  rush: ["I've put the drumsticks down. You could put the finger down.", "Nettle does that. I didn't like it then, either."],
  ottoline: ['Fingers, one. Misplaced.', 'Patience, one. Nearly out. No further stock expected.'],
  olm: ['Was asleep.', 'Small finger. Large hill.', 'Still here. Sadly.'],
};
/** What a unit does about being clicked this many times, or null while it puts up with it. Someone who has fallen is left alone. */
export function prodded(unit, clicks) {
  if (unit.hp <= 0 || clicks < PRODS) return null;
  const lines = Object.hasOwn(REPLIES, unit.character ?? '') ? REPLIES[unit.character] : [`${unit.name} moves out of reach.`, `${unit.name} is now standing very slightly further away.`];
  return lines[Math.min(clicks - PRODS, lines.length - 1)];
}

/** Clicks on the portrait of the unit sheet. */
export function prodding() {
  const note = createNote();
  let who = null;
  let clicks = 0;
  return {
    early(event, ui, unit) {
      if (!pressed(event)) return;
      const on = within(event, PORTRAIT_BOX);
      if (!on || who !== unit.id) clicks = 0;
      who = unit.id;
      const text = on ? prodded(unit, ++clicks) : null;
      if (text) note.say(text, ui.time);
      else note.hush();
    },
    draw(ctx, time, unit) {
      const text = unit.id === who && note.at(time);
      if (text) strip(ctx, text, 192, 116, 190);
    },
  };
}

// ---------------------------------------------------------------- things to read on the maps

const POST = ['kkkkkkkkkkkkk', 'kbbbbbbbbbbbk', 'kbddbdddbdbbk', 'kbbbbbbbbbbbk', 'kbdddbddbbbbk', 'kkkkkkkkkkkkk', '.....kbk.....', '.....kbk.....', '.....kbk.....', '.....kbk.....', '.....kkk.....'];
const TURNIP = ['...g.g.g..', '....ggg...', '..kkkgkk..', '.kppppppk.', 'kppppppppk', 'kwwwwwkkkk', '.kwwwkyyyk', '..kwwkyyyk', '...kk.kkk.'];
const STONE = ['..kkkkkk..', '.kssssssk.', 'kssssssssk', 'ksdddddssk', 'kssssssstk', 'kssdddsstk', 'ksssssstttk', 'kssssstttk', 'kkkkkkkkkk'];
const COLORS = { k: C.ink, b: '#a8713a', d: '#40291d', g: '#7fa04a', p: '#a8577f', w: '#e6d8bf', y: '#e8d9a6', s: '#9a97a3', t: '#6d6a78' };

/** By map: a tile, or a step from a site for a map whose ground may still change. Each click turns to the next line. */
export const SIGNS = {
  map1: { x: 13, y: 18, look: POST, lines: [
    'A sign: SITE OF THE FORTY-SECOND BRIDGE. UNDER DISCUSSION.',
    'In smaller letters: Since the wet year. Bring your own stool.',
    'In pencil: It should be further left. It should NOT. It SHOULD.',
    'The argument goes on down the post and into the ground.',
  ] },
  map2: { x: 36, y: 28, look: TURNIP, lines: [
    'A turnip with a label: NOT FOR LIFTING.',
    'On the back of the label: Not even to look underneath.',
    'On the string: You looked, then.',
    'On the turnip, very small: Everybody does.',
  ] },
  map3: { x: 29, y: 15, look: STONE, lines: [
    'A milestone: HALT, THIRTY-TWO MILES. NO INNS.',
    'Scratched under it: I did ask.',
    'Under that, neatly: So did we. We sat here a while.',
    'Under that: There is soup at Coldkettle. Go back and have some.',
  ] },
  side2: { by: 'odd_corner', dx: 2, dy: -1, look: POST, lines: [
    'A board: LOST PROPERTY. ASK AT THE BLANKET.',
    'Found, eleven spoons. Claimed at once, by a troll with a coat.',
    'Found, one door. No handle. Would suit a troll with a handle.',
    'Lost, one blanket.',
  ] },
};

/** Where a map's sign stands, or null. */
export function signSpot(def) {
  const sign = SIGNS[def.id];
  if (!sign) return null;
  const from = sign.by ? def.sites.find((site) => site.id === sign.by) : { x: 0, y: 0 };
  if (!from) return null;
  const spot = sign.by ? { x: from.x + sign.dx, y: from.y + sign.dy } : { x: sign.x, y: sign.y };
  return spot.x >= 0 && spot.y >= 0 && spot.x < def.width && spot.y < def.height ? spot : null;
}

/** Something to read beside the road. It is part of the ground: no squad stops for it. */
export function wayside(def) {
  const spot = signSpot(def);
  const sign = SIGNS[def.id];
  let line = 0;
  const on = ({ x, y }) => Boolean(spot) && Math.floor(x) === spot.x && Math.floor(y) === spot.y;
  return {
    draw(ctx, toScreen) {
      if (!spot) return;
      const at = toScreen({ x: spot.x + 0.5, y: spot.y + 0.5 });
      picture(ctx, sign.look, COLORS, at.x - Math.floor(sign.look[0].length / 2), at.y + 7 - sign.look.length);
    },
    /** What it says to a mouse over this point, or null. */
    read: (point) => (on(point) ? sign.lines[line] : null),
    /** Shows that beside the sign, within `view`. False when there is nothing to read. */
    tell(ctx, point, toScreen, view) {
      if (!on(point)) return false;
      const at = toScreen({ x: spot.x + 0.5, y: spot.y + 0.5 });
      const half = 92;
      const x = Math.max(view.x + half, Math.min(view.x + view.w - half, at.x));
      strip(ctx, sign.lines[line], x, at.y + 40 > view.y + view.h ? at.y - 40 : at.y + 12, half * 2);
      return true;
    },
    click(point) {
      if (on(point)) line = Math.min(line + 1, sign.lines.length - 1);
    },
  };
}
