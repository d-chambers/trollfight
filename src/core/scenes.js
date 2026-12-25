// A stack of scenes. All are drawn, bottom first; only the top one updates and gets input.

/** @typedef {import('./types.js').Scene} Scene */

export function createSceneManager() {
  /** @type {Scene[]} */
  const stack = [];
  const top = () => stack[stack.length - 1] ?? null;

  return {
    get top() {
      return top();
    },
    get names() {
      return stack.map((scene) => scene.name);
    },
    /** Remove every scene and start this one. @param {Scene} scene */
    replace(scene, params) {
      while (stack.length) stack.pop().exit?.();
      stack.push(scene);
      scene.enter?.(params);
    },
    /** Put a scene on top, such as a menu or dialogue. @param {Scene} scene */
    push(scene, params) {
      top()?.covered?.();
      stack.push(scene);
      scene.enter?.(params);
    },
    /** Close the top scene and hand `result` to the one below. */
    pop(result) {
      if (stack.length < 2) throw new Error('Cannot pop the last scene; use replace');
      stack.pop().exit?.();
      top().uncovered?.(result);
    },
    /** @param {import('./types.js').InputEvent[]} events */
    update(dt, events) {
      for (const event of events) top()?.onInput?.(event);
      top()?.update?.(dt);
    },
    draw(ctx) {
      for (const scene of stack) scene.draw?.(ctx);
    },
  };
}
