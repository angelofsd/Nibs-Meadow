import { E, fill, line, puffy, soft, star } from './kit';
export const WORLD = { w: 4500, h: 800, tile: 900 };
/** The pond is three pools that run into each other. */
export const pools: [x: number, y: number, rx: number, ry: number][] = [[820, 600, 500, 145], [1750, 605, 640, 160], [2640, 595, 520, 140]];
/** Below 1 is water; bigger is further from it. The three pools melt smoothly into one another. */
const melt = (x: number, y: number, grow: number) => -Math.log(pools.reduce((n, [a, b, rx, ry]) => n + Math.exp(-9 * Math.hypot((x - a) / (rx + grow), (y - b) / (ry + grow * .72))), 0)) / 9;
export const waterDepth = (x: number, y: number) => melt(x, y, 0);
/** The shoreline, found by walking along the pond and feeling for its top and bottom edges. */
function shore(grow: number, dy = 0) {
  const mid = 602, edge = (test: (v: number) => boolean, wet: number, dry: number) => { for (let i = 0; i < 22; i++) { const m = (wet + dry) / 2; if (test(m)) wet = m; else dry = m; } return wet; };
  const x0 = edge(x => melt(x, mid, grow) < 1, 820, 100), x1 = edge(x => melt(x, mid, grow) < 1, 2640, 3500), top: string[] = [], low: string[] = [];
  for (let i = 0; i <= 160; i++) { const t = i / 160, k = t < .15 ? 300 * (1 - Math.cos(t / .15 * Math.PI / 2)) : t > .85 ? x1 - x0 - 300 * (1 - Math.cos((1 - t) / .15 * Math.PI / 2)) : 300 + (t - .15) / .7 * (x1 - x0 - 600), x = x0 + k; top.push(`${x.toFixed(1)} ${(edge(y => melt(x, y, grow) < 1, mid, 300) + dy).toFixed(1)}`); low.unshift(`${x.toFixed(1)} ${(edge(y => melt(x, y, grow) < 1, mid, 900) + dy).toFixed(1)}`); }
  return `M${[...top, ...low].join('L')}Z`;
}

let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const many = (n: number, f: () => string) => Array.from({ length: n }, f).join('');
const wave = (y: number, a: number, len: number, w: number, ph = 0) => { let d = `M-40 ${y}`; for (let x = -40, i = 0; x < w; x += len, i++) d += `q${len / 2} ${(i + ph) % 2 ? a : -a} ${len} 0`; return d + `V900H-40Z`; };

/** Where nothing else stands, so small details never sit under a creature's feet or in the water. */
const dry = (x: number, y: number, by = 1.14) => waterDepth(x, y) >= by;
const spot = (y0: number, y1: number): [number, number] => [rnd() * WORLD.w, y0 + rnd() * (y1 - y0)];
const tinyFlower = (x: number, y: number, r: number, c: string, mid = '#ffd95e') => line(`M${x} ${y}v${r * 2.4}`, '#5fae5f', 2.5, .8) + Array.from({ length: 5 }, (_, i) => { const a = i * 1.257 - 1.57; return fill(E(x + r * .8 * Math.cos(a), y + r * .8 * Math.sin(a), r * .62), c); }).join('') + fill(E(x, y, r * .45), mid);
const fern = (x: number, y: number, s: number, c: string) => [-46, -22, 0, 22, 46].map(r => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${line('M0 0Q2 -20 0 -44', c, 3.5)}${[-10, -18, -26, -34].map((v, i) => line(`M0 ${v}l${-10 + i * 1.6} -6M0 ${v}l${10 - i * 1.6} -6`, c, 4)).join('')}</g>`).join('');
const stone = (x: number, y: number, r: number) => fill(E(x + 2, y + r * .3, r * 1.12, r * .6), '#4f9a68', .35) + fill(`M${x - r} ${y + r * .3}Q${x - r * .9} ${y - r * .7} ${x} ${y - r * .72}Q${x + r} ${y - r * .6} ${x + r} ${y + r * .3}Q${x} ${y + r * .62} ${x - r} ${y + r * .3}Z`, '#b9bac9') + fill(E(x - r * .28, y - r * .34, r * .42, r * .2), '#e6e6ef', .9) + fill(E(x + r * .35, y - r * .1, r * .4, r * .22), '#8fd05f', .7);
const toadstool = (x: number, y: number, s: number) => fill(`M${x - 4 * s} ${y}h${8 * s}l${-1.5 * s} ${-13 * s}h${-5 * s}Z`, '#fff1d8') + fill(`M${x - 12 * s} ${y - 11 * s}Q${x} ${y - 31 * s} ${x + 12 * s} ${y - 11 * s}Z`, '#f28b7c') + fill(E(x - 4 * s, y - 17 * s, 2.2 * s) + E(x + 4 * s, y - 15 * s, 1.8 * s), '#fff8e8');
const picket = (x: number, y: number) => fill(`M${x} ${y}v-46l9-10l9 10v46Z`, '#fff8ec') + line(`M${x} ${y}v-46l9-10l9 10v46`, '#cdb894', 2.5) + line(`M${x + 6} ${y - 8}v-30`, '#e6d8bd', 2.5);
const land = () => wave(412, 13, 260, WORLD.w + 100);

function groundArt() {
  seed = 7;
  const tuft = () => { const [x, y] = spot(420, 790); return !dry(x, y) ? '' : line(`M${x} ${y}q-3-9-9-13M${x} ${y}q0-10 1-17M${x} ${y}q3-9 9-12`, rnd() > .5 ? '#6fbd6e' : '#a9e29a', 4, .8); };
  const bloom = () => { const [x, y] = spot(430, 785), c = ['#ffffff', '#ffe58a', '#ffc0d6', '#cdbcff', '#a9dcff'][Math.floor(rnd() * 5)]; return !dry(x, y, 1.16) ? '' : Array.from({ length: 1 + Math.floor(rnd() * 4) }, (_, i) => tinyFlower(x + (i % 2 ? 1 : -1) * i * 9, y + (i * 7) % 13, 4.4 + rnd() * 2.4, c)).join(''); };
  const clover = () => { const [x, y] = spot(450, 790); return !dry(x, y, 1.16) ? '' : [0, 11, -10].map((d, i) => [0, 2.1, 4.2].map(a => fill(E(x + d + 4 * Math.cos(a), y + i * 5 + 3.4 * Math.sin(a), 3.6), '#5fb868', .75)).join('')).join(''); };
  const shrubbery = () => { const [x, y] = spot(424, 440), r = 20 + rnd() * 16; return !dry(x, y, 1.2) ? '' : fill(puffy(x, y, r * 1.5, r * .7, 9, 1.05), '#7fcb82') + fill(puffy(x - r * .3, y - r * .16, r * .9, r * .42, 7, 1.05), '#a3e09a'); };
  const pebble = () => { const p = pools[Math.floor(rnd() * 3)], a = rnd() * 6.28, x = p[0] + (p[2] + 14) * Math.cos(a), y = p[1] + (p[3] + 10) * Math.sin(a), d = waterDepth(x, y), r = 6 + rnd() * 9; return d < 1.01 || d > 1.13 ? '' : fill(E(x, y + 2, r, r * .62), '#a8946f', .7) + fill(E(x, y, r, r * .62), ['#dfd2b6', '#c9bcae', '#e9dcc8', '#c4c3cf'][Math.floor(rnd() * 4)]) + fill(E(x - r * .3, y - r * .2, r * .35, r * .16), '#fff', .7); };
  const inPool = (k: number): [number, number] => { const p = pools[Math.floor(rnd() * 3)], a = rnd() * 6.28, q = Math.sqrt(rnd()) * k; return [p[0] + p[2] * q * Math.cos(a), p[1] + p[3] * q * Math.sin(a)]; };
  const glint = () => { const [x, y] = inPool(.82), w = 22 + rnd() * 40; return line(`M${x - w} ${y}q${w / 2}-7 ${w} 0t${w} 0`, '#e8fbff', 5, .5); };
  const weed = () => { const [x, y] = inPool(.9), h = 26 + rnd() * 26; return [-12, 0, 11].map((d, i) => line(`M${x + d} ${y}q${i % 2 ? 9 : -9} ${-h * .5} ${d * .4} ${-h}`, '#2f94a4', 7, .28)).join(''); };
  const deepStone = () => { const [x, y] = inPool(.92), r = 9 + rnd() * 15; return fill(E(x, y, r, r * .55), '#2f8fae', .22) + fill(E(x - r * .2, y - r * .14, r * .6, r * .26), '#a6eaf0', .22); };
  const net = () => { const [x, y] = inPool(.75), r = 26 + rnd() * 22; return line(`M${x - r} ${y}q${r * .5} ${-r * .4} ${r} 0t${r} ${-r * .1}M${x} ${y}q${-r * .2} ${r * .3} ${r * .2} ${r * .5}`, '#c9f7f8', 3, .35); };
  const tinyPad = () => { const [x, y] = inPool(.93), r = 11 + rnd() * 8; return waterDepth(x, y) < .8 ? '' : fill(`M${x} ${y}L${x + r} ${y - r * .3}A${r} ${r * .42} 0 1 1 ${x + r * .3} ${y - r * .42}Z`, rnd() > .5 ? '#7fd08a' : '#66bd7c', .95) + (rnd() > .6 ? fill(E(x - r * .2, y - r * .3, 4.5, 3.4), '#ffc0d6') : ''); };
  const rush = () => { const p = pools[Math.floor(rnd() * 3)], a = Math.PI + rnd() * Math.PI, x = p[0] + (p[2] + 6) * Math.cos(a), y = p[1] + (p[3] + 6) * Math.sin(a), d = waterDepth(x, y), h = 30 + rnd() * 26; return d < .96 || d > 1.1 ? '' : [-9, -3, 4, 10].map(k => line(`M${x + k} ${y}q${k * .3} ${-h * .6} ${k * 1.3} ${-h + Math.abs(k) * 1.4}`, rnd() > .5 ? '#5cae62' : '#7cc873', 4.5, .95)).join(''); };
  const step = (x: number, y: number) => fill(E(x + 1, y + 5, 27, 11), '#4f9a68', .4) + fill(E(x, y, 27, 11), '#d9cfc0') + fill(E(x - 6, y - 3, 13, 4), '#f3ecdf');
  const path = Array.from({ length: 16 }, (_, i) => step(3600 + i * 56, 582 + Math.sin(i * .8) * 26 + i * 1.5)).join('');
  const fence = line(`M3640 440H4480M3640 420H4480`, '#e9dcc2', 7) + Array.from({ length: 24 }, (_, i) => i > 9 && i < 13 ? '' : picket(3640 + i * 35, 462)).join('');
  return `<defs><linearGradient id="gr" x1="0" y1="380" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a5e39b"/><stop offset="1" stop-color="#74c98a"/></linearGradient>
  <linearGradient id="wa" x1="0" y1="440" x2="0" y2="770" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a4e6ee"/><stop offset=".5" stop-color="#6ccbdf"/><stop offset="1" stop-color="#47aecd"/></linearGradient></defs>
  <path d="${wave(404, 13, 260, WORLD.w + 100)}" fill="#c8f0a8"/><path d="${land()}" fill="url(#gr)"/>
  ${many(26, () => soft(rnd() * WORLD.w, 470 + rnd() * 300, 240, 60, '#c9f2a4', .55))}${many(16, () => soft(rnd() * WORLD.w, 480 + rnd() * 300, 200, 40, '#4fae78', .3))}
  ${many(40, shrubbery)}${fence}${path}
  <path d="${shore(27, 5)}" fill="#5fb27a"/><path d="${shore(24)}" fill="#f0dfb4"/><path d="${shore(16, 1)}" fill="#e5cf9f"/><path d="${shore(8, -2)}" fill="#d8bd8a"/>${many(190, pebble)}<path d="${shore(0)}" fill="#3596b4"/><path d="${shore(0, 7)}" fill="url(#wa)" clip-path="url(#pc)"/><clipPath id="pc"><path d="${shore(0)}"/></clipPath>
  <g clip-path="url(#pc)">${pools.map(([x, y, rx, ry]) => soft(x, y + ry * .1, rx * .7, ry * .7, '#c8f6f4', .5)).join('')}${many(70, deepStone)}${many(60, weed)}${many(70, net)}${many(56, glint)}${line(shore(-5, 9), '#d9fbff', 5, .55)}${many(90, tinyPad)}</g>
  ${many(90, rush)}${many(300, tuft)}${many(90, clover)}${many(150, bloom)}
  ${many(34, () => { const [x, y] = spot(440, 780); return dry(x, y, 1.2) ? fern(x, y, .7 + rnd() * .5, rnd() > .5 ? '#4fa565' : '#66ba6d') : ''; })}${many(30, () => { const [x, y] = spot(440, 788); return dry(x, y, 1.18) ? stone(x, y, 11 + rnd() * 13) : ''; })}${many(20, () => { const [x, y] = spot(450, 788); return dry(x, y, 1.18) ? toadstool(x, y, .8 + rnd() * .5) : ''; })}
  ${Array.from({ length: 170 }, (_, i) => { const x = i * 27 + rnd() * 20, h = 10 + rnd() * 16; return line(`M${x} 802q-3 ${-h * .6} -9 ${-h}M${x + 5} 802q1 ${-h} 3 ${-h * 1.3}M${x + 10} 802q3 ${-h * .6} 10 ${-h}`, rnd() > .5 ? '#4fa565' : '#5fb573', 5, .95); }).join('')}`;
}
/** The same ground under snow, faded in when winter comes. */
function snowArt() {
  seed = 11;
  return `<path d="${land()}" fill="#f4f9ff"/><path d="${wave(404, 13, 260, WORLD.w + 100)}" fill="#ffffff" opacity=".6"/>${many(40, () => soft(rnd() * WORLD.w, 450 + rnd() * 340, 200, 40, '#bcd6f5', .6))}${many(60, () => { const [x, y] = spot(430, 790); return fill(E(x, y, 40 + rnd() * 40, 8 + rnd() * 8), '#ffffff', .95); })}
  <path d="${shore(26, 4)}" fill="#cfe2f7"/><path d="${shore(14)}" fill="#ffffff"/><path d="${shore(0)}" fill="#a9dcf0"/><clipPath id="ic"><path d="${shore(0)}"/></clipPath><g clip-path="url(#ic)">${pools.map(([x, y, rx, ry]) => soft(x, y, rx, ry, '#ffffff', .75)).join('')}${many(60, () => { const x = 300 + rnd() * 2900, y = 460 + rnd() * 290, w = 30 + rnd() * 60; return line(`M${x} ${y}l${w} ${-w * .25}M${x + w * .3} ${y - w * .05}l${w * .3} ${w * .2}`, '#ffffff', 4, .8); })}</g>${many(70, () => { const [x, y] = spot(440, 790); return dry(x, y) ? line(`M${x - 6} ${y}h12M${x} ${y - 5}v10`, '#cfe2ff', 3, .9) : ''; })}`;
}
function hillArt() {
  seed = 21; const W = 3300;
  const tree = (x: number, y: number, s: number) => { const a = rnd() > .5; return fill(E(x, y + 1, 20 * s, 5 * s), '#6fb98c', .5) + fill(`M${x - 4 * s} ${y}h${8 * s}v${-22 * s}h${-8 * s}Z`, '#8a9a7a') + (rnd() > .7 ? [0, 14, 28].map(k => fill(`M${x - (24 - k * .5) * s} ${y - (12 + k) * s}L${x} ${y - (46 + k) * s}L${x + (24 - k * .5) * s} ${y - (12 + k) * s}Z`, k === 14 ? '#7cc49a' : '#8fd0a4')).join('') : fill(puffy(x, y - 38 * s, 24 * s, 27 * s, 8, 1.05), a ? '#8fd0a4' : '#a4dba0') + fill(puffy(x - 6 * s, y - 45 * s, 13 * s, 13 * s, 6, 1.05), a ? '#a9dfb4' : '#bfe8b4')); };
  const peak = (x: number, w: number, h: number) => fill(`M${x - w} 430L${x - w * .42} ${360 - h * .62}L${x - w * .3} ${360 - h * .58}L${x} ${360 - h}L${x + w * .26} ${360 - h * .66}L${x + w * .4} ${360 - h * .7}L${x + w} 430Z`, '#c6e2ee') + fill(`M${x} ${360 - h}L${x + w * .26} ${360 - h * .66}L${x + w * .4} ${360 - h * .7}L${x + w} 430H${x + w * .2}Z`, '#b7d7e8') + fill(`M${x} ${360 - h}L${x - w * .17} ${360 - h * .77}L${x - w * .08} ${360 - h * .8}L${x} ${360 - h * .72}L${x + w * .08} ${360 - h * .81}L${x + w * .18} ${360 - h * .77}Z`, '#ffffff', .95);
  const field = (x: number, y: number, w: number, h: number, c: string, d: string) => fill(`M${x} ${y}q${w * .5} ${-h * .5} ${w} ${-h * .1}l${w * .16} ${h}q${-w * .6} ${-h * .3} ${-w * 1.3} ${h * .15}Z`, c, .9) + [.2, .4, .6, .8].map(k => line(`M${x + w * k} ${y - h * .22}l${w * (k - .5) * .34} ${h * .9}`, d, 3.5, .6)).join('');
  const cottage = (x: number, y: number, s: number, roof: string) => `<g transform="translate(${x} ${y}) scale(${s})">${fill('M-26 0V-30H26V0Z', '#fff4de') + fill('M-34 -28L0 -58L34 -28Z', roof) + fill('M12 -58h9v18h-9Z', '#c99a86') + fill('M-7 0v-18q7-8 14 0v18Z', '#b98560') + fill('M-21 -22h9v9h-9ZM13 -22h9v9h-9Z', '#ffe38a') + soft(17, -70, 12, 9, '#ffffff', .9) + soft(25, -83, 16, 11, '#ffffff', .7)}</g>`;
  const mill = (x: number, y: number) => fill(`M${x - 17} ${y}L${x - 10} ${y - 62}H${x + 10}L${x + 17} ${y}Z`, '#fff4de') + fill(`M${x - 14} ${y - 60}Q${x} ${y - 84} ${x + 14} ${y - 60}Z`, '#e88f86') + fill(`M${x - 5} ${y}v-15h10v15Z`, '#b98560') + [22, 112, 202, 292].map(r => `<g transform="rotate(${r} ${x} ${y - 62})">${fill(`M${x - 1} ${y - 62}h4v-40h-4Z`, '#b98560')}${fill(`M${x + 3} ${y - 68}h11v-32h-11Z`, '#ffffff')}</g>`).join('') + fill(E(x, y - 62, 4), '#8e5e44');
  const hedge = () => { const x = rnd() * W, y = 366 + rnd() * 30; return Array.from({ length: 6 }, (_, i) => fill(E(x + i * 12, y + Math.sin(i) * 2, 9, 7), '#83c795')).join(''); };
  return [[180, 260, 104], [560, 330, 132], [900, 230, 92], [1350, 340, 138], [1760, 260, 100], [2200, 350, 130], [2620, 280, 108], [3050, 330, 132]].map(([x, w, h]) => peak(x, w, h)).join('')
    + fill(wave(330, 90, 620, W + 500, 1), '#c4ead8') + field(330, 330, 170, 40, '#d9ecb0', '#b8d98e') + field(1180, 322, 200, 44, '#f3e4ac', '#dcc47c') + field(2250, 326, 180, 42, '#e3d3f2', '#c4acdf') + many(18, () => tree(rnd() * W, 330 + rnd() * 12, .5 + rnd() * .3))
    + fill(wave(352, 74, 480, W + 500), '#b1e3c0') + mill(760, 352) + mill(2560, 350) + cottage(1040, 362, .8, '#f0a08f') + cottage(1105, 368, .62, '#c7b2ea') + cottage(2050, 364, .8, '#8fc6ea') + cottage(180, 368, .75, '#f0a08f') + cottage(2850, 366, .8, '#f3c06d') + many(14, hedge) + many(24, () => tree(rnd() * W, 352 + rnd() * 26, .8 + rnd() * .7))
    + fill(wave(382, 48, 400, W + 500, 1), '#a3dcab') + line('M980 372Q1060 384 1040 396T1130 430M2060 370Q2000 384 2060 398T2020 430', '#eadfb8', 9, .8) + many(60, () => fill(E(rnd() * W, 388 + rnd() * 30, 3, 2.4), ['#fff', '#ffd9e6', '#fff0a8'][Math.floor(rnd() * 3)], .9)) + many(18, () => tree(rnd() * W, 392 + rnd() * 14, 1.1 + rnd() * .7));
}
const crop = (art: string, x: number, top: number) => `<g transform="translate(${-x} ${-top})">${art}</g>`;
/** Big layers cut into tiles, because one picture would be too large for a tablet's graphics chip. */
export function tiles() {
  const g = groundArt(), h = hillArt(), w = snowArt(), out: { key: string; svg: string; x: number; y: number; w: number; h: number; layer: 'ground' | 'hills' | 'snow' }[] = [];
  for (let x = 0; x < WORLD.w; x += WORLD.tile) {
    out.push({ key: `ground${x}`, svg: crop(g, x, 385), x, y: 385, w: WORLD.tile + 2, h: 415, layer: 'ground' }, { key: `snow${x}`, svg: crop(w, x, 385), x, y: 385, w: WORLD.tile + 2, h: 415, layer: 'snow' });
    if (x < 3600) out.push({ key: `hills${x}`, svg: crop(h, x, 130), x, y: 130, w: WORLD.tile + 2, h: 320, layer: 'hills' });
  }
  return out;
}
const bands = ['#ff9d9d', '#ffc68a', '#ffeb95', '#a9e59a', '#94d2f5', '#c4aef2'];
export const extras: Record<string, { svg: string; w: number; h: number; scale?: number }> = {
  shadow: { w: 200, h: 60, svg: soft(100, 30, 96, 26, '#2c6b52', .5) },
  waterline: { w: 240, h: 90, svg: `<defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fdcea" stop-opacity=".75"/><stop offset="1" stop-color="#5cbdd6" stop-opacity=".96"/></linearGradient></defs><path d="M12 38Q28 24 46 32Q66 42 86 33Q104 26 122 34Q142 42 160 33Q180 24 198 32Q214 26 228 38Q222 76 120 78Q18 76 12 38Z" fill="url(#w)"/>${line('M12 38Q28 24 46 32Q66 42 86 33Q104 26 122 34Q142 42 160 33Q180 24 198 32Q214 26 228 38', '#f1fdff', 5, .95)}` },
  ring: { w: 200, h: 80, svg: line(E(100, 40, 92, 32), '#f1fdff', 7, .9) },
  rainbow: { w: 1100, h: 520, scale: .7, svg: bands.map((c, i) => line(`M${40 + i * 24} 520A${510 - i * 24} ${480 - i * 24} 0 0 1 ${1060 - i * 24} 520`, c, 25, .8)).join('') },
  twinkle: { w: 40, h: 40, svg: fill(star(20, 20, 16, .35, 4), '#fffbd0') },
  fxDrop: { w: 40, h: 50, svg: fill('M20 4Q36 26 34 34Q32 46 20 46Q8 46 6 34Q4 26 20 4Z', '#d4f4ff') + line('M20 4Q36 26 34 34Q32 46 20 46Q8 46 6 34Q4 26 20 4Z', '#58b4d6', 3.5) },
  fxHeart: { w: 50, h: 46, svg: `<path d="M25 42C6 28 2 18 6 10C11 1 22 3 25 12C28 3 39 1 44 10C48 18 44 28 25 42Z" fill="#ff7d9c" stroke="#c43f68" stroke-width="3.5" stroke-linejoin="round"/>` },
  fxStar: { w: 50, h: 50, svg: `<path d="${star(25, 26, 20)}" fill="#ffe068" stroke="#d98c2b" stroke-width="3.5" stroke-linejoin="round"/>` },
  fxNote: { w: 50, h: 60, svg: line('M20 46V12L40 8V38', '#6550a3', 6) + fill(E(14, 47, 9, 7) + E(34, 40, 9, 7), '#8f74dc') + line(E(14, 47, 9, 7) + E(34, 40, 9, 7), '#6550a3', 3) },
  fxFluff: { w: 40, h: 40, svg: fill(puffy(20, 20, 13, 13, 7), '#fffdf5') + line(puffy(20, 20, 13, 13, 7), '#cdbfa6', 2.5) },
  fxLeaf: { w: 50, h: 30, svg: `<path d="M4 15Q24-3 46 15Q24 33 4 15Z" fill="#8fd05f" stroke="#357a45" stroke-width="3"/>` + line('M8 15H40', '#357a45', 2, .6) },
  fxCrumb: { w: 24, h: 24, svg: fill(E(12, 12, 8, 7), '#b98560') },
  fxPetal: { w: 36, h: 26, svg: `<path d="M3 13Q14 0 33 10Q24 26 3 13Z" fill="#ffc0d6" stroke="#d9769b" stroke-width="2.5"/>` },
  fxSpark: { w: 40, h: 40, svg: fill(star(20, 20, 17, .34, 4), '#fff6b0') + line(star(20, 20, 17, .34, 4), '#f4b13c', 2) },
  fxMoon: { w: 40, h: 40, svg: `<path d="M24 5A15 15 0 1 0 35 26A13 13 0 0 1 24 5Z" fill="#e6dcff" stroke="#6550a3" stroke-width="3" stroke-linejoin="round"/>` },
  fxFlake: { w: 40, h: 40, svg: [0, 60, 120].map(r => `<g transform="rotate(${r} 20 20)">${line('M20 5V35M15 9L20 14L25 9M15 31L20 26L25 31', '#ffffff', 3.6)}</g>`).join('') },
  meteor: { w: 260, h: 260, svg: `<defs><linearGradient id="mt" x1="36" y1="84" x2="170" y2="-60" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff6b0"/><stop offset="1" stop-color="#fff6b0" stop-opacity="0"/></linearGradient></defs><g transform="translate(0 130)"><path d="M26 66L170 -110L54 96Z" fill="url(#mt)"/>${soft(36, 84, 34, 34, '#fff3a0', .9)}<path d="${star(36, 84, 24)}" fill="#ffe968" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g>` },
  beam: { w: 200, h: 700, scale: .5, svg: '<defs><linearGradient id="bm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path d="M88 6H112L196 696H4Z" fill="url(#bm)"/>' },
  aurora: { w: 1100, h: 400, scale: .5, svg: `<defs>${['#7df0c0', '#8fd8ff', '#d79bff'].map((c, i) => `<linearGradient id="au${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset=".7" stop-color="${c}" stop-opacity=".75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`).join('')}<filter id="ab"><feGaussianBlur stdDeviation="9"/></filter></defs><g filter="url(#ab)">${[[150, 0], [90, 1], [40, 2]].map(([y, i]) => `<path d="M10 ${y + 90}Q180 ${y - 30} 360 ${y + 70}T720 ${y + 50}T1090 ${y + 80}V${y + 200}Q900 ${y + 130} 720 ${y + 190}T360 ${y + 200}T10 ${y + 210}Z" fill="url(#au${i})"/>`).join('')}</g>` },
  fxConfetti: { w: 24, h: 34, svg: '<rect x="4" y="4" width="16" height="26" rx="4" fill="#ff9dbd" stroke="#a43c68" stroke-width="2.5"/>' },
  fxConfetti2: { w: 24, h: 34, svg: '<rect x="4" y="4" width="16" height="26" rx="4" fill="#8ecdf5" stroke="#35659f" stroke-width="2.5"/>' },
};
