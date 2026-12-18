import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, formatTime, newRace, result } from '../src/race.js';
import { barriers, gates, roadX, tuning as t } from '../src/course.js';

const running = () => ({ ...newRace(), phase: 'racing' });
const coast = { steer: 0 };

test('a new race waits for input and pause freezes all state', () => {
  const race = newRace();
  advance(race, 1, { steer: 1 });
  assert.deepEqual(race, newRace());
  race.phase = 'racing';
  advance(race, 2, coast);
  assert.ok(race.distance > 0 && race.boost > 0);
  race.phase = 'paused';
  const paused = { ...race };
  advance(race, 3, { steer: -1 });
  assert.deepEqual(race, paused);
  race.phase = 'racing';
  advance(race, 0.5, coast);
  assert.ok(race.distance > paused.distance);
});

test('all objects are reachable, gates and barriers never overlap', () => {
  assert.ok(t.target > 0 && t.target <= gates.length);
  for (const [d, lane] of [...gates, ...barriers]) {
    assert.ok(d > 0 && d < t.length);
    assert.ok(Math.abs(lane * t.lane) <= t.halfRoad - 1.05);
    assert.ok(Number.isFinite(roadX(d)));
  }
  for (const [d, lane] of gates) {
    for (const [bd, blane] of barriers) {
      if (Math.abs(d - bd) > 1) continue;
      assert.ok(Math.abs(lane - blane) * t.lane > t.gateRadius + t.barrierRadius);
    }
  }
});

test('the first arch grants exactly one boost, a barrier slows the racer', () => {
  const clean = running(), hit = running();
  const cleanEvents = [], hitEvents = [];
  advance(clean, 1.8, coast, name => cleanEvents.push(name));
  advance(hit, 1.8, { steer: 1 }, name => hitEvents.push(name));
  assert.deepEqual(cleanEvents, ['boost']);
  assert.deepEqual(hitEvents, ['miss', 'hit']);
  assert.equal(clean.gates, 1);
  assert.ok(clean.speed > hit.speed);
  assert.equal(hit.collisions, 1);
  assert.equal(hit.boost, 0);
  advance(clean, t.boostTime, coast);
  assert.equal(clean.boost, 0);
});

test('release settles steering and held input stays on the road', () => {
  for (const steer of [-1, 1]) {
    const race = running();
    advance(race, 0.2, { steer });
    const moving = race.sideSpeed;
    assert.ok(race.x * steer > 0);
    advance(race, 0.5, coast);
    assert.ok(Math.abs(race.sideSpeed) < Math.abs(moving));
    advance(race, 8, { steer });
    assert.ok(Math.abs(race.x) < t.halfRoad);
    assert.equal(Math.sign(race.x), steer);
  }
});

test('coasting to the finish loses and the finish line only fires once', () => {
  const race = running();
  const events = [];
  advance(race, 60, coast, name => events.push(name));
  const finished = { ...race };
  advance(race, 60, coast, name => events.push(name));
  assert.deepEqual(race, finished);
  assert.equal(race.phase, 'finished');
  assert.equal(race.distance, t.length);
  assert.equal(result(race), 'Try again');
  assert.equal(events.filter(name => name === 'finish').length, 1);
  assert.equal(events.filter(name => name === 'miss').length + race.gates, gates.length);
  assert.equal(newRace().gates, 0);
});

test('every gate can be cleared using normal steering, even at 15 frames a second', () => {
  const race = running();
  for (let step = 0; step < 1000 && race.phase === 'racing'; step++) {
    const gate = gates.find(([distance]) => distance > race.distance);
    const offset = gate ? gate[1] * t.lane - race.x : 0;
    const steer = Math.abs(offset) > 0.5 ? Math.sign(offset) : 0;
    advance(race, 1 / 15, { steer });
  }
  assert.equal(race.phase, 'finished');
  assert.equal(race.gates, gates.length);
  assert.equal(race.longest, gates.length);
  assert.equal(race.collisions, 0);
  assert.equal(result(race), 'Perfect sweep');
  assert.equal(result({ gates: t.target }), 'Race won');
});

test('race time rounds to hundredths, including the minute boundary', () => {
  assert.equal(formatTime(0), '0:00.00');
  assert.equal(formatTime(4.035), '0:04.04');
  assert.equal(formatTime(59.998), '1:00.00');
});
