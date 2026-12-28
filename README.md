<p align="center">
  <img src="docs/logo.png" alt="Trollfight: The Raven Empress" width="860">
</p>

# Trollfight: The Raven Empress

A real-time strategy RPG that follows the rules of *Ogre Battle: The March of the Black Queen* closely, with its own names, story, art and music. Lead squads across the land, free its towns, and mind what people think of you.

It is plain JavaScript and Canvas. There is nothing to build, and the game itself has no dependencies.

The whole campaign is playable: 25 stages, five optional lands, 18 people who may join you, and 13 endings, on Easy, Normal or Hard. A trial battle with a ready army is on the title screen.

## Play

You need a computer with a mouse, and Node.js.

```bash
npm start
```

Then open http://localhost:8080. The published game is at https://derchambers.com/trollfight/.

- Click a squad, then a place to go. A right click orders a march too.
- Space stops and starts the clock. You can give orders while it is stopped.
- Hold the mouse over a button to see what it does and its key.

The game saves in your browser, for one address only. The arrow beside a saved game downloads it as a file, which Load can open on another computer.

## Develop

```bash
npm install                      # Playwright, for the browser tests only
npx playwright install chromium
npm test                         # rules, data, art and storage
npm run test:browser             # plays the real game in a browser
BROWSER=firefox npm run test:browser      # the same in Firefox
GAME_URL=https://derchambers.com/trollfight/ npm run test:browser   # the same, on the published game
node tools/bot.mjs trial 12 normal   # a bot plays twelve battles and prints how they went
npm run play -- .scratch/my.json new   # the game in words, for AI players; see docs/PLAYING.md
```

`tools/limited.sh` runs heavy commands under a memory and CPU cap. It uses `systemd-run`, so `npm run test:browser` needs Linux with systemd.

Read `AGENTS.md` for the rules of the repository, `docs/DECISIONS.md` for what the game must be, `docs/ARCHITECTURE.md` for how the code fits together, `docs/GDD.md` for the game rules and `docs/ART.md` for adding art. The earlier troll game is kept under the tag `troll-version`.
