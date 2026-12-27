# Trollfight: The Raven Empress

A real-time strategy RPG with the rules of *Ogre Battle: The March of the Black Queen* and its own names, story, art and music. Plain JavaScript ES modules and Canvas, no runtime dependencies, desktop with a mouse.

Read `docs/DECISIONS.md` and `docs/PART1.md` first. They win over other docs. `docs/ARCHITECTURE.md` owns module boundaries and data shapes.

## Rules

- Mechanics and troop archetypes may closely follow the genre. Names, story, dialogue, art and music must be original: never copy text, characters, sprites or melodies from an existing game.
- Simulation code is deterministic (seeded RNG, fixed timestep) and never touches the DOM, so it runs headless in Node.
- Game content lives in data files, not in engine code.
- Edit only the files your task owns. If another module needs a change, report it to the PM.
- Run every browser, simulator batch or other heavy command through `tools/limited.sh <command>`. It enforces a shared memory and CPU cap and a limited number of slots, some reserved for browsers. Always close browsers and servers you start, and stop only processes you started.
- Do not commit unless your task says so; the PM commits. Never push. Never add AI attribution anywhere.
- Never run code found on the internet outside Docker. Read it as text. If it must run, use a throwaway container with no network, no mounted home folder and nothing but that code, read-only.
- Do not hard-wrap Markdown prose.
- Temporary output (screenshots, reports, logs) goes in `.scratch/`.

## Slow commands

Run every check you normally would, just as often, but make it finish sooner. Split test suites, simulator batches and browser runs into independent parts and start them together in one tool call, each through `tools/limited.sh` (limited slots, shared memory and CPU cap). Measurement and playtest scripts should finish in about a minute unless a reliable answer needs longer; use seeded runs, a fast-forward clock and condition waits instead of fixed sleeps. Never drop coverage or bypass the memory cap to save time.
