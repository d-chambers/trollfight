<p align="center">
  <a href="https://derchambers.com/trollfight/"><img src="docs/logo.png" alt="Trollfight: Parade of the White King" width="860"></a>
</p>

# Trollfight: Parade of the White King

A real-time strategy RPG in the tradition of Ogre Battle, played in a desktop browser with a mouse. You build squads of trolls, send them across the map to free towns, and watch them fight. How you treat people decides how the story ends.

It is plain JavaScript and Canvas. There is nothing to build, and the game itself has no dependencies.

## Play

**[Play it in your browser](https://derchambers.com/trollfight/)**, on a computer with a mouse. Nothing to install.

To run it from this folder instead, you need Node.js.

```bash
npm start
```

Then open http://localhost:8080.

The game saves by itself, and the camp and the menu (Esc) offer three slots of your own. Saves live in your browser and belong to one address, so a game begun on the website is not on localhost, nor in another browser. A private window forgets them when it closes, and so does clearing the site's data.

- Click a squad, then a place to go. Click an enemy to go after it, and Shift-click to add stops on the way.
- Space stops and starts the clock. You can give orders while it is stopped.
- Press H on the map for all the controls.

The campaign is three maps and a finale, with three endings. Between them, the camp offers four optional side roads: one after the first map, one after the second and two after the third. Each closes for good when you march on. A few things are hidden here and there; `docs/SECRETS.md` gives them all away.

## Develop

```bash
npm install                      # Playwright, for the browser tests only
npx playwright install chromium
npm test                         # rules, data, art and storage
npm run test:browser             # plays the real game in a browser
GAME_URL=https://derchambers.com/trollfight/ npm run test:browser   # the same, on the published game
node tools/bot.mjs               # bots play whole campaigns and print a difficulty table
```

`tools/limited.sh` runs heavy commands under a memory and CPU cap. It uses `systemd-run`, so `npm run test:browser` needs Linux with systemd.

Read `AGENTS.md` for the rules of the repository, `docs/ARCHITECTURE.md` for how the code fits together, `docs/GDD.md` for the game rules and `docs/STORY.md` for the story.
