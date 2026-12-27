import type { ActorDef, PartDef } from '../../../toybox/types';
import { cheeks, curve, E, eyes, feathers, fill, happy, laugh, line, nom, ooh, pad, puffy, shine, sleepy, smile, soft, solid, specks, star, T } from '../art/kit';
import { nibArt } from '../art/nib';

/** Eyes and mouths every creature needs, placed on its own face. */
export const face = (p: [number, number], ex: [number, number], ey: number, er: number, m: [number, number, number], mouth = smile): PartDef[] => [
  { name: 'eyes', pivot: [p[0], ey], svg: eyes(ex[0], ex[1], ey, er), when: ['eyes', 'open'], blink: true },
  { name: 'eyesHappy', pivot: [p[0], ey], svg: happy(ex[0], ex[1], ey, er * 1.05), when: ['eyes', 'happy'] },
  { name: 'eyesSleepy', pivot: [p[0], ey], svg: sleepy(ex[0], ex[1], ey, er), when: ['eyes', 'sleepy'] },
  { name: 'mSmile', pivot: [m[0], m[1]], svg: mouth(m[0], m[1], m[2]), when: ['mouth', 'smile'] },
  { name: 'mOpen', pivot: [m[0], m[1]], svg: laugh(m[0], m[1] - 2, m[2] * 1.1), when: ['mouth', 'open'] },
  { name: 'mOoh', pivot: [m[0], m[1]], svg: ooh(m[0], m[1] + 5, m[2] * .55), when: ['mouth', 'ooh'] },
  { name: 'mChew', pivot: [m[0], m[1]], svg: nom(m[0], m[1] + 3, m[2] * .75), when: ['mouth', 'chew'], sy: { chew: .5 } },
];
export const calm = { eyes: 'open', mouth: 'smile' };
export const life = { sq: [.014, .4], head: [1.6, .2], tail: [6, .3], gill: [5, .27], ear: [4, .27, 1], arm: [3, .4], sprout: [5, .35, 1] } as ActorDef['idle'];
export const shared = { kind: 'creature', draggable: true, onMeet: 'hug', onSplash: 'splashIn', onHat: 'proud', onLift: 'lifted', onEat: 'eat', look: calm, idle: life } as const;

const n = (name: string, pivot: [number, number], art: Parameters<typeof nibArt>[0], more: Partial<PartDef> = {}): PartDef => ({ name, pivot, svg: nibArt(art), ...more });
export const nib: ActorDef = {
  ...shared, id: 'nib', view: [600, 640], scale: .42, base: [300, 598], hit: { x: 300, y: 330, r: 118 }, shadow: 72, voice: 1,
  reactions: ['hop', 'flutter', 'spin', 'dance', 'sneeze', 'yawn'], secret: { every: 9, play: 'starry' }, slots: { head: { joint: 'head', x: 300, y: 122 }, face: { joint: 'head', x: 300, y: 252, scale: 1.3 }, neck: { joint: 'body', x: 300, y: 418, scale: .82 }, back: { joint: 'body', x: 300, y: 450, scale: 1.12 } },
  voices: { giggle: 'nib.laugh', whee: 'nib.cheer', tada: 'nib.cheer', sing: 'nib.talk', yawn: 'nib.sleepy', lift: 'nib.cheer', yum: 'nib.talk', kiss: 'nib.talk', flutter: 'nib.laugh' }, mouth: [300, 320],
  parts: [
    n('tail', [370, 520], 'tail', { r: { tail: 1 } }), n('legL', [215, 540], 'legL', { dry: true, r: { leg: 1 } }), n('legR', [385, 540], 'legR', { dry: true, r: { leg: -1 } }), n('body', [300, 580], 'body'),
    { name: 'head', pivot: [300, 380], r: { head: 1 }, y: { nod: 2.2 }, group: [
      n('gillL1', [150, 150], 'gillL1', { r: { gill: 1 } }), n('gillL2', [150, 232], 'gillL2', { r: { gill: .75 } }), n('gillL3', [150, 318], 'gillL3', { r: { gill: .5 } }),
      n('gillR1', [450, 150], 'gillR1', { r: { gill: -1 } }), n('gillR2', [450, 232], 'gillR2', { r: { gill: -.75 } }), n('gillR3', [450, 318], 'gillR3', { r: { gill: -.5 } }),
      n('sprout', [300, 118], 'sprout', { r: { sprout: 1, head: -1 } }), n('headShape', [300, 380], 'head'),
      n('eyes', [300, 252], 'eyesOpen', { when: ['eyes', 'open'], blink: true }), n('eyesHappy', [300, 252], 'eyesHappy', { when: ['eyes', 'happy'] }),
      { name: 'eyesSleepy', pivot: [300, 252], svg: sleepy(208, 392, 252, 25), when: ['eyes', 'sleepy'] },
      n('mSmile', [300, 300], 'mouthSmile', { when: ['mouth', 'smile'] }), n('mOpen', [300, 290], 'mouthOpen', { when: ['mouth', 'open'] }),
      n('mChew', [300, 310], 'mouthChew', { when: ['mouth', 'chew'], sy: { chew: .5 } }), { name: 'mOoh', pivot: [300, 310], svg: ooh(300, 316, 24), when: ['mouth', 'ooh'] },
    ] },
    n('armL', [228, 416], 'armL', { r: { arm: 1, wave: 1 } }), n('armR', [372, 416], 'armR', { r: { arm: -1 } }),
  ],
};

const bill = (open: boolean) => open
  ? solid('M118 128Q150 146 182 128Q186 160 150 166Q114 160 118 128Z', T.peach, { w: 5, soft: 4, in: fill(E(150, 150, 20, 9), '#c2485c') }) + solid('M112 126Q150 98 188 126Q168 138 150 134Q132 138 112 126Z', T.peach, { w: 5, soft: 4 })
  : solid('M110 128Q150 96 190 128Q178 148 150 145Q122 148 110 128Z', T.peach, { w: 5, soft: 4 }) + line('M120 130Q135 137 150 132Q165 137 180 130', '#b35d3d', 4);
const wing = 'M72 168C46 178 32 208 44 228C60 236 90 222 98 200C102 182 90 164 72 168Z';
const mirror = (svg: string, w = 300) => `<g transform="translate(${w} 0) scale(-1 1)">${svg}</g>`;
export const duck: ActorDef = {
  ...shared, id: 'duck', view: [300, 300], scale: .76, base: [150, 258], hit: { x: 150, y: 150, r: 92 }, shadow: 62, voice: 1.1, look: { ...calm, form: 'whole' },
  reactions: ['quack', 'dive', 'shakeOff', 'spin', 'dance'], secret: { every: 7, play: 'layEgg' }, slots: { head: { joint: 'head', x: 150, y: 46 }, face: { joint: 'head', x: 150, y: 104, scale: .98 }, neck: { joint: 'body', x: 150, y: 178, scale: .92 }, back: { joint: 'body', x: 150, y: 196 } },
  voices: { giggle: 'duck.laugh', whee: 'duck.cheer', tada: 'duck.cheer', sing: 'quack', yawn: 'duck.sleepy', lift: 'duck.cheer', yum: 'quack', kiss: 'quack' }, mouth: [150, 136],
  parts: [
    { name: 'bottoms', pivot: [150, 258], when: ['form', 'bottoms'], r: { paddle: 1 }, svg: line('M118 150Q112 118 98 104', '#e88a4a', 9) + line('M182 150Q188 118 202 104', '#e88a4a', 9) + solid('M98 104l-26 -14q16 -16 34 -6q8 -16 20 -6q-2 18 -28 26Z', T.peach, { w: 4, soft: 3 }) + mirror(solid('M98 104l-26 -14q16 -16 34 -6q8 -16 20 -6q-2 18 -28 26Z', T.peach, { w: 4, soft: 3 })) + solid('M78 250C76 190 112 176 134 156Q150 120 166 156C188 176 224 190 222 250Q150 276 78 250Z', T.yellow) },
    { name: 'feet', pivot: [150, 250], when: ['form', 'whole'], dry: true, svg: solid(E(118, 256, 24, 10), T.peach, { w: 4, soft: 3 }) + solid(E(182, 256, 24, 10), T.peach, { w: 4, soft: 3 }) },
    { name: 'tail', pivot: [206, 212], when: ['form', 'whole'], r: { tail: 1.4 }, svg: solid('M196 200Q236 190 250 164Q260 190 246 204Q258 206 260 214Q236 236 200 230Z', T.yellow, { soft: 5 }) },
    { name: 'body', pivot: [150, 254], when: ['form', 'whole'], svg: solid('M150 138C214 138 240 176 234 212C228 244 190 256 150 256C110 256 72 244 66 212C60 176 86 138 150 138Z', T.yellow, { in: fill(E(150, 222, 56, 44), '#fff6d2', .85) + feathers(110, 204, 4, 3, 20, '#e0b04a') }) },
    { name: 'wingL', pivot: [90, 176], when: ['form', 'whole'], r: { arm: 1.1, wave: 1 }, svg: solid(wing, T.yellow, { soft: 6, in: line('M58 214Q74 212 84 198M50 200Q66 200 78 186', '#d99a3a', 4, .6) }) },
    { name: 'wingR', pivot: [210, 176], when: ['form', 'whole'], r: { arm: -1.1 }, svg: mirror(solid(wing, T.yellow, { soft: 6, in: line('M58 214Q74 212 84 198M50 200Q66 200 78 186', '#d99a3a', 4, .6) })) },
    { name: 'head', pivot: [150, 164], when: ['form', 'whole'], r: { head: 1.5 }, y: { nod: 1 }, group: [
      { name: 'tuft', pivot: [150, 48], r: { sprout: 2 }, svg: solid('M150 56Q128 38 136 20Q148 26 150 34Q156 14 174 14Q176 38 150 56Z', T.yellow, { w: 4.5, soft: 4 }) },
      { name: 'skull', pivot: [150, 164], svg: solid('M150 42C194 42 222 72 222 108C222 146 190 172 150 172C110 172 78 146 78 108C78 72 106 42 150 42Z', T.yellow, { in: cheeks(98, 202, 130, 24) + shine(112, 66, 17, 7) }) },
      { name: 'eyes', pivot: [150, 104], svg: eyes(112, 188, 104, 12.5), when: ['eyes', 'open'], blink: true }, { name: 'eyesHappy', pivot: [150, 104], svg: happy(112, 188, 106, 13), when: ['eyes', 'happy'] }, { name: 'eyesSleepy', pivot: [150, 104], svg: sleepy(112, 188, 104, 12), when: ['eyes', 'sleepy'] },
      { name: 'billShut', pivot: [150, 130], svg: bill(false), when: ['mouth', 'smile|chew'], sy: { chew: .25 } }, { name: 'billOpen', pivot: [150, 126], svg: bill(true), when: ['mouth', 'open|ooh'] },
    ] },
  ],
};

const thigh = 'M84 190C46 186 26 214 40 242C56 262 104 260 112 236C116 212 108 194 84 190Z';
export const frog: ActorDef = {
  ...shared, id: 'frog', view: [320, 300], scale: .74, base: [160, 262], hit: { x: 160, y: 166, r: 92 }, shadow: 70, voice: .85,
  reactions: ['croak', 'leap', 'tongue', 'giggle', 'dance'], secret: { every: 8, play: 'bigLeap' }, slots: { head: { joint: 'head', x: 160, y: 62 }, face: { joint: 'head', x: 160, y: 84, scale: 1.4 }, neck: { joint: 'body', x: 160, y: 194, scale: .95 }, back: { joint: 'body', x: 160, y: 200, scale: 1.08 } },
  voices: { giggle: 'frog.laugh', whee: 'frog.cheer', tada: 'frog.cheer', sing: 'ribbit', yawn: 'frog.sleepy', lift: 'frog.cheer', yum: 'ribbit', kiss: 'ribbit' }, mouth: [160, 150],
  parts: [
    { name: 'legL', pivot: [92, 236], r: { leg: 1 }, svg: solid(thigh, T.green, { in: specks([[52, 212, 6], [66, 204, 4], [58, 228, 4]], '#5da653', .55) }) + solid('M34 250q24-16 70 0q8 14-8 14H40q-14-2-6-14Z', T.green, { w: 4.5, soft: 4 }) },
    { name: 'legR', pivot: [228, 236], r: { leg: -1 }, svg: mirror(solid(thigh, T.green, { in: specks([[52, 212, 6], [66, 204, 4], [58, 228, 4]], '#5da653', .55) }) + solid('M34 250q24-16 70 0q8 14-8 14H40q-14-2-6-14Z', T.green, { w: 4.5, soft: 4 }), 320) },
    { name: 'body', pivot: [160, 260], svg: solid('M160 130C212 130 236 176 230 218C224 250 196 260 160 260C124 260 96 250 90 218C84 176 108 130 160 130Z', T.green, { in: fill(E(160, 220, 50, 48), '#fdf6c8', .95) + line('M132 214q28 12 56 0M130 234q30 12 60 0', '#d9cf8c', 3, .6) }) },
    { name: 'pouch', pivot: [160, 176], rest: { sx: 0, sy: 0 }, sx: { puff: 1 }, sy: { puff: 1 }, svg: solid(E(160, 196, 46, 34), ['#fffbe0', '#fbeaa0', '#e8cf72', '#8f9a4a'], { w: 4, soft: 6, in: shine(142, 180, 10, 6) }) },
    { name: 'head', pivot: [160, 178], r: { head: 1.3 }, y: { nod: 1 }, group: [
      { name: 'skull', pivot: [160, 178], svg: solid(E(104, 84, 34), T.green) + solid(E(216, 84, 34), T.green) + solid('M160 82C224 82 252 112 250 140C246 172 206 188 160 188C114 188 74 172 70 140C68 112 96 82 160 82Z', T.green, { in: cheeks(92, 228, 146, 24, '#ff7a6a') + fill(E(150, 98, 6, 4), '#5da653', .7) + fill(E(172, 94, 4, 3), '#5da653', .7) + fill(E(164, 106, 4, 3), '#5da653', .7) + specks([[92, 118, 5], [100, 128, 3.4], [232, 116, 5], [222, 126, 3.4], [190, 98, 3.4]], '#5da653', .6) }) + fill(E(104, 82, 24), '#fffdf0') + fill(E(216, 82, 24), '#fffdf0') + fill(E(154, 124, 2.6, 2), '#3c7f48') + fill(E(166, 124, 2.6, 2), '#3c7f48') },
      ...face([160, 178], [104, 216], 84, 15, [160, 144, 34], curve),
      { name: 'tongue', pivot: [160, 152], rest: { sy: 0 }, sy: { tongue: 1 }, r: { aim: 1 }, svg: line('M160 152V24', '#e0607c', 17) + line('M160 152V24', '#ff8fa4', 10) + solid(E(160, 22, 13), ['#ffd0d8', '#ff8fa4', '#ea6a86', '#b9465f'], { w: 4, soft: 3 }) },
    ] },
    { name: 'handL', pivot: [118, 206], r: { arm: 1, wave: 1 }, svg: solid('M112 200C96 212 92 240 102 254Q116 264 128 252C134 236 134 212 126 202Q118 196 112 200Z', T.green, { soft: 5 }) },
    { name: 'handR', pivot: [202, 206], r: { arm: -1 }, svg: mirror(solid('M112 200C96 212 92 240 102 254Q116 264 128 252C134 236 134 212 126 202Q118 196 112 200Z', T.green, { soft: 5 }), 320) },
  ],
};

export const boffle: ActorDef = {
  ...shared, id: 'boffle', view: [300, 300], scale: .76, base: [150, 256], hit: { x: 150, y: 160, r: 96 }, shadow: 66, voice: 1.25,
  reactions: ['bubbles', 'balloon', 'roll', 'giggle', 'fluffUp'], secret: { every: 6, play: 'bubbleStorm' }, slots: { head: { joint: 'head', x: 150, y: 72 }, face: { joint: 'head', x: 150, y: 156, scale: .88 }, neck: { joint: 'head', x: 150, y: 224, scale: .9 }, back: { joint: 'head', x: 150, y: 168, scale: 1.08 } },
  voices: { giggle: 'boffle.laugh', whee: 'boffle.cheer', tada: 'boffle.cheer', sing: 'boffle.talk', yawn: 'boffle.sleepy', lift: 'boffle.cheer', yum: 'boffle.talk', kiss: 'boffle.talk' }, mouth: [150, 178],
  parts: [
    { name: 'feet', pivot: [150, 250], dry: true, svg: solid(E(116, 250, 22, 11), T.peach, { w: 4, soft: 3 }) + solid(E(184, 250, 22, 11), T.peach, { w: 4, soft: 3 }) },
    { name: 'tail', pivot: [232, 190], r: { tail: 2 }, svg: solid(puffy(248, 184, 19, 19, 7), T.lilac, { w: 4.5, soft: 4 }) },
    { name: 'head', pivot: [150, 246], r: { head: 1 }, y: { nod: 1 }, group: [
      { name: 'earL', pivot: [104, 84], r: { ear: 1.5 }, svg: line('M108 92Q92 66 74 54', '#6550a3', 11) + line('M108 92Q92 66 74 54', '#b7a2ee', 5) + solid(puffy(68, 46, 15, 15, 6), T.yellow, { w: 4.5, soft: 4 }) },
      { name: 'earR', pivot: [196, 84], r: { ear: -1.5 }, svg: mirror(line('M108 92Q92 66 74 54', '#6550a3', 11) + line('M108 92Q92 66 74 54', '#b7a2ee', 5) + solid(puffy(68, 46, 15, 15, 6), T.yellow, { w: 4.5, soft: 4 })) },
      { name: 'ball', pivot: [150, 246], svg: solid(puffy(150, 160, 86, 82, 17, 1.05), T.lilac, { soft: 13, in: line('M84 118q8-10 16 0M100 98q8-10 16 0M184 98q8-10 16 0M200 118q8-10 16 0M76 146q8-10 16 0M208 146q8-10 16 0M142 88q8-10 16 0', '#8f78d2', 4, .55) + fill(E(150, 176, 62, 52), '#fffaf0', .92) + cheeks(100, 200, 180, 22) + specks([[92, 166, 2.6], [102, 170, 2.6], [198, 170, 2.6], [208, 166, 2.6]], '#a08be0', .8) }) + shine(100, 104, 20, 8) },
      ...face([150, 246], [116, 184], 156, 14.5, [150, 182, 15], curve),
    ] },
    { name: 'pawL', pivot: [88, 190], r: { arm: 1.2, wave: 1 }, svg: solid('M92 180Q68 184 60 206Q62 222 78 218Q98 208 100 190Z', T.lilac, { w: 4.5, soft: 4 }) },
    { name: 'pawR', pivot: [212, 190], r: { arm: -1.2 }, svg: mirror(solid('M92 180Q68 184 60 206Q62 222 78 218Q98 208 100 190Z', T.lilac, { w: 4.5, soft: 4 })) },
  ],
};

const lily = solid(pad(150, 74, 78, 25), T.leaf, { soft: 5, in: ['M150 72L88 64', 'M150 72L92 86', 'M150 72L142 98', 'M150 72L204 88', 'M150 72L214 68'].map(d => line(d, '#4c9a4c', 3, .5)).join('') }) + solid('M112 58q-12-16 0-26q10 6 10 14q6-12 16-10q2 16-8 24Z', T.rose, { w: 4, soft: 3 }) + fill(E(122, 53, 5, 4), '#ffd95e');
export const mim: ActorDef = {
  ...shared, id: 'mim', view: [300, 300], scale: .74, base: [150, 258], hit: { x: 150, y: 160, r: 92 }, shadow: 60, voice: 1.45, look: { ...calm, form: 'whole' }, shy: 'peek',
  reactions: ['peekaboo', 'glow', 'hop', 'spin', 'giggle'], secret: { every: 7, play: 'fireflies' }, slots: { head: { joint: 'head', x: 150, y: 58 }, face: { joint: 'head', x: 150, y: 136, scale: .95 }, neck: { joint: 'body', x: 150, y: 200, scale: .74 }, back: { joint: 'body', x: 150, y: 212, scale: .95 } },
  voices: { giggle: 'mim.laugh', whee: 'mim.cheer', tada: 'mim.cheer', sing: 'mim.talk', yawn: 'mim.sleepy', lift: 'mim.cheer', yum: 'mim.talk', kiss: 'mim.talk', twinkle: 'mim.talk', squeak: 'mim.talk' }, mouth: [150, 168],
  parts: [
    { name: 'peek', pivot: [150, 258], when: ['form', 'peek'], y: { nod: 1.5 }, svg: `<g transform="translate(0 140)">${solid('M80 122C78 78 112 62 150 62C188 62 222 78 220 122Q150 140 80 122Z', T.peach)}${eyes(118, 182, 106, 13.5)}${lily}</g>` },
    { name: 'tail', pivot: [200, 232], when: ['form', 'whole'], r: { tail: 1.6 }, svg: solid('M190 220Q226 226 240 200Q252 178 266 190Q272 226 240 246Q214 256 188 246Z', T.peach, { soft: 6, in: line('M214 216Q222 236 216 256M236 204Q246 224 242 246M252 184Q264 200 270 214', '#fff4e0', 8, .8) }) },
    { name: 'body', pivot: [150, 256], when: ['form', 'whole'], svg: solid('M150 150C196 150 216 194 212 226C206 252 180 258 150 258C120 258 94 252 88 226C84 194 104 150 150 150Z', T.peach, { in: fill(E(150, 226, 38, 36), '#fff8e6', .92) }) },
    { name: 'head', pivot: [150, 186], when: ['form', 'whole'], r: { head: 1.3 }, y: { nod: 1 }, group: [
      { name: 'skull', pivot: [150, 186], svg: solid('M150 66C206 66 236 98 234 136C232 174 196 194 150 194C104 194 68 174 66 136C64 98 94 66 150 66Z', T.peach, { in: cheeks(94, 206, 164, 23) }) },
      { name: 'glow', pivot: [150, 120], rest: { a: .25 }, a: { glow: 1 }, svg: [[104, 106, 7], [126, 92, 5], [178, 92, 5], [198, 108, 7], [150, 100, 5]].map(([x, y, r]) => soft(x, y, r * 2.6, r * 2.6, '#fff6a0', 1) + fill(star(x, y, r), '#fffbd0')).join('') },
      ...face([150, 186], [112, 188], 136, 17, [150, 166, 15], curve),
      { name: 'lily', pivot: [150, 82], r: { sprout: 1 }, y: { hatpop: 1 }, svg: lily },
    ] },
    { name: 'pawL', pivot: [106, 204], when: ['form', 'whole'], r: { arm: 1.1, wave: 1, cover: 1 }, svg: solid('M112 194Q88 200 82 224Q86 242 102 236Q122 222 122 204Z', T.peach, { w: 4.5, soft: 4 }) },
    { name: 'pawR', pivot: [194, 204], when: ['form', 'whole'], r: { arm: -1.1, cover: -1 }, svg: mirror(solid('M112 194Q88 200 82 224Q86 242 102 236Q122 222 122 204Z', T.peach, { w: 4.5, soft: 4 })) },
  ],
};

export const chick: ActorDef = {
  ...shared, id: 'chick', view: [160, 160], scale: .8, base: [80, 140], hit: { x: 80, y: 90, r: 55 }, shadow: 34, voice: 1.9,
  reactions: ['peep', 'hop', 'spin', 'giggle'], slots: { head: { joint: 'head', x: 80, y: 40, scale: .62 }, face: { joint: 'head', x: 80, y: 80, scale: .44 }, neck: { joint: 'head', x: 80, y: 114, scale: .52 }, back: { joint: 'head', x: 80, y: 92, scale: .52 } },
  voices: { giggle: 'chick.laugh', whee: 'chick.cheer', tada: 'chick.cheer', sing: 'peep', yawn: 'chick.sleepy', lift: 'chick.cheer', yum: 'peep', kiss: 'peep' }, mouth: [80, 94],
  parts: [
    { name: 'feet', pivot: [80, 136], dry: true, svg: line('M66 128v10M58 139h16M94 128v10M86 139h16', '#e88a4a', 5) },
    { name: 'head', pivot: [80, 134], r: { head: 1.4 }, y: { nod: .6 }, group: [
      { name: 'fluff', pivot: [80, 134], svg: solid(puffy(80, 86, 44, 45, 14, 1.03), ['#fffbd0', '#ffec90', '#f7c95c', '#b9833a'], { soft: 7, w: 4.5, in: cheeks(54, 106, 94, 13) }) + line('M80 40Q74 28 80 20M82 40Q90 30 94 26', '#b9833a', 4.5) },
      { name: 'eyes', pivot: [80, 80], svg: eyes(64, 96, 80, 7), when: ['eyes', 'open'], blink: true }, { name: 'eyesHappy', pivot: [80, 80], svg: happy(64, 96, 80, 8), when: ['eyes', 'happy|sleepy'] },
      { name: 'beak', pivot: [80, 90], svg: solid('M70 90Q80 82 90 90L80 101Z', T.peach, { w: 3.5, soft: 2 }), when: ['mouth', 'smile|chew'], sy: { chew: .3 } }, { name: 'beakO', pivot: [80, 90], svg: solid('M70 88Q80 78 90 88L80 110Z', T.peach, { w: 3.5, soft: 2, in: fill(E(80, 92, 6, 6), '#c2485c') }), when: ['mouth', 'open|ooh'] },
    ] },
    { name: 'wL', pivot: [44, 88], r: { arm: 1.4, wave: 1 }, svg: solid('M44 80Q28 88 28 104Q40 110 50 98Z', ['#fffbd0', '#ffec90', '#f7c95c', '#b9833a'], { w: 4, soft: 3 }) }, { name: 'wR', pivot: [116, 88], r: { arm: -1.4 }, svg: mirror(solid('M44 80Q28 88 28 104Q40 110 50 98Z', ['#fffbd0', '#ffec90', '#f7c95c', '#b9833a'], { w: 4, soft: 3 }), 160) },
  ],
};

export const snail: ActorDef = {
  ...shared, id: 'snail', view: [200, 150], scale: .9, base: [100, 132], hit: { x: 100, y: 88, r: 70 }, shadow: 48, voice: 1.3,
  reactions: ['tuckIn', 'scoot', 'giggle'], secret: { every: 5, play: 'shellSpin' }, slots: { head: { joint: 'head', x: 46, y: 46, scale: .5 }, face: { joint: 'head', x: 47, y: 74, scale: .36 }, neck: { joint: 'head', x: 52, y: 112, scale: .48 }, back: { joint: 'shell', x: 120, y: 76, scale: .72 } },
  voices: { giggle: 'snail.laugh', whee: 'snail.cheer', tada: 'snail.cheer', sing: 'snail.talk', yawn: 'snail.sleepy', lift: 'snail.cheer', yum: 'snail.talk', kiss: 'snail.talk', squeak: 'snail.talk', slide: 'snail.talk' }, mouth: [46, 86],
  parts: [
    { name: 'foot', pivot: [110, 132], sx: { tuck: -.75 }, svg: solid('M34 118Q40 104 70 108H150Q176 110 186 130Q110 140 40 134Q28 130 34 118Z', T.cream, { w: 4.5, soft: 4 }) },
    { name: 'head', pivot: [76, 118], r: { head: 1.5 }, y: { nod: .6 }, sx: { tuck: -1 }, sy: { tuck: -1 }, group: [
      { name: 'neck', pivot: [70, 126], svg: line('M36 54V34M58 54V32', '#b08a66', 8) + line('M36 54V34M58 54V32', '#fff1d8', 3) + solid(E(36, 30, 6), T.rose, { w: 3.5, soft: 2 }) + solid(E(58, 28, 6), T.rose, { w: 3.5, soft: 2 }) + solid('M46 48C68 48 76 66 74 82C76 104 92 112 92 128Q60 140 44 126C24 112 18 98 20 80C20 62 28 48 46 48Z', T.cream, { w: 4.5, soft: 5, in: cheeks(28, 66, 88, 11) }) },
      { name: 'eyes', pivot: [46, 74], svg: eyes(36, 58, 74, 6.5), when: ['eyes', 'open'], blink: true }, { name: 'eyesH', pivot: [46, 74], svg: happy(36, 58, 75, 7), when: ['eyes', 'happy|sleepy'] },
      { name: 'm', pivot: [46, 88], svg: curve(46, 88, 7), when: ['mouth', 'smile|chew'], sy: { chew: .5 } }, { name: 'mO', pivot: [46, 88], svg: laugh(46, 86, 8), when: ['mouth', 'open|ooh'] },
    ] },
    { name: 'shell', pivot: [118, 122], r: { shell: 1 }, svg: solid(E(120, 78, 48, 46), T.rose, { soft: 8, in: line('M120 78q10-6 12 6q-2 18-20 14q-20-10-12-34q16-22 42-8q22 20 12 46', '#a43c68', 6, .6) + specks([[88, 56, 5], [104, 42, 4], [136, 42, 5], [154, 62, 4], [156, 92, 5], [138, 112, 4], [92, 104, 4]], '#fff0f6', .85) }) },
  ],
};
export const creatures = [nib, duck, frog, boffle, mim, chick, snail];
