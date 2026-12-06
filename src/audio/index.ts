// The sound system the UI talks to. Browsers only allow audio after a user gesture, so the
// engine is built lazily on the first tap or key press; before that every call is silent.
import { useCallback, useEffect, useState } from 'react';
import type { EventKind } from '../types';
import { EVENT_CUE, parseSettings, type Cue, type SoundSettings } from './mix';
import { SoundEngine } from './synth';

export type { Cue, SoundSettings } from './mix';

const KEY = 'riftball-sound';
const EVENT = 'riftball-sound-change';

let settings: SoundSettings = (() => { try { return parseSettings(localStorage.getItem(KEY)); } catch { return parseSettings(null); } })();
let engine: SoundEngine | null = null;
let failed = false;
let crowdWanted = false;

function ensure(): SoundEngine | null {
  if (engine || failed || typeof window === 'undefined') return engine;
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) { failed = true; return null; }
    engine = new SoundEngine(new Ctor(), settings);
    if (crowdWanted) engine.startCrowdBed();
  } catch { failed = true; }
  return engine;
}

/** Call from a user gesture. Creates or resumes the audio context. */
export function unlockSound() {
  const e = ensure();
  if (e && e.context.state === 'suspended') void e.context.resume().catch(() => {});
}

/** Builds the engine on the first gesture anywhere, and gives the main gilt buttons a soft tick. */
export function installSoundUnlock() {
  if (typeof window === 'undefined') return () => {};
  const onGesture = (e: Event) => {
    unlockSound();
    const el = e.target as HTMLElement | null;
    if (e.type === 'pointerdown' && el?.closest?.('.gilt-button:not(:disabled)')) playCue('tap');
  };
  window.addEventListener('pointerdown', onGesture, { capture: true });
  window.addEventListener('keydown', onGesture, { capture: true });
  return () => {
    window.removeEventListener('pointerdown', onGesture, { capture: true });
    window.removeEventListener('keydown', onGesture, { capture: true });
  };
}

export function playCue(cue: Cue) {
  if (!settings.on || !engine || engine.context.state !== 'running') return;
  try { engine.play(cue); } catch { /* a sound that fails stays silent */ }
}

export function playEvent(kind: EventKind) { playCue(EVENT_CUE[kind]); }

/** The murmur of the stands during a live match. */
export function setCrowd(on: boolean) {
  crowdWanted = on;
  if (!engine) return;
  if (on) engine.startCrowdBed(); else engine.stopCrowdBed();
}

export function getSoundSettings(): SoundSettings { return settings; }

export function setSoundSettings(next: Partial<SoundSettings>) {
  settings = { ...settings, ...next };
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* lasts for this visit only */ }
  engine?.apply(settings);
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENT));
}

/** Sound settings as React state, kept in step across components. */
export function useSoundSettings(): [SoundSettings, (next: Partial<SoundSettings>) => void] {
  const [s, setS] = useState(settings);
  useEffect(() => {
    const sync = () => setS(settings);
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  const set = useCallback((next: Partial<SoundSettings>) => { unlockSound(); setSoundSettings(next); }, []);
  return [s, set];
}
