import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advanceWeekAuto, createWorld } from './engine';
import { careerTimeline, clubTimeline } from './game/life';
import { HALL_BAR, hallVote, surnameOf, givenNameOf } from './legacy';
import type { World } from './types';

let shared: World | undefined;
/** Two full seasons and the start of a third, shared by the tests below. */
function twoSeasons(): World {
  if (!shared) { shared = createWorld(4242); while (shared.season < 3) advanceWeekAuto(shared); }
  return shared;
}

test('Legacy: athlete timelines run season by season from debut to now, with no gaps', () => {
  const w = twoSeasons();
  for (const p of [...w.players, ...w.retired]) {
    const rows = careerTimeline(w, p);
    assert.ok(rows.length > 0, `${p.name} has no timeline`);
    for (let i = 1; i < rows.length; i++) assert.equal(rows[i].season, rows[i - 1].season + 1, `${p.name}: gap after season ${rows[i - 1].season}`);
    assert.equal(rows[0].items[0]?.kind, 'debut', `${p.name}: the first season starts with the debut`);
    if (p.retired) {
      assert.equal(rows[rows.length - 1].season, p.retiredSeason);
      assert.ok(rows[rows.length - 1].items.some((i) => i.kind === 'retire'));
    } else assert.equal(rows[rows.length - 1].season, w.season);
    for (const e of p.life ?? []) assert.ok(rows.some((r) => r.items.length) || e.kind === 'hall', `${p.name}: a life moment has a season`);
    if (p.lineage) assert.ok(rows[0].items.some((i) => i.kind === 'lineage'), `${p.name}: the lineage opens the first season`);
    for (const h of p.history ?? []) assert.equal(rows.find((r) => r.season === h.season)?.teamId, h.teamId, `${p.name}: season ${h.season} is under the club it was played for`);
  }
});

test('Legacy: club timelines cover every finished season, with titles marked', () => {
  const w = twoSeasons();
  for (const t of w.teams) {
    const rows = clubTimeline(w, t.id);
    assert.deepEqual(rows.map((r) => r.season), [1, 2]);
    for (const r of rows) assert.ok(r.pos >= 1 && r.pos <= r.size);
  }
  const champs = w.trophies.filter((x) => x.competition === 'GRAND RIFT CHAMPIONSHIP');
  for (const c of champs) assert.ok(clubTimeline(w, c.teamId).find((r) => r.season === c.season)?.world);
});

test('Legacy: knockouts and steals name their victim, so feuds can be counted', () => {
  const w = twoSeasons();
  const hits = w.matches.flatMap((m) => m.events).filter((e) => e.kind === 'knockout' || e.kind === 'interception');
  assert.ok(hits.length > 100);
  assert.ok(hits.every((e) => e.targetId && e.targetId !== e.playerId));
});

test('Legacy: the Hall of Fame vote is stable, bounded and reserved for real careers', () => {
  const w = twoSeasons();
  const p = structuredClone(w.players[0]);
  p.fame = 0; p.championships = 0; p.career = { ...p.career, breaches: 0, tackles: 0, interceptions: 0, knockouts: 0, passingYards: 0, rushingYards: 0, blocks: 0 };
  p.id = 'nobody';
  assert.equal(hallVote(w, p), undefined, 'an unremarkable career is not on the ballot');
  const great = { ...p, id: 'great', fame: 160, championships: 3, career: { ...p.career, breaches: 90 } };
  const pct = hallVote(w, great)!;
  assert.ok(pct >= HALL_BAR && pct <= 99, `a great gets in (${pct} %)`);
  assert.equal(hallVote(w, great), pct, 'the same career always gets the same vote');
  assert.equal(surnameOf('Lázaro el Tardío'), 'el Tardío');
  assert.equal(givenNameOf('Lázaro el Tardío'), 'Lázaro');
});
