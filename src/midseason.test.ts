import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SEASON, StageBlockedError, advanceOneWeek, advanceWeekAuto, createWorld, currentStage, getTeam, isEventStage, isStageComplete, pendingFixtures, resolveMatch, simulateMatch, sortedStandings } from './engine';
import { CURSED_WEEKS, allStarsOf, cursedOf, deadlineOf } from './midseason';
import { seasonPhases } from './game/nextStep';
import { ROLES, type CursedWeek, type World } from './types';

/** Plays league weeks until the given week, auto-resolving any event on the way. */
function toWeek(w: World, week: number) { while (w.week < week) advanceWeekAuto(w); return w; }

test('Midseason: three events inside the same 30 weeks, each a stop for "simulate to the next event"', () => {
  const w = createWorld(7070);
  const stops: string[] = [];
  let weeks = 0;
  while (w.season === 1) {
    const s = currentStage(w);
    if (s.kind !== 'league') stops.push(`${w.week}:${s.showcase ?? s.kind}`);
    advanceWeekAuto(w); weeks++;
  }
  assert.equal(weeks, SEASON.NEW_SEASON, 'the season still has 30 weeks');
  const curse = cursedOf(w, 1)!;
  assert.ok((CURSED_WEEKS as readonly number[]).includes(curse.week));
  assert.deepEqual(stops.slice(0, 3), [`${SEASON.ALL_STARS}:all-stars`, `${SEASON.DEADLINE}:deadline`, `${curse.week}:cursed`]);
  // Every club still plays its 22 league games.
  for (const t of w.teams) assert.equal(w.matches.filter((m) => m.season === 1 && m.phase === 'league' && (m.home === t.id || m.away === t.id)).length, 22, t.name);
  // The phase strip lists them in order.
  const phases = seasonPhases(w).map((p) => p.week);
  assert.deepEqual(phases, [...phases].sort((a, b) => a - b));
});

test('Day of Stars: fan-voted selections play like the finals, and the exhibition leaves real numbers alone', () => {
  const w = toWeek(createWorld(8080), SEASON.ALL_STARS);
  assert.ok(isEventStage(w) && !isStageComplete(w), 'the Day of Stars blocks the calendar');
  assert.throws(() => advanceOneWeek(w), StageBlockedError);
  const event = allStarsOf(w)!;
  assert.equal(event.teams.length, 4);
  for (const t of event.teams) {
    assert.equal(getTeam(w, t.id), t, 'a selection resolves like a club');
    for (const role of ROLES) assert.equal(t.cast!.filter((p) => p.role === role).length, 2, `${t.name}: two ${role}`);
    for (const p of t.cast!) assert.ok(w.players.find((q) => q.id === p.id)?.injury === 0, 'only fit athletes are called up');
  }
  assert.equal(event.votes.length, 48);
  assert.equal(event.contest.length, 4);
  const shows = pendingFixtures(w);
  assert.equal(shows.length, 2);
  assert.ok(shows.every((m) => m.phase === 'allstar'), 'only the exhibitions are the event');
  const before = JSON.stringify(w.players.map((p) => [p.id, p.stats, p.career, p.injury, p.xp, p.level]));
  for (const m of shows) resolveMatch(w, m.id);
  assert.equal(JSON.stringify(w.players.map((p) => [p.id, p.stats, p.career, p.injury, p.xp, p.level])), before, 'stats, injuries and experience are untouched');
  for (const m of shows) {
    assert.ok(m.winner, 'an exhibition always has a winner');
    assert.ok(!m.events.some((e) => e.kind === 'injury'), 'nobody gets hurt in an exhibition');
  }
  assert.ok(isStageComplete(w));
  const table = JSON.stringify(w.teams.map((t) => t.record));
  advanceOneWeek(w);
  assert.ok(w.matches.filter((m) => m.season === 1 && m.week === SEASON.ALL_STARS && m.phase === 'league').every((m) => m.homeScore !== null), 'the league round of that week is played too');
  assert.notEqual(JSON.stringify(w.teams.map((t) => t.record)), table);
  assert.ok(w.news.some((s) => s.title.includes('CONCURSO DE PORTAZOS')));
  assert.ok(w.news.filter((s) => s.title.startsWith('JORNADA DE ESTRELLAS')).length === 2);
});

test('Market deadline: two to four deals between contenders and sellers, rosters stay whole', () => {
  const w = toWeek(createWorld(9090), SEASON.DEADLINE - 1);
  const tables = [0, 1, 2, 3].map((r) => sortedStandings(w, r, 0).map((t) => t.id));
  advanceWeekAuto(w);
  assert.equal(w.week, SEASON.DEADLINE);
  assert.equal(currentStage(w).kind, 'deadline');
  assert.ok(isStageComplete(w), 'the deadline stops the simulation but never blocks it');
  const log = deadlineOf(w)!;
  assert.ok(log.deals.length >= 2 && log.deals.length <= 4, `${log.deals.length} deals`);
  for (const d of log.deals) {
    const buyer = getTeam(w, d.to), seller = getTeam(w, d.from);
    const table = tables[buyer.region];
    assert.ok(table.indexOf(buyer.id) < 3, 'the buyer is a contender');
    assert.ok(table.indexOf(seller.id) >= 6, 'the seller is further down');
    assert.ok(buyer.roster.includes(d.playerId) && seller.roster.includes(d.backId));
    assert.equal(w.players.find((p) => p.id === d.playerId)!.teamId, buyer.id);
    assert.ok(w.news.some((s) => s.kind === 'transfer' && s.playerId === d.playerId && s.title.startsWith('CIERRE DE MERCADO')), 'each deal has its story');
  }
  for (const t of w.teams) assert.equal(t.roster.length, 15);
});

test('Cursed week: each curse has a real effect on every match of its week', () => {
  const base = toWeek(createWorld(777), 5);
  const tally = (kind?: CursedWeek['kind']) => {
    const acc = { penalties: 0, injuries: 0, sparks: 0 };
    for (let k = 0; k < 4; k++) {
      const w = structuredClone(base) as World;
      w.rng = (w.rng + k * 7919) >>> 0;
      w.cursed = kind ? [{ season: w.season, week: w.week, kind }] : [];
      const ms = w.matches.filter((m) => m.season === w.season && m.week === w.week && m.phase === 'league');
      for (const m of ms) simulateMatch(w, m);
      for (const m of ms) for (const s of Object.values(m.report!.teams)) { acc.penalties += s.penalties; acc.injuries += s.injuries; acc.sparks += s.sparks; }
    }
    return acc;
  };
  const none = tally();
  assert.ok(tally('bloodmoon').injuries >= none.injuries * 1.25, 'a Blood Moon brings more injuries');
  assert.ok(tally('strike').penalties >= none.penalties * 2, 'a referees strike brings far more fouls');
  assert.ok(tally('surge').sparks >= none.sparks * 1.15, 'a Rift tide brings more Sparks');
});
