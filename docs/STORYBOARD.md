# Storyboard

Boards for the scenes in `src/data/story/`. Each shot fits the renderer: one pixel background (still or a slow pan), up to two portraits, a text box, fades, and simple sprite movement. The script file has the full dialogue; the line here is the one the shot exists for.

**Moods** used in the music column: `hearth` (warm, slow), `dread` (low, sparse), `march` (Parade drums), `resolve` (forward, plain), `grief` (one voice), `silence` (nothing but ambience).

**Backgrounds needed** (ids as used in the data): `kitchen_night`, `bridge_night`, `bridge_dawn`, `camp_marsh`, `marsh_road`, `toll_house_under`, `schoolhouse`, `hill_farm`, `sexton_rest`, `grange_yard`, `camp_hills`, `white_road`, `snow_line`, `barrow`, `halt_gate`, `camp_snow`, `standing_court`, `bridge_spring`, `empty_bridges`. The four bridge scenes can be palettes of one picture, and should share its framing, because the endings return to the opening shot. Also `bridge_parade` (the arrival, and the last shot of `crown`), `schoolhouse_empty` (once the children have gone), `eelmarket` (meeting Tansy) and `court_empty_dawn` (the hall after everyone is read out, or falls). A node may change the background partway through a scene.

**Visual motif:** two pennies. They appear on Dunnock's table (shot O2), on the leader's cord, in Hodd's receipts, and on the arm of the King's empty place at the end.

## Opening: the wake

| Shot | Background and movement | On screen | Action | Mood | Line |
| --- | --- | --- | --- | --- | --- |
| O1 | `bridge_night`, slow pan left to right from marsh to one lit window | Nobody | Rain. Far drums, almost too low to hear. | `dread` | "Mudwick Span. Rain, and one lamp lit." |
| O2 | `kitchen_night`, still. Dunnock on the table, two pennies beside her | Grumma | Fade in. The pot steams. | `hearth`, thin | Grumma: "Forty years. Sit. Eat." |
| O6 | Same | Pell | Cards go down beside Dunnock. Cards first, then the toll, so she can see who she has left it to. | `hearth` | Pell: "New reeve, new cards. It's custom." |

### Questionnaire

One fixed shot: `kitchen_night` cropped to the tabletop, Pell's portrait at left, a card sprite sliding up from the bottom for each question. The drums grow by one layer every two questions. After the last answer the card turns over to show the leader's type, and the window behind Pell goes white. The questions are chores and quarrels, not riddles, and nobody says what an answer means.

### Departure

| Shot | Background and movement | On screen | Action | Mood | Line |
| --- | --- | --- | --- | --- | --- |
| O3 | `kitchen_night` | Hodd, Nettle | Nettle enters from the right, wet. | `march` under | Nettle: "Drums. They're past Soakham." |
| O4 | Same, closer crop on the pennies | Grumma | She pushes the pennies across. | `silence` | Grumma: "And it has to be before those drums get here." |
| O5 | Same | None | **Choice:** say it, or wait. | `silence` | "You're paid up. Cross over." |
| O5b | `kitchen_night`; if waited, Dunnock's hand sprite moves one pixel, twice | Grumma | Grumma talks you through it. | `dread`, one note | Pell: "Her hand moved. I'd like it noted that her hand moved." |
| O7 | `bridge_parade`, white shapes crossing at the far end | Hodd | Hodd takes his post and prepares a receipt. | `march` | Hodd: "Halt. The toll is two pennies each. There appear to be four hundred of you." |
| O8 | `bridge_dawn`, pan upward | The four, small sprites on the bridge | They leave with the pot. Dob comes last and is the biggest shape on screen. | `resolve` | Dob: "I've got the pot! I went back for the pot." |

## Map 1: the Low Bridges

**Briefing** (`camp_marsh`, map sketch overlaid)

| Shot | Background and movement | On screen | Action | Mood | Line |
| --- | --- | --- | --- | --- | --- |
| B1.1 | `camp_marsh`, still | Hodd, Nettle | Hodd unrolls a map with toll rates on it. | `resolve` | Hodd: "Every town we free pays its toll to us each day." |
| B1.2 | Same | Nettle | She points at the school. | `resolve` | Nettle: "I learned to read in that building." |
| B1.3 | Same | Grumma | She ladles while she talks. | `hearth` | Grumma: "And don't march off and leave the bridge empty behind you." |

**Events** (text box over the live map, simulation paused)

| Shot | Trigger | On screen | Action | Mood | Line |
| --- | --- | --- | --- | --- | --- |
| E1.1 | First town freed | Pell | Card slides up. | `hearth` | Pell: "People give you a card when you've done them a good turn." |
| E1.2 | First nightfall | Nettle | Map tint darkens. | `dread` | Nettle: "The dead ones hit harder in the dark, and most of us don't." |
| E1.3 | Eelmarket freed | Tansy | A mossback sprite walks into the town. | `hearth` | Tansy: "Don't run. She doesn't mind you, she minds running." |
| E1.4 | Toll House Under found | `toll_house_under`, pan down the chains; Hodd, Grumma | Grumma puts the cuff down too fast. | `dread` | Grumma: "Five strokes. Somebody counting. Put it back." |

**Confrontation and aftermath**

| Shot | Background and movement | On screen | Action | Mood | Line |
| --- | --- | --- | --- | --- | --- |
| M1.1 | `schoolhouse`, still. Seven small pale sprites in order of height | Marrable, Nettle | Marrable finishes writing on the board before she turns. | `march`, soft | Marrable: "Nettle Crake. You've stopped slouching. Good." |
| M1.2 | Same | Marrable | The offer. The seven do not move. | `silence` | Marrable: "I can't lose one of them again. Could you?" |
| M1.3 | Same, after battle; slate broken | Marrable | She counts heads, still. | `grief` | Marrable: "If you mean to do it, please don't make me choose the order." |
| M1.4 | Same | None | **Choice:** the class. If paid, the seven fade one at a time, tallest first, with a gap before the last. | `grief` | "The smallest is called Bo. Bo is holding a pencil. It takes you two goes." |
| M1.5 | `schoolhouse_empty` | Marrable | **Choice:** Marrable. | `silence` | Marrable: "What does a teacher do on a Tuesday, then?" |

**Camp 1** (`camp_marsh`, night): fire flicker only. Grumma peels onions through the whole scene and asks nothing. Mood `hearth`. Closing line, Grumma: "It's a tally. He used to count us." She has said "us", and nobody picks it up except Nettle, whose portrait stays one beat too long.

## Map 2: the Turnip Hills

| Shot | Background and movement | On screen | Action | Mood | Line |
| --- | --- | --- | --- | --- | --- |
| B2.1 | `hill_farm`, slow pan over full fields at noon; pale sprites hoeing in step | Hodd | Nobody says anything for one beat. | `march`, very quiet | Hodd: "The harvest is in excellent order. I do not like it." |
| B2.2 | Same | Nettle | She has seen the white wrist strips. | `resolve` | Nettle: "Rush is with this lot. He drums." |
| E2.1 | Live map, Hollowell freed | Rush, Nettle | **Choice** if he will listen. | `silence` | Rush: "I know what you're going to say. I practised it too." |
| E2.2 | Rootmarket freed | Mump | He gives the player a bill first. | `hearth` | Mump: "I should mention I also sell to the other side. They pay late" |
| E2.3 | `sexton_rest`, still; forty neat graves, all open | Isk | Isk sweeps the edge of one. | `grief` | Isk: "They walked out of it in a quarter of an hour." |
| E2.4 | Second nightfall, live map | Dob, Grumma | A single figure crosses the map to the base, slowly. The pot is dented. | `silence` | Dob: "I kept the lid on." |
| M2.1 | `grange_yard`, still; bread stacked to the roofline | Harrow | He offers bread. He means it. | `march`, soft | Harrow: "Tell me which valley you'd like hungry." |
| M2.2 | Same, after battle | Harrow | **Choice:** the harvest. Behind him the steady keep hoeing. | `silence` | Harrow: "Say your bit, send them home." |
| M2.3 | If released: `hill_farm` at dusk, sprites lie down row by row | None | The pan covers the same fields as B2.1, now empty. | `grief` | "Row by row, they lie down in the furrows." |

**Camp 2: Dob.** The hinge of the game. `camp_hills`, night, fire low.

| Shot | On screen | Action | Mood | Line |
| --- | --- | --- | --- | --- |
| C2.1 | Grumma | Dob on a blanket beside the pot. Two pennies on the lid. | `silence` | Grumma: "He'd got to twenty-eight. He wrote them down." |
| C2.2 | Pell | Pell cannot look, then does. | `silence` | Pell: "There aren't any drums tonight. So there's time." |
| C2.3 | None | **Choice:** say the toll, or say his name again. | `silence` | "Dob Fennel." |
| C2.4a | Hodd | Paid. Hodd writes, tears off the receipt, and puts it in the fire. | `grief` | Hodd: "Received in full." |
| C2.4b | Dob, pale portrait | Called. The body sprite sits up. No music sting. | One held note | Dob: "Here." |
| C2.5b | Grumma, Isk | Grumma takes the pot from him. He lets her. | `dread` | Grumma: "That's just how he sounded. The first one." |

## Map 3: the Long White Road

| Shot | Background and movement | On screen | Action | Mood | Line |
| --- | --- | --- | --- | --- | --- |
| B3.1 | `white_road`, very slow pan along a road with no end | Hodd, Nettle | Snow. Footprints in perfect step. | `march`, far | Hodd: "There is no toll on this road. There is nobody to pay it to." |
| B3.2 | Same | Grumma | She tells it, plainly, looking at the snow. | `grief` | Grumma: "I should have said so in the marsh." |
| E3.1 | Coldkettle freed | Ottoline | She inspects the company and finds it short. | `resolve` | Ottoline: "Eleven spoons. For this many trolls. Who runs this?" |
| E3.2 | `snow_line` (the First Camp), pan along a row of empty hollows in the snow | Grumma | The pan runs longer than is comfortable. It stops at a small one. | `silence` | Grumma: "Wick was here. Between Rook and Slate." |
| E3.3 | `barrow`, still; the hill opens one eye | Olm | **Choice.** | `dread`, then comic calm | Olm: "Four hundred nights. Drums." |
| M3.1 | `halt_gate`, still, snow falling straight down | Linnet | She salutes, half a beat late. | `march`, slow | Linnet: "Osk asks you to go back. He asks nicely. He always does." |
| M3.2 | Same, after battle | Linnet | She stays kneeling. It looks comfortable. | `grief` | Linnet: "I'm not supposed to like this. Lying down." |
| M3.3 | Same | None | **Choice:** pay her up, or ask her to carry word. | `silence` | "Linnet Rook." |

**Camp 3** (`camp_snow`): the last camp. If Dob was called he stands outside the firelight holding the pot, and the player gets a second choice. Otherwise each companion says what they are doing afterward, and the plans are small. Mood `hearth`, thin.

## Finale: the Standing Court

| Shot | Background and movement | On screen | Action | Mood | Line |
| --- | --- | --- | --- | --- | --- |
| F1 | `standing_court`, pan up. Eleven hundred still figures in rows, one gap in the third row | Prim | Whispered. A name every few seconds under the dialogue. | `silence`, voices | Prim: "Please keep your voices down. He's in the K's." |
| F2 | Same, after Prim's battle | Prim, King | Prim's hourglass has broken. They still know the time. | `dread` | Prim: "He's six minutes late. He's never been late." |
| F3 | Same, throne dais with no throne | King | He stops reading, marks his place with a thumb, and looks up. | `silence` | King: "I'm sorry about Dunnock. Was it quick?" |
| F4 | Same | King, Grumma | Grumma walks past the player. | `grief` | Grumma: "You look dreadful, Osk." |
| F5 | Same | King | He asks for the player's list. It is the wrong question, asked kindly. | `march`, full | King: "How many have you lost, since the bridge? You know the number." |
| F6 | Same, after battle; King on one knee, the roll across the floor | King, Prim | He keeps saying names. He runs out of breath in the middle of one. | `silence` | King: "Somebody has to take the hour." |
| F7 | Same | None | **Choice:** the roll. Hold on the paper. | `silence` | "The next name is Wick Sedge." |

### Ending: hearth

| Shot | Background and movement | On screen | Action | Mood | Line |
| --- | --- | --- | --- | --- | --- |
| H1 | `standing_court`, doors open, warm light from the left | People from every map as small sprites | They queue, and complain about the queue. | `hearth` | Hodd: "One line, please. Have your names ready. There is no charge." |
| H2 | Same | Grumma | One small figure fades. | `grief` | Grumma: "Wick Sedge. It's your mum. You're paid up, love. Cross over. Mind the step." |
| H3 | Same, rows now mostly empty | King | He has sat on the floor. The last name is on the paper. | `silence` | King: "I never put myself down. It seemed like cheating." |
| H4 | `court_empty_dawn`, still | None | Two pennies on the step. No music for four seconds. | `silence` | "Osk Underspan. You're paid up. Cross over." |
| H5 | `bridge_spring`, pan from water up to the window of O1 | Companions as sprites | Smoke from the chimney. An argument is under way. | `hearth`, full | Grumma: "Sit. Eat." |

### Ending: crown

| Shot | Background and movement | On screen | Action | Mood | Line |
| --- | --- | --- | --- | --- | --- |
| C1 | `standing_court`, still | King | The player reads. The King sleeps before the end of the line. | `silence` | King: "Just this hour, then. Thank you." |
| C2 | Same, light changes four times | Grumma | Four hours in four fades. She waits at the door with her coat on. | `grief` | Grumma: "There's soup. It's on the table. I'm not going to say anything else." |
| C3 | Same, blue-white palette | Prim | Prim touches the player's sleeve. | `march`, soft and warm | Prim: "It's time, your majesty." |
| C4 | `bridge_parade`, the exact framing of O1, seen from the far end | Unnamed scout | Years later. One lit window. The pan now runs right to left. | `dread` | "You tell them, quite kindly, that there's room." |

### Ending: ashes

| Shot | Background and movement | On screen | Action | Mood | Line |
| --- | --- | --- | --- | --- | --- |
| A1 | `standing_court`, still | King | Paper tears. Eleven hundred sprites drop in one frame. | `silence`, hard cut | King: "Oh. You didn't let me finish." |
| A2 | `hill_farm`, evening, shapes in the furrows | None | The same happens everywhere. | `silence` | "It takes one breath, all over Murrow." |
| A3 | `standing_court` | Nettle, Hodd | Hodd has a stack of blank receipts and no names. | `grief` | Hodd: "I cannot make these out to nobody." |
| A4 | `empty_bridges`, pan left to right, no lights | None | The O1 shot with the lamp out. | `grief` to `silence` | "Mudwick Span. Rain." |
