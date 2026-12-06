import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_PARTICLES, burst, countAt, countMs, easeOut, step } from './game/celebrate';

test('Celebrate: count-ups ease out and land exactly on the number', () => {
  assert.equal(easeOut(0), 0);
  assert.equal(easeOut(1), 1);
  assert.ok(easeOut(0.5) > 0.5, 'ease-out is ahead of linear halfway');
  for (const target of [0, 3, 21, 47, 1234]) {
    const ms = countMs(target);
    assert.ok(ms <= 1200);
    let prev = 0;
    for (let t = 0; t <= ms; t += 16) { const v = countAt(target, t, ms); assert.ok(v >= prev && v <= target); prev = v; }
    assert.equal(countAt(target, ms, ms), target);
    assert.equal(countAt(target, ms + 500, ms), target);
  }
});

test('Celebrate: confetti stays small and every particle is gone within its life', () => {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  assert.equal(burst(0, 0, ['#fff'], 500, rand).length, MAX_PARTICLES);
  let ps = burst(400, 300, ['#a00', '#0a0'], 60, rand);
  assert.equal(ps.length, 60);
  assert.ok(ps.every((p) => p.vy < 0), 'the burst goes up first');
  let t = 0;
  while (ps.length && t < 5) { ps = step(ps, 1 / 60, 768); t += 1 / 60; }
  assert.equal(ps.length, 0);
  assert.ok(t <= 2.7, `confetti lasted ${t.toFixed(2)} s`);
});
