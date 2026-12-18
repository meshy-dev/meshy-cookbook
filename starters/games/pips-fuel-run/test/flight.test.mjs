import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Flight, FlightKeys, course, distance, rating, formatTime } from '../src/flight.js';
import { settings as FLIGHT, titleLines } from '../src/settings.js';

const sizes = [
  [320, 568],
  [360, 800],
  [390, 844],
  [412, 932],
  [667, 375],
  [844, 390],
  [768, 768],
  [812, 608],
  [1024, 768],
  [1366, 768],
  [1440, 900],
  [2144, 1285],
  [2560, 1000],
];
const orders = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];
const dt = 1 / 120;
const tick = (flight, seconds, dx = 0, dy = 0) => {
  for (let i = 0; i < Math.ceil(seconds / dt); i++) flight.step(dt, dx, dy);
};
function create(width = 1440, height = 900) {
  const events = [];
  const map = course(width, height);
  const run = new Flight(map, FLIGHT, (name, i) => events.push({ name, i }));
  return { run, events, map };
}
function arrive(flight, p, boost = false) {
  flight.flyTo(p.x, p.y);
  if (boost) flight.boost();
  for (let n = 0; n < 2000 && flight.target; n++) flight.step(dt, 0, 0);
  assert.equal(flight.target, null);
}
test('no countdown or movement before a deliberate first input', () => {
  const { run, map } = create();
  tick(run, 3);
  run.boost();
  tick(run, 1);
  assert.equal(run.time, 0);
  assert.equal(run.status, 'ready');
  assert.deepEqual(run.position, map.start);
  tick(run, 0.1, 1, 0);
  assert.ok(run.time > 0 && run.dash > 0 && run.cooldown > 0);
  assert.equal(run.status, 'flying');
});
test('all six pickup orders finish once on every layout with or without Boost', () => {
  for (const [w, h] of sizes)
    for (const order of orders)
      for (const boost of [true, false]) {
        const { run, map, events } = create(w, h);
        for (const index of order) arrive(run, map.cells[index], boost);
        assert.equal(run.count, 3);
        assert.equal(events.filter((e) => e.name === 'cell').length, 3);
        assert.equal(run.status, 'flying');
        arrive(run, map.ship, boost);
        assert.equal(run.status, 'launching');
        const t = run.time;
        tick(run, 5, 1, -1);
        assert.equal(t, run.time);
        assert.equal(run.status, 'won');
        assert.equal(events.filter((e) => e.name === 'dock').length, 1);
        assert.equal(events.filter((e) => e.name === 'won').length, 1);
        run.reset();
        assert.equal(run.status, 'ready');
        assert.deepEqual(run.position, map.start);
        assert.equal(run.time + run.cooldown + run.count + run.launchTime, 0);
        assert.deepEqual(run.taken, [false, false, false]);
      }
});
test('pads, cell centers and ship are distinct and reachable', () => {
  for (const [w, h] of sizes) {
    const { run, map } = create(w, h);
    for (const p of [...map.cells, map.ship]) {
      assert.ok(p.x > map.left && p.x < map.right && p.y > map.up && p.y < map.down);
      run.flyTo(p.x, p.y + map.unit * 0.85);
      assert.deepEqual(run.target, p);
      run.reset();
    }
  }
});
test('the rocket waits for every unique cell and gives one hint per visit', () => {
  const { run, events, map } = create();
  arrive(run, map.ship);
  tick(run, 2);
  assert.equal(run.status, 'flying');
  assert.equal(events.filter((e) => e.name === 'empty').length, 1);
  arrive(run, map.cells[1]);
  arrive(run, map.ship);
  arrive(run, map.cells[1]);
  assert.equal(run.count, 1);
  assert.equal(run.status, 'flying');
  arrive(run, map.cells[0]);
  arrive(run, map.ship);
  assert.equal(run.count, 2);
  assert.equal(events.filter((e) => e.name === 'empty').length, 3);
  arrive(run, map.cells[2]);
  arrive(run, map.ship);
  assert.equal(run.status, 'launching');
});
test('keyboard taps register, held movement is frame-independent and stops when cleared', () => {
  for (const code of [
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'KeyW',
    'KeyA',
    'KeyS',
    'KeyD',
  ]) {
    const keys = new FlightKeys(),
      { run, map } = create();
    keys.press(code);
    keys.release(code);
    for (let i = 0; i < 80; i++) run.step(dt, ...keys.step(dt));
    assert.ok(distance(run.position, map.start) > map.unit * 0.13, code);
    assert.deepEqual(keys.step(dt), [0, 0]);
    keys.press(code);
    for (let i = 0; i < 50; i++) keys.step(dt);
    assert.notDeepEqual(keys.step(dt), [0, 0]);
    keys.clear();
    assert.deepEqual(keys.step(dt), [0, 0]);
  }
  const { run: a, map } = create(),
    { run: b } = create();
  tick(a, 0.36, 1, 1);
  tick(b, 0.36, 1, 0);
  assert.ok(Math.abs(distance(a.position, map.start) - distance(b.position, map.start)) < 0.001);
});
test('keyboard can finish with no pointer, resize keeps the score', () => {
  const { run, map } = create();
  const steer = (p, r) => {
    for (let i = 0; i < 1200 && distance(run.position, p) > r * run.layout.unit; i++) {
      const delta = (k) =>
        Math.abs(p[k] - run.position[k]) < 0.22 * run.layout.unit
          ? 0
          : Math.sign(p[k] - run.position[k]);
      run.step(dt, delta('x'), delta('y'));
    }
  };
  steer(map.cells[0], 0.69);
  assert.equal(run.count, 1);
  run.resize(course(390, 844));
  assert.equal(run.count, 1);
  steer(run.layout.cells[1], 0.7);
  steer(run.layout.cells[2], 0.7);
  steer(run.layout.ship, 1.1);
  assert.equal(run.status, 'launching');
});
test('one boost per recharge, fresh boost on pickup, speed stays inside play area', () => {
  const { run, events, map } = create();
  run.boost();
  tick(run, 0.2, 1, 0);
  run.boost();
  tick(run, 0.18, 1, 0);
  assert.equal(events.filter((e) => e.name === 'boost').length, 1);
  assert.ok(run.cooldown > 0);
  arrive(run, map.cells[2]);
  assert.equal(run.cooldown, 0);
  run.boost();
  tick(run, 4, 1, 1);
  assert.equal(events.filter((e) => e.name === 'boost').length, 2);
  assert.equal(run.cooldown, 0);
  assert.equal(run.position.x, map.right);
  assert.equal(run.position.y, map.down);
});
test('the pilot can reach distinct targets in every layout', () => {
  for (const [w, h] of sizes) {
    const { map } = create(w, h);
    for (const [i, p] of map.cells.entries()) {
      assert.ok(distance(p, map.ship) > map.unit * 2.7);
      assert.ok(distance(p, map.cells[(i + 1) % map.cells.length]) > map.unit * 2.2);
      assert.ok(distance(p, map.start) > map.unit * 1.2);
    }
  }
});
test('the HUD and snapshot share a two-line title for different game names', () => {
  assert.deepEqual(titleLines('Pip’s Fuel Run'), ['PIP’S', 'FUEL RUN']);
  assert.deepEqual(titleLines('Orbit'), ['', 'ORBIT']);
  assert.deepEqual(titleLines('One Two'), ['ONE', 'TWO']);
});
test('clock and time awards at target boundaries', () => {
  assert.equal(formatTime(0), '00:00.00');
  assert.equal(formatTime(63.252), '01:03.25');
  assert.equal(rating(FLIGHT.goldTime, FLIGHT), 3);
  assert.equal(rating(FLIGHT.goldTime + 0.003, FLIGHT), 3);
  assert.equal(formatTime(59.999), '01:00.00');
  assert.equal(rating(FLIGHT.silverTime, FLIGHT), 2);
  assert.equal(rating(FLIGHT.silverTime + 0.1, FLIGHT), 1);
});
