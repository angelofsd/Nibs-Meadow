import type { SoundManifest } from '../../../toybox/sound';
import type { Voice } from '../../../toybox/voice';
// The one place that decides what everything sounds like.
// To use a recorded sound, put the file in public/sounds/ and swap the numbers for its path:
//   giggle: { takes: ['./sounds/giggle-1.mp3', './sounds/giggle-2.mp3'], volume: 0.5 },
// Everything else uses made-up voices for animals (toybox/voice.ts) and the rest are ZzFX placeholders: volume, randomness, pitch, attack, hold, release, shape, curve, slide, slide change,
// jump, jump time, repeat, noise, wobble, crush, echo, hold volume, decay, tremolo, filter (minus = softer).
type Calls = Voice['calls'];
type Throat = Omit<Voice, 'calls'>;
/** A quick run of short calls, for laughing and chattering. */
const run = (n: number, gap: number, length: number, from: number, to: number, fall = .96): Calls => Array.from({ length: n }, (_, i) => [i * gap, length, [from * fall ** i, to * fall ** i], 1 - i * .06]);
const say = (t: Throat, ...all: Calls[]): Voice[] => all.map(calls => ({ ...t, calls }));
// ---------- who sounds like what
const duck: Throat = { throat: 'saw', mouth: [[[650, 1150, 800], 200, 1], [[1650, 1500], 260, .8], [[2800], 420, .4]], rough: [58, .4], breath: .1 };
const frog: Throat = { throat: 'saw', mouth: [[[520, 920], 150, 1], [[1400, 1750], 240, .7], [[2600], 420, .25]], rough: [36, .88] };
const nib: Throat = { throat: 'tri', mouth: [[[560, 1050, 720], 280, 1], [[1500, 2200, 1700], 420, .7]], breath: .04, soft: .02 };
const boffle: Throat = { throat: 'saw', mouth: [[[850, 1750], 320, 1], [[2500, 3200], 420, .45]], soft: .015 }, purr: Throat = { throat: 'saw', mouth: [[[620], 200, 1], [[1450], 300, .7]], rough: [25, .92], breath: .15, soft: .08 };
const mew: Throat = { throat: 'saw', mouth: [[[420, 950, 560], 170, 1], [[2300, 1600, 1050], 260, .8], [[3300], 420, .3]], soft: .03 };
const chick: Throat = { throat: 'sine', soft: .008 }, bird: Throat = { throat: 'sine', soft: .006 };
const snail: Throat = { throat: 'sine', breath: .45, mouth: [[[500, 1500], 260, 1], [[1300, 2500], 340, .6]] };
const snuffle: Throat = { throat: 'air', mouth: [[[800, 1500], 260, 1], [[2200, 2900], 420, .6]], soft: .015 };
const tiny: Throat = { throat: 'tri', mouth: [[[2600, 3400], 700, 1]], soft: .01 };
const straw: Throat = { throat: 'saw', mouth: [[[500, 800, 600], 170, 1], [[1300, 1100], 240, .7], [[2500], 400, .25]], breath: .22, soft: .03 };
const singer: Throat = { throat: 'saw', mouth: [[[380, 800, 800], 140, 1], [[1100, 1250], 200, .7], [[2700], 400, .25]], wobble: [5.5, .25], soft: .03 };

/** Recordings kept in public/sounds/, named quack-1.mp3, quack-2.mp3 and so on. */
const recorded = (name: string, takes: number) => Array.from({ length: takes }, (_, i) => `./sounds/${name}-${i + 1}.mp3`);

export const sounds: SoundManifest = {
  // ---------- animals and friends: how they talk, laugh, cheer and grow sleepy
  'nib.talk': { takes: say(nib, [[0, .12, [560, 800]], [.13, .2, [930, 640]]], [[0, .22, [620, 940, 700]]], [[0, .1, [700, 860]], [.12, .1, [760, 940]], [.24, .16, [880, 600]]]), volume: 0.26 },
  'nib.laugh': { takes: say(nib, run(5, .1, .075, 980, 720), run(6, .09, .07, 860, 660, .98)), volume: 0.3 },
  'nib.cheer': { takes: say(nib, [[0, .42, [560, 1150, 1250, 940]]], [[0, .14, [660, 900]], [.16, .32, [900, 1350, 1050]]]), volume: 0.32 },
  'nib.sleepy': { takes: say(nib, [[0, .85, [620, 820, 700, 440]]]), volume: 0.22 },
  quack: { takes: recorded('quack', 4), volume: 0.45 },
  'duck.laugh': { takes: say(duck, run(6, .115, .085, 310, 235), run(5, .125, .09, 290, 220, .94)), volume: 0.6 },
  'duck.cheer': { takes: say(duck, [[0, .36, [235, 330, 370, 280]]], [[0, .12, [270, 310]], [.15, .3, [290, 390, 300]]]), volume: 0.56 },
  'duck.sleepy': { takes: say(duck, [[0, .3, [225, 240, 195], .8], [.38, .42, [205, 215, 160], .6]]), volume: 0.6 },
  ribbit: { takes: recorded('ribbit', 4), volume: 0.42 },
  'frog.laugh': { takes: say(frog, run(6, .1, .07, 230, 290, .97), run(5, .11, .08, 260, 310, 1.03)), volume: 0.85 },
  'frog.cheer': { takes: say(frog, [[0, .42, [180, 300, 420, 380]]]), volume: 0.7 },
  'frog.sleepy': { takes: say(frog, [[0, .75, [190, 170, 140]]]), volume: 0.9 },
  'boffle.talk': { takes: say(boffle, [[0, .1, [620, 560], .6], [.12, .2, [680, 1240]]], [[0, .22, [640, 980, 1180]]]), volume: 0.26 },
  'boffle.laugh': { takes: say(boffle, run(8, .068, .045, 860, 700, .985), run(7, .075, .05, 780, 900, 1.01)), volume: 0.3 },
  'boffle.cheer': { takes: say(boffle, [[0, .16, [700, 1200]], [.19, .16, [760, 1300]], [.38, .3, [820, 1500, 1350]]]), volume: 0.26 },
  'boffle.sleepy': { takes: say(purr, [[0, 1, [185, 200, 165]]]), volume: 0.7 },
  'mim.talk': { takes: say(mew, [[0, .34, [610, 830, 580]]], [[0, .26, [680, 900, 700]]]), volume: 0.28 },
  'mim.laugh': { takes: say(mew, run(5, .105, .08, 820, 940, .98), run(6, .09, .07, 900, 780)), volume: 0.32 },
  'mim.cheer': { takes: say(mew, [[0, .5, [600, 980, 1060, 760]]]), volume: 0.28 },
  'mim.sleepy': { takes: say(mew, [[0, .8, [560, 720, 540, 400]]]), volume: 0.24 },
  peep: { takes: recorded('peep', 4), volume: 0.32 },
  'chick.laugh': { takes: say(chick, run(6, .085, .055, 3500, 2900, .98)), volume: .16 },
  'chick.cheer': { takes: say(chick, [[0, .12, [2600, 3500]], [.14, .24, [3000, 3900, 3300]]]), volume: .16 },
  'chick.sleepy': { takes: say({ ...chick, rough: [22, .7] }, [[0, .55, [3000, 2800, 2200]]]), volume: .14 },
  'snail.talk': { takes: say(snail, [[0, .08, [430, 640]], [.1, .13, [720, 480]]], [[0, .16, [480, 760, 520]]]), volume: 0.3 },
  'snail.laugh': { takes: say(snail, run(5, .1, .07, 620, 820)), volume: 0.34 },
  'snail.cheer': { takes: say(snail, [[0, .34, [480, 900, 1100]]]), volume: 0.24 },
  'straw.talk': { takes: say(straw, [[0, .16, [240, 280]], [.18, .26, [300, 210]]]), volume: 0.55 },
  'straw.laugh': { takes: say(straw, run(5, .15, .11, 280, 220, .95)), volume: 0.55 },
  'straw.cheer': { takes: say(straw, [[0, .16, [230, 280]], [.2, .5, [300, 420, 340]]]), volume: 0.48 },
  'straw.snore': { takes: say({ ...purr, throat: 'air' }, [[0, .8, [100]]], [[0, .7, [100]]]), volume: 0.45 },
  baa: { takes: recorded('baa', 4), volume: .42 },
  turtle: { takes: recorded('turtle', 4), volume: 0.6 },
  dragon: { takes: recorded('dragon', 2), volume: .6, lift: .7 },
  snuffle: { takes: say(snuffle, [[0, .07, [1]], [.1, .06, [1], .8], [.19, .06, [1]], [.27, .1, [1], .7]], [[0, .06, [1]], [.09, .06, [1]], [.2, .12, [1]]]), volume: .34 },
  chitter: { takes: recorded('chitter', 4), volume: .5 },
  mouse: { takes: recorded('mouse', 4), volume: .3 },
  hoot: { takes: recorded('hoot', 4), volume: .36, lift: .5 },
  squeak: { takes: say(tiny, [[0, .13, [1100, 1500, 1250]]]), volume: .24, jitter: .1 },
  birdsong: { takes: say(bird, [[0, .07, [3100, 4100]], [.1, .07, [4000, 3000]], [.2, .05, [3500, 3900]], [.27, .05, [3500, 3900]], [.34, .05, [3500, 3900]], [.44, .16, [4100, 2700]]], [[0, .14, [2600, 3500, 3100]], [.2, .14, [2600, 3500, 3100]], [.42, .24, [3300, 2500, 2900]]], [[0, .05, [3900, 3100]], [.08, .05, [3900, 3100]], [.16, .05, [3900, 3100]], [.24, .05, [3900, 3100]], [.34, .2, [2800, 3900]]]), volume: .16 },
  cricket: { takes: say({ throat: 'sine', rough: [48, 1], soft: .02 }, [[0, .13, [4300]], [.19, .13, [4300]], [.38, .16, [4300]]], [[0, .12, [4500]], [.17, .12, [4500]]]), volume: .15 },
  buzz: { takes: recorded('buzz', 1), volume: 0.6 },
  whirr: { takes: recorded('whirr', 1), volume: .7 },
  flutter: { takes: recorded('flutter', 3), volume: .65 },
  sing: { takes: say(singer, [[0, .4, [392]]]), volume: .4, jitter: 0 },
  bear: { takes: say(straw, [[0, .3, [330, 420, 360]]]), volume: .34 },
  // laughing, yawning and so on for things that are not animals (the sun, flowers)
  giggle: { takes: say(nib, run(5, .11, .08, 820, 640), run(4, .12, .09, 760, 620)), volume: .36, jitter: .08 },
  yawn: { takes: say(nib, [[0, .9, [560, 760, 640, 400]]]), volume: 0.22 },
  yum: { takes: say(straw, [[0, .3, [330, 390, 300]]]), volume: .34 },
  burp: { takes: say({ ...frog, rough: [30, .8] }, [[0, .3, [150, 190, 130]]]), volume: .36 },
  raspberry: { takes: say({ throat: 'air', mouth: [[[600, 800, 500], 260, 1], [[1700], 500, .5]], rough: [27, .95] }, [[0, .8, [1]]]), volume: .36 },
  // ---------- touching the world
  touch: { takes: [{ modes: [[620, .012, 1], [1240, .008, .4]] }], volume: .2, jitter: .15 },
  hint: { takes: [{ throat: 'air', mouth: [[[900, 1300], 400, 1]], calls: [[0, .12, [1]], [.16, .12, [1]]], soft: .03 }], volume: .14 },
  sky: { takes: say({ throat: 'air', mouth: [[[600, 1100, 700], 300, 1]], soft: .1 }, [[0, .5, [1]]], [[0, .4, [1]]]), volume: .24 },
  grass: { takes: say({ throat: 'air', mouth: [[[2400, 3200], 900, 1], [[1100], 500, .5]], soft: .01 }, [[0, .06, [1]], [.08, .09, [1], .7]], [[0, .08, [1]], [.1, .06, [1], .6]]), volume: .26, jitter: .15 },
  crunch: { takes: say({ throat: 'air', mouth: [[[1800, 1200], 600, 1], [[3400], 900, .5]], rough: [55, .8] }, [[0, .12, [1]], [.13, .1, [1], .7]]), volume: .34, jitter: .12 },
  land: { takes: [{ modes: [[640, .03, .9], [420, .04, .8], [190, .05, .6]], snap: [1100, .015, .6] }], volume: .45 },
  knock: { takes: [{ modes: [[560, .035, 1], [910, .025, .6], [1480, .015, .35]], snap: [2400, .006, .6] }], volume: .5 },
  drum: { takes: [{ modes: [[230, .13, 1], [368, .09, .8], [490, .07, .7], [742, .05, .5], [1010, .03, .3]], drop: [1.5, .02], snap: [2600, .02, 1] }], volume: .75, jitter: 0 },
  clink: { takes: [{ modes: [[1450, .05, 1], [2380, .04, .6], [3900, .025, .4]], snap: [4000, .004, .5] }], volume: .22 },
  grow: { takes: [{ throat: 'tri', mouth: [[[500, 1500], 400, 1], [[1500, 2600], 500, .5]], calls: [[0, .6, [320, 520, 1100]]], rough: [9, .4], soft: .05 }], volume: .4 },
  wind: { takes: say({ throat: 'air', mouth: [[[500, 1100, 600, 900, 500], 220, 1]], soft: .4 }, [[0, 2, [1]]]), volume: .3 },
  propeller: { takes: say({ throat: 'air', mouth: [[[600, 1400, 1400, 700], 350, 1]], rough: [19, .9], soft: .15 }, [[0, 2, [1]]]), volume: .34 },
  plop: { takes: [[1, 0, 400, .005, .03, .12, 0, 1, 9, 0, 0, 0, 0, 0, 0, 0, 0, .8]], volume: .38, jitter: .15 },
  splash: { takes: [[1, 0, 300, .01, .06, .32, 4, 1.4, -.4, 0, 0, 0, 0, .6, 0, 0, 0, .5, .08, 0, -1800], [1, 0, 380, .01, .08, .36, 4, 1.4, -.6, 0, 0, 0, 0, .6, 0, 0, 0, .5, .08, 0, -1600]], volume: .42 },
  pop: { takes: [[1, 0, 340, .004, .02, .08, 0, 1, 12]], volume: .42, jitter: .1 },
  burst: { takes: [[1, 0, 700, .002, .01, .07, 0, 1, 18], [1, 0, 850, .002, .01, .07, 0, 1, 18]], volume: 0.26, jitter: .15 },
  poof: { takes: [[1, 0, 200, .03, .06, .25, 4, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, .5, .05, 0, -900]], volume: .35 },
  boing: { takes: [[1, 0, 360, .005, .08, .22, 0, 1, 7, 0, 0, 0, 0, 0, 14]], volume: .34 },
  whee: { takes: [[1, 0, 420, .05, .3, .2, 0, 1, 3, -5]], volume: .3 },
  tada: { takes: [[1, 0, 523, .01, .28, .3, 1, .8, 0, 0, 262, .1, 0, 0, 0, 0, .05, .7, .05, 0, -2600]], volume: .32, jitter: 0 },
  munch: { takes: [[1, 0, 180, .005, .03, .06, 4, 1.6, 0, 0, 0, 0, 0, .5, 0, 0, 0, .7, 0, 0, -1400], [1, 0, 220, .005, .035, .06, 4, 1.6, 0, 0, 0, 0, 0, .5, 0, 0, 0, .7, 0, 0, -1400]], volume: .4, jitter: .15 },
  kiss: { takes: [[1, 0, 900, .01, .04, .06, 0, 1, -7, 0, 700, .05]], volume: .28 },
  lift: { takes: [[1, 0, 360, .02, .1, .12, 0, 1, 4]], volume: .32 },
  slurp: { takes: [[1, 0, 260, .02, .13, .06, 0, 1, 9, 0, 0, 0, 0, .3]], volume: 0.2 },
  inhale: { takes: say({ throat: 'air', mouth: [[[600, 1500], 260, 1], [[1800, 2600], 500, .4]], soft: .3 }, [[0, .55, [1]]]), volume: .34 },
  achoo: { takes: [{ throat: 'tri', mouth: [[[900, 1600, 800], 320, 1], [[2800, 3600], 700, .8]], breath: .55, soft: .006, calls: [[0, .09, [620, 760], .6], [.11, .3, [980, 560]]] }], volume: .42 },
  bubble: { takes: [[1, 0, 300, .01, .04, .1, 0, 1, 9]], volume: .34, jitter: .15 },
  twinkle: { takes: [[1, 0, 1046, .01, .32, .35, 0, 1, 0, 0, 262, .08, .24, 0, 0, 0, .08, .6]], volume: .22, jitter: .02 },
  magic: { takes: [[1, 0, 392, .08, .55, .6, 0, 1, 0, 0, 131, .14, 0, 0, 0, 0, .12, .7, .1]], volume: .32, jitter: 0 },
  note: { takes: [[1, 0, 523.25, .01, .07, .24, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, .6, .04, 0, -2400]], volume: .28, jitter: 0 },
  pad: { takes: [[1, 0, 523.25, .006, .05, .5, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, .09, .6, .05]], volume: .46, jitter: 0 },
  bell: { takes: [[1, 0, 1046.5, .004, .03, .6, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, .07, .5, .05]], volume: .26, jitter: 0 },
  leaf: { takes: [[1, 0, 900, .02, .12, .2, 4, 1, 0, 0, 0, 0, .06, 2, 0, 0, 0, .5, 0, 0, 1400], [1, 0, 700, .02, .15, .2, 4, 1, 0, 0, 0, 0, .07, 2, 0, 0, 0, .5, 0, 0, 1200]], volume: .22 },
  rain: { takes: [[1, 0, 1200, .3, 1.3, .7, 4, 1, 0, 0, 0, 0, .03, 3, 0, 0, 0, .5, 0, 0, 1800]], volume: .14 },
  toot: { takes: [[1, 0, 587, .02, .16, .1, 1, .7, 0, 0, 0, 0, 0, 0, 0, 0, 0, .8, 0, 0, -2600]], volume: .26, jitter: 0 },
  whoosh: { takes: [[1, 0, 320, .1, .06, .22, 4, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, .7, 0, 0, -1400]], volume: .28 },
  slide: { takes: say({ throat: 'air', mouth: [[[700, 1300, 800], 220, 1]], rough: [11, .4], soft: .08 }, [[0, .6, [1]]]), volume: .3 },
  clack: { takes: [[1, 0, 900, .002, .01, .05, 1, 1, -8]], volume: .3 },
  door: { takes: [[1, 0, 210, .04, .22, .1, 2, .5, .6, 0, 0, 0, .06, 0, 0, 0, 0, .6, 0, 0, -1100]], volume: .22 },
  crack: { takes: [[1, 0, 1400, .002, .03, .07, 4, 1, -8, 0, 0, 0, .025, 1.5]], volume: 0.2 },
};
