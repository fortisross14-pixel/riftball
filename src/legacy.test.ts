import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advanceWeekAuto, createWorld } from './engine';
import { careerTimeline, clubTimeline } from './game/life';
import { HALL_BAR, hallVote, surnameOf, givenNameOf } from './legacy';
import type { Match, Player, World } from './types';
import { FATAL_PER_MILLE, MAX_DEPARTURES, fatedReturn, inBeyond, isFatal, processDepartures, returnFromBeyond } from './beyond';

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
      // Someone in the Beyond did not retire: their last season ends with the departure instead.
      assert.ok(rows[rows.length - 1].items.some((i) => i.kind === (inBeyond(p) ? 'beyond' : 'retire')));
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

test('Beyond: only injuries of five weeks or more can be a departure, at the expected rate', () => {
  const w = createWorld(5151);
  const m = w.matches.find((x) => x.season === w.season)!;
  const base = w.players.find((p) => p.teamId === m.home)!;
  let fatal = 0, tries = 0;
  for (let i = 0; i < 6000; i++) {
    const p: Player = { ...structuredClone(base), id: `probe-${i}`, beyond: undefined };
    assert.equal(isFatal(w, m, p, 4, i % 80), false, 'a four-week injury is never a departure');
    tries++;
    if (isFatal(w, m, p, 5, i % 80)) { fatal++; assert.equal(p.beyond?.matchId, m.id); assert.equal(p.beyond?.rivalId, m.away); }
  }
  const rate = (fatal / tries) * 1000;
  assert.ok(rate > FATAL_PER_MILLE * 0.6 && rate < FATAL_PER_MILLE * 1.4, `departures per thousand serious injuries: ${rate.toFixed(1)}`);
  // The worldwide cap: once two athletes of the world have left this season, nobody else does.
  const world = w.players.slice(0, MAX_DEPARTURES);
  for (const p of world) p.beyond = { season: w.season, week: 1, teamId: p.teamId, matchId: m.id, rivalId: m.away };
  for (let i = 0; i < 2000; i++) assert.equal(isFatal(w, m, { ...structuredClone(base), id: `capped-${i}`, beyond: undefined }, 5, i % 80), false);
  // A Revenant never leaves twice.
  const back: Player = { ...structuredClone(base), id: 'back', beyond: { season: 1, week: 1, teamId: base.teamId, matchId: m.id, rivalId: m.away, gone: true, returnSeason: 3 } };
  for (const p of world) p.beyond = undefined;
  for (let i = 0; i < 2000; i++) assert.equal(isFatal(w, m, back, 5, i % 80), false);
});

test('Beyond: a departure leaves the world, and a fated return brings back the same athlete', () => {
  const w = createWorld(6161);
  const team = w.teams[0];
  // An athlete whose fate is to come back.
  const p = w.players.filter((q) => q.teamId === team.id).find((q) => { q.beyond = { season: w.season, week: w.week, teamId: q.teamId, matchId: 'm-test', rivalId: w.teams[1].id }; if (fatedReturn(w, q) !== undefined) return true; q.beyond = undefined; return false; });
  assert.ok(p, 'someone on the club is fated to return');
  const before = { name: p.name, ability: p.ability, strength: p.attrs.strength, arcana: p.attrs.arcana };
  processDepartures(w);
  assert.ok(!w.players.includes(p) && w.retired.includes(p), 'the departed are kept with the retired');
  assert.ok(!team.roster.includes(p.id), 'and leave the roster');
  assert.ok(inBeyond(p));
  assert.ok(w.news.some((s) => s.badge === 'BEYOND' && s.playerId === p.id), 'the Chronicle tells the departure');
  let rows = careerTimeline(w, p);
  assert.ok(rows[rows.length - 1].items.some((i) => i.kind === 'beyond'));
  assert.ok(!rows.some((r) => r.items.some((i) => i.kind === 'retire')), 'a departure is not a retirement');
  // Not before the fated season…
  const fate = fatedReturn(w, p)!;
  assert.ok(fate >= p.beyond!.season + 2, 'at least two seasons in the Beyond');
  w.season = fate - 1;
  assert.equal(returnFromBeyond(w).length, 0);
  // …and then, back to the club of origin, which has room.
  w.season = fate;
  assert.deepEqual(returnFromBeyond(w).map((q) => q.id), [p.id]);
  assert.equal(p.name, before.name, 'same identity');
  assert.match(p.nickname ?? '', /el Retornado$/);
  assert.notEqual(p.ability, before.ability, 'a new ability');
  assert.ok(p.attrs.strength < before.strength && p.attrs.arcana >= before.arcana, 'some body lost, some arcana gained');
  assert.equal(p.teamId, team.id, 'the club of origin has priority');
  assert.ok(team.roster.includes(p.id) && w.players.includes(p) && !w.retired.includes(p) && !p.retired);
  assert.ok(w.news.some((s) => s.badge === 'REVENANT' && s.playerId === p.id), 'the Chronicle tells the return');
  assert.equal(returnFromBeyond(w).length, 0, 'nobody comes back twice');
  // The next season: the life runs from debut to now with no gaps, through the Beyond.
  w.season = fate + 1;
  rows = careerTimeline(w, p);
  for (let i = 1; i < rows.length; i++) assert.equal(rows[i].season, rows[i - 1].season + 1, `gap after season ${rows[i - 1].season}`);
  assert.equal(rows[rows.length - 1].season, w.season);
  assert.ok(rows.some((r) => r.beyond), 'seasons in the Beyond keep their row');
  assert.ok(rows.find((r) => r.season === fate + 1)?.items[0]?.kind === 'revenant', 'the return opens its season');
});
