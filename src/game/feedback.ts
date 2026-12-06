// How loud each match moment is on screen. One tier per moment keeps the whole match in
// proportion: routine plays stay in the ticker, and only the big moments take the stage.
// Pure functions, so the fast tests can check them.
import type { EventKind, MatchEvent } from '../types';

export type Tier = 'small' | 'medium' | 'large' | 'ultimate';

/** The base tier of each moment. Every EventKind has one. */
export const EVENT_TIER: Record<EventKind, Tier> = {
  aftershock: 'small', penalty: 'small', miss: 'small', whistle: 'small', injury: 'small',
  interception: 'medium', knockout: 'medium', gate: 'medium', spark: 'medium', bigplay: 'medium', fumble: 'medium',
  breach: 'large',
  ultimate: 'ultimate',
};

const SCORING = new Set<EventKind>(['breach', 'gate', 'aftershock']);

/**
 * The tier of one moment in its match. Scoring in the last quarter that ties the game or
 * takes the lead is promoted to large: those are the moments people remember.
 */
export function tierOf(e: MatchEvent, prev: MatchEvent | undefined, matchMinutes: number): Tier {
  // A departure to the Beyond is always a big moment, whatever the score (v0.7 §6).
  if (e.fatal) return 'large';
  const base = EVENT_TIER[e.kind] ?? 'small';
  if (base !== 'medium' && base !== 'small') return base;
  if (!SCORING.has(e.kind) || matchMinutes <= 0 || e.minute < matchMinutes * 0.75) return base;
  const before = prev ? prev.homeScore - prev.awayScore : 0;
  const after = e.homeScore - e.awayScore;
  const changesTheGame = Math.sign(after) !== Math.sign(before);
  return changesTheGame ? 'large' : base;
}

export type FeedbackPrefs = { reduceMotion: boolean; reduceFlash: boolean };

export type Feedback = {
  /** Where the moment is shown: only the ticker, a small side card, the big card, or the whole stage. */
  show: 'ticker' | 'side' | 'big' | 'full';
  /** Pitch shake strength. */
  shake: 'none' | 'light' | 'heavy';
  /** A brief freeze before the moment plays out, in ms. */
  hitStopMs: number;
  /** A white flash, a gentle colour tint (reduced flashing), or nothing. */
  flash: 'none' | 'tint' | 'flash';
  /** How long the replay holds on this moment, in ms at 1× speed. */
  holdMs: number;
};

/** The bundle of feedback for one tier, with the player's accessibility settings applied. */
export function feedbackFor(tier: Tier, prefs: FeedbackPrefs): Feedback {
  const base: Feedback =
    tier === 'ultimate' ? { show: 'full', shake: 'heavy', hitStopMs: 150, flash: 'flash', holdMs: 3200 }
    : tier === 'large' ? { show: 'big', shake: 'light', hitStopMs: 0, flash: 'flash', holdMs: 1500 }
    : tier === 'medium' ? { show: 'side', shake: 'none', hitStopMs: 0, flash: 'none', holdMs: 1000 }
    : { show: 'ticker', shake: 'none', hitStopMs: 0, flash: 'none', holdMs: 0 };
  if (prefs.reduceMotion) { base.shake = 'none'; base.hitStopMs = 0; }
  if (prefs.reduceFlash && base.flash === 'flash') base.flash = 'tint';
  return base;
}

/** The match length in minutes, read from its last moment. */
export const matchMinutes = (events: MatchEvent[]) => events.reduce((m, e) => Math.max(m, e.minute), 0);
