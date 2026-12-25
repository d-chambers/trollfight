// Boots the game: art, content, settings and the session, then the title.
import { initArt } from '../art/index.js';
import { initAudio, setPaused } from '../audio/index.js';
import { createSession } from '../core/session.js';
import { content } from '../data/index.js';
import * as sim from '../sim/index.js';
import { createAsk } from '../ui/ask.js';
import { createToasts } from '../ui/toasts.js';
import { battleScene } from './battle.js';
import { campScene } from './camp.js';
import { applySettings, DEFAULT_SETTINGS } from './dialogs.js';
import { defeatScene, endingScene, victoryScene } from './endings.js';
import { createFlow } from './flow.js';
import { mapScene } from './map.js';
import { questionnaireScene } from './newgame.js';
import { dialogueScene } from './story.js';
import { titleScene } from './title.js';

/** @param {any} app from src/core/app.js */
export async function start(app) {
  await initArt();
  app.content = content;
  app.session = createSession(sim, content);
  app.settings = app.storage.loadSettings(DEFAULT_SETTINGS);
  app.toasts = createToasts();
  app.ask = createAsk(app);
  app.flow = createFlow(app, {
    title: () => titleScene(app),
    camp: () => campScene(app),
    map: () => mapScene(app),
    battle: () => battleScene(app),
    dialogue: () => dialogueScene(app),
    questionnaire: () => questionnaireScene(app),
    victory: () => victoryScene(app),
    defeat: () => defeatScene(app),
    ending: () => endingScene(app),
  });
  applySettings(app);

  // Browsers allow sound only after the player does something.
  const wake = () => {
    initAudio();
    window.removeEventListener('pointerdown', wake);
    window.removeEventListener('keydown', wake);
  };
  window.addEventListener('pointerdown', wake);
  window.addEventListener('keydown', wake);
  document.addEventListener('visibilitychange', () => setPaused(document.hidden));

  app.scenes.replace(titleScene(app));
}
