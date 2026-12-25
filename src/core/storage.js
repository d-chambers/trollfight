// Saves and settings. Each save is a one-line JSON header, a newline, then the JSON data.
// The previous good save of a slot is kept beside it as a backup.

const PREFIX = 'trollfight.';
const mainKey = (slot) => `${PREFIX}save.${slot}`;
const backupKey = (slot) => `${PREFIX}backup.${slot}`;
const SETTINGS_KEY = `${PREFIX}settings`;

/** FNV-1a. Detects damage, not cheating. */
function checksum(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  }
  return hash >>> 0;
}

function encode({ version, meta, savedAt, data }) {
  const body = JSON.stringify(data);
  const head = { version, savedAt, meta };
  return `${JSON.stringify({ ...head, sum: checksum(JSON.stringify(head) + body) })}\n${body}`;
}

/** @returns {{version: number, savedAt: number, meta: any, body: string} | null} null when damaged */
function decode(text) {
  const split = text.indexOf('\n');
  if (split < 0) return null;
  try {
    const { sum, ...head } = JSON.parse(text.slice(0, split));
    const body = text.slice(split + 1);
    return checksum(JSON.stringify(head) + body) === sum ? { ...head, body } : null;
  } catch {
    return null;
  }
}

/** Decode, migrate and validate. */
function restore(text, { version, migrations = {}, validate = () => [] }) {
  const save = decode(text);
  if (!save) return { ok: false, reason: 'corrupt' };
  if (save.version > version) return { ok: false, reason: 'too_new' };
  try {
    let data = JSON.parse(save.body);
    for (let v = save.version; v < version; v++) data = migrations[v](data);
    const problems = validate(data);
    if (problems.length) {
      console.warn('Save rejected:', problems);
      return { ok: false, reason: 'corrupt' };
    }
    return { ok: true, data, meta: save.meta };
  } catch (error) {
    console.warn('Save could not be read:', error);
    return { ok: false, reason: 'corrupt' };
  }
}

/** The browser's localStorage, or null where it is blocked. */
export function browserStorage() {
  try {
    const probe = `${PREFIX}probe`;
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch (error) {
    // A full store still holds saves the player can load.
    try {
      if (error?.name === 'QuotaExceededError' && window.localStorage.length) return window.localStorage;
    } catch {
      // Blocked entirely.
    }
    return null;
  }
}

/** @param {Storage|null} backend */
export function createStorage(backend) {
  const read = (key) => backend?.getItem(key) ?? null;

  return {
    available: backend !== null,

    save(slot, { version, data, meta }) {
      if (!backend) return { ok: false, reason: 'unavailable' };
      const text = encode({ version, meta, savedAt: Date.now(), data });
      const previous = read(mainKey(slot));
      if (previous && decode(previous)) {
        try {
          backend.setItem(backupKey(slot), previous);
        } catch {
          backend.removeItem(backupKey(slot)); // no room for both: the new save matters more
        }
      }
      try {
        backend.setItem(mainKey(slot), text);
        return { ok: true };
      } catch {
        return { ok: false, reason: 'full' }; // the old save is untouched
      }
    },

    load(slot, options) {
      const main = read(mainKey(slot));
      const backup = read(backupKey(slot));
      if (main === null && backup === null) return { ok: false, reason: 'empty' };
      const first = main === null ? { ok: false, reason: 'corrupt' } : restore(main, options);
      if (first.ok || first.reason === 'too_new' || backup === null) return first;
      const second = restore(backup, options);
      if (!second.ok) return first;
      // Put the good copy back, or the next save would push the bad one over it.
      try {
        backend.setItem(mainKey(slot), backup);
      } catch {
        // Full storage: the backup is still there.
      }
      return { ...second, recovered: true };
    },

    /** Every used slot, newest first. `ok: false` means only a damaged save is there. */
    list() {
      const slots = new Set();
      for (let i = 0; i < (backend?.length ?? 0); i++) {
        const match = /^trollfight\.(?:save|backup)\.(.+)$/.exec(backend.key(i));
        if (match) slots.add(match[1]);
      }
      return [...slots]
        .map((slot) => {
          const save = decode(read(mainKey(slot)) ?? '') ?? decode(read(backupKey(slot)) ?? '');
          return { slot, ok: save !== null, meta: save?.meta ?? null, savedAt: save?.savedAt ?? 0 };
        })
        .sort((a, b) => b.savedAt - a.savedAt);
    },

    remove(slot) {
      backend?.removeItem(mainKey(slot));
      backend?.removeItem(backupKey(slot));
    },

    /** Stored settings over `defaults`; unknown keys and wrong types are ignored. */
    loadSettings(defaults) {
      const settings = { ...defaults };
      try {
        const stored = JSON.parse(read(SETTINGS_KEY) ?? '{}') ?? {};
        for (const key of Object.keys(defaults)) {
          if (typeof stored[key] === typeof defaults[key]) settings[key] = stored[key];
        }
      } catch {
        // Damaged settings are not worth telling the player about.
      }
      return settings;
    },

    saveSettings(settings) {
      try {
        backend?.setItem(SETTINGS_KEY, JSON.stringify(settings));
      } catch {
        // Full storage is reported when saving the game.
      }
    },
  };
}
