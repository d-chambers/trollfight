// Saves and settings. Each save is a one-line JSON header, a newline, then the JSON data; for a game on a map, another
// newline and the JSON of the game as it was at the start of that map.
// The previous good save of a slot is kept beside it as a backup.

const PREFIX = 'raven.';
const mainKey = (slot) => `${PREFIX}save.${slot}`;
const backupKey = (slot) => `${PREFIX}backup.${slot}`;
const SETTINGS_KEY = `${PREFIX}settings`;
/** Which tab may save. */
const OWNER_KEY = `${PREFIX}tab`;

/** FNV-1a. Detects damage, not cheating. */
function checksum(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  }
  return hash >>> 0;
}

function encode({ version, meta, savedAt, data, start }) {
  const body = JSON.stringify(data) + (start ? `\n${JSON.stringify(start)}` : '');
  const head = { version, savedAt, meta };
  return `${JSON.stringify({ ...head, sum: checksum(JSON.stringify(head) + body) })}\n${body}`;
}

/** @returns {{version: number, savedAt: number, meta: any, data: string, start?: string} | null} null when damaged */
function decode(text) {
  const split = text.indexOf('\n');
  if (split < 0) return null;
  try {
    const { sum, ...head } = JSON.parse(text.slice(0, split));
    const body = text.slice(split + 1);
    if (checksum(JSON.stringify(head) + body) !== sum) return null;
    const [data, start] = body.split('\n');
    return { ...head, data, start };
  } catch {
    return null;
  }
}

/** Decode, migrate and validate. */
function restore(text, { version, migrations = {}, validate = () => [] }) {
  const save = decode(text);
  if (!save) return { ok: false, reason: 'corrupt' };
  if (save.version > version) return { ok: false, reason: 'too_new' };
  const parse = (json) => {
    try {
      let data = JSON.parse(json);
      for (let v = save.version; v < version; v++) data = migrations[v](data);
      const problems = validate(data);
      if (!problems.length) return data;
      console.warn('Save rejected:', problems);
    } catch (error) {
      console.warn('Save could not be read:', error);
    }
    return null;
  };
  const data = parse(save.data);
  if (data === null) return { ok: false, reason: 'corrupt' };
  return { ok: true, data, start: save.start ? parse(save.start) : null, meta: save.meta, savedAt: save.savedAt };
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

const reasonFor = (error) => (error?.name === 'QuotaExceededError' ? 'full' : 'unavailable');

/** @param {Storage|null} backend */
export function createStorage(backend) {
  const read = (key) => backend?.getItem(key) ?? null;
  /** @returns {'full'|'unavailable'|null} why it was not written; what was there before then stays */
  function write(key, text) {
    try {
      backend.setItem(key, text);
      return null;
    } catch (error) {
      return reasonFor(error);
    }
  }
  /** Permission to use storage can be taken away at any time. */
  function guard(work, blocked) {
    try {
      return work();
    } catch {
      return blocked;
    }
  }
  // Always the same length, so that a tab can take over from another even when storage is full.
  const tab = String(Math.random()).slice(2, 12).padEnd(10, '0');
  const elsewhere = () => guard(() => ![null, tab].includes(read(OWNER_KEY)), false);
  /** @returns {'full'|'unavailable'|null} why this tab could not be recorded as the one that saves */
  const claim = () => (backend ? write(OWNER_KEY, tab) : 'unavailable');

  const storage = {
    get available() {
      return backend !== null && guard(() => {
        read(OWNER_KEY);
        return true;
      }, false);
    },

    /** Make this the tab that saves. Any other tab can no longer. Without room, `save` tries again. */
    claim: () => void claim(),
    /** False when another tab has claimed the saves. */
    get owned() {
      return !elsewhere();
    },
    /** Call back when another tab has claimed the saves. */
    onTaken(callback) {
      window.addEventListener('storage', ({ key }) => {
        if (key === OWNER_KEY && elsewhere()) callback();
      });
    },

    /**
     * `start` is the game at the start of its map, for trying again. `migrations` and `validate` tell whether the save
     * being replaced is worth keeping as the backup.
     */
    save(slot, { version, data, meta, start = null, migrations, validate }) {
      if (!backend) return { ok: false, reason: 'unavailable' };
      return guard(() => {
        if (elsewhere()) return { ok: false, reason: 'elsewhere' };
        // Unless the tab that saves is on record, two could overwrite each other.
        const refused = read(OWNER_KEY) === tab ? null : claim();
        if (refused) return { ok: false, reason: refused };
        const text = encode({ version, meta, savedAt: Date.now(), data, start });
        const previous = read(mainKey(slot));
        const loads = (json) => json !== null && restore(json, { version, migrations, validate }).ok;
        const sound = loads(previous);
        const drop = () => backend.removeItem(backupKey(slot)); // no room for both: the new save matters more
        if (sound && write(backupKey(slot), previous) === 'full') drop();
        let reason = write(mainKey(slot), text);
        if (sound && reason === 'full') {
          drop();
          reason = write(mainKey(slot), text);
        }
        return reason ? { ok: false, reason } : { ok: true };
      }, { ok: false, reason: 'unavailable' });
    },

    /** The newest sound copy in a slot. Changes nothing. */
    read: (slot, options) => guard(() => {
      const main = read(mainKey(slot));
      const backup = read(backupKey(slot));
      if (main === null && backup === null) return { ok: false, reason: 'empty' };
      const first = main === null ? { ok: false, reason: 'corrupt' } : restore(main, options);
      if (first.ok || first.reason === 'too_new' || backup === null) return first;
      const second = restore(backup, options);
      return second.ok ? { ...second, recovered: true } : first;
    }, { ok: false, reason: 'unavailable' }),

    load(slot, options) {
      const result = storage.read(slot, options);
      // Put the good copy back. If there is no room, the backup is still there.
      if (result.recovered) guard(() => write(mainKey(slot), read(backupKey(slot))));
      return result;
    },

    /** A game as the text of a save file. */
    pack: ({ version, data, meta, start = null, savedAt = Date.now() }) => encode({ version, meta, savedAt, data, start }),
    /** The game in the text of a save file, as `read` gives it. */
    unpack: (text, options) => restore(text, options),

    /** Every used slot, newest first. `ok: false` means only a damaged save is there. */
    list: () => guard(() => {
      const slots = new Set();
      for (let i = 0; i < (backend?.length ?? 0); i++) {
        const match = /^raven\.(?:save|backup)\.(.+)$/.exec(backend.key(i));
        if (match) slots.add(match[1]);
      }
      return [...slots]
        .map((slot) => {
          const save = decode(read(mainKey(slot)) ?? '') ?? decode(read(backupKey(slot)) ?? '');
          return { slot, ok: save !== null, meta: save?.meta ?? null, savedAt: save?.savedAt ?? 0 };
        })
        .sort((a, b) => b.savedAt - a.savedAt);
    }, []),

    remove(slot) {
      guard(() => {
        backend?.removeItem(mainKey(slot));
        backend?.removeItem(backupKey(slot));
      });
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
      if (backend) write(SETTINGS_KEY, JSON.stringify(settings)); // a failure is reported when saving the game
    },
  };
  return storage;
}
