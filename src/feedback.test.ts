import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EVENT_TIER, feedbackFor, matchMinutes, tierOf, type Tier } from './game/feedback';
import { advanceOneWeek, createWorld } from './engine';
import type { MatchEvent } from './types';
import { commentary } from './i18n/es';

const ev = (kind: MatchEvent['kind'], minute: number, h: number, a: number): MatchEvent => ({ kind, minute, homeScore: h, awayScore: a, teamId: 't', text: '', x: 50 });

test('Feedback: every event the engine writes has a tier, and most moments stay small or medium', () => {
  const w = createWorld(2718);
  for (let i = 0; i < 3; i++) advanceOneWeek(w);
  const counts: Record<Tier, number> = { small: 0, medium: 0, large: 0, ultimate: 0 };
  for (const m of w.matches) {
    const len = matchMinutes(m.events);
    m.events.forEach((e, i) => { assert.ok(EVENT_TIER[e.kind], `no tier for ${e.kind}`); counts[tierOf(e, m.events[i - 1], len)]++; });
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  assert.ok(total > 100);
  // The big card is for big moments: at most a third of everything that happens.
  assert.ok((counts.large + counts.ultimate) / total < 0.34, JSON.stringify(counts));
  assert.ok(counts.small > 0 && counts.medium > 0 && counts.large > 0, JSON.stringify(counts));
});

test('Feedback: late scoring that ties or takes the lead is promoted to large', () => {
  assert.equal(tierOf(ev('gate', 10, 2, 0), ev('miss', 9, 0, 0), 40), 'medium');
  assert.equal(tierOf(ev('gate', 35, 2, 2), ev('miss', 34, 0, 2), 40), 'large');
  assert.equal(tierOf(ev('aftershock', 36, 7, 6), ev('breach', 36, 6, 6), 40), 'large');
  assert.equal(tierOf(ev('aftershock', 36, 13, 6), ev('breach', 36, 12, 6), 40), 'small');
  assert.equal(tierOf(ev('knockout', 39, 0, 0), undefined, 40), 'medium');
  assert.equal(tierOf(ev('ultimate', 1, 0, 0), undefined, 40), 'ultimate');
  // A departure to the Beyond is an injury that always takes the stage.
  assert.equal(tierOf(ev('injury', 5, 0, 0), undefined, 40), 'small');
  assert.equal(tierOf({ ...ev('injury', 5, 0, 0), fatal: true }, undefined, 40), 'large');
});

test('Feedback: reduced motion removes shake and hit-stop, reduced flashing swaps the flash for a tint', () => {
  const full = feedbackFor('ultimate', { reduceMotion: false, reduceFlash: false });
  assert.equal(full.show, 'full'); assert.equal(full.shake, 'heavy'); assert.ok(full.hitStopMs > 0 && full.hitStopMs <= 150); assert.equal(full.flash, 'flash');
  const calm = feedbackFor('ultimate', { reduceMotion: true, reduceFlash: true });
  assert.equal(calm.shake, 'none'); assert.equal(calm.hitStopMs, 0); assert.equal(calm.flash, 'tint'); assert.equal(calm.show, 'full');
  for (const t of ['small', 'medium', 'large', 'ultimate'] as Tier[]) {
    const f = feedbackFor(t, { reduceMotion: true, reduceFlash: true });
    assert.equal(f.shake, 'none'); assert.equal(f.hitStopMs, 0); assert.notEqual(f.flash, 'flash');
  }
  assert.equal(feedbackFor('small', { reduceMotion: false, reduceFlash: false }).show, 'ticker');
  assert.equal(feedbackFor('medium', { reduceMotion: false, reduceFlash: false }).show, 'side');
});

test('Feedback: commentators do not repeat a line within a match while the pool lasts', () => {
  const used = new Set<string>();
  const seen: string[] = [];
  for (let i = 0; i < 4; i++) {
    const c = commentary('breach', { home: true, minute: 10 + i, score: '5-0', count: i + 1 }, `m1-${i}`, used);
    seen.push(c.grimbaldo);
  }
  assert.equal(new Set(seen).size, seen.length, `Grimbaldo repeated: ${seen.join(' | ')}`);
});

test('Feedback: a spent commentary pool cycles without saying the same line twice in a row', () => {
  const used = new Set<string>();
  let prev = '';
  for (let i = 0; i < 20; i++) {
    const g = commentary('breach', { home: true, minute: i, score: '5-0', count: i }, `m2-${i}`, used).grimbaldo;
    assert.notEqual(g, prev, `repeated back to back at moment ${i}`);
    prev = g;
  }
});
