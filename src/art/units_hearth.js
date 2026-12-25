// Hearthfolk: hunched, lumpy, patched and mismatched. No two outlines share a hat.
import { leg, arm, torso, belt, head } from './body.js';
import { weapons as W, shields as H } from './gear.js';
import { robe, cloak, vest, plate, pauldron, scarf, mantle, hood, hair, tufts, shroom, beard, seams } from './dress.js';

const near = (S, j, fn, ang = j.ang) => S.at(j.nearH[0], j.nearH[1], ang, fn);
const far = (S, j, fn, ang = j.ang) => S.at(j.farH[0], j.farH[1], ang, fn);
const legs = (S, j, o) => { leg(S, j, false, o); leg(S, j, true, o); };

export const HEARTH = {
  // Bridge mason: flat cap, rolled sleeves, paving maul.
  bridgehand: {
    style: 'swing', build: { chest: 6 },
    draw(S, j) {
      const skin = 'moss';
      arm(S, j, false, { skin, sleeve: 'linen' });
      legs(S, j, { skin, cloth: 'indigo' });
      torso(S, j, 'linen', { belly: 1.5 }); vest(S, j, 'russet'); belt(S, j);
      head(S, j, { skin, nose: [4, 3.4, 2.7], ear: [6, 1.5], over: (s) => {
        s.part('mustard', (q) => { q.ball(-1.5, -5.4, 7.4, 3.4, -0.1); q.limb(3, -4.8, 1.3, 8, -4, 1); });
        s.dot(-1, -8.6, 'mustard', 5).line(-7, -4, 4, -3.4, 'mustard', 1, { over: true });
      } });
      near(S, j, (s) => W.hammer(s, { len: 15, size: 0.95 }));
      arm(S, j, true, { skin, sleeve: 'linen', cuff: 'leather' });
    },
  },
  // Toll knight: a gate made of troll. Plank shield, square helm, studded club.
  tollwarden: {
    style: 'swing', build: { reach: 1.35, chest: 7, hip: 5, legR: 3.2, stance: 5, headX: 2, armR: 2.6 }, wick: [-1, -10],
    draw(S, j) {
      const skin = 'slate';
      legs(S, j, { skin, cloth: 'iron', boot: 'iron' });
      arm(S, j, false, { skin, sleeve: 'iron', glove: 'iron' });
      plate(S, j, 'iron', { w: 0.6 }); pauldron(S, j, false, 'iron', { r: 4 });
      head(S, j, { skin, nose: [4, 3.6, 2.5], ear: null, over: (s) => {
        s.part('iron', (q) => q.poly([[-7, -8.5], [5.5, -9], [6.5, -2.4], [1.5, -2.6], [0, 1.5], [0.4, 6.4], [-6.4, 6.4], [-7.6, 0]], { bevel: 2.4, tilt: [-0.05, -0.05] }));
        s.line(-7, -5.4, 5.6, -5.6, 'brass', 4, { over: true }).line(-7, -4.6, 5.6, -4.8, 'brass', 2, { over: true });
        s.dots([[-5, -7], [-1, -7.4], [3, -7.4], [-5, 4], [-5, 1]], 'iron', 5).part('iron', (q) => q.limb(-1, -9, 1.4, -1, -10.5, 0.8), { shade: false });
      } });
      far(S, j, (s) => H.tower(s, { w: 6.4, h: 12 }), 0.04 + j.lean * 0.4);
      near(S, j, (s) => W.club(s, { len: 13 }));
      arm(S, j, true, { skin, sleeve: 'iron', cuff: 'iron', glove: 'leather' }); pauldron(S, j, true, 'iron', { r: 4.8, trim: 'brass' });
    },
  },
  // Berserker: all jaw and red crest, thrown forward over a double axe.
  ragemaw: {
    style: 'two', reach: 30, arcW: 8, build: { chest: 7.6, hip: 4, torso: 9.5, headX: 5.4, headY: -2.6, armR: 2.9, hand: 3.4, stance: 5.4, head: 1.06 }, wick: [-3, -7],
    draw(S, j) {
      const skin = 'clay', c = j.chest, h = j.hip;
      arm(S, j, false, { skin, cuff: 'leather', r: 0.3 });
      legs(S, j, { skin, cloth: 'wool', wide: 0.3 });
      torso(S, j, skin, { w: 0.6 });
      seams(S, [[c[0] + 1, c[1] + 6, c[0] + 5, c[1] + 6], [h[0] + 2, h[1] - 5, h[0] + 2, h[1] - 2]], skin, 1);
      seams(S, [[c[0] + 3, c[1] + 2, c[0] + 6, c[1] + 4], [c[0] + 2, c[1] + 3.5, c[0] + 5, c[1] + 5.5]], 'russet', 3);
      S.part('wool', (s) => { for (let i = -3; i < 4; i++) s.poly([[h[0] + i * 1.9 - 1.8, h[1] - 2], [h[0] + i * 1.9 + 1.8, h[1] - 2], [h[0] + i * 2.2, h[1] + 5 + (i & 1) * 1.5]], { bevel: 1.4 }); });
      belt(S, j, 'leather', { buckle: 'bone' });
      const m = j.p.mouth ? 2 : 0;
      head(S, j, { skin, nose: [3, 0.6, 2], ear: [5, -0.5], jaw: 4.2, tusk: 0, mouth: false, eye: 'red', over: (s) => {
        // Slab jaw hung with tusks.
        s.part(skin, (q) => q.poly([[-2.5, 3], [0.6, 4 + m], [8.6, 3.6 + m], [9.6, 6 + m], [6, 9.4 + m], [-0.5, 8.8 + m], [-4, 5]], { bevel: 2.6 }));
        s.line(1, 4 + m * 0.6, 8, 3.8 + m * 0.6, 'blood', 1); if (m) s.line(1, 4, 8, 4, 'blood', 2).line(1, 5, 8, 5, 'blood', 0);
        s.part('bone', (q) => { q.poly([[1.6, 5 + m], [2.4, -0.4 + m], [4, 5 + m]], { bevel: 1 }); q.poly([[6.6, 5 + m], [8.6, m], [9, 5 + m]], { bevel: 1 }); }, { shade: false });
        tufts(s, 'mushroom', [[-5, -3, -1.5, 8, 2.2], [-4, -5, -0.9, 9, 2.4], [-1.5, -6, -0.35, 9, 2.4], [1.4, -6, 0.15, 8, 2.2], [3.6, -5.4, 0.6, 6, 1.8]]);
        s.line(0, 1.6, 0, 3, 'russet', 4).line(-2, 1, -2, 3.4, 'russet', 4);
      } });
      near(S, j, (s) => W.axe(s, { len: 17 }));
      arm(S, j, true, { skin, cuff: 'leather', r: 0.4 });
    },
  },
  // Brawler: tiny legs, topknot, boulder fists in wraps.
  stonefist: {
    style: 'fist', build: { chest: 7.4, hip: 3.8, leg: 9, armR: 2.6, hand: 5, headX: 3.4, headY: -4.4, head: 0.92, upper: 7, fore: 7, stance: 5 }, wick: [-2, -13],
    draw(S, j) {
      const skin = 'bark', c = j.chest, h = j.hip;
      const wrap = (q) => { S.line(q[0] - 4, q[1] - 1, q[0] + 1, q[1] - 4, 'linen', 5, { over: true }).line(q[0] - 4, q[1], q[0] + 2, q[1] - 3.4, 'linen', 3, { over: true }).line(q[0] - 3, q[1] + 2, q[0] + 3.4, q[1] - 1.4, 'linen', 4, { over: true }); };
      arm(S, j, false, { skin, glove: 'stone' }); wrap(j.farH);
      legs(S, j, { skin, cloth: 'forest' });
      torso(S, j, skin, { w: 0.4 });
      seams(S, [[c[0] + 1, c[1] + 6, c[0] + 6, c[1] + 5.6], [c[0] + 3, c[1] + 1, c[0] + 3, c[1] + 5], [h[0] + 2, h[1] - 4, h[0] + 2, h[1] - 2]], skin, 1);
      belt(S, j, 'russet', { buckle: null });
      S.part('russet', (s) => s.chain([[h[0] + 3, h[1] - 1, 1.3], [h[0] + 4.5, h[1] + 3, 1.2], [h[0] + 3.5, h[1] + 6, 0.8]]));
      head(S, j, { skin, nose: [3.6, 2.6, 2.5], ear: [5, 0], jaw: 5, over: (s) => {
        s.part('russet', (q) => q.limb(-6, -3.6, 1.3, 6, -4.6, 1.2), { shade: false });
        s.part('russet', (q) => q.chain([[-6, -3.4, 1.1], [-10, -2 + j.p.sway, 1.1], [-13, -3.4 - j.p.sway, 0.7]]));
        hair(s, 'hair', [[-1.5, -8, 2, 1.8], [-2, -11, 2.8, 2.6]]); s.line(-3, -8.8, 0.4, -8.8, 'mustard', 4);
      } });
      arm(S, j, true, { skin, glove: 'stone', r: 0.3 }); wrap(j.nearH);
    },
  },
  // Night knife: low, hooded, a scarf that streams behind and a hooked blade in each hand.
  duskblade: {
    style: 'swing', arc: 'shadow', magic: 'shadow', build: { leg: 8, chest: 5, hip: 3.6, torso: 9.5, headX: 4.6, headY: -3.4, stance: 6, legR: 2.3, armR: 1.9, hand: 2.6, head: 0.95 }, wick: [-5, -9],
    draw(S, j) {
      const skin = 'plum', c = j.chest;
      const knife = (s) => { s.part('steel', (q) => q.poly([[-0.8, -1], [1.2, -1], [3, -6], [2.4, -11], [0.4, -7]], { bevel: 1 }), { shade: false }); s.dots([[0, 0], [0, 1], [-1, -0.4], [2, -0.4]], 'brass', 3); };
      far(S, j, knife, 1.1 + j.lean); arm(S, j, false, { skin, sleeve: 'indigo', long: true });
      legs(S, j, { skin, cloth: 'indigo', boot: 'dark' });
      robe(S, j, 'indigo', { flare: 1, lift: 5.5, folds: 2, ragged: 2 });
      S.line(c[0] - 5, c[1] + 2, c[0] + 5, c[1] + 8, 'leather', 4, { over: true }).dots([[c[0] - 2, c[1] + 3], [c[0], c[1] + 4.6], [c[0] + 2, c[1] + 6]], 'steel', 5);
      belt(S, j, 'dark', { buckle: null });
      head(S, j, { skin, nose: [4.4, 2.6, 2.1], ear: null, tusk: 0, over: (s) => {
        s.part('turnip', (q) => q.poly([[-3, 2.4], [5, 2], [7, 4], [4.6, 8], [-2, 8]], { bevel: 2 }), { shade: false });
        hood(s, 'indigo', { peak: 3 });
      } });
      scarf(S, j, 'turnip', { tail: 14, up: 3 });
      near(S, j, knife); arm(S, j, true, { skin, sleeve: 'indigo', long: true, cuff: 'dark' });
    },
  },
  // Sexton turned swordsman: stovepipe hat, long black coat, spade ground to an edge.
  gravedancer: {
    style: 'swing', arc: 'shadow', arcW: 8, reach: 29, magic: 'shadow', tall: 1.1, pale: { dark: 'shroud' }, wick: [-1, -16],
    build: { leg: 13, torso: 11, chest: 5.2, hip: 3.2, legR: 2, armR: 1.9, upper: 7.4, fore: 7.4, headX: 2.4, headY: -5.4, head: 0.88, stance: 3.6 },
    draw(S, j) {
      const skin = 'ash', c = j.chest, h = j.hip;
      cloak(S, j, 'dark', { w: 1, len: 4, sweep: 6, ragged: 4 });
      arm(S, j, false, { skin, sleeve: 'dark', long: true });
      legs(S, j, { skin, cloth: 'ash', boot: 'dark' });
      robe(S, j, 'dark', { flare: 0.6, lift: 7, folds: 1, w: -0.2 });
      S.part('linen', (s) => s.poly([[c[0] + 0.6, c[1] + 0.6], [c[0] + 4.6, c[1] + 0.8], [c[0] + 3, c[1] + 6]], { bevel: 1 }), { shade: false });
      S.dots([[c[0] + 3, c[1] + 7.4], [h[0] + 3, h[1] - 1]], 'brass', 5).line(c[0] + 2.4, c[1] + 6, h[0] + 1.6, h[1] + 5, 'dark', 5, { over: true });
      head(S, j, { skin, nose: [4.6, 4, 2.1], ear: [7, -0.6], jaw: 4, over: (s) => {
        hair(s, 'shroud', [[-5, 1, 1.8, 3.4], [-4.4, 4.4, 1.4, 2]]);
        s.part('dark', (q) => q.poly([[-5.6, -4.6], [-4.8, -16], [4.4, -16.6], [4.2, -5]], { bevel: 2.4 }));
        s.part('dark', (q) => q.limb(-9, -4, 1.1, 8.4, -5, 1.1));
        s.line(-5, -7, 4, -7.4, 'turnip', 4, { over: true }).line(-5, -6.2, 4, -6.6, 'turnip', 2, { over: true }).line(-3, -15, -3.4, -8.6, 'dark', 5, { over: true });
      } });
      near(S, j, (s) => {
        s.part('wood', (q) => { q.limb(0, 6, 0.8, 0, -6, 0.8); q.limb(-2.4, 6, 0.9, 2.4, 6, 0.9); }, { shade: false });
        s.part('steel', (q) => q.poly([[-2.6, -5], [2.6, -5], [3, -17], [0, -23], [-3, -17]], { bevel: 1.8 }), { shade: false });
        s.line(0, -6, 0, -13, 'iron', 2);
      });
      arm(S, j, true, { skin, sleeve: 'dark', long: true });
    },
  },
  // Scrappy scout: headband, satchels, a loaded sling.
  slinger: {
    style: 'sling', build: { leg: 9.5, torso: 9, chest: 4.8, hip: 3.4, legR: 2.1, armR: 1.8, hand: 2.7, headX: 2.6, headY: -5.2, head: 0.95 }, wick: [0, -7],
    draw(S, j, p) {
      const skin = 'bark', c = j.chest, h = j.hip;
      arm(S, j, false, { skin, cuff: 'linen' });
      legs(S, j, { skin, cloth: 'forest' });
      torso(S, j, 'mustard', { hem: 2 }); belt(S, j);
      S.line(c[0] - 5, c[1] + 1, h[0] + 5, h[1] - 3, 'leather', 4, { over: true }).line(c[0] - 5, c[1] + 2, h[0] + 5, h[1] - 2, 'leather', 1, { over: true });
      S.part('leather', (s) => s.poly([[h[0] + 1.5, h[1] - 3], [h[0] + 7.5, h[1] - 3], [h[0] + 7.8, h[1] + 3], [h[0] + 1.8, h[1] + 3]], { bevel: 1.6 })); S.dots([[h[0] + 4, h[1] - 1], [h[0] + 5, h[1] - 1]], 'brass', 5);
      head(S, j, { skin, nose: [4.6, 2.2, 2.1], ear: [8, 3], jaw: 3.8, over: (s) => {
        tufts(s, 'hair', [[-5, -3, -1.9, 6], [-5, -4.6, -1.3, 7], [-3, -6, -0.8, 6], [0, -6.6, -0.3, 5], [3, -6, 0.5, 4]]);
        s.part('russet', (q) => q.limb(-6, -3.4, 1.1, 6, -4.4, 1.1), { shade: false }); s.part('russet', (q) => q.chain([[-6, -3.2, 1], [-9, p.sway, 1], [-10, 3 - p.sway, 0.6]]));
      } });
      near(S, j, (s) => W.sling(s, { stone: !p.loose && !p.spent }));
      if (p.loose) S.at(j.nearH[0] + 14, j.nearH[1] - 3, 0, (s) => { s.part('stone', (q) => q.ball(0, 0, 2.2), { shade: false }); s.line(-9, 0, -4, 0, 'steel', 4, { soft: 1 }).line(-7, 2, -4, 1, 'steel', 3, { soft: 1 }); });
      arm(S, j, true, { skin, cuff: 'linen' });
    },
  },
  // Hedge archer: leaf cloak, twig antlers, a bow of living thorn taller than they are.
  thornbow: {
    style: 'bow', wick: 0, pale: { mosstuft: 'bone', forest: 'shroud' },
    build: { reach: 1.3, leg: 11.5, torso: 10.5, chest: 5, hip: 3.4, legR: 2.1, armR: 1.9, headX: 2.4, head: 0.92 },
    draw(S, j, p) {
      const skin = 'moss', c = j.chest;
      cloak(S, j, 'forest', { w: 2, len: 4, sweep: 5, ragged: 4 });
      S.at(c[0] - 4, c[1] + 2, -0.45, (s) => { s.part('leather', (q) => q.limb(0, 8, 2, 0, -3, 2.4)); s.dots([[-2, -6], [0, -7], [2, -6], [-1, -8], [1, -8]], 'mushroom', 4).dots([[-2, -5], [0, -6], [2, -5]], 'wood', 4); });
      legs(S, j, { skin, cloth: 'leather', boot: 'leather' });
      torso(S, j, 'forest', { hem: 3 }); belt(S, j);
      S.line(c[0] - 4, c[1] + 1, c[0] + 5, c[1] + 8, 'leather', 4, { over: true });
      arm(S, j, false, { skin, cuff: 'leather' });
      head(S, j, { skin, nose: [4.6, 3, 2.2], ear: [7, 2], jaw: 3.9, over: (s) => {
        hood(s, 'forest', { peak: 1 });
        s.dots([[-6, -3], [-3, -7], [0, -7], [-5, 2], [-7, 0]], 'mosstuft', 4).dots([[-4, -4], [-1, -8], [-6, 4]], 'mosstuft', 5);
        s.part('wood', (q) => { q.chain([[-3, -8, 1], [-5, -12, 0.9], [-4, -16, 0.6]]); q.chain([[-5, -12, 0.8], [-8.4, -14, 0.5]]); q.chain([[1.6, -8, 1], [4, -11.5, 0.9], [4, -15, 0.6]]); q.chain([[4, -11.5, 0.8], [7.4, -13, 0.5]]); });
      } });
      far(S, j, (s) => W.bow(s, { size: 15, draw: p.draw || 0, fancy: true, nock: p.draw > 0 }));
      if (p.loose) S.at(j.farH[0] + 6, j.farH[1], 0, (s) => { s.line(0, 0, 13, 0, 'wood', 4).dots([[13, 0], [14, 0], [13, -1], [13, 1]], 'steel', 5).line(-4, 0, -1, 0, 'steel', 4, { soft: 1 }); });
      arm(S, j, true, { skin, sleeve: 'forest' });
    },
  },
  // Card reader and curse seller: vast crooked hat, charm-hung coat, forked stick.
  hedgewitch: {
    style: 'staff', magic: 'shadow', focus: 'near', top: 21, wick: 0, build: { reach: 1.7, leg: 9, torso: 10, chest: 4.8, hip: 3.4, armR: 1.8, hand: 2.6, headX: 3.6, headY: -4, head: 0.95 },
    draw(S, j, p) {
      const skin = 'moss', h = j.hip;
      arm(S, j, false, { skin, sleeve: 'turnip', long: 'bell' });
      legs(S, j, { skin, cloth: 'wool', boot: 'leather' });
      robe(S, j, 'turnip', { flare: 3, lift: 3, folds: 3, ragged: 2 });
      S.part('mustard', (s) => s.poly([[h[0] - 5, h[1]], [h[0] - 1, h[1] - 0.6], [h[0] - 1, h[1] + 4], [h[0] - 5, h[1] + 4]], { bevel: 1 }), { shade: false }); S.dots([[h[0] - 5, h[1] + 1], [h[0] - 1, h[1] + 3]], 'linen', 5);
      belt(S, j, 'leather', { buckle: null }); S.dots([[h[0] + 1, h[1]], [h[0] + 1, h[1] + 1], [h[0] + 4, h[1]], [h[0] + 4, h[1] + 1], [h[0] + 4, h[1] + 2]], 'brass', 5).dots([[h[0] - 2, h[1]], [h[0] - 2, h[1] + 1]], 'steel', 5);
      head(S, j, { skin, nose: [5, 4.4, 2.2], ear: [7, -1], jaw: 3.8, wart: 1, over: (s) => {
        const w = p.sway * 0.8;
        hair(s, 'wool', [[-5, 2, 2, 4], [-4.6, 6, 1.6, 2.4]]);
        s.part('turnip', (q) => q.chain([[-0.6, -5.5, 6], [-1.6, -11, 4], [-4, -16, 2.6], [-9 - w, -18.5, 1.6], [-12 - w, -16, 0.8]]));
        s.part('turnip', (q) => q.ball(0, -4.6, 11.6, 2.4, 0.05)); s.line(-5.4, -7, 5, -7.4, 'mustard', 4, { over: true }).line(-5.4, -6.2, 5, -6.6, 'mustard', 2, { over: true });
        s.dots([[-3, -12], [-2, -12], [-3, -11]], 'forest', 4);
        shroom(s, 4.4, -9.4, 2.4); shroom(s, 7.4, -7, 1.7);
      } });
      near(S, j, (s) => W.staff(s, { up: 17, down: 13, top: (q, y) => {
        q.part('wood', (r) => { r.chain([[0, y, 1], [-3, y - 3, 0.9], [-2.4, y - 7, 0.6]]); r.chain([[0, y, 1], [3.4, y - 3, 0.9], [2.4, y - 6.4, 0.6]]); }, { shade: false });
        q.dots([[0, y - 4], [0, y - 5], [1, y - 4], [1, y - 5]], 'shadow', 5); q.line(3.6, y - 2, 3.6, y + 2, 'linen', 4).dots([[3, y + 3], [4, y + 3], [3, y + 4], [4, y + 4]], 'brass', 4);
      } }));
      arm(S, j, true, { skin, sleeve: 'turnip', long: 'bell' });
    },
  },
  // Bog mage: a walking mudbank, dripping, with reeds growing out of the top.
  mudcaller: {
    style: 'staff', magic: 'earth', wick: [1, -8], build: { reach: 1.7, leg: 7, torso: 10, chest: 7, hip: 6, headX: 2.6, headY: -3.4, armR: 2.6, hand: 3.6, stance: 5 },
    draw(S, j, p) {
      const skin = 'slate', c = j.chest, h = j.hip;
      arm(S, j, false, { skin: 'earth', r: 0.6 });
      legs(S, j, { skin: 'earth', cloth: 'earth', wide: 0.6 });
      S.part('earth', (s) => { s.ball(c[0], c[1] + 4, 9, 6.4); s.ball(h[0], h[1] - 2, 9.6, 7.4); s.ball(h[0] - 5, h[1] + 3, 3.4, 4); s.ball(h[0] + 4, h[1] + 3.6, 3.4, 4); s.ball(h[0], h[1] + 4, 3, 5); });
      S.dots([[c[0] - 4, c[1] + 6], [c[0] + 2, c[1] + 9], [h[0] - 6, h[1] - 1], [h[0] + 5, h[1] - 3]], 'earth', 5).dots([[c[0] - 3, c[1] + 7], [c[0] + 3, c[1] + 10], [h[0] - 5, h[1]], [h[0] + 6, h[1] - 2]], 'earth', 1);
      S.part('mosstuft', (s) => { s.ball(c[0] - 5, c[1] + 1, 3.4, 1.8); s.ball(h[0] + 5, h[1] - 5, 2.4, 1.6); }, { shade: false });
      head(S, j, { skin, nose: [4.4, 3.4, 2.9], ear: [6, -2], jaw: 4.6, over: (s) => {
        s.part('earth', (q) => { q.ball(-1, -5, 7.4, 4.2); q.ball(-5.4, -1, 2.6, 4.6); q.limb(2.4, -5, 2, 2.6, -2.8, 1); });
        s.dots([[-3, -7], [1, -7]], 'earth', 5);
        for (const [x, l, a] of [[-5, 9, -0.5], [-2.6, 13, -0.14], [0, 11, 0.12], [2.6, 8, 0.5]]) {
          const ex = x + Math.sin(a + p.sway * 0.03) * l, ey = -7 - Math.cos(a) * l;
          s.line(x, -7, ex, ey, 'mosstuft', 3).line(x + 1, -7, ex + 1, ey + 2, 'mosstuft', 2);
          if (l > 10) s.part('leather', (q) => q.limb(ex, ey, 1.3, x + (ex - x) * 0.7, -7 + (ey + 7) * 0.7, 1.3), { shade: false });
        }
      } });
      near(S, j, (s) => W.staff(s, { up: 13, down: 13, top: (q, y) => { q.part('mustard', (r) => { r.ball(0, y - 3, 4, 4.2); r.ball(0, y - 8, 2.4, 2.4); r.limb(0, y - 10, 0.8, 1.6, y - 12, 0.7); }, { shade: false }); q.line(-3, y - 2, 3, y - 2, 'russet', 3, { over: true }); q.dots([[-1, y - 4], [1, y - 4]], 'dark', 0); } }));
      arm(S, j, true, { skin: 'earth', r: 0.7 });
    },
  },
  // Weather mage: white hair on end, a copper weathervane, robe full of wind.
  stormcaller: {
    style: 'staff', magic: 'storm', focus: 'near', top: 24, wick: 0, pale: { indigo: 'shroud', shroud: 'ash', mustard: 'gold' },
    build: { reach: 1.7, leg: 12, torso: 11, chest: 5, hip: 3.4, armR: 1.8, hand: 2.8, headX: 2.4, headY: -5.6, head: 0.9, upper: 7, fore: 7 },
    draw(S, j, p) {
      const skin = 'slate', c = j.chest;
      cloak(S, j, 'teal', { w: 3, len: 5, sweep: 8, ragged: 3 });
      arm(S, j, false, { skin, sleeve: 'indigo', long: 'bell' });
      robe(S, j, 'indigo', { flare: 3.4, lift: 0.4, folds: 3, trim: 'mustard' });
      S.part('mustard', (s) => s.poly([[c[0] + 1, c[1] + 1], [c[0] + 4.4, c[1] + 1], [j.hip[0] + 5, -4], [j.hip[0] + 1.4, -3]], { bevel: 1.2 }), { shade: false });
      for (let i = 0; i < 4; i++) S.dots([[c[0] + 2.4 + (i & 1), c[1] + 4 + i * 4], [c[0] + 3 - (i & 1) * 0.4, c[1] + 6 + i * 4]], 'indigo', 2);
      head(S, j, { skin, nose: [4.8, 2.4, 2], ear: [6, 2], jaw: 3.8, over: (s) => {
        const w = p.charge ? 2 : 0;
        tufts(s, 'shroud', [[-5, -1, -1.9, 8 + w, 2], [-5.4, -3, -1.3, 10 + w, 2.2], [-4, -5, -0.75, 11 + w, 2.4], [-1.4, -6, -0.25, 12 + w, 2.4], [1.6, -6, 0.2, 10 + w, 2.2], [4, -5, 0.7, 8 + w, 1.8]]);
        beard(s, 'shroud', { len: 9, fork: 1.4 }); s.dots([[1, -2], [2, -2], [3, -2]], 'shroud', 5);
      } });
      near(S, j, (s) => W.staff(s, { up: 20, down: 16, top: (q, y) => {
        q.part('brass', (r) => { r.limb(-5, y + 1, 0.8, 5.4, y + 1, 0.8); r.poly([[4, y - 2], [9, y + 1], [4, y + 4]], { bevel: 1 }); r.poly([[-5, y + 1], [-9, y - 2.4], [-7, y + 1], [-9, y + 4]], { bevel: 1 }); }, { shade: false });
        q.part('brass', (r) => { r.limb(0, y, 0.8, 0, y - 5, 0.6); r.ball(0, y - 1.6, 1.8); }, { shade: false }); q.dots([[0, y - 6], [0, y - 7]], 'storm', 5);
      } }), j.ang * 0.8);
      arm(S, j, true, { skin, sleeve: 'indigo', long: 'bell' });
    },
  },
  // Camp cook: a cauldron on the back, an apron, a ladle that has seen fighting.
  souptender: {
    style: 'swing', arc: 'light', magic: 'light', wick: [-1, -10], build: { leg: 7.6, torso: 9.4, chest: 5.8, hip: 5.2, headX: 4.4, headY: -4, stance: 4.6 },
    draw(S, j, p) {
      const skin = 'moss', c = j.chest, h = j.hip;
      S.at(c[0] - 9, c[1] + 4, -0.18 + j.lean, (s) => {
        s.part('iron', (q) => q.ball(0, 1, 8, 7.6)); s.part('iron', (q) => q.limb(-6.6, -5, 1.4, 6.6, -5, 1.4));
        s.part('mustard', (q) => q.ball(0, -6.2, 5.4, 1.6), { line: false, shade: false }); s.dots([[-2, -7], [2, -7]], 'mushroom', 4).dot(0, -7.2, 'mosstuft', 4);
        if (!p.fall) for (const [x, y] of [[-2, -10], [-3, -11], [-2, -13], [1, -11], [2, -13], [1, -15]]) s.raw(...s.pt(x + (p.sway > 0 ? 1 : 0), y), s.id('shroud'), 4, 1);
      });
      arm(S, j, false, { skin, sleeve: 'russet' });
      legs(S, j, { skin, cloth: 'wool' });
      torso(S, j, 'russet', { belly: 2, hem: 4 });
      S.part('linen', (s) => s.poly([[c[0] - 0.4, c[1] + 2], [c[0] + 5.6, c[1] + 2], [h[0] + 7.4, h[1] - 1], [h[0] + 7.6, h[1] + 4.6], [h[0] - 1.6, h[1] + 4.8], [h[0] - 0.6, h[1] - 1]], { bevel: 2, tilt: [0.05, 0] }), { shade: false });
      S.dots([[h[0] + 2, h[1] + 1], [h[0] + 3, h[1] + 1], [h[0] + 5, h[1] - 3], [h[0] + 1, h[1] - 2]], 'leather', 3).line(h[0] - 5, h[1] - 2, h[0] + 7, h[1] - 2, 'linen', 2, { over: true });
      head(S, j, { skin, nose: [4, 3.6, 2.8], ear: [6, -1], cheek: 1, over: (s) => {
        s.part('mustard', (q) => q.ball(-1, -4.4, 7.2, 4.4, -0.08)); s.line(-7, -2.6, 5.6, -3.4, 'mustard', 1, { over: true }); s.dots([[-4, -6], [0, -7], [3, -5], [-2, -4.6]], 'russet', 4);
        hair(s, 'wool', [[-6, -9, 3, 2.8]]); s.line(-11, -12, -2, -7, 'wood', 4).line(-11, -11, -2, -6, 'wood', 1, { over: true });
      } });
      near(S, j, (s) => W.ladle(s, { len: 16 }));
      arm(S, j, true, { skin, sleeve: 'russet' });
    },
  },
  // Elder healer: broad as a stove, bonnet and shawl, carrying the hearth itself in an iron basket.
  hearthmother: {
    style: 'staff', magic: 'light', focus: 'near', top: 23, wick: 0, build: { reach: 1.9, leg: 9, torso: 11, chest: 7, hip: 7, headX: 2.4, headY: -5, stance: 5, hand: 3.2 },
    draw(S, j, p) {
      const skin = 'plum', c = j.chest, h = j.hip;
      arm(S, j, false, { skin, sleeve: 'russet', long: 'bell' });
      robe(S, j, 'russet', { flare: 5, lift: 0, folds: 4, trim: 'mustard', w: 1 });
      S.part('linen', (s) => s.poly([[c[0] + 0.5, c[1] + 5], [c[0] + 6, c[1] + 5], [h[0] + 9, -3.4], [h[0] - 1, -3]], { bevel: 2 }), { shade: false });
      S.dots([[h[0] + 2, -7], [h[0] + 5, -6], [h[0] + 3, -11]], 'russet', 4);
      S.part('mosstuft', (s) => s.poly([[c[0] - 9, c[1] + 1], [c[0], c[1] - 2], [c[0] + 7.6, c[1] + 1], [c[0] + 3, c[1] + 10], [c[0] - 2, c[1] + 5], [c[0] - 9.6, c[1] + 9]], { bevel: 3 }));
      for (let i = 0; i < 5; i++) S.dot(c[0] - 8 + i * 1.6, c[1] + 9 - i * 0.7, 'mosstuft', 5);
      S.dots([[c[0] + 2, c[1] + 3], [c[0] + 3, c[1] + 3], [c[0] + 2, c[1] + 4]], 'brass', 5);
      head(S, j, { skin, nose: [3.8, 4, 2.7], ear: [5, -3], jaw: 4.8, cheek: 1, over: (s) => {
        hair(s, 'wool', [[-3, -5.6, 5, 3.6], [-7, 1, 3, 4.4], [2, -5.6, 4, 2.6]]);
        s.part('linen', (q) => q.poly([[3.6, -10.6], [7, -5.5], [4, -4.6], [1, -5.4], [-2.4, -2], [-3.4, 4], [-8, 4.4], [-11, -1.6], [-9, -8], [-3, -11.6]], { bevel: 3 }));
        s.line(-4, 4, -5.4, -1, 'russet', 4, { over: true }).line(-5.4, -1, -2.4, -5.4, 'russet', 4, { over: true }).line(-2.4, -5.4, 4.4, -6.6, 'russet', 4, { over: true }).dots([[-7, -6], [-4, -8.4], [0, -8.6], [-8, 0]], 'linen', 2);
      } });
      near(S, j, (s) => W.staff(s, { up: 15, down: 14, top: (q, y) => {
        q.part('fire', (r) => r.ball(0, y - 6, 3.4, 4.6), { flat: 3, shade: false }); q.part('fire', (r) => r.ball(0, y - 5.4, 2.2, 3.4), { flat: 4, shade: false, line: false }); q.dots([[0, y - 4], [0, y - 5], [-1, y - 4]], 'fire', 5);
        q.line(-4, y - 8, -3, y - 1, 'iron', 2).line(4, y - 8, 3, y - 1, 'iron', 2).line(0, y - 7, 0, y - 1, 'iron', 1).line(-3, y - 1, 3, y - 1, 'iron', 3).line(-4, y - 8, 4, y - 8, 'iron', 4);
        const f = p.sway > 0 ? 1 : 0; for (const [x, yy, l] of [[-1 + f, -11, 4], [0, -12, 4], [f, -13, 3], [2 - f, -10, 3]]) q.raw(...q.pt(x, y + yy), q.id('fire'), l, 1);
      } }));
      arm(S, j, true, { skin, sleeve: 'russet', long: 'bell' });
    },
  },
  // Drover: wide reed hat, fleece mantle, shepherd's crook and a signal horn.
  beastkeeper: {
    style: 'pole', wick: [-1, -9], build: { reach: 1.7, chest: 7, hip: 4.8, legR: 3, armR: 2.6, hand: 3.4, headX: 2.6, headY: -4.6, stance: 5 },
    draw(S, j) {
      const skin = 'clay', c = j.chest, h = j.hip;
      arm(S, j, false, { skin, cuff: 'wool' });
      legs(S, j, { skin, cloth: 'forest', boot: 'leather' });
      torso(S, j, 'leather', { belly: 1, hem: 3 }); belt(S, j, 'wool', { buckle: null });
      S.line(c[0] - 5, c[1] + 3, h[0] + 5, h[1] - 3, 'linen', 4, { over: true });
      S.part('bone', (s) => s.chain([[h[0] + 2, h[1] - 4, 1.1], [h[0] + 5, h[1] - 1.4, 1.8], [h[0] + 8.4, h[1] - 3.6, 2.6]])); S.dot(h[0] + 9, h[1] - 4, 'dark', 1);
      mantle(S, j, 'wool', { r: 1.15 });
      head(S, j, { skin, nose: [4, 3, 2.8], ear: [5, -2], jaw: 5, tusk: 2, over: (s) => {
        s.part('mustard', (q) => q.poly([[-6, -5], [-3, -11], [2.6, -11.4], [5.6, -5.6]], { bevel: 2.6 }));
        s.part('mustard', (q) => q.ball(-0.4, -4.8, 12.4, 2.9, 0.04));
        for (let i = -11; i < 11; i += 3) s.line(i * 0.45, -6.4, i, -4, 'mustard', 2, { over: true });
        s.line(-5, -6.4, 4.8, -6.8, 'russet', 3, { over: true }).dots([[-13, -4], [12, -5], [-12, -3]], 'mustard', 4);
      } });
      near(S, j, (s) => { s.part('wood', (q) => q.chain([[0, 14, 0.9], [0, -20, 1], [0.4, -25, 1.1], [3.4, -28, 1.2], [7, -26.6, 1.2], [8, -23, 1], [6, -21, 0.8]]), { shade: false }); s.dots([[0, -17], [0, -18], [1, -17]], 'russet', 4); });
      arm(S, j, true, { skin, cuff: 'wool' });
    },
  },
  // Captain: plate, plume, and a war-banner that stands higher than anyone.
  banneret: {
    style: 'swing', reach: 28, wick: 0, build: { leg: 11, chest: 6.4, hip: 4.4, legR: 2.8, headX: 2, headY: -5.6, head: 0.94 },
    draw(S, j, p) {
      const skin = 'clay', c = j.chest, h = j.hip, w = p.sway;
      // The banner is strapped to the back so both hands stay free.
      S.at(c[0] - 4, c[1] + 6, -0.16 + j.lean * 0.6, (s) => {
        s.part('wood', (q) => q.limb(0, 8, 0.9, 0, -30, 0.9));
        s.part('russet', (q) => q.poly([[-0.6, -29], [-9, -30 + w], [-19 + w, -28 - w], [-15 + w, -22], [-20 + w, -14 - w], [-10, -13 + w], [-0.6, -14]], { bevel: 2.5, tilt: [-0.1, 0] }));
        s.line(-9, -29 + w, -9.6, -14 + w, 'russet', 2, { over: true });
        // Device: a bridge arch over water.
        s.grid(['.aaaaa.', 'aa...aa', 'a.....a', 'a.www.a'], -13, -24, { a: ['mustard', 5], w: ['linen', 4] });
        s.part('brass', (q) => q.ball(0, -31.4, 1.7), { shade: false });
      });
      arm(S, j, false, { skin, sleeve: 'steel', glove: 'leather' });
      legs(S, j, { skin, cloth: 'steel', boot: 'iron' });
      plate(S, j, 'steel'); S.part('russet', (s) => s.poly([[c[0] - 1, c[1] + 4], [c[0] + 4, c[1] + 4], [h[0] + 5, h[1] + 6], [h[0] - 1, h[1] + 6]], { bevel: 1.4 }), { shade: false });
      belt(S, j); pauldron(S, j, false, 'steel', { r: 3.6 });
      head(S, j, { skin, nose: [4, 2.8, 2.4], ear: null, jaw: 4.4, over: (s) => {
        s.part('steel', (q) => { q.ball(-1.2, -3.4, 7, 5.2); q.poly([[-7.6, -3], [-1.6, -2], [-2, 5], [-6.4, 5.6]], { bevel: 2 }); });
        s.line(-7, -2, 5, -3.2, 'brass', 4, { over: true });
        s.part('mushroom', (q) => q.chain([[3, -8, 1.4], [-1, -11, 2.4], [-6, -11, 2.8], [-10.4, -7 + w * 0.5, 2.4], [-12 - w * 0.4, -1.6, 1.4]])); s.line(0, -11, -8, -10, 'mushroom', 2, { over: true });
      } });
      near(S, j, (s) => W.sword(s, { len: 17, w: 1.9 }));
      arm(S, j, true, { skin, sleeve: 'steel', cuff: 'steel', glove: 'leather' }); pauldron(S, j, true, 'steel', { r: 4.4, trim: 'brass' });
    },
  },
  // Golem maker: round, goggled, a rack of clay limbs on the back and a flask of something green.
  dollwright: {
    style: 'sling', magic: 'sap', wick: [-1, -8], build: { leg: 7.4, torso: 10, chest: 6, hip: 6, headX: 3.4, headY: -4, hand: 3, stance: 4.6 },
    draw(S, j, p) {
      const skin = 'plum', c = j.chest, h = j.hip;
      S.at(c[0] - 8, c[1] + 3, -0.12 + j.lean, (s) => {
        s.part('wood', (q) => q.poly([[-5, -8], [4, -8], [5, 10], [-5, 10]], { bevel: 1.6 })); s.line(-4, -3, 4, -3, 'wood', 1).line(-4, 3, 4, 3, 'wood', 1);
        s.part('mushroom', (q) => q.chain([[-3, -8, 1.8], [-5, -14, 1.7], [-3, -18, 2.2]])); s.part('mushroom', (q) => q.chain([[1.6, -8, 1.8], [2.4, -13, 1.7], [0, -15.6, 1.9]])); s.dots([[-3, -19], [-2, -18], [0, -16]], 'mushroom', 5);
        s.part('mushroom', (q) => q.ball(-5.4, 0, 3, 3)); s.dots([[-7, 0], [-5, 0]], 'dark', 0).line(-7, 2, -5, 2, 'dark', 0);
      });
      arm(S, j, false, { skin, sleeve: 'linen', cuff: 'mushroom', glove: 'mushroom' });
      legs(S, j, { skin, cloth: 'teal', boot: 'leather' });
      torso(S, j, 'linen', { belly: 3 });
      S.part('leather', (s) => s.poly([[c[0] - 1, c[1] + 2], [c[0] + 5.4, c[1] + 2], [h[0] + 8.4, h[1] - 3], [h[0] + 7, h[1] + 4], [h[0] - 2.4, h[1] + 4], [h[0] - 1.4, h[1] - 3]], { bevel: 2.4 }), { shade: false });
      S.dots([[h[0] + 1, h[1] - 3], [h[0] + 4, h[1]], [h[0] + 5, h[1] - 4]], 'mushroom', 4).line(h[0], h[1] - 0.6, h[0] + 6, h[1] - 0.6, 'leather', 1, { over: true });
      head(S, j, { skin, nose: [3.6, 2.8, 2.9], ear: [6, 1], jaw: 4.8, cheek: 1, tusk: 0, eye: 'none', over: (s) => {
        s.part('hair', (q) => q.ball(-3, -5.4, 4.6, 2.6)); s.line(-6.4, -1.6, 0, -1.4, 'leather', 3, { over: true });
        s.part('brass', (q) => q.ball(2, -0.8, 3, 3), { shade: false }); s.part('sap', (q) => q.ball(2, -0.8, 1.9, 1.9), { shade: false, line: false }); s.dot(1.4, -1.8, 'sap', 5);
        s.part('hair', (q) => { q.chain([[5, 4.2, 1.5], [1, 5, 1.4], [-2, 3, 0.9], [-2.6, 1, 0.6]]); q.chain([[5, 4.2, 1.5], [9, 5, 1.2], [11, 3, 0.7]]); });
      } });
      const flask = (s) => { s.part('sap', (q) => q.ball(0, -4, 3.2, 3), { shade: false }); s.part('linen', (q) => q.limb(0, -7, 1, 0, -9, 1), { shade: false }); s.dots([[-1, -5], [-1, -4]], 'sap', 5); };
      if (p.loose) S.at(j.nearH[0] + 13, j.nearH[1] - 3, 0.9, (s) => { flask(s); s.dots([[-5, -2], [-7, -4], [-4, 1]], 'sap', 4); });
      else if (!p.spent) near(S, j, flask, p.charge || j.ang > 2 ? -0.1 : j.ang * 0.5);
      arm(S, j, true, { skin, sleeve: 'linen', cuff: 'mushroom', glove: 'mushroom' });
    },
  },
  // The reeve: patched oilskin, wild mane, red half-cape, and Dunnock's pennies on a cord.
  hearthlord: {
    style: 'two', reach: 31, arcW: 9, arc: 'light', magic: 'light', wick: 0,
    build: { leg: 11, torso: 11.5, chest: 7.4, hip: 5, legR: 3, armR: 2.7, hand: 3.6, headX: 3, headY: -5.4, head: 1.04, stance: 5.4, upper: 7, fore: 7 },
    draw(S, j) {
      const skin = 'moss', c = j.chest, h = j.hip;
      cloak(S, j, 'russet', { w: 3, len: 3, sweep: 8, ragged: 3, folds: 3 });
      arm(S, j, false, { skin, sleeve: 'mustard', cuff: 'leather' });
      legs(S, j, { skin, cloth: 'wool', boot: 'leather', wide: 0.2 });
      torso(S, j, 'mustard', { w: 0.4, hem: 6 });
      S.line(c[0] + 3, c[1] + 1, h[0] + 3, h[1] + 5, 'mustard', 1, { over: true }).line(h[0] - 3, h[1], h[0] - 5, h[1] + 5, 'mustard', 1, { over: true });
      S.part('teal', (s) => s.poly([[h[0] - 5, h[1] + 0.6], [h[0] - 1.4, h[1]], [h[0] - 1.4, h[1] + 4], [h[0] - 5.6, h[1] + 4.4]], { bevel: 1 }), { shade: false }); S.dots([[h[0] - 6, h[1] + 1], [h[0] - 1, h[1] + 3], [h[0] - 3, h[1] - 1], [h[0] - 3, h[1] + 5]], 'linen', 5);
      belt(S, j, 'leather', { w: 0.6 });
      S.line(h[0] + 5.6, h[1] - 2, h[0] + 7, h[1] + 5, 'wood', 4); S.part('iron', (s) => s.ball(h[0] + 7.6, h[1] + 6, 2.2, 1.8), { shade: false });
      mantle(S, j, 'mosstuft', { r: 0.95 });
      S.dots([[c[0] + 1.4, c[1] + 6], [c[0] + 1.4, c[1] + 7], [c[0] + 3.6, c[1] + 6], [c[0] + 3.6, c[1] + 7]], 'mushroom', 4).dots([[c[0] + 1.4, c[1] + 6], [c[0] + 3.6, c[1] + 6]], 'mushroom', 5);
      head(S, j, { skin, nose: [4.4, 3.4, 2.8], ear: [7, 2.4], jaw: 5, tusk: 2, over: (s) => {
        tufts(s, 'hair', [[-4.4, 3, -2.3, 8, 2.4], [-5.4, 1, -1.9, 10, 2.6], [-5.4, -2, -1.45, 11, 2.8], [-4, -4.4, -0.95, 9, 2.8], [-1.5, -5.6, -0.5, 7, 2.6], [1.4, -5.8, 0.2, 5, 2.2], [3.8, -5, 0.8, 4, 1.6]]);
        s.part('iron', (q) => q.limb(-5.4, -4, 1, 5.8, -4.8, 1), { shade: false }); s.dots([[1, -5], [2, -5], [1, -4]], 'brass', 5);
      } });
      near(S, j, (s) => { // A bridge-pin the size of a door, forged into a blade.
        s.part('leather', (q) => q.limb(0, 6, 0.9, 0, -8, 0.9), { shade: false }); s.dots([[0, 7], [0, 6]], 'brass', 5);
        s.part('iron', (q) => q.limb(-4, -9, 1.2, 4, -9, 1.2), { shade: false });
        s.part('steel', (q) => q.poly([[-3, -10], [3, -10], [3.8, -24], [1.4, -29], [-3, -26]], { bevel: 2 }), { shade: false }); s.line(-1, -12, -1, -22, 'iron', 2).dots([[2, -15], [2, -20]], 'dark', 1);
      });
      arm(S, j, true, { skin, sleeve: 'mustard', cuff: 'leather', r: 0.3 });
    },
  },
};
