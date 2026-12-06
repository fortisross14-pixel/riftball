// The sound design as data: which cue each moment plays, how settings map to gain, and how
// settings are stored. Pure functions only, so the fast tests can check them without a browser.
import type { EventKind } from '../types';

/** Every sound the game can make. All are synthesised at runtime; there are no audio files. */
export type Cue =
  | 'whistle-start' | 'whistle-end' | 'whistle'
  | 'breach' | 'gate' | 'aftershock' | 'interception' | 'knockout' | 'fumble' | 'bigplay'
  | 'injury' | 'penalty' | 'spark' | 'miss' | 'ultimate'
  | 'showcase' | 'trophy' | 'award' | 'tap';

/** Mixer groups. The settings sliders act on these, never on single sounds. */
export type Bus = 'sfx' | 'crowd' | 'music' | 'ui';
export const BUSES: Bus[] = ['sfx', 'crowd', 'music', 'ui'];

/** What each match moment sounds like. Every EventKind has a cue. */
export const EVENT_CUE: Record<EventKind, Cue> = {
  breach: 'breach', gate: 'gate', aftershock: 'aftershock', interception: 'interception',
  knockout: 'knockout', fumble: 'fumble', bigplay: 'bigplay', injury: 'injury',
  whistle: 'whistle', penalty: 'penalty', spark: 'spark', miss: 'miss', ultimate: 'ultimate',
};

/** The bus each cue plays on. Stingers and fanfares count as music, so the music slider tames them. */
export const CUE_BUS: Record<Cue, Bus> = {
  'whistle-start': 'sfx', 'whistle-end': 'sfx', whistle: 'sfx',
  breach: 'sfx', gate: 'sfx', aftershock: 'sfx', interception: 'sfx', knockout: 'sfx', fumble: 'sfx',
  bigplay: 'sfx', injury: 'sfx', penalty: 'sfx', spark: 'sfx', miss: 'sfx', ultimate: 'sfx',
  showcase: 'music', trophy: 'music', award: 'music', tap: 'ui',
};

/** How far the crowd bed dips (linear gain) under the biggest moments, and for how long (s). */
export const DUCK: Partial<Record<Cue, { to: number; hold: number }>> = {
  ultimate: { to: 0.25, hold: 1.6 },
  trophy: { to: 0.3, hold: 2.2 },
  showcase: { to: 0.4, hold: 1.4 },
};

export type SoundSettings = { on: boolean; master: number } & Record<Bus, number>;
export const DEFAULT_SOUND: SoundSettings = { on: true, master: 0.9, sfx: 0.9, crowd: 0.85, music: 0.8, ui: 0.5 };

const clamp01 = (n: unknown, fallback: number) => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : fallback);

/**
 * A 0..1 slider to linear gain. Squaring spreads the audible change over the whole travel
 * (a raw linear slider does almost nothing until the bottom fifth), and 0 is true silence.
 */
export function sliderToGain(slider: number): number {
  const s = clamp01(slider, 0);
  return s * s;
}

/** Reads stored settings, keeping defaults for anything missing or broken. */
export function parseSettings(raw: string | null | undefined): SoundSettings {
  if (!raw) return { ...DEFAULT_SOUND };
  try {
    const v = JSON.parse(raw) as Partial<SoundSettings> | null;
    if (!v || typeof v !== 'object') return { ...DEFAULT_SOUND };
    const out: SoundSettings = { ...DEFAULT_SOUND, on: typeof v.on === 'boolean' ? v.on : DEFAULT_SOUND.on, master: clamp01(v.master, DEFAULT_SOUND.master) };
    for (const b of BUSES) out[b] = clamp01(v[b], DEFAULT_SOUND[b]);
    return out;
  } catch {
    return { ...DEFAULT_SOUND };
  }
}

/** The gain a bus ends up at, all settings applied. */
export function busGain(s: SoundSettings, bus: Bus): number {
  return s.on ? sliderToGain(s.master) * sliderToGain(s[bus]) : 0;
}
