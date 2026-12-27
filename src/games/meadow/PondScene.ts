import Phaser from 'phaser';
import { ZZFX } from 'zzfx';
import { Actor, drawingsOf, type Host } from '../../toybox/actor';
import { Audio } from '../../toybox/audio';
import { Effects } from '../../toybox/effects';
import { Hints } from '../../toybox/hints';
import { ParentMenu } from '../../toybox/parentMenu';
import { atlasImage, buildAtlas, raster, type Drawing } from '../../toybox/svgAtlas';
import { Touch, type Drag, type Toy } from '../../toybox/touch';
import { View } from '../../toybox/view';
import { speak, strike } from '../../toybox/voice';
import type { ActorDef, Placed } from '../../toybox/types';
import { extras, tiles, waterDepth, WORLD } from './art/background';
import { creatures } from './data/creatures';
import { effects, landing, pond } from './data/pond';
import { props } from './data/props';
import { reactions } from './data/reactions';
import { sounds } from './data/sounds';
import { wearables } from './data/wear';
import { wonderPlaces, wonderProps } from './data/wonders';
import { wonderReactions } from './data/wonderReactions';
import { PondWonders } from './PondWonders';

const SHARP = 1.5, GROUND_TOP = 432, GROUND_BOTTOM = 782;
const defs = new Map<string, ActorDef>([...creatures, ...props, ...wearables, ...wonderProps].map(d => [d.id, d]));
const audio = new Audio(sounds, t => Array.isArray(t) ? ZZFX.buildSamples(...t) : 'calls' in t ? speak(t) : strike(t));
const clamp = Phaser.Math.Clamp;
/** Props that sit in the water, with half the width of their waterline. */
const afloat: Record<string, number> = { boat: 78, chest: 96 };
interface Extra { shadow?: Phaser.GameObjects.Image; water?: Phaser.GameObjects.Image; vy: number; falling: boolean; bounces: number; walk?: { x: number; y: number; then?: () => void; t: number }; big: number; path?: { cx: number; cy: number; t: number; leaving?: number }; away: number; toy: Toy; dropY?: number }

export class PondScene extends Phaser.Scene {
  private host: Host = { scene: this, reactions: { ...reactions, ...wonderReactions }, sound: (n, r) => this.play(n, r), fx: (n, c, x, y) => this.fx(n, c, x, y), event: (n, a) => this.event(n, a) }; actors: Actor[] = []; private more = new Map<Actor, Extra>();
  view!: View; touch!: Touch; private effects!: Effects; private hints!: Hints; menu!: ParentMenu; private backdrop!: Toy;
  private rings: { im: Phaser.GameObjects.Image; t: number }[] = []; private night!: Phaser.GameObjects.Rectangle; private nightSky!: Phaser.GameObjects.Rectangle; private stars: Phaser.GameObjects.Image[] = []; private rainbow!: Phaser.GameObjects.Image; private hills: [Phaser.GameObjects.Image, number][] = [];
  isNight = false; private wonders!: PondWonders; private bow = 0; private rains: { x: number; t: number }[] = []; private pokes = 0; private left!: Actor; private time0 = 0; private look = 0; ready = false;
  constructor() { super('pond'); }

  create() {
    this.actors = []; this.more = new Map(); this.rings = []; this.stars = []; this.hills = []; this.isNight = false; this.bow = 0; this.rains = []; this.pokes = 0; this.ready = false; this.wonders = new PondWonders(this);
    void this.build().catch(e => { console.error(e); document.body.dataset.error = String(e); });
  }
  private async build() {
    const list: Drawing[] = [...defs.values()].flatMap(d => drawingsOf(d, SHARP));
    for (const [k, e] of Object.entries(extras)) list.push({ key: 'x/' + k, svg: e.svg, w: e.w, h: e.h, scale: e.scale ?? SHARP, pad: 8 });
    await buildAtlas(this, list); await audio.warm();
    const ts = tiles(), snow: Phaser.GameObjects.Image[] = []; await Promise.all(ts.map(async t => { if (!this.textures.exists(t.key)) this.textures.addCanvas(t.key, await raster({ key: t.key, svg: t.svg, w: t.w, h: t.h, scale: SHARP })); }));

    this.view = new View(this, WORLD.w, WORLD.h, 1000); this.view.centre(1690);
    const sky = this.make.graphics({}, true).setDepth(-100); sky.fillGradientStyle(0x9fdcf2, 0x9fdcf2, 0xe9f8ea, 0xe9f8ea, 1).fillRect(-400, 0, WORLD.w + 800, 420).fillStyle(0x9fdcf2).fillRect(-400, -1600, WORLD.w + 800, 1601);
    for (const t of ts) { const im = this.add.image(t.x, t.y, t.key).setOrigin(0).setScale(1 / SHARP).setDepth(t.layer === 'snow' ? -9 : t.layer === 'ground' ? -10 : -60); if (t.layer === 'snow') snow.push(im); if (t.layer === 'hills') this.hills.push([im, t.x]); }
    for (let i = 0; i < 46; i++) this.stars.push(atlasImage(this, 'x/twinkle', [20, 20]).setPosition(Math.random() * 2400, Math.random() * 300 - 20).setScale((.25 + Math.random() * .5) / SHARP).setDepth(-95).setAlpha(0));
    this.rainbow = atlasImage(this, 'x/rainbow', [550, 520]).setDepth(-80).setAlpha(0); this.rainbow.setScale(1 / .7);
    this.night = this.add.rectangle(-600, -1600, WORLD.w + 1200, 2500, 0x1d2466).setOrigin(0).setDepth(6500).setAlpha(0);
    this.nightSky = this.add.rectangle(-600, -1600, WORLD.w + 1200, 2060, 0x2b3480).setOrigin(0).setDepth(-96).setAlpha(0);
    this.effects = new Effects(this, effects, 6000);
    for (const at of [...pond, ...wonderPlaces]) this.spawn(at.id, { ...at });
    this.wonders.begin(snow);
    this.left = this.spawn('arrow', { id: 'arrow', x: 0, y: 330, depth: 7000, flip: false }); this.spawn('arrow', { id: 'arrow', x: 0, y: 330, depth: 7000, flip: true });

    this.backdrop = { rank: 5, touch: () => .9, press: (x, y) => this.poke(x, y) };
    this.hints = new Hints(6, () => this.actors.filter(a => this.free(a) && !a.busy && ['creature', 'prop', 'hat'].includes(a.def.kind) && this.view.sees(a.root.x, 90) && !a.wornBy).map(a => ({ wiggle: () => a.play('wiggle') })));
    this.touch = new Touch(this, {
      toys: () => { const t = this.actors.filter(a => !a.dead && a.root.visible && a.def.id !== 'fish').map(a => this.more.get(a)!.toy); t.push(this.backdrop); return t; },
      toWorld: p => this.view.toWorld(p), pan: dx => this.view.pan(dx), panEnd: () => this.view.panEnd(),
      any: () => { audio.unlock(); this.hints.touched(); this.fullscreen(); }, corner: on => this.menu.hold(on), inCorner: (x, y) => x < 105 * this.view.zoom && y < 105 * this.view.zoom,
    });
    this.menu = new ParentMenu({ muted: () => audio.muted, mute: m => audio.setMuted(m), restart: () => this.scene.restart(), opened: () => audio.sleep(false) });
    const hush = () => audio.sleep(document.hidden); document.addEventListener('visibilitychange', hush); this.events.once('shutdown', () => document.removeEventListener('visibilitychange', hush));
    document.getElementById('loading')?.classList.add('done'); this.ready = true;
  }
  private fullscreen() {
    if (!matchMedia('(pointer: coarse)').matches || matchMedia('(display-mode: fullscreen)').matches || document.fullscreenElement) return;
    document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => (screen.orientation as unknown as { lock?(o: string): Promise<void> }).lock?.('landscape')).catch(() => {});
  }

  // ---------- making and removing
  spawn(id: string, at: Placed): Actor {
    const def = defs.get(id)!; const a = new Actor(this.host, def, at), alive = def.kind === 'creature' || def.kind === 'food' || def.kind === 'hat';
    const rank = def.wear === 'back' ? .3 : def.id === 'thought' ? -.1 : { bubble: -.5, arrow: -.6, flyer: -.15, food: -.2, hat: -.2, creature: 0, prop: def.id === 'fishShadow' || def.id === 'nest' ? .5 : .3 }[def.kind];
    const toy: Toy = {
      get rank() { return a.wornBy ? { head: .3, face: .1, neck: .16, back: .3 }[def.wear!] : rank; }, touch: (x, y) => a.touch(x, y),
      press: () => { a.nudge('sq', -.1); this.play('touch', a.def.voice ?? 1); const [x, y] = a.centre; if (def.kind !== 'bubble') this.fx('spark', 2, x, y - 20); if (def.kind === 'bubble') this.tap(a); },
      tap: () => { if (def.kind !== 'bubble') this.tap(a); },
    };
    if (def.draggable || def.gives) toy.grab = (x, y) => this.grab(a, x, y);
    const e: Extra = { vy: 0, falling: false, bounces: 0, big: 0, away: 0, toy };
    if (alive || afloat[def.id] || (def.id === 'egg' && waterDepth(at.x, at.y) < .98)) { if (def.shadow) e.shadow = atlasImage(this, 'x/shadow', [100, 30]); e.water = atlasImage(this, 'x/waterline', [120, 34]); }
    if (def.kind === 'flyer') e.path = { cx: at.x, cy: at.y, t: Math.random() * 20 };
    this.actors.push(a); this.more.set(a, e); return a;
  }
  remove(a: Actor) { const e = this.more.get(a); if (!e) return; e.shadow?.destroy(); e.water?.destroy(); for (const w of [...a.worn]) { this.takeOff(w); w.y = clamp(a.y, GROUND_TOP, GROUND_BOTTOM); w.lift = 80; this.more.get(w)!.falling = true; } this.takeOff(a); a.destroy(); this.more.delete(a); this.actors = this.actors.filter(o => o !== a); }
  /** Keep at most `max` of something; the oldest says goodbye. Ones already leaving do not count. */
  private thin(list: Actor[], max: number, how = 'leave') { const here = list.filter(a => !a.held && a.reaction !== how); for (let i = 0; i < here.length - max; i++) here[i].play(how); }
  /** Make room for one more piece of food. Things that keep are counted apart, and the ones she cannot see go first. */
  private tidyFood(id: string) {
    const keeps = !!defs.get(id)?.keeps, v = this.view, out = (a: Actor) => a.x < v.left || a.x > v.left + v.width ? 0 : 1, food = this.actors.filter(a => a.def.kind === 'food' && !!a.def.keeps === keeps);
    this.thin(keeps ? food.sort((a, b) => out(a) - out(b)) : food, keeps ? 12 : 8);
  }
  of(id: string) { return this.actors.filter(a => a.def.id === id); }
  free(a: Actor) { const e = this.more.get(a); return !!e && !a.held && !e.falling && !e.walk && !this.wonders.marching(a); }
  arrow(left: boolean) { return left ? this.left : this.of('arrow').find(a => a !== this.left)!; }
  /** Stop walking or falling where it is. */
  still(a: Actor) { const e = this.more.get(a)!; e.walk = undefined; e.falling = false; a.lift = 0; }
  grown(a: Actor, seconds: number) { this.more.get(a)!.big = seconds; }
  /** Let a flying thing go here. */
  release(a: Actor, x: number, y: number) { const p = this.more.get(a)!.path!; p.cx = x; p.cy = y; a.swing = 0; }
  leap(x: number, y: number) { this.fish(x, y); }

  // ---------- Host
  play(name: string, rate = 1, loud = 1) { audio.play(name, rate, loud); }
  fx(name: string, n: number, x: number, y: number) { this.effects.burst(name, n, x, y); if (name === 'confetti') this.effects.burst('confetti2', n, x, y); }
  event(name: string, from: Actor) {
    const [what, arg] = name.split(':') as [string, string?], [cx, cy] = from.centre;
    if (this.wonders.event(what, from)) return;
    if (what === 'ripple') this.ripple(from.x + from.offsetX, from.y);
    else if (what === 'bubble') this.bubble(cx + (Math.random() - .5) * 40, cy - 10);
    else if (what === 'gone') this.remove(from);
    else if (what === 'push') this.view.glide(this.view.left + (from === this.left ? -1 : 1) * this.view.width * .72);
    else if (what === 'drop') this.fall(arg!, cx + (Math.random() - .5) * 150, cy, from.y + 26 + Math.random() * 14);
    else if (what === 'grow') { this.more.get(from)!.big = 7; }
    else if (what === 'mood') { const [k, v] = arg!.split('='); from.setMood({ [k]: v }); }
    else if (what === 'hatch') { if (this.of('chick').length < 5) this.fall('chick', from.root.x, from.root.y - 60, from.home.y + 60).play('peep'); this.wonders.hatched(); this.time.delayedCall(30000, () => { if (!from.dead) { from.setMood({ shell: 'whole' }); from.play('arrive'); } }); }
    else if (what === 'egg') { const n = this.actors.filter(a => a.def.id === 'egg').length; if (n < 6) this.spawn('egg', { id: 'egg', x: clamp(from.x + 80, 60, WORLD.w - 60), y: from.y + 6, note: 1.4 }).play('arrive'); else this.fx('star', 10, cx, cy); }
    else if (what === 'rain') { this.rains.push({ x: from.root.x, t: 2.2 }); }
    else if (what === 'rainbow') this.bow = 9;
    else if (what === 'fish') { const x = clamp(from.x + (Math.random() - .5) * 260, this.view.left + 200, this.view.left + this.view.width - 200); this.fish(x, from.y); }
    else if (what === 'night') this.setNight(true, from); else if (what === 'day') this.setNight(false, from);
    else if (what === 'fireflies') for (let i = 0; i < 6; i++) this.fly('firefly', cx, cy, 16);
    else if (what === 'fly') this.fly(arg!, cx, cy, arg === 'bird' ? 6 : 14);
  }
  fly(id: string, x: number, y: number, stay: number) { if (this.of(id).length > 9) return; const a = this.spawn(id, { id, x: x + (Math.random() - .5) * 60, y: y - 30 }); const p = this.more.get(a)!.path!; p.cx = x + (Math.random() - .5) * 360; p.cy = 150 + Math.random() * 200; p.leaving = stay; a.play('arrive'); }
  private bubble(x: number, y: number) { this.thin(this.of('bubble'), 15, 'pop'); this.spawn('bubble', { id: 'bubble', x, y, scale: .55 + Math.random() * .75 }).play('arrive'); }
  private fish(x: number, y: number) { const p = waterDepth(x, y); if (p < .8 && this.of('fish').length < 3) this.spawn('fish', { id: 'fish', x, y, flip: Math.random() > .5 }).play('fishJump'); }
  setNight(on: boolean, sun: Actor) {
    this.isNight = on; sun.setMood(on ? { sky: 'night', eyes: 'none', mouth: 'none' } : { sky: 'day', eyes: 'open', mouth: 'smile' });
    if (on) for (let i = 0; i < 9; i++) { const a = this.spawn('firefly', { id: 'firefly', x: this.view.left + Math.random() * this.view.width, y: 300 + Math.random() * 300 }); this.more.get(a)!.path!.leaving = 60; a.play('arrive'); }
    else { this.of('firefly').forEach(a => a.play('leave')); this.wonders.morning(); }
  }
  ripple(x: number, y: number) { if (waterDepth(x, y) > 1.02) return; const im = atlasImage(this, 'x/ring', [100, 40]).setPosition(x, y).setDepth(120); this.rings.push({ im, t: 0 }); if (this.rings.length > 24) this.rings.shift()!.im.destroy(); }
  /** Something small falls from a height to the ground. */
  fall(id: string, x: number, y: number, groundY: number) {
    this.tidyFood(id);
    const a = this.spawn(id, { id, x: clamp(x, 40, WORLD.w - 40), y: clamp(groundY, GROUND_TOP, GROUND_BOTTOM) }); a.lift = Math.max(0, a.y - y); this.more.get(a)!.falling = true; a.update(0); return a;
  }

  // ---------- touching
  private tap(a: Actor) {
    if (a.wornBy) { this.wonders.power(a.wornBy, a); return; }
    if (this.wonders.tapped(a)) return;
    if (a.def.id === 'sun' && this.isNight) { a.play('sunrise'); return; }
    if (a.def.id === 'egg' && a.mood.shell === 'open') { a.play('eggEmpty'); return; }
    if (a.def.kind === 'creature' && this.resting(a)) { a.setMood({ form: 'whole' }); a.play('peepUp'); return; }
    a.react();
  }
  private resting(a: Actor) { return !!a.def.shy && a.mood.form === a.def.shy; }
  /** The world itself answers every touch: water ripples, grass sprouts, sky twinkles. */
  private poke(x: number, y: number) {
    if (y < 392) { this.play('sky'); this.fx('spark', 5, x, y); return; }
    if (this.wonders.snowy) { this.play(waterDepth(x, y) < 1 ? 'clink' : 'crunch', .8); this.fx('flake', 7, x, y); return; }
    if (waterDepth(x, y) < 1) {
      this.play('plop'); this.ripple(x, y); this.fx('drop', 4, x, y); if (++this.pokes % 4 === 0) this.fish(x, y);
      for (const f of this.of('fishShadow')) if (Math.hypot(f.x - x, f.y - y) < 260) f.nudge('x', (f.x > x ? 1 : -1) * 70);
      return;
    }
    this.play('grass'); this.fx('leaf', 2, x, y); this.sprout(x, y + 20);
  }
  /** A small flower pops up. */
  sprout(x: number, y: number) {
    this.thin(this.of('sproutling'), 21); const a = this.spawn('sproutling', { id: 'sproutling', x, y: clamp(y, GROUND_TOP - 20, 796), scale: .7 + Math.random() * .5 });
    a.setMood({ hue: String(Math.floor(Math.random() * 5)) }); a.play('arrive');
  }
  private near(a: Actor, x: number, y: number, r: number, ok: (o: Actor) => boolean) { let best: Actor | undefined, d = r; for (const o of this.actors) if (o !== a && !o.dead && ok(o)) { const [ox, oy] = o.centre, k = Math.hypot(ox - x, oy - y); if (k < d) { d = k; best = o; } } return best; }
  private grab(from: Actor, x: number, y: number): Drag {
    let a = from;
    if (from.def.gives) { from.nudge('sq', -.12); this.play('leaf'); this.tidyFood(from.def.gives); a = this.spawn(from.def.gives, { id: from.def.gives, x, y }); a.play('arrive'); }
    if (a.wornBy) { a.wornBy.nudge('sq', .12); this.takeOff(a); }
    const e = this.more.get(a)!; e.falling = false; e.walk = undefined; a.held = true; a.lean = 0;
    if (this.resting(a)) a.setMood({ form: 'whole' });
    if (a.def.onLift) a.play(a.def.onLift); else if (a === from) this.play('lift', 1.2);
    // hold it by the middle, a little above the finger so she can see it
    const s = () => a.size, by = () => (a.def.base[1] - a.def.hit.y) * s(), up = a.def.kind === 'creature' ? 10 : 34;
    let gx = a.root.x - x, gy = a.root.y - (y + by() - up), px = x, eager: Actor | undefined;
    if (a !== from) gx = gy = 0;
    const settle = () => { if (eager && !eager.busy && !eager.dead) { eager.look.mouth = 'smile'; eager.lean = 0; } eager = undefined; };
    return {
      move: (mx, my, sx) => {
        gx *= .86; gy *= .86; a.lift = 0; a.x = clamp(mx + gx, 20, WORLD.w - 20); a.y = my + by() - up + gy;
        a.swing += (clamp((mx - px) * 1.5, -28, 28) - a.swing) * .25; px = mx; this.look = sx;
        const want = a.def.kind === 'food' ? this.near(a, mx, my, 230, o => o.def.kind === 'creature' && !this.resting(o)) : a.def.kind === 'hat' ? this.near(a, mx, my, 210, o => !!o.def.slots?.[a.def.wear!] && !this.resting(o)) : undefined;
        if (want !== eager) { settle(); eager = want; if (want && !want.busy) this.play('touch', 1.5); }
        if (eager && !eager.busy) { if (a.def.kind === 'food') eager.look.mouth = 'open'; eager.lean = clamp((mx - eager.x) * .06, -10, 10); }
      },
      drop: () => { settle(); a.held = false; this.look = 0; if (!this.wonders.dropped(a)) this.drop(a); },
    };
  }
  private drop(a: Actor) {
    const e = this.more.get(a)!, [x, y] = a.centre;
    if (a.def.kind === 'food') { const who = this.near(a, x, y, 175, o => o.def.kind === 'creature' && !o.held); if (who) return this.eat(who, a); }
    if (a.def.kind === 'hat') { const who = this.near(a, x, y, 185, o => !!o.def.slots?.[a.def.wear!] && !o.held); if (who) return this.wear(who, a); }
    const under = this.near(a, a.x, a.y, 150, o => o.def.id in landing && Math.abs(o.root.x - a.x) < 100 && a.y < o.y + 60 && a.y > o.y - 330);
    const ground = clamp(under ? under.y + 4 : a.y, GROUND_TOP, GROUND_BOTTOM); a.lift = Math.max(0, ground - a.y); a.y = ground; e.dropY = undefined; e.vy = 0; e.bounces = 0; e.falling = true;
  }
  private eat(who: Actor, food: Actor) {
    const effect = food.def.effect ?? 'yum', [mx, my] = who.def.mouth ? who.at(...who.def.mouth) : who.centre;
    if (this.resting(who)) who.setMood({ form: 'whole' });
    this.fx('crumb', 5, mx, my); this.remove(food); who.play(who.def.onEat ?? 'eat', effect);
  }
  takeOff(item: Actor) { const who = item.wornBy; if (who) { who.worn = who.worn.filter(w => w !== item); item.wornBy = undefined; } }
  /** Hats pile up three high; anywhere else, the new thing swaps with the old one. */
  wear(who: Actor, item: Actor, fuss = true) {
    const same = who.worn.filter(w => w.def.wear === item.def.wear), old = same.length >= (item.def.wear === 'head' ? 3 : 1) ? same[0] : undefined;
    if (old) { this.takeOff(old); old.x = clamp(who.x + 90, 40, WORLD.w - 40); old.y = clamp(who.y + 8, GROUND_TOP, GROUND_BOTTOM); old.lift = 120; this.more.get(old)!.falling = true; }
    if (this.resting(who)) who.setMood({ form: 'whole' });
    this.still(item); item.wornBy = who; who.worn.push(item); item.stop(); if (fuss) who.play(who.def.onHat ?? 'proud'); this.wonders.dressed(who, item);
  }
  private land(a: Actor, e: Extra) {
    const on = a.def.kind === 'creature' ? this.near(a, a.x, a.y - 30, 150, o => o.def.id in landing && Math.abs(o.root.x - a.x) < 105 && Math.abs(o.y - a.y) < 70) : undefined, rule = on && landing[on.def.id];
    if (on && rule) { on.play(rule.play); if (rule.bounce && e.bounces < 3) { e.vy = -rule.bounce * (1 - e.bounces * .3); e.bounces++; a.play(e.bounces === 1 ? 'giggle' : 'plop'); return; } }
    e.falling = false; a.lift = 0; e.vy = 0; this.wonders.landed(a, on);
    if (a.def.kind === 'creature') {
      const pal = this.near(a, a.centre[0], a.centre[1], 215, o => o.def.kind === 'creature' && this.free(o));
      const wet = waterDepth(a.x, a.y) < 1;
      if (pal) { if (this.resting(pal)) pal.setMood({ form: 'whole' }); a.play(a.def.onMeet!); pal.play(pal.def.onMeet!); if (wet) { this.play('splash'); this.ripple(a.x, a.y); } }
      else if (wet && (!on || on.def.id === 'waterfall')) a.play(a.def.onSplash!); else if (!a.busy) a.play('plop');
    } else { this.play(waterDepth(a.x, a.y) < 1 ? 'plop' : 'land'); this.ripple(a.x, a.y); a.nudge('sq', -.2); }
  }
  /** Hop somewhere by itself. */
  walk(a: Actor, x: number, y: number, then?: () => void) { this.more.get(a)!.walk = { x: clamp(x, 50, WORLD.w - 50), y: clamp(y, GROUND_TOP, GROUND_BOTTOM), then, t: 0 }; }

  // ---------- every frame
  update(_t: number, ms: number) {
    if (!this.ready) return;
    const dt = Math.min(.05, ms / 1000), v = this.view; this.time0 += dt;
    this.touch.update(dt); this.menu.update(dt); this.hints.update(dt, this.touch.count > 0);
    if (this.look) { const w = this.scale.width, edge = 120 * v.zoom, k = this.look < edge ? this.look / edge - 1 : this.look > w - edge ? 1 - (w - this.look) / edge : 0; if (k) v.pan(-k * 760 * dt * v.zoom); v.speed = 0; v.held = false; }
    v.update(dt);
    for (const [im, x] of this.hills) im.x = x + v.left * .45;
    for (const a of [...this.actors]) if (!a.dead) this.step(a, this.more.get(a)!, dt);
    this.wonders.update(dt);
    for (const who of this.actors) {
      let stack = 0; const wide = Math.abs(who.root.scaleX) / who.def.scale, tall = who.root.scaleY / who.def.scale;
      who.worn.forEach((a, i) => {
        const slot = a.def.wear!, h = who.def.slots![slot]!, k = h.scale ?? 1, p = who.anchor(h.joint, h.x, h.y - (slot === 'head' ? stack * k / who.def.scale : 0)); if (slot === 'head') stack += a.def.tall ?? 50;
        a.x = p.x; a.y = p.y; a.root.setPosition(p.x, p.y).setDepth(who.root.depth + (slot === 'back' ? -.2 : { neck: .1, face: .2, head: .3 }[slot] + i * .01)).setScale(wide * k, tall * k).setAlpha(who.root.alpha).setVisible(who.look.form !== 'bottoms'); a.root.rotation = p.r;
      });
    }
    this.scenery(dt);
  }
  private step(a: Actor, e: Extra, dt: number) {
    const v = this.view, d = a.def, p = a.home.parallax;
    if (p !== undefined) a.x = a.home.x + v.left * (1 - p);
    if (d.kind === 'arrow') { const L = a === this.left, on = L ? v.left > 40 : v.left < v.max - 40; a.x = L ? v.left + 82 : v.left + v.width - 82; a.root.setVisible(on); if (!on) { a.update(dt); return; } }
    if (e.path && !a.held) this.wander(a, e, dt);
    if (d.kind === 'bubble') { a.y -= dt * (34 + 26 / (a.home.scale ?? 1)); a.x += Math.sin(a.age * 1.3) * dt * 14; if (a.reaction !== 'pop' && (a.y < v.top - 20 || a.age > 14)) a.play('pop'); }
    if (d.id === 'fishShadow') { a.x = a.home.x + Math.sin(a.age * .22 + a.home.x) * 190; a.home.flip = Math.cos(a.age * .22 + a.home.x) > 0; }
    const roams = d.kind === 'creature' || d.kind === 'food' || d.kind === 'hat';
    if (roams) {
      a.persp = d.kind === 'creature' ? .86 + .22 * clamp((a.y - GROUND_TOP) / 350, 0, 1) : 1;
      if (e.falling) { e.vy += 2300 * dt; a.lift -= e.vy * dt; if (a.lift <= 0) { a.lift = 0; this.land(a, e); } }
      if (e.walk && !a.held) this.stride(a, e, dt);
      if (!a.held) { a.swing *= Math.exp(-dt * 8); if (!this.look) a.lean *= Math.exp(-dt * 8); }
      e.big = Math.max(0, e.big - dt); a.grow += ((e.big > 0 ? 1.45 : 1) - a.grow) * Math.min(1, dt * 5);
      const pad = this.actors.some(o => a !== o && (((o.def.id === 'bigPad' || o.def.id === 'boat') && Math.abs(o.x + o.offsetX - a.x) < 100 && Math.abs(o.y - a.y) < 34) || (o.def.id === 'lilypad' && Math.abs(o.x - a.x) < 62 && Math.abs(o.y - a.y) < 24))); const was = a.wet; a.wet = !a.held && !pad && a.air < 30 && waterDepth(a.x, a.y + 16) < .97; if (a.wet && !was && e.walk) { this.ripple(a.x, a.y); }
      if (d.shy && a.wet && this.free(a) && !a.busy && a.quiet > 5 && !this.resting(a) && !a.worn.length) { a.setMood({ form: d.shy }); this.ripple(a.x, a.y); a.play('plop'); }
      if (this.resting(a) && !a.wet) a.setMood({ form: 'whole' });
    }
    if (d.kind === 'food' && !d.keeps && !a.held && !e.falling) { if (a.age > 28 && a.reaction !== 'leave') a.play('leave'); else if (a.age > 2.4 && !e.dropY) { e.dropY = 1; this.invite(a); } }
    if (d.id === 'nib' && !a.held && !e.walk && !this.wonders.marching(a)) this.follow(a, e, dt);
    a.root.setDepth(d.kind === 'arrow' ? 7000 : a.held ? d.id === 'firefly' ? 6650 : 5000 : a.home.depth !== undefined && a.x === a.home.x ? a.home.depth : p !== undefined ? a.home.depth ?? -50 : d.kind === 'flyer' ? d.id === 'firefly' ? 6600 : 4000 : d.kind === 'bubble' ? 4500 : d.flat ? 130 + a.y * .01 : a.y);
    a.update(dt);
    if (e.shadow) { const on = !a.wet && !a.held && !a.wornBy && a.home.depth === undefined, k = clamp(1 - a.air / 320, .35, 1); e.shadow.setVisible(on).setPosition(a.x + a.offsetX, a.y + 2).setDepth(140).setScale((d.shadow ?? 30) / 96 * a.persp * a.grow * k / SHARP, (d.shadow ?? 30) / 96 * k / SHARP).setAlpha(k); }
    if (e.water) { const wet = !!afloat[d.id] || d.id === 'egg' || (a.wet && !a.wornBy && d.wear !== 'back'), w = (afloat[d.id] ?? (d.shadow ?? 30) * 1.18) * a.persp * a.grow, k = clamp(1 - a.air / 60, 0, 1); e.water.setVisible(wet && k > .05).setPosition(a.x + a.offsetX, a.y - 5 + Math.sin(this.time0 * 2 + a.x) * 1.5).setDepth(a.y + .5).setScale(w / 108 / SHARP * (1 + Math.sin(this.time0 * 1.7 + a.y) * .03), w / 108 / SHARP).setAlpha(k); }
  }
  private stride(a: Actor, e: Extra, dt: number) {
    const w = e.walk!, dx = w.x - a.x, dy = w.y - a.y, far = Math.hypot(dx, dy), step = 270 * dt; w.t += dt;
    if (far <= step) { a.x = w.x; a.y = w.y; a.lift = 0; e.walk = undefined; a.nudge('sq', -.12); w.then?.(); return; }
    a.x += dx / far * step; a.y += dy / far * step; const h = Math.abs(Math.sin(w.t * 8.5)); a.lift = h * 26; a.lean = Math.sin(w.t * 8.5) * 5;
    if (h < .13 && w.t > .1 && !e.bounces) { e.bounces = 1; this.play(waterDepth(a.x, a.y) < 1 ? 'plop' : 'grass', 1.1); this.ripple(a.x, a.y); } else if (h > .5) e.bounces = 0;
  }
  /** Nib explores with her: scroll away, and a moment later Nib comes hopping after. */
  private follow(a: Actor, e: Extra, dt: number) {
    const v = this.view, m = -40; if (v.sees(a.x, m) || Math.abs(v.speed) > 30 || this.touch.count) { e.away = 0; return; }
    e.away += dt; if (e.away < 2.2) return; e.away = 0;
    const fromLeft = a.x < v.left; a.x = fromLeft ? Math.max(a.x, v.left - 160) : Math.min(a.x, v.left + v.width + 160);
    let x = 0, y = 0; for (let i = 0; i < 12; i++) { x = v.left + v.width * (fromLeft ? .2 + Math.random() * .3 : .5 + Math.random() * .3); y = 600 + Math.random() * 130; if (!this.actors.some(o => o !== a && o.def.kind === 'creature' && Math.hypot(o.x - x, o.y - y) < 190)) break; }
    this.walk(a, x, y, () => a.play('hop'));
  }
  /** Food left lying around gets noticed. */
  private invite(food: Actor) {
    const who = this.near(food, food.x, food.y, 420, o => o.def.kind === 'creature' && !!o.def.draggable && this.free(o) && !o.busy && !this.resting(o)); if (!who) return;
    this.walk(who, food.x + (who.x > food.x ? 50 : -50), food.y - 4, () => { if (!food.dead && !food.held) this.eat(who, food); });
  }
  private wander(a: Actor, e: Extra, dt: number) {
    const p = e.path!; p.t += dt * (a.def.id === 'bird' ? 1.8 : a.def.id === 'firefly' ? .6 : 1);
    if (p.leaving !== undefined && (p.leaving -= dt) < 0) p.cy -= dt * 180;
    if (!a.busy && Math.random() < dt * .12) { p.cx = clamp(p.cx + (Math.random() - .5) * 420, 80, WORLD.w - 80); if (p.leaving === undefined || p.leaving > 0) p.cy = 170 + Math.random() * 300; }
    const tx = p.cx + Math.sin(p.t * .9) * 90, ty = p.cy + Math.sin(p.t * 1.7) * 42, k = 1 - Math.exp(-dt * 1.6), ox = a.x; a.x += (tx - a.x) * k; a.y += (ty - a.y) * k;
    if (Math.abs(a.x - ox) > dt * 14) a.home.flip = a.x > ox; if (a.y < this.view.top - 120) this.remove(a);
  }
  private scenery(dt: number) {
    for (const r of [...this.rings]) { r.t += dt; const k = r.t / 1.1; r.im.setScale((.25 + k * .85) / SHARP).setAlpha(Math.max(0, .9 - k)); if (k >= 1) { r.im.destroy(); this.rings.splice(this.rings.indexOf(r), 1); } }
    for (const r of [...this.rains]) { r.t -= dt; if (Math.random() < dt * 22) { const x = r.x + (Math.random() - .5) * 150; this.effects.burst('drop', 1, x, 240); } if (Math.random() < dt * 7) this.ripple(r.x + (Math.random() - .5) * 260, 520 + Math.random() * 120); if (r.t < 0) this.rains.splice(this.rains.indexOf(r), 1); }
    const n = this.isNight ? 1 : 0, ease = Math.min(1, dt * 2.2); this.night.alpha += (n * .34 - this.night.alpha) * ease; this.nightSky.alpha = this.night.alpha * 2.3;
    this.stars.forEach((s, i) => { s.alpha = this.night.alpha * 2.9 * (.65 + .35 * Math.sin(this.time0 * 2 + i * 1.7)); s.x += ((this.view.left * .85 + (i * 137) % 1900) - s.x); });
    this.bow = Math.max(0, this.bow - dt); this.rainbow.alpha += ((this.bow > 0 ? .85 : 0) - this.rainbow.alpha) * ease; this.rainbow.setPosition(this.view.left + this.view.width / 2, 440);
  }
}
if (import.meta.env.DEV) Object.assign(window, { meadowAudio: audio });
