// The page before a stage: what it is about, while its land is being painted.
import { getBackground, getMarker, prepare, timeOf } from '../art/index.js';
import { blit } from '../core/draw.js';
import { portraitId } from '../ui/figure.js';
import { bar, dim } from '../ui/paint.js';
import { createScene } from '../ui/scene.js';
import { drawLine } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { visitText } from '../ui/words.js';
import { createMapView } from './mapview.js';

/** @param {() => any} next makes the map, which finds its view in `app.mapView` */
export function loadingScene(app, next) {
  const { ask, content, flow, session } = app;
  const { map } = session.game;
  const def = content.maps[map.id];
  let painted = false;
  let most = 1;

  function drawAhead() {
    const { warmer } = app;
    app.mapView = createMapView(app);
    const fields = prepare({ fields: [[ask.terrain(def.sites.find(({ type, owner }) => type === 'base' && owner === 'player')), timeOf(ask.clock().hour)]] });
    Promise.all([app.mapView.load(), fields]).then(() => { painted = true; });
    for (const squad of Object.values(session.game.squads)) {
      const look = ask.look(ask.unit(squad.leaderId));
      for (let frame = 0; frame < 4; frame++) for (const facing of ['front', 'back']) warmer.add(`marker:${look}:${facing}:${frame}`, () => getMarker(look, { side: 'player', role: ask.isMain(squad.id) ? 'leader' : null, facing, frame }));
      for (const { unitId } of squad.members) warmer.fighter(ask.look(ask.unit(unitId)), 'player');
    }
    for (const { members, boss } of def.enemies) {
      for (const { class: id, character, leader } of members) {
        const look = character ? portraitId({ character, class: content.characters[character].class }) : id;
        if (leader) for (let frame = 0; frame < 4; frame++) warmer.add(`foe:${look}:${frame}`, () => getMarker(look, { side: 'enemy', role: boss ? 'boss' : null, facing: 'front', frame }));
        warmer.fighter(look, 'enemy');
      }
    }
    for (const scene of [def.intro, def.outro]) {
      for (const node of Object.values(content.story.scenes[scene]?.nodes ?? {})) {
        for (const { speaker, mood } of node.lines) if (speaker && speaker !== 'leader') warmer.portrait(portraitId({ character: speaker, class: content.characters[speaker].class ?? 'fighter' }), ask.sideOf(speaker), mood);
      }
    }
    most = Math.max(1, warmer.left);
  }
  const ready = () => painted && app.warmer.left < most * 0.35; // the rest is drawn while the map runs
  const begin = () => {
    if (!ready()) return;
    app.scenes.replace(next());
    flow.next();
  };

  return createScene(app, {
    name: 'loading',
    opaque: true,
    music: 'camp',
    enter: drawAhead,
    update() {
      app.warmer.run(12);
    },
    view: () => ({ ready: ready() }),
    resync() {
      if (session.game?.map?.id === def.id) flow.turnTo(next());
      else flow.turnTo();
    },
    under(ctx) {
      blit(ctx, getBackground('title_empty'), 0, 0);
      dim(ctx, 0.45);
    },
    late(event) {
      if (event.type === 'keydown' && ['Space', 'Enter'].includes(event.code) && !event.repeat) begin();
    },
    build(ui) {
      ui.paint((ctx) => drawLine(ctx, def.name, 320, 64, { font: 'title', align: 'center', color: '#dfe8ff', shadow: '#0b1030' }));
      const box = ui.window(130, 112, 380, 152);
      ui.block(map.revisit ? visitText(def) : def.briefing, box.x + 6, box.y + 6, box.w - 12);
      ui.rule(box.x, box.y + 50, box.w);
      ui.text('To do', box.x + 6, box.y + 58, { color: C.label });
      const goals = map.revisit ? [{ text: 'Nothing. Leave whenever you like.' }] : ask.goals();
      goals.forEach(({ text }, i) => ui.text(text, box.x + 96, box.y + 58 + i * 16, { color: C.gold, w: 260 }));
      ui.text('In time', box.x + 6, box.y + 78, { color: C.label });
      ui.text(map.revisit ? 'Staying past a noon costs reputation.' : `Within ${def.deadline} noons, or reputation falls.`, box.x + 96, box.y + 78, { w: 260 });
      ui.text('Lost if', box.x + 6, box.y + 98, { color: C.label });
      ui.text(map.revisit ? 'Nothing can be lost here.' : `${session.game.leaderName} falls, or your base is taken.`, box.x + 96, box.y + 98, { w: 260 });
      ui.paint((ctx) => bar(ctx, 230, 284, 180, 6, painted ? most - app.warmer.left * 0.6 : (most - app.warmer.left) * 0.6, most * 0.79, C.exp));
      ui.button({ id: 'begin', x: 250, y: 300, w: 140, h: 22, label: ready() ? 'Begin' : 'Drawing the land', style: 'primary', disabled: ready() ? false : 'The land is still being drawn.', onClick: begin });
    },
  });
}
