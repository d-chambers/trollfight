// Faithful Dorne: High General Edmund Hask, and his daughter if she is there.
import { talk } from './say.js';

export const scenes = [
  talk('stage23_intro', [
    [null, 'The fields are straight and the fences are mended. Nobody comes out to meet you. When you look back, somebody has swept your footprints from the road.'],
    ['osmer', 'Dorne. She was born here, and she was good to them. They pray for her each night, {leader}. It is hard to hate them for it.'],
    ['osmer', 'Every town we take will cost us our good name, until the general falls. Go straight to him, and leave the people be.'],
    ['osmer', 'Edmund Hask is the best man they have. I say it so that you will be careful, and so that you will know.'],
  ], { music: 'camp' }),
  talk('stage23_boss', [
    ['edmund_hask', 'You came past the towns and left them standing. My officers did not believe that you would. I did.'],
    ['edmund_hask', 'I know what she has become. I have known it for years. But I gave my word to the girl she was, and there was nobody else left to keep it for her.'],
    ['edmund_hask', 'So. You are right, and I am going to fight you with all my strength. I am sorry about it. Shall we?'],
  ], { music: 'boss' }),
  talk('stage23_daughter', [
    ['rosalind_hask', 'Father.'],
    ['edmund_hask', 'You have cut your hair. It suits you. Your mother did the same when she was angry with me.'],
    ['rosalind_hask', 'You taught me to stand between the strong and the weak. I only did it. Come away with us. Please.'],
    ['edmund_hask', 'I taught you, and I did not do it. One of us should have been brave, and I am very glad that it was you.'],
    ['edmund_hask', 'But a soldier who walks away at the end has only been waiting for his chance. Guard your left, Rosalind. You always forget it.'],
  ], { music: 'sorrow' }),
  talk('stage23_won', [
    ['edmund_hask', 'Good. That is enough now. Tell my men to go home. Say that it is an order. It is the last one.'],
    ['edmund_hask', 'She is at Ravenhold, and she is not alone. Whatever answers you up there, with her voice, be quick. She would have thanked you.'],
    [null, 'The bells of Dorne ring for him all night, and your army does not stop them. In the morning the road to Ravenhold is white, and there is no mark on it.'],
  ], { music: 'sorrow' }),
];
