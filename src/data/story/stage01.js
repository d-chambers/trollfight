// Greywatch Keep: the seer's test, and a lesson at each place.
import { ask, talk } from './scenes.js';

export const scenes = [
  talk('stage01_arrival', [
    [null, 'The boat grinds up on the shingle. Beyond the bay, on the far horn of the land, one window is lit in the keep of Greywatch.'],
    [null, 'An old soldier wades out to take the rope. "They told us to expect a leader," he says. "You will do until we know better."'],
    [null, '"Pick your squad, and point to where it should go. It finds the way by itself. The road is quicker than the hills, and the hills are quicker than the sea."'],
    [null, '"Stop at Saltern on the way. They know how the world works. And there has been smoke over the north wood since this morning. We have no village there."'],
  ], { music: 'camp' }),
  talk('stage01_saltern', [
    [null, 'The salt boilers put down their rakes. Somebody finds the old flag of Averne, and somebody else finds the right way up.'],
    [null, '"Now listen, because nobody told the last lot. At noon every town you hold sends you money. At noon every squad you have out wants its pay."'],
    [null, '"Bring back a squad that has nothing to do. That is half of war. The other half is not losing the town behind you."'],
    [null, '"And people talk. Send us kind soldiers and the whole country hears of it. Send brutes, and it hears that too."'],
    [null, '"The card is yours. You get one wherever you are welcome for the first time. Play it in a battle that is going badly."'],
  ]),
  talk('stage01_nethercote', [
    ['aldous_fenn', 'Put the lamp down slowly. Good. You are standing in a village that does not exist.'],
    ['aldous_fenn', 'Aldous Fenn, knight of Averne, while there was one. When the king fell, some of us came here to wait. It was going to be for a winter.'],
    ['aldous_fenn', 'The seer said that somebody would find us without being told the way. We had begun to think he said it to be kind.'],
    ['aldous_fenn', 'My company is yours, {leader}. It is waiting at your camp. A squad follows its captain: put the strong in front, and those who cast or pray behind them.'],
    ['aldous_fenn', 'If the captain falls, the rest go home. Remember that, with yours and with theirs.'],
  ]),
  ask('stage01_osmer_meets', [
    ['osmer', 'You came by the front door. Good. The cards had you in the moat.'],
    ['osmer', 'I have seen many brave people walk up that road. The Empire has buried them all. So before I give you what is left of Averne, I should like to be sure.'],
  ], [
    { id: 'ready', text: 'Then be sure.', lines: [['osmer', 'Short answers. That is a good sign, or a very bad one. Stand further back, please. I am going to do this properly.']] },
    { id: 'why', text: 'Is there no other way?', lines: [['osmer', 'There was. I asked you six questions. This is the seventh.']] },
  ], { music: 'boss' }),
  talk('stage01_osmer_and_fenn', [
    ['osmer', 'Aldous. You look old.'],
    ['aldous_fenn', 'It has been twenty-five years, Osmer. You looked old when we started.'],
    ['osmer', 'And you have brought me somebody. Now I shall find out whether you waited for the right one. Do not hold back on my account.'],
  ], { music: 'boss' }),
  talk('stage01_won', [
    ['osmer', 'Enough. Enough! I yield, and I shall feel it tomorrow.'],
    ['osmer', 'Forgive an old man his test. I had to know whether you would stop when I asked you to. You did. That is the answer I wanted.'],
    ['osmer', 'I saw this in the cards the night King Edric died: a stranger, a sword, and five kingdoms waking up. I did not see how it ends. Nobody can. It depends on you.'],
    [null, 'Lamps are coming up the road from every side. The knights of Averne have been waiting all along, in cellars, in barns, in the next valley. They kneel, and it creaks.'],
  ], { music: 'victory' }),
  talk('stage01_camp', [
    ['osmer', 'These are your people now. Look them over, and arrange the squads as you like. Do not overlook the griffins. A squad with wings does not care what lies in the way.'],
    ['osmer', 'East of here is the Saltmarch, and the first garrison that will really try to kill you. The Empress has forgotten us. Let us remind her.'],
  ], { background: 'camp', music: 'camp' }),
];
