// Shared drawing tools. Every creature and plant is built from these, so they all belong to the same world.
let n = 0;
export type Tone = [light: string, mid: string, dark: string, line: string];
export const T: Record<string, Tone> = {
  pink: ['#ffd0c4', '#ffaba5', '#f27f8b', '#b9465f'], yellow: ['#fff0a8', '#ffd95e', '#f4b13c', '#b9742a'], green: ['#d9f2a0', '#a5db6e', '#6dbb58', '#3c7f48'],
  lilac: ['#ece2ff', '#cbb8f7', '#a08be0', '#6550a3'], peach: ['#ffe4c2', '#ffc48c', '#f49a66', '#b35d3d'], teal: ['#c4f3e6', '#86dccb', '#4fb7ab', '#2c7775'],
  leaf: ['#c3ea7c', '#8fd05f', '#58a850', '#357a45'], bush: ['#a6dd74', '#74c05b', '#469a50', '#2f7145'], wood: ['#e8c096', '#c99464', '#9d6a48', '#6b4433'],
  stone: ['#e3e2ea', '#c0c0d0', '#9594ad', '#62607c'], red: ['#ffb1a0', '#fb7a6c', '#dd4f56', '#97323f'], cream: ['#fffdf3', '#fff1d8', '#f2d6b0', '#b08a66'],
  white: ['#ffffff', '#f4f8ff', '#d3def2', '#8ba0c4'], blue: ['#c9ecff', '#8ecdf5', '#5b9fdc', '#35659f'], berry: ['#a899f2', '#7a63d8', '#5641b0', '#3b2b86'],
  brown: ['#e2b48c', '#b98560', '#8e5e44', '#5c3a30'], sun: ['#fff6b0', '#ffe068', '#ffc23f', '#d98c2b'], straw: ['#fbe3a4', '#e8c06c', '#c49544', '#86602f'], rose: ['#ffd3e2', '#ff9dbd', '#ea6a97', '#a43c68'],
};
export const DARK = '#3b2036', MOUTH = '#8c2f4c';
const id = (p: string) => p + n++;

export const E = (x: number, y: number, rx: number, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
/** Rounded fill with light from the top left, a soft shaded edge and a thick outline. */
export function solid(d: string, tone: Tone, o: { w?: number; in?: string; soft?: number; line?: string } = {}) {
  const g = id('g'), c = id('c'), b = id('b'), s = o.soft ?? 9, w = o.w ?? 5;
  return `<defs><radialGradient id="${g}" cx=".38" cy=".24" r=".9"><stop offset="0" stop-color="${tone[0]}"/><stop offset=".48" stop-color="${tone[1]}"/><stop offset="1" stop-color="${tone[2]}"/></radialGradient>
  <clipPath id="${c}"><path d="${d}"/></clipPath><filter id="${b}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${s}"/></filter></defs>
  <path d="${d}" fill="url(#${g})"/><g clip-path="url(#${c})">${o.in ?? ''}<path d="${d}" fill="none" stroke="${tone[3]}" stroke-opacity=".34" stroke-width="${s * 2.4}" filter="url(#${b})" transform="translate(${-s * .6} ${-s * .9})"/>
  <path d="${d}" fill="none" stroke="#fffbe9" stroke-opacity=".55" stroke-width="${s}" filter="url(#${b})" transform="translate(${s * .4} ${s * .7})"/></g>
  <path d="${d}" fill="none" stroke="${o.line ?? tone[3]}" stroke-width="${w}" stroke-linejoin="round"/>`;
}
export const line = (d: string, c: string, w: number, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
export const fill = (d: string, c: string, op = 1) => `<path d="${d}" fill="${c}" opacity="${op}"/>`;
export const shine = (x: number, y: number, rx: number, ry: number, r = -28) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".6" transform="rotate(${r} ${x} ${y})"/>`;
export const soft = (x: number, y: number, rx: number, ry: number, c: string, op = .6) => { const g = id('s'); return `<defs><radialGradient id="${g}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${g})"/>`; };
export const cheeks = (x1: number, x2: number, y: number, r: number, c = '#ff5f7d') => soft(x1, y, r, r * .75, c) + soft(x2, y, r, r * .75, c);

// ---------- faces
export const eye = (x: number, y: number, r: number) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.14}" fill="#2f1730"/><ellipse cx="${x}" cy="${y + r * .35}" rx="${r * .72}" ry="${r * .66}" fill="#7a4a5e" opacity=".5"/>
  <ellipse cx="${x - r * .3}" cy="${y - r * .42}" rx="${r * .37}" ry="${r * .41}" fill="#fff"/><circle cx="${x + r * .36}" cy="${y + r * .42}" r="${r * .18}" fill="#fff" opacity=".85"/>`;
export const eyes = (x1: number, x2: number, y: number, r: number) => eye(x1, y, r) + eye(x2, y, r);
export const happy = (x1: number, x2: number, y: number, r: number) => [x1, x2].map(x => line(`M${x - r} ${y + r * .3}Q${x} ${y - r} ${x + r} ${y + r * .3}`, DARK, r * .38)).join('');
export const sleepy = (x1: number, x2: number, y: number, r: number) => [x1, x2].map(x => line(`M${x - r} ${y}Q${x} ${y + r * .8} ${x + r} ${y}`, DARK, r * .34)).join('');
export const smile = (x: number, y: number, w: number) => line(`M${x - w} ${y}Q${x - w * .5} ${y + w * .62} ${x} ${y + w * .2}Q${x + w * .5} ${y + w * .62} ${x + w} ${y}`, MOUTH, w * .17);
export const curve = (x: number, y: number, w: number) => line(`M${x - w} ${y}Q${x} ${y + w * .9} ${x + w} ${y}`, MOUTH, w * .2);
export const laugh = (x: number, y: number, w: number) => `<path d="M${x - w} ${y}Q${x} ${y + w * .3} ${x + w} ${y}Q${x + w * .96} ${y + w * 1.2} ${x} ${y + w * 1.24}Q${x - w * .96} ${y + w * 1.2} ${x - w} ${y}Z" fill="${MOUTH}" stroke="${MOUTH}" stroke-width="${w * .15}" stroke-linejoin="round"/>${fill(`M${x - w * .62} ${y + w * .9}Q${x} ${y + w * .34} ${x + w * .62} ${y + w * .9}Q${x + w * .3} ${y + w * 1.17} ${x} ${y + w * 1.17}Q${x - w * .3} ${y + w * 1.17} ${x - w * .62} ${y + w * .9}Z`, '#ff7f92')}`;
export const ooh = (x: number, y: number, r: number) => `<ellipse cx="${x}" cy="${y}" rx="${r * .8}" ry="${r}" fill="${MOUTH}" stroke="#6b2340" stroke-width="${r * .2}"/>`;
export const nom = (x: number, y: number, w: number) => line(`M${x - w} ${y}Q${x - w * .5} ${y + w * .5} ${x} ${y}Q${x + w * .5} ${y + w * .5} ${x + w} ${y}`, MOUTH, w * .2);
/** Bumpy round outline: bushes, fluff, clouds. */
export const puffy = (x: number, y: number, rx: number, ry: number, bumps: number, k = 1.16) => {
  let d = ''; for (let i = 0; i < bumps; i++) { const a = i / bumps * Math.PI * 2 - Math.PI / 2, b = a + Math.PI * 2 / bumps, m = (a + b) / 2, h = k + .12; if (!i) d += `M${x + rx * Math.cos(a)} ${y + ry * Math.sin(a)}`; d += `Q${x + rx * h * Math.cos(m)} ${y + ry * h * Math.sin(m)} ${x + rx * Math.cos(b)} ${y + ry * Math.sin(b)}`; } return d + 'Z';
};
export const star = (x: number, y: number, r: number, k = .52, pts = 5) => { let d = ''; const p = (i: number, q: number) => { const a = i * Math.PI / pts - Math.PI / 2; return `${x + r * q * Math.cos(a)} ${y + r * q * Math.sin(a)}`; }; for (let i = 0; i < pts * 2; i += 2) d += `${i ? 'L' : 'M'}${p(i - .16, .94)}Q${p(i, 1.06)} ${p(i + .16, .94)}L${p(i + 1, k)}`; return d + 'Z'; };
export const pad = (x: number, y: number, rx: number, ry: number) => `M${x + rx * .12} ${y - ry * .1}L${x + rx * .5} ${y - ry * .88}A${rx} ${ry} 0 1 1 ${x + rx * .05} ${y - ry}Z`;

/** Scattered leaves for the inside of a bush or treetop: lighter towards the light, darker below. */
export const leafy = (x: number, y: number, rx: number, ry: number, k: number, light: string, dark: string) => Array.from({ length: k }, (_, i) => {
  const a = i * 2.39996, q = Math.sqrt((i + .5) / k) * .96, px = x + rx * q * Math.cos(a), py = y + ry * q * Math.sin(a), up = py < y - ry * .1 || (px < x && py < y + ry * .2), r = (a * 57) % 70 - 35;
  return `<path transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${r.toFixed(0)})" d="M-11 0Q0 -10 11 0Q0 10 -11 0Z" fill="${up ? light : dark}" opacity="${up ? .6 : .3}"/>`;
}).join('');
/** Overlapping feathers. */
export const feathers = (x: number, y: number, cols: number, rows: number, w: number, c: string) => { let d = ''; for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) d += `M${x + i * w + (r % 2) * w / 2} ${y + r * w * .7}q${w / 2} ${w * .62} ${w} 0`; return line(d, c, 3, .45); };
export const specks = (all: [number, number, number][], c: string, op = .5) => all.map(([x, y, r]) => fill(E(x, y, r, r * .8), c, op)).join('');
