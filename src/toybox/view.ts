import type Phaser from 'phaser';

/** A world wider than the screen. Keeps the ground at the bottom on any tablet shape and scrolls with a little glide. */
export class View {
  left = 0; width = 1280; zoom = 1; top = 0; speed = 0; private target?: number; private lastPan = 0; private seen = '';
  constructor(private scene: Phaser.Scene, public worldWidth: number, public worldHeight: number, private minWidth: number) {
    this.fit(); const f = () => this.fit(); addEventListener('resize', f); scene.events.once('shutdown', () => removeEventListener('resize', f));
  }
  /** Draw at the tablet's real pixels, but never more than needed for a steady frame rate. */
  fit() {
    this.seen = `${innerWidth}x${innerHeight}x${devicePixelRatio}`;
    const mid = this.left + this.width / 2, dpr = Math.min(devicePixelRatio || 1, 2, Math.max(1, 1250 / innerHeight));
    this.scene.scale.setZoom(1 / dpr); this.scene.scale.resize(Math.round(innerWidth * dpr), Math.round(innerHeight * dpr));
    const { width: w, height: h } = this.scene.scale; this.zoom = Math.min(h / this.worldHeight, w / this.minWidth);
    this.width = w / this.zoom; this.top = this.worldHeight - h / this.zoom;
    const cam = this.scene.cameras.main; cam.setSize(w, h).setZoom(this.zoom).setOrigin(0, 0); this.centre(mid);
  }
  get max() { return Math.max(0, this.worldWidth - this.width); }
  centre(x: number) { this.left = Math.max(0, Math.min(this.max, x - this.width / 2)); this.target = undefined; this.speed = 0; }
  glide(x: number) { this.target = Math.max(0, Math.min(this.max, x)); }
  pan(dxScreen: number) { const d = -dxScreen / this.zoom, t = performance.now(); this.target = undefined; this.left += d; this.speed = Math.max(-1500, Math.min(1500, this.speed * 0.6 + (d / Math.max(8, t - this.lastPan) * 1000) * 0.4)); this.lastPan = t; this.held = true; }
  held = false;
  panEnd() { this.held = false; if (performance.now() - this.lastPan > 90) this.speed = 0; }
  toWorld(p: { x: number; y: number }) { return { x: this.left + p.x / this.zoom, y: this.top + p.y / this.zoom }; }
  sees(x: number, margin = 0) { return x > this.left + margin && x < this.left + this.width - margin; }
  update(dt: number) {
    if (this.seen !== `${innerWidth}x${innerHeight}x${devicePixelRatio}`) this.fit();   // tablets can settle on a new size late, after turning or going full screen
    if (this.target !== undefined) { this.left += (this.target - this.left) * (1 - Math.exp(-dt * 4.5)); if (Math.abs(this.target - this.left) < 1) this.target = undefined; }
    else if (!this.held) { this.left += this.speed * dt; this.speed *= Math.exp(-dt * 3.2); }
    // soft edges: stretch a little, then spring back
    if (this.left < 0) { this.left *= Math.exp(-dt * 12); this.speed *= 0.8; } else if (this.left > this.max) { this.left = this.max + (this.left - this.max) * Math.exp(-dt * 12); this.speed *= 0.8; }
    this.scene.cameras.main.setScroll(this.left, this.top);
  }
}
