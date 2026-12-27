import type { ActorDef, PartDef } from '../../../toybox/types';
import { cheeks, curve, E, eyes, fill, happy, laugh, leafy, line, pad, puffy, shine, sleepy, soft, solid, specks, star, T, type Tone } from '../art/kit';

type Hit = [x: number, y: number, r: number];
export const prop = (id: string, view: [number, number], base: [number, number], hit: Hit, parts: PartDef[], reactions: string[], more: Partial<ActorDef> = {}): ActorDef =>
  ({ id, kind: 'prop', view, scale: 1, base, hit: { x: hit[0], y: hit[1], r: hit[2] }, parts, reactions, ...more });
export const p = (name: string, pivot: [number, number], svg: string, more: Partial<PartDef> = {}): PartDef => ({ name, pivot, svg, ...more });
export const mirror = (svg: string, w: number) => `<g transform="translate(${w} 0) scale(-1 1)">${svg}</g>`;

// ---------- sky
const ray = Array.from({ length: 12 }, (_, i) => `<g transform="rotate(${i * 30} 120 120)">${solid('M108 44Q120 6 132 44Q120 54 108 44Z', T.sun, { w: 4, soft: 3 })}</g>`).join('');
const sun = prop('sun', [240, 240], [120, 120], [120, 120, 90], [
  p('rays', [120, 120], ray, { r: { ray: 1 }, sx: { shine: .5 }, sy: { shine: .5 }, when: ['sky', 'day'] }),
  p('disc', [120, 120], solid(E(120, 120, 62), T.sun, { in: cheeks(84, 156, 136, 17) }), { when: ['sky', 'day'] }),
  p('eyes', [120, 112], eyes(100, 140, 112, 9), { when: ['eyes', 'open'], blink: true }), p('eyesH', [120, 112], happy(100, 140, 113, 10), { when: ['eyes', 'happy'] }),
  p('shades', [120, 112], solid('M72 100H168Q168 134 146 134Q126 134 122 112H118Q114 134 94 134Q72 134 72 100Z', ['#7a6a9a', '#3f3357', '#2a2040', '#2a1a35'], { w: 4, soft: 3 }) + line('M84 108L96 122M134 108L146 122', '#fff', 4, .5), { when: ['eyes', 'cool'] }),
  p('m', [120, 134], curve(120, 134, 14), { when: ['mouth', 'smile'] }), p('mo', [120, 134], laugh(120, 131, 15), { when: ['mouth', 'open'] }),
  p('moon', [120, 120], solid('M136 52C100 56 74 84 74 120C74 158 104 188 142 186C166 184 178 172 180 166C146 168 122 146 122 116C122 84 146 66 136 52Z', ['#fffef0', '#fff3c4', '#ecd79a', '#a99463'], {}) + sleepy(88, 110, 118, 7) + curve(100, 138, 8), { when: ['sky', 'night'] }),
], ['sunSpin', 'sunCool', 'sunShine'], { secret: { every: 4, play: 'nightfall' }, look: { sky: 'day', eyes: 'open', mouth: 'smile' }, idle: { ray: [10, .06], sq: [.015, .3] } });

const cloudShape = 'M52 112C22 112 14 84 38 74C32 46 70 34 84 52C96 22 146 24 150 58C182 50 200 84 178 100C172 112 160 112 150 112Z';
const cloud = prop('cloud', [210, 130], [110, 112], [108, 76, 80], [
  p('c', [110, 112], solid(cloudShape, T.white, { soft: 10, in: line('M52 60q14-14 26 0M112 44q16-14 28 2M150 74q12-10 22 2M66 100q12-8 22 0', '#c3d3ee', 4, .6) })), p('zz', [104, 82], sleepy(88, 120, 80, 8) + curve(104, 92, 7), { when: ['eyes', 'open'] }), p('face', [104, 82], happy(88, 120, 82, 8) + laugh(104, 88, 9) + cheeks(76, 132, 92, 11), { when: ['eyes', 'happy'] }),
], ['cloudRain', 'cloudPuff'], { look: { eyes: 'open' }, secret: { every: 3, play: 'rainbow' }, idle: { sq: [.02, .2], x: [10, .04], y: [4, .1] } });
const wool = ['#8a7690', '#6b5670', '#4d3c55', '#33263b'] as Parameters<typeof solid>[1];
/** Two soft leaf-shaped ears, sticking out sideways from a head this wide. */
const sheepEars = (x: number, y: number, rx: number, k: number) => [-1, 1].map(d => { const a = x + d * rx * .72, e = (l: number, h: number) => `M${a} ${y - h * .55 * k}Q${a + d * l * .6 * k} ${y - h * k} ${a + d * l * k} ${y + h * .15 * k}Q${a + d * l * .55 * k} ${y + h * k} ${a} ${y + h * .55 * k}Z`; return solid(e(29, 12), wool, { w: 4 * k ** .5, soft: 2 }) + fill(e(21, 6), '#f0a9b8'); }).join('');
const sheepCloud = prop('sheepCloud', [210, 160], [110, 132], [108, 90, 80], [
  p('legs', [110, 118], line('M78 112v24M100 114v24M130 114v24M150 112v24', '#5c4a5e', 8), { rest: { sy: 0 }, sy: { sheep: 1 } }),
  p('c', [110, 112], solid(cloudShape, T.white, { soft: 10 })),
  p('head', [60, 84], sheepEars(52, 80, 23, 1) + solid(E(52, 86, 23, 25), ['#8a7690', '#6b5670', '#4d3c55', '#33263b'], { w: 4.5, soft: 4 }) + fill(E(44, 82, 6.5), '#fff') + fill(E(61, 82, 6.5), '#fff') + fill(E(43, 83, 3.4), '#2f1730') + fill(E(60, 83, 3.4), '#2f1730') + line('M46 98q6 5 12 0', '#e9b9c8', 3.5) + solid(puffy(56, 62, 15, 9, 6), T.white, { w: 3.5, soft: 2 }), { rest: { sx: 0, sy: 0 }, sx: { sheep: 1 }, sy: { sheep: 1 } }),
], ['baa', 'baaHop'], { idle: { sq: [.02, .2], x: [8, .04, 1], y: [4, .1, 2] } });
const hillSheep = prop('hillSheep', [120, 100], [60, 88], [60, 55, 50], [
  p('legs', [60, 84], line('M42 66v20M56 68v20M72 68v20M84 66v20', '#4d3c55', 6)), p('w', [60, 70], solid(puffy(64, 50, 34, 24, 11), T.white, { w: 4, soft: 5 })),
  p('head', [36, 50], sheepEars(28, 44, 13, .62) + solid(E(28, 48, 13, 15), ['#8a7690', '#6b5670', '#4d3c55', '#33263b'], { w: 3.5, soft: 2 }) + fill(E(24, 45, 2.6), '#fff') + fill(E(33, 45, 2.6), '#fff'), { r: { head: 1 } }),
], ['baaHop'], { idle: { head: [9, .12] } });
const balloon = prop('balloon', [160, 230], [80, 215], [80, 90, 76], [
  p('b', [80, 215], line('M58 132L66 178M102 132L94 178', '#8a6a4a', 3.5) + solid('M80 16C124 16 146 48 142 80C138 112 112 130 100 142H60C48 130 22 112 18 80C14 48 36 16 80 16Z', T.red, { soft: 10, in: fill('M80 16C56 40 54 110 66 142H94C106 110 104 40 80 16Z', '#ffe7b0', .95) + fill('M18 80Q10 40 42 24Q24 60 44 132Z', '#8ecdf5', .9) + fill('M142 80Q150 40 118 24Q136 60 116 132Z', '#8ecdf5', .9) }) + solid('M62 176H98L94 206H66Z', T.wood, { w: 4, soft: 3, in: line('M62 188H98', '#6b4433', 2.5, .5) })),
  p('pilot', [80, 178], solid(E(80, 164, 13, 15), T.brown, { w: 3.5, soft: 2 }) + solid(E(70, 150, 5), T.brown, { w: 3, soft: 1 }) + solid(E(90, 150, 5), T.brown, { w: 3, soft: 1 }) + eyes(75, 86, 163, 2.8), { rest: { sy: .6 }, sy: { peek: .5 }, r: { head: 1 } }),
], ['balloonWave', 'balloonBob'], { secret: { every: 4, play: 'confetti' }, idle: { rot: [2.5, .1], y: [9, .08] } });

// ---------- plants
const reedHead = (x: number, y: number, r: number) => `<g transform="rotate(${r} ${x} ${y})">${line(`M${x} ${y - 38}v-14`, '#8a9a4a', 4)}${solid(`M${x - 10} ${y - 30}q0-10 10-10q10 0 10 10v52q0 10-10 10q-10 0-10-10Z`, T.brown, { w: 4.5, soft: 4 })}</g>`;
const reeds = prop('reeds', [180, 250], [90, 240], [90, 110, 80], [
  p('back', [90, 240], solid('M70 242Q44 160 18 112Q62 150 84 240Z', T.leaf, { w: 4.5, soft: 4 }) + solid('M104 242Q128 150 164 100Q148 170 120 242Z', T.leaf, { w: 4.5, soft: 4 }), { r: { sway: .7 } }),
  p('a', [86, 240], line('M86 240Q80 150 72 80', '#4c9a4c', 7) + reedHead(72, 66, -4), { r: { sway: 1.2 } }), p('b', [100, 240], line('M100 240Q106 170 116 110', '#4c9a4c', 7) + reedHead(118, 96, 7), { r: { sway: 1 } }),
  p('front', [90, 240], solid('M88 242Q92 170 60 130Q104 160 106 242Z', T.leaf, { w: 4.5, soft: 4 }), { r: { sway: .5 } }),
], ['rustle', 'fluffPop'], { secret: { every: 3, play: 'dragonflies' }, idle: { sway: [2.5, .2] } });

const bell = (x: number, y: number) => solid(`M${x - 15} ${y + 24}Q${x - 14} ${y - 6} ${x} ${y - 6}Q${x + 14} ${y - 6} ${x + 15} ${y + 24}q-7 6-10-1q-5 7-10 0q-4 6-10 1Z`, T.blue, { w: 4, soft: 4 });
const bellflower = prop('bellflower', [170, 190], [70, 182], [84, 96, 75], [
  p('leaf', [70, 182], solid('M68 184Q26 160 16 116Q60 130 78 182Z', T.leaf, { w: 4.5, soft: 4 }) + solid('M76 184Q112 170 124 138Q92 142 72 178Z', T.leaf, { w: 4.5, soft: 4 }), { r: { sway: .4 } }),
  { name: 'stem', pivot: [70, 182], r: { sway: 1 }, group: [p('st', [70, 182], line('M70 182Q60 90 88 52Q114 26 144 52', '#4c9a4c', 7)),
    p('b1', [76, 78], bell(66, 92), { r: { bell: 1 } }), p('b2', [98, 46], bell(98, 56), { r: { bell: -1.1 } }), p('b3', [144, 52], bell(144, 62), { r: { bell: 1.2 } })] },
], ['chimeUp', 'chimeDown', 'chimeTrill'], { idle: { sway: [2, .22], bell: [4, .3] } });

export const petals = (x: number, y: number, r: number, k: number, t: Tone) => Array.from({ length: k }, (_, i) => `<g transform="rotate(${i * 360 / k} ${x} ${y})">${solid(`M${x - r * .3} ${y - r * .3}Q${x - r * .48} ${y - r * 1.06} ${x} ${y - r * 1.04}Q${x + r * .48} ${y - r * 1.06} ${x + r * .3} ${y - r * .3}Z`, t, { w: 3.5, soft: 3 })}</g>`).join('');
const daisy = (id: string, t: Tone, k: number) => prop(id, [120, 150], [60, 144], [60, 70, 75], [
  p('stem', [60, 144], line('M60 144Q56 110 60 60', '#4c9a4c', 7) + solid('M58 126Q30 126 20 104Q50 100 60 118Z', T.leaf, { w: 4, soft: 3 }), { r: { sway: 1 } }),
  { name: 'top', pivot: [60, 144], r: { sway: 1 }, group: [p('petals', [60, 54], petals(60, 54, 36, k, t), { r: { petal: 1 }, sx: { bloom: 1 }, sy: { bloom: 1 } }), p('mid', [60, 54], solid(E(60, 54, 17), T.sun, { w: 4, soft: 4, in: cheeks(50, 70, 59, 6) }) + eyes(54, 66, 52, 3) + curve(60, 57, 4))] },
], ['petalSpin', 'bloom', 'nod'], { secret: { every: 4, play: 'beeVisit' }, idle: { sway: [3, .23], petal: [4, .1] } });
const sunflower = prop('sunflower', [190, 330], [95, 322], [95, 100, 84], [
  { name: 'top', pivot: [95, 322], r: { sway: 1 }, group: [
    p('stem', [95, 322], line('M95 322Q86 220 95 120', '#357a45', 13) + line('M95 322Q86 220 95 120', '#74c05b', 6) + solid('M92 256Q44 262 28 222Q72 206 94 240Z', T.leaf, { soft: 5 }) + solid('M94 226Q142 226 156 188Q112 176 92 208Z', T.leaf, { soft: 5 })),
    p('petals', [95, 96], petals(95, 96, 78, 13, T.sun), { r: { petal: 1 } }), p('disc', [95, 96], solid(E(95, 96, 45), T.brown, { soft: 8, in: cheeks(70, 120, 108, 14) })),
    p('e', [95, 90], eyes(78, 112, 90, 7.5), { when: ['eyes', 'open'], blink: true }), p('eh', [95, 90], happy(78, 112, 91, 8), { when: ['eyes', 'happy'] }), p('m', [95, 106], curve(95, 106, 11), { when: ['mouth', 'smile'] }), p('mo', [95, 106], laugh(95, 103, 14), { when: ['mouth', 'open'] })] },
], ['singLow', 'singHigh', 'nod'], { gives: 'seed', look: { eyes: 'open', mouth: 'smile' }, idle: { sway: [2.5, .2], petal: [3, .1] } });

const berryDot = (x: number, y: number, r = 11) => solid(E(x, y, r), T.berry, { w: 3.5, soft: 3, in: shine(x - 4, y - 4, 3.5, 2.5) });
const bush = prop('berryBush', [250, 190], [125, 180], [125, 104, 100], [
  p('b', [125, 180], solid(puffy(125, 112, 98, 66, 13, 1.06), T.bush, { soft: 14, in: leafy(125, 112, 100, 68, 60, '#cdf0a0', '#2f7145') }) + line('M70 90q12-12 24 0M140 76q12-12 24 0M96 140q12-12 24 0M168 128q12-12 24 0', '#357a45', 4.5, .5), { r: { sway: .5 } }),
  p('eyes', [125, 118], fill(E(125, 118, 44, 22), '#1f4030') + fill(E(108, 118, 12, 13), '#fff8c8') + fill(E(142, 118, 12, 13), '#fff8c8') + fill(E(109, 119, 6, 8), '#2f1730') + fill(E(143, 119, 6, 8), '#2f1730'), { rest: { sy: 0 }, sy: { peek: 1 } }),
  p('fruit', [125, 180], [[62, 112], [88, 72], [130, 56], [172, 84], [194, 124], [150, 152], [84, 150]].map(([x, y]) => berryDot(x, y)).join('') + [[70, 86], [150, 88], [178, 142], [110, 136]].map(([x, y]) => solid(puffy(x, y, 9, 8, 5, 1.3), T.white, { w: 2.5, soft: 2 }) + fill(E(x, y, 3.4), '#ffd95e')).join(''), { r: { sway: .8 }, y: { shiver: 1 } }),
], ['bushShake', 'bushShake2'], { gives: 'berry', secret: { every: 3, play: 'bushEyes' }, idle: { sway: [1.4, .2] } });

const bark = 'M118 396Q132 330 122 262Q114 214 92 184L112 172Q132 196 142 212Q146 180 140 150H166Q164 190 170 214Q186 190 208 172L224 188Q196 220 190 266Q184 330 204 396Q160 408 118 396Z';
const starTree = prop('starTree', [320, 410], [160, 398], [160, 118, 126], [
  p('trunk', [160, 398], solid(bark, T.wood, { soft: 9, in: line('M146 280v50M166 250v40M156 350v30M134 340q6 20 0 44M180 300q-6 24 2 60M150 214q8 14 20 2', '#6b4433', 4, .4) + fill(E(160, 300, 13, 17), '#6b4433', .35) + line(E(160, 300, 19, 24), '#6b4433', 3, .3) + fill('M112 396Q140 366 172 384T206 396V412H112Z', '#8fd05f', .85) })),
  p('crown', [160, 230], solid(puffy(160, 118, 132, 94, 15, 1.05), ['#ffe9f2', '#ffbfd6', '#f08fb4', '#a4557c'], { soft: 18, in: leafy(160, 118, 134, 96, 90, '#fff6fa', '#c0588a') }) + line('M80 100q14-14 28 0M150 60q14-14 28 0M200 120q14-14 28 0M110 160q14-14 28 0', '#c86a95', 5, .45), { r: { sway: .7 } }),
  p('stars', [160, 230], [[76, 128, -10], [128, 82, 12], [196, 74, -8], [246, 128, 10], [174, 156, 0], [112, 182, 8], [222, 186, -14]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})">${solid(star(x, y, 20), T.sun, { w: 4, soft: 3 })}</g>`).join(''), { r: { sway: 1 }, y: { shiver: 1 } }),
], ['treeShake', 'petalFall'], { gives: 'starfruit', secret: { every: 4, play: 'birdsOut' }, idle: { sway: [1.2, .16] } });

const cap = (x: number, y: number, r: number, t: Tone) => solid(`M${x - r * .3} ${y}Q${x - r * .42} ${y + r * .9} ${x - r * .36} ${y + r * 1.1}Q${x} ${y + r * 1.26} ${x + r * .36} ${y + r * 1.1}Q${x + r * .42} ${y + r * .9} ${x + r * .3} ${y}Z`, T.cream, { w: 4.5, soft: 4 }) + solid(`M${x - r} ${y + r * .1}C${x - r} ${y - r * 1.05} ${x + r} ${y - r * 1.05} ${x + r} ${y + r * .1}Q${x} ${y + r * .42} ${x - r} ${y + r * .1}Z`, t, { soft: 6, in: fill(E(x - r * .4, y - r * .3, r * .17, r * .13), '#fff8e8') + fill(E(x + r * .16, y - r * .5, r * .2, r * .14), '#fff8e8') + fill(E(x + r * .56, y - r * .12, r * .14, r * .12), '#fff8e8') });
const shrooms = prop('shrooms', [240, 170], [120, 160], [120, 98, 96], [
  p('l', [62, 150], cap(62, 108, 38, T.lilac), { sy: { b1: -1 }, sx: { b1: .6 } }), p('r', [186, 154], cap(186, 118, 32, T.teal), { sy: { b2: -1 }, sx: { b2: .6 } }), p('m', [122, 160], cap(122, 82, 58, T.red), { sy: { b3: -1 }, sx: { b3: .6 } }),
], ['boingA', 'boingB', 'boingC'], { gives: 'mushroom', idle: { b1: [.02, .3], b2: [.02, .36, 1], b3: [.015, .28, 2] } });

// ---------- homes and hiding places
const mouse = solid(E(30, 40, 13), T.stone, { w: 4, soft: 3 }) + solid(E(66, 40, 13), T.stone, { w: 4, soft: 3 }) + solid('M48 40C70 40 78 58 76 74C76 100 68 118 48 118C28 118 20 100 20 74C18 58 26 40 48 40Z', T.stone, { w: 4.5, soft: 5, in: fill(E(48, 100, 16, 18), '#fff8e8') + cheeks(31, 65, 76, 9) }) + eyes(38, 58, 66, 5.5) + fill(E(48, 74, 4, 3), '#ea6a97') + curve(48, 78, 6);
const owl = solid('M48 34C78 34 82 62 80 86C78 110 66 118 48 118C30 118 18 110 16 86C14 62 18 34 48 34Z', T.brown, { w: 4.5, soft: 5, in: fill(E(48, 98, 18, 18), '#fbe3c4') }) + line('M22 40L30 48M74 40L66 48', '#5c3a30', 5) + fill(E(35, 62, 14), '#fff8e8') + fill(E(61, 62, 14), '#fff8e8') + eyes(36, 60, 62, 7) + solid('M42 70h12l-6 11Z', T.peach, { w: 3, soft: 1 });
const doorTree = prop('doorTree', [340, 430], [170, 418], [170, 330, 92], [
  p('trunk', [170, 418], solid('M92 418Q112 350 104 280Q98 226 70 190L98 176Q122 204 130 226Q138 190 134 150H206Q202 190 210 226Q218 204 242 176L270 190Q242 226 236 280Q228 350 248 418Q170 432 92 418Z', T.wood, { soft: 12, in: line('M112 250q8 40 0 90M226 260q-8 40 4 90M150 200q10 20 4 50M190 180q-6 20 0 30', '#6b4433', 5, .35) + fill('M88 420Q104 386 128 400V424H88ZM214 424V398Q240 384 254 420Z', '#8fd05f', .85) }) + solid(E(200, 226, 15, 18), ['#8a5b40', '#5b3826', '#43281b', '#43281b'], { w: 4, soft: 2 })),
  p('room', [170, 408], fill('M128 412V336Q128 292 170 292Q212 292 212 336V412Z', '#ffdf8a') + fill('M128 412V396H212V412Z', '#d99a5a') + soft(170, 340, 50, 60, '#fff8d0', .9)),
  p('mouse', [170, 408], `<g transform="translate(126 292)">${mouse}</g>`, { when: ['guest', 'mouse'], rest: { sy: 0 }, sy: { peek: 1 } }), p('owl', [170, 408], `<g transform="translate(122 292)">${owl}</g>`, { when: ['guest', 'owl'], rest: { sy: 0 }, sy: { peek: 1 } }),
  p('frame', [170, 408], line('M126 414V336Q126 290 170 290Q214 290 214 336V414', '#6b4433', 9)),
  p('door', [130, 408], solid('M130 412V336Q130 294 170 294Q210 294 210 336V412Z', T.red, { soft: 7, in: line('M157 296V412M184 298V412', '#97323f', 3, .4) }) + solid(E(170, 332, 12), T.sun, { w: 3.5, soft: 3 }) + fill(E(196, 366, 6), '#ffd95e'), { sx: { door: -.84 } }),
  p('crown', [170, 220], solid(puffy(170, 116, 148, 98, 16, 1.05), T.bush, { soft: 18, in: leafy(170, 116, 150, 100, 100, '#cdf0a0', '#2f7145') }) + line('M80 100q14-14 28 0M160 58q14-14 28 0M220 116q14-14 28 0M120 160q14-14 28 0', '#357a45', 5, .45), { r: { sway: .6 } }),
], ['doorMouse', 'doorOwl', 'doorParty'], { order: 'seq', look: { guest: 'mouse' }, idle: { sway: [1.2, .15] } });

const hog = solid(puffy(70, 52, 44, 36, 13, 1.12), T.brown, { w: 4.5, soft: 6 }) + solid('M40 34C62 32 72 48 70 62C68 80 50 86 36 82C18 80 6 72 6 64C10 50 22 36 40 34Z', T.cream, { w: 4.5, soft: 5, in: cheeks(30, 58, 68, 9) }) + eyes(28, 48, 54, 5) + fill(E(8, 63, 6), '#3b2036') + curve(26, 68, 6);
const log = prop('log', [290, 150], [150, 138], [140, 90, 88], [
  p('hole', [66, 90], solid(E(66, 88, 38, 42), ['#7a4b34', '#54301f', '#3c2116', '#6b4433'], { w: 6, soft: 5 })), p('hog', [80, 92], `<g transform="translate(30 38)">${hog}</g>`, { x: { peek: -58 }, rest: { a: 0 }, a: { peek: 3 }, y: { shiver: 1 } }),
  p('log', [160, 138], solid('M70 46H232Q262 52 264 90Q262 128 232 132H70Q102 118 104 88Q102 56 70 46Z', T.wood, { soft: 9, in: line('M126 68H190M140 100H226M120 118H160M204 84H240M112 88H128M180 122H232', '#6b4433', 4, .45) + fill(E(176, 86, 12, 8), '#6b4433', .3) + line(E(176, 86, 19, 13), '#6b4433', 3, .3) }) + solid(puffy(190, 48, 42, 11, 8), T.leaf, { w: 4, soft: 4 }) + solid(E(222, 34, 10, 7), T.red, { w: 3.5, soft: 2 })),
], ['logKnock', 'hogPeek'], { order: 'seq', secret: { every: 6, play: 'hogDance' } });

const petalsAt = (x: number, y: number) => puffy(x, y, 8, 7, 5, 1.3);
const rockShape = 'M36 118C22 84 54 40 104 36C160 32 200 70 194 118Q112 134 36 118Z', shellIn = fill(puffy(92, 48, 34, 11, 7), '#8fd05f', .95) + line('M84 78q10 8 24 2M142 72q10 8 22 2M112 104q12 8 28 0', '#62607c', 4.5, .4);
const turtleRock = prop('turtleRock', [240, 150], [115, 128], [115, 84, 88], [
  p('legs', [115, 120], solid(E(66, 122, 19, 12), T.teal, { w: 4.5, soft: 3 }) + solid(E(162, 122, 19, 12), T.teal, { w: 4.5, soft: 3 }), { rest: { sy: 0 }, sy: { peek: 1 } }),
  p('head', [60, 104], solid('M30 58C54 56 62 74 60 92Q74 104 78 118H38Q14 112 8 92C6 72 14 60 30 58Z', T.teal, { w: 4.5, soft: 5, in: cheeks(18, 50, 94, 10) }) + eyes(24, 46, 82, 6.5) + curve(34, 96, 8), { x: { peek: -14 }, rest: { sx: 0, sy: 0 }, sx: { peek: 1 }, sy: { peek: 1 }, r: { head: 1 } }),
  p('rock', [115, 126], solid(rockShape, T.stone, { soft: 10, in: shellIn + specks([[62, 92, 5], [72, 100, 3], [170, 90, 5], [160, 104, 4], [120, 62, 4], [150, 58, 3]], '#fff', .5) + specks([[88, 96, 4], [186, 106, 4], [128, 92, 3]], '#62607c', .4) }) + solid(petalsAt(170, 48), T.rose, { w: 3, soft: 2 }) + fill(E(170, 48, 4), '#ffd95e')),
], ['rockWobble', 'rockWobble'], { secret: { every: 3, play: 'turtleWake' } });

const molehill = prop('molehill', [200, 160], [100, 146], [100, 96, 80], [
  p('mole', [100, 126], solid('M100 24C134 24 142 56 140 86V132H60V86C58 56 66 24 100 24Z', ['#a08fa8', '#7b6a86', '#5b4c66', '#3d3148'], { soft: 7, in: cheeks(74, 126, 76, 12) }) + happy(82, 118, 62, 7) + solid(E(100, 74, 13, 10), T.rose, { w: 4, soft: 3 }) + solid('M56 100q-14-4-16 10q8 12 24 4Z', T.rose, { w: 4, soft: 2 }) + solid('M144 100q14-4 16 10q-8 12-24 4Z', T.rose, { w: 4, soft: 2 }) + `<g>${solid('M76 32Q80 6 100 6Q120 6 124 32Q100 40 76 32Z', T.sun, { w: 4, soft: 3 })}${solid(E(100, 20, 7), T.white, { w: 3, soft: 1 })}</g>`, { rest: { sy: 0 }, sy: { peek: 1 }, r: { head: 1 } }),
  p('hill', [100, 146], solid('M16 146Q34 98 74 102Q100 86 128 102Q166 98 184 146Q100 160 16 146Z', T.brown, { soft: 7, in: fill(E(60, 126, 6, 4), '#7a4b34') + fill(E(120, 120, 7, 4), '#7a4b34') + fill(E(146, 136, 5, 3), '#7a4b34') })),
], ['molePop', 'moleTwirl', 'moleDuck'], { order: 'seq' });

const nest = prop('nest', [280, 120], [140, 104], [140, 70, 80], [p('n', [140, 104], solid('M20 56Q140 22 260 56Q258 108 140 112Q22 108 20 56Z', T.straw, { soft: 8, in: line('M40 66L110 84M70 92L160 72M130 98L230 66M180 94L244 78M50 80L96 58M190 60L220 90', '#86602f', 4, .5) }) + line('M26 58L6 44M40 50L24 32M250 54L272 42M238 48L254 32', '#c49544', 5))], ['rustle']);
const eggShape = 'M60 18C88 18 104 62 104 88C104 116 84 130 60 130C36 130 16 116 16 88C16 62 32 18 60 18Z', zig = 'M14 76L30 64L44 80L60 62L76 80L90 64L106 78';
const spots = fill(E(40, 58, 8, 7), '#8ecdf5', .8) + fill(E(76, 48, 6, 6), '#8ecdf5', .8) + fill(E(70, 98, 9, 8), '#8ecdf5', .8) + fill(E(36, 100, 6, 6), '#8ecdf5', .8);
const egg = prop('egg', [120, 140], [60, 130], [60, 78, 62], [
  p('whole', [60, 130], solid(eggShape, T.cream, { soft: 8, in: spots }), { when: ['shell', 'whole|crack'] }), p('crack', [60, 130], line(zig, '#b08a66', 5), { when: ['shell', 'crack'] }),
  p('half', [60, 130], solid('M16 88L30 74L44 90L60 72L76 90L90 74L104 88C104 116 84 130 60 130C36 130 16 116 16 88Z', T.cream, { soft: 7, in: spots }), { when: ['shell', 'open'] }),
], ['eggWobble', 'eggCrack', 'eggHatch'], { order: 'seq', look: { shell: 'whole' }, scale: .72 });

const stump = prop('stump', [240, 150], [120, 138], [120, 84, 84], [p('s', [120, 138], solid('M46 62Q54 104 26 134Q120 152 214 134Q186 104 194 62Z', T.wood, { soft: 8, in: line('M84 90v34M120 98v30M160 88v34M100 104v24M140 102v28M182 90v30', '#6b4433', 4, .4) + fill('M20 140Q46 112 84 130T150 134T220 138V156H20Z', '#8fd05f', .8) }) + solid(E(120, 60, 76, 26), T.cream, { soft: 6, line: '#6b4433', in: line(E(120, 60, 50, 16), '#c99464', 4, .7) + line(E(120, 60, 24, 7), '#c99464', 4, .7) + line(E(120, 60, 64, 21) + E(120, 60, 37, 11), '#c99464', 3, .45) + line('M150 66L190 74M96 54L60 48', '#b0805a', 3, .5) }) + solid('M44 116q-16-2-18 8q12 10 26 4Z', T.peach, { w: 3.5, soft: 2 }) + solid('M58 100q-18-4-20 8q12 10 28 2Z', T.peach, { w: 3.5, soft: 2 }) + solid('M200 116q20-16 28 0q-6 16-28 14Z', T.leaf, { w: 4, soft: 3 }))], ['knock']);
const drum = prop('drum', [170, 150], [85, 138], [85, 74, 75], [p('d', [85, 138], solid('M18 52Q14 130 26 132Q85 150 144 132Q156 130 152 52Z', T.red, { soft: 8, in: line('M20 60L46 128L72 62L98 132L124 60L148 124', '#fff1d8', 5, .8) + fill('M10 112Q85 136 160 112V128Q85 152 10 128Z', '#ffd95e', .95) + specks([[34, 128, 4], [60, 134, 4], [86, 136, 4], [112, 134, 4], [136, 128, 4]], '#97323f', .8) }) + solid(E(85, 50, 68, 24), T.cream, { soft: 6, in: line(E(85, 50, 56, 18), '#c9a676', 3, .6) + fill(E(85, 50, 24, 8), '#f2d6b0', .8) }) + specks([[24, 62, 4], [52, 72, 4], [85, 76, 4], [118, 72, 4], [146, 62, 4]], '#7a3340', .9))], ['drum1', 'drumRoll']);
const leaves = ([[60, 70, -30, T.peach], [110, 50, 20, T.red], [160, 74, 40, T.sun], [86, 100, 10, T.sun], [140, 108, -20, T.peach], [48, 112, 30, T.red], [184, 112, -40, T.peach], [112, 82, -60, T.sun]] as [number, number, number, Tone][]).map(([x, y, r, t]) => `<g transform="rotate(${r} ${x} ${y})">${solid(`M${x - 34} ${y}Q${x} ${y - 32} ${x + 34} ${y}Q${x} ${y + 32} ${x - 34} ${y}Z`, t, { w: 4, soft: 4, in: line(`M${x - 28} ${y}H${x + 26}`, t[3], 3, .5) })}</g>`).join('');
const leafPile = prop('leafPile', [230, 150], [115, 138], [115, 88, 88], [
  p('hog', [115, 128], `<g transform="translate(52 24)">${hog}</g>`, { rest: { sy: 0 }, sy: { peek: 1 }, y: { peek: -46 }, r: { head: 1 } }), p('leaves', [115, 138], solid(puffy(115, 104, 84, 32, 12), T.peach, { soft: 8 }) + leaves, { sy: { heap: 1 }, r: { sway: 1 } }),
], ['leafKick', 'leafKick2'], { secret: { every: 3, play: 'hogSurprise' } });

// ---------- water
const lilypad = prop('lilypad', [170, 80], [85, 52], [85, 46, 62], [p('p', [85, 52], solid(pad(85, 46, 72, 24), T.leaf, { soft: 5, in: ['M85 44L30 36', 'M85 44L32 58', 'M85 44L78 68', 'M85 44L138 58', 'M85 44L146 40'].map(d => line(d, '#4c9a4c', 3, .5)).join('') }))], ['padNote'], { flat: true, idle: { y: [2, .3], rot: [1.2, .2] } });
const bigPad = prop('bigPad', [290, 120], [145, 76], [145, 70, 100], [p('p', [145, 76], solid(pad(145, 66, 128, 40), T.leaf, { soft: 8, in: ['M145 62L50 50', 'M145 62L52 84', 'M145 62L136 104', 'M145 62L236 86', 'M145 62L254 56'].map(d => line(d, '#4c9a4c', 4, .5)).join('') }) + petals(232, 48, 26, 7, T.rose) + solid(E(232, 48, 9), T.sun, { w: 3, soft: 2 }))], ['padBounce'], { flat: true, idle: { y: [2.5, .22], rot: [.8, .15] } });
const boat = prop('boat', [200, 170], [100, 140], [100, 90, 84], [
  p('b', [100, 140], solid('M100 20L64 98H136Z', T.white, { soft: 6, in: fill('M100 20L100 98H136Z', '#c4d4ee', .7) }) + solid('M14 84L70 98H130L186 84Q168 140 146 144H54Q32 140 14 84Z', T.white, { soft: 7, in: fill('M100 98H130L186 84Q168 140 146 144H100Z', '#c4d4ee', .6) + line('M20 104Q100 132 180 104', '#fb7a6c', 8, .9) + specks([[52, 128, 4], [78, 133, 4], [122, 133, 4], [148, 128, 4]], '#5b9fdc', .9) }) + solid('M100 20q22-14 34 0q-14 14-34 4Z', T.red, { w: 4, soft: 2 })),
], ['toot', 'boatRock'], { secret: { every: 4, play: 'boatSail' }, idle: { rot: [4, .22], y: [3, .3] } });
const chest = prop('chest', [220, 200], [110, 170], [110, 120, 88], [
  p('in', [110, 120], fill('M34 128V104H186V128Z', '#5b3826') + solid('M40 122Q60 88 84 104Q104 78 128 102Q156 84 180 122Z', T.sun, { w: 4, soft: 5 }) + solid(E(90, 104, 11), T.white, { w: 3.5, soft: 2 }) + solid(E(138, 106, 11), T.rose, { w: 3.5, soft: 2 })),
  p('crab', [110, 124], solid(E(110, 88, 36, 25), T.red, { w: 4.5, soft: 5, in: cheeks(90, 130, 94, 10) }) + line('M94 68V52M126 68V52', '#97323f', 5) + eye2(94, 48) + eye2(126, 48) + curve(110, 90, 9) + solid('M70 78q-26-6-22-30q12 2 14 12q4-14 18-10q4 20-10 28Z', T.red, { w: 4, soft: 3 }) + solid('M150 78q26-6 22-30q-12 2-14 12q-4-14-18-10q-4 20 10 28Z', T.red, { w: 4, soft: 3 }), { rest: { sy: 0 }, sy: { peek: 1 }, r: { head: 1 } }),
  p('box', [110, 170], solid('M26 118H194V160Q194 172 180 172H40Q26 172 26 160Z', T.wood, { soft: 8, in: line('M60 118V172M160 118V172', '#ffd95e', 9) }) + solid('M98 112H122V138Q110 148 98 138Z', T.sun, { w: 4, soft: 3 })),
  p('lid', [110, 118], solid('M26 120V98Q28 66 60 66H160Q192 66 194 98V120Z', T.wood, { soft: 8, in: line('M60 66V120M160 66V120', '#ffd95e', 9) }), { y: { lid: -34 }, r: { lid: -9 }, sy: { lid: -.35 } }),
], ['chestBubbles', 'chestCrab', 'chestGold'], { order: 'seq', idle: { rot: [1.2, .16], y: [2, .22] } });
function eye2(x: number, y: number) { return fill(E(x, y, 9), '#fff') + line(E(x, y, 9), '#97323f', 3.5) + fill(E(x + 1, y + 1, 4.5), '#2f1730'); }
const fishArt = (t: Tone) => solid('M150 60Q186 30 192 44Q184 60 192 80Q180 92 150 68Z', t, { w: 4.5, soft: 4 }) + solid('M100 26Q92 4 118 8Q134 16 130 34Z', t, { w: 4.5, soft: 3 }) + solid('M20 64C26 34 62 22 100 24C136 26 160 48 162 64C158 84 134 102 98 104C60 104 28 92 20 64Z', t, { soft: 8, in: cheeks(46, 200, 78, 12) + line('M84 46q12 18 0 38M106 44q12 20 0 42', t[3], 4, .35) }) + eyes(48, 48, 58, 8) + curve(30, 74, 6);
const fish = prop('fish', [210, 120], [100, 64], [100, 64, 70], [p('f', [100, 64], fishArt(T.peach))], ['fishJump'], { scale: .7 });
const fishShadow = prop('fishShadow', [210, 120], [100, 64], [100, 64, 75], [p('f', [100, 64], fill('M20 64C26 38 62 28 100 30C136 32 152 50 156 60Q186 36 192 46Q184 60 192 80Q180 88 154 70C146 86 130 98 98 98C60 98 28 88 20 64Z', '#1f6f80', .32), { sx: { wag: .1 } })], ['fishDart'], { scale: .8, flat: true, idle: { wag: [1, 1.2], rot: [4, .3] } });

const fallStreaks = [46, 82, 120, 158, 192].map((x, i) => line(`M${x} ${40 + i * 13 % 40}V${120 + i * 17 % 50}M${x + 8} ${190 + i * 11 % 30}V${270 + i * 7 % 40}`, '#fff', 7, .65)).join('');
const cliff = (x: number, y: number, w: number, h: number) => solid(`M${x} ${y + h}Q${x - 10} ${y + h * .5} ${x + w * .1} ${y + h * .2}Q${x + w * .3} ${y - 6} ${x + w * .6} ${y + 2}Q${x + w} ${y + 10} ${x + w} ${y + h * .4}V${y + h}Z`, T.stone, { soft: 12, in: line(`M${x + w * .3} ${y + h * .4}h${w * .3}M${x + w * .2} ${y + h * .7}h${w * .4}`, '#62607c', 5, .35) });
const waterfall = prop('waterfall', [420, 390], [210, 366], [210, 230, 110], [
  p('back', [210, 366], cliff(20, 60, 180, 306) + mirror(cliff(20, 40, 180, 326), 420) + [[34, 196, 30], [70, 300, 26], [26, 334, 22], [386, 170, 28], [350, 262, 26], [392, 318, 24]].map(([x, y, r]) => fill(`M${x - r} ${y}Q${x - r * .6} ${y - r * .6} ${x} ${y - r * .4}T${x + r} ${y}Q${x + r * .8} ${y + r * .7} ${x + r * .45} ${y + r * .35}Q${x + r * .2} ${y + r * 1.2} ${x - r * .1} ${y + r * .4}Q${x - r * .5} ${y + r * .9} ${x - r} ${y}Z`, '#7cc163') + fill(E(x - r * .25, y - r * .1, r * .45, r * .18), '#b4e38a', .9)).join('') + specks([[70, 120, 6], [96, 210, 5], [350, 110, 6], [330, 200, 5], [40, 310, 6]], '#fff', .4) + solid('M96 74Q210 26 324 60Q330 110 210 110Q90 116 96 74Z', T.leaf, { soft: 8 })),
  p('cave', [210, 360], fill('M118 366V180Q120 106 210 104Q300 106 302 180V366Z', '#34305a') + soft(210, 300, 90, 80, '#9a86e8', .8) + [[142, 344, 26, T.teal], [170, 354, 18, T.lilac], [276, 344, 28, T.rose], [252, 356, 16, T.teal]].map(([x, y, h, t]) => solid(`M${+x - 11} ${+y + 14}L${+x - 9} ${+y - +h * .5}L${x} ${+y - +h}L${+x + 9} ${+y - +h * .5}L${+x + 11} ${+y + 14}Z`, t as Tone, { w: 3.5, soft: 4 })).join('')),
  p('dragon', [210, 356], solid('M250 330Q300 332 296 296Q286 284 276 294Q282 312 246 312Z', T.teal, { w: 4.5, soft: 4 }) + solid('M150 356Q146 296 196 288Q262 284 270 356Q210 368 150 356Z', T.teal, { soft: 8, in: fill(E(200, 346, 34, 26), '#fff6d2', .9) }) + solid('M214 292q8-34 40-34q-4 14 6 22q-12 4-12 18Z', T.lilac, { w: 4.5, soft: 4 }) + solid('M176 230l-8-22l20 12ZM214 226l12-20l4 24Z', T.sun, { w: 4, soft: 2 }) + solid('M196 220C232 220 244 246 240 266C236 292 214 300 190 298C160 298 146 284 148 262C150 238 168 220 196 220Z', T.teal, { soft: 7, in: cheeks(166, 224, 274, 13) }), { r: { head: .4 }, sy: { snooze: 1 } }),
  p('dz', [195, 256], sleepy(176, 214, 256, 8) + curve(194, 276, 7), { when: ['drake', 'asleep'] }), p('da', [195, 256], eyes(176, 214, 254, 9) + laugh(194, 270, 10), { when: ['drake', 'awake'] }),
  { name: 'fall', pivot: [122, 104], sx: { part: -.8 }, group: [p('sheet', [210, 104], solid('M116 96Q210 78 304 96V362Q286 378 268 364Q248 380 230 366Q210 382 190 366Q170 380 152 364Q134 378 116 362Z', T.blue, { soft: 10, line: '#5b9fdc' })), p('s1', [210, 104], `<g transform="translate(90 78) scale(1 .86)">${fallStreaks}</g>`, { y: { flow: 1 } }), p('s2', [210, 104], `<g transform="translate(104 88) scale(1 .84)">${fallStreaks}</g>`, { y: { flow: -1 } })] },
  p('foam', [210, 366], solid(puffy(210, 364, 116, 20, 13), T.white, { w: 4, soft: 6, line: '#8ecdf5' }), { sy: { foam: 1 }, sx: { foam: .3 } }),
], ['fallSplash', 'fallSplash2'], { secret: { every: 3, play: 'caveOpen' }, look: { drake: 'asleep' }, idle: { flow: [16, .55], foam: [.12, .7], snooze: [.02, .3] } });

// ---------- things to carry
export const item = (id: string, kind: 'food' | 'hat', view: [number, number], base: [number, number], svg: string, more: Partial<ActorDef>): ActorDef =>
  ({ id, kind, view, scale: 1, base, hit: { x: base[0], y: base[1] - 24, r: 44 }, parts: [{ name: 'p', pivot: base, svg }], reactions: kind === 'hat' ? ['hatJig'] : ['foodHop'], draggable: true, shadow: 24, ...more });
const berry = item('berry', 'food', [80, 80], [40, 66], solid(E(40, 42, 24), T.berry, { w: 4.5, soft: 5, in: shine(31, 32, 7, 5) }) + solid('M40 22q-14-14-20-4q8 8 20 4q12-16 22-6q-8 10-22 6', T.leaf, { w: 3.5, soft: 2 }), { effect: 'yum' });
const starfruit = item('starfruit', 'food', [90, 90], [45, 78], solid(star(45, 46, 34), T.sun, { w: 4.5, soft: 5 }) + eyes(38, 52, 44, 3.4) + curve(45, 50, 4), { effect: 'starry' });
const mushroom = item('mushroom', 'food', [90, 90], [45, 80], cap(45, 42, 32, T.red), { effect: 'growBig' });
const crown = item('flowerCrown', 'hat', [150, 80], [75, 58], line(E(75, 50, 54, 14), '#4c9a4c', 8) + [[22, 50, T.rose], [48, 60, T.white], [75, 63, T.sun], [102, 60, T.rose], [128, 50, T.white]].map(([x, y, t]) => petals(+x, +y, 16, 6, t as Tone) + solid(E(+x, +y, 5), T.sun, { w: 2.5, soft: 1 })).join(''), { wear: 'head', tall: 16, power: 'cosy' });
const cone = item('partyHat', 'hat', [110, 130], [55, 118], solid('M55 18L94 112Q55 128 16 112Z', T.blue, { soft: 7, in: fill('M44 44L66 48L72 62L38 56ZM32 72L78 80L86 96L24 88Z', '#ffd95e') }) + solid(puffy(55, 18, 12, 12, 7), T.rose, { w: 4, soft: 3 }), { wear: 'head', tall: 84, power: 'dance' });
const acorn = item('acornCap', 'hat', [130, 90], [65, 76], solid('M12 66Q18 24 65 22Q112 24 118 66Q65 88 12 66Z', T.wood, { soft: 6, in: line('M20 50Q65 70 110 50M30 36Q65 52 100 36M40 26L30 74M65 22V80M90 26L100 74', '#6b4433', 3.5, .5) }) + solid('M60 24Q58 8 68 6Q74 10 70 24Z', T.wood, { w: 4, soft: 2 }), { wear: 'head', tall: 48, power: 'spin' });
const bucketArt = solid('M34 24H86L104 104Q60 118 16 104Z', T.teal, { soft: 7, in: fill('M28 48H92L96 64H24Z', '#fff1d8', .9) }) + solid(E(60, 24, 26, 8), T.teal, { w: 4, soft: 3 });
const bucket = item('bucket', 'hat', [120, 120], [60, 108], '', { wear: 'head', tall: 72, power: 'soaked', look: { fill: 'none' }, parts: [p('p', [60, 108], bucketArt), p('water', [60, 24], solid(E(60, 24, 22, 6), T.blue, { w: 3, soft: 2 }) + line('M48 23q6-3 12 0t12 0', '#fff', 2.5, .9), { when: ['fill', 'water'] })] });

// ---------- small flying things
const butterfly = (id: string, t: Tone): ActorDef => ({ id, kind: 'flyer', view: [110, 100], scale: .8, base: [55, 52], hit: { x: 55, y: 52, r: 50 }, reactions: ['loop'], idle: { flap: [.36, 3.2] }, parts: [
  p('l', [55, 52], solid('M53 48C40 8 6 10 10 36C12 50 34 54 53 52C32 56 18 68 26 82C38 94 52 74 54 56Z', t, { w: 4, soft: 4, in: fill(E(26, 32, 7), '#fff', .7) + fill(E(38, 70, 5), '#fff', .7) + line('M50 46Q34 26 18 24M50 54Q38 62 30 78', t[3], 2.5, .45) }), { sx: { flap: 1 }, rest: { sx: .75 } }), p('r', [55, 52], mirror(solid('M53 48C40 8 6 10 10 36C12 50 34 54 53 52C32 56 18 68 26 82C38 94 52 74 54 56Z', t, { w: 4, soft: 4, in: fill(E(26, 32, 7), '#fff', .7) + fill(E(38, 70, 5), '#fff', .7) + line('M50 46Q34 26 18 24M50 54Q38 62 30 78', t[3], 2.5, .45) }), 110), { sx: { flap: 1 }, rest: { sx: .75 } }),
  p('b', [55, 52], line('M53 34Q48 20 40 18M57 34Q62 20 70 18', '#5c3a30', 3) + solid('M55 32Q62 32 62 44V66Q62 78 55 80Q48 78 48 66V44Q48 32 55 32Z', T.brown, { w: 3.5, soft: 2 }))] });
const dragonfly: ActorDef = { id: 'dragonfly', voices: { flutter: 'whirr' }, kind: 'flyer', view: [140, 90], scale: .85, base: [70, 46], hit: { x: 70, y: 46, r: 52 }, reactions: ['loop'], idle: { flap: [.3, 9] }, parts: [
  p('w', [62, 44], fill('M60 44Q44 4 60 2Q76 4 66 44Z', '#c9f3ff', .85) + line('M60 44Q44 4 60 2Q76 4 66 44Z', '#5b9fdc', 3) + fill('M72 44Q74 8 92 10Q102 20 78 46Z', '#c9f3ff', .85) + line('M72 44Q74 8 92 10Q102 20 78 46Z', '#5b9fdc', 3), { sy: { flap: 1 }, rest: { sy: .8 } }),
  p('b', [70, 46], solid('M44 38H120Q132 46 120 52H44Z', T.teal, { w: 4, soft: 3 }) + solid(E(36, 46, 19), T.teal, { w: 4, soft: 4 }) + eyes(28, 42, 44, 5.5) + curve(34, 53, 5))] };
const bee: ActorDef = { id: 'bee', voices: { flutter: 'buzz' }, kind: 'flyer', view: [110, 90], scale: .8, base: [55, 50], hit: { x: 55, y: 50, r: 48 }, reactions: ['loop'], idle: { flap: [.3, 8] }, parts: [
  p('w', [60, 34], fill(E(52, 20, 13, 18), '#e9f7ff', .9) + line(E(52, 20, 13, 18), '#8ba0c4', 3) + fill(E(74, 22, 12, 17), '#e9f7ff', .9) + line(E(74, 22, 12, 17), '#8ba0c4', 3), { sy: { flap: 1 }, rest: { sy: .8 } }),
  p('b', [55, 50], solid(E(56, 54, 36, 27), T.sun, { soft: 5, in: line('M62 24V84M80 24V84', '#5c3a30', 10, .85) + cheeks(26, 200, 62, 8) }) + eyes(32, 46, 50, 4.6) + curve(38, 60, 5))] };
const bird: ActorDef = { id: 'bird', voices: { flutter: 'birdsong' }, kind: 'flyer', view: [120, 100], scale: .85, base: [60, 56], hit: { x: 60, y: 56, r: 48 }, reactions: ['loop'], idle: { flap: [.8, 3] }, parts: [
  p('b', [60, 56], solid('M92 52Q112 42 114 52Q112 66 90 64Z', T.blue, { w: 4, soft: 2 }) + solid(E(56, 56, 38, 28), T.blue, { soft: 6, in: fill(E(48, 72, 24, 14), '#fff8e8') }) + eyes(38, 38, 50, 5.5) + solid('M20 52L4 58L20 64Z', T.peach, { w: 3.5, soft: 1 })), p('w', [62, 52], solid('M52 52Q60 14 90 16Q92 44 76 58Z', T.blue, { w: 4.5, soft: 4 }), { sy: { flap: 1 } })] };
const firefly: ActorDef = { id: 'firefly', kind: 'flyer', view: [80, 80], scale: .8, base: [40, 40], hit: { x: 40, y: 40, r: 50 }, reactions: ['blinkLight'], draggable: true, idle: { glow: [.3, .5] }, parts: [p('g', [40, 40], soft(40, 44, 36, 36, '#fff38a', 1), { a: { glow: 1 }, rest: { a: .7 } }), p('b', [40, 40], fill(E(34, 28, 8, 5), '#e9f7ff', .8) + fill(E(48, 28, 8, 5), '#e9f7ff', .8) + fill(E(40, 34, 6, 9), '#5c3a30') + fill(E(40, 47, 7, 8), '#fffbb0'))] };
const bubble: ActorDef = { id: 'bubble', kind: 'bubble', view: [100, 100], scale: .9, base: [50, 50], hit: { x: 50, y: 50, r: 48 }, reactions: ['pop'], idle: { sq: [.05, .7], x: [9, .3] }, parts: [p('b', [50, 50], fill(E(50, 50, 40), '#d9f6ff', .38) + line(E(50, 50, 40), '#ffffff', 5, .95) + line('M22 62Q30 82 52 84', '#ffc4ea', 5, .7) + line('M74 30Q82 42 80 56', '#c9b8ff', 5, .7) + shine(34, 32, 11, 6, -40))] };
const arrow: ActorDef = { id: 'arrow', kind: 'arrow', view: [130, 130], scale: 1, base: [65, 65], hit: { x: 65, y: 65, r: 78 }, reactions: ['arrowPush'], idle: { x: [5, .5] }, parts: [p('a', [65, 65], solid(E(65, 65, 50), T.white, { w: 5, soft: 7, line: '#5fb7a2' }) + solid('M44 65L72 40Q80 36 80 46V84Q80 94 72 90Z', T.leaf, { w: 4.5, soft: 4 }))] };
const sproutling = prop('sproutling', [70, 80], [35, 74], [35, 45, 30], [T.white, T.rose, T.lilac, T.blue, T.peach].map((t, i) =>
  p('s' + i, [35, 74], line('M35 74V36', '#4c9a4c', 5) + petals(35, 28, 20, 6, t) + solid(E(35, 28, 7), T.sun, { w: 3, soft: 1 }), { when: ['hue', String(i)] })), ['nod'], { idle: { rot: [3, .3] }, look: { hue: '0' } });

export const props: ActorDef[] = [sun, cloud, sheepCloud, hillSheep, balloon, reeds, bellflower, daisy('daisy', T.white, 9), daisy('rosy', T.rose, 7), daisy('violet', T.lilac, 6), sunflower, bush, starTree, shrooms, doorTree, log, turtleRock, molehill, nest, egg, stump, drum, leafPile, lilypad, bigPad, boat, chest, fish, fishShadow, waterfall, berry, starfruit, mushroom, crown, cone, acorn, bucket, butterfly('flutterby', T.peach), butterfly('flutterby2', T.blue), dragonfly, bee, bird, firefly, bubble, arrow, sproutling];
