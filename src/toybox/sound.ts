import type { Hit, Voice } from './voice';
/** A take is a sound file path, ZzFX settings, an animal voice or something struck. Several takes are picked from at random. */
export type Take = string | number[] | Voice | Hit;
export interface SoundDef { takes: Take[]; volume?: number; /** random pitch change, 0.06 = 6% */ jitter?: number; /** for deep recordings: how much brighter to make them, so phones and tablets can play them */ lift?: number }
export type SoundManifest = Record<string, SoundDef>;
