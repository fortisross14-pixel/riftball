// What the main button does next, in words, for the one command bar.
// It always matches what the engine will do when the button is pressed.
import type { World } from '../types';
import { SEASON, currentStage, isStageComplete, pendingFixtures } from '../engine';
import { cursedOf } from '../midseason';
import { ES } from '../i18n/es';

export type MainAction = { label: string; sub: string; enabled: boolean };

const currentWeekLeague = (w: World) => w.matches.filter((m) => m.season === w.season && m.week === w.week && m.phase === 'league' && m.homeScore === null).length;

/** What the main button does next, in words. It always matches what the engine will do. */
export function mainAction(w: World): MainAction {
  const stage = currentStage(w);
  const done = isStageComplete(w);
  if (stage.kind === 'showcase') {
    if (!done) return { label: ES.bar.pending(pendingFixtures(w).length), sub: ES.bar.pendingSub, enabled: false };
    const next: Record<number, string> = { [SEASON.ALL_STARS]: ES.bar.playWeek(SEASON.ALL_STARS), [SEASON.NATIONAL_FINAL]: ES.bar.toWorldCup, [SEASON.WORLD_GROUPS]: ES.bar.toSemis, [SEASON.WORLD_SEMI]: ES.bar.toFinal, [SEASON.WORLD_FINAL]: ES.bar.toGala };
    return { label: next[w.week] ?? ES.stage.continue, sub: w.week === SEASON.ALL_STARS ? ES.bar.playWeekSub(currentWeekLeague(w)) : ES.bar.continueSub, enabled: true };
  }
  if (stage.kind === 'awards') {
    if (!done) return { label: ES.bar.awardsPending(stage.total - stage.revealed), sub: ES.bar.awardsPendingSub, enabled: false };
    return { label: ES.bar.toMarket, sub: ES.bar.continueSub, enabled: true };
  }
  if (stage.kind === 'market') return { label: ES.bar.openMarket, sub: ES.bar.openMarketSub, enabled: true };
  if (stage.kind === 'preseason') return { label: ES.bar.startSeason(w.season + 1), sub: ES.bar.continueSub, enabled: true };
  if (w.week === SEASON.NATIONAL_SEMI) return { label: ES.bar.toNationalFinals, sub: ES.bar.toNationalFinalsSub, enabled: true };
  return { label: ES.bar.playWeek(w.week), sub: ES.bar.playWeekSub(pendingFixtures(w).length), enabled: true };
}

export type Phase = { label: string; week: number; midseason?: boolean };

/**
 * The phases of a season in order, with the week each one happens. The midseason events
 * (v0.7 §7) sit inside the league: the Day of Stars, the market deadline and the cursed week.
 */
export function seasonPhases(w: World): Phase[] {
  const P = ES.progress;
  const curse = cursedOf(w);
  const out: Phase[] = [{ label: P[0], week: 1 }, { label: ES.midseason.stars, week: SEASON.ALL_STARS, midseason: true }, { label: ES.midseason.deadline, week: SEASON.DEADLINE, midseason: true }];
  if (curse) out.push({ label: ES.midseason.cursed, week: curse.week, midseason: true });
  const late = [SEASON.NATIONAL_FINAL, SEASON.WORLD_GROUPS, SEASON.WORLD_SEMI, SEASON.WORLD_FINAL, SEASON.AWARDS, SEASON.MARKET, SEASON.NEW_SEASON];
  late.forEach((week, i) => out.push({ label: P[i + 1], week }));
  return out;
}

/** Where each phase stands: done, now or still ahead. The league is "now" on any week without an event. */
export function phaseStates(w: World): ('done' | 'now' | 'ahead')[] {
  const phases = seasonPhases(w);
  const onEvent = phases.some((p, i) => i > 0 && p.week === w.week);
  return phases.map((p, i) => {
    if (i === 0) return w.week > SEASON.NATIONAL_SEMI ? 'done' : onEvent ? 'ahead' : 'now';
    return w.week > p.week ? 'done' : w.week === p.week ? 'now' : 'ahead';
  });
}

/** The phase the season is in right now. */
function currentPhase(w: World): Phase {
  const phases = seasonPhases(w);
  return phases.find((p, i) => i > 0 && p.week === w.week) ?? phases[0];
}

/** The next stop for "simulate to the next event": the first event after this week (next season's Day of Stars in pre-season). */
function nextPhase(w: World): Phase {
  const phases = seasonPhases(w);
  return phases.find((p, i) => i > 0 && p.week > w.week) ?? phases[1];
}

export function nextEventName(w: World): string {
  return nextPhase(w).label;
}

/** The two short lines of the command bar: where the season is, and what comes next. */
export function seasonStatus(w: World): { now: string; next: string; waiting: boolean } {
  const here = currentPhase(w);
  const onEvent = here.week === w.week && here !== seasonPhases(w)[0];
  const next = nextPhase(w);
  return {
    now: ES.now.week(here.label, w.week),
    next: onEvent ? ES.now.nextNow(here.label) : ES.now.nextAt(next.label, next.week),
    waiting: currentStage(w).kind !== 'league' && !isStageComplete(w),
  };
}
