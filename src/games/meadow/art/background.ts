import { E, fill, line, puffy, soft, star } from './kit';
export const WORLD = { w: 3600, h: 800, tile: 900 };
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

function groundArt() {
  seed = 7;
  const tuft = () => { const x = rnd() * WORLD.w, y = 420 + rnd() * 370; return waterDepth(x, y) < 1.14 ? '' : line(`M${x} ${y}q-3-9-9-13M${x} ${y}q0-10 1-17M${x} ${y}q3-9 9-12`, rnd() > .5 ? '#6fbd6e' : '#a9e29a', 4, .8); };
  const dot = () => { const x = rnd() * WORLD.w, y = 430 + rnd() * 360, c = ['#fff', '#ffe58a', '#ffc0d6', '#cdbcff'][Math.floor(rnd() * 4)]; return waterDepth(x, y) < 1.14 ? '' : fill(E(x, y, 4.5, 3.6) + E(x + 8, y + 3, 4, 3), c, .9); };
  const pebble = () => { const p = pools[Math.floor(rnd() * 3)], a = rnd() * 6.28, x = p[0] + (p[2] + 14) * Math.cos(a), y = p[1] + (p[3] + 10) * Math.sin(a), d = waterDepth(x, y); return d < 1.01 || d > 1.13 ? '' : fill(E(x, y, 7 + rnd() * 8, 5 + rnd() * 4), rnd() > .5 ? '#d9c7a4' : '#c6b69a'); };
  const glint = () => { const p = pools[Math.floor(rnd() * 3)], a = rnd() * 6.28, k = Math.sqrt(rnd()) * .82, x = p[0] + p[2] * k * Math.cos(a), y = p[1] + p[3] * k * Math.sin(a), w = 22 + rnd() * 40; return line(`M${x - w} ${y}q${w / 2}-7 ${w} 0t${w} 0`, '#e8fbff', 5, .5); };
  return `<defs><linearGradient id="gr" x1="0" y1="380" x2="0" y2="800" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a5e39b"/><stop offset="1" stop-color="#74c98a"/></linearGradient>
  <linearGradient id="wa" x1="0" y1="440" x2="0" y2="770" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a4e6ee"/><stop offset=".5" stop-color="#6ccbdf"/><stop offset="1" stop-color="#47aecd"/></linearGradient></defs>
  <path d="${wave(404, 13, 260, 3700)}" fill="#c8f0a8"/><path d="${wave(412, 13, 260, 3700)}" fill="url(#gr)"/>
  ${many(16, () => { const x = rnd() * WORLD.w; return soft(x, 470 + rnd() * 300, 240, 60, '#c9f2a4', .55); })}
  <path d="${shore(27, 5)}" fill="#5fb27a"/><path d="${shore(24)}" fill="#f0dfb4"/><path d="${shore(8, -2)}" fill="#d8bd8a"/>${many(120, pebble)}<path d="${shore(0)}" fill="#3596b4"/><path d="${shore(0, 7)}" fill="url(#wa)" clip-path="url(#pc)"/><clipPath id="pc"><path d="${shore(0)}"/></clipPath>
  <g clip-path="url(#pc)">${pools.map(([x, y, rx, ry]) => soft(x, y + ry * .1, rx * .7, ry * .7, '#c8f6f4', .5)).join('')}${many(46, glint)}</g>${many(230, tuft)}${many(90, dot)}`;
}
function hillArt() {
  seed = 21;
  const tree = (x: number, y: number, s: number) => fill(`M${x - 4 * s} ${y}h${8 * s}v${-22 * s}h${-8 * s}Z`, '#8a9a7a') + fill(puffy(x, y - 38 * s, 24 * s, 27 * s, 8, 1.05), rnd() > .5 ? '#8fd0a4' : '#a4dba0');
  return fill(wave(330, 90, 620, 3800, 1), '#c4ead8') + fill(wave(352, 74, 480, 3800), '#b1e3c0') + many(26, () => { const x = rnd() * 3600; return tree(x, 352 + rnd() * 26, .8 + rnd() * .7); }) + fill(wave(382, 48, 400, 3800, 1), '#a3dcab') + many(16, () => tree(rnd() * 3600, 392 + rnd() * 14, 1.1 + rnd() * .7));
}
const crop = (art: string, x: number, top: number) => `<g transform="translate(${-x} ${-top})">${art}</g>`;
/** Big layers cut into tiles, because one picture would be too large for a tablet's graphics chip. */
export function tiles() {
  const g = groundArt(), h = hillArt(), out: { key: string; svg: string; x: number; y: number; w: number; h: number; layer: 'ground' | 'hills' }[] = [];
  for (let x = 0; x < WORLD.w; x += WORLD.tile) {
    out.push({ key: `ground${x}`, svg: crop(g, x, 385), x, y: 385, w: WORLD.tile + 2, h: 415, layer: 'ground' });
    out.push({ key: `hills${x}`, svg: crop(h, x, 220), x, y: 220, w: WORLD.tile + 2, h: 230, layer: 'hills' });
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
  fxConfetti: { w: 24, h: 34, svg: '<rect x="4" y="4" width="16" height="26" rx="4" fill="#ff9dbd" stroke="#a43c68" stroke-width="2.5"/>' },
  fxConfetti2: { w: 24, h: 34, svg: '<rect x="4" y="4" width="16" height="26" rx="4" fill="#8ecdf5" stroke="#35659f" stroke-width="2.5"/>' },
};
