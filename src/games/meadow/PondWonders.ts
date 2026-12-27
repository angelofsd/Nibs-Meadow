import type Phaser from 'phaser';
import type { Actor } from '../../toybox/actor';
import { atlasImage } from '../../toybox/svgAtlas';
import { waterDepth, WORLD } from './art/background';
import { wearIds } from './data/wear';
import type { PondScene } from './PondScene';

const SHARP = 1.5;
type Spot = [x: number, y: number];
interface March { line: Actor[]; path: Spot[]; trail: Spot[]; step: number; beat: number; t: number; done: (line: Actor[]) => void }
/** Where to look for what a thought bubble is showing. */
const sources: Record<string, string[]> = { seed: ['seed', 'sunflower'], drop: ['cloud', 'bucket'], sun: ['sun'], berry: ['berry', 'berryBush'], starfruit: ['starfruit', 'starTree'], mushroom: ['mushroom', 'shrooms'], firefly: ['firefly'], hat: ['hamper', ...wearIds, 'flowerCrown', 'partyHat', 'acornCap', 'bucket'] };

/** The bigger surprises, each a few steps long, that change the world or set everybody off at once. Nothing here can fail or run out. */
export class PondWonders {
  private thoughts = new Map<Actor, Actor>(); private waits: { t: number; run: () => void }[] = [];
  private marches: March[] = []; private basket = ['propellerCap', 'heartSpecs', 'cape', 'bowTie', 'sunnies'];
  /** Clouds on their way somewhere. */
  private drift = new Map<Actor, number>();
  private winter = 0; private frost = 0; private snow: Phaser.GameObjects.Image[] = []; private chill!: Phaser.GameObjects.Rectangle;
  private shower = 0; private nextStar = 0; private starCount = 0; private meteors: { im: Phaser.GameObjects.Image; x: number; y: number; t: number }[] = [];
  private aurora!: Phaser.GameObjects.Image; private beams: Phaser.GameObjects.Image[] = []; private glow = 0; private jam = 0; private hits = new Map<Actor, number>();
  private cave = 0; private wish = ''; private t = 0; private boatAt = 0; private paraded = false; private family = false; private birdsIn = 4;
  constructor(private s: PondScene) {}

  /** Called once the world is built. */
  begin(snow: Phaser.GameObjects.Image[]) {
    const s = this.s; this.snow = snow; snow.forEach(im => im.setAlpha(0));
    this.chill = s.add.rectangle(-600, -1600, WORLD.w + 1200, 2060, 0xeaf4ff).setOrigin(0).setDepth(-50.5).setAlpha(0);
    this.aurora = atlasImage(s, 'x/aurora', [550, 200]).setDepth(-94).setAlpha(0);
    for (let i = 0; i < 5; i++) this.beams.push(atlasImage(s, 'x/beam', [100, 6]).setDepth(5900).setAlpha(0).setTint([0xffb3c8, 0xffe38a, 0xa8ecb0, 0x9fdcff, 0xd3bcff][i]));
    for (const a of s.of('strawby')) a.setMood({ eyes: 'sleepy' });
  }
  private later(t: number, run: () => void) { this.waits.push({ t, run }); }
  private one(id: string): Actor | undefined { return this.s.of(id)[0]; }
  private seen(a: Actor, margin = 0) { return this.s.view.sees(a.root.x, margin); }
  private friends() { return this.s.actors.filter(a => a.def.kind === 'creature' && a.def.draggable && !a.held); }
  marching(a: Actor) { return this.marches.some(m => m.line.includes(a)); }

  // ---------- what she does
  /** Returns true if the tap has been dealt with here. */
  tapped(a: Actor): boolean {
    const id = a.def.id;
    if (id === 'thought') { a.play('thinkPop'); this.point(a.look.want); return true; }
    if (id === 'hamper') { this.openBasket(a); return true; }
    if (id === 'sun') { this.sunny(); return false; }
    if (id === 'cloud') return this.rainOn(a);
    if (id === 'drum') { this.hits.set(a, this.t); if (this.jam <= 0 && [...this.hits.values()].filter(t => this.t - t < 5).length >= 3) this.party(); return false; }
    if (id === 'patch') { a.play(a.mood.stage && a.mood.stage !== 'empty' ? 'patchNod' : 'patchPoke'); return true; }
    if (id === 'waterfall' && this.cave > 0) { this.cave = Math.max(this.cave, 14); a.play('drakeLaugh'); return true; }
    if (id === 'boat' && this.riders(a).length) { if (a.reaction !== 'boatTrip') a.play('boatTrip'); return true; }
    if (id === 'strawby' && !a.data.awake) { a.play('strawSnore'); return true; }
    if (a.def.kind === 'creature' && a.worn.length && Math.random() < .5) { this.power(a, a.worn[Math.floor(Math.random() * a.worn.length)]); return true; }
    return false;
  }
  /** What a hat, cape or pair of wings lets its wearer do. */
  power(who: Actor, item: Actor) {
    if (!item.def.power) { who.react(); return; }
    who.play(item.def.power); if (item.def.power === 'flap') item.play('itemFlap'); if (item.def.power === 'propel') item.play('itemWhirl');
  }
  /** Returns true if whatever was let go of has found its place here. */
  dropped(a: Actor): boolean {
    const s = this.s, id = a.def.id, [x, y] = a.centre, close = (id2: string, r: number) => s.of(id2).find(o => { const [ox, oy] = o.centre; return Math.hypot(ox - x, oy - y) < r; });
    if (id === 'firefly') {
      const lamp = close('lantern', 190), n = lamp?.data.flies ?? 0;
      if (lamp && n < 3) { lamp.data.flies = n + 1; lamp.hold['f' + n] = 1; lamp.hold.lit = (n + 1) / 3; s.remove(a); lamp.play(n === 2 ? 'lanternFull' : 'lanternCatch'); if (n === 2) this.later(.7, () => this.northernLights()); }
      else s.release(a, x, y);
      return true;
    }
    const patch = close('patch', 190), stage = patch?.mood.stage ?? 'empty';
    if (id === 'seed' && patch && stage === 'empty') { s.remove(a); patch.setMood({ stage: 'seeded' }); patch.play('patchSeed'); return true; }
    if (id === 'bucket' && a.mood.fill === 'water' && patch && stage === 'seeded') { a.setMood({ fill: 'none' }); this.water(patch); return false; }
    if (a.def.kind === 'food' && this.cave > 0) {
      const fall = close('waterfall', 260);
      if (fall && ['berry', 'starfruit', 'mushroom'].includes(id)) { this.wish = id; this.cave = 9; s.remove(a); fall.play('drakeEat'); return true; }
    }
    if (a.def.kind === 'hat') { const box = close('hamper', 130); if (box) { this.basket.push(id); s.remove(a); box.play('hamperStore'); return true; } }
    return false;
  }
  /** Something has come to rest on the ground, the water or a boat. */
  landed(a: Actor, on?: Actor) {
    const s = this.s, wet = waterDepth(a.x, a.y) < 1;
    if (a.def.id === 'bucket' && wet && a.mood.fill !== 'water') { a.setMood({ fill: 'water' }); s.play('splash', 1.2); s.fx('drop', 10, a.x, a.y - 40); }
    if (a.def.id === 'seed' && !wet) this.later(.5, () => { if (a.dead || a.held || Math.abs(a.lift) > 2) return; const { x, y } = a; s.remove(a); s.sprout(x, y); });
    if (on?.def.id === 'boat') this.later(1.2, () => { if (this.riders(on).length && on.reaction !== 'boatTrip') on.play('boatTrip'); });
  }
  /** Somebody has just put something on. */
  dressed(who: Actor, item: Actor) {
    if (item.def.id === 'bucket' && item.mood.fill === 'water') { item.setMood({ fill: 'none' }); who.play('soaked'); }
    if (who.def.id === 'strawby' && !who.data.awake && who.worn.length >= 2) { who.data.awake = 1; who.setMood({ eyes: 'open' }); this.later(.7, () => who.play('strawWake')); }
    const smart = this.friends().filter(a => a.worn.length); if (smart.length <= 2) this.paraded = false;
    if (smart.length >= 4 && !this.paraded && !this.marches.length) { this.paraded = true; this.later(1.7, () => this.parade()); }
  }
  hatched() { if (!this.family && this.s.of('chick').length >= 3) { this.family = true; this.later(1.8, () => this.ducklings()); } }
  /** Named moments from reactions. Returns false if it is not one of ours. */
  event(what: string, from: Actor): boolean {
    const s = this.s, [cx, cy] = from.centre;
    if (what === 'cave') { this.cave = 26; from.hold.part = .93; from.setMood({ drake: 'awake' }); }
    else if (what === 'wish') { if (this.wish === 'berry') this.snowfall(); else if (this.wish === 'starfruit') this.starShower(); else this.giants(); }
    else if (what === 'meadowBloom') this.meadowBloom(from.x);
    else if (what === 'gift') this.gift(cx + 150, cy, from.y + 60);
    else if (what === 'sproutHat') { const old = from.worn.find(w => w.def.id === 'bloomHat'); if (!old) s.wear(from, s.spawn('bloomHat', { id: 'bloomHat', x: cx, y: cy }), false); }
    else return false;
    return true;
  }

  // ---------- helping without words
  /** She tapped a thought bubble: wiggle the thing it is asking for, or the arrow that leads to it. */
  private point(want: string) {
    const s = this.s, all = s.actors.filter(a => sources[want]?.includes(a.def.id) && !a.wornBy && !a.held), here = all.filter(a => this.seen(a, 30));
    for (const a of here.slice(0, 4)) { a.play('wiggle'); const [x, y] = a.centre; s.fx('star', 5, x, y); }
    if (!here.length && all.length) { const mid = s.view.left + s.view.width / 2, near = all.reduce((b, a) => Math.abs(a.x - mid) < Math.abs(b.x - mid) ? a : b); s.arrow(near.x < mid).play('wiggle'); }
  }
  private think() {
    const s = this.s, wants = new Map<Actor, [string, number, number]>();
    for (const a of s.of('patch')) { const st = a.mood.stage ?? 'empty', w = { empty: 'seed', seeded: 'drop', sprout: 'sun' }[st]; if (w) wants.set(a, [w, a.x + (st === 'sprout' ? 95 : 0), a.y - (st === 'sprout' ? 120 : 84)]); }
    if (this.cave > 1.5) for (const a of s.of('waterfall')) if (a.reaction !== 'drakeEat') wants.set(a, [['berry', 'starfruit', 'mushroom'][Math.floor(this.t / 1.6) % 3], a.x + 175, a.y - 250]);
    if (s.isNight && this.glow <= 0) for (const a of s.of('lantern')) if ((a.data.flies ?? 0) < 3) wants.set(a, ['firefly', a.x - 40, a.y - 262]);
    for (const a of s.of('strawby')) if (!a.data.awake) wants.set(a, ['hat', a.x - 135, a.y - 270]);
    for (const [who, bubble] of [...this.thoughts]) if (!wants.has(who) || who.dead) { this.thoughts.delete(who); bubble.play('leave'); }
    for (const [who, [want, x, y]] of wants) {
      let b = this.thoughts.get(who); if (!b || b.dead) { if (!this.seen(who, -20)) continue; b = s.spawn('thought', { id: 'thought', x, y, depth: 5800 }); this.thoughts.set(who, b); b.play('arrive'); }
      b.x = b.home.x = x; b.y = y; if (b.mood.want !== want) { b.setMood({ want }); b.nudge('icon', .3); }
    }
  }

  // ---------- the dress-up basket
  private openBasket(box: Actor) {
    const s = this.s;
    // things she has left lying far away find their own way back
    if (!this.basket.length) for (const a of s.actors.filter(o => o.def.kind === 'hat' && !o.wornBy && !o.held && !this.seen(o, -60))) { this.basket.push(a.def.id); s.remove(a); }
    const id = this.basket.shift(); if (!id) { box.play('hamperEmpty'); return; }
    box.play('hamperPop'); const side = Math.random() < .5 ? -1 : 1, a = s.fall(id, box.x + side * (120 + Math.random() * 60), box.y - 250, this.rest(id, box.y - 6 - Math.random() * 20)); a.play(a.def.reactions[0]);
  }
  /** Wings and capes hang from their middle or top, so they settle higher up to stay in full view. */
  private rest(id: string, ground: number) { return ['fairyWings', 'cape'].includes(id) ? Math.min(ground, 665) : ground; }
  /** Something new to wear, if there is anything she has not found yet. */
  private gift(x: number, y: number, ground: number) {
    const s = this.s, have = new Set([...s.actors.map(a => a.def.id), ...this.basket]), id = ['fairyWings', 'goldCrown', ...wearIds].find(w => w !== 'bloomHat' && !have.has(w));
    if (id) { const a = s.fall(id, x, y, this.rest(id, ground)); a.play('wiggle'); s.play('tada', 1.1); } else for (let i = 0; i < 3; i++) s.fall('starfruit', x + (i - 1) * 70, y - i * 40, ground);
  }

  // ---------- the garden: seed, then rain, then sun
  private rainOn(cloud: Actor): boolean {
    const s = this.s, patch = s.of('patch').find(p => p.mood.stage === 'seeded' && this.seen(p, 60)); if (!patch || cloud.data.busy) return !!cloud.data.busy;
    const from = cloud.home.x; cloud.data.busy = 1; s.play('whoosh'); this.drift.set(cloud, patch.x - s.view.left * (1 - (cloud.home.parallax ?? 1)));
    this.later(1.1, () => cloud.play('cloudRain')); this.later(2, () => { if (patch.mood.stage === 'seeded') this.water(patch); });
    this.later(4.2, () => this.drift.set(cloud, from)); this.later(7, () => { this.drift.delete(cloud); cloud.home.x = from; cloud.data.busy = 0; });
    return true;
  }
  private water(patch: Actor) { patch.setMood({ stage: 'sprout' }); patch.play('patchDrink'); }
  private sunny() {
    const s = this.s; if (this.winter > 0) this.thaw();
    for (const p of s.of('patch')) if (p.mood.stage === 'sprout') { p.setMood({ stage: 'grown' }); const moon = s.isNight; this.later(.5, () => { const g = s.spawn('giant', { id: 'giant', x: p.x, y: p.y - 22 }); g.setMood({ kind: moon ? 'moon' : 'sun' }); g.data.left = 75; g.play('giantGrow'); }); }
  }
  private meadowBloom(x: number) { for (let i = 0; i < 18; i++) this.later(.1 + i * .07, () => { const side = i % 2 ? 1 : -1, px = x + side * (90 + i * 30 + Math.random() * 30), py = 450 + Math.random() * 330; if (waterDepth(px, py) > 1.1 && px > 40 && px < WORLD.w - 40) this.s.sprout(px, py); }); for (const id of ['flutterby', 'flutterby2', 'bee']) this.s.event('fly:' + id, this.one('patch')!); }

  // ---------- the dragon's three wishes
  private snowfall() {
    const s = this.s; if (this.winter <= 0) { const v = s.view, room = (x: number) => Math.min(...s.actors.filter(a => a.y > 640 && !a.def.draggable).map(a => Math.abs(a.x - x))), x = [.2, .3, .4, .5, .6, .7, .8].map(k => v.left + v.width * k).reduce((b, n) => room(n) > room(b) ? n : b); if (!this.one('snowman')) this.later(2.4, () => s.fall('snowman', x, 300, 782).play('arrive')); } this.winter = 75; s.play('wind');
    for (const a of this.friends()) if (this.seen(a)) this.later(1 + Math.random(), () => { if (!a.held) a.play('sneeze'); });
  }
  private thaw() { this.winter = 0; for (const a of this.s.of('snowman')) a.play('melt'); }
  get snowy() { return this.frost > .5; }
  private starShower() { const s = this.s, sun = this.one('sun'); if (!s.isNight && sun) sun.play('nightfall'); this.shower = 11; this.nextStar = 1.4; this.starCount = 0; }
  private giants() { this.s.play('grow', .7); for (const a of this.friends().concat(this.s.of('strawby'))) { this.s.grown(a, 13); if (this.seen(a, -60)) a.play('growBig'); } }

  // ---------- the lantern
  private northernLights() {
    const s = this.s; this.glow = 26; s.play('magic', .8);
    for (const a of this.friends()) if (this.seen(a, -40) && !a.def.shy) this.later(Math.random() * .6, () => a.play('awe'));
    s.of('lilypad').forEach((p, i) => this.later(1 + i * .28, () => p.play('padNote'))); this.later(1.6, () => s.leap(s.view.left + s.view.width / 2, 620));
  }
  private letGo() { const s = this.s; this.glow = 0; for (const a of s.of('lantern')) { const n = a.data.flies ?? 0; a.data.flies = 0; for (const k in a.hold) a.hold[k] = 0; const [x, y] = a.centre; for (let i = 0; i < n; i++) s.fly('firefly', x, y, 12); } }
  /** Morning: fireflies go home. */
  morning() { if (this.glow > 0 || this.s.of('lantern').some(a => a.data.flies)) this.letGo(); this.shower = 0; }

  // ---------- everybody together
  /** Bring friends to where she is looking, hopping in from the nearest edge if they were far away. */
  private gather(list: Actor[], spots: Spot[], then: (a: Actor) => void) {
    const s = this.s, v = s.view;
    list.forEach((a, i) => { const [x, y] = spots[i % spots.length]; if (a.def.shy) a.setMood({ form: 'whole' }); if (!this.seen(a, -60)) { a.x = a.x < v.left ? v.left - 90 - i * 40 : v.left + v.width + 90 + i * 40; a.y = y; } a.stop(); s.walk(a, x, y, () => then(a)); });
  }
  /** Back to its own corner, unless she is holding it. */
  private goHome(a: Actor) {
    const s = this.s, v = s.view, h = a.home; if (a.dead || a.held || a.def.id === 'nib') return;
    if (v.sees(h.x, 60)) { s.walk(a, h.x, h.y); return; }
    s.walk(a, h.x < v.left ? v.left - 120 : v.left + v.width + 120, a.y, () => { if (!v.sees(a.x, -100)) { a.x = h.x; a.y = h.y; } });
  }
  /** All three drums, one after another: it's a party. */
  private party() {
    const s = this.s, list = this.friends().filter(a => a.def.id !== 'chick').slice(0, 6), mid = s.of('drum').reduce((n, d) => n + d.x, 0) / Math.max(1, s.of('drum').length); this.jam = 9.5; this.hits.clear(); s.play('tada', .9);
    this.gather(list, list.map((_, i) => [mid + (i - (list.length - 1) / 2) * 175, 585 + (i % 2) * 58]), a => a.play('dance', 'dance'));
    for (let i = 0; i < 9; i++) this.later(.4 + i, () => { s.of('drum').forEach((d, k) => { if (k === i % 3) d.play('jamDrum'); }); if (i % 2 === 0) s.of('sunflower').forEach(f => { if (this.seen(f)) f.play('singLow'); }); });
    this.later(4, () => { for (const f of s.of('leafPile')) f.play('leafKick'); s.fx('confetti', 30, mid, 240); });
    this.later(9.6, () => { s.fx('confetti', 30, mid, 240); for (const a of list) if (!a.held) { a.play('giggle'); this.later(2 + Math.random() * 2, () => this.goHome(a)); } });
  }
  /** Four friends dressed up: a parade, with everybody in their finery. */
  private parade() {
    const s = this.s, v = s.view, list = this.friends().filter(a => a.worn.length && a.def.id !== 'nib'), nib = this.one('nib'); if (nib && !nib.held && nib.worn.length) list.unshift(nib); if (list.length < 3) return;
    const x = (k: number) => v.left + v.width * k, away = list.filter(a => !this.seen(a)); s.play('tada'); s.fx('confetti', 30, x(.5), 200);
    this.march(list, [[x(.12), 735], [x(.84), 735], [x(.93), 640], [x(.82), 555], [x(.2), 555], [x(.1), 645], [x(.2), 730], [x(.8), 735]], line => { s.fx('confetti', 40, x(.35), 200); s.fx('confetti', 40, x(.7), 200); s.play('tada', 1.1); line.forEach(a => { a.play('dance'); if (away.includes(a)) this.later(4 + Math.random() * 2, () => this.goHome(a)); }); });
  }
  /** Three chicks: the duck comes to fetch them, and they all swim home in a row. */
  private ducklings() {
    const s = this.s, v = s.view, duck = this.one('duck'), chicks = s.of('chick').filter(a => !a.held); if (!duck || duck.held || chicks.length < 3) { this.family = false; return; }
    if (!this.seen(duck, 0)) { duck.x = duck.x < v.left ? v.left - 80 : v.left + v.width + 80; duck.y = 660; } duck.play('quack'); const x = (k: number) => v.left + v.width * k;
    this.march([duck, ...chicks], [[x(.55), 680], [x(.24), 650], [x(.3), 720], [x(.7), 690], [v.left + v.width + 420, 640]], line => line.forEach((a, i) => { if (a === duck) { a.x = a.home.x; a.y = a.home.y; } else { a.home.x = 1760 + i * 52; a.home.y = 600 + (i % 2) * 34; a.x = a.home.x; a.y = a.home.y; } a.lift = 0; }));
  }
  private march(line: Actor[], path: Spot[], done: March['done']) { for (const a of line) { this.s.still(a); a.stop(); if (a.def.shy) a.setMood({ form: 'whole' }); const v = this.s.view; if (!this.seen(a, -60)) a.x = a.x < v.left ? v.left - 80 : v.left + v.width + 80; } this.marches.push({ line, path, trail: [], step: 0, beat: 0, t: 0, done }); }
  private walkOn(m: March, dt: number) {
    const s = this.s; m.t += dt; m.line = m.line.filter(a => !a.dead && !a.held); if (m.line.length < 2) { m.done = () => {}; return true; }
    const [head] = m.line, [gx, gy] = m.path[m.step], d = Math.hypot(gx - head.x, gy - head.y), go = 205 * dt;
    if (d < go * 1.5) { if (++m.step >= m.path.length) return true; } else { head.x += (gx - head.x) / d * go; head.y += (gy - head.y) / d * go; }
    m.trail.unshift([head.x, head.y]); if (m.trail.length > 900) m.trail.pop();
    let back = 0; m.line.forEach((a, i) => {
      if (i) {
        back += a.def.id === 'chick' ? 72 : 128; let far = 0, at = m.trail[m.trail.length - 1]; for (let k = 1; k < m.trail.length; k++) { far += Math.hypot(m.trail[k][0] - m.trail[k - 1][0], m.trail[k][1] - m.trail[k - 1][1]); if (far >= back) { at = m.trail[k]; break; } }
        const dx = at[0] - a.x, dy = at[1] - a.y, q = Math.hypot(dx, dy), most = 420 * dt; if (far >= back || q > back) { const k = Math.min(1, most / (q || 1)); a.x += dx * k; a.y += dy * k; }
      }
      const w = m.t * 7.5 + i * .9; a.lift = Math.abs(Math.sin(w)) * 16; a.lean = Math.sin(w) * 6;
    });
    if ((m.beat -= dt) < 0) { m.beat = .42; const a = m.line[Math.floor(Math.random() * m.line.length)]; if (head.def.id !== 'duck') s.play('drum', Math.floor(m.t / .42) % 4 === 0 ? 1 : 1.5, .55); if (!a.busy && Math.random() < .65) a.play('marchCall'); if (waterDepth(head.x, head.y) < 1) s.ripple(head.x, head.y); }
    return false;
  }
  private riders(boat: Actor) { const x = boat.x + this.boatAt; return this.s.actors.filter(a => a.def.kind === 'creature' && this.s.free(a) && !this.marching(a) && Math.abs(a.x - x) < 100 && Math.abs(a.y - boat.y) < 34); }

  // ---------- every frame
  update(dt: number) {
    const s = this.s, v = s.view, ease = Math.min(1, dt * 1.4); this.t += dt;
    for (const w of [...this.waits]) if ((w.t -= dt) <= 0) { this.waits.splice(this.waits.indexOf(w), 1); w.run(); }
    this.think();
    for (const [c, x] of this.drift) c.home.x += (x - c.home.x) * Math.min(1, dt * 3.4);
    for (const m of [...this.marches]) if (this.walkOn(m, dt)) { this.marches.splice(this.marches.indexOf(m), 1); m.line.forEach(a => { a.lift = 0; }); m.done(m.line); }
    for (const boat of s.of('boat')) { const to = boat.offsetX, list = this.riders(boat); for (const a of list) { a.x += to - this.boatAt; if (boat.reaction === 'boatTrip') a.quiet = 0; } this.boatAt = to; }
    if (this.cave > 0 && (this.cave -= dt) <= 0) for (const a of s.of('waterfall')) { a.hold.part = 0; a.setMood({ drake: 'asleep' }); s.play('splash', .8); }
    for (const g of s.of('giant')) if (g.data.left !== undefined && !g.busy && (g.data.left -= dt) < 0) { g.data.left = 99; g.play('giantBye'); this.later(1.4, () => { for (const p of s.of('patch')) p.setMood({ stage: 'empty' }); }); }

    if (this.winter > 0 && (this.winter -= dt) <= 0) this.thaw();
    this.frost += ((this.winter > 0 ? 1 : 0) - this.frost) * Math.min(1, dt * .9); if (this.winter <= 0 && this.frost < .004) this.frost = 0;
    this.snow.forEach(im => im.setAlpha(this.frost).setVisible(this.frost > 0)); this.chill.setAlpha(this.frost * .5);
    if (this.winter > 0) for (let n = dt * 15; n > 0; n--) if (Math.random() < n) s.fx('flake', 1, v.left + Math.random() * v.width, v.top - 10);

    if (this.shower > 0) {
      this.shower -= dt; this.nextStar -= dt;
      if (this.nextStar <= 0) { this.nextStar = .5 + Math.random() * .35; this.starCount++; this.meteors.push({ im: atlasImage(s, 'x/meteor', [36, 214]).setDepth(6700), x: v.left + v.width * (.12 + Math.random() * .76), y: 470 + Math.random() * 290, t: 0 }); s.play('whoosh', 1.7, .5); }
      if (this.shower <= 0) this.later(.8, () => this.gift(v.left + v.width / 2, 120, 772));
    }
    for (const m of [...this.meteors]) { m.t += dt / .85; const k = 1 - Math.min(1, m.t); m.im.setPosition(m.x + k * 430, m.y - k * 720).setScale(.9 / SHARP).setAlpha(Math.min(1, m.t * 5)); if (m.t >= 1) { m.im.destroy(); this.meteors.splice(this.meteors.indexOf(m), 1); s.fx('star', 9, m.x, m.y); s.play('clink', .8 + Math.random() * .6); s.ripple(m.x, m.y); if (Math.random() < .25) s.fall('starfruit', m.x, m.y - 60, m.y); } }

    if (this.glow > 0) { this.glow -= dt; if (Math.random() < dt * 9) { const x = v.left + Math.random() * v.width, y = 480 + Math.random() * 250; s.fx('spark', 1, x, y); } if (this.glow <= 0) this.letGo(); }
    this.aurora.alpha += ((this.glow > 0 ? .95 : 0) - this.aurora.alpha) * ease; this.aurora.setPosition(v.left + v.width / 2, 200 + Math.sin(this.t * .5) * 12).setScale((v.width / 1000 + .15) / .5, (1 + Math.sin(this.t * .8) * .08) / .5);
    this.jam = Math.max(0, this.jam - dt); this.beams.forEach((b, i) => { b.alpha += ((this.jam > 0 ? .34 : 0) - b.alpha) * ease * 2; b.setPosition(v.left + v.width * (.1 + i * .2), v.top - 20).setRotation(Math.sin(this.t * 1.7 + i * 1.3) * .42).setScale(1 / .5, 1.15 / .5).setVisible(b.alpha > .01); });

    // the meadow is never quite silent: birds by day, crickets by night
    if ((this.birdsIn -= dt) < 0) { this.birdsIn = 5 + Math.random() * 9; if (this.winter <= 0) { if (s.isNight) s.play('cricket', .85 + Math.random() * .3, .5); else s.play(Math.random() < .8 ? 'birdsong' : 'ribbit', .85 + Math.random() * .35, .28); } else s.play('wind', .8 + Math.random() * .4, .4); }
  }
}
