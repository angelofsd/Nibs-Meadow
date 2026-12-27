/** Voices made from scratch the way animals make them: a buzzing throat, shaped by a mouth that opens and closes. */
export interface Voice {
  throat: 'saw' | 'tri' | 'sine' | 'air';
  /** Each call: start, length, pitches spread evenly over it, loudness. */
  calls: [at: number, length: number, pitch: number[], loud?: number][];
  /** Mouth resonances: Hz spread over each call, width, loudness. */
  mouth?: [hz: number[], width: number, loud: number][];
  /** Croaky pulsing: times per second, depth 0 to 1. */
  rough?: [number, number];
  /** Bleating wobble: times per second, semitones. */
  wobble?: [number, number];
  /** How much breath is mixed in, 0 to 1. */
  breath?: number;
  /** Seconds to fade in. */
  soft?: number;
}
/** Something struck: a drum skin, wood, a shell. */
export interface Hit { modes: [hz: number, ring: number, loud: number][]; /** starts this much higher, settling in this time */ drop?: [number, number]; snap?: [hz: number, length: number, loud: number] }

const RATE = 44100, TAU = Math.PI * 2;
const along = (v: number[], k: number) => { if (v.length === 1) return v[0]; const p = Math.min(.9999, Math.max(0, k)) * (v.length - 1), i = Math.floor(p), f = p - i, s = f * f * (3 - 2 * f); return v[i] + (v[i + 1] - v[i]) * s; };

/** One mouth resonance: lets a narrow band of the buzz through. */
class Band {
  private y1 = 0; private y2 = 0; private a = 0; private b = 0; private c = 0;
  tune(hz: number, width: number) { const r = Math.exp(-Math.PI * width / RATE), w = TAU * hz / RATE; this.b = 2 * r * Math.cos(w); this.c = -r * r; this.a = (1 - r) * Math.sqrt(1 - 2 * r * Math.cos(2 * w) + r * r); }
  run(x: number) { const y = this.a * x + this.b * this.y1 + this.c * this.y2; this.y2 = this.y1; this.y1 = y; return y; }
}

export function speak(v: Voice): Float32Array {
  const out = new Float32Array(Math.ceil((Math.max(...v.calls.map(c => c[0] + c[1])) + .06) * RATE));
  let seed = 99; const hiss = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1;
  for (const [at, length, pitch, loud = 1] of v.calls) {
    const n = Math.floor(length * RATE), from = Math.floor(at * RATE), tail = Math.floor(.05 * RATE), bands = v.mouth?.map(() => new Band()), soft = Math.min(v.soft ?? .012, length * .4), fade = Math.min(.09, length * .45); let ph = 0;
    for (let i = 0; i < n + tail && from + i < out.length; i++) {
      const t = i / RATE, k = i / n;
      let hz = along(pitch, k); if (v.wobble) hz *= 2 ** (Math.sin(TAU * v.wobble[0] * t) * v.wobble[1] / 12);
      const step = hz / RATE; ph += step; if (ph >= 1) ph -= 1;
      let x = 0;
      if (v.throat === 'saw') { x = 2 * ph - 1; if (ph < step) { const q = ph / step; x -= 2 * q - q * q - 1; } else if (ph > 1 - step) { const q = (ph - 1) / step; x -= q * q + 2 * q + 1; } }
      else if (v.throat === 'tri') x = 1 - 4 * Math.abs(ph - .5);
      else if (v.throat === 'sine') x = Math.sin(TAU * ph);
      else x = hiss();
      if (v.breath) x = x * (1 - v.breath) + hiss() * v.breath;
      if (v.rough) x *= 1 - v.rough[1] + v.rough[1] * (.5 + .5 * Math.cos(TAU * v.rough[0] * t)) ** 2;
      x *= i >= n ? 0 : Math.min(1, t / soft) * Math.min(1, (length - t) / fade);
      if (bands) { let y = 0; for (let b = 0; b < bands.length; b++) { const m = v.mouth![b]; if (i % 32 === 0) bands[b].tune(along(m[0], k), m[1]); y += bands[b].run(x) * m[2]; } x = y; }
      out[from + i] += x * loud;
    }
  }
  return out;
}

export function strike(h: Hit): Float32Array {
  const out = new Float32Array(Math.ceil(Math.max(...h.modes.map(m => m[1] * 5), .08) * RATE)), band = new Band(); let seed = 5;
  const ph = h.modes.map(() => 0); if (h.snap) band.tune(h.snap[0], h.snap[0] * .7);
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE, bend = h.drop ? 1 + (h.drop[0] - 1) * Math.exp(-t / h.drop[1]) : 1; let x = 0;
    h.modes.forEach(([hz, ring, loud], m) => { ph[m] += hz * bend / RATE; x += Math.sin(TAU * ph[m]) * Math.exp(-t / ring) * loud; });
    if (h.snap) { seed = seed * 16807 % 2147483647; x += band.run((seed / 1073741823.5 - 1) * Math.exp(-t / h.snap[1])) * h.snap[2] * 3; }
    out[i] = x * Math.min(1, t / .0008) * Math.min(1, (out.length - i) / 400);
  }
  return out;
}
