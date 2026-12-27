import Phaser from 'phaser';
import { atlasImage, frames, type Drawing } from './svgAtlas';
import type { ActorDef, Drive, PartDef, Placed, ReactionDef } from './types';

/** What an actor needs from the scene it lives in. */
export interface Host {
  scene: Phaser.Scene;
  reactions: Record<string, ReactionDef>;
  sound(name: string, rate?: number): void;
  fx(name: string, count: number, x: number, y: number): void;
  event(name: string, from: Actor): void;
}
interface Node { def: PartDef; obj: Phaser.GameObjects.Image | Phaser.GameObjects.Container; x: number; y: number; k: number }

const D = Math.PI / 180, TAU = Math.PI * 2;
const smooth = (k: number) => k * k * (3 - 2 * k);
const sum = (d: Drive | undefined, c: Drive) => { let v = 0; if (d) for (const n in d) v += d[n] * (c[n] ?? 0); return v; };

export const partKey = (def: ActorDef, p: PartDef) => `${def.id}/${p.name}`;
export function drawingsOf(def: ActorDef, sharpness: number): Drawing[] {
  const out: Drawing[] = [];
  const walk = (ps: PartDef[]) => ps.forEach(p => { if (p.svg) out.push({ key: partKey(def, p), svg: p.svg, w: def.view[0], h: def.view[1], scale: def.scale * sharpness, pad: 60 }); if (p.group) walk(p.group); });
  walk(def.parts); return out;
}

/** Anything alive: a creature, a rock, a hat. Built from parts, moved by channels, brought to life by reactions that are pure data. */
export class Actor {
  x: number; y: number; home: Placed;
  /** Lift above the ground, and extra size, set by the scene. */
  lift = 0; grow = 1; persp = 1; wet = false; held = false; swing = 0; hopping = 0; press = 0;
  lean = 0; look: Record<string, string>;
  /** Lasting looks that survive a reaction. */
  mood: Record<string, string> = {};
  root: Phaser.GameObjects.Container;
  worn: Actor[] = []; wornBy?: Actor; age = 0; quiet = 0; taps = 0; dead = false; data: Record<string, number> = {};
  private nodes: Node[] = []; private joints = new Map<string, Node>();
  private c: Drive = {}; private bag: string[] = []; private last = ''; private seq = 0; private blinkAt = 1 + Math.random() * 4;
  private now?: { def: ReactionDef; t: number; cue: number; name: string; next?: string };
  /** Channels held steady until told otherwise (an open cave, a lit lantern). */
  hold: Drive = {}; private holding: Drive = {};
  private extra: Drive = {}; private seed = Math.random() * 10;

  constructor(public host: Host, public def: ActorDef, at: Placed) {
    this.x = at.x; this.y = at.y; this.home = at; this.look = { ...def.look };
    this.root = host.scene.add.container(at.x, at.y);
    this.build(def.parts, this.root, def.base);
    this.update(0);
  }
  private build(parts: PartDef[], into: Phaser.GameObjects.Container, from: [number, number]) {
    for (const p of parts) {
      const x = p.pivot[0] - from[0], y = p.pivot[1] - from[1]; let node: Node;
      if (p.group) { const g = this.host.scene.add.container(x, y); node = { def: p, obj: g, x, y, k: 1 }; this.build(p.group, g, p.pivot); }
      else { const key = partKey(this.def, p); node = { def: p, obj: atlasImage(this.host.scene, key, p.pivot), x, y, k: 1 / frames.get(key)!.scale }; }
      into.add(node.obj); this.nodes.push(node); this.joints.set(p.name, node);
    }
  }

  get busy() { return !!this.now; }
  get reaction() { return this.now?.name ?? ''; }
  get radius() { return Math.max(75, this.def.hit.r * this.grow * (this.home.scale ?? 1)); }
  get size() { return this.def.scale * this.persp * this.grow * (this.home.scale ?? 1); }
  /** A drawing-space point in the world, ignoring part movement. */
  at(px: number, py: number): [number, number] {
    const s = this.size, x = (px - this.def.base[0]) * s * (this.home.flip ? -1 : 1), y = (py - this.def.base[1]) * s, c = Math.cos(this.root.rotation), n = Math.sin(this.root.rotation);
    return [this.root.x + x * c - y * n, this.root.y + x * n + y * c];
  }
  get centre() { return this.at(this.def.hit.x, this.def.hit.y); }
  /** 0 at the middle of the touch circle, 1 at its edge, Infinity outside. */
  touch(x: number, y: number) { const [cx, cy] = this.centre, d = Math.hypot(x - cx, y - cy) / this.radius; return d <= 1 ? d : Infinity; }

  react() {
    this.taps++; this.quiet = 0;
    const s = this.def.secret; if (s && this.taps % s.every === 0) return this.play(s.play);
    const all = this.def.reactions; if (!all.length) return;
    if (this.def.order === 'seq') return this.play(all[this.seq++ % all.length]);
    if (!this.bag.length) { this.bag = Phaser.Utils.Array.Shuffle([...all]); if (this.bag[0] === this.last && this.bag.length > 1) this.bag.push(this.bag.shift()!); }
    this.play(this.last = this.bag.shift()!);
  }
  play(name: string, next?: string) {
    const def = this.host.reactions[name]; if (!def) { console.error('Unknown reaction: ' + name); return; }
    this.now = { def, t: 0, cue: 0, name, next }; this.quiet = 0; this.look = { ...this.def.look, ...this.mood };
  }
  stop() { this.now = undefined; this.look = { ...this.def.look, ...this.mood }; }
  setMood(m: Record<string, string>) { Object.assign(this.mood, m); this.look = { ...this.look, ...m }; }
  /** A one-off nudge on a channel that settles by itself. */
  nudge(ch: string, v: number) { this.extra[ch] = (this.extra[ch] ?? 0) + v; }

  update(dt: number) {
    this.age += dt; this.quiet += dt;
    const c: Drive = {}, t = this.age, idle = this.def.idle;
    if (idle) for (const n in idle) { const [a, hz, ph = 0] = idle[n]; c[n] = a * Math.sin(t * hz * TAU + ph + this.seed); }
    for (const n in this.hold) { this.holding[n] = (this.holding[n] ?? 0) + (this.hold[n] - (this.holding[n] ?? 0)) * Math.min(1, dt * 4); c[n] = (c[n] ?? 0) + this.holding[n]; }
    const r = this.now;
    if (r) {
      r.t += dt; const { move, shake, look, cues } = r.def;
      if (move) for (const n in move) {
        const k = move[n]; let v = k[k.length - 1][1];
        for (let i = 0; i < k.length; i++) if (r.t < k[i][0]) { const [t0, v0] = i ? k[i - 1] : [0, 0]; v = v0 + (k[i][1] - v0) * smooth(Math.max(0, (r.t - t0) / (k[i][0] - t0 || 1))); break; }
        c[n] = (c[n] ?? 0) + v;
      }
      if (shake) for (const n in shake) {
        const [a, hz, t0 = 0, t1 = r.def.time] = shake[n];
        if (r.t > t0 && r.t < t1) c[n] = (c[n] ?? 0) + a * Math.sin((r.t - t0) * hz * TAU) * Math.min(1, (r.t - t0) * 8, (t1 - r.t) * 8);
      }
      if (look) for (const [at, l] of look) if (r.t >= at) Object.assign(this.look, l);
      while (cues && r.cue < cues.length && r.t >= cues[r.cue][0]) {
        const q = cues[r.cue++];
        if (q[1] === 'sound') this.host.sound(this.def.voices?.[q[2]] ?? q[2], (q[3] ?? 1) * (this.def.voices?.[q[2]] ? 1 : this.def.voice ?? 1) * (this.home.note ?? 1) / Math.sqrt(this.grow));
        else if (q[1] === 'fx') { const [x, y] = this.at(this.def.hit.x + (q[4] ?? 0), this.def.hit.y + (q[5] ?? 0)); this.host.fx(q[2], q[3], x, y); }
        else this.host.event(q[2], this);
      }
      if (this.now === r && r.t >= r.def.time) {
        this.now = undefined; this.c.rot = (this.c.rot ?? 0) % 360; if (Math.abs(this.c.rot) > 180) this.c.rot -= 360 * Math.sign(this.c.rot);
        this.look = { ...this.def.look, ...this.mood }; if (r.next) this.play(r.next);
      }
    }
    for (const n in this.extra) { c[n] = (c[n] ?? 0) + this.extra[n]; this.extra[n] *= Math.exp(-dt * 7); if (Math.abs(this.extra[n]) < 0.001) delete this.extra[n]; }
    // ease towards the new pose, so one reaction flows into the next
    const e = dt ? 1 - Math.exp(-dt * 32) : 1; for (const n in this.c) if (!(n in c)) c[n] = 0;
    for (const n in c) this.c[n] = (this.c[n] ?? 0) + (c[n] - (this.c[n] ?? 0)) * e;
    const v = this.c;

    this.blinkAt -= dt; if (this.blinkAt < -0.16) this.blinkAt = 1.5 + Math.random() * 4;
    const lid = this.blinkAt < 0 ? Math.max(0.08, Math.abs(this.blinkAt + 0.08) / 0.08) : 1;
    for (const n of this.nodes) {
      const p = n.def, o = n.obj;
      const show = (!p.when || p.when[1].split('|').includes(this.look[p.when[0]] ?? '')) && !(p.dry && this.wet && !this.held);
      o.setVisible(show); if (!show) continue;
      o.setPosition(n.x + sum(p.x, v), n.y + sum(p.y, v)); o.rotation = sum(p.r, v) * D;
      o.setScale(n.k * Math.max(0, (p.rest?.sx ?? 1) + sum(p.sx, v)), n.k * Math.max(0, (p.rest?.sy ?? 1) + sum(p.sy, v)) * (p.blink ? lid : 1));
      if (p.a || p.rest?.a !== undefined) o.setAlpha(Phaser.Math.Clamp((p.rest?.a ?? 1) + sum(p.a, v), 0, 1));
    }
    this.press += ((this.held ? 0.03 : 0) - this.press) * Math.min(1, dt * 10);
    const sq = Phaser.Math.Clamp((v.sq ?? 0) - this.press, -0.97, 0.6), s = this.size, big = 1 + (v.big ?? 0), f = this.home.flip ? -1 : 1;
    this.root.setPosition(this.x + (v.x ?? 0) * f, this.y - this.lift + (v.y ?? 0));
    const turn = this.root.rotation = ((v.rot ?? 0) * f + this.swing + this.lean) * D;
    // small leans tip from the feet; a somersault turns around the middle
    const k = Math.min(1, Math.abs(Phaser.Math.Angle.Wrap(turn)) * 1.1), h = (this.def.hit.y - this.def.base[1]) * s;
    if (k > 0.35 && !this.wornBy) { const m = Math.min(1, (k - 0.35) * 2.5); this.root.x += h * Math.sin(turn) * m; this.root.y += h * (1 - Math.cos(turn)) * m; }
    this.root.setScale(s * big * (1 - sq * 0.9) * f, s * big * (1 + sq)).setAlpha(Phaser.Math.Clamp(1 + (v.fade ?? 0), 0, 1));
  }
  /** Where a joint is right now, for things that ride along (a hat on a nodding head). */
  anchor(joint: string, x: number, y: number) {
    const j = this.joints.get(joint)!, m = (j.obj as Phaser.GameObjects.Container).getWorldTransformMatrix(), k = 1 / j.k;
    const p = m.transformPoint((x - j.def.pivot[0]) * k, (y - j.def.pivot[1]) * k); return { x: p.x, y: p.y, r: m.rotationNormalized ?? m.rotation };
  }
  /** Height the current reaction is adding, for shadows. */
  get air() { return this.lift - (this.c.y ?? 0); }
  get offsetX() { return (this.c.x ?? 0) * (this.home.flip ? -1 : 1); }
  destroy() { this.dead = true; this.root.destroy(); }
}
