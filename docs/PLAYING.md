# Playing by AI

Two tools play the same rules as the real game. `tools/play.mjs` is the game in words and is all you need to play. `tools/screen.mjs` works the real screen, for testing what a player sees. Neither is part of the published site.

## In words

`node tools/play.mjs <game file> <command>`. The file is the game: keep it in `.scratch/`, and use one for each game. Time stands still between calls, so think as long as you like. Start with `new`, `new --map trial` for a full battle with an army, or `new --map stage18` for any stage with the army that is usual there; `help` lists everything.

1. `look` shows the state, what waits for a decision, and commands to go on with. `look s6`, `look millbank`, `look army`, `look shop` show more. `map` draws the land.
2. `do <order>` gives an order. `can` lists every order possible now, ready to copy; `can move s6` lists the ways of one. A refusal says why and what would work.
3. `wait event` runs time until something happens, at most a day. `wait 2` runs two hours, or less if an enemy appears or an answer is needed. In a battle use `wait round`, then change tactic, play a card, persuade a wild creature or retreat, or `wait battle` to let it run.
4. `why` explains changes of money, reputation, alignment and charisma. `log 80` repeats what happened, in full. `undo 3` takes back three calls, `retry` begins the stage again, `save name` and `load name` keep copies.

`--json` gives data, `--more` gives long lists whole. `--all` shows hidden things and marks the game for good, so leave it alone when you judge the game as a player.

What helps: read the messages marked `>>`, they are hints. Squads fight by themselves on touching. A boss wins any battle he survives, and heals on his base, so hit him again soon or with two squads. Cards decide close battles: look at the damage line before the last step. Do not send squads out just before noon, when they are paid again. Keep your main leader safe.

## Example: stage01 in twenty lines

`P` stands for `node tools/play.mjs .scratch/first.json`. What follows `#` is the answer in short.

```
P new --seed 11 --answers bbcacb   # the questions answered at once; you are in camp with squad s6
P do start stage01                 # a boat grinds up on the shingle; a scene begins
P do next                          # reads it to its end: stop at Saltern, and there is smoke over the north wood
P map                              # three places are known; the wood is in the north-west
P do move s6 8,11                  # 1.2 h away
P wait event                       # >> There is smoke over the wood, and no village on the map.
P do move s6 8,8                   # so look inside the wood
P wait event                       # a hidden place is found: Nethercote
P wait event                       # it is ours; a card, and Fenn's Company (s13) joins at the base
P do next                          # Fenn talks
P wait event                       # noon: towns pay 5588, squads cost 760
P look s13                         # five strong fighters, 2410 a noon
P do deploy s13                    # after noon, so it is paid once today
P do move s13 greywatch            # the strongest squad goes for the boss, by way of Saltern
P wait event                       # Saltern is ours on the way; another card, and the people talk
P do next                          # what they say about money is worth knowing
P wait event                       # enemy in sight: Osmer, a wizard of level 4
P wait event                       # the squads touch, and Osmer knows Fenn
P do next                          # now the battle; look at both sides and the cards
P wait battle                      # Osmer falls: VICTORY. Then do next, do leave, report
```

## The campaign

In camp `look chart` lists the stages that are open and those that are won, with the places you found there and never freed. Several stages can be open at once, and the order is yours. A stage that is won can be begun again with `do start`: the enemy's army is gone, wild creatures are not, people say other things, and some of them only now have something to give. March a squad to a place of yours to visit it. Each such journey costs a day, and reputation at every noon; `do leave` ends it.

If the enemy takes your base, `do leave` goes back to camp and the stage can be tried again; what places gave the first time they do not give twice. Only when the main leader falls is everything over, and `undo` or `retry` is left. A place marked ONLY FLIERS CAN GET THERE needs a squad whose strongest carrier flies: `look s6` says how it moves. On the isles in the sky a squad without a flier that is driven over the edge is lost.

After the last battle the game is over: `look` shows the ending, which depends on reputation, on the leader's alignment and on who and what is in the army. `new --name WYRMROCK` plays a stage of its own with a strong army.

## Bots

`tools/limited.sh node tools/bot.mjs stage07 5 normal` lets a bot play a stage five times with an army of the level that is usual there: first from a safe base, and if that fails once more straight for the boss. `tools/limited.sh node tools/bot.mjs campaign 1` plays stage after stage with one army, sparing and recruiting where it can, and prints a line for each. `node tools/bot.mjs check stage07` says what is wrong with a stage and its scenes.

## On the real screen

`node tools/screen.mjs open --seed 7` starts the game in a hidden browser that stays open between calls. `list` shows what can be clicked, with labels; `click "New game"` or `click 320,180` clicks with the real mouse, in the game's own 640x360. `type`, `key`, `move` and `drag` do the rest, and `shot` saves a picture to look at. Time stands still between calls: `frames 60` runs a second of animation, `step 120` an hour of the rules on the map, `until battle` goes to the next battle, and `live on` lets real time run. New errors are reported with every answer. Finish with `close`. Use `--as name` when somebody else has one open too.

## Reporting a bug

Run `report --note "what happened, and what should have"`. It writes `<game>.replay.json`, checks that it gives the same end state, and prints the result to copy. On the screen, `replay` saves what was played. Send the file with the exact words or a picture, and the step it happened at.

Whoever gets it runs `node tools/play.mjs .scratch/bug.json load <replay>`, with `--at <step>` for a moment before the end, and can play on from there. `verify <replay>` plays it again and compares; after a change of the rules it may differ, and says so.
