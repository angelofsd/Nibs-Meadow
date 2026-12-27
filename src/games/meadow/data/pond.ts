import type { Placed } from '../../../toybox/types';
import type { EffectDef } from '../../../toybox/effects';
/** Where everything lives, left to right. x runs 0 to 4500, about three and a half screens. */
export const pond: Placed[] = [
  // sky and far away (parallax: smaller moves slower)
  { id: 'sun', x: 1010, y: 120, parallax: .28, depth: -92 }, { id: 'cloud', x: 420, y: 130, parallax: .32, depth: -88 }, { id: 'sheepCloud', x: 760, y: 215, parallax: .36, depth: -87, scale: .85 }, { id: 'cloud', x: 1500, y: 190, parallax: .34, depth: -88, scale: .85, flip: true }, { id: 'cloud', x: 1840, y: 110, parallax: .32, depth: -88 },
  { id: 'balloon', x: 1240, y: 372, parallax: .42, depth: -55, scale: .8 }, { id: 'hillSheep', x: 640, y: 372, parallax: .55, depth: -52 }, { id: 'hillSheep', x: 1480, y: 366, parallax: .55, depth: -52, flip: true }, { id: 'hillSheep', x: 2210, y: 374, parallax: .55, depth: -52 },
  // left: nesting meadow and the tree with a door
  { id: 'nest', x: 150, y: 560 }, { id: 'egg', x: 95, y: 548, depth: 561, note: 1 }, { id: 'egg', x: 152, y: 554, depth: 562, note: 1.12 }, { id: 'egg', x: 208, y: 548, depth: 561, note: 1.26 },
  { id: 'doorTree', x: 330, y: 475 }, { id: 'violet', x: 520, y: 445 }, { id: 'bellflower', x: 90, y: 760 }, { id: 'snail', x: 262, y: 700 }, { id: 'log', x: 480, y: 785 },
  // the quiet cove
  { id: 'reeds', x: 640, y: 480 }, { id: 'mim', x: 640, y: 610 }, { id: 'boat', x: 930, y: 560 }, { id: 'fishShadow', x: 800, y: 680 }, { id: 'berryBush', x: 850, y: 448 }, { id: 'molehill', x: 900, y: 786 }, { id: 'rosy', x: 1040, y: 440 }, { id: 'reeds', x: 1190, y: 505, flip: true },
  // the big pool
  { id: 'stump', x: 1330, y: 452 }, { id: 'nib', x: 1610, y: 655 }, { id: 'duck', x: 1830, y: 560 }, { id: 'turtleRock', x: 1590, y: 440 }, { id: 'daisy', x: 1770, y: 436 },
  { id: 'lilypad', x: 1420, y: 700, note: 1 }, { id: 'lilypad', x: 1555, y: 735, note: 1.125 }, { id: 'lilypad', x: 1700, y: 742, note: 1.26 }, { id: 'lilypad', x: 1845, y: 735, note: 1.5 }, { id: 'lilypad', x: 1985, y: 705, note: 1.68 },
  { id: 'bigPad', x: 2110, y: 610 }, { id: 'frog', x: 2110, y: 612 }, { id: 'fishShadow', x: 1900, y: 650 }, { id: 'starTree', x: 2060, y: 462 },
  { id: 'reeds', x: 2285, y: 492 }, { id: 'shrooms', x: 2330, y: 785 },
  // the waterfall
  { id: 'boffle', x: 2430, y: 600 }, { id: 'waterfall', x: 2690, y: 500 }, { id: 'chest', x: 2900, y: 640 }, { id: 'fishShadow', x: 2640, y: 650 }, { id: 'violet', x: 2470, y: 440 }, { id: 'rosy', x: 2960, y: 446 },
  // right: the singing meadow
  { id: 'sunflower', x: 3160, y: 500 }, { id: 'sunflower', x: 3320, y: 485, flip: true, note: 1.26, scale: .9 }, { id: 'drum', x: 3130, y: 745, note: .75 }, { id: 'drum', x: 3285, y: 775, note: 1, scale: .85 }, { id: 'drum', x: 3420, y: 735, note: 1.33, scale: .72 }, { id: 'leafPile', x: 3490, y: 560 }, { id: 'daisy', x: 3585, y: 470 },
  // things to wear, some easy to spot and some further off
  { id: 'flowerCrown', x: 1300, y: 393, depth: 453 }, { id: 'partyHat', x: 1375, y: 400, depth: 454 }, { id: 'acornCap', x: 440, y: 478 }, { id: 'bucket', x: 3560, y: 690 },
  // little wanderers
  { id: 'flutterby', x: 520, y: 330 }, { id: 'flutterby2', x: 1700, y: 300 }, { id: 'dragonfly', x: 2380, y: 330 }, { id: 'flutterby', x: 3300, y: 280 },
];
/** What a thing does when somebody lands on it. */
export const landing: Record<string, { play: string; bounce?: number }> = { shrooms: { play: 'boingC', bounce: 760 }, drum: { play: 'drum1', bounce: 420 }, leafPile: { play: 'leafKick', bounce: 260 }, lilypad: { play: 'padNote', bounce: 300 }, bigPad: { play: 'padBounce', bounce: 240 }, waterfall: { play: 'fallSplash' }, stump: { play: 'knock' }, boat: { play: 'boatRock' }, nest: { play: 'rustle' } };
export const effects: Record<string, EffectDef> = {
  drop: { key: 'x/fxDrop', size: 22, speed: [120, 340], angle: [215, 325], gravity: 760, life: [450, 850] }, heart: { key: 'x/fxHeart', size: 34, speed: [50, 130], angle: [235, 305], gravity: -40, life: [800, 1400], spin: 15 },
  star: { key: 'x/fxStar', size: 34, speed: [120, 280], gravity: 160, life: [600, 1100], spin: 180 }, note: { key: 'x/fxNote', size: 36, speed: [60, 130], angle: [240, 300], life: [900, 1400], spin: 14 },
  fluff: { key: 'x/fxFluff', size: 24, speed: [40, 150], gravity: -26, life: [900, 1700], spin: 60 }, leaf: { key: 'x/fxLeaf', size: 30, speed: [70, 230], angle: [200, 340], gravity: 330, life: [800, 1400], spin: 180 },
  crumb: { key: 'x/fxCrumb', size: 11, speed: [70, 190], angle: [205, 335], gravity: 620, life: [400, 700] }, petal: { key: 'x/fxPetal', size: 24, speed: [20, 110], angle: [20, 160], gravity: 60, life: [1300, 2400], spin: 180 },
  spark: { key: 'x/fxSpark', size: 28, speed: [40, 170], life: [450, 950], spin: 40 }, moon: { key: 'x/fxMoon', size: 26, speed: [30, 60], angle: [285, 325], gravity: -30, life: [1200, 1800] },
  flake: { key: 'x/fxFlake', size: 22, speed: [55, 120], angle: [70, 125], life: [5200, 8200], spin: 90 },
  confetti: { key: 'x/fxConfetti', size: 24, speed: [160, 420], angle: [215, 325], gravity: 420, life: [1000, 1800], spin: 180 }, confetti2: { key: 'x/fxConfetti2', size: 24, speed: [160, 420], angle: [215, 325], gravity: 420, life: [1000, 1800], spin: 180 }, bubble: { key: 'bubble/b', size: 22, speed: [40, 110], angle: [250, 290], gravity: -60, life: [700, 1300] },
};
