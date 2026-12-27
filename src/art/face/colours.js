// The paints of the portraits: eight steps each, from the darkest shadow to the highest light, mixed by hand. Shadows go to
// red or violet and lights to yellow, and everything is a little dirty. A portrait uses four to seven of them.
import { pack } from '../palette.js';

const P = {
  // Skin
  fair: '1a1015 39201f 603530 885344 ae7a5f cba07d e1c19c f3dfc0',
  tan: '17100f 331d1b 573026 7d4b35 a1704c c0935f d9b485 efd7a9',
  brown: '120b10 27151a 432420 65382b 87543a aa7650 c99b70 e4c398',
  pale: '1b1620 3b2a36 64484f 8f6d6a b4958a d0b8a6 e4d5c0 f6efdc',
  weather: '190f10 391d1b 623028 894a37 ac6d4d c68f6c dcb18d eed5b2',
  sallow: '19130f 362620 5a4230 80633f a58656 c4a874 dcc797 f0e4bf',
  ashen: '14141c 2a2b38 454a57 666d76 8b9192 adb0a8 cdcdbd eae8d6',
  violet: '140f1c 282038 41354f 5e4b69 7e6783 a08a9e c2b0b8 e3d7d4',
  imp: '1a0c18 3a1830 602a48 88435c ab6470 c68a88 dcb0a2 f0d8c0',
  demon: '190b0d 3a1718 612925 86402f a9603f c4845e daab80 efd6ae',
  devil: '0e1018 1f2533 343d50 4f5b6e 71808f 97a5ab bfc8c2 e6e8d8',
  frost: '101a30 20355a 35567f 527ea1 7aa5b9 a5c6cb cbdfd9 eef6ea',
  flame: '2a0c0e 5e1b14 973318 c5571f e2842e f0ae4c f8d47c fdf2bc',
  spirit: '10202a 1f3c46 335c62 4f807e 74a398 9cc2b0 c6dec8 eff7e2',
  sea: '10202a 24414a 3f646a 63898a 8caca6 b2c9bb d3dfcc f0f4e2',
  marble: '20222e 3d414f 60646f 86888c aba99f c9c4b2 e1dbc5 f6f1dc',
  rose: '1c0c11 43151e 74242e 9a3a3f b8504f cc6e66 da9080 efc0ac',
  // Hair, fur and feathers
  raven: '08080d 12131c 1e202d 2d3142 424a5e 5f6b7f 8794a1 b7c0bf',
  chestnut: '120b0d 26161a 412520 603825 82502f a56f41 c4955c dfbd86',
  auburn: '180b0d 361616 5c211b 853522 a8502b c47340 da9b60 ecc78f',
  blond: '1f1412 432d1e 6c4b28 936c35 b68f4b d1b069 e5cf90 f6ebbd',
  dirty: '18120f 32261d 503d2a 705739 91744c ae9266 cab286 e2d1ad',
  silver: '171822 30333f 4e535f 70767e 959a9b b6b8b0 d3d2c4 efecdc',
  white: '23232e 45464f 6b6b70 918f8c b4b0a5 d0cabb e6e0cf fbf6e6',
  teal: '0a1618 142c2f 224749 356662 4f867a 74a591 9dc2a8 cbdfc2',
  green: '0c1510 1a2c1e 2d472b 466638 66854b 8aa465 b0c188 d8ddb4',
  sand: '1b1312 3a2a22 5d4633 816748 a48861 c1a87e d9c69e efe2c2',
  // Cloth
  azure: '0c0e1c 171f3a 25345a 37507a 53739a 7a99b2 a8bfc6 d6e0d6',
  crimson: '16080c 330e16 581820 7e2828 a04234 bc6648 d49268 ebc398',
  olive: '10110e 23251a 3a3d27 565837 757549 95935f b4b07e d5d0a6',
  wine: '13090f 2a121e 451d2e 642d3e 84434e a16264 bd8a80 dbb9a4',
  plum: '120c18 261a32 3e2b4c 594167 775c82 967d9b b4a2b3 d6cacd',
  forest: '0b1210 172521 263c31 3b5642 577354 78906a 9dac87 c6cbab',
  dusk: '0d0f16 1c212d 303846 495361 687380 8a939a afb5b2 d7d8cb',
  umber: '110c0d 251a19 3e2c26 5b4334 7b5e46 9a7b5b b89c77 d6c09c',
  ochre: '1a0f0d 3a2217 5f3b20 86592b aa7c3c c69f57 dcc17e f0e1b0',
  linen: '221c1e 453a37 6c5d53 93826f b3a28a cebfa3 e2d7bd f6f0dc',
  night: '07070b 101118 1a1c26 282b37 3a3f4c 545a66 777d84 a5a9a6',
  moor: '11100f 27231f 413a30 5e5544 7e735a 9c9175 bab096 d9d1ba',
  // Matter
  steel: '0c0e16 1c212e 333c4b 535f6e 7c8994 a7b1b3 d0d5cc f8f7e8',
  iron: '08090e 14171f 242932 393f49 565d65 7b8182 a7a99f d8d6c4',
  gold: '190e0c 3d2314 673f1b 946424 bd8c36 d9b154 edd486 fdf4c8',
  bronze: '170d0c 351d15 59341f 7e512c a2743e bf9759 d8ba80 eedeb2',
  blue: '0a0f1a 172339 283d5c 405e80 6283a0 8da9b8 bccdca e9efdf',
  scarlet: '190709 3e0e10 6b1a17 962e20 b94d2d d1764a e4a475 f5d5aa',
  jade: '0a1210 152621 243f33 385c47 557c5f 7c9d7c a8bd9e d8dfc4',
  frostplate: '101624 21304a 385073 57769a 7f9db6 a9c1c9 d0dedb f5f8ea',
  leather: '140c0c 2d1b18 4b2e22 6d4730 8e6442 ac845a c9a67c e4caa2',
  bone: '1c1618 3d3230 63534a 8a7661 ad997a c9b997 dfd3b2 f5efd6',
  stone: '131318 2a2a30 454447 636060 837e77 a29b8d c0b8a4 ded7c0',
  horn: '140f10 2c2220 4a3a30 6c5641 8f7656 af9870 ccb992 e8dcbc',
  // Beasts
  scale: '0c1310 18281f 294330 3f6040 5d7f50 839c66 abb985 d5d7ae',
  red: '19080a 3c1011 661e18 903522 b3542f cc7a48 e0a66e f2d5a2',
  blueScale: '0b1220 172744 28426b 416590 648bac 8fb0bf bbd0cd e6eedd',
  onyx: '07070d 11121b 1e1f2d 2f3142 474a5c 676b7a 8f939a bebfba',
  rot: '11120d 25271a 3f412b 5c5d3d 7c7b52 9b9a6d bab790 d9d5b6',
  tiger: '190d0b 3f1d13 6d331a 9a5023 bf732f d89949 eabf72 f8e4b0',
  // Light
  fire: '3a0c0c 7a1c12 b53a18 dc6622 f0932f f9bd4c fddf83 fff8cc',
  venom: '10180c 233812 3e5c18 638423 8eab32 b4cc50 d6e484 f6fac8',
  glow: '3f2a14 75511e aa7e2e d3a945 ecca68 f7e294 fdf2c0 fffce8',
  // Rooms
  hearth: '0c0809 160d0d 211412 2f1c17 3f271d 523526 684732 7f5b41',
  cellar: '08090d 0e1017 161923 202531 2c3341 3b4453 4e5866 646f7a',
  wood: '080b0a 0e1412 161f1b 202d26 2d3d32 3d5040 516551 687b64',
  chapel: '0b080e 140f1a 1f1828 2c2338 3b3049 4d405b 62536e 796982',
  blood: '0d0608 180a0d 260f13 38161a 4c2022 632e2b 7b4038 935747',
  dawn: '0f0b0a 1b1412 2a201b 3c2e25 514032 685441 806a53 988267',
  sky: '090c14 111724 1b2436 28344a 39475e 4c5d74 63758a 7d8f9f',
};
export const PAINTS = Object.fromEntries(Object.entries(P).map(([name, row]) => [name, row.split(' ').map((c) => pack(c))]));
/** The cold light that comes back from the room into a shadow, for each kind of surface. */
export const COOL = { skin: ['2a2430', '463f4c', '675d66'], cloth: ['1c1f2c', '2f3444', '4a5160'], metal: ['1b2233', '34405a', '5a6b86'] };
export const COLD = Object.fromEntries(Object.entries(COOL).map(([name, row]) => [name, row.map((c) => pack(c))]));
/** What each side wears. */
export const TEAMS = { player: { team: 'azure', trim: 'gold' }, enemy: { team: 'crimson', trim: 'steel' }, neutral: { team: 'olive', trim: 'bronze' } };
