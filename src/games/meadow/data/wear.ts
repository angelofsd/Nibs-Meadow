import type { ActorDef, PartDef, Slot } from '../../../toybox/types';
import { E, fill, line, shine, solid, star, T, type Tone } from '../art/kit';
import { item, mirror, p, petals } from './props';
// Things to wear. `power` is what the wearer does when tapped; `tall` is how much room it takes in a stack of hats.
const wear = (id: string, slot: Slot, view: [number, number], base: [number, number], parts: PartDef[], more: Partial<ActorDef>): ActorDef =>
  ({ ...item(id, 'hat', view, base, '', {}), wear: slot, parts, hit: { x: view[0] / 2, y: view[1] / 2, r: slot === 'back' ? 80 : 50 }, ...more });

const lens = (x: number, d: string, t: Tone) => solid(d, t, { w: 5, soft: 4, in: line(`M${x - 13} -2L${x - 3} -14M${x - 4} 4L${x + 8} -12`, '#fff', 4, .6) });
const heart = (x: number) => `M${x} 25C${x - 30} 6 ${x - 30} -20 ${x - 14} -22Q${x - 3} -22 ${x} -10Q${x + 3} -22 ${x + 14} -22C${x + 30} -20 ${x + 30} 6 ${x} 25Z`;
const round = (x: number) => `M${x - 27} -16H${x + 27}Q${x + 29} 22 ${x} 23Q${x - 29} 22 ${x - 27} -16Z`;
const specs = (id: string, t: Tone, shape: (x: number) => string, power: string) => wear(id, 'face', [170, 90], [85, 45], [
  p('f', [85, 45], `<g transform="translate(85 45)">${line('M-10 -6Q0 -14 10 -6', t[3], 7)}${lens(-30, shape(-30), t)}${lens(30, shape(30), t)}</g>`)], { power });

const band = 'M12 26Q70 52 128 26Q136 40 128 54Q70 82 12 54Q4 40 12 26Z', tailEnd = 'M88 54L116 50Q124 84 120 116Q104 124 90 116Q94 84 88 54Z';
const stripes = (xs: number[]) => xs.map(x => line(`M${x} 30L${x + 2} 70`, '#fff8e8', 9, .9)).join('');
const wing = 'M146 116C120 40 40 -4 18 34C4 66 40 104 96 112C46 112 26 150 46 178C76 204 130 168 150 126Z';
const wingTone: Tone = ['#ffffff', '#dff6ff', '#b9d4ff', '#7f8fd0'];
const capeShape = 'M74 36Q110 20 146 36Q170 110 204 188Q178 200 160 186Q136 206 110 190Q84 206 60 186Q42 200 16 188Q50 110 74 36Z';

export const wearables: ActorDef[] = [
  wear('propellerCap', 'head', [170, 120], [85, 104], [
    p('blade', [85, 28], solid('M85 30C56 10 14 10 8 26C14 42 56 46 85 30C114 46 156 42 162 26C156 10 114 10 85 30Z', T.sun, { w: 4.5, soft: 4 }), { rest: { sx: .62 }, sx: { prop: .4 } }),
    p('cap', [85, 104], line('M85 30V48', '#6550a3', 7) + solid('M24 100Q22 46 85 44Q148 46 146 100Q85 116 24 100Z', T.red, { soft: 7, in: fill('M85 40Q50 60 52 114H20V40Z', '#8ecdf5', .95) + fill('M85 40Q120 60 118 114H150V40Z', '#8fd05f', .95) + line('M85 44Q50 64 52 112M85 44Q120 64 118 112', '#97323f', 3, .4) }) + solid('M20 98Q85 118 150 98Q164 106 150 114Q85 132 20 114Q6 106 20 98Z', T.sun, { w: 4, soft: 3 }) + solid(E(85, 30, 8), T.rose, { w: 3.5, soft: 2 })),
  ], { power: 'propel', tall: 62, idle: { prop: [1, .5] }, reactions: ['whirl'] }),
  wear('goldCrown', 'head', [140, 110], [70, 96], [p('c', [70, 96], solid('M20 92L12 30L42 56L70 14L98 56L128 30L120 92Q70 106 20 92Z', T.sun, { soft: 6 }) + [[12, 28, T.rose], [70, 13, T.blue], [128, 28, T.rose]].map(([x, y, t]) => solid(E(+x, +y, 8), t as Tone, { w: 3.5, soft: 2 })).join('') + solid(E(70, 74, 10, 12), T.red, { w: 3.5, soft: 2, in: shine(66, 69, 3, 2) }) + solid(E(40, 76, 7), T.teal, { w: 3, soft: 2 }) + solid(E(100, 76, 7), T.teal, { w: 3, soft: 2 }))], { power: 'royal', tall: 54 }),
  wear('bloomHat', 'head', [120, 100], [60, 88], [p('b', [60, 88], line('M60 88V60', '#4c9a4c', 7) + petals(60, 44, 34, 8, T.lilac) + solid(E(60, 44, 14), T.sun, { w: 3.5, soft: 3 }))], { power: 'cosy', tall: 60 }),
  specs('heartSpecs', T.rose, heart, 'swoon'), specs('sunnies', ['#8b7bb8', '#4a3d68', '#2a2040', '#1f1430'], round, 'cool'),
  wear('bowTie', 'neck', [150, 90], [75, 42], [p('b', [75, 42], solid('M72 42C48 10 16 8 12 20Q4 42 12 64C16 76 48 74 72 42Z', T.red, { soft: 6, in: fill(E(28, 30, 6) + E(30, 54, 6) + E(48, 42, 5), '#fff8e8') }) + mirror(solid('M72 42C48 10 16 8 12 20Q4 42 12 64C16 76 48 74 72 42Z', T.red, { soft: 6, in: fill(E(28, 30, 6) + E(30, 54, 6) + E(48, 42, 5), '#fff8e8') }), 150) + solid('M62 28Q75 22 88 28Q94 42 88 56Q75 62 62 56Q56 42 62 28Z', T.red, { w: 4.5, soft: 3 }))], { power: 'bow' }),
  wear('scarf', 'neck', [140, 130], [70, 44], [
    p('end', [102, 52], solid(tailEnd, T.teal, { soft: 5, in: line('M88 72L122 70M90 96L122 94', '#fff8e8', 9, .9) }) + line('M94 118v10M104 121v10M114 118v10', '#2c7775', 4.5), { r: { flap: 1 } }), p('band', [70, 44], solid(band, T.teal, { soft: 6, in: stripes([26, 54, 82, 110]) })),
  ], { power: 'cosy', idle: { flap: [5, .35] } }),
  wear('fairyWings', 'back', [300, 220], [150, 112], [
    p('l', [146, 114], solid(wing, wingTone, { soft: 9, in: line('M140 112Q90 60 34 44M140 114Q92 92 50 84M136 122Q100 140 62 168', '#a9b8f0', 4, .7) + fill(E(44, 50, 9) + E(62, 160, 8), '#ffd1ea') + fill(E(70, 72, 6), '#fff6b0') }), { rest: { sx: .85 }, sx: { flap: 1 } }),
    p('r', [154, 114], mirror(solid(wing, wingTone, { soft: 9, in: line('M140 112Q90 60 34 44M140 114Q92 92 50 84M136 122Q100 140 62 168', '#a9b8f0', 4, .7) + fill(E(44, 50, 9) + E(62, 160, 8), '#ffd1ea') + fill(E(70, 72, 6), '#fff6b0') }), 300), { rest: { sx: .85 }, sx: { flap: 1 } }),
  ], { power: 'flap', idle: { flap: [.13, .5] }, reactions: ['wingBeat'] }),
  wear('cape', 'back', [220, 210], [110, 96], [p('c', [110, 36], solid(capeShape, T.berry, { soft: 9, in: line('M92 44Q80 120 62 184M128 44Q140 120 158 184M110 40V188', '#3b2b86', 4, .35) + [[70, 130, 11], [146, 120, 12], [112, 160, 11], [110, 84, 9]].map(([x, y, r]) => fill(star(x, y, r), '#ffe068')).join('') }), { r: { flap: 1 }, sx: { flap: .012 } })], { power: 'swoop', idle: { flap: [3, .3] } }),
];
export const wearIds = wearables.map(w => w.id);
