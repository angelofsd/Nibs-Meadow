// Nib, exactly as approved in the art comparison. Drawn on a 600x640 canvas.
const LINE = '#b9465f', W = 7;
const defs = `
<radialGradient id="skin" cx=".38" cy=".26" r=".85"><stop offset="0" stop-color="#ffd0c4"/><stop offset=".45" stop-color="#ffaba5"/><stop offset="1" stop-color="#f27f8b"/></radialGradient>
<radialGradient id="skinB" cx=".4" cy=".2" r=".95"><stop offset="0" stop-color="#ffb9b0"/><stop offset=".55" stop-color="#ff9f9d"/><stop offset="1" stop-color="#ea7385"/></radialGradient>
<radialGradient id="belly" cx=".45" cy=".3" r=".8"><stop offset="0" stop-color="#fff6e3"/><stop offset="1" stop-color="#ffdcc0"/></radialGradient>
<linearGradient id="gill" x1="0" x2="1"><stop offset="0" stop-color="#ff7d86"/><stop offset="1" stop-color="#e24a74"/></linearGradient>
<linearGradient id="fin" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ff8f98"/><stop offset="1" stop-color="#ffc9a8"/></linearGradient>
<linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9e36a"/><stop offset="1" stop-color="#5fb554"/></linearGradient>
<radialGradient id="eye" cx=".5" cy=".75" r=".8"><stop offset="0" stop-color="#7a4a5e"/><stop offset=".6" stop-color="#3b2036"/><stop offset="1" stop-color="#2a1529"/></radialGradient>
<radialGradient id="cheek"><stop offset="0" stop-color="#ff5f7d" stop-opacity=".62"/><stop offset="1" stop-color="#ff5f7d" stop-opacity="0"/></radialGradient>
<filter id="b6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="b14" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>`;

const HEAD = 'M300 112 C405 108 486 168 488 252 C490 336 410 388 300 388 C190 388 110 336 112 252 C114 168 195 108 300 112Z';
const BODY = 'M300 340 C382 340 424 412 420 482 C416 552 364 580 300 580 C236 580 184 552 180 482 C176 412 218 340 300 340Z';

// Shape with form shading: base, shade on the lower edge, light on the upper edge.
const solid = (id: string, d: string, fill: string, extra = '') => `
  <clipPath id="c-${id}"><path d="${d}"/></clipPath>
  <path d="${d}" fill="${fill}"/>
  <g clip-path="url(#c-${id})">${extra}
    <path d="${d}" fill="none" stroke="#c23f68" stroke-opacity=".38" stroke-width="34" filter="url(#b14)" transform="translate(-9 -13)"/>
    <path d="${d}" fill="none" stroke="#fff3e2" stroke-opacity=".6" stroke-width="13" filter="url(#b6)" transform="translate(5 9)"/>
  </g>
  <path d="${d}" fill="none" stroke="${LINE}" stroke-width="${W}" stroke-linejoin="round"/>`;

function gill(x: number, y: number, rot: number, len: number, flip = 0) {
  const at = (t: number) => [-len * t, -16 * Math.sin(t * Math.PI * .6)];
  const hairs: string[] = [];
  for (let i = 0; i < 4; i++) {
    const t = .34 + i * .19, [px, py] = at(t), l = 40 - i * 5;
    hairs.push(`M${px} ${py}q${-l * .1} ${-l * .7} ${-l * .62} ${-l}`, `M${px} ${py}q${-l * .1} ${l * .7} ${-l * .62} ${l}`);
  }
  const [ex, ey] = at(1), [mx, my] = at(.5);
  const stalk = `M26 0Q${mx} ${my - 10} ${ex} ${ey}`;
  const s = (d: string, c: string, w: number, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const h = hairs.join('');
  return `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1) rotate(${rot})">
    ${s(h, LINE, 28)}${s(stalk, LINE, 40)}${s(h, '#f4647f', 15)}${s(stalk, '#f4647f', 27)}
    ${s(h, '#ff9fa8', 5, .75)}${s(`M0 -6Q${mx} ${my - 15} ${ex + 6} ${ey - 5}`, '#ffc0b8', 5, .8)}</g>`;
}
const freckle = (x: number, y: number, r: number) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .82}" fill="#ffe08a" stroke="#f7a86a" stroke-width="2"/>`;
const limb = (id: string, d: string) => solid(id, d, 'url(#skinB)');
const eye = (x: number) => `<g><ellipse cx="${x}" cy="252" rx="27" ry="31" fill="url(#eye)"/>
    <ellipse cx="${x - 8}" cy="240" rx="10" ry="11" fill="#fff"/><circle cx="${x + 10}" cy="264" r="5" fill="#fff" opacity=".85"/>
    <path d="M${x - 17} 268Q${x} 284 ${x + 17} 268" fill="none" stroke="#c98aa0" stroke-width="4" stroke-linecap="round" opacity=".55"/></g>`;
const arc = (x: number) => `<path d="M${x - 25} 260Q${x} 224 ${x + 25} 260" fill="none" stroke="#3b2036" stroke-width="10" stroke-linecap="round"/>`;

const layers = {
  tail: solid('tailfin', 'M356 556 C440 590 548 548 572 440 C582 384 548 344 506 360 C462 378 468 440 424 458 C392 470 352 496 356 556Z', 'url(#fin)',
    `<path d="M352 530C450 548 516 500 530 398" fill="none" stroke="#f77f8f" stroke-width="44" stroke-linecap="round"/>
     <path d="M362 520C446 530 504 486 520 398" fill="none" stroke="#ffb3ad" stroke-width="12" stroke-linecap="round" opacity=".8"/>
     <path d="M566 430l-20 4M556 478l-20-6M530 520l-16-14M492 548l-8-18" stroke="#ef8f8f" stroke-width="6" stroke-linecap="round"/>`),
  legL: limb('legL', 'M208 520 C174 528 160 566 176 588 C194 606 252 604 262 584 C270 556 250 514 208 520Z'),
  legR: limb('legR', 'M392 520 C426 528 440 566 424 588 C406 606 348 604 338 584 C330 556 350 514 392 520Z'),
  body: solid('body', BODY, 'url(#skin)', `<ellipse cx="300" cy="496" rx="78" ry="82" fill="url(#belly)"/>`),
  gillL1: gill(160, 182, 34, 104), gillL2: gill(126, 246, 2, 112), gillL3: gill(146, 312, -30, 92),
  gillR1: gill(440, 182, 34, 104, 1), gillR2: gill(474, 246, 2, 112, 1), gillR3: gill(454, 312, -30, 92, 1),
  head: solid('head', HEAD, 'url(#skin)', `
    <ellipse cx="300" cy="352" rx="118" ry="50" fill="#fff0dc" opacity=".55" filter="url(#b14)"/>
    <ellipse cx="172" cy="300" rx="44" ry="33" fill="url(#cheek)"/><ellipse cx="428" cy="300" rx="44" ry="33" fill="url(#cheek)"/>
    ${freckle(258, 152, 9)}${freckle(284, 172, 6)}${freckle(338, 156, 8)}${freckle(362, 178, 5)}${freckle(312, 146, 5)}
    <ellipse cx="205" cy="162" rx="40" ry="15" fill="#fff" opacity=".6" transform="rotate(-28 205 162)"/>`),
  eyesOpen: eye(208) + eye(392),
  eyesHappy: arc(208) + arc(392),
  mouthSmile: `<path d="M252 292Q276 322 300 302Q324 322 348 292" fill="none" stroke="#8c2f4c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
  mouthOpen: `<path d="M246 288Q300 304 354 288Q352 354 300 356Q248 354 246 288Z" fill="#8c2f4c" stroke="#8c2f4c" stroke-width="8" stroke-linejoin="round"/>
    <path d="M264 336Q300 306 336 336Q322 352 300 352Q278 352 264 336Z" fill="#ff7f92"/>`,
  mouthChew: `<path d="M262 306Q281 322 300 306Q319 322 338 306" fill="none" stroke="#8c2f4c" stroke-width="8" stroke-linecap="round"/>`,
  sprout: `<path d="M300 118Q296 92 304 70" fill="none" stroke="#3f8f4c" stroke-width="11" stroke-linecap="round"/>
    <path d="M304 74C276 82 246 66 240 34C274 26 302 42 304 74Z" fill="url(#leaf)" stroke="#3f8f4c" stroke-width="6" stroke-linejoin="round"/>
    <path d="M304 74C308 40 334 20 370 26C370 60 342 82 304 74Z" fill="url(#leaf)" stroke="#3f8f4c" stroke-width="6" stroke-linejoin="round"/>
    <path d="M294 66Q272 56 256 44M314 64Q334 50 354 38" stroke="#eaffb4" stroke-width="4" stroke-linecap="round" opacity=".8" fill="none"/>`,
  armL: limb('armL', 'M216 404 C186 410 150 446 150 472 C152 496 184 498 200 480 C222 462 246 436 240 416 C236 404 226 402 216 404Z'),
  armR: limb('armR', 'M384 404 C414 410 450 446 450 472 C448 496 416 498 400 480 C378 462 354 436 360 416 C364 404 374 402 384 404Z'),
  berry: `<circle cx="300" cy="320" r="25" fill="#7a63d8" stroke="#4a3799" stroke-width="6"/><ellipse cx="291" cy="310" rx="8" ry="6" fill="#d9d0ff"/><path d="M300 297q-14-14-20-4q8 8 20 4q12-16 22-6q-8 10-22 6" fill="#6fbf58" stroke="#3f8f4c" stroke-width="3"/>`,
};
const withDefs = (k: keyof typeof layers) => `<defs>${defs}</defs>${layers[k]}`;
export { withDefs as nibArt };
