import type Phaser from 'phaser';

/** Draws SVG snippets once, trims them and packs them into shared textures, so a whole scene costs very few draw calls. */
export interface Drawing { key: string; svg: string; w: number; h: number; scale: number; pad?: number }
export interface Frame { tex: string; frame: string; /** trimmed offset and size in drawing units */ x: number; y: number; w: number; h: number; scale: number }

const PAGE = 2048;
export const frames = new Map<string, Frame>();

const load = (svg: string) => new Promise<HTMLImageElement>((ok, bad) => {
  const im = new Image(); im.onload = () => ok(im); im.onerror = () => bad(new Error('Bad SVG: ' + svg.slice(0, 300)));
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
});

export async function raster(d: Drawing): Promise<HTMLCanvasElement> {
  const p = d.pad ?? 0, w = Math.ceil((d.w + p * 2) * d.scale), h = Math.ceil((d.h + p * 2) * d.scale);
  const im = await load(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${-p} ${-p} ${w / d.scale} ${h / d.scale}">${d.svg}</svg>`);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  c.getContext('2d', { willReadFrequently: true })!.drawImage(im, 0, 0);
  return c;
}

export async function buildAtlas(scene: Phaser.Scene, drawings: Drawing[]) {
  const todo = [...new Map(drawings.filter(d => !frames.has(d.key)).map(d => [d.key, d])).values()];
  const cut = await Promise.all(todo.map(async d => {
    const c = await raster(d), g = c.getContext('2d')!, { data } = g.getImageData(0, 0, c.width, c.height);
    let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (data[(y * c.width + x) * 4 + 3] > 2) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < x0) throw new Error('Empty drawing: ' + d.key);
    return { d, c, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }));
  cut.sort((a, b) => b.h - a.h);
  let page: CanvasRenderingContext2D | null = null, tex = '', x = 0, y = 0, row = 0;
  const pages: [string, HTMLCanvasElement, typeof cut, [number, number][]][] = [];
  for (const it of cut) {
    if (page && x + it.w + 4 > PAGE) { x = 0; y += row + 4; row = 0; }
    if (!page || y + it.h + 4 > PAGE) {
      const c = document.createElement('canvas'); c.width = c.height = PAGE; page = c.getContext('2d')!;
      tex = `atlas${scene.textures.getTextureKeys().length}_${pages.length}`; pages.push([tex, c, [], []]); x = y = row = 0;
    }
    page.drawImage(it.c, it.x0, it.y0, it.w, it.h, x + 2, y + 2, it.w, it.h);
    const p = pages[pages.length - 1]; p[2].push(it); p[3].push([x + 2, y + 2]);
    x += it.w + 4; row = Math.max(row, it.h);
  }
  for (const [name, c, items, at] of pages) {
    const t = scene.textures.addCanvas(name, c)!;
    items.forEach((it, i) => {
      t.add(it.d.key, 0, at[i][0], at[i][1], it.w, it.h);
      const s = it.d.scale, p = it.d.pad ?? 0;
      frames.set(it.d.key, { tex: name, frame: it.d.key, x: it.x0 / s - p, y: it.y0 / s - p, w: it.w / s, h: it.h / s, scale: s });
    });
  }
  return pages.length;
}

/** An image from the atlas whose origin is the given pivot in drawing units. */
export function atlasImage(scene: Phaser.Scene, key: string, pivot: [number, number]) {
  const f = frames.get(key); if (!f) throw new Error('No drawing called ' + key);
  return scene.add.image(0, 0, f.tex, f.frame).setOrigin((pivot[0] - f.x) / f.w, (pivot[1] - f.y) / f.h);
}
