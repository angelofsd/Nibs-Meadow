// Draws the app icons and loading picture from Nib's own artwork.
import sharp from 'sharp';
import { nibArt } from '../src/games/meadow/art/nib.ts';
const body = ['tail', 'legL', 'legR', 'body', 'gillL1', 'gillL2', 'gillL3', 'gillR1', 'gillR2', 'gillR3', 'sprout', 'head', 'eyesOpen', 'mouthSmile', 'armL', 'armR'];
// each part repeats the same definitions, so give every copy its own ids
const part = (k, i) => nibArt(k).replace(/id="([^"]+)"/g, `id="$1_${i}"`).replace(/url\(#([^)]+)\)/g, `url(#$1_${i})`);
const nib = body.map(part).join('');
const svg = (view, back) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="${view}">${back}${nib}</svg>`);
const bg = (x, y, s, r) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${r}" fill="#c6ecf2"/><path d="M${x} ${y + s * .66}h${s}v${s * .34 - r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - s}a${r} ${r} 0 0 1 ${-r} ${-r}Z" fill="#8fd8c4"/>`;
await sharp(svg('-40 -20 680 680', bg(-40, -20, 680, 150))).resize(512).png().toFile('public/icon-512.png');
await sharp(svg('-40 -20 680 680', bg(-40, -20, 680, 150))).resize(192).png().toFile('public/icon-192.png');
await sharp(svg('-180 -160 960 960', bg(-180, -160, 960, 0))).resize(512).png().toFile('public/icon-maskable-512.png');
await sharp(svg('-20 0 640 640', '')).resize(480).png({ palette: true }).toFile('public/nib.png');
