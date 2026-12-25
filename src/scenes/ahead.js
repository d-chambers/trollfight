// Full-screen pictures take a moment to draw. This says which ones are coming, so they can be drawn before they are wanted.
import { prepareBackgrounds } from '../art/index.js';

/** The pictures of a scene, in the order they are met. */
const picturesOf = ({ background, nodes }) => [background, ...Object.values(nodes).map((node) => node.background)].filter(Boolean);

export const prepareScene = (content, sceneId) => prepareBackgrounds(picturesOf(content.story.scenes[sceneId]));

/** The fields of battle on a map, and the first picture of each scene that may open there. */
export function prepareMap(content, def) {
  const ground = new Set(def.terrain.flatMap((row) => [...row]));
  const fields = Object.values(content.terrain).filter(({ char }) => ground.has(char)).map(({ backdrop }) => backdrop);
  const scenes = [...JSON.stringify([def.events, def.sites, def.outro]).matchAll(/"sceneId":"(\w+)"/g)].map(([, id]) => id);
  prepareBackgrounds([...fields, ...[...scenes, def.outro].map((id) => content.story.scenes[id] && picturesOf(content.story.scenes[id])[0]).filter(Boolean)]);
}
