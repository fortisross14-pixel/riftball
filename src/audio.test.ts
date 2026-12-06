import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BUSES, CUE_BUS, DEFAULT_SOUND, EVENT_CUE, busGain, parseSettings, sliderToGain } from './audio/mix';
import { advanceOneWeek, createWorld } from './engine';

test('Sound: every match event the engine writes has a cue, and every cue has a bus', () => {
  const w = createWorld(31337);
  for (let i = 0; i < 4; i++) advanceOneWeek(w);
  const kinds = new Set(w.matches.flatMap((m) => m.events.map((e) => e.kind)));
  assert.ok(kinds.size >= 5, `few event kinds seen: ${[...kinds]}`);
  for (const k of kinds) assert.ok(EVENT_CUE[k], `no cue for ${k}`);
  for (const cue of Object.values(EVENT_CUE)) assert.ok(BUSES.includes(CUE_BUS[cue]), `cue ${cue} has no bus`);
  for (const [cue, bus] of Object.entries(CUE_BUS)) assert.ok(BUSES.includes(bus), `cue ${cue} on unknown bus`);
});

test('Sound: sliders are squared, clamped, and 0 or "off" is true silence', () => {
  assert.equal(sliderToGain(0), 0);
  assert.equal(sliderToGain(1), 1);
  assert.equal(sliderToGain(0.5), 0.25);
  assert.equal(sliderToGain(-3), 0);
  assert.equal(sliderToGain(7), 1);
  assert.equal(sliderToGain(Number.NaN), 0);
  assert.equal(busGain({ ...DEFAULT_SOUND, on: false }, 'sfx'), 0);
  assert.equal(busGain({ ...DEFAULT_SOUND, master: 0 }, 'crowd'), 0);
  assert.ok(busGain(DEFAULT_SOUND, 'sfx') > 0 && busGain(DEFAULT_SOUND, 'sfx') <= 1);
});

test('Sound: stored settings survive garbage and keep defaults for missing fields', () => {
  assert.deepEqual(parseSettings(null), DEFAULT_SOUND);
  assert.deepEqual(parseSettings('not json'), DEFAULT_SOUND);
  assert.deepEqual(parseSettings('42'), DEFAULT_SOUND);
  const s = parseSettings(JSON.stringify({ on: false, crowd: 0.2, sfx: 'loud', music: 9 }));
  assert.equal(s.on, false);
  assert.equal(s.crowd, 0.2);
  assert.equal(s.sfx, DEFAULT_SOUND.sfx);
  assert.equal(s.music, 1);
  assert.equal(s.master, DEFAULT_SOUND.master);
});
