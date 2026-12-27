import { lift, loadRecording } from './recording';
import type { SoundManifest, Take } from './sound';

/** Plays named sounds. Where each sound comes from is decided only by the manifest. */
export class Audio {
  private ctx?: AudioContext;
  private out?: GainNode;
  private buffers = new Map<string, AudioBuffer[]>();
  private last = new Map<string, number>();
  private live = 0;
  readonly made = new Map<string, (ArrayLike<number> | undefined)[]>();
  muted = localStorage.getItem('toybox.muted') === '1';
  /** For tests: names in the order they were asked for. */
  log: string[] = [];

  constructor(private manifest: SoundManifest, private synth: (take: Exclude<Take, string>) => ArrayLike<number>) {}

  private async make(take: Take, bright = 0): Promise<ArrayLike<number> | undefined> {
    if (typeof take !== 'string') return this.synth(take);
    try { const s = await loadRecording(take); return bright ? lift(s, bright) : s; } catch (e) { console.error('Sound failed: ' + take, e); return undefined; }
  }
  /** Every sound is fetched or worked out while the game loads, so the first touch never has to wait and nothing is fetched during play. */
  async warm() {
    let t = performance.now();
    for (const [name, def] of Object.entries(this.manifest)) {
      this.made.set(name, await Promise.all(def.takes.map(take => this.make(take, def.lift))));
      if (performance.now() - t > 30) { await new Promise(ok => setTimeout(ok)); t = performance.now(); }
    }
  }

  /** Must be called from inside a real touch, or browsers keep sound off. */
  unlock() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      const squash = this.ctx.createDynamicsCompressor(); this.out = this.ctx.createGain();
      this.out.gain.value = this.muted ? 0 : 0.8; this.out.connect(squash).connect(this.ctx.destination);
      for (const name of Object.keys(this.manifest)) void this.prepare(name);
    }
    if (this.ctx.state !== 'running') void this.ctx.resume();
  }
  sleep(on: boolean) { if (this.ctx) void (on ? this.ctx.suspend() : this.ctx.resume()); }

  private async prepare(name: string) {
    const list: AudioBuffer[] = [];
    this.buffers.set(name, list);
    for (const [n, take] of this.manifest[name].takes.entries()) {
      try {
        const s = this.made.get(name)?.[n] ?? await this.make(take, this.manifest[name].lift); if (!s) continue;
        const b = this.ctx!.createBuffer(1, Math.max(1, s.length), 44100), d = b.getChannelData(0);
        let peak = 0.0001; for (let i = 0; i < s.length; i++) peak = Math.max(peak, Math.abs(s[i]));
        for (let i = 0; i < s.length; i++) d[i] = s[i] / peak * 0.7;   // every sound equally loud before its own volume
        list.push(b);
      } catch (e) { console.error('Sound failed: ' + name, e); }
    }
  }

  play(name: string, rate = 1, loud = 1) {
    this.log.push(name); if (this.log.length > 200) this.log.shift();
    const def = this.manifest[name], takes = this.buffers.get(name);
    if (!def) { console.error('Unknown sound: ' + name); return; }
    if (!this.ctx || !takes?.length || this.muted || this.live > 14) return;
    const now = this.ctx.currentTime; if (now - (this.last.get(name) ?? -1) < 0.045) return;
    this.last.set(name, now);
    const src = this.ctx.createBufferSource(), g = this.ctx.createGain(), j = def.jitter ?? 0.06;
    src.buffer = takes[Math.floor(Math.random() * takes.length)]; src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * j);
    g.gain.value = (def.volume ?? 0.5) * loud; src.connect(g).connect(this.out!); this.live++;
    src.onended = () => { this.live--; src.disconnect(); g.disconnect(); }; src.start();
  }

  setMuted(m: boolean) {
    this.muted = m; localStorage.setItem('toybox.muted', m ? '1' : '0');
    if (this.out) this.out.gain.value = m ? 0 : 0.8;
  }
}
