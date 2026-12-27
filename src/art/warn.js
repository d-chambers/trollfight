// One warning for each name the art does not know, so that a missing picture is noticed and never fills the console.
const told = new Set();
export function warnOnce(kind, id, instead = '') {
  const key = `${kind}:${id}`;
  if (told.has(key)) return;
  told.add(key);
  console.warn(`art: unknown ${kind} "${id}"${instead && `, shown as ${instead}`}`);
}
