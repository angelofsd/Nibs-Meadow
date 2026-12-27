import type { ActorDef, Placed } from '../../../toybox/types';
import { cheeks, curve, E, eyes, fill, happy, laugh, line, puffy, shine, soft, solid, star, T, type Tone } from '../art/kit';
import { calm, face, shared } from './creatures';
import { item, mirror, p, petals, prop } from './props';
// The actors behind the bigger, several-step surprises. What they do together is in PondWonders.ts.
const drop = 'M75 28Q100 60 97 76Q93 96 75 96Q57 96 53 76Q50 60 75 28Z';
const cloudy = puffy(75, 62, 58, 46, 11, 1.06);
const ray = Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${i * 45} 75 62)">${line('M75 30v-8', '#f4a92c', 8)}</g>`).join('');
const want = (name: string, svg: string) => p('w_' + name, [75, 62], svg, { when: ['want', name], sx: { icon: 1 }, sy: { icon: 1 } });
/** A picture of what somebody would like next. No words needed. */
const thought: ActorDef = { id: 'thought', kind: 'prop', view: [150, 160], scale: 1, base: [75, 150], hit: { x: 75, y: 62, r: 70 }, reactions: ['thinkPop'], look: { want: 'seed' }, idle: { y: [4, .35], rot: [2, .22] }, parts: [
  p('cloud', [75, 62], solid(E(62, 146, 7), T.white, { w: 3.5, soft: 2 }) + solid(E(68, 124, 11), T.white, { w: 4, soft: 2 }) + solid(cloudy, T.white, { w: 4.5, soft: 7 })),
  want('seed', solid('M75 30Q104 56 92 82Q75 98 58 82Q46 56 75 30Z', T.straw, { w: 4.5, soft: 5, in: line('M75 36V88M64 48Q58 66 66 86M86 48Q92 66 84 86', '#86602f', 4, .5) })),
  want('drop', solid(drop, T.blue, { w: 4.5, soft: 5, in: shine(66, 72, 6, 11, 10) })), want('sun', ray + solid(E(75, 62, 24), T.sun, { w: 4.5, soft: 5 }) + happy(67, 83, 61, 5) + curve(75, 68, 5)),
  want('berry', `<g transform="translate(23 6) scale(1.28)">${solid(E(40, 44, 22), T.berry, { w: 4, soft: 5, in: shine(31, 34, 6, 4) })}${solid('M40 24q-14-14-20-4q8 8 20 4q12-16 22-6q-8 10-22 6', T.leaf, { w: 3.5, soft: 2 })}</g>`),
  want('starfruit', solid(star(75, 63, 36), T.sun, { w: 4.5, soft: 5 }) + eyes(68, 82, 61, 3.6) + curve(75, 68, 4)),
  want('mushroom', solid('M64 62Q60 86 64 92Q75 97 86 92Q90 86 86 62Z', T.cream, { w: 4, soft: 3 }) + solid('M42 66C42 26 108 26 108 66Q75 80 42 66Z', T.red, { w: 4.5, soft: 5, in: fill(E(60, 52, 6, 5) + E(80, 44, 7, 5) + E(94, 58, 5, 4), '#fff8e8') })),
  want('firefly', soft(75, 64, 46, 42, '#ffe85a', .95) + fill(E(62, 48, 15, 9) + E(88, 48, 15, 9), '#cfeaff') + line(E(62, 48, 15, 9) + E(88, 48, 15, 9), '#7f9fc8', 3) + solid(E(75, 56, 10, 13), T.brown, { w: 3.5, soft: 3 }) + solid(E(75, 78, 12, 14), T.sun, { w: 3.5, soft: 3 }) + eyes(71, 80, 53, 2.8)),
  want('hat', solid('M75 22L104 88Q75 100 46 88Z', T.blue, { w: 4.5, soft: 5, in: line('M60 58L92 66M52 78L99 86', '#ffd95e', 9) }) + solid(E(75, 24, 8), T.rose, { w: 3.5, soft: 2 })),
] };

const seed = item('seed', 'food', [70, 80], [35, 70], solid('M35 8Q66 38 54 62Q35 78 16 62Q4 38 35 8Z', T.straw, { w: 4.5, soft: 5, in: line('M35 14V68M24 28Q16 46 24 66M46 28Q54 46 46 66', '#86602f', 4, .5) }) + eyes(28, 42, 46, 3.4) + curve(35, 52, 4), { effect: 'seedy', keeps: true });

const clod = (x: number, y: number, r: number) => fill(E(x, y, r, r * .6), '#7a4b34', .8);
const shoot = (k: number) => line(`M150 118Q${146 - k * 2} ${118 - k * 26} 150 ${118 - k * 44}`, '#4c9a4c', 6 + k * 2);
const patch = prop('patch', [300, 170], [150, 150], [150, 112, 120], [
  p('soil', [150, 150], solid('M14 122Q24 84 82 88Q150 72 218 88Q278 84 286 122Q282 156 150 160Q18 156 14 122Z', T.brown, { soft: 9, in: line('M50 104Q150 86 250 104M34 126Q150 106 268 126M60 146Q150 130 244 146', '#6d412e', 7, .4) + clod(76, 114, 8) + clod(206, 130, 9) + clod(120, 140, 6) + clod(238, 112, 6) }) + [[24, 138], [70, 156], [150, 163], [232, 156], [278, 136]].map(([x, y]) => solid(E(x, y, 17, 11), T.stone, { w: 4, soft: 3 })).join('')),
  p('hole', [150, 118], fill(E(150, 114, 26, 11), '#5a3524'), { when: ['stage', 'empty'] }),
  p('mound', [150, 122], solid('M112 122Q122 90 150 90Q178 90 188 122Q150 132 112 122Z', T.brown, { w: 4.5, soft: 5 }) + solid('M150 74Q160 86 156 96Q150 100 144 96Q140 86 150 74Z', T.straw, { w: 3.5, soft: 2 }), { when: ['stage', 'seeded'] }),
  p('sprout', [150, 118], shoot(1.6) + solid('M148 58Q104 60 96 24Q138 20 150 54Z', T.leaf, { w: 4.5, soft: 4 }) + solid('M152 58Q196 60 204 24Q162 20 150 54Z', T.leaf, { w: 4.5, soft: 4 }) + solid('M150 60Q134 40 150 18Q166 40 150 60Z', T.rose, { w: 4, soft: 3 }), { when: ['stage', 'sprout'], r: { sway: 1 }, sy: { up: 1 } }),
], [], { look: { stage: 'empty' }, idle: { sway: [4, .25] } });

const giantFace = (t: Tone) => petals(190, 160, 142, 13, t) + `<g transform="rotate(14 190 160)">${petals(190, 160, 112, 13, t)}</g>` + solid(E(190, 160, 68), T.brown, { soft: 11, in: Array.from({ length: 40 }, (_, i) => { const a = i * 2.4, r = 9.6 * Math.sqrt(i); return fill(E(190 + r * Math.cos(a), 160 + r * Math.sin(a), 3.4), '#7a4b34', .5); }).join('') + cheeks(150, 230, 178, 19) });
const giant = prop('giant', [380, 520], [190, 508], [190, 160, 130], [
  { name: 'stalk', pivot: [190, 508], r: { sway: 1 }, group: [
    p('stem', [190, 508], line('M190 508Q172 380 190 190', '#357a45', 24) + line('M190 508Q172 380 190 190', '#74c05b', 13) + solid('M184 420Q92 430 58 350Q148 330 186 392Z', T.leaf, { soft: 9, in: line('M180 408Q124 390 78 358', '#357a45', 4, .5) }) + solid('M184 356Q276 360 316 282Q228 264 182 328Z', T.leaf, { soft: 9, in: line('M188 344Q246 324 296 290', '#357a45', 4, .5) })),
    p('sunny', [190, 160], giantFace(T.sun), { when: ['kind', 'sun'], r: { petal: 1 } }), p('moony', [190, 160], soft(190, 160, 186, 186, '#d8c8ff', .8) + giantFace(['#f6f0ff', '#d4c4ff', '#9f8cf0', '#5a48a8']), { when: ['kind', 'moon'], r: { petal: 1 } }),
    p('e', [190, 148], eyes(166, 214, 148, 11), { when: ['eyes', 'open'], blink: true }), p('eh', [190, 148], happy(166, 214, 149, 12), { when: ['eyes', 'happy'] }), p('m', [190, 176], curve(190, 176, 15), { when: ['mouth', 'smile'] }), p('mo', [190, 176], laugh(190, 172, 19), { when: ['mouth', 'open'] }),
  ] },
], ['giantSing', 'giantGift', 'giantSpin'], { order: 'seq', gives: 'seed', look: { eyes: 'open', mouth: 'smile', kind: 'sun' }, idle: { sway: [1.6, .18], petal: [3, .1] } });

const weave = (x0: number, x1: number, y: number) => Array.from({ length: Math.floor((x1 - x0) / 22) }, (_, i) => line(`M${x0 + i * 22} ${y}q11 ${i % 2 ? 8 : -8} 22 0`, '#86602f', 4, .5)).join('');
const hamper = prop('hamper', [220, 190], [110, 176], [110, 104, 92], [
  p('stuff', [110, 100], solid(E(76, 88, 26, 20), T.rose, { w: 4, soft: 4 }) + solid('M96 96L118 44L140 96Z', T.blue, { w: 4, soft: 4, in: line('M106 74L132 82', '#ffd95e', 8) }) + solid(puffy(154, 88, 22, 18, 7), T.teal, { w: 4, soft: 4 }), { sy: { peek: 1 }, rest: { sy: .5 } }),
  p('box', [110, 176], solid('M26 92H194Q196 150 182 172Q110 186 38 172Q24 150 26 92Z', T.straw, { soft: 9, in: [108, 124, 140, 156].map(y => weave(22, 200, y)).join('') }) + solid('M20 86H200Q208 96 200 106H20Q12 96 20 86Z', T.wood, { w: 4.5, soft: 3 }) + solid('M98 100H122V122Q110 132 98 122Z', T.rose, { w: 4, soft: 3 })),
  p('lid', [24, 88], solid('M18 88Q24 52 62 52H158Q196 52 202 88Q110 98 18 88Z', T.straw, { soft: 7, in: weave(20, 210, 66) + weave(14, 210, 80) }) + line('M96 52Q110 36 124 52', '#86602f', 7), { r: { lid: -44 } }),
], [], { idle: { lid: [.025, .25] } });

const lamp = 'M58 84H112L120 158H50Z';
const lantern = prop('lantern', [170, 290], [85, 280], [85, 124, 84], [
  p('halo', [85, 122], soft(85, 122, 84, 84, '#ffe97a', .95), { rest: { a: 0 }, a: { lit: .5, glow: 1 }, sx: { lit: .3 }, sy: { lit: .3 } }),
  p('post', [85, 280], line('M150 280V60Q148 22 112 24Q86 26 86 48', '#5c3a30', 13) + line('M150 280V60Q148 22 112 24Q86 26 86 48', '#9d6a48', 6) + solid('M126 270Q150 252 172 272Q166 286 150 286Q132 286 126 270Z', T.leaf, { w: 4, soft: 3 })),
  { name: 'cage', pivot: [86, 48], r: { swing: 1 }, group: [
    p('glass', [85, 60], solid(lamp, ['#ffffff', '#e4f6ff', '#bfe0f2', '#5c6f90'], { w: 5, soft: 6 })), ...[[72, 134], [98, 124], [84, 104]].map(([x, y], i) => p('g' + i, [x, y], soft(x, y, 26, 26, '#ffe23d', 1) + fill(E(x - 5, y - 9, 7, 4) + E(x + 5, y - 9, 7, 4), '#cfeaff') + fill(E(x, y - 3, 5, 7), '#5c3a30') + fill(E(x, y + 7, 6, 7), '#fff27a'), { rest: { sx: 0, sy: 0 }, sx: { ['f' + i]: 1 }, sy: { ['f' + i]: 1 }, y: { buzz: i - 1 }, x: { buzz: 1 - i * .7 } })),
    p('frame', [85, 60], solid('M46 88Q50 62 85 60Q120 62 124 88Z', T.red, { w: 4.5, soft: 4 }) + solid('M44 154H126V170H44Z', T.red, { w: 4.5, soft: 3 }) + line('M85 60V48M74 88L70 154M97 88L101 154', '#97323f', 4.5)),
  ] },
], ['lanternClink'], { idle: { swing: [3, .3], buzz: [5, .9] } });

const tuft = (x: number, y: number, r: number) => `<g transform="rotate(${r} ${x} ${y})">${line(`M${x} ${y}l-16 30M${x} ${y}l-5 35M${x} ${y}l7 34M${x} ${y}l17 28`, '#c49544', 6)}${line(`M${x} ${y}l-10 30M${x} ${y}l2 34M${x} ${y}l12 30`, '#f3d27c', 4)}</g>`;
const sleeve = solid('M100 190Q56 186 22 202Q14 218 24 232Q64 232 104 236Z', T.blue, { soft: 7, in: line('M40 200V232M66 192V234M50 214H100', '#35659f', 4, .35) });
const strawby: ActorDef = { ...shared, draggable: false, id: 'strawby', view: [280, 420], scale: .82, base: [140, 408], hit: { x: 140, y: 170, r: 105 }, shadow: 60, voice: 1, look: { ...calm },
  reactions: ['strawJig', 'strawWave', 'spin', 'giggle'], mouth: [140, 140], slots: { head: { joint: 'head', x: 140, y: 58 }, face: { joint: 'head', x: 140, y: 108, scale: 1.05 }, neck: { joint: 'body', x: 140, y: 184 }, back: { joint: 'body', x: 140, y: 210, scale: 1.05 } },
  voices: { giggle: 'straw.laugh', whee: 'straw.cheer', tada: 'straw.cheer', sing: 'straw.talk', yawn: 'straw.snore', lift: 'straw.cheer', yum: 'straw.talk', kiss: 'straw.talk' },
  parts: [
    p('pole', [140, 408], solid('M130 220H150V406Q140 412 130 406Z', T.wood, { w: 4.5, soft: 4 })), { name: 'armL', pivot: [104, 212], r: { arm: .8, wave: .8 }, group: [p('handL', [24, 216], tuft(26, 216, 90)), p('slL', [104, 212], sleeve)] }, { name: 'armR', pivot: [176, 212], r: { arm: -.8 }, group: [p('handR', [256, 216], mirror(tuft(26, 216, 90), 280)), p('slR', [176, 212], mirror(sleeve, 280))] },
    p('body', [140, 330], tuft(108, 316, 8) + tuft(140, 318, 0) + tuft(172, 316, -8) + solid('M100 184Q140 172 180 184Q194 250 190 322Q140 338 90 322Q86 250 100 184Z', T.blue, { soft: 9, in: line('M118 180V330M162 180V330M88 226H194M88 278H194', '#35659f', 5, .3) }) + solid('M146 244H182V286H146Z', T.red, { w: 4, soft: 3 }) + line('M142 250l8 4M178 240l4 8M150 290l4-8', '#fff1d8', 3.5)),
    { name: 'head', pivot: [140, 186], r: { head: 1.2 }, y: { nod: 1 }, group: [
      p('skull', [140, 186], tuft(140, 66, 180) + tuft(114, 72, 160) + tuft(166, 72, 200) + solid('M140 56C194 56 212 86 208 124C204 162 178 182 140 184C102 182 76 162 72 124C68 86 86 56 140 56Z', T.straw, { soft: 9, in: cheeks(94, 186, 140, 20) + line('M84 92l10 6M92 84l8 8M190 90l-8 8', '#86602f', 3.5, .5) }) + tuft(112, 172, 14) + tuft(140, 178, 0) + tuft(168, 172, -14) + solid('M140 120l8 14h-16Z', T.peach, { w: 3.5, soft: 2 })),
      ...face([140, 186], [112, 168], 108, 12, [140, 146, 17], curve),
    ] },
  ] };

const ball = (x: number, y: number, r: number) => solid(E(x, y, r, r * .94), ['#ffffff', '#f3f9ff', '#cfe0f5', '#8ba0c4'], { soft: 11 });
const snowman: ActorDef = { ...shared, draggable: false, id: 'snowman', view: [260, 300], scale: .9, base: [130, 288], hit: { x: 130, y: 160, r: 105 }, shadow: 78, voice: 1.1, look: { ...calm }, mouth: [130, 116],
  reactions: ['snowJig', 'spin', 'giggle', 'sneeze'], slots: { head: { joint: 'head', x: 130, y: 36 }, face: { joint: 'head', x: 130, y: 84, scale: .92 }, neck: { joint: 'body', x: 130, y: 142, scale: 1.02 }, back: { joint: 'body', x: 130, y: 170, scale: 1.1 } },
  voices: { sing: 'boffle.talk' },
  parts: [
    { name: 'armL', pivot: [70, 178], r: { arm: 1, wave: 1 }, group: [p('sl', [70, 178], line('M74 180L22 144M42 158L38 134M36 154L16 160', '#6b4433', 8))] }, { name: 'armR', pivot: [190, 178], r: { arm: -1 }, group: [p('sr', [190, 178], line('M186 180L238 144M218 158L222 134M224 154L244 160', '#6b4433', 8))] },
    p('body', [130, 288], ball(130, 214, 78) + fill(E(130, 184, 6) + E(130, 212, 6) + E(130, 240, 6), '#4a3d58')),
    { name: 'head', pivot: [130, 146], r: { head: 1.3 }, y: { nod: 1 }, group: [p('skull', [130, 146], ball(130, 88, 58) + cheeks(94, 166, 108, 16)), ...face([130, 146], [104, 156], 84, 10, [130, 118, 15], curve), p('nose', [130, 98], solid('M126 90Q164 96 172 104Q150 110 126 106Q118 98 126 90Z', T.peach, { w: 4, soft: 3 }))] },
  ] };

export const wonderProps: ActorDef[] = [thought, seed, patch, giant, hamper, lantern, strawby, snowman];

/** The garden, to the right of the singing meadow, and helpers dotted around the pond. */
export const wonderPlaces: Placed[] = [
  { id: 'hamper', x: 1225, y: 792 }, { id: 'lantern', x: 1000, y: 788 }, { id: 'berryBush', x: 3030, y: 458 },
  { id: 'sunflower', x: 3690, y: 505, note: 1.12 }, { id: 'patch', x: 3930, y: 690 }, { id: 'strawby', x: 4230, y: 600 }, { id: 'sunflower', x: 4410, y: 490, note: 1.5, flip: true }, { id: 'bellflower', x: 3700, y: 775 }, { id: 'molehill', x: 4400, y: 770 },
  { id: 'daisy', x: 3840, y: 450 }, { id: 'rosy', x: 4060, y: 446 }, { id: 'violet', x: 4330, y: 455 }, { id: 'flutterby2', x: 3960, y: 320 }, { id: 'bee', x: 4200, y: 300 }, { id: 'scarf', x: 3230, y: 640 },
];
