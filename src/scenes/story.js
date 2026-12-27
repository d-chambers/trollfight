// People talking: over the map, or over a picture of its own.
import { getBackground } from '../art/index.js';
import { playMusic, playSfx } from '../audio/index.js';
import { blit } from '../core/draw.js';
import { portrait, portraitId } from '../ui/figure.js';
import { dim, speechFrame } from '../ui/paint.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { answers, createSpeech, SPEECH } from '../ui/speech.js';

export function storyScene(app) {
  const { ask, content, flow, session } = app;
  const speech = createSpeech(app);
  /** Who has spoken in this scene, the player always on the left. */
  let cast = [];
  let sceneId = null;
  let done = false;

  const unitOf = (speaker) => {
    const { units, leaderId } = session.game;
    if (speaker === 'leader') return units[leaderId];
    return { character: speaker, class: content.characters[speaker]?.class ?? 'fighter' };
  };
  const nameOf = (speaker) => (speaker === 'leader' ? session.game.leaderName : content.characters[speaker]?.name ?? '');

  /** Follows the conversation, or closes when it is over. */
  function follow() {
    const view = ask.dialogue();
    if (!view) {
      if (done) return;
      done = true;
      app.scenes.pop();
      return;
    }
    if (view.sceneId !== sceneId) {
      sceneId = view.sceneId;
      cast = [];
      if (view.music) playMusic(view.music === 'briefing' ? 'camp' : view.music);
    }
    const { speaker, text, mood } = view.line;
    const { nodeId, line } = session.game.dialogue;
    if (speaker) {
      const others = cast.filter((one) => one.speaker !== speaker && (one.speaker === 'leader') !== (speaker === 'leader'));
      cast = [...others, { speaker, mood }];
    }
    speech.say({ key: `${sceneId}:${nodeId}:${view.choices.length ? line - 1 : line}`, speaker, name: speaker ? nameOf(speaker) : undefined, text });
  }
  function act(command) {
    session.issue(command);
    flow.pump();
    follow();
  }
  function goOn() {
    if (!speech.press()) return;
    if (ask.dialogue()?.choices.length === 0) {
      playSfx(SFX.move);
      act({ type: 'dialogueNext' });
    }
  }
  /** To the next choice, or to the end. */
  function skip() {
    while (session.activity() === 'dialogue' && ask.dialogue().sceneId === sceneId && ask.dialogue().choices.length === 0) session.issue({ type: 'dialogueNext' });
    flow.pump();
    follow();
  }

  return createScene(app, {
    name: 'story',
    toasts: false,
    enter: follow,
    exit: () => flow.autosave(),
    update: (dt) => speech.update(dt),
    under(ctx) {
      const background = ask.dialogue()?.background?.replace(/^bg_/, '');
      if (background) blit(ctx, getBackground(background === 'opening' ? 'title_empty' : background), 0, 0);
      else dim(ctx, 0.3);
      const seen = cast.filter(({ speaker }) => unitOf(speaker));
      seen.forEach(({ speaker, mood }) => {
        const speaking = ask.dialogue()?.line.speaker === speaker;
        const x = seen.length === 1 ? 256 : speaker === 'leader' ? 96 : 416;
        portrait(ctx, portraitId(unitOf(speaker)), x, 84, { size: 128, side: speaker === 'leader' || speaker === 'aldous_fenn' ? 'player' : 'enemy', mood, alpha: speaking ? 1 : 0.6 });
      });
    },
    late(event) {
      if (event.type === 'up' || (event.type === 'keydown' && ['Space', 'Enter', 'NumpadEnter'].includes(event.code) && !event.repeat)) goOn();
    },
    back: goOn,
    view: () => ({ sceneId, done: speech.done, line: ask.dialogue()?.line ?? null }),
    resync: follow,
    build(ui) {
      const view = session.game && ask.dialogue();
      if (!view) return;
      const choosing = view.choices.length > 0 && speech.done && speech.lastPage;
      speech.build(ui, { waits: !choosing });
      if (choosing) {
        const h = view.choices.length * 20 + 12;
        const y = SPEECH.y - h - 3;
        ui.paint((ctx) => speechFrame(ctx, 140, y, 360, h));
        answers(ui, view.choices, { x: 148, y: y + 6, w: 344, onPick: ({ id }) => act({ type: 'dialogueChoose', choiceId: id }) });
      }
      if (view.choices.length === 0) ui.button({ id: 'skip', x: SPEECH.x + SPEECH.w - 62, y: SPEECH.y + SPEECH.h + 4, w: 62, h: 17, label: 'Skip', style: 'plain', onClick: skip });
      if (!choosing) ui.hot({ id: 'next', x: SPEECH.x, y: SPEECH.y, w: SPEECH.w, h: SPEECH.h, label: 'Go on', sfx: null, onClick: goOn, focusable: false });
    },
  });
}
