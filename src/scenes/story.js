// Story scenes inside the game: the simulation walks the script, this shows it.
import { playMusic, stopMusic } from '../audio/index.js';
import { createScene } from '../ui/scene.js';
import { choiceList, createSpeech } from '../ui/speech.js';
import { prepareScene } from './ahead.js';
import { confirm, menu } from './dialogs.js';

/** The player knows what Skip does. */
let told = false;

export function dialogueScene(app) {
  const speech = createSpeech(app);
  const { session, ask, flow } = app;
  let view = null;
  let key = '';
  let playing;
  let scenery = null;
  /** Asked once while the game is open, and only where a choice may be ahead. */
  const asks = () => !told && Object.values(app.content.story.scenes[session.game.dialogue.sceneId].nodes).some(({ choices = [] }) => choices.length > 0);

  function read() {
    const last = view;
    view = ask.dialogue();
    if (!view) return;
    const { sceneId, nodeId, line } = session.game.dialogue;
    // While choosing, the last line that was said stays up, wherever it came from. Said twice on purpose, it is typed twice.
    const stays = view.choices.length > 0 && last?.line.text === view.line.text && last.line.speaker === view.line.speaker;
    if (!stays) key = `${sceneId}:${nodeId}:${line}`;
    // A lesson has no scenery of its own. After a scene that had some, that stays up; otherwise the map shows through.
    scenery = view.background ?? scenery;
    speech.say({ ...view.line, key }, scenery);
    if (view.music !== playing) {
      playing = view.music;
      if (playing) playMusic(playing);
      else if (playing === null && view.background) stopMusic();
    }
  }
  function after() {
    flow.pump();
    if (session.activity() === 'dialogue') read();
    else flow.sync();
  }
  const choosing = () => view.choices.length > 0 && speech.done && speech.lastPage;
  function next() {
    if (!speech.press() || view.choices.length) return;
    session.issue({ type: 'dialogueNext' });
    after();
  }
  function skip() {
    const { sceneId } = session.game.dialogue;
    const reading = () => session.activity() === 'dialogue' && session.game.dialogue.sceneId === sceneId;
    while (reading() && !ask.dialogue().choices.length) session.issue({ type: 'dialogueNext' });
    after();
    if (reading()) while (!choosing()) speech.press();
  }

  return createScene(app, {
    name: 'dialogue',
    toasts: false,
    opaque: Boolean(ask.dialogue()?.background),
    enter() {
      prepareScene(app.content, session.game.dialogue.sceneId);
      read();
    },
    resync() {
      if (session.activity() === 'dialogue') read();
      else flow.sync();
    },
    back: () => menu(app),
    update: (dt) => speech.update(dt),
    under: (ctx) => speech.drawBackground(ctx),
    build(ui) {
      if (!view) return;
      const choices = choosing();
      ui.hot({ id: 'next', x: 0, y: 0, w: 640, h: 360, label: 'Continue', focusable: false, sfx: null, key: ['Space', 'Enter', 'NumpadEnter'], onClick: next });
      speech.build(ui, { choices });
      if (choices) {
        choiceList(ui, view.choices, (choice) => {
          session.issue({ type: 'dialogueChoose', choiceId: choice.id });
          after();
          flow.autosave();
        }, speech.sides);
      } else {
        ui.button({
          id: 'skip', x: 540, y: 336, w: 68, h: 15, label: 'Skip', key: 'KeyS', style: 'plain', font: 'small', tip: 'Skip to the next choice, or to the end of this scene.',
          onClick() {
            if (!asks()) return skip();
            confirm(app, {
              title: 'Skip this scene?', text: 'You will stop at the next choice, if there is one. This is only asked once.', yes: 'Skip', no: 'Keep reading',
              onYes() {
                told = true;
                skip();
              },
            });
          },
        });
      }
    },
    view: () => ({ line: view?.line.text, speaker: view?.line.speaker, scenery, choices: view?.choices ?? [], typed: speech.done && speech.lastPage }),
  });
}
