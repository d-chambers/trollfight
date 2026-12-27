// Plays through the text interface as a program outside it would: only commands and what they print.
import { execFile, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SCRIPT = path.join(ROOT, 'tools/play.mjs');

/** A game file in a folder of its own, removed after the test. */
export function table(t) {
  const folder = mkdtempSync(path.join(tmpdir(), 'raven-play-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const file = path.join(folder, 'game.json');
  /** Runs one command. `words` is a list, or a line without quotes in it. */
  function tryOut(words) {
    const list = Array.isArray(words) ? words : words.split(' ');
    try {
      return { ok: true, text: execFileSync(process.execPath, [SCRIPT, file, ...list], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) };
    } catch (error) {
      if (error.stderr) throw new Error(`${list.join(' ')} broke:\n${error.stderr}`);
      return { ok: false, text: error.stdout };
    }
  }
  return {
    folder, file, tryOut,
    /** Runs a command that has to work. */
    play(words) {
      const { ok, text } = tryOut(words);
      if (!ok) throw new Error(`${words} was refused:\n${text}`);
      return text;
    },
    json: (words) => JSON.parse(tryOut([...words.split(' '), '--json']).text),
    /** Runs without waiting for others. */
    start: (words) => new Promise((resolve) => { execFile(process.execPath, [SCRIPT, file, ...words.split(' ')], (error, stdout, stderr) => resolve({ ok: !error, text: stdout, stderr })); }),
    book: () => JSON.parse(readFileSync(file, 'utf8')),
  };
}

/** The commands an answer offers, without the program and the file before them. */
export const offers = (text) => [...text.matchAll(/^ {2}node \S+ \S+ (.*?)(?: {3}# .*)?$/gm)].map(([, words]) => words);
