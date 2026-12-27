import type Phaser from 'phaser';

/** Something a finger can land on. */
export interface Toy {
  /** 0 centre .. 1 edge, Infinity when missed. */
  touch(x: number, y: number): number;
  /** Lower wins when toys overlap. */
  rank: number;
  press?(x: number, y: number): void;
  tap?(x: number, y: number): void;
  /** Return a drag to carry something. Return nothing and the finger scrolls the view instead. */
  grab?(x: number, y: number): Drag | undefined;
}
export interface Drag { move(x: number, y: number, screenX: number): void; drop(x: number, y: number): void }
interface Finger { toy: Toy; x0: number; y0: number; sx: number; since: number; drag?: Drag; panning?: boolean; moved?: boolean }
export interface TouchHost { toys(): Toy[]; toWorld(p: Phaser.Input.Pointer): { x: number; y: number }; pan(dx: number): void; panEnd(): void; any(x: number, y: number): void; corner(on: boolean): void; inCorner(sx: number, sy: number): boolean }

const SLOP = 24, HOLD = 0.32;

/** Every finger is tracked by itself, and one that vanishes is always cleaned up, so nothing can get stuck. */
export class Touch {
  private fingers = new Map<number, Finger>(); private cornerId = -1;
  constructor(private scene: Phaser.Scene, private host: TouchHost) {
    const i = scene.input; i.on('pointerdown', this.down).on('pointermove', this.move).on('pointerup', this.up).on('pointerupoutside', this.up);
    const lost = () => this.releaseAll();
    addEventListener('blur', lost); addEventListener('touchcancel', lost); document.addEventListener('visibilitychange', lost);
    scene.events.once('shutdown', () => { removeEventListener('blur', lost); removeEventListener('touchcancel', lost); document.removeEventListener('visibilitychange', lost); });
  }
  get count() { return this.fingers.size; }
  private down = (p: Phaser.Input.Pointer) => {
    if (this.fingers.has(p.id)) this.end(p.id, p);
    const { x, y } = this.host.toWorld(p); this.host.any(x, y);
    if (this.host.inCorner(p.x, p.y)) { this.cornerId = p.id; this.host.corner(true); }
    let best: Toy | undefined, score = Infinity;
    for (const t of this.host.toys()) { const d = t.touch(x, y); if (d + t.rank < score) { score = d + t.rank; best = t; } }
    if (!best) return;
    this.fingers.set(p.id, { toy: best, x0: x, y0: y, sx: p.x, since: 0 }); best.press?.(x, y);
  };
  private move = (p: Phaser.Input.Pointer) => {
    const f = this.fingers.get(p.id); if (!f || !p.isDown) return;
    if (p.id === this.cornerId && !this.host.inCorner(p.x, p.y)) this.leaveCorner();
    const { x, y } = this.host.toWorld(p);
    if (!f.drag && !f.panning && Math.hypot(x - f.x0, y - f.y0) > SLOP) this.lift(f, x, y, p);
    if (f.drag) f.drag.move(x, y, p.x);
    else if (f.panning) { if ([...this.fingers.values()].find(o => o.panning) === f) this.host.pan(p.x - f.sx); f.sx = p.x; }
  };
  private lift(f: Finger, x: number, y: number, p: Phaser.Input.Pointer) {
    f.moved = true; f.drag = f.toy.grab?.(x, y); if (!f.drag) { f.panning = true; f.sx = p.x; }
  }
  private up = (p: Phaser.Input.Pointer) => this.end(p.id, p);
  private leaveCorner() { this.cornerId = -1; this.host.corner(false); }
  private end(id: number, p: Phaser.Input.Pointer) {
    if (id === this.cornerId) this.leaveCorner();
    const f = this.fingers.get(id); if (!f) return; this.fingers.delete(id);
    const { x, y } = this.host.toWorld(p);
    if (f.drag) f.drag.drop(x, y); else if (f.panning) this.host.panEnd(); else f.toy.tap?.(x, y);
  }
  private releaseAll() { for (const id of [...this.fingers.keys()]) { const p = this.scene.input.manager.pointers.find(q => q.id === id); if (p) this.end(id, p); } this.fingers.clear(); if (this.cornerId >= 0) this.leaveCorner(); }
  update(dt: number) {
    for (const [id, f] of [...this.fingers]) {
      const p = this.scene.input.manager.pointers.find(q => q.id === id);
      if (!p || !p.isDown) { if (p) this.end(id, p); else this.fingers.delete(id); continue; }
      f.since += dt; const { x, y } = this.host.toWorld(p);
      if (!f.drag && !f.panning && f.since > HOLD && f.toy.grab) { f.drag = f.toy.grab(x, y); if (!f.drag) f.since = -1e9; }   // resting a finger picks things up
      f.drag?.move(x, y, p.x);
    }
  }
}
