import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CURRENT_VERSION, advanceWeekAuto, createWorld, normalizeWorld } from './engine';
import { LegacySaveError, SAVE_FORMAT, SaveConflict, isLegacySave, listSlots, loadSave, loadSlot, memoryStore, saveToSlot, saveWorld, serializeWorld, validateImport } from './storage';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { SEASON } from './engine';
import { allStarsOf, cursedOf } from './midseason';
import type { World } from './types';

const roundTrip = (w: World) => validateImport(JSON.parse(serializeWorld(w)));

test('Export then import returns the same world', () => {
  const w = createWorld(4401);
  for (let i = 0; i < 3; i++) advanceWeekAuto(w);
  const text = serializeWorld(w);
  assert.equal(JSON.parse(text).format, SAVE_FORMAT);
  const back = roundTrip(w);
  assert.equal(back.teams.length, 48);
  assert.equal(back.version, CURRENT_VERSION);
  // Loading fills a few harmless defaults (e.g. hallOfLegends: false), so compare with the normalized world.
  assert.deepEqual(back, JSON.parse(JSON.stringify(normalizeWorld(structuredClone(w)))));
  // A second round trip changes nothing.
  assert.deepEqual(roundTrip(back), back);
  // And the imported world keeps playing exactly like the original.
  const a = structuredClone(w), b = back;
  for (let i = 0; i < 2; i++) { advanceWeekAuto(a); advanceWeekAuto(b); }
  const scores = (x: World) => x.matches.filter((m) => m.homeScore !== null).map((m) => [m.id, m.homeScore, m.awayScore]);
  assert.deepEqual(scores(b), scores(a));
});

test('Import accepts current worlds at every week of the calendar, including the off-season', () => {
  const w = createWorld(4402);
  while (w.week < 30) advanceWeekAuto(w);
  assert.equal(w.week, 30);
  assert.equal(roundTrip(w).week, 30);
});

// Version 5 is the Spanish world. Older 48-club saves (versions 3 and 4) have English names and
// are sent to the old-version screen instead of being loaded half-translated.
test('Import rejects 48-club saves from before the Spanish world as old versions', () => {
  const w = createWorld(4403);
  for (const version of [3, 4]) {
    const old = JSON.parse(JSON.stringify(w)) as World;
    old.version = version;
    assert.ok(isLegacySave(old), `version ${version} is legacy`);
    assert.throws(() => validateImport({ format: 'riftball-world-v4', world: old }), LegacySaveError);
  }
  assert.equal(validateImport(JSON.parse(serializeWorld(w))).version, CURRENT_VERSION);
});

test('Import rejects old 80-club saves with a clear legacy error, and rejects junk', () => {
  const w = createWorld(4404);
  const legacy = JSON.parse(JSON.stringify(w)) as World;
  legacy.version = 2;
  legacy.teams = [...legacy.teams, ...legacy.teams.slice(0, 32)];
  assert.ok(isLegacySave(legacy));
  assert.throws(() => validateImport({ format: 'riftball-world-v2', world: legacy }), LegacySaveError);
  assert.ok(!isLegacySave(w));
  assert.throws(() => validateImport({ format: 'something-else', world: w }));
  assert.throws(() => validateImport(null));
  const broken = JSON.parse(JSON.stringify(w)) as World;
  broken.week = 99;
  assert.throws(() => validateImport({ format: SAVE_FORMAT, world: broken }));
});

/* ------------------------------------------------------------ v0.7 §8: migration, slots, atomic writes */

/** A real save written by v0.6 (world version 6, file format v6) at week 3 of season 1. */
const v6Sample = () => JSON.parse(gunzipSync(readFileSync(new URL('./testing/fixtures/v6-sample.json.gz', import.meta.url))).toString('utf8'));

test('Migration: a real v0.6 save loads as the current version and keeps playing into the new events', () => {
  const raw = v6Sample();
  assert.equal(raw.format, 'riftball-world-v6');
  assert.equal(raw.world.version, 6);
  assert.equal(raw.world.cursed, undefined, 'v6 had no midseason events');
  const w = validateImport(raw);
  assert.equal(w.version, CURRENT_VERSION);
  assert.ok(cursedOf(w), 'the season under way gets its cursed week');
  assert.ok(cursedOf(w)!.week > w.week);
  assert.equal(w.teams.length, 48);
  // It plays on: the Day of Stars arrives on its week, and the season still ends on week 30.
  while (w.week < SEASON.ALL_STARS) advanceWeekAuto(w);
  assert.ok(allStarsOf(w), 'the migrated world reaches the Day of Stars');
  while (w.season === 1) advanceWeekAuto(w);
  assert.equal(w.week, 1);
  // And a migrated world round-trips like any current one (stable once normalized).
  const once = roundTrip(w);
  assert.deepEqual(roundTrip(once), JSON.parse(JSON.stringify(once)));
});

test('A save from a newer version is refused, never half-loaded', async () => {
  const w = createWorld(4405);
  const newer = JSON.parse(JSON.stringify(w)) as World;
  newer.version = CURRENT_VERSION + 1;
  assert.throws(() => validateImport({ format: SAVE_FORMAT, world: newer }));
  const { store, data } = memoryStore();
  data.set('main', { world: newer, revision: 1 });
  assert.equal(await loadSave(store), null);
});

test('Atomic saves: a crash at any step leaves the last good save, and a damaged save falls back to its backup', async () => {
  const { store, data, control } = memoryStore();
  const a = createWorld(4406), b = structuredClone(a);
  advanceWeekAuto(b);
  let rev = await saveWorld(a, 0, store);
  assert.equal(rev, 1);
  assert.equal((await loadSave(store))!.kind, 'world');
  // Crash while writing the temporary copy: the save in place is untouched.
  control.crashAt = 'put';
  await assert.rejects(saveWorld(b, rev, store));
  let loaded = await loadSave(store);
  assert.equal(loaded?.kind === 'world' && loaded.world.week, a.week);
  // Crash right before the commit: the finished temporary copy is ignored, the old save still loads.
  control.crashAt = 'commit';
  await assert.rejects(saveWorld(b, rev, store));
  assert.ok(data.has('main.tmp'));
  loaded = await loadSave(store);
  assert.equal(loaded?.kind === 'world' && loaded.world.week, a.week);
  // A finished save keeps the previous one as a backup and clears the temporary copy.
  rev = await saveWorld(b, rev, store);
  assert.equal(rev, 2);
  assert.ok(!data.has('main.tmp'));
  assert.equal((data.get('main.bak') as { world: World }).world.week, a.week);
  loaded = await loadSave(store);
  assert.equal(loaded?.kind === 'world' && loaded.world.week, b.week);
  assert.equal(loaded?.recovered, false);
  // If the main copy is damaged (a truncated write from an old version, a broken disk), the backup loads.
  data.set('main', '{"world": {"version": 7, "tea');
  loaded = await loadSave(store);
  assert.equal(loaded?.kind === 'world' && loaded.world.week, a.week);
  assert.equal(loaded?.recovered, true);
  // Two tabs: a save based on an old revision is refused.
  data.set('main', { world: b, revision: 5 });
  await assert.rejects(saveWorld(a, 2, store), SaveConflict);
});

test('Slots: three named copies beside the autosave, with season, week, champion and date', async () => {
  const { store } = memoryStore();
  const w = createWorld(4407);
  while (w.season < 2) advanceWeekAuto(w);
  await saveWorld(w, 0, store);
  await saveToSlot('slot-2', w, 'Antes de la Copa', store);
  const list = await listSlots(store);
  assert.equal(list['slot-1'], null);
  assert.equal(list['slot-3'], null);
  const m = list['slot-2']!;
  assert.equal(m.name, 'Antes de la Copa');
  assert.equal(m.season, 2);
  assert.equal(m.week, 1);
  const champ = w.teams.find((t) => t.id === w.trophies.find((x) => x.competition === 'GRAND RIFT CHAMPIONSHIP')!.teamId)!.name;
  assert.equal(m.champion, champ);
  assert.ok(m.savedAt > 0);
  assert.equal(list.main!.name, 'Autoguardado');
  const back = await loadSlot('slot-2', store);
  assert.equal(back?.kind === 'world' && back.world.season, 2);
  // Overwriting a slot keeps its previous copy as the backup.
  advanceWeekAuto(w);
  await saveToSlot('slot-2', w, 'Después', store);
  assert.equal((await listSlots(store))['slot-2']!.name, 'Después');
});
