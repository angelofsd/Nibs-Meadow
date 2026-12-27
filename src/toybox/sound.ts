/** A take is either a sound file path or ZzFX settings. Several takes are picked from at random. */
export interface SoundDef { takes: (string | number[])[]; volume?: number; /** random pitch change, 0.06 = 6% */ jitter?: number }
export type SoundManifest = Record<string, SoundDef>;
