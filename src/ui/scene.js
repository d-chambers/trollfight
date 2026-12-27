// Turns a description of a screen into a scene for the platform's scene stack.
import { playMusic, playSfx } from '../audio/index.js';
import { SFX } from './sound.js';
import { cutText } from './text.js';
import { createUi } from './ui.js';

const FADE = 0.25;

/**
 * @param {Object} app
 * @param {Object} spec
 * @param {string} spec.name
 * @param {(ui: ReturnType<typeof createUi>) => void} spec.build     the whole interface, rebuilt constantly
 * @param {(ctx: CanvasRenderingContext2D, ui: any) => void} [spec.under]  drawn first
 * @param {(ctx: CanvasRenderingContext2D, ui: any) => void} [spec.over]   drawn above the widgets
 * @param {() => boolean} [spec.moving]  whether it moves although something lies over it
 * @param {boolean} [spec.steady]       a double click that closed something above does nothing here
 * @param {boolean} [spec.opaque]       hides the scenes below
 * @param {boolean} [spec.fades]        comes in with a short fade, as opaque scenes always do
 * @param {string} [spec.music]
 * @param {{top?: number, x?: number, shown?: number, hides?: (box: any) => boolean, overWindows?: boolean, overAll?: boolean}|false} [spec.toasts]  where messages appear; false keeps them for the next scene
 * @param {(params: any) => void} [spec.enter]
 * @param {(dt: number, ui: any) => void} [spec.update]
 * @param {() => void} [spec.back]      right click or Escape
 * @param {(event: import('../core/types.js').InputEvent, ui: any) => boolean|void} [spec.early]  before widgets; true to keep the event
 * @param {(event: import('../core/types.js').InputEvent, ui: any) => void} [spec.late]           events no widget used
 */
export function createScene(app, spec) {
  const ui = createUi(app, { toast: (text, kind) => app.toasts.add(text, kind) });
  let hidden = false;
  let covered = false;
  let fade = 0;
  // Windows over another scene keep only complaints, so nothing covers what is being read.
  const toastSpot = spec.toasts ?? (spec.opaque ? { overWindows: true } : { only: 'bad' }); // some pages are all windows
  const fades = spec.fades ?? spec.opaque;
  const isTop = () => app.scenes.top === scene;
  let built = -1; // the state of the game that the interface was last built from
  const rebuild = () => {
    built = app.session.changes;
    ui.rebuild(spec.build);
  };
  const refresh = () => {
    if (isTop()) rebuild();
  };

  const scene = {
    name: spec.name,
    opaque: spec.opaque ?? false,
    ui,
    enter(params) {
      if (fades) fade = FADE;
      if (spec.opaque) app.toasts.settle(); // news of the last page has no place on this one
      if (spec.music) playMusic(spec.music);
      spec.enter?.(params, ui);
      refresh();
    },
    exit: () => spec.exit?.(),
    covered() {
      covered = true;
      fade = 0; // Time stands still down here, so a half-done fade would hide the scene.
      spec.covered?.();
      rebuild(); // what is over must not lie on a window that is gone
    },
    uncovered(result) {
      covered = false;
      if (hidden && fades) fade = FADE; // back from another page, not from a window
      hidden = false;
      ui.forgetHover();
      if (spec.opaque) app.toasts.settle();
      if (spec.music) playMusic(spec.music);
      spec.uncovered?.(result, ui);
      refresh();
    },
    hide() {
      hidden = true;
    },
    onInput(event) {
      if (spec.steady && ui.isStray(event)) return;
      if (spec.early?.(event, ui) || ui.handle(event)) return refresh();
      const back = (event.type === 'down' && event.button === 2) || (event.type === 'keydown' && event.code === 'Escape' && !event.repeat);
      if (back && spec.back) {
        playSfx(SFX.back);
        spec.back(ui, event);
      } else spec.late?.(event, ui);
      refresh();
    },
    update(dt) {
      fade = Math.max(0, fade - dt);
      ui.update(dt);
      spec.update?.(dt, ui);
      refresh();
      if (toastSpot && isTop()) app.toasts.update(dt, toastSpot, (box) => ui.isFree(box, toastSpot));
    },
    draw(ctx) {
      if (hidden) return;
      // While something over this scene changes the game, as talk does, squads and people in it can vanish: never draw them from memory.
      if (covered && (built !== app.session.changes || spec.moving?.())) rebuild();
      spec.under?.(ctx, ui);
      ui.draw(ctx);
      spec.over?.(ctx, ui);
      if (!covered) {
        if (toastSpot) app.toasts.draw(ctx, toastSpot);
        ui.drawTop(ctx);
      }
      if (fade > 0) {
        ctx.save();
        ctx.globalAlpha = fade / FADE;
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, 640, 360);
        ctx.restore();
      }
    },
    targets: () => ui.targets(),
    view: () => ({ ...spec.view?.(), toasts: app.toasts.texts, toastBoxes: app.toasts.boxes, cut: [...cutText], tooltip: ui.tooltip }),
    resync() {
      spec.resync?.();
      refresh();
    },
  };
  return scene;
}

/** Put a scene on top. Scenes it fully hides stop drawing. */
export function open(app, scene, params) {
  if (scene.opaque) app.scenes.top?.hide?.();
  app.scenes.push(scene, params);
}
