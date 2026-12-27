const RATE = 44100;
/** Fetches a recording and keeps just the sound itself: no silence in front, one call rather than several, and a soft end. */
export async function loadRecording(path: string, longest = 1.6): Promise<Float32Array> {
  const got = await fetch(path); if (!got.ok) throw new Error(`${path}: ${got.status}`);
  const b = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await got.arrayBuffer()), mix = new Float32Array(b.length);
  for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) mix[i] += d[i] / b.numberOfChannels; }
  return tidy(mix, longest);
}
export function tidy(x: Float32Array, longest = 1.6): Float32Array {
  const step = RATE / 100, loud: number[] = [];   // how loud each hundredth of a second is
  for (let i = 0; i < x.length; i += step) { let e = 0; const n = Math.min(step, x.length - i); for (let k = 0; k < n; k++) e += x[i + k] ** 2; loud.push(Math.sqrt(e / n)); }
  const floor = Math.max(...loud) * .13, first = loud.findIndex(v => v > floor); if (first < 0) return x;
  let last = first; for (let i = first; i < loud.length && i - first < longest * 100; i++) { if (loud[i] > floor) last = i; else if (i - last > 28 && last - first > 6) break; }
  const from = Math.max(0, Math.round((first - 1) * step)), out = x.slice(from, Math.min(x.length, Math.round((last + 5) * step))), rise = Math.min(out.length, 130), fall = Math.min(out.length, last - first > longest * 100 - 3 ? 11000 : 2200);
  for (let i = 0; i < rise; i++) out[i] *= i / rise;
  for (let i = 0; i < fall; i++) out[out.length - 1 - i] *= i / fall;
  return out;
}
/** Small speakers cannot play deep notes. This adds the higher notes that belong to them, which the ear hears as the same deep sound. */
export function lift(x: Float32Array, amount: number): Float32Array {
  let peak = 1e-4; for (const v of x) peak = Math.max(peak, Math.abs(v));
  const out = new Float32Array(x.length), w = 2 * Math.PI * 480 / RATE, al = Math.sin(w) / 1.414, c = Math.cos(w), a0 = 1 + al, b0 = (1 + c) / 2 / a0, a1 = -2 * c / a0, a2 = (1 - al) / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i] / peak, rich = Math.tanh(v * 5) + Math.abs(v) * 1.5, y = b0 * (rich - 2 * x1 + x2) - a1 * y1 - a2 * y2;
    x2 = x1; x1 = rich; y2 = y1; y1 = y; out[i] = v * .5 + y * amount;
  }
  return out;
}
