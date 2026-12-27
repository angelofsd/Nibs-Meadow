import Phaser from 'phaser';
import { frames } from './svgAtlas';

export interface EffectDef { key: string; size: number; speed: [number, number]; angle?: [number, number]; gravity?: number; life: [number, number]; spin?: number; grow?: boolean }

/** Short bursts of little things: drops, hearts, stars. */
export class Effects {
  private emitters = new Map<string, Phaser.GameObjects.Particles.ParticleEmitter>();
  constructor(scene: Phaser.Scene, defs: Record<string, EffectDef>, depth: number) {
    for (const [name, d] of Object.entries(defs)) {
      const f = frames.get(d.key)!, s = d.size / Math.max(f.w, f.h) / f.scale;
      this.emitters.set(name, scene.add.particles(0, 0, f.tex, {
        frame: f.frame, emitting: false, speed: { min: d.speed[0], max: d.speed[1] }, angle: { min: d.angle?.[0] ?? 0, max: d.angle?.[1] ?? 360 },
        gravityY: d.gravity ?? 0, lifespan: { min: d.life[0], max: d.life[1] }, rotate: d.spin ? { min: -d.spin, max: d.spin } : 0,
        scale: d.grow ? { start: s * 0.3, end: s * 1.1 } : { start: s, end: s * 0.15 }, alpha: { start: 1, end: 0, ease: 'Cubic.easeIn' }, maxAliveParticles: 90,
      }).setDepth(depth));
    }
  }
  burst(name: string, n: number, x: number, y: number) {
    const e = this.emitters.get(name); if (!e) { console.error('Unknown effect: ' + name); return; }
    e.explode(n, x, y);
  }
}
