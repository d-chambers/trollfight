// Story scenes inside the game: the simulation walks the script, this shows it.
import { playMusic, stopMusic } from '../audio/index.js';
import { createScene } from '../ui/scene.js';
import { choiceList, createSpeech } from '../ui/speech.js';
import { confirm, menu } from './dialogs.js';

export function dialogueScene(app) {
  const speech = createSpeech(app);
  const { session, ask, flow } = app;
  let view = null;
  let playing;

  function read() {
    view = ask.dialogue();
    if (!view) return;
    const { sceneId, nodeId, line } = session.game.dialogue;
    // While choosing, the last line stays up.
    const shownLine = view.choices.length ? line - 1 : line;
    speech.say({ ...view.line, key: `${sceneId}:${nodeId}:${shownLine}` }, view.background ?? null);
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
    enter: read,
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
        });
      } else {
        ui.button({
          id: 'skip', x: 540, y: 336, w: 68, h: 15, label: 'Skip', key: 'KeyS', style: 'plain', font: 'small', tip: 'Skip to the next choice, or to the end of this scene.',
          onClick: () => confirm(app, { title: 'Skip this scene?', text: 'You will stop at the next choice, if there is one.', yes: 'Skip', no: 'Keep reading', onYes: skip }),
        });
      }
    },
    view: () => ({ line: view?.line.text, speaker: view?.line.speaker, choices: view?.choices ?? [], typed: speech.done && speech.lastPage }),
  });
}
